import type { Metadata } from "next";
import { OnboardingFlow } from "@/components/onboarding/onboarding-flow";

export const metadata: Metadata = {
  title: "Dev · Onboarding Sandbox",
  description:
    "Unauthenticated developer sandbox for testing the full TheOmnexOS welcome onboarding flow and design.",
};

export default function DevOnboardingPage() {
  return (
    <OnboardingFlow
      supabaseConfigured={false}
      isAuthenticated={false}
      sandboxMode
    />
  );
}
