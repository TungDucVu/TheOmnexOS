import type { EmailOtpType } from "@supabase/supabase-js";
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
  const tokenHash = searchParams.get("token_hash");
  const otpType = searchParams.get("type") as EmailOtpType | null;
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

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.redirect(
      `${redirectOrigin}/login?error=auth_callback_failed`
    );
  }

  let authError: string | null = null;

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) authError = error.message;
  } else if (tokenHash && otpType) {
    const { error } = await supabase.auth.verifyOtp({
      type: otpType,
      token_hash: tokenHash,
    });
    if (error) authError = error.message;
  } else {
    authError = "auth_callback_failed";
  }

  if (authError) {
    const loginUrl = new URL("/login", redirectOrigin);
    loginUrl.searchParams.set("error", authError);
    return NextResponse.redirect(loginUrl);
  }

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

  // Newly verified email sign-up or first-time Google OAuth (0 workspaces) -> forward straight to /onboarding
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
