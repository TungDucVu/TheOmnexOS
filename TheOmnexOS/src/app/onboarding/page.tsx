import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { OnboardingFlow } from "@/components/onboarding/onboarding-flow";
import { getAuthenticatedUser } from "@/lib/supabase/server";
import { workspacePath } from "@/lib/workspace-routing";

const NEW_SIGNUP_COOKIE = "omnex_new_signup";

export default async function OnboardingPage() {
  const [{ user, supabase, configured }, cookieStore] = await Promise.all([
    getAuthenticatedUser(),
    cookies(),
  ]);

  // Onboarding is strictly gated to newly signed-up accounts coming from /signup -> OAuth callback.
  if (!configured || !user || !supabase) {
    redirect("/signup");
  }

  const { data: workspaces } = await supabase
    .from("workspaces")
    .select("id, name")
    .order("created_at", { ascending: true })
    .limit(1);

  if (workspaces && workspaces.length > 0) {
    redirect(workspacePath(workspaces[0].name, "workspace"));
  }

  const hasNewSignupGate = cookieStore.get(NEW_SIGNUP_COOKIE)?.value === "1";
  const isVerifiedAccount = Boolean(user.email_confirmed_at);
  if (!hasNewSignupGate && !isVerifiedAccount) {
    redirect("/signup");
  }

  const initialUserName =
    (user.user_metadata?.full_name as string | undefined) ||
    (user.user_metadata?.name as string | undefined) ||
    "";

  return (
    <OnboardingFlow
      supabaseConfigured={true}
      isAuthenticated={true}
      initialUserName={initialUserName}
    />
  );
}
