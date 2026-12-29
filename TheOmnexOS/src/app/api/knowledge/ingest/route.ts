import { NextResponse } from "next/server";
import { z } from "zod";
import { checkDistributedRateLimit } from "@/lib/ai/rate-limit";
import { getAuthenticatedUser } from "@/lib/supabase/server";
import {
  computeVaultContentHash,
  extractTextFromUploadedFile,
  fetchPublicUrlText,
  VaultIngestionError,
  type VaultIngestFormat,
} from "@/lib/vault-ingestion";

export const runtime = "nodejs";

const uuidSchema = z.string().uuid("Invalid workspace ID");

const urlIngestBodySchema = z.object({
  workspaceId: uuidSchema,
  url: z.string().trim().min(1, "URL is required").max(2048),
  title: z.string().trim().min(1).max(160).optional(),
});

export async function POST(request: Request) {
  const { user, supabase, configured } = await getAuthenticatedUser();

  if (!configured) {
    return NextResponse.json(
      { error: "Supabase not configured" },
      { status: 503 }
    );
  }
  if (!user || !supabase) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }

  // Fail-closed distributed Postgres rate limit (15 req / 60s / user)
  const rate = await checkDistributedRateLimit({
    supabase,
    userId: user.id,
    bucket: "ingest_vault",
    limit: 15,
    windowSeconds: 60,
  });
  if (!rate.allowed) {
    const retryAfter =
      Number.isFinite(rate.retryAfterSec) && rate.retryAfterSec > 0
        ? String(rate.retryAfterSec)
        : "60";
    return NextResponse.json(
      { error: "Too many ingestion requests. Please wait a moment." },
      {
        status: 429,
        headers: { "Retry-After": retryAfter },
      }
    );
  }

  const contentType = (request.headers.get("content-type") ?? "").toLowerCase();

  let workspaceId = "";
  let customTitle: string | undefined;
  let parsedTitle = "";
  let parsedContent = "";
  let detectedFormat: VaultIngestFormat = "txt";
  let truncated = false;
  let contentHash = "";

  // Zero-orphan write order: parse, validate, normalize, and hash 100% in RAM BEFORE touching DB
  try {
    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const rawWsId = String(formData.get("workspaceId") ?? "").trim();
      const parsedWs = uuidSchema.safeParse(rawWsId);
      if (!parsedWs.success) {
        return NextResponse.json(
          { error: "Invalid workspace ID" },
          { status: 400 }
        );
      }
      workspaceId = parsedWs.data;

      const rawTitle = formData.get("title");
      if (typeof rawTitle === "string" && rawTitle.trim()) {
        customTitle = rawTitle.trim().slice(0, 160);
      }

      const file = formData.get("file");
      if (!(file instanceof File)) {
        return NextResponse.json(
          { error: "File upload is required" },
          { status: 400 }
        );
      }

      // Verify caller owns this workspace via RLS before expensive file parsing
      const { data: ws, error: wsError } = await supabase
        .from("workspaces")
        .select("id")
        .eq("id", workspaceId)
        .single();
      if (wsError || !ws) {
        return NextResponse.json(
          { error: "Workspace not found or access denied" },
          { status: 403 }
        );
      }

      const arrayBuf = await file.arrayBuffer();
      const extracted = await extractTextFromUploadedFile({
        fileName: file.name,
        mimeType: file.type,
        buffer: Buffer.from(arrayBuf),
      });

      parsedTitle = customTitle ?? extracted.title;
      parsedContent = extracted.content;
      detectedFormat = extracted.detectedFormat;
      truncated = extracted.truncated;
      contentHash = extracted.contentHash;
    } else if (contentType.includes("application/json")) {
      const body = await request.json().catch(() => null);
      const parsed = urlIngestBodySchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message ?? "Invalid request" },
          { status: 400 }
        );
      }

      workspaceId = parsed.data.workspaceId;
      customTitle = parsed.data.title;

      // Verify caller owns this workspace via RLS before fetching remote URL
      const { data: ws, error: wsError } = await supabase
        .from("workspaces")
        .select("id")
        .eq("id", workspaceId)
        .single();
      if (wsError || !ws) {
        return NextResponse.json(
          { error: "Workspace not found or access denied" },
          { status: 403 }
        );
      }

      const extracted = await fetchPublicUrlText(parsed.data.url);
      parsedTitle = customTitle ?? extracted.title;
      parsedContent = extracted.content;
      detectedFormat = extracted.detectedFormat;
      truncated = extracted.truncated;
      contentHash = extracted.contentHash;
    } else {
      return NextResponse.json(
        { error: "Unsupported Content-Type. Use multipart/form-data or application/json." },
        { status: 415 }
      );
    }
  } catch (err) {
    if (err instanceof VaultIngestionError) {
      return NextResponse.json(
        { error: err.message, code: err.code },
        { status: err.status }
      );
    }
    const message =
      err instanceof Error ? err.message : "Failed to process document";
    return NextResponse.json({ error: message }, { status: 422 });
  }

  // Workspace-scoped idempotency & deduplication via content_hash (no schema migration required)
  const { data: existingDocs } = await supabase
    .from("knowledge_items")
    .select("id, workspace_id, title, content, source_type, created_at")
    .eq("workspace_id", workspaceId)
    .neq("source_type", "email")
    .order("created_at", { ascending: false })
    .limit(100);

  if (Array.isArray(existingDocs)) {
    const duplicate = existingDocs.find(
      (doc) =>
        typeof doc.content === "string" &&
        computeVaultContentHash(doc.content) === contentHash
    );
    if (duplicate) {
      return NextResponse.json(
        {
          item: duplicate,
          deduplicated: true,
          detectedFormat,
          charCount: parsedContent.length,
          truncated,
          contentHash,
        },
        { status: 200 }
      );
    }
  }

  const { data: inserted, error: insertError } = await supabase
    .from("knowledge_items")
    .insert({
      workspace_id: workspaceId,
      title: parsedTitle.slice(0, 160),
      content: parsedContent,
      source_type: "file",
    })
    .select("id, workspace_id, title, content, source_type, created_at")
    .single();

  if (insertError || !inserted) {
    return NextResponse.json(
      { error: insertError?.message ?? "Could not save document" },
      { status: 500 }
    );
  }

  return NextResponse.json(
    {
      item: inserted,
      deduplicated: false,
      detectedFormat,
      charCount: parsedContent.length,
      truncated,
      contentHash,
    },
    { status: 201 }
  );
}
