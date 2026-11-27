"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function InvestorInquiryForm() {
  const [fullName, setFullName] = useState("");
  const [firm, setFirm] = useState("");
  const [email, setEmail] = useState("");
  const [focus, setFocus] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!fullName.trim() || !email.trim()) return;
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div className="flex flex-col gap-4 rounded-xl border border-[#4cc38a]/35 bg-[#121318] p-6 sm:p-8">
        <div className="flex items-center gap-2 text-xs font-mono text-[#4cc38a]">
          <Check className="size-4" strokeWidth={2} />
          <span>Request received</span>
        </div>
        <h3 className="text-lg font-medium text-foreground">
          Thank you, {fullName}.
        </h3>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Your request for the investor deck and founder conversation has been
          logged for <span className="text-foreground">{email}</span>. We will
          follow up directly.
        </p>
        <div className="pt-1">
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setFullName("");
              setFirm("");
              setEmail("");
              setFocus("");
            }}
            className="cursor-pointer font-mono text-xs text-muted-foreground transition-colors duration-150 hover:text-foreground"
          >
            Submit another inquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-5 rounded-xl border border-border bg-card/40 p-6 sm:p-8"
    >
      <div className="flex items-center justify-between gap-2 border-b border-border pb-4">
        <span className="text-sm font-medium text-foreground">
          Request investor deck &amp; conversation
        </span>
        <span className="font-mono text-[11px] text-muted-foreground">
          Direct to founders
        </span>
      </div>

      <FieldGroup>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="investor-name">Full name</FieldLabel>
            <Input
              id="investor-name"
              name="fullName"
              required
              placeholder="Alex Rivera"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </Field>

          <Field>
            <FieldLabel htmlFor="investor-firm">Firm / Angel group</FieldLabel>
            <Input
              id="investor-firm"
              name="firm"
              placeholder="Partner at ..."
              value={firm}
              onChange={(e) => setFirm(e.target.value)}
            />
          </Field>
        </div>

        <Field>
          <FieldLabel htmlFor="investor-email">Work email</FieldLabel>
          <Input
            id="investor-email"
            name="email"
            type="email"
            required
            placeholder="alex@fund.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Field>

        <Field>
          <FieldLabel htmlFor="investor-focus">
            Check size / Focus area (Optional)
          </FieldLabel>
          <Input
            id="investor-focus"
            name="focus"
            placeholder="Pre-Seed · AI / Enterprise Software"
            value={focus}
            onChange={(e) => setFocus(e.target.value)}
          />
        </Field>
      </FieldGroup>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <span className="font-mono text-[11px] text-muted-foreground">
          Pitch deck shared upon verification
        </span>
        <button
          type="submit"
          className={cn(
            buttonVariants({ size: "lg" }),
            "cta-bone h-10 cursor-pointer px-5 text-sm font-medium"
          )}
        >
          Request Investor Deck
        </button>
      </div>
    </form>
  );
}
