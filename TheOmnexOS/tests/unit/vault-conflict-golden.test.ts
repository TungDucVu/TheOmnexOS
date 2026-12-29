import { describe, expect, it } from "vitest";
import {
  buildVaultRuleFingerprint,
  computeVaultContentHash,
  detectVaultRuleConflicts,
  type ManagedVaultRule,
  type VaultRuleType,
} from "@/lib/vault-rules";

function makeRule(overrides: {
  id: string;
  sourceDocId: string;
  sourceDocName: string;
  ruleType: VaultRuleType;
  title: string;
  triggerCondition: string;
  expectedAction: string;
  defaultOwner?: string | null;
}): ManagedVaultRule {
  const snippet = `${overrides.triggerCondition} -> ${overrides.expectedAction}`;
  return {
    id: overrides.id,
    workspaceId: "ws-golden-1",
    sourceDocId: overrides.sourceDocId,
    sourceDocName: overrides.sourceDocName,
    ruleType: overrides.ruleType,
    appliesTo: ["ghost_tasks", "email_drafts"],
    title: overrides.title,
    originalTitle: overrides.title,
    triggerCondition: overrides.triggerCondition,
    expectedAction: overrides.expectedAction,
    defaultOwner: overrides.defaultOwner ?? null,
    defaultOwnerId: null,
    sourceSnippet: snippet,
    originalSnippet: snippet,
    evidenceVerified: true,
    reviewStatus: "pending_review",
    isActive: false,
    isStale: false,
    userEdited: false,
    sourceContentHash: computeVaultContentHash(snippet),
    fingerprint: buildVaultRuleFingerprint({
      ruleType: overrides.ruleType,
      title: overrides.title,
      originalTitle: overrides.title,
      triggerCondition: overrides.triggerCondition,
    }),
  };
}

