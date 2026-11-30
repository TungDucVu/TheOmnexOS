import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { resetExtractionRateLimits } from "@/lib/ai/extraction-guard";
import { checkDistributedRateLimit } from "@/lib/ai/rate-limit";

describe("Distributed Rate Limiter Failure Behavior", () => {
  beforeEach(() => {
    resetExtractionRateLimits();
    vi.restoreAllMocks();
  });

  it("uses postgres backend when RPC succeeds", async () => {
    const mockSupabase = {
      rpc: vi.fn(async () => ({
        data: { allowed: true, remaining: 19, retryAfterSec: 0 },
        error: null,
      })),
    } as unknown as SupabaseClient;

    const res = await checkDistributedRateLimit({
      supabase: mockSupabase,
      userId: "11111111-1111-4111-8111-111111111111",
      bucket: "extract_tasks",
    });

    expect(res.allowed).toBe(true);
    expect(res.backend).toBe("postgres");
  });

  it("degrades to memory_fallback in non-production when Postgres RPC errors", async () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const mockSupabase = {
      rpc: vi.fn(async () => ({
        data: null,
        error: { message: "connection timeout" },
      })),
    } as unknown as SupabaseClient;

    const res = await checkDistributedRateLimit({
      supabase: mockSupabase,
      userId: "11111111-1111-4111-8111-111111111111",
      bucket: "extract_tasks",
      failClosed: false,
    });

    expect(res.allowed).toBe(true);
    expect(res.backend).toBe("memory_fallback");
    expect(warnSpy).toHaveBeenCalledOnce();
  });

  it("fails closed when Postgres RPC errors with failClosed=true (production behavior)", async () => {
    const errSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const mockSupabase = {
      rpc: vi.fn(async () => {
        throw new Error("ECONNREFUSED");
      }),
    } as unknown as SupabaseClient;

    const res = await checkDistributedRateLimit({
      supabase: mockSupabase,
      userId: "11111111-1111-4111-8111-111111111111",
      bucket: "extract_tasks",
      failClosed: true,
    });

    expect(res.allowed).toBe(false);
    expect(res.backend).toBe("fail_closed");
    expect(res.retryAfterSec).toBe(15);
    expect(res.fallbackReason).toContain("ECONNREFUSED");
    expect(errSpy).toHaveBeenCalledOnce();
  });
});
