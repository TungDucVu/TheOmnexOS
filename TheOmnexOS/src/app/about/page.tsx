import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/marketing/site-chrome";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Company",
  description:
    "About Omnex Labs: building the proactive AI operating system for private, calm work.",
};

const PRINCIPLES = [
  {
    title: "Isolation is non-negotiable",
    detail:
      "Client work is confidential. Security boundaries live in the database, never in fragile prompts.",
  },
  {
    title: "Proactive over reactive",
    detail:
      "Software should catch forgotten commitments before they slip instead of waiting for manual data entry.",
  },
  {
    title: "Calm, fast interfaces",
    detail:
      "Zero clutter, keyboard-first speed, and drafts that sound like you instead of generic AI output.",
  },
] as const;

export default function AboutPage() {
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
              Company
            </span>
            <h1
              style={{ animationDelay: "100ms" }}
              className="animate-hero-enter max-w-3xl text-balance text-4xl font-medium tracking-[-0.03em] text-foreground sm:text-5xl"
            >
              Building a calmer way to work with AI
            </h1>
            <p
              style={{ animationDelay: "200ms" }}
              className="animate-hero-enter max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg"
            >
              Omnex Labs builds TheOmnexOS, one proactive work brain that keeps
              every client, project, and team strictly separated and private.
            </p>
          </div>
        </section>

        <section className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-14 sm:gap-12 sm:px-6 sm:py-20">
          <div className="grid grid-cols-1 border-t border-l border-border md:grid-cols-3">
            {PRINCIPLES.map((item) => (
              <div
                key={item.title}
                className="flex flex-col gap-2 border-r border-b border-border bg-card/30 p-8"
              >
                <h2 className="text-base font-medium text-foreground">
                  {item.title}
                </h2>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {item.detail}
                </p>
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
              Start free
            </Link>
            <Link
              href="/demo"
              className={cn(
                buttonVariants({
                  variant: "outline",
                  size: "lg",
                  className: "h-10 px-5 text-sm font-medium",
                }),
                "press-tactile"
              )}
            >
              Contact us
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
