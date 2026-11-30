import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  Clock,
  Mail,
  MessageSquare,
  Shield,
} from "lucide-react";
import { ContactFaq } from "@/components/marketing/contact-faq";
import { ContactForm } from "@/components/marketing/contact-form";
import { SiteFooter, SiteHeader } from "@/components/marketing/site-chrome";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Contact · TheOmnexOS",
  description:
    "Reach the Omnex Labs team for product walkthroughs, enterprise self-hosting, investor inquiries, and workspace support.",
};

const CONTACT_CHANNELS = [
  {
    label: "Sales & Enterprise",
    value: "sale@theomnexlabs.com",
    href: "mailto:sale@theomnexlabs.com",
    icon: Mail,
  },
  {
    label: "Product Demo",
    value: "demo@app.theomnexlabs.com",
    href: "mailto:demo@app.theomnexlabs.com",
    icon: MessageSquare,
  },
  {
    label: "Legal & Privacy",
    value: "legal@theomnexlabs.com",
    href: "mailto:legal@theomnexlabs.com",
    icon: Shield,
  },
  {
    label: "Working hours",
    value: "Mon–Fri, 9:00 AM–6:00 PM",
    href: null,
    icon: Clock,
  },
] as const;

const TESTIMONIAL_PLACEHOLDERS = [
  {
    id: "t-1",
    company: "[Company A]",
    quote:
      "Placeholder for a customer story describing how isolated workspaces eliminated context switching and missed client commitments across their operations.",
    author: "[Customer Name]",
    role: "[Role, Company A]",
    featured: true,
    tone: "default" as const,
  },
  {
    id: "t-2",
    company: "[Company B]",
    quote:
      "Placeholder for a short quote on Ghost Task detection catching buried deadlines in email threads.",
    author: "[Customer Name]",
    role: "[Role, Company B]",
    featured: false,
    tone: "default" as const,
  },
  {
    id: "t-3",
    company: "[Company C]",
    quote:
      "Placeholder for a quote highlighting Brain Vault replies matching the team's voice without leaking client data.",
    author: "[Customer Name]",
    role: "[Role, Company C]",
    featured: false,
    tone: "default" as const,
  },
  {
    id: "t-4",
    company: "[Company D]",
    quote:
      "Placeholder for a quote about onboarding multiple client accounts in minutes with database-level RLS isolation.",
    author: "[Customer Name]",
    role: "[Role, Company D]",
    featured: false,
    tone: "default" as const,
  },
  {
    id: "t-5",
    company: "[Company E]",
    quote:
      "Placeholder for a featured enterprise quote describing self-hosted Docker deployment, zero AI training guarantees, and calmer daily execution across engineering and ops.",
    author: "[Customer Name]",
    role: "[Role, Company E]",
    featured: true,
    tone: "accent" as const,
  },
  {
    id: "t-6",
    company: "[Company F]",
    quote:
      "Placeholder for a founder or agency lead quote on keeping every workspace calm, private, and human-in-the-loop.",
    author: "[Customer Name]",
    role: "[Role, Company F]",
    featured: false,
    tone: "default" as const,
  },
  {
    id: "t-7",
    company: "[Company G]",
    quote:
      "Placeholder for a quote on turning daily client threads into structured To-do deadlines without manual copy-paste.",
    author: "[Customer Name]",
    role: "[Role, Company G]",
    featured: false,
    tone: "default" as const,
  },
] as const;

function GitHubBrandIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
    </svg>
  );
}

function XBrandIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function InstagramBrandIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="18" height="18" x="3" y="3" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  );
}

function LinkedInBrandIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5A2 2 0 1 0 5.25 7.5A2 2 0 1 0 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.2 13.02 9.93V8.5H9.65C9.7 9.46 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.79 14.03 11.11 15.06 11.11C16.41 11.11 17.07 12.14 17.07 13.64V19.5H20.44V13.02Z" />
    </svg>
  );
}

