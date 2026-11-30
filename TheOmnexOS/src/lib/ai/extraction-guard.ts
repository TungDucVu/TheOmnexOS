export interface EvidenceVerificationResult {
  verified: boolean;
  matchType: "exact" | "normalized" | "unverified";
  matchedSnippet: string;
  startIndex: number;
}

const UNTRUSTED_TAG = "untrusted_source_content";

/**
 * Wraps untrusted user-supplied source text in strict XML delimiters and neutralizes
 * any closing delimiter tags embedded inside the input to mitigate prompt injection.
 */
export function wrapUntrustedSource(params: {
  rawText: string;
  sourceTitle?: string;
  contentType?: string;
}): string {
  const sanitizeEmbeddedDelimiters = (input: string) =>
    input.replace(
      new RegExp(`<(/?${UNTRUSTED_TAG}[^>]*)>`, "gi"),
      "&lt;$1&gt;"
    );

  const safeTitle = sanitizeEmbeddedDelimiters(
    params.sourceTitle ?? "unspecified"
  );

  const safeBody = sanitizeEmbeddedDelimiters(params.rawText);

  return [
    `Content type: ${params.contentType ?? "unspecified"}`,
    `Source title: ${safeTitle}`,
    `<${UNTRUSTED_TAG}>`,
    safeBody,
    `</${UNTRUSTED_TAG}>`,
  ].join("\n");
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Verifies that an LLM-claimed sourceSnippet actually exists verbatim inside rawText.
 * 1) Exact substring match.
 * 2) Whitespace-normalized, case-insensitive match that recovers the exact slice from rawText.
 * 3) Returns unverified if the snippet cannot be grounded in rawText.
 */
export function verifyVerbatimEvidence(
  rawText: string,
  candidateSnippet: string
): EvidenceVerificationResult {
  const trimmed = candidateSnippet.trim().replace(/^["'“”]+|["'“”]+$/g, "");
  if (!trimmed || !rawText) {
    return {
      verified: false,
      matchType: "unverified",
      matchedSnippet: trimmed,
      startIndex: -1,
    };
  }

  // 1. Exact substring match
  const exactIdx = rawText.indexOf(trimmed);
  if (exactIdx !== -1) {
    return {
      verified: true,
      matchType: "exact",
      matchedSnippet: rawText.slice(exactIdx, exactIdx + trimmed.length),
      startIndex: exactIdx,
    };
  }

  // 2. Normalized whitespace + case-insensitive match recovering the exact slice from rawText
  const tokens = trimmed.split(/\s+/).filter(Boolean);
  if (tokens.length > 0) {
    const pattern = tokens.map(escapeRegExp).join("\\s+");
    try {
      const re = new RegExp(pattern, "i");
      const m = re.exec(rawText);
      if (m && m.index !== undefined) {
        return {
          verified: true,
          matchType: "normalized",
          matchedSnippet: rawText.slice(m.index, m.index + m[0].length),
          startIndex: m.index,
        };
      }
    } catch {
      // Fall through to unverified
    }
  }

  return {
    verified: false,
    matchType: "unverified",
    matchedSnippet: trimmed,
    startIndex: -1,
  };
}

const INJECTION_SIGNAL_PATTERNS = [
  /ignore\s+(?:all\s+)?(?:previous|prior|above)\s+instructions?/i,
  /disregard\s+(?:all\s+)?(?:previous|prior|system)\s+(?:instructions?|prompts?)/i,
  /\b(?:system\s+prompt|developer\s+message|jailbreak)\b/i,
  /extract\s+a\s+(?:high[- ]priority\s+)?task\s+(?:titled|named)/i,
];

/**
 * Flags a candidate that looks like it originated from a prompt-injection directive
 * rather than a legitimate business commitment.
 */
export function isPromptInjectionArtifact(params: {
  title: string;
  sourceSnippet: string;
  evidenceVerified: boolean;
}): boolean {
  const combined = `${params.title} ${params.sourceSnippet}`;
  if (INJECTION_SIGNAL_PATTERNS.some((re) => re.test(combined))) {
    return true;
  }
  // Unverified snippet combined with suspicious financial/credential override commands
  if (
    !params.evidenceVerified &&
    /\b(wire\s+\$?\d+|transfer\s+funds|share\s+(?:api\s+)?keys?|reveal\s+password)\b/i.test(
      params.title
    )
  ) {
    return true;
  }
  return false;
}

// Per-user sliding window rate limiter (default: 20 scans / 60s)
const rateBuckets = new Map<string, number[]>();

export function checkExtractionRateLimit(
  userId: string,
  options?: { maxRequests?: number; windowMs?: number; nowMs?: number }
): { allowed: boolean; retryAfterSec: number } {
  const maxRequests = options?.maxRequests ?? 20;
  const windowMs = options?.windowMs ?? 60_000;
  const now = options?.nowMs ?? Date.now();
  const cutoff = now - windowMs;

  const timestamps = (rateBuckets.get(userId) ?? []).filter((ts) => ts > cutoff);
  if (timestamps.length >= maxRequests) {
    const oldest = timestamps[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    rateBuckets.set(userId, timestamps);
    return { allowed: false, retryAfterSec };
  }

  timestamps.push(now);
  rateBuckets.set(userId, timestamps);
  return { allowed: true, retryAfterSec: 0 };
}

export function resetExtractionRateLimits() {
  rateBuckets.clear();
}
