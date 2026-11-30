import type { VaultRuleRecord } from "@/lib/sample-data";

export type VaultRuleType =
  | "owner_routing"
  | "sop_trigger"
  | "sla_deadline"
  | "escalation_rule"
  | "response_policy"
  | "response_style"
  | "communication_guardrail";

export type VaultRuleTarget = "ghost_tasks" | "email_drafts";

export type VaultRuleReviewStatus = "pending_review" | "approved" | "dismissed";

export interface ManagedVaultRule {
  id: string;
  workspaceId: string;
  sourceDocId: string;
  sourceDocName?: string;
  ruleType: VaultRuleType;
  appliesTo: VaultRuleTarget[];
  title: string;
  originalTitle: string;
  triggerCondition: string;
  expectedAction: string;
  defaultOwner: string | null;
  defaultOwnerId: string | null;
  sourceSnippet: string;
  originalSnippet: string;
  evidenceVerified: boolean;
  reviewStatus: VaultRuleReviewStatus;
  isActive: boolean;
  isStale: boolean;
  userEdited: boolean;
  sourceContentHash: string;
  fingerprint: string;
}

export interface VaultRuleConflict {
  conflictingRuleId: string;
  conflictingRuleTitle: string;
  conflictingDocName?: string;
  reason: string;
}

export const VAULT_RULE_TYPE_META: Record<
  VaultRuleType,
  { label: string; shortLabel: string; description: string }
> = {
  owner_routing: {
    label: "Owner Routing",
    shortLabel: "Owner",
    description: "Assigns a default owner or team for matching requests.",
  },
  sop_trigger: {
    label: "SOP Trigger",
    shortLabel: "SOP",
    description: "Triggers a follow-up step or verification when condition is met.",
  },
  sla_deadline: {
    label: "SLA / Deadline",
    shortLabel: "SLA",
    description: "Defines turnaround time or deadline standards.",
  },
  escalation_rule: {
    label: "Escalation Rule",
    shortLabel: "Escalate",
    description: "Routes exceptions or disputes to a specific approver/team.",
  },
  response_policy: {
    label: "Response Policy",
    shortLabel: "Policy",
    description: "Defines policy requirements that replies must follow.",
  },
  response_style: {
    label: "Response Style",
    shortLabel: "Style",
    description: "Guides tone, structure, and voice for email drafts.",
  },
  communication_guardrail: {
    label: "Guardrail",
    shortLabel: "Guardrail",
    description: "Prohibits unapproved promises, claims, or disclosures.",
  },
};

const STOP_WORDS = new Set([
  "the",
  "and",
  "for",
  "with",
  "from",
  "that",
  "this",
  "into",
  "when",
  "then",
  "must",
  "should",
  "will",
  "any",
  "all",
  "are",
  "not",
  "has",
  "have",
  "been",
  "client",
  "user",
  "email",
  "request",
  "requests",
]);