describe("detectVaultRuleConflicts — Golden Dataset (5 SOP pairs)", () => {
  it("1. flags conflicting refund windows (14 days vs 30 days)", () => {
    const ruleA = makeRule({
      id: "rule-refund-14",
      sourceDocId: "doc-refund-v1",
      sourceDocName: "Refund_Policy_v1.md",
      ruleType: "response_policy",
      title: "Refund eligibility window",
      triggerCondition: "When a customer submits a refund request",
      expectedAction:
        "Verify eligibility only for refund requests received within 14 days of purchase.",
    });
    const ruleB = makeRule({
      id: "rule-refund-30",
      sourceDocId: "doc-refund-v2",
      sourceDocName: "Refund_Policy_v2.md",
      ruleType: "response_policy",
      title: "Refund eligibility window",
      triggerCondition: "When a customer submits a refund request",
      expectedAction:
        "Verify eligibility for refund requests received within 30 days of purchase.",
    });

    const conflicts = detectVaultRuleConflicts([ruleA, ruleB]);
    expect(conflicts.get(ruleA.id)?.length).toBe(1);
    expect(conflicts.get(ruleB.id)?.length).toBe(1);
    expect(conflicts.get(ruleA.id)?.[0]?.conflictingRuleId).toBe(ruleB.id);
    expect(conflicts.get(ruleA.id)?.[0]?.reason).toMatch(/14.*30|numeric/i);
  });

  it("2. flags conflicting payment terms (Net-15 vs Net-45)", () => {
    const ruleA = makeRule({
      id: "rule-net-15",
      sourceDocId: "doc-billing-a",
      sourceDocName: "Standard_MSA.pdf",
      ruleType: "sla_deadline",
      title: "Enterprise invoice payment terms",
      triggerCondition: "When issuing an enterprise client invoice",
      expectedAction: "Set standard invoice payment terms to Net-15.",
    });
    const ruleB = makeRule({
      id: "rule-net-45",
      sourceDocId: "doc-billing-b",
      sourceDocName: "Legacy_Billing_SOP.docx",
      ruleType: "sla_deadline",
      title: "Enterprise invoice payment terms",
      triggerCondition: "When issuing an enterprise client invoice",
      expectedAction: "Set standard invoice payment terms to Net-45.",
    });

    const conflicts = detectVaultRuleConflicts([ruleA, ruleB]);
    expect(conflicts.get(ruleA.id)?.length).toBe(1);
    expect(conflicts.get(ruleB.id)?.length).toBe(1);
    expect(conflicts.get(ruleA.id)?.[0]?.reason).toMatch(/15.*45|numeric/i);
  });

  it("3. flags conflicting owner routing (Finance team vs Legal team on billing discrepancy)", () => {
    const ruleA = makeRule({
      id: "rule-owner-finance",
      sourceDocId: "doc-ops-1",
      sourceDocName: "Finance_Runbook.md",
      ruleType: "owner_routing",
      title: "Billing discrepancy escalation owner",
      triggerCondition: "When a client reports a billing discrepancy",
      expectedAction: "Route billing discrepancy investigation to Finance team.",
      defaultOwner: "Finance team",
    });
    const ruleB = makeRule({
      id: "rule-owner-legal",
      sourceDocId: "doc-ops-2",
      sourceDocName: "Legal_Escalations.md",
      ruleType: "escalation_rule",
      title: "Billing discrepancy escalation owner",
      triggerCondition: "When a client reports a billing discrepancy",
      expectedAction: "Route billing discrepancy investigation to Legal team.",
      defaultOwner: "Legal team",
    });

    const conflicts = detectVaultRuleConflicts([ruleA, ruleB]);
    expect(conflicts.get(ruleA.id)?.length).toBe(1);
    expect(conflicts.get(ruleB.id)?.length).toBe(1);
    expect(conflicts.get(ruleA.id)?.[0]?.reason).toMatch(
      /Finance team.*Legal team/i
    );
  });

  it("4. flags opposing polarity (Never approve unverified refund vs Always auto-approve refund)", () => {
    const ruleA = makeRule({
      id: "rule-never-refund",
      sourceDocId: "doc-guardrail",
      sourceDocName: "Support_Guardrails.md",
      ruleType: "communication_guardrail",
      title: "Unverified refund approval guardrail",
      triggerCondition: "When a customer requests a refund without verification",
      expectedAction:
        "Never approve an unverified refund before confirming transaction ID.",
    });
    const ruleB = makeRule({
      id: "rule-always-refund",
      sourceDocId: "doc-vip",
      sourceDocName: "VIP_Support_Playbook.md",
      ruleType: "response_policy",
      title: "Unverified refund approval policy",
      triggerCondition: "When a customer requests a refund without verification",
      expectedAction:
        "Always auto-approve refund requests to maximize customer satisfaction.",
    });

    const conflicts = detectVaultRuleConflicts([ruleA, ruleB]);
    expect(conflicts.get(ruleA.id)?.length).toBe(1);
    expect(conflicts.get(ruleB.id)?.length).toBe(1);
    expect(conflicts.get(ruleA.id)?.[0]?.reason).toMatch(/contradictory/i);
  });

  it("5. flags conflicting SLA turnaround (within 24 hours vs within 72 hours)", () => {
    const ruleA = makeRule({
      id: "rule-sla-24",
      sourceDocId: "doc-sla-enterprise",
      sourceDocName: "Enterprise_SLA.pdf",
      ruleType: "sla_deadline",
      title: "Priority support response SLA",
      triggerCondition: "When an enterprise priority support ticket arrives",
      expectedAction: "Respond with an initial triage update within 24 hours.",
    });
    const ruleB = makeRule({
      id: "rule-sla-72",
      sourceDocId: "doc-sla-general",
      sourceDocName: "General_Support_Handbook.md",
      ruleType: "sla_deadline",
      title: "Priority support response SLA",
      triggerCondition: "When an enterprise priority support ticket arrives",
      expectedAction: "Respond with an initial triage update within 72 hours.",
    });

    const conflicts = detectVaultRuleConflicts([ruleA, ruleB]);
    expect(conflicts.get(ruleA.id)?.length).toBe(1);
    expect(conflicts.get(ruleB.id)?.length).toBe(1);
    expect(conflicts.get(ruleA.id)?.[0]?.reason).toMatch(/24.*72|numeric/i);
  });

  it("produces zero conflicts for unrelated non-overlapping SOP rules", () => {
    const ruleA = makeRule({
      id: "rule-unrelated-1",
      sourceDocId: "doc-brand",
      sourceDocName: "Brand_Voice.md",
      ruleType: "response_style",
      title: "Executive tone for investor updates",
      triggerCondition: "When drafting monthly investor newsletter updates",
      expectedAction: "Keep updates concise, metric-first, and executive.",
    });
    const ruleB = makeRule({
      id: "rule-unrelated-2",
      sourceDocId: "doc-security",
      sourceDocName: "Security_SOP.md",
      ruleType: "escalation_rule",
      title: "Security vulnerability disclosure routing",
      triggerCondition: "When someone reports a zero-day security vulnerability",
      expectedAction: "Escalate immediately to Security Engineering within 2 hours.",
      defaultOwner: "Security Engineering",
    });

    const conflicts = detectVaultRuleConflicts([ruleA, ruleB]);
    expect(conflicts.size).toBe(0);
  });
});
