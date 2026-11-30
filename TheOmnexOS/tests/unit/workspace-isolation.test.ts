import { describe, expect, it } from "vitest";
import {
  extractTasksOutputSchema,
  knowledgeCreateSchema,
  taskCreateSchema,
  workspaceCreateSchema,
} from "@/lib/ai/schemas";
import {
  assertWorkspaceOwnership,
  filterByWorkspace,
} from "@/lib/workspace-guard";

describe("Multi-Workspace Isolation Guards", () => {
  const userA = "11111111-1111-4111-8111-111111111111";
  const userB = "22222222-2222-4222-8222-222222222222";
  const workspaceA = {
    id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    userId: userA,
  };
  const workspaceB = {
    id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
    userId: userB,
  };

  it("allows workspace owner and rejects cross-tenant user access (negative test)", () => {
    expect(assertWorkspaceOwnership(workspaceA, userA)).toBe(true);
    expect(assertWorkspaceOwnership(workspaceB, userA)).toBe(false);
    expect(assertWorkspaceOwnership(workspaceA, userB)).toBe(false);
    expect(assertWorkspaceOwnership(null, userA)).toBe(false);
  });

  it("filters out records belonging to other workspaces before building AI context", () => {
    const records = [
      { id: "k1", workspaceId: workspaceA.id, title: "Secret A" },
      { id: "k2", workspaceId: workspaceB.id, title: "Secret B" },
    ];

    const scopedForA = filterByWorkspace(records, workspaceA.id);
    expect(scopedForA).toHaveLength(1);
    expect(scopedForA[0]?.title).toBe("Secret A");
    expect(scopedForA.some((item) => item.workspaceId === workspaceB.id)).toBe(
      false
    );
  });
});

describe("Zod Validation Schemas (MVP API & Ghost Task Detector)", () => {
  it("validates structured Ghost Task Detector output", () => {
    const sample = {
      summary: "Client requested a Team plan quote by tomorrow afternoon.",
      tasks: [
        {
          title: "Send Team plan quote to client",
          owner: null,
          dueDate: "Tomorrow PM",
          deadlineCertainty: "ambiguous",
          confidence: "high",
          confidenceReason: "Client explicitly requested the Team plan quote.",
          priority: "high",
          sourceSnippet: "Please send the Team plan quote tomorrow afternoon.",
        },
      ],
    };

    const parsed = extractTasksOutputSchema.safeParse(sample);
    expect(parsed.success).toBe(true);
  });

  it("rejects empty workspace names and invalid workspace UUIDs", () => {
    expect(workspaceCreateSchema.safeParse({ name: "   " }).success).toBe(false);
    expect(
      knowledgeCreateSchema.safeParse({
        workspaceId: "not-a-uuid",
        title: "Doc",
        content: "Body",
      }).success
    ).toBe(false);
    expect(
      taskCreateSchema.safeParse({
        workspaceId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        title: "Send contract",
        priority: "high",
      }).success
    ).toBe(true);
  });
});
