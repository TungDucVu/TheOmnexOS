import { describe, expect, it } from "vitest";
import {
  ghostCandidateBatchCreateSchema,
  ghostCandidateUpdateSchema,
} from "@/lib/ai/schemas";
import {
  classifyTaskRelation,
  findDuplicateTask,
  reconcileReanalyzedTasks,
  type ManagedGhostTask,
} from "@/lib/workspace-trust";

function makeTask(
  overrides: Partial<ManagedGhostTask> & { id: string; title: string }
): ManagedGhostTask {
  return {
    workspaceId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    sourceId: "src-1",
    itemType: "task",
    originalTitle: overrides.originalTitle ?? overrides.title,
    owner: null,
    due: null,
    rawDeadlineText: null,
    normalizedDueIso: null,
    deadlineCertainty: "none",
    isConditional: false,
    conditionTrigger: null,
    taskConfidence: "high",
    confidenceReason: "Explicit request.",
    evidenceVerified: true,
    priority: "medium",
    sourcePhrase: overrides.sourcePhrase ?? overrides.title,
    originalSnippet:
      overrides.originalSnippet ?? overrides.sourcePhrase ?? overrides.title,
    status: "pending",
    addedToCalendar: false,
    calendar: {
      startCol: 1,
      endCol: 2,
      keywords: overrides.title.slice(0, 20),
      exactTime: "No deadline stated",
    },
    provenance: {
      sourceId: "src-1",
      sourceTitle: "Pricing thread",
      sourceSender: "Client",
      sourceChannelLabel: "Email",
      sourcePhrase: overrides.sourcePhrase ?? overrides.title,
    },
    ...overrides,
  };
}

