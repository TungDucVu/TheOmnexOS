import { beforeEach, describe, expect, it, vi } from "vitest";
import { resetExtractionRateLimits } from "@/lib/ai/extraction-guard";
import type { VaultRuleRecord } from "@/lib/sample-data";

const mockGenerateText = vi.fn();
const mockStreamText = vi.fn();
const mockGetAuthenticatedUser = vi.fn();
const mockIsGeminiConfigured = vi.fn(() => true);

vi.mock("ai", () => ({
  generateText: (...args: unknown[]) => mockGenerateText(...args),
  streamText: (...args: unknown[]) => mockStreamText(...args),
  Output: {
    object: (cfg: unknown) => cfg,
  },
}));

vi.mock("@/lib/supabase/server", () => ({
  getAuthenticatedUser: () => mockGetAuthenticatedUser(),
}));

vi.mock("@/lib/env", () => ({
  isGeminiConfigured: () => mockIsGeminiConfigured(),
  getGeminiModelId: () => "gemini-flash-lite-latest",
}));

vi.mock("@/lib/ai/provider", () => ({
  getGeminiModel: () => "mock-gemini-model",
}));

import { POST as extractTasksPost } from "@/app/api/ai/extract-tasks/route";
import { POST as draftPost } from "@/app/api/ai/draft/route";

const WS_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const DOC_ID = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const RULE_REFUND_ID = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
const RULE_GUARDRAIL_ID = "dddddddd-dddd-4ddd-8ddd-dddddddddddd";
const RULE_INACTIVE_ID = "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee";
const USER_ID = "11111111-1111-4111-8111-111111111111";

const SAMPLE_RULES: VaultRuleRecord[] = [
  {
    id: RULE_REFUND_ID,
    workspace_id: WS_ID,
    source_doc_id: DOC_ID,
    rule_type: "sop_trigger",
    applies_to: ["ghost_tasks", "email_drafts"],
    title: "Verify refund eligibility within 14 days",
    original_title: "Verify refund eligibility within 14 days",
    trigger_condition: "Client requests a refund",
    expected_action:
      "Verify refund eligibility within 14 days and request transaction ID if missing",
    default_owner: "Finance team",
    default_owner_id: null,
    source_snippet:
      "Refund requests within 14 days require eligibility verification by Finance team.",
    original_snippet:
      "Refund requests within 14 days require eligibility verification by Finance team.",
    evidence_verified: true,
    review_status: "approved",
    is_active: true,
    is_stale: false,
    user_edited: false,
    source_content_hash: "fnv1a-12345678-100",
    fingerprint: "sop_trigger:refund:client",
    created_at: "2026-11-30T10:00:00Z",
    updated_at: "2026-11-30T10:00:00Z",
  },
  {
    id: RULE_GUARDRAIL_ID,
    workspace_id: WS_ID,
    source_doc_id: DOC_ID,
    rule_type: "communication_guardrail",
    applies_to: ["email_drafts"],
    title: "Never promise unapproved refunds",
    original_title: "Never promise unapproved refunds",
    trigger_condition: "Any billing or refund reply",
    expected_action: "Never promise an unapproved refund before verification",
    default_owner: null,
    default_owner_id: null,
    source_snippet: "Never promise an unapproved refund.",
    original_snippet: "Never promise an unapproved refund.",
    evidence_verified: true,
    review_status: "approved",
    is_active: true,
    is_stale: false,
    user_edited: false,
    source_content_hash: "fnv1a-12345678-100",
    fingerprint: "communication_guardrail:never-promise:billing",
    created_at: "2026-11-30T10:00:00Z",
    updated_at: "2026-11-30T10:00:00Z",
  },
  {
    id: RULE_INACTIVE_ID,
    workspace_id: WS_ID,
    source_doc_id: DOC_ID,
    rule_type: "response_policy",
    applies_to: ["ghost_tasks", "email_drafts"],
    title: "Auto-approve all refunds immediately",
    original_title: "Auto-approve all refunds immediately",
    trigger_condition: "Client requests a refund",
    expected_action: "Auto-approve refund without checks",
    default_owner: "Support",
    default_owner_id: null,
    source_snippet: "Auto-approve all refunds.",
    original_snippet: "Auto-approve all refunds.",
    evidence_verified: true,
    review_status: "pending_review",
    is_active: false,
    is_stale: false,
    user_edited: false,
    source_content_hash: "fnv1a-12345678-100",
    fingerprint: "response_policy:auto-approve:refund",
    created_at: "2026-11-30T10:00:00Z",
    updated_at: "2026-11-30T10:00:00Z",
  },
];

