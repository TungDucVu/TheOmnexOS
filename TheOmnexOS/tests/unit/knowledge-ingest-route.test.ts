import { beforeEach, describe, expect, it, vi } from "vitest";
import { computeVaultContentHash } from "@/lib/vault-rules";

const mockGetAuthenticatedUser = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  getAuthenticatedUser: () => mockGetAuthenticatedUser(),
}));

import { POST as ingestPost } from "@/app/api/knowledge/ingest/route";

const WS_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const USER_ID = "11111111-1111-4111-8111-111111111111";
const DOC_ID = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";

function buildMockSupabase(opts?: {
  workspaceFound?: boolean;
  rateAllowed?: boolean;
  retryAfterSec?: number;
  existingDocs?: Array<{
    id: string;
    workspace_id: string;
    title: string;
    content: string;
    source_type: string;
    created_at: string;
  }>;
}) {
  const workspaceFound = opts?.workspaceFound ?? true;
  const rateAllowed = opts?.rateAllowed ?? true;
  const retryAfterSec = opts?.retryAfterSec ?? 45;
  const existingDocs = opts?.existingDocs ?? [];
  const insertMock = vi.fn(() => ({
    select: vi.fn(() => ({
      single: vi.fn(async () => ({
        data: {
          id: DOC_ID,
          workspace_id: WS_ID,
          title: "Refund SOP",
          content: "Refund requests within 14 days require Finance verification.",
          source_type: "file",
          created_at: "2026-12-29T10:00:00Z",
        },
        error: null,
      })),
    })),
  }));

  return {
    insertMock,
    rpc: vi.fn(async () => ({
      data: {
        allowed: rateAllowed,
        remaining: rateAllowed ? 14 : 0,
        retryAfterSec: rateAllowed ? 0 : retryAfterSec,
      },
      error: null,
    })),
    from: vi.fn((table: string) => {
      if (table === "workspaces") {
        return {
          select: vi.fn(() => ({
            eq: vi.fn(() => ({
              single: vi.fn(async () =>
                workspaceFound
                  ? { data: { id: WS_ID }, error: null }
                  : { data: null, error: { message: "Row not found" } }
              ),
            })),
          })),
        };
      }
      if (table === "knowledge_items") {
        return {
          select: vi.fn(() => ({
            eq: vi.fn(() => ({
              neq: vi.fn(() => ({
                order: vi.fn(() => ({
                  limit: vi.fn(async () => ({
                    data: existingDocs,
                    error: null,
                  })),
                })),
              })),
            })),
          })),
          insert: insertMock,
        };
      }
      throw new Error(`Unexpected table: ${table}`);
    }),
  };
}

function makeFileRequest(file: File, workspaceId = WS_ID) {
  const form = new FormData();
  form.append("workspaceId", workspaceId);
  form.append("file", file);
  return new Request("http://localhost/api/knowledge/ingest", {
    method: "POST",
    body: form,
  });
}