describe("Milestone 3 (P2): Smart Deduplication & Persistent Reconciliation", () => {
  it("distinguishes exact_duplicate, semantic_duplicate, related deliverables, follow_up, and distinct tasks", () => {
    expect(
      classifyTaskRelation(
        { title: "Send Acme pricing doc", itemType: "task" },
        { title: "Send Acme pricing doc", itemType: "task" }
      )
    ).toBe("exact_duplicate");

    expect(
      classifyTaskRelation(
        { title: "Share Acme pricing document", itemType: "task" },
        { title: "Send Acme pricing document", itemType: "task" }
      )
    ).toBe("semantic_duplicate");

    // Distinct deliverables on the same object must NEVER be merged
    expect(
      classifyTaskRelation(
        { title: "Review Acme pricing doc", itemType: "task" },
        { title: "Send Acme pricing doc", itemType: "task" }
      )
    ).toBe("related");

    // Follow-up on an existing deliverable is classified as follow_up, not duplicate
    expect(
      classifyTaskRelation(
        { title: "Follow up on Acme pricing doc", itemType: "follow_up" },
        { title: "Send Acme pricing doc", itemType: "task" }
      )
    ).toBe("follow_up");

    // Distinct recipients on the same deliverable must NEVER be suppressed as duplicates
    expect(
      classifyTaskRelation(
        { title: "Send Q3 pricing sheet to Bob", itemType: "task" },
        { title: "Send Q3 pricing sheet to Alice", itemType: "task" }
      )
    ).toBe("related");

    expect(
      classifyTaskRelation(
        { title: "Book flight to Singapore", itemType: "task" },
        { title: "Send Acme pricing doc", itemType: "task" }
      )
    ).toBe("distinct");
  });

  it("reconcileReanalyzedTasks preserves existing unedited pending DB UUIDs on re-scan to avoid duplicate DB rows", () => {
    const existingPending = makeTask({
      id: "33333333-3333-4333-8333-333333333333",
      title: "Send Acme pricing sheet",
      status: "pending",
      userEdited: false,
    });
    const reextractedPending = makeTask({
      id: "mc-ai-src-1-1",
      title: "Send Acme pricing sheet",
      status: "pending",
    });

    const result = reconcileReanalyzedTasks(
      [existingPending],
      [reextractedPending]
    );
    expect(result.addedCount).toBe(0);
    expect(result.reconciled).toHaveLength(1);
    expect(result.reconciled[0]?.id).toBe(
      "33333333-3333-4333-8333-333333333333"
    );
  });

  it("findDuplicateTask never flags distinct deliverables or follow-ups as duplicates", () => {
    const acceptedSend = makeTask({
      id: "t-1",
      title: "Send Acme pricing doc",
      status: "accepted",
    });

    const reviewCandidate = makeTask({
      id: "t-2",
      title: "Review Acme pricing doc",
    });
    const followUpCandidate = makeTask({
      id: "t-3",
      title: "Follow up on Acme pricing doc",
      itemType: "follow_up",
    });
    const duplicateCandidate = makeTask({
      id: "t-4",
      title: "Share Acme pricing doc",
    });

    expect(findDuplicateTask(reviewCandidate, [acceptedSend])).toBeNull();
    expect(findDuplicateTask(followUpCandidate, [acceptedSend])).toBeNull();
    expect(findDuplicateTask(duplicateCandidate, [acceptedSend])?.id).toBe(
      "t-1"
    );
  });

  it("reconcileReanalyzedTasks preserves accepted/edited/dismissed items, keeps originalTitle, and never resurrects dismissed tasks", () => {
    const existing: ManagedGhostTask[] = [
      makeTask({
        id: "db-1",
        title: "Send Q3 Acme pricing sheet (final)",
        originalTitle: "Send Acme pricing sheet",
        sourcePhrase: "Please send the Acme pricing sheet by Friday.",
        originalSnippet: "Please send the Acme pricing sheet by Friday.",
        status: "accepted",
        userEdited: true,
      }),
      makeTask({
        id: "db-2",
        title: "Loop in marketing on newsletter",
        originalTitle: "Loop in marketing on newsletter",
        sourcePhrase: "Maybe loop in marketing on the newsletter.",
        originalSnippet: "Maybe loop in marketing on the newsletter.",
        status: "dismissed",
        dismissReason: "not_mine",
      }),
    ];

    const reextracted: ManagedGhostTask[] = [
      // Same original task re-extracted after email re-scan -> must NOT duplicate user-edited accepted task
      makeTask({
        id: "new-1",
        title: "Send Acme pricing sheet",
        sourcePhrase: "Please send the Acme pricing sheet by Friday.",
      }),
      // Previously dismissed task -> must NEVER be resurrected
      makeTask({
        id: "new-2",
        title: "Loop in marketing on newsletter",
        sourcePhrase: "Maybe loop in marketing on the newsletter.",
      }),
      // Distinct deliverable on same object ("Review" vs "Send") -> MUST be added
      makeTask({
        id: "new-3",
        title: "Review Acme pricing sheet",
        sourcePhrase: "Also review the Acme pricing sheet with finance.",
      }),
    ];

    const result = reconcileReanalyzedTasks(existing, reextracted);

    expect(result.addedCount).toBe(1);
    expect(result.skippedCount).toBe(2);
    expect(result.reconciled).toHaveLength(3);

    const preservedEdited = result.reconciled.find((t) => t.id === "db-1");
    expect(preservedEdited?.title).toBe("Send Q3 Acme pricing sheet (final)");
    expect(preservedEdited?.originalTitle).toBe("Send Acme pricing sheet");

    const preservedDismissed = result.reconciled.find((t) => t.id === "db-2");
    expect(preservedDismissed?.status).toBe("dismissed");

    const addedReview = result.reconciled.find((t) => t.id === "new-3");
    expect(addedReview?.title).toBe("Review Acme pricing sheet");
  });

  it("validates ghost candidate persistence API schemas", () => {
    const batchOk = ghostCandidateBatchCreateSchema.safeParse({
      workspaceId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
      candidates: [
        {
          sourceId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
          itemType: "follow_up",
          title: "Follow up with legal",
          originalTitle: "Follow up with legal",
          deadlineCertainty: "relative",
          isConditional: true,
          conditionTrigger: "if no reply by Thursday",
          confidence: "needs_review",
          evidenceVerified: true,
          priority: "medium",
          sourceSnippet: "If no reply by Thursday, follow up with legal.",
          fingerprint: "follow_up:follow_up:follow up with legal",
        },
      ],
    });
    expect(batchOk.success).toBe(true);

    const patchBad = ghostCandidateUpdateSchema.safeParse({
      id: "not-a-uuid",
      reviewStatus: "dismissed",
    });
    expect(patchBad.success).toBe(false);
  });
});