function buildMockSupabase(rulesToReturn: VaultRuleRecord[] = SAMPLE_RULES) {
  return {
    rpc: vi.fn(async () => ({
      data: { allowed: true, remaining: 19, retryAfterSec: 0 },
      error: null,
    })),
    from: vi.fn((table: string) => {
      if (table === "workspaces") {
        return {
          select: vi.fn(() => ({
            eq: vi.fn(() => ({
              single: vi.fn(async () => ({
                data: {
                  id: WS_ID,
                  name: "Company: Acme Support",
                  tone_of_voice: "Direct, calm, policy-first",
                },
                error: null,
              })),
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
                    data: [
                      {
                        id: DOC_ID,
                        title: "Refund & Billing SOP.md",
                        content:
                          "Refund requests within 14 days require eligibility verification by Finance team. Never promise an unapproved refund.",
                      },
                    ],
                    error: null,
                  })),
                })),
                limit: vi.fn(async () => ({
                  data: [{ id: DOC_ID, title: "Refund & Billing SOP.md" }],
                  error: null,
                })),
              })),
            })),
          })),
        };
      }

      if (table === "vault_rules") {
        let filterActive: boolean | null = null;
        let filterStatus: string | null = null;
        const chain = {
          eq: vi.fn((col: string, val: unknown) => {
            if (col === "is_active") filterActive = Boolean(val);
            if (col === "review_status") filterStatus = String(val);
            return chain;
          }),
          order: vi.fn(() => chain),
          limit: vi.fn(async () => ({
            data: rulesToReturn.filter((r) => {
              if (filterActive !== null && r.is_active !== filterActive) {
                return false;
              }
              if (filterStatus !== null && r.review_status !== filterStatus) {
                return false;
              }
              return true;
            }),
            error: null,
          })),
        };
        return {
          select: vi.fn(() => chain),
        };
      }

      throw new Error(`Unexpected table: ${table}`);
    }),
  };
}

