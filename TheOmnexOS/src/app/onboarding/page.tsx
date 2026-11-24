import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { OnboardingFlow } from "@/components/onboarding/onboarding-flow";
import { isSupabaseConfigured } from "@/lib/env";

export default function OnboardingPage() {
  const supabaseConfigured = isSupabaseConfigured();

  return (
    <div className="hero-horizon flex min-h-full flex-1 flex-col items-center justify-center gap-7 bg-background px-6 py-12">
      <Link href="/">
        <BrandLogo />
      </Link>
      <OnboardingFlow supabaseConfigured={supabaseConfigured} />
    </div>
  );
}