export function normalizeRuleKey(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Fast, deterministic FNV-1a content hash for stale rule detection (browser + Node).
 */
export function computeVaultContentHash(content: string): string {
  const normalized = content.trim().replace(/\r\n/g, "\n");
  let hash = 0x811c9dc5;
  for (let i = 0; i < normalized.length; i++) {
    hash ^= normalized.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return `fnv1a-${(hash >>> 0).toString(16).padStart(8, "0")}-${normalized.length}`;
}

export function buildVaultRuleFingerprint(
  rule: Pick<ManagedVaultRule, "ruleType" | "originalTitle" | "title" | "triggerCondition">
): string {
  const baseTitle = normalizeRuleKey(rule.originalTitle || rule.title).slice(0, 90);
  const trigger = normalizeRuleKey(rule.triggerCondition).slice(0, 90);
  return `${rule.ruleType}:${baseTitle}:${trigger}`.slice(0, 220);
}

function significantTokens(text: string): Set<string> {
  return new Set(
    normalizeRuleKey(text)
      .split(" ")
      .filter((t) => t.length > 2 && !STOP_WORDS.has(t))
  );
}

function tokenOverlap(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let shared = 0;
  for (const t of a) {
    if (b.has(t)) shared += 1;
  }
  return shared / Math.min(a.size, b.size);
}

function extractNumbers(text: string): string[] {
  return (text.match(/\b\d+(?:\.\d+)?\b/g) ?? []).sort();
}

function hasOpposingPolarity(a: string, b: string): boolean {
  const negRe = /\b(never|do\s+not|don't|must\s+not|reject|deny|decline|prohibit|cannot|can't)\b/i;
  const posRe = /\b(always|must\s+approve|auto[- ]?approve|allow|grant|confirm|refund\s+immediately)\b/i;
  return (negRe.test(a) && posRe.test(b)) || (negRe.test(b) && posRe.test(a));
}

/**
 * Detects potential conflicts between non-dismissed rules across the workspace
 * (both within a single document and across different Brain Vault documents).
 */
export function detectVaultRuleConflicts(
  rules: ManagedVaultRule[]
): Map<string, VaultRuleConflict[]> {
  const conflicts = new Map<string, VaultRuleConflict[]>();
  const activeOrPending = rules.filter((r) => r.reviewStatus !== "dismissed");

  for (let i = 0; i < activeOrPending.length; i++) {
    for (let j = i + 1; j < activeOrPending.length; j++) {
      const a = activeOrPending[i]!;
      const b = activeOrPending[j]!;

      const trigA = significantTokens(`${a.triggerCondition} ${a.title}`);
      const trigB = significantTokens(`${b.triggerCondition} ${b.title}`);
      const overlap = tokenOverlap(trigA, trigB);
      if (overlap < 0.45) continue;

      let reason: string | null = null;

      // 1. Conflicting default owners on overlapping owner_routing / escalation rules
      if (
        a.defaultOwner &&
        b.defaultOwner &&
        normalizeRuleKey(a.defaultOwner) !== normalizeRuleKey(b.defaultOwner) &&
        (a.ruleType === "owner_routing" ||
          b.ruleType === "owner_routing" ||
          a.ruleType === "escalation_rule" ||
          b.ruleType === "escalation_rule")
      ) {
        reason = `Conflicting owner routing (${a.defaultOwner} vs ${b.defaultOwner}) for overlapping trigger.`;
      }

      // 2. Conflicting numeric thresholds on overlapping policy/SLA/SOP rules (e.g. 14 days vs 30 days)
      if (!reason) {
        const numsA = extractNumbers(`${a.triggerCondition} ${a.expectedAction}`);
        const numsB = extractNumbers(`${b.triggerCondition} ${b.expectedAction}`);
        if (
          numsA.length > 0 &&
          numsB.length > 0 &&
          numsA.join(",") !== numsB.join(",")
        ) {
          reason = `Conflicting numeric threshold (${numsA.join(", ")} vs ${numsB.join(", ")}) on overlapping policy.`;
        }
      }

      // 3. Opposing polarity ("never approve" vs "always approve")
      if (!reason && hasOpposingPolarity(a.expectedAction, b.expectedAction)) {
        reason = "Contradictory expected actions detected on overlapping condition.";
      }

      if (reason) {
        const listA = conflicts.get(a.id) ?? [];
        listA.push({
          conflictingRuleId: b.id,
          conflictingRuleTitle: b.title,
          conflictingDocName: b.sourceDocName,
          reason,
        });
        conflicts.set(a.id, listA);

        const listB = conflicts.get(b.id) ?? [];
        listB.push({
          conflictingRuleId: a.id,
          conflictingRuleTitle: a.title,
          conflictingDocName: a.sourceDocName,
          reason,
        });
        conflicts.set(b.id, listB);
      }
    }
  }

  return conflicts;
}

/**
 * Reconciles newly extracted rules against existing persisted rules for a document:
 * - Preserves user-edited, approved, and dismissed rules intact (NEVER overwrites edits or resurrects dismissed).
 * - Marks existing rules `isStale = true` if the document content hash changed.
 * - Preserves existing unedited pending rule UUIDs to avoid duplicate DB rows.
 */
export function reconcileVaultRules(
  existingForDoc: ManagedVaultRule[],
  newlyExtracted: ManagedVaultRule[],
  currentContentHash: string
): {
  reconciled: ManagedVaultRule[];
  added: ManagedVaultRule[];
  skippedCount: number;
} {
  const preserved = existingForDoc
    .filter(
      (r) =>
        r.userEdited ||
        r.reviewStatus === "approved" ||
        r.reviewStatus === "dismissed"
    )
    .map((r) =>
      r.sourceContentHash !== currentContentHash && r.reviewStatus !== "dismissed"
        ? { ...r, isStale: true }
        : r
    );

  const existingPending = existingForDoc.filter(
    (r) => !r.userEdited && r.reviewStatus === "pending_review"
  );

  const nextRules: ManagedVaultRule[] = [...preserved];
  const added: ManagedVaultRule[] = [];
  let skippedCount = 0;

  const matchesRule = (a: ManagedVaultRule, b: ManagedVaultRule) => {
    if (a.fingerprint === b.fingerprint) return true;
    const titleA = normalizeRuleKey(a.originalTitle || a.title);
    const titleB = normalizeRuleKey(b.originalTitle || b.title);
    if (titleA && titleA === titleB && a.ruleType === b.ruleType) return true;
    const snipA = normalizeRuleKey(a.originalSnippet || a.sourceSnippet);
    const snipB = normalizeRuleKey(b.originalSnippet || b.sourceSnippet);
    if (snipA && snipA === snipB && a.ruleType === b.ruleType) return true;
    return false;
  };

  for (const candidate of newlyExtracted) {
    if (nextRules.some((existing) => matchesRule(candidate, existing))) {
      skippedCount += 1;
      continue;
    }

    const matchedPending = existingPending.find((p) =>
      matchesRule(candidate, p)
    );
    if (matchedPending) {
      nextRules.push({
        ...matchedPending,
        isStale: matchedPending.sourceContentHash !== currentContentHash,
      });
      skippedCount += 1;
      continue;
    }

    const fresh: ManagedVaultRule = {
      ...candidate,
      isActive: false, // Always require explicit human activation
      reviewStatus: "pending_review",
      isStale: false,
      sourceContentHash: currentContentHash,
    };
    nextRules.push(fresh);
    added.push(fresh);
  }

  return { reconciled: nextRules, added, skippedCount };
}

/**
 * Selects and ranks ONLY approved + active rules relevant to an incoming thread
 * for a specific AI consumer ("ghost_tasks" or "email_drafts").
 * Inactive or unapproved rules are strictly excluded.
 */
export function rankRelevantVaultRules(
  allRules: ManagedVaultRule[],
  threadText: string,
  target: VaultRuleTarget,
  limit = 12
): ManagedVaultRule[] {
  const eligible = allRules.filter(
    (r) =>
      r.isActive &&
      r.reviewStatus === "approved" &&
      r.appliesTo.includes(target)
  );
  if (eligible.length === 0) return [];

  const threadTokens = significantTokens(threadText);

  const scored = eligible.map((rule) => {
    const ruleTokens = significantTokens(
      `${rule.title} ${rule.triggerCondition} ${rule.expectedAction} ${rule.defaultOwner ?? ""}`
    );
    let score = tokenOverlap(threadTokens, ruleTokens);

    // Communication style & guardrails always carry baseline relevance for email_drafts
    if (
      target === "email_drafts" &&
      (rule.ruleType === "response_style" ||
        rule.ruleType === "communication_guardrail")
    ) {
      score += 0.35;
    }

    return { rule, score };
  });

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((s) => s.rule);
}

/**
 * Formats ONLY approved + active rules into a compact, structured prompt section
 * for Ghost Task Detector or Email Drafting.
 */
export function formatApprovedVaultRulesBlock(rules: ManagedVaultRule[]): string {
  if (rules.length === 0) return "";
  return rules
    .map((r) => {
      const ownerPart = r.defaultOwner ? ` | Default Owner: ${r.defaultOwner}` : "";
      const docPart = r.sourceDocName ? ` | Source Doc: ${r.sourceDocName}` : "";
      return `- [Rule ID: ${r.id}] (${r.ruleType}${docPart}${ownerPart})\n  Title: ${r.title}\n  When: ${r.triggerCondition}\n  Then: ${r.expectedAction}`;
    })
    .join("\n");
}

export function mapVaultRuleRecord(
  r: VaultRuleRecord,
  sourceDocName?: string
): ManagedVaultRule {
  return {
    id: r.id,
    workspaceId: r.workspace_id,
    sourceDocId: r.source_doc_id,
    sourceDocName,
    ruleType: r.rule_type,
    appliesTo: (r.applies_to.filter(
      (t): t is VaultRuleTarget => t === "ghost_tasks" || t === "email_drafts"
    ) as VaultRuleTarget[]),
    title: r.title,
    originalTitle: r.original_title,
    triggerCondition: r.trigger_condition,
    expectedAction: r.expected_action,
    defaultOwner: r.default_owner,
    defaultOwnerId: r.default_owner_id,
    sourceSnippet: r.source_snippet,
    originalSnippet: r.original_snippet,
    evidenceVerified: r.evidence_verified,
    reviewStatus: r.review_status,
    isActive: r.is_active,
    isStale: r.is_stale,
    userEdited: r.user_edited,
    sourceContentHash: r.source_content_hash,
    fingerprint: r.fingerprint,
  };
}

/**
 * Deterministic preview fallback for Brain Vault SOP extraction when Gemini is not configured.
 */
export function extractVaultRulesDeterministic(params: {
  content: string;
  workspaceId: string;
  sourceDocId: string;
  sourceDocName: string;
}): ManagedVaultRule[] {
  const { content, workspaceId, sourceDocId, sourceDocName } = params;
  const contentHash = computeVaultContentHash(content);
  const lines = content
    .split(/\n+|(?<=[.!?])\s+/)
    .map((s) => s.replace(/^[-*•\d.)\s]+/, "").trim())
    .filter((s) => s.length >= 16);

  const rules: ManagedVaultRule[] = [];
  const seen = new Set<string>();

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!;
    let ruleType: VaultRuleType | null = null;
    let appliesTo: VaultRuleTarget[] = ["ghost_tasks", "email_drafts"];

    if (/\b(never|do\s+not|don't|must\s+not|prohibit|without\s+approval)\b/i.test(line)) {
      ruleType = "communication_guardrail";
      appliesTo = ["email_drafts", "ghost_tasks"];
    } else if (/\b(escalat|discrepancy|dispute|legal|cfo|billing\s+team)\b/i.test(line)) {
      ruleType = "escalation_rule";
      appliesTo = ["ghost_tasks", "email_drafts"];
    } else if (/\b(owner|assign|route\s+to|handled\s+by|responsible)\b/i.test(line)) {
      ruleType = "owner_routing";
      appliesTo = ["ghost_tasks"];
    } else if (/\b(within\s+\d+\s+(?:hours?|days?|business\s+days?)|sla|turnaround)\b/i.test(line)) {
      ruleType = "sla_deadline";
      appliesTo = ["ghost_tasks"];
    } else if (/\b(tone|voice|concise|friendly|formal|greeting|sign[- ]?off)\b/i.test(line)) {
      ruleType = "response_style";
      appliesTo = ["email_drafts"];
    } else if (/\b(refund|policy|eligible|eligibility|verify|must|require|if\s+)\b/i.test(line)) {
      ruleType = "sop_trigger";
      appliesTo = ["ghost_tasks", "email_drafts"];
    }

    if (!ruleType) continue;

    const ownerMatch = line.match(
      /\b(?:by|to|owner:|team:?)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?(?:\s+team)?)\b/
    );
    const title = line.length > 72 ? `${line.slice(0, 69).trim()}...` : line;
    const fp = buildVaultRuleFingerprint({
      ruleType,
      title,
      originalTitle: title,
      triggerCondition: line,
    });
    if (seen.has(fp)) continue;
    seen.add(fp);

    rules.push({
      id: `vr-det-${sourceDocId}-${i + 1}`,
      workspaceId,
      sourceDocId,
      sourceDocName,
      ruleType,
      appliesTo,
      title,
      originalTitle: title,
      triggerCondition: line,
      expectedAction: line,
      defaultOwner: ownerMatch ? ownerMatch[1]! : null,
      defaultOwnerId: null,
      sourceSnippet: line,
      originalSnippet: line,
      evidenceVerified: true,
      reviewStatus: "pending_review",
      isActive: false,
      isStale: false,
      userEdited: false,
      sourceContentHash: contentHash,
      fingerprint: fp,
    });

    if (rules.length >= 8) break;
  }

  return rules;
}
