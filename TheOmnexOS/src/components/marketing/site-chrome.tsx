import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { HeaderNav, MobileNavMenu } from "@/components/marketing/header-nav";
import { MarketingCommand } from "@/components/marketing/marketing-command";
import { SmoothLogoLink } from "@/components/marketing/smooth-nav-link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const FOOTER_COLUMNS: {
  title: string;
  links: { label: string; href: string; highlight?: boolean; external?: boolean }[];
}[] = [
  {
    title: "Product",
    links: [
      { label: "Features", href: "/features" },
      { label: "Workflows", href: "/workflows" },
      { label: "Pricing", href: "/pricing" },
      { label: "Changelog", href: "/changelog" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Documentation", href: "/docs" },
      { label: "Company Blog", href: "/blog" },
      { label: "Case Studies", href: "/case-studies" },
      { label: "Book a Demo", href: "/demo", highlight: true },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About Us", href: "/about" },
      { label: "Investors", href: "/investors" },
      { label: "Careers", href: "/careers" },
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms of Service", href: "/terms" },
    ],
  },
  {
    title: "Connect",
    links: [
      { label: "Contact us", href: "/contact" },
      { label: "Community", href: "/community" },
      { label: "X (Twitter)", href: "https://x.com", external: true },
      { label: "LinkedIn", href: "https://linkedin.com", external: true },
      {
        label: "GitHub",
        href: "https://github.com/TungDucVu/TheOmnexOS",
        external: true,
      },
      { label: "YouTube", href: "https://youtube.com", external: true },
    ],
  },
];

export function SiteHeader() {
  return (
    <header className="glass-chrome sticky top-0 z-40 border-b border-border">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6 md:grid md:grid-cols-[1fr_auto_1fr] md:gap-6">
        <div className="flex shrink-0 items-center justify-self-start">
          <SmoothLogoLink className="focus-visible:outline-none">
            <BrandLogo />
          </SmoothLogoLink>
        </div>

        <div className="hidden justify-self-center md:flex">
          <HeaderNav />
        </div>

        <div className="flex shrink-0 items-center justify-self-end gap-3 sm:gap-5">
          <MarketingCommand hideTrigger />
          <Link
            href="/login"
            className="text-xs text-muted-foreground transition-colors duration-150 hover:text-foreground sm:text-sm"
          >
            Log in
          </Link>
          <Link
            href="/signup"
            className={cn(
              buttonVariants({ size: "sm" }),
              "cta-bone h-8 px-3.5 text-xs font-medium sm:h-9 sm:px-4 sm:text-sm"
            )}
          >
            Sign up
          </Link>
          <MobileNavMenu />
        </div>
      </div>
    </header>
  );
}

export function SiteFooter({
  hideTopBorder = false,
}: {
  hideTopBorder?: boolean;
}) {
  return (
    <footer
      className={cn(
        "bg-[#09090b]",
        !hideTopBorder && "border-t border-border"
      )}
    >
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        {/* Top Tier: Brand + 4 Sitemap Columns */}
        <div className="grid grid-cols-1 gap-10 border-b border-border py-10 sm:py-14 lg:grid-cols-12">
          <div className="flex flex-col gap-4 lg:col-span-4">
            <SmoothLogoLink className="w-fit focus-visible:outline-none">
              <BrandLogo />
            </SmoothLogoLink>
            <p className="max-w-xs text-xs leading-relaxed text-muted-foreground">
              The proactive AI operating system for modern work. Private
              workspaces, Ghost Task detection, and voice-matched drafts.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-8">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.title} className="flex flex-col gap-3">
                <h4 className="text-xs font-medium text-foreground">
                  {col.title}
                </h4>
                <div className="flex flex-col gap-2.5 text-xs">
                  {col.links.map((link) => {
                    const cls = cn(
                      "w-fit transition-colors duration-150",
                      link.highlight
                        ? "font-medium text-foreground hover:text-primary"
                        : "text-muted-foreground hover:text-foreground"
                    );
                    if (link.external) {
                      return (
                        <a
                          key={link.label}
                          href={link.href}
                          target="_blank"
                          rel="noreferrer"
                          className={cls}
                        >
                          {link.label}
                        </a>
                      );
                    }
                    return (
                      <Link key={link.label} href={link.href} className={cls}>
                        {link.label}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Tier: Copyright & Operational Status */}
        <div className="flex flex-col items-center justify-between gap-3 py-6 text-xs text-muted-foreground sm:flex-row">
          <p>&copy; 2026 Omnex Labs. All rights reserved.</p>
          <div className="inline-flex items-center gap-2 font-mono text-[11px]">
            <span className="size-1.5 rounded-full bg-[#4cc38a]" />
            <span>All systems operational</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
