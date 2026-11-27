import type { Metadata } from "next";
import Link from "next/link";
import { Check } from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/marketing/site-chrome";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Simple pricing for freelancers, agencies, and enterprise teams. Start free in 60 seconds.",
};

const PLANS = [
  {
    name: "Free",
    price: "$0",
    cadence: "forever",
    summary: "For individuals trying isolated AI workspaces.",
    cta: "Start free",
    href: "/onboarding",
    featured: false,
    features: [
      "Up to 3 isolated workspaces",
      "Ghost Task Detector",
      "Brain Vault notes & .md uploads",
      "Voice-matched AI drafts",
    ],
  },
  {
    name: "Pro",
    price: "$19",
    cadence: "per month",
    summary: "For freelancers, consultants, and solo operators.",
    cta: "Get started",
    href: "/onboarding",
    featured: true,
    features: [
      "Unlimited private workspaces",
      "Priority Ghost Task extraction",
      "Unlimited Brain Vault documents",
      "Custom tone presets per client",
      "Keyboard Command Palette (⌘K)",
    ],
  },
  {
    name: "Team & Enterprise",
    price: "Custom",
    cadence: "25+ seats",
    summary: "For agencies, sales teams, and private cloud deployments.",
    cta: "Book a demo",
    href: "/demo",
    featured: false,
    features: [
      "Shared department workspaces",
      "PostgreSQL RLS tenant policies",
      "Zero model training guarantee",
      "Standalone Docker self-hosting",
      "Dedicated onboarding & SLA",
    ],
  },
] as const;

export default function PricingPage() {
  return (
    <div className="flex min-h-full flex-col bg-background text-foreground">
      <SiteHeader />

      <main className="flex-1">
        <section className="relative overflow-hidden border-b border-border">
          <div
            aria-hidden="true"
            className="hero-violet-stage pointer-events-none absolute inset-0"
          />
          <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-16 sm:gap-6 sm:px-6 sm:py-20 lg:py-24">
            <span className="animate-hero-enter font-mono text-xs text-primary">
              Pricing
            </span>
            <h1
              style={{ animationDelay: "100ms" }}
              className="animate-hero-enter max-w-2xl text-balance text-4xl font-medium tracking-[-0.03em] text-foreground sm:text-5xl"
            >
              Start free. Scale when your work grows.
            </h1>
            <p
              style={{ animationDelay: "200ms" }}
              className="animate-hero-enter max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg"
            >
              No sales gate required to begin. Upgrade when you need unlimited
              workspaces or private cloud self-hosting.
            </p>
          </div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="grid grid-cols-1 border-t border-l border-border md:grid-cols-3">
            {PLANS.map((plan) => (
              <div
                key={plan.name}
                className={cn(
                  "flex flex-col justify-between gap-8 border-r border-b border-border p-8",
                  plan.featured ? "bg-card/70" : "bg-card/30"
                )}
              >
                <div className="flex flex-col gap-6">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-medium text-foreground">
                      {plan.name}
                    </h2>
                    {plan.featured ? (
                      <span className="font-mono text-[11px] text-primary">
                        Popular
                      </span>
                    ) : null}
                  </div>

                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-medium tracking-[-0.03em] tabular-nums text-foreground">
                      {plan.price}
                    </span>
                    <span className="font-mono text-xs text-muted-foreground">
                      {plan.cadence}
                    </span>
                  </div>

                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {plan.summary}
                  </p>

                  <ul className="flex flex-col gap-2.5 border-t border-border pt-6 text-sm text-muted-foreground">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <Check
                          className="mt-0.5 size-4 shrink-0 text-[#4cc38a]"
                          strokeWidth={1.75}
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href={plan.href}
                  className={cn(
                    buttonVariants({
                      variant: plan.featured ? "default" : "outline",
                      size: "lg",
                      className: "h-10 w-full text-sm font-medium",
                    }),
                    plan.featured ? "cta-bone" : "press-tactile"
                  )}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
