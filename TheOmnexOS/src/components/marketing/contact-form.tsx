"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

const INQUIRY_TOPICS = [
  "General",
  "Enterprise & Self-Hosting",
  "Investors",
  "Support",
] as const;

type InquiryTopic = (typeof INQUIRY_TOPICS)[number];

export function ContactForm() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [topic, setTopic] = useState<InquiryTopic>("General");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!firstName.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div
        id="contact-form"
        className="flex flex-col gap-4 rounded-xl border border-[#4cc38a]/35 bg-[#111217] p-6 sm:p-8"
      >
        <div className="flex items-center gap-2 font-mono text-xs text-[#4cc38a]">
          <Check className="size-4" strokeWidth={2} />
          <span>Message received</span>
        </div>
        <h3 className="text-lg font-medium tracking-[-0.015em] text-foreground">
          Thank you, {firstName}.
        </h3>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Your <span className="text-foreground">{topic.toLowerCase()}</span>{" "}
          inquiry has been logged for{" "}
          <span className="text-foreground">{email}</span>. Our team will follow
          up directly within one business day.
        </p>
        <div className="pt-1">
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setFirstName("");
              setLastName("");
              setEmail("");
              setCompany("");
              setTopic("General");
              setMessage("");
            }}
            className="cursor-pointer font-mono text-xs text-muted-foreground transition-colors duration-150 hover:text-foreground"
          >
            Send another message
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      id="contact-form"
      onSubmit={handleSubmit}
      className="flex flex-col gap-5 rounded-xl border border-border bg-card/35 p-6 shadow-[0_24px_60px_rgba(0,0,0,0.45)] sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
        <span className="text-sm font-medium text-foreground">
          Send us a message
        </span>
        <span className="font-mono text-[11px] text-muted-foreground">
          Direct to Omnex Labs
        </span>
      </div>

      <FieldGroup>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="contact-first-name">First name</FieldLabel>
            <Input
              id="contact-first-name"
              name="firstName"
              required
              placeholder="Alex"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
            />
          </Field>

          <Field>
            <FieldLabel htmlFor="contact-last-name">Last name</FieldLabel>
            <Input
              id="contact-last-name"
              name="lastName"
              placeholder="Rivera"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
            />
          </Field>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="contact-email">Work email</FieldLabel>
            <Input
              id="contact-email"
              name="email"
              type="email"
              required
              placeholder="alex@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </Field>

          <Field>
            <FieldLabel htmlFor="contact-company">
              Company / Firm (Optional)
            </FieldLabel>
            <Input
              id="contact-company"
              name="company"
              placeholder="Acme Corp"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
            />
          </Field>
        </div>

        <Field>
          <FieldLabel>Topic</FieldLabel>
          <div className="flex flex-wrap gap-1.5">
            {INQUIRY_TOPICS.map((item) => {
              const active = topic === item;
              return (
                <button
                  key={item}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setTopic(item)}
                  className={cn(
                    "cursor-pointer rounded-md border px-2.5 py-1 text-xs transition-colors duration-150",
                    active
                      ? "border-primary/50 bg-primary/15 font-medium text-foreground"
                      : "border-border bg-white/[0.02] text-muted-foreground hover:border-white/20 hover:text-foreground"
                  )}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </Field>

        <Field>
          <FieldLabel htmlFor="contact-message">Message</FieldLabel>
          <Textarea
            id="contact-message"
            name="message"
            required
            rows={4}
            placeholder="Tell us about your team, self-hosting requirements, or investor inquiry..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="min-h-[112px] resize-none text-sm leading-relaxed"
          />
        </Field>
      </FieldGroup>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <span className="font-mono text-[11px] text-muted-foreground">
          Replies within 1 business day
        </span>
        <button
          type="submit"
          className={cn(
            buttonVariants({ size: "lg" }),
            "cta-bone h-10 w-full cursor-pointer px-5 text-sm font-medium sm:w-auto"
          )}
        >
          Send message
        </button>
      </div>
    </form>
  );
}
