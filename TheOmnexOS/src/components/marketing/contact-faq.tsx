"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

type FaqCategory = "General" | "Product" | "Security";

interface FaqItem {
  id: string;
  category: FaqCategory;
  question: string;
  answer: string;
}

const FAQ_CATEGORIES: readonly FaqCategory[] = [
  "General",
  "Product",
  "Security",
];

const CONTACT_FAQS: readonly FaqItem[] = [
  {
    id: "what-is-omnex",
    category: "General",
    question: "What is TheOmnexOS and who is it built for?",
    answer:
      "TheOmnexOS is a proactive AI operating system for individuals, agencies, and teams managing multiple clients or workstreams. Each workspace keeps its own incoming threads, To-do deadlines, and Brain Vault knowledge completely isolated.",
  },
  {
    id: "how-to-start",
    category: "General",
    question: "How quickly can our team get started?",
    answer:
      "You can sign up and create your first isolated workspace in under a minute. For larger teams or custom pilots, send us a message above and our engineers will help you configure your workspace structure.",
  },
  {
    id: "investor-inquiries",
    category: "General",
    question: "How do investors or partners request the pitch deck?",
    answer:
      "Select the Investors topic in the contact form above with your work email and firm name. Your note goes straight to our founders, and we share the deck and schedule a walkthrough directly.",
  },
  {
    id: "ghost-tasks",
    category: "Product",
    question: "How does Ghost Task detection work without creating clutter?",
    answer:
      "When you capture an email, call note, or message inside a workspace, TheOmnexOS highlights exact commitment phrases and proposes Ghost Tasks. Nothing enters your To-do list until you explicitly click Accept.",
  },
  {
    id: "brain-vault",
    category: "Product",
    question: "What is the Brain Vault used for?",
    answer:
      "Your Brain Vault stores notes, pricing rules, briefs, and tone guidelines strictly scoped to a single workspace. When drafting a reply, AI reads only that workspace's Brain Vault so responses stay accurate and on-voice.",
  },
  {
    id: "human-in-the-loop",
    category: "Product",
    question: "Does TheOmnexOS send emails or messages automatically?",
    answer:
      "No. TheOmnexOS is strictly human-in-the-loop. It detects tasks and prepares voice-matched drafts for your review, but nothing is ever sent or scheduled without your explicit approval.",
  },
  {
    id: "rls-isolation",
    category: "Security",
    question: "How do you prevent data from leaking across client workspaces?",
    answer:
      "Workspace boundaries are enforced at the PostgreSQL database layer using Row Level Security (RLS) tied to your authenticated session, not just prompt instructions. Data from one workspace cannot be queried from another.",
  },
  {
    id: "ai-training",
    category: "Security",
    question: "Is my workspace data used to train public AI models?",
    answer:
      "Never. You retain full ownership of every note, thread, and document you store in TheOmnexOS. Your private workspace context is never sold or used to train public foundational models.",
  },
  {
    id: "self-hosting",
    category: "Security",
    question: "Can enterprises self-host TheOmnexOS in their own VPC?",
    answer:
      "Yes. Enterprise teams can deploy TheOmnexOS via standalone Docker containers connected to their own PostgreSQL instance. Reach out using the Enterprise & Self-Hosting topic for deployment specs.",
  },
];

export function ContactFaq() {
  const [category, setCategory] = useState<FaqCategory>("General");
  const [openId, setOpenId] = useState<string>(CONTACT_FAQS[0].id);

  const visibleFaqs = CONTACT_FAQS.filter((item) => item.category === category);

  function handleSelectCategory(next: FaqCategory) {
    setCategory(next);
    const first = CONTACT_FAQS.find((item) => item.category === next);
    if (first) setOpenId(first.id);
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="flex flex-col gap-2">
          <h2 className="text-2xl font-medium tracking-[-0.02em] text-foreground sm:text-3xl">
            Frequently asked questions
          </h2>
          <p className="max-w-lg text-sm leading-relaxed text-muted-foreground">
            Clear answers on workspace isolation, Brain Vault memory, and how
            our team works with customers.
          </p>
        </div>

        <div
          role="group"
          aria-label="Filter FAQ category"
          className="inline-flex w-fit items-center rounded-lg border border-border bg-[#0b0c0f] p-1"
        >
          {FAQ_CATEGORIES.map((tab) => {
            const active = category === tab;
            return (
              <button
                key={tab}
                type="button"
                aria-pressed={active}
                onClick={() => handleSelectCategory(tab)}
                className={cn(
                  "cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150",
                  active
                    ? "bg-primary/15 text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {tab}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col divide-y divide-border overflow-hidden rounded-xl border border-border bg-card/25">
        {visibleFaqs.map((item) => {
          const isOpen = openId === item.id;
          return (
            <div key={item.id} className="flex flex-col">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenId(isOpen ? "" : item.id)}
                className={cn(
                  "flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left transition-colors duration-150 hover:bg-white/[0.025]",
                  isOpen && "bg-primary/[0.04]"
                )}
              >
                <span className="text-sm font-medium text-foreground">
                  {item.question}
                </span>
                <ChevronDown
                  className={cn(
                    "size-4 shrink-0 text-muted-foreground transition-transform duration-200 ease-out",
                    isOpen && "rotate-180 text-primary"
                  )}
                  strokeWidth={1.7}
                />
              </button>
              {isOpen ? (
                <div className="animate-pane-enter px-5 pb-5 text-sm leading-relaxed text-muted-foreground">
                  {item.answer}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
