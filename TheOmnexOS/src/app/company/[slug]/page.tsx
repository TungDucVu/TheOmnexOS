import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  MarketingPlaceholderPage,
  type PlaceholderPageSpec,
} from "@/components/marketing/placeholder-page";

const COMPANY_PAGES: Record<string, PlaceholderPageSpec> = {
  about: {
    section: "Company",
    sectionHref: "/about",
    title: "About Omnex Labs",
    summary:
      "We build TheOmnexOS—a calm, proactive AI operating system designed around isolated workspaces and human control.",
    highlights: [
      {
        title: "Calm productivity",
        detail:
          "Software should surface what matters and stay out of the way.",
      },
      {
        title: "Privacy as architecture",
        detail:
          "Workspace separation belongs in the database layer, not in marketing promises.",
      },
      {
        title: "Built for real daily work",
        detail:
          "Designed for solo operators, agencies, sales teams, and founders.",
      },
    ],
  },
  team: {
    section: "Company",
    sectionHref: "/about",
    title: "Our Team",
    summary:
      "A small, craft-obsessed group of engineers and designers building proactive tools for modern work.",
    highlights: [
      {
        title: "Engineering craft",
        detail:
          "Obsessed with fast interfaces, strict database isolation, and reliable AI pipelines.",
      },
      {
        title: "Design discipline",
        detail:
          "Every pixel, hairline border, and interaction is built for hours of focused daily use.",
      },
      {
        title: "Close to customers",
        detail:
          "We iterate directly with freelancers, agencies, and B2B teams every week.",
      },
    ],
  },
  careers: {
    section: "Company",
    sectionHref: "/about",
    title: "Careers at Omnex Labs",
    summary:
      "Join us in building the proactive AI operating system where privacy, speed, and clarity come first.",
    highlights: [
      {
        title: "Product Engineering",
        detail:
          "Full-stack Next.js, TypeScript, PostgreSQL, and structured AI systems.",
      },
      {
        title: "Design Engineering",
        detail:
          "Craft-first interaction design, motion systems, and accessible interfaces.",
      },
      {
        title: "High ownership",
        detail:
          "Small team, direct impact, and clear product taste without bureaucracy.",
      },
    ],
  },
  contact: {
    section: "Company",
    sectionHref: "/about",
    title: "Contact Omnex Labs",
    summary:
      "Questions about agency rollouts, enterprise self-hosting, or workspace setup? Reach out to our team.",
    highlights: [
      {
        title: "Product walkthroughs",
        detail:
          "Explore the interactive workspace directly or schedule a guided session for your team.",
      },
      {
        title: "Security & enterprise",
        detail:
          "Discuss PostgreSQL RLS architecture and standalone Docker deployment.",
      },
      {
        title: "Direct support",
        detail:
          "Fast, engineer-backed answers for active workspace users.",
      },
    ],
  },
};

export function generateStaticParams() {
  return Object.keys(COMPANY_PAGES).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const spec = COMPANY_PAGES[slug];
  if (!spec) return { title: "Company" };
  return { title: `${spec.title} · Company`, description: spec.summary };
}

export default async function CompanySubpage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const spec = COMPANY_PAGES[slug];
  if (!spec) notFound();
  return <MarketingPlaceholderPage spec={spec} />;
}
