import { describe, expect, it } from "vitest";
import {
  extractTasksOutputSchema,
  extractTasksRequestSchema,
} from "@/lib/ai/schemas";
import { extractGhostTasksDeterministic } from "@/lib/workspace-trust";

describe("Milestone 2 (P1): Extraction Schema & Intelligence", () => {
  it("accepts referenceTimeIso and timezone on extractTasksRequestSchema", () => {
    const parsed = extractTasksRequestSchema.safeParse({
      workspaceId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
      rawText: "Please send the pricing sheet before the board call.",
      contentType: "email",
      sourceTitle: "Pricing review",
      referenceTimeIso: "2026-05-04T09:00:00.000Z",
      timezone: "Asia/Ho_Chi_Minh",
    });
    expect(parsed.success).toBe(true);
  });

  it("validates itemType, deadline intelligence, conditional logic, and confidenceBreakdown", () => {
    const sample = {
      summary: "Follow-up and event-based deliverable from client thread.",
      tasks: [
        {
          itemType: "follow_up",
          title: "Follow up with Acme legal on MSA redlines",
          owner: "Alex",
          dueDate: "Thu, May 7 · 12:00 PM",
          rawDeadlineText: "by Thursday noon",
          normalizedDueIso: "2026-05-07T12:00:00+07:00",
          deadlineCertainty: "relative",
          isConditional: true,
          conditionTrigger: "if they haven't responded by Thursday noon",
          confidence: "needs_review",
          confidenceReason: "Conditional follow-up depending on client reply.",
          confidenceBreakdown: {
            action: "high",
            owner: "high",
            deadline: "medium",
          },
          priority: "medium",
          sourceSnippet:
            "If they haven't responded by Thursday noon, Alex should follow up with Acme legal.",
        },
        {
          itemType: "task",
          title: "Prepare Q3 pricing deck",
          owner: null,
          dueDate: "Before the board call",
          rawDeadlineText: "before the board call",
          normalizedDueIso: null,
          deadlineCertainty: "event_based",
          isConditional: false,
          conditionTrigger: null,
          confidence: "high",
          confidenceReason: "Explicit deliverable with event-based deadline.",
          priority: "high",
          sourceSnippet: "Please prepare the Q3 pricing deck before the board call.",
        },
      ],
    };

    const parsed = extractTasksOutputSchema.safeParse(sample);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.tasks[0]?.itemType).toBe("follow_up");
      expect(parsed.data.tasks[0]?.isConditional).toBe(true);
      expect(parsed.data.tasks[0]?.conditionTrigger).toContain("Thursday noon");
      expect(parsed.data.tasks[1]?.deadlineCertainty).toBe("event_based");
      expect(parsed.data.tasks[1]?.normalizedDueIso).toBeNull();
    }
  });

  it("deterministic fallback preserves itemType, event_based/relative deadlines, and conditional triggers", () => {
    const rawText = [
      "Please send the updated pricing deck before the board call.",
      "If the client hasn't replied by Thursday noon, follow up with Sarah.",
      "Let's schedule a 30-minute kickoff call tomorrow afternoon.",
    ].join("\n");

    const tasks = extractGhostTasksDeterministic({
      rawText,
      workspaceId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
      sourceId: "src-1",
      sourceTitle: "Client thread",
      sourceSender: "Sarah",
      sourceChannelLabel: "Email",
    });

    expect(tasks).toHaveLength(3);

    const pricingTask = tasks[0]!;
    expect(pricingTask.itemType).toBe("task");
    expect(pricingTask.deadlineCertainty).toBe("event_based");
    expect(pricingTask.rawDeadlineText?.toLowerCase()).toContain("before the board call");
    expect(pricingTask.isConditional).toBe(false);

    const followUpTask = tasks[1]!;
    expect(followUpTask.itemType).toBe("follow_up");
    expect(followUpTask.isConditional).toBe(true);
    expect(followUpTask.conditionTrigger?.toLowerCase()).toContain("if the client hasn't replied");
    expect(followUpTask.taskConfidence).toBe("needs_review");

    const eventTask = tasks[2]!;
    expect(eventTask.itemType).toBe("event");
    expect(eventTask.deadlineCertainty).toBe("relative");
    expect(eventTask.rawDeadlineText?.toLowerCase()).toContain("tomorrow afternoon");
  });
});