describe("Stage 1 — POST /api/knowledge/ingest Route Tests", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetAuthenticatedUser.mockResolvedValue({
      configured: true,
      user: { id: USER_ID },
      supabase: buildMockSupabase(),
    });
  });

  it("rejects unauthenticated callers with 401 and cross-workspace callers with 403", async () => {
    mockGetAuthenticatedUser.mockResolvedValueOnce({
      configured: true,
      user: null,
      supabase: null,
    });
    const res401 = await ingestPost(
      new Request("http://localhost/api/knowledge/ingest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workspaceId: WS_ID, url: "https://example.com" }),
      })
    );
    expect(res401.status).toBe(401);

    const mockSb = buildMockSupabase({ workspaceFound: false });
    mockGetAuthenticatedUser.mockResolvedValueOnce({
      configured: true,
      user: { id: USER_ID },
      supabase: mockSb,
    });
    const res403 = await ingestPost(
      new Request("http://localhost/api/knowledge/ingest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workspaceId: WS_ID, url: "https://example.com" }),
      })
    );
    expect(res403.status).toBe(403);
    expect(mockSb.insertMock).not.toHaveBeenCalled();
  });

  it("enforces ingest_vault rate limit with 429 + Retry-After (and fallback 60)", async () => {
    mockGetAuthenticatedUser.mockResolvedValueOnce({
      configured: true,
      user: { id: USER_ID },
      supabase: buildMockSupabase({ rateAllowed: false, retryAfterSec: 38 }),
    });
    const res = await ingestPost(
      new Request("http://localhost/api/knowledge/ingest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workspaceId: WS_ID, url: "https://example.com" }),
      })
    );
    expect(res.status).toBe(429);
    expect(res.headers.get("Retry-After")).toBe("38");

    mockGetAuthenticatedUser.mockResolvedValueOnce({
      configured: true,
      user: { id: USER_ID },
      supabase: buildMockSupabase({ rateAllowed: false, retryAfterSec: 0 }),
    });
    const resFallback = await ingestPost(
      new Request("http://localhost/api/knowledge/ingest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workspaceId: WS_ID, url: "https://example.com" }),
      })
    );
    expect(resFallback.status).toBe(429);
    expect(resFallback.headers.get("Retry-After")).toBe("60");
  });

  it("returns 415 on unsupported Content-Type or magic-byte mismatch with zero orphan DB inserts", async () => {
    const mockSb = buildMockSupabase();
    mockGetAuthenticatedUser.mockResolvedValue({
      configured: true,
      user: { id: USER_ID },
      supabase: mockSb,
    });

    const badCt = await ingestPost(
      new Request("http://localhost/api/knowledge/ingest", {
        method: "POST",
        headers: { "Content-Type": "text/plain" },
        body: "hello",
      })
    );
    expect(badCt.status).toBe(415);

    const fakePdf = new File(["NOT_A_PDF_HEADER"], "spoofed.pdf", {
      type: "application/pdf",
    });
    const badMagic = await ingestPost(makeFileRequest(fakePdf));
    expect(badMagic.status).toBe(415);
    expect(mockSb.insertMock).not.toHaveBeenCalled();
  });

  it("returns 422 on SSRF URL with zero orphan DB inserts", async () => {
    const mockSb = buildMockSupabase();
    mockGetAuthenticatedUser.mockResolvedValueOnce({
      configured: true,
      user: { id: USER_ID },
      supabase: mockSb,
    });

    const res422 = await ingestPost(
      new Request("http://localhost/api/knowledge/ingest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workspaceId: WS_ID,
          url: "http://169.254.169.254/latest/meta-data/",
        }),
      })
    );
    expect(res422.status).toBe(422);
    expect(mockSb.insertMock).not.toHaveBeenCalled();
  });

  it("returns 201 for new valid .md upload and 200 deduplicated=true for duplicate content_hash", async () => {
    const mdText = "Refund requests within 14 days require Finance verification.";
    const mdFile = new File([mdText], "Refund_SOP.md", { type: "text/markdown" });

    // 1. First upload -> 201 Created
    const mockSbFresh = buildMockSupabase({ existingDocs: [] });
    mockGetAuthenticatedUser.mockResolvedValueOnce({
      configured: true,
      user: { id: USER_ID },
      supabase: mockSbFresh,
    });
    const res201 = await ingestPost(makeFileRequest(mdFile));
    expect(res201.status).toBe(201);
    const body201 = (await res201.json()) as {
      deduplicated: boolean;
      detectedFormat: string;
      contentHash: string;
    };
    expect(body201.deduplicated).toBe(false);
    expect(body201.detectedFormat).toBe("md");
    expect(body201.contentHash).toBe(computeVaultContentHash(mdText));
    expect(mockSbFresh.insertMock).toHaveBeenCalledTimes(1);

    // 2. Duplicate upload -> 200 OK with deduplicated=true and ZERO DB inserts
    const mockSbDup = buildMockSupabase({
      existingDocs: [
        {
          id: DOC_ID,
          workspace_id: WS_ID,
          title: "Refund SOP",
          content: mdText,
          source_type: "file",
          created_at: "2026-12-29T10:00:00Z",
        },
      ],
    });
    mockGetAuthenticatedUser.mockResolvedValueOnce({
      configured: true,
      user: { id: USER_ID },
      supabase: mockSbDup,
    });
    const res200 = await ingestPost(
      makeFileRequest(new File([mdText], "Refund_SOP_copy.md", { type: "text/markdown" }))
    );
    expect(res200.status).toBe(200);
    const body200 = (await res200.json()) as {
      deduplicated: boolean;
      item: { id: string };
    };
    expect(body200.deduplicated).toBe(true);
    expect(body200.item.id).toBe(DOC_ID);
    expect(mockSbDup.insertMock).not.toHaveBeenCalled();
  });
});