export default function ContactPage() {
  return (
    <div className="relative flex min-h-full flex-col bg-background text-foreground">
      {/* Volumetric Omnex Violet Beam starting from top: 0 behind the frosted header */}
      <div
        aria-hidden="true"
        className="animate-beam-reveal pointer-events-none absolute inset-x-0 top-0 z-0 h-[624px] overflow-hidden opacity-65"
      >
        <Image
          src="/brand/omnex-investor-beam.gif"
          alt=""
          fill
          priority
          unoptimized
          className="object-cover object-top mix-blend-screen"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/35 to-background" />
      </div>

      <SiteHeader />

      <main className="relative z-10 flex-1">
        {/* 1. HERO + 2x2 CONTACT INFO + CONTACT FORM */}
        <section className="relative border-b border-border">
          <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-start gap-10 px-4 pt-24 pb-16 sm:px-6 sm:pt-32 sm:pb-20 lg:grid-cols-12 lg:gap-12 lg:pt-44 lg:pb-24">
            <div className="flex flex-col gap-8 lg:col-span-6 lg:pt-2">
              <div className="flex flex-col gap-4">
                <h1 className="animate-hero-enter text-balance text-[34px] leading-[1.08] font-medium tracking-[-0.03em] text-foreground sm:text-5xl lg:leading-[1.06]">
                  Get in touch with our team
                </h1>
                <p
                  style={{ animationDelay: "80ms" }}
                  className="animate-hero-enter max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base"
                >
                  Reach out for workspace walkthroughs, enterprise self-hosting,
                  investor conversations, or technical support. We reply within
                  one business day.
                </p>
              </div>

              <div
                style={{ animationDelay: "140ms" }}
                className="animate-hero-enter grid grid-cols-1 gap-3 sm:grid-cols-2"
              >
                {CONTACT_CHANNELS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className="flex flex-col gap-2 rounded-xl border border-border bg-card/30 p-4"
                    >
                      <div className="flex items-center gap-2 text-xs font-medium text-foreground">
                        <Icon
                          className="size-3.5 text-primary"
                          strokeWidth={1.6}
                        />
                        <span>{item.label}</span>
                      </div>
                      {item.href ? (
                        <a
                          href={item.href}
                          className="truncate font-mono text-xs text-muted-foreground transition-colors duration-150 hover:text-foreground"
                        >
                          {item.value}
                        </a>
                      ) : (
                        <span className="font-mono text-xs text-muted-foreground">
                          {item.value}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div
              style={{ animationDelay: "160ms" }}
              className="animate-hero-enter lg:col-span-6"
            >
              <ContactForm />
            </div>
          </div>
        </section>

        {/* 2. TESTIMONIALS (PLACEHOLDER BENTO) */}
        <section className="border-b border-border">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-16 sm:px-6 sm:py-20">
            <div className="mx-auto flex max-w-2xl flex-col items-center gap-2 text-center">
              <h2 className="text-balance text-2xl font-medium tracking-[-0.02em] text-foreground sm:text-3xl">
                Trusted by teams building calm operations
              </h2>
              <p className="text-sm text-muted-foreground">
                Customer stories placeholder · real quotes will be published as
                guided pilots conclude.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {TESTIMONIAL_PLACEHOLDERS.map((item) => (
                <article
                  key={item.id}
                  className={cn(
                    "flex flex-col justify-between gap-6 rounded-xl border border-border bg-card/30 p-6 transition-[border-color,background-color] duration-200 hover:border-primary/45 hover:bg-[#131022]",
                    item.featured && "md:row-span-2"
                  )}
                >
                  <div className="flex flex-col gap-4">
                    <span className="font-mono text-xs font-medium text-primary">
                      {item.company}
                    </span>
                    <p className="text-sm leading-relaxed text-foreground/85">
                      &ldquo;{item.quote}&rdquo;
                    </p>
                  </div>

                  <div className="flex items-center gap-3 border-t border-border/70 pt-4">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] font-mono text-[11px] text-muted-foreground">
                      ??
                    </span>
                    <div className="flex min-w-0 flex-col">
                      <span className="truncate text-xs font-medium text-foreground">
                        {item.author}
                      </span>
                      <span className="truncate font-mono text-[11px] text-muted-foreground">
                        {item.role}
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 3. SOCIAL STRIP (ONLY GITHUB IS LIVE & CLICKABLE) */}
        <section className="border-b border-border">
          <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
            <div className="grid grid-cols-1 border-t border-l border-border sm:grid-cols-2 lg:grid-cols-4">
              {/* Live GitHub Channel */}
              <div className="flex flex-col items-center justify-between gap-5 border-r border-b border-border bg-card/30 px-6 py-8 text-center transition-colors duration-150 hover:bg-card/55">
                <div className="flex flex-col items-center gap-2.5">
                  <span className="flex size-9 items-center justify-center rounded-lg border border-primary/35 bg-primary/10 text-primary">
                    <GitHubBrandIcon className="size-4" />
                  </span>
                  <h3 className="text-sm font-medium text-foreground">
                    Build with us
                  </h3>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    Inspect our architecture, RLS specs, and active releases on
                    GitHub.
                  </p>
                </div>
                <a
                  href="https://github.com/TungDucVu/TheOmnexOS"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                    "h-8 gap-1.5 px-3.5 text-xs font-medium"
                  )}
                >
                  <span>View GitHub</span>
                  <ArrowUpRight className="size-3.5" strokeWidth={1.6} />
                </a>
              </div>

              {/* Non-active channels (visual parity, disabled) */}
              {(
                [
                  {
                    title: "Stay in the loop",
                    desc: "Product releases, architecture notes, and field dispatches.",
                    cta: "X (Coming soon)",
                    Icon: XBrandIcon,
                  },
                  {
                    title: "See the craft",
                    desc: "Design studies, motion experiments, and studio snapshots.",
                    cta: "Instagram (Coming soon)",
                    Icon: InstagramBrandIcon,
                  },
                  {
                    title: "Follow Omnex Labs",
                    desc: "Company milestones, partnerships, and engineering updates.",
                    cta: "LinkedIn (Coming soon)",
                    Icon: LinkedInBrandIcon,
                  },
                ] as const
              ).map(({ title, desc, cta, Icon }) => (
                <div
                  key={title}
                  className="flex flex-col items-center justify-between gap-5 border-r border-b border-border bg-card/15 px-6 py-8 text-center"
                >
                  <div className="flex flex-col items-center gap-2.5">
                    <span className="flex size-9 items-center justify-center rounded-lg border border-border bg-white/[0.02] text-muted-foreground">
                      <Icon className="size-4" />
                    </span>
                    <h3 className="text-sm font-medium text-foreground/85">
                      {title}
                    </h3>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {desc}
                    </p>
                  </div>
                  <span
                    aria-disabled="true"
                    className="inline-flex h-8 cursor-default items-center rounded-md border border-border/70 bg-white/[0.02] px-3.5 font-mono text-[11px] text-muted-foreground/75"
                  >
                    {cta}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 4. STANDALONE CONTACT FAQS */}
        <section className="border-b border-border">
          <div className="mx-auto w-full max-w-4xl px-4 py-16 sm:px-6 sm:py-20">
            <ContactFaq />
          </div>
        </section>

        {/* 5. CLOSING CTA BANNER */}
        <section className="relative isolate overflow-hidden py-24 sm:py-32">
          <div
            aria-hidden="true"
            className="hero-violet-stage pointer-events-none absolute inset-0 -z-10"
          />

          <div className="relative mx-auto flex max-w-2xl flex-col items-center gap-6 px-4 text-center sm:px-6">
            <h2 className="text-balance text-3xl leading-[1.1] font-medium tracking-[-0.03em] text-foreground sm:text-4xl lg:text-[42px]">
              Turn messy context into calm execution.
            </h2>
            <p className="max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
              Keep every client or team in a private Brain Vault, catch missed
              commitments before they slip, and approve replies in your voice.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <Link
                href="/signup"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "cta-bone h-10 px-5 text-sm font-medium"
                )}
              >
                Start with TheOmnexOS
              </Link>
              <Link
                href="/workspace"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-10 px-5 text-sm font-medium"
                )}
              >
                Open workspace
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter hideTopBorder />
    </div>
  );
}