describe("Phase 2 — Brain Vault Rules -> Ghost Task Detector Integration", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetExtractionRateLimits();
    mockIsGeminiConfigured.mockReturnValue(true);
    mockGetAuthenticatedUser.mockResolvedValue({
      configured: true,
      user: { id: USER_ID },
      supabase: buildMockSupabase(),
    });
  });

  it("injects ONLY approved active rules, attaches SOP provenance & default owner, and strips hallucinated rule IDs", async () => {
    const rawText =
      "Hi team, the client has requested a refund for order #9921. Please investigate.";

    mockGenerateText.mockResolvedValueOnce({
      output: {
        summary: "Client requested a refund for order #9921.",
        tasks: [
          {
            itemType: "task",
            title: "Verify refund eligibility for order #9921",
            owner: null,
            dueDate: null,
            rawDeadlineText: null,
            normalizedDueIso: null,
            deadlineCertainty: "none",
            isConditional: false,
            conditionTrigger: null,
            confidence: "high",
            confidenceReason: "Triggered by Refund SOP.",
            priority: "high",
            sourceSnippet: "the client has requested a refund for order #9921.",
            taskOrigin: "sop_inferred",
            triggeredByRuleId: RULE_REFUND_ID,
          },
          {
            itemType: "task",
            title: "Investigate the refund request",
            owner: null,
            dueDate: null,
            rawDeadlineText: null,
            normalizedDueIso: null,
            deadlineCertainty: "none",
            isConditional: false,
            conditionTrigger: null,
            confidence: "high",
            confidenceReason: "Explicit request.",
            priority: "medium",
            sourceSnippet: "Please investigate.",
            taskOrigin: "sop_inferred",
            triggeredByRuleId: "non-existent-hallucinated-rule-id",
          },
        ],
      },
    });

    const res = await extractTasksPost(
      new Request("http://localhost/api/ai/extract-tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workspaceId: WS_ID, rawText }),
      })
    );

    expect(res.status).toBe(200);

    // Check system prompt only received approved active ghost_tasks rule (NEVER the inactive rule!)
    const callArgs = mockGenerateText.mock.calls[0]?.[0] as { system: string };
    expect(callArgs.system).toContain(RULE_REFUND_ID);
    expect(callArgs.system).toContain("STRICT ANTI-OVERTRIGGERING");
    expect(callArgs.system).not.toContain(RULE_INACTIVE_ID);
    expect(callArgs.system).not.toContain("Auto-approve all refunds");

    const body = (await res.json()) as {
      tasks: Array<{
        title: string;
        owner: string | null;
        taskOrigin: string;
        triggeredByRuleId: string | null;
        triggeredByRuleTitle: string | null;
        triggeredByDocName: string | null;
      }>;
      appliedRules: Array<{ id: string }>;
    };

    expect(body.appliedRules.map((r) => r.id)).toEqual([RULE_REFUND_ID]);

    // First task: SOP-inferred with Finance team fallback owner & trusted doc/rule provenance
    expect(body.tasks[0]?.taskOrigin).toBe("sop_inferred");
    expect(body.tasks[0]?.owner).toBe("Finance team");
    expect(body.tasks[0]?.triggeredByRuleId).toBe(RULE_REFUND_ID);
    expect(body.tasks[0]?.triggeredByRuleTitle).toBe(
      "Verify refund eligibility within 14 days"
    );
    expect(body.tasks[0]?.triggeredByDocName).toBe("Refund & Billing SOP.md");

    // Second task: hallucinated rule ID stripped & downgraded to explicit
    expect(body.tasks[1]?.taskOrigin).toBe("explicit");
    expect(body.tasks[1]?.triggeredByRuleId).toBeNull();
    expect(body.tasks[1]?.triggeredByRuleTitle).toBeNull();
  });
});

describe("Phase 3 — Brain Vault Rules -> Email Drafting Integration", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetExtractionRateLimits();
    mockIsGeminiConfigured.mockReturnValue(true);
    mockGetAuthenticatedUser.mockResolvedValue({
      configured: true,
      user: { id: USER_ID },
      supabase: buildMockSupabase(),
    });
    mockStreamText.mockReturnValue({
      toTextStreamResponse: (opts?: { headers?: Record<string, string> }) =>
        new Response("Mocked policy-grounded draft", {
          status: 200,
          headers: opts?.headers,
        }),
    });
  });

  it("injects approved policies & guardrails into /api/ai/draft, excludes inactive rules, and returns X-Omnex-Applied-Rules header", async () => {
    const res = await draftPost(
      new Request("http://localhost/api/ai/draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workspaceId: WS_ID,
          tone: "professional",
          threadContext:
            "Subject: Refund request\nHi, I want a refund for my purchase.",
          instruction: "Reply politely following our refund policy.",
        }),
      })
    );

    expect(res.status).toBe(200);

    const callArgs = mockStreamText.mock.calls[0]?.[0] as { system: string };
    expect(callArgs.system).toContain("APPROVED WORKSPACE POLICIES, STYLE & GUARDRAILS");
    expect(callArgs.system).toContain("Verify refund eligibility within 14 days");
    expect(callArgs.system).toContain("Never promise unapproved refunds");
    // Inactive rule MUST NEVER be injected into drafting
    expect(callArgs.system).not.toContain("Auto-approve all refunds");

    const appliedHeader = res.headers.get("X-Omnex-Applied-Rules");
    expect(appliedHeader).toBeTruthy();
    const parsedApplied = JSON.parse(decodeURIComponent(appliedHeader!)) as Array<{
      id: string;
      title: string;
      sourceDocName: string | null;
    }>;
    const appliedIds = parsedApplied.map((r) => r.id);
    expect(appliedIds).toContain(RULE_REFUND_ID);
    expect(appliedIds).toContain(RULE_GUARDRAIL_ID);
    expect(appliedIds).not.toContain(RULE_INACTIVE_ID);
  });
});
