"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface NavDropdownItem {
  label: string;
  description: string;
  href: string;
}

interface NavGroupFooter {
  badge: string;
  text: string;
  ctaLabel: string;
  href: string;
}

interface NavGroup {
  label: string;
  href?: string;
  items?: NavDropdownItem[];
  footer?: NavGroupFooter;
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: "Product",
    items: [
      {
        label: "Features",
        description: "3-pane workspace and core platform capabilities",
        href: "/features",
      },
      {
        label: "Brain",
        description: "Private Brain Vault memory per client or team",
        href: "/brain",
      },
      {
        label: "AI",
        description: "Ghost Task detection and voice-matched drafts",
        href: "/ai",
      },
      {
        label: "Workflows",
        description: "Turn messy threads into deadlines automatically",
        href: "/workflows",
      },
      {
        label: "Security",
        description:
          "PostgreSQL RLS isolation, zero AI training, and human-in-the-loop approval",
        href: "/security",
      },
    ],
    footer: {
      badge: "New",
      text: "Try the live 3-pane interactive workspace",
      ctaLabel: "Open workspace",
      href: "/workspace",
    },
  },
  {
    label: "Solutions",
    items: [
      {
        label: "Freelancers",
        description: "Run five clients from one sealed desk without mixing tone",
        href: "/freelancers",
      },
      {
        label: "Agencies",
        description: "Keep briefs, docs, and deliverables separated per client",
        href: "/agencies",
      },
      {
        label: "Sales & Ops",
        description: "Catch hidden promises and draft grounded follow-ups",
        href: "/sales-ops",
      },
      {
        label: "Enterprise",
        description: "Self-hosted Docker deployment with database-level RLS",
        href: "/enterprise",
      },
    ],
    footer: {
      badge: "New",
      text: "Launch your first isolated workspace in 60 seconds",
      ctaLabel: "Start free",
      href: "/onboarding",
    },
  },
  {
    label: "Resources",
    items: [
      {
        label: "Docs",
        description: "Architecture specs, RLS SQL policies, and setup guide",
        href: "/docs",
      },
      {
        label: "API",
        description: "Endpoints for workspaces, tasks, and AI drafts",
        href: "/api",
      },
      {
        label: "Guides",
        description: "Playbooks for isolated client workspaces and AI workflows",
        href: "/guides",
      },
      {
        label: "Blog",
        description: "Essays on calm software, isolation, and team memory",
        href: "/blog",
      },
      {
        label: "Changelog",
        description:
          "Recent product releases, speed upgrades, and platform improvements",
        href: "/changelog",
      },
    ],
    footer: {
      badge: "New",
      text: "Self-host with Docker Compose & PostgreSQL RLS",
      ctaLabel: "Read docs",
      href: "/docs",
    },
  },
  {
    label: "Pricing",
    href: "/pricing",
  },
  {
    label: "Company",
    items: [
      {
        label: "About",
        description: "Omnex Labs mission, story, and product principles",
        href: "/about",
      },
      {
        label: "Team",
        description: "The engineers and designers building TheOmnexOS",
        href: "/team",
      },
      {
        label: "Careers",
        description: "Join our craft-obsessed team building proactive AI",
        href: "/careers",
      },
      {
        label: "Contact",
        description: "Reach sales, support, or book a live walkthrough",
        href: "/contact",
      },
    ],
    footer: {
      badge: "New",
      text: "Your workspace data never trains public AI models",
      ctaLabel: "Learn more",
      href: "/security",
    },
  },
  {
    label: "Investors",
    href: "/investors",
  },
];

