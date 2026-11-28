import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { workspacePath } from "@/lib/workspace-routing";

export const NEW_SIGNUP_COOKIE = "omnex_new_signup";

function resolveRedirectOrigin(request: Request, fallbackOrigin: string): string {
  const isLocal = process.env.NODE_ENV === "development";
  if (isLocal) return fallbackOrigin;

  const forwardedHost = request.headers.get("x-forwarded-host");
  if (forwardedHost) {
    const proto = request.headers.get("x-forwarded-proto") ?? "https";
    return `${proto}://${forwardedHost}`;
  }
  return fallbackOrigin;
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const redirectOrigin = resolveRedirectOrigin(request, origin);
  const code = searchParams.get("code");
  const oauthError =
    searchParams.get("error_description") ?? searchParams.get("error");
  const next = searchParams.get("next");

  if (oauthError) {
    const loginUrl = new URL("/login", redirectOrigin);
    loginUrl.searchParams.set("error", oauthError);
    return NextResponse.redirect(loginUrl);
  }

  // Ensure redirect target stays strictly relative to prevent open redirect attacks
  const safeNext =
    next &&
    next.startsWith("/") &&
    !next.startsWith("//") &&
    !next.startsWith("/onboarding")
      ? next
      : null;

  if (code) {
    const supabase = await createServerSupabaseClient();
    if (supabase) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) {
        const { data: workspaces } = await supabase
          .from("workspaces")
          .select("id, name")
          .order("created_at", { ascending: true })
          .limit(1);

        const existingWorkspace = workspaces?.[0];

        // Existing account (already has a workspace) -> never enters /onboarding
        if (existingWorkspace) {
          const target =
            safeNext ?? workspacePath(existingWorkspace.name, "workspace");
          const res = NextResponse.redirect(`${redirectOrigin}${target}`);
          res.cookies.delete(NEW_SIGNUP_COOKIE);
          return res;
        }

        // New account with 0 workspaces (from /signup or first-time Google OAuth) -> /onboarding
        const res = NextResponse.redirect(`${redirectOrigin}/onboarding`);
        res.cookies.set(NEW_SIGNUP_COOKIE, "1", {
          httpOnly: true,
          sameSite: "lax",
          secure: process.env.NODE_ENV === "production",
          path: "/",
          maxAge: 60 * 30,
        });
        return res;
      }

      const loginUrl = new URL("/login", redirectOrigin);
      loginUrl.searchParams.set("error", error.message);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.redirect(
    `${redirectOrigin}/login?error=auth_callback_failed`
  );
}
