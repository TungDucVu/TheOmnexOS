import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { AuthForm } from "@/components/auth/auth-form";
import { isSupabaseConfigured } from "@/lib/env";

export default function LoginPage() {
  const supabaseConfigured = isSupabaseConfigured();

  return (
    <div className="flex min-h-full flex-1 flex-col items-center justify-center gap-8 bg-background px-6 py-12">
      <Link href="/" className="animate-hero-enter">
        <BrandLogo />
      </Link>
      <div style={{ animationDelay: "100ms" }} className="animate-hero-enter">
        <AuthForm supabaseConfigured={supabaseConfigured} />
      </div>
    </div>
  );
}
