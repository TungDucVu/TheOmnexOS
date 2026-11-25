"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, FileText } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { TONE_PRESETS } from "@/lib/sample-data";
import { cn } from "@/lib/utils";

const STARTER_TEMPLATES = [
  {
    id: "agency",
    title: "Agency",
    workspaceName: "Agency — First Client",
    tone: TONE_PRESETS[3],
    noteTitle: "Reporting cadence",
    noteContent:
      "Send performance updates every Thursday at 3 PM with three sections: Results, Blockers, and Next Week.",
  },
  {
    id: "sales",
    title: "B2B Sales",
    workspaceName: "Sales — Key Accounts",
    tone: TONE_PRESETS[2],
    noteTitle: "Pricing & security",
    noteContent:
      "Team plan starts at 25 seats with PostgreSQL RLS isolation and zero training on customer data.",
  },
  {
    id: "solo",
    title: "Freelancer",
    workspaceName: "Consulting",
    tone: TONE_PRESETS[0],
    noteTitle: "Client guidelines",
    noteContent:
      "Reply within 4 business hours. Confirm any out-of-scope request as an explicit task before starting.",
  },
] as const;

export function OnboardingFlow({
  supabaseConfigured,
}: {
  supabaseConfigured: boolean;
}) {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);
  const [workspaceName, setWorkspaceName] = useState("My First Workspace");
  const [toneOfVoice, setToneOfVoice] = useState<string>(TONE_PRESETS[0]);
  const [noteTitle, setNoteTitle] = useState("Initial context");
  const [noteContent, setNoteContent] = useState("");
  const [isPending, startTransition] = useTransition();

  function applyTemplate(templateId: string) {
    const found = STARTER_TEMPLATES.find((t) => t.id === templateId);
    if (!found) return;
    setWorkspaceName(found.workspaceName);
    setToneOfVoice(found.tone);
    setNoteTitle(found.noteTitle);
    setNoteContent(found.noteContent);
  }

  function handleComplete() {
    startTransition(async () => {
      if (!supabaseConfigured) {
        toast.success("Opening preview workspace");
        router.push("/workspace");
        return;
      }

      const wsRes = await fetch("/api/workspaces", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: workspaceName.trim(),
          toneOfVoice: toneOfVoice.trim(),
        }),
      });

      if (!wsRes.ok) {
        const err = await wsRes.json().catch(() => ({}));
        toast.error(err.error ?? "Failed to create workspace");
        return;
      }

      const { workspace } = await wsRes.json();

      if (noteContent.trim()) {
        await fetch("/api/knowledge", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            workspaceId: workspace.id,
            title: noteTitle.trim() || "Initial note",
            content: noteContent.trim(),
            sourceType: "note",
          }),
        });
      }

      toast.success("Workspace created");
      router.push(`/workspace?id=${workspace.id}`);
      router.refresh();
    });
  }

  return (
    <Card className="surface-float w-full max-w-xl border-white/10 bg-card">
      <CardHeader className="gap-3">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "h-1 flex-1 rounded-full transition-colors",
              step >= 1 ? "bg-primary" : "bg-secondary"
            )}
          />
          <span
            className={cn(
              "h-1 flex-1 rounded-full transition-colors",
              step >= 2 ? "bg-primary" : "bg-secondary"
            )}
          />
        </div>

        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span className="font-mono tabular-nums">Step {step} / 2</span>
          <span>60s setup</span>
        </div>

        <div className="flex flex-col gap-1">
          <CardTitle className="text-lg font-medium tracking-[-0.02em]">
            {step === 1
              ? "Create your first workspace"
              : "Seed your Brain Vault"}
          </CardTitle>
          <CardDescription className="text-[13px]">
            {step === 1
              ? "Each project or client stays isolated so AI never mixes context"
              : "Pick a template or paste key notes so AI drafts match your context"}
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent className="flex flex-col gap-5">
        {step === 1 ? (
          <>
            <div className="flex flex-col gap-2">
              <span className="text-xs text-muted-foreground">
                Quick templates
              </span>
              <div className="flex flex-wrap gap-1.5">
                {STARTER_TEMPLATES.map((tpl) => (
                  <Button
                    key={tpl.id}
                    type="button"
                    size="xs"
                    variant="outline"
                    onClick={() => applyTemplate(tpl.id)}
                  >
                    <FileText data-icon="inline-start" strokeWidth={1.5} />
                    {tpl.title}
                  </Button>
                ))}
              </div>
            </div>

            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="ws-name">Workspace name</FieldLabel>
                <Input
                  id="ws-name"
                  value={workspaceName}
                  onChange={(e) => setWorkspaceName(e.target.value)}
                  placeholder="Client Nova, Q4 Launch..."
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="ws-tone">Tone of voice</FieldLabel>
                <Input
                  id="ws-tone"
                  value={toneOfVoice}
                  onChange={(e) => setToneOfVoice(e.target.value)}
                />
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {TONE_PRESETS.map((preset) => (
                    <Button
                      key={preset}
                      type="button"
                      size="xs"
                      variant={toneOfVoice === preset ? "default" : "secondary"}
                      onClick={() => setToneOfVoice(preset)}
                    >
                      {preset}
                    </Button>
                  ))}
                </div>
              </Field>
            </FieldGroup>
          </>
        ) : (
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="note-title">Document title</FieldLabel>
              <Input
                id="note-title"
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                placeholder="Campaign brief, pricing, SOP..."
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="note-content">
                Context notes (optional)
              </FieldLabel>
              <Textarea
                id="note-content"
                rows={6}
                value={noteContent}
                onChange={(e) => setNoteContent(e.target.value)}
                placeholder="Paste client goals, pricing, or working rules"
              />
            </Field>
          </FieldGroup>
        )}
      </CardContent>

      <CardFooter className="justify-between border-t border-border pt-4">
        {step === 2 ? (
          <Button type="button" variant="ghost" size="sm" onClick={() => setStep(1)}>
            Back
          </Button>
        ) : (
          <span className="text-xs text-muted-foreground">
            Add more workspaces anytime
          </span>
        )}

        {step === 1 ? (
          <Button
            type="button"
            size="sm"
            className="cta-bone font-medium"
            disabled={!workspaceName.trim()}
            onClick={() => setStep(2)}
          >
            Continue
          </Button>
        ) : (
          <Button
            type="button"
            size="sm"
            className="cta-bone font-medium"
            disabled={isPending}
            onClick={handleComplete}
          >
            {isPending ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <Check data-icon="inline-start" />
            )}
            Open workspace
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
