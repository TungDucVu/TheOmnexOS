import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/marketing/site-chrome";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface PlaceholderPageSpec {
  section: string;
  sectionHref: string;
  title: string;
  summary: string;
  statusLabel?: string;
  highlights: { title: string; detail: string }[];
}

export function MarketingPlaceholderPage({
  spec,
}: {
  spec: PlaceholderPageSpec;
}) {
  return (
    <div className="flex min-h-full flex-col bg-background text-foreground">
      <SiteHeader />

      <main className="flex-1">
        <section className="relative overflow-hidden border-b border-border">
          <div
            aria-hidden="true"
            className="hero-violet-stage pointer-events-none absolute inset-0"
          />
          <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 pt-16 pb-14 sm:gap-6 sm:px-6 sm:pt-20 sm:pb-20 lg:pt-28 lg:pb-24">
            <div className="animate-hero-enter flex flex-wrap items-center gap-3 font-mono text-xs">
              <span className="text-primary">{spec.section}</span>
              <span className="text-muted-foreground/50">/</span>
              <span className="rounded border border-border bg-card/60 px-2 py-0.5 text-[11px] text-muted-foreground">
                {spec.statusLabel ?? "Page preview"}
              </span>
            </div>

            <h1
              style={{ animationDelay: "100ms" }}
              className="animate-hero-enter max-w-3xl text-balance text-4xl font-medium tracking-[-0.03em] text-foreground sm:text-5xl"
            >
              {spec.title}
            </h1>

            <p
              style={{ animationDelay: "200ms" }}
              className="animate-hero-enter max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg"
            >
              {spec.summary}
            </p>

            <div
              style={{ animationDelay: "300ms" }}
              className="animate-hero-enter flex flex-wrap items-center gap-3 pt-2"
            >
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
          </div>
        </section>

        <section className="border-b border-border">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-14 sm:px-6 sm:py-20">
            <div className="grid grid-cols-1 border-t border-l border-border md:grid-cols-3">
              {spec.highlights.map((item) => (
                <div
                  key={item.title}
                  className="flex flex-col gap-2 border-r border-b border-border bg-card/30 p-7 transition-colors duration-150 hover:bg-card/60"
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
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
