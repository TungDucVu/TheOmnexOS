import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/auth-form";
import { isSupabaseConfigured } from "@/lib/env";

export const metadata: Metadata = {
  title: "Sign up",
  description:
    "Create your TheOmnexOS account with Google and build your first private workspace.",
};

export default function SignUpPage() {
  const supabaseConfigured = isSupabaseConfigured();

  return (
    <div className="relative flex min-h-full flex-1 items-center justify-center overflow-hidden bg-background px-4 py-12 sm:px-6">
      <div
        aria-hidden="true"
        className="hero-violet-stage pointer-events-none absolute inset-0 opacity-50"
      />
      <div className="animate-hero-enter relative flex w-full justify-center">
        <Suspense fallback={null}>
          <AuthForm mode="signup" supabaseConfigured={supabaseConfigured} />
        </Suspense>
      </div>
    </div>
  );
}
