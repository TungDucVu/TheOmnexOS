import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/marketing/site-chrome";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Documentation",
  description:
    "Technical documentation for TheOmnexOS: PostgreSQL Row Level Security, server JWT auth, and Docker self-hosting.",
};

const DOC_SECTIONS = [
  {
    title: "Database isolation",
    file: "rls.sql",
    detail:
      "Every query to workspaces, knowledge_items, and tasks runs under PostgreSQL Row Level Security bound to auth.uid().",
    code: (
      <>
        <span className="text-[#c678dd]">CREATE POLICY</span>{" "}
        <span className="text-[#98c379]">&quot;tenant_iso&quot;</span>{" "}
        <span className="text-[#c678dd]">ON</span>{" "}
        <span className="text-[#e5c07b]">tasks</span>
        {"\n"}
        <span className="text-[#c678dd]">USING</span>{" "}
        <span className="text-[#abb2bf]">(</span>
        <span className="text-[#61afef]">auth.uid</span>
        <span className="text-[#abb2bf]">() = </span>
        <span className="text-[#e06c75]">user_id</span>
        <span className="text-[#abb2bf]">);</span>
      </>
    ),
  },
  {
    title: "Server-verified JWT",
    file: "server.ts",
    detail:
      "All user-facing API routes forward the authenticated session cookie. The service_role key is never used on user requests.",
    code: (
      <>
        <span className="text-[#c678dd]">const</span>{" "}
        <span className="text-[#abb2bf]">{"{ "}</span>
        <span className="text-[#e06c75]">user</span>
        <span className="text-[#abb2bf]">{" } = "}</span>
        <span className="text-[#c678dd]">await</span>{" "}
        <span className="text-[#61afef]">getUser</span>
        <span className="text-[#abb2bf]">();</span>
        {"\n"}
        <span className="text-[#c678dd]">if</span>{" "}
        <span className="text-[#abb2bf]">(!</span>
        <span className="text-[#e06c75]">user</span>
        <span className="text-[#abb2bf]">) </span>
        <span className="text-[#c678dd]">return</span>{" "}
        <span className="text-[#e5c07b]">json</span>
        <span className="text-[#abb2bf]">(</span>
        <span className="text-[#d19a66]">401</span>
        <span className="text-[#abb2bf]">);</span>
      </>
    ),
  },
  {
    title: "Standalone Docker self-hosting",
    file: "Dockerfile",
    detail:
      "Ship TheOmnexOS on any private VPS, AWS/GCP VPC, or on-premise cluster with Next.js standalone output.",
    code: (
      <>
        <span className="text-[#c678dd]">FROM</span>{" "}
        <span className="text-[#e5c07b]">node:22-alpine</span>
        {"\n"}
        <span className="text-[#c678dd]">COPY</span>{" "}
        <span className="text-[#98c379]">.next/standalone</span>{" "}
        <span className="text-[#abb2bf]">./</span>
        {"\n"}
        <span className="text-[#c678dd]">CMD</span>{" "}
        <span className="text-[#abb2bf]">[</span>
        <span className="text-[#98c379]">&quot;node&quot;</span>
        <span className="text-[#abb2bf]">, </span>
        <span className="text-[#98c379]">&quot;server.js&quot;</span>
        <span className="text-[#abb2bf]">]</span>
      </>
    ),
  },
] as const;

export default function DocsPage() {
  return (
    <div className="flex min-h-full flex-col bg-background text-foreground">
      <SiteHeader />

      <main className="flex-1">
        <section className="border-b border-border">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-16 sm:px-6 sm:py-20 lg:py-24">
            <span className="animate-hero-enter font-mono text-xs text-primary">
              Documentation
            </span>
            <h1
              style={{ animationDelay: "100ms" }}
              className="animate-hero-enter max-w-3xl text-balance text-4xl font-medium tracking-[-0.03em] text-foreground sm:text-5xl"
            >
              Architecture &amp; security reference
            </h1>
            <p
              style={{ animationDelay: "200ms" }}
              className="animate-hero-enter max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg"
            >
              How TheOmnexOS enforces tenant isolation, handles AI context, and
              deploys on your own infrastructure.
            </p>
          </div>
        </section>

        <section className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-14 sm:gap-12 sm:px-6 sm:py-20">
          <div className="grid grid-cols-1 border-t border-l border-border md:grid-cols-3">
            {DOC_SECTIONS.map((spec) => (
              <div
                key={spec.title}
                className="flex flex-col justify-between gap-6 border-r border-b border-border bg-card/30 p-7 transition-colors duration-150 hover:bg-card/60"
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-medium text-foreground">
                      {spec.title}
                    </h2>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      {spec.file}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {spec.detail}
                  </p>
                </div>

                <pre className="overflow-x-auto rounded-lg border border-white/[0.07] bg-[#090a0d] p-3.5 font-mono text-[11px] leading-relaxed">
                  <code>{spec.code}</code>
                </pre>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/onboarding"
              className={cn(
                buttonVariants({ size: "lg" }),
                "cta-bone h-10 px-5 text-sm font-medium"
              )}
            >
              60s setup
            </Link>
            <Link
              href="/workspace"
              className={cn(
                buttonVariants({
                  variant: "outline",
                  size: "lg",
                  className: "h-10 px-5 text-sm font-medium",
                }),
                "press-tactile"
              )}
            >
              Open workspace
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
