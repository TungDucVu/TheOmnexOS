import type { SupabaseClient } from "@supabase/supabase-js";
import { checkExtractionRateLimit } from "@/lib/ai/extraction-guard";

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSec: number;
  backend: "postgres" | "memory_fallback" | "fail_closed";
  fallbackReason?: string;
}

/**
 * Checks per-user API rate limit using Postgres RPC (`public.check_api_rate_limit`)
 * so limits are shared across serverless instances and cold starts with zero paid infra.
 *
 * Failure behavior:
 * - In production (or when `failClosed: true`) with Supabase configured, a Postgres
 *   rate-limiter failure FAILS CLOSED (`allowed: false`, `backend: "fail_closed"`)
 *   to prevent unthrottled AI quota spend across serverless instances.
 * - In development/test/preview mode, gracefully degrades to per-process `memory_fallback`
 *   with structured warning logs.
 */
export async function checkDistributedRateLimit(params: {
  supabase: SupabaseClient | null;
  userId: string | null;
  bucket: string;
  limit?: number;
  windowSeconds?: number;
  failClosed?: boolean;
}): Promise<RateLimitResult> {
  const limit = params.limit ?? 20;
  const windowSeconds = params.windowSeconds ?? 60;
  const shouldFailClosed =
    params.failClosed ??
    (process.env.NODE_ENV === "production" &&
      process.env.RATE_LIMIT_ALLOW_MEMORY_FALLBACK !== "true");

  if (params.supabase && params.userId) {
    let failureReason: string | null = null;
    try {
      const { data, error } = await params.supabase.rpc(
        "check_api_rate_limit",
        {
          p_bucket: params.bucket,
          p_limit: limit,
          p_window_seconds: windowSeconds,
        }
      );

      if (!error && data && typeof data === "object") {
        const result = data as {
          allowed?: boolean;
          remaining?: number;
          retryAfterSec?: number;
        };
        return {
          allowed: Boolean(result.allowed),
          remaining: Number(result.remaining ?? 0),
          retryAfterSec: Number(result.retryAfterSec ?? 0),
          backend: "postgres",
        };
      }
      failureReason = error?.message ?? "Invalid RPC response";
    } catch (err) {
      failureReason = err instanceof Error ? err.message : String(err);
    }

    if (shouldFailClosed) {
      console.error(
        JSON.stringify({
          event: "rate_limit_fail_closed",
          bucket: params.bucket,
          userId: params.userId,
          reason: failureReason,
        })
      );
      return {
        allowed: false,
        remaining: 0,
        retryAfterSec: 15,
        backend: "fail_closed",
        fallbackReason: failureReason,
      };
    }

    console.warn(
      JSON.stringify({
        event: "rate_limit_memory_fallback",
        bucket: params.bucket,
        userId: params.userId,
        reason: failureReason,
      })
    );
  }

  const key = `${params.bucket}:${params.userId ?? "anonymous-local"}`;
  const mem = checkExtractionRateLimit(key);
  return {
    allowed: mem.allowed,
    remaining: mem.allowed ? Math.max(0, limit - 1) : 0,
    retryAfterSec: mem.retryAfterSec,
    backend: "memory_fallback",
  };
}
