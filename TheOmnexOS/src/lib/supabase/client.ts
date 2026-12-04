import { createBrowserClient } from "@supabase/ssr";
import { getSupabaseCookieDomain } from "@/lib/domains";
import { isSupabaseConfigured } from "@/lib/env";

export function createClient() {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const cookieDomain =
    typeof window !== "undefined"
      ? getSupabaseCookieDomain(window.location.hostname)
      : undefined;

  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    cookieDomain
      ? {
          cookieOptions: {
            domain: cookieDomain,
            path: "/",
            sameSite: "lax",
            secure: true,
          },
        }
      : undefined
  );
}
