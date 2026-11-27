import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { workspacePath } from "@/lib/workspace-routing";

export const NEW_SIGNUP_COOKIE = "omnex_new_signup";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const intent = searchParams.get("intent") === "signup" ? "signup" : "login";
  const next = searchParams.get("next");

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
          const target = safeNext ?? workspacePath(existingWorkspace.name, "workspace");
          const res = NextResponse.redirect(`${origin}${target}`);
          res.cookies.delete(NEW_SIGNUP_COOKIE);
          return res;
        }

        // Newly signed-up account (0 workspaces AND came from /signup) -> ONLY path into /onboarding
        if (intent === "signup") {
          const res = NextResponse.redirect(`${origin}/onboarding`);
          res.cookies.set(NEW_SIGNUP_COOKIE, "1", {
            httpOnly: true,
            sameSite: "lax",
            path: "/",
            maxAge: 60 * 30,
          });
          return res;
        }

        // Signed in via /login with no workspace yet -> prompt to sign up cleanly
        return NextResponse.redirect(`${origin}/signup`);
      }
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`);
}