export function HeaderNav() {
  const pathname = usePathname();
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpenMenu(null);
    }
    function onClickOutside(e: MouseEvent) {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("mousedown", onClickOutside);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("mousedown", onClickOutside);
    };
  }, []);

  return (
    <nav
      ref={navRef}
      aria-label="Primary navigation"
      className="hidden items-center gap-1.5 text-sm text-muted-foreground md:flex"
    >
      {NAV_GROUPS.map((group) => {
        if (group.href && !group.items) {
          const isActiveDirect = pathname === group.href;
          return (
            <Link
              key={group.label}
              href={group.href}
              onMouseEnter={() => setOpenMenu(null)}
              className={cn(
                "rounded-md px-2.5 py-1.5 transition-colors duration-150 hover:bg-white/[0.06] hover:text-foreground",
                isActiveDirect && "font-medium text-foreground"
              )}
            >
              {group.label}
            </Link>
          );
        }

        const isOpen = openMenu === group.label;
        const items = group.items ?? [];
        const hasOddTrailingItem = items.length % 2 === 1;
        const activeChild = items.find((item) => item.href === pathname);
        const activeSubLabel =
          activeChild?.label ??
          (group.label === "Solutions" && pathname === "/founders"
            ? "Founders & Ops"
            : null);
        const isGroupActive = Boolean(activeSubLabel);

        return (
          <div
            key={group.label}
            className="relative"
            onMouseEnter={() => setOpenMenu(group.label)}
            onMouseLeave={() => setOpenMenu(null)}
          >
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenMenu(isOpen ? null : group.label)}
              className={cn(
                "relative inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 transition-colors duration-150 hover:bg-white/[0.06] hover:text-foreground",
                isOpen && "bg-white/[0.08] text-foreground",
                isGroupActive && "font-medium text-foreground"
              )}
            >
              <span>{group.label}</span>
              <ChevronDown
                className={cn(
                  "size-3.5 transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]",
                  isOpen && "rotate-180 text-foreground",
                  isGroupActive && "text-foreground"
                )}
                strokeWidth={1.6}
              />
              {activeSubLabel ? (
                <span className="pointer-events-none absolute top-[calc(100%-3px)] left-2.5 whitespace-nowrap font-mono text-[10px] leading-none font-normal text-primary">
                  {activeSubLabel}
                </span>
              ) : null}
            </button>

            {isOpen && items.length > 0 ? (
              <div className="absolute top-full left-1/2 z-50 -translate-x-1/2 pt-2">
                {/* Outer Linear-style dark floating shell */}
                <div className="animate-pane-enter w-[420px] rounded-xl border border-white/[0.1] bg-[#0b0b0e]/95 p-1 shadow-[0_20px_50px_rgba(0,0,0,0.75)] backdrop-blur-xl">
                  {/* Inner inset table: exact Three Ideas card surface (bg-card/30 -> hover:bg-card/60) */}
                  <div className="overflow-hidden rounded-lg border border-border bg-background">
                    <div className="-mr-px -mb-px grid grid-cols-2">
                      {items.map((item, idx) => {
                        const isSpanningLast =
                          hasOddTrailingItem && idx === items.length - 1;
                        const isCurrentItem = pathname === item.href;

                        return (
                          <Link
                            key={item.label}
                            href={item.href}
                            onClick={() => setOpenMenu(null)}
                            className={cn(
                              "flex flex-col gap-1 rounded-none border-r border-b border-border px-3.5 py-2.5 transition-colors duration-150 hover:bg-card/60",
                              isCurrentItem ? "bg-card/60" : "bg-card/30",
                              isSpanningLast && "col-span-2"
                            )}
                          >
                            <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-foreground">
                              <span>{item.label}</span>
                              {isCurrentItem ? (
                                <span className="size-1.5 rounded-full bg-primary" />
                              ) : null}
                            </span>
                            <span className="text-[11px] leading-snug text-muted-foreground">
                              {item.description}
                            </span>
                          </Link>
                        );
                      })}
                    </div>
                  </div>

                  {/* Linear-style bottom bar */}
                  {group.footer ? (
                    <div className="flex items-center justify-between gap-3 px-2.5 pt-2 pb-1 text-[11px]">
                      <div className="flex items-center gap-1.5 truncate">
                        <span className="font-medium text-foreground">
                          {group.footer.badge}
                        </span>
                        <span className="truncate text-muted-foreground">
                          {group.footer.text}
                        </span>
                      </div>
                      <Link
                        href={group.footer.href}
                        onClick={() => setOpenMenu(null)}
                        className="inline-flex shrink-0 items-center gap-1 text-muted-foreground transition-colors duration-150 hover:text-foreground"
                      >
                        <span>{group.footer.ctaLabel}</span>
                        <ArrowRight className="size-3" strokeWidth={1.75} />
                      </Link>
                    </div>
                  ) : null}
                </div>
              </div>
            ) : null}
          </div>
        );
      })}
    </nav>
  );
}
