import { createServerClient } from "@supabase/ssr";
import { cookies, headers } from "next/headers";
import { getSupabaseCookieDomain } from "@/lib/domains";
import { isSupabaseConfigured } from "@/lib/env";

/**
 * Server-side Supabase client forwarding the authenticated user's cookies.
 * Always uses the public anon/publishable key so PostgreSQL Row Level Security (RLS)
 * is strictly enforced on every query. Never use service_role here.
 */
export async function createServerSupabaseClient() {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const [cookieStore, headerStore] = await Promise.all([cookies(), headers()]);
  const host =
    headerStore.get("x-forwarded-host") ?? headerStore.get("host") ?? "";
  const cookieDomain = getSupabaseCookieDomain(host);

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookieOptions: cookieDomain
        ? {
            domain: cookieDomain,
            path: "/",
            sameSite: "lax",
            secure: true,
          }
        : undefined,
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(
                name,
                value,
                cookieDomain
                  ? { ...options, domain: cookieDomain, secure: true }
                  : options
              );
            });
          } catch {
            // Safe to ignore when called from a Server Component where cookies are read-only;
            // session refresh is handled in proxy/middleware.
          }
        },
      },
    }
  );
}

/**
 * Verifies the user's JWT with Supabase Auth server-side (never trusts client-supplied IDs).
 */
export async function getAuthenticatedUser() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { user: null, supabase: null, configured: false as const };
  }

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return { user: null, supabase, configured: true as const };
  }

  return { user, supabase, configured: true as const };
}
