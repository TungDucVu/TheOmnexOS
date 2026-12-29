import { NextResponse } from "next/server";
import { z } from "zod";
import {
  computeVaultContentHash,
  extractTextFromUploadedFile,
  fetchPublicUrlText,
  VaultIngestionError,
  type VaultIngestFormat,
} from "@/lib/vault-ingestion";

export const runtime = "nodejs";

const devUrlBodySchema = z.object({
  workspaceId: z.string().trim().min(1).max(120),
  url: z.string().trim().min(1, "URL is required").max(2048),
  title: z.string().trim().min(1).max(160).optional(),
});

/**
 * Local developer sandbox ingestion preview route.
 * Strictly disabled in production (HTTP 404). Never writes to Supabase.
 * Exercises the exact same SSRF, magic-bytes, PDF, DOCX zip-bomb, and Google Docs guards
 * as `/api/knowledge/ingest` for testing inside `/dev/...`.
 */
export async function POST(request: Request) {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json(
      { error: "Not available in production" },
      { status: 404 }
    );
  }

  const contentType = (request.headers.get("content-type") ?? "").toLowerCase();

  let workspaceId = "dev-personal";
  let parsedTitle = "";
  let parsedContent = "";
  let detectedFormat: VaultIngestFormat = "txt";
  let truncated = false;
  let contentHash = "";

  try {
    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const rawWsId = String(formData.get("workspaceId") ?? "").trim();
      if (rawWsId) workspaceId = rawWsId.slice(0, 120);

      const rawTitle = formData.get("title");
      const customTitle =
        typeof rawTitle === "string" && rawTitle.trim()
          ? rawTitle.trim().slice(0, 160)
          : undefined;

      const file = formData.get("file");
      if (!(file instanceof File)) {
        return NextResponse.json(
          { error: "File upload is required" },
          { status: 400 }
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
      const parsed = devUrlBodySchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message ?? "Invalid request" },
          { status: 400 }
        );
      }

      workspaceId = parsed.data.workspaceId;
      const extracted = await fetchPublicUrlText(parsed.data.url);
      parsedTitle = parsed.data.title ?? extracted.title;
      parsedContent = extracted.content;
      detectedFormat = extracted.detectedFormat;
      truncated = extracted.truncated;
      contentHash = extracted.contentHash;
    } else {
      return NextResponse.json(
        {
          error:
            "Unsupported Content-Type. Use multipart/form-data or application/json.",
        },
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
    return NextResponse.json(
      { error: "Could not process document for dev preview." },
      { status: 422 }
    );
  }

  const finalHash = contentHash || computeVaultContentHash(parsedContent);
  const item = {
    id: `dev-doc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    workspace_id: workspaceId,
    title: parsedTitle,
    content: parsedContent,
    source_type: "file" as const,
    created_at: new Date().toISOString(),
  };

  return NextResponse.json(
    {
      item,
      deduplicated: false,
      detectedFormat,
      truncated,
      contentHash: finalHash,
    },
    { status: 201 }
  );
}
