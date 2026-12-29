"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  BellOff,
  BookOpen,
  Building2,
  Check,
  CheckCircle2,
  FileText,
  Lock,
  ScanText,
  Sparkles,
  Upload,
  User,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { BrandLogo } from "@/components/brand-logo";
import {
  OnboardingVisualStage,
  type AiProactivity,
  type BrainMode,
  type OnboardingStep,
} from "@/components/onboarding/onboarding-visual-stage";
import { AmbientHorizonBeam } from "@/components/ui/ambient-horizon-beam";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Kbd } from "@/components/ui/kbd";
import { OmnexLogoMotion } from "@/components/ui/omnex-loading-screen";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
  slugifyWorkspaceName,
  workspacePath,
} from "@/lib/workspace-routing";

const PERSONAL_DESCRIPTORS = [
  "Freelancer",
  "Founder",
  "Creator",
  "Consultant",
  "Other",
] as const;

const PERSONAL_USES = [
  "Work",
  "Projects",
  "Business",
  "Personal productivity",
] as const;

const COMPANY_TEAM_TYPES = [
  "Agency",
  "Sales",
  "Operations",
  "Startup",
  "Other",
] as const;

const COMPANY_TEAM_SIZES = ["2-5", "6-15", "16-50", "50+"] as const;

const UPCOMING_CONNECTOR_GROUPS = [
  { group: "Communication", tools: ["Gmail", "Slack"] },
  { group: "Documents & Knowledge", tools: ["Notion"] },
  { group: "Calendar & Tasks", tools: ["Google Calendar", "Jira & Asana"] },
] as const;

const AI_MODES: readonly {
  id: AiProactivity;
  title: string;
  badge?: string;
  description: string;
  icon: typeof Sparkles;
}[] = [
  {
    id: "quiet",
    title: "Quiet",
    description: "Only responds when you ask.",
    icon: BellOff,
  },
  {
    id: "balanced",
    title: "Balanced",
    badge: "Recommended",
    description:
      "Suggests relevant context and drafts when you're working.",
    icon: Sparkles,
  },
  {
    id: "proactive",
    title: "Proactive",
    description:
      "Surfaces potential commitments, tasks, and upcoming deadlines.",
    icon: ScanText,
  },
];

const FINISH_STATUS_STEPS = [
  "Preparing your workspace",
  "Setting up your Brain",
  "Your workspace is ready",
] as const;

const ACCEPTED_FILE_EXTENSIONS = ".txt,.md,.csv,.json";

interface GuidelinePreset {
  id: string;
  /** Concise 1-line work summary used directly as the Brain Vault document title */
  title: string;
  content: string;
}

const GUIDELINE_PRESETS: readonly GuidelinePreset[] = [
  {
    id: "reply-sla-tone",
    title: "Reply within 4 hours in a direct, calm tone",
    content:
      "Respond to client and partner threads within 4 business hours. Keep replies direct, calm, and structured with clear next steps and owner assignments.",
  },
  {
    id: "scope-confirmation",
    title: "Confirm out-of-scope requests before starting work",
    content:
      "When a client requests work outside the agreed scope, flag it clearly as an add-on, share a short timeline and estimate, and wait for written approval before starting.",
  },
  {
    id: "weekly-update-cadence",
    title: "Send weekly status updates every Thursday at 3 PM",
    content:
      "Deliver concise weekly progress updates every Thursday at 3:00 PM covering three sections: Completed this week, Active blockers, and Next week priorities.",
  },
];

interface UploadedVaultFile {
  id: string;
  name: string;
  content: string;
  sizeLabel: string;
}

function starterNoteForBrain(mode: BrainMode) {
  if (mode === "company") {
    return {
      title: "Team_Operating_Brief.md",
      content:
        "Send client performance updates every Thursday at 3 PM with three sections: Results, Blockers, and Next Week.",
    };
  }
  return {
    title: "Client_Guidelines.md",
    content:
      "Reply within 4 business hours in a direct, calm tone. Confirm any out-of-scope request as a tracked task before starting.",
  };
}

interface SavedOnboardingState {
  step: OnboardingStep;
  brainMode: BrainMode | null;
  workspaceName: string;
  userNameOrRole: string;
  descriptor: string;
  mainUse: string;
  teamType: string;
  teamSize: string;
  noteTitle: string;
  noteContent: string;
  proactivity: AiProactivity;
}

export interface OnboardingFlowProps {
  supabaseConfigured: boolean;
  isAuthenticated?: boolean;
  sandboxMode?: boolean;
  initialUserName?: string;
}

export function OnboardingFlow({
  supabaseConfigured,
  isAuthenticated = false,
  sandboxMode = false,
  initialUserName = "",
}: OnboardingFlowProps) {
  const router = useRouter();
  const storageKey = sandboxMode
    ? "omnex_onboarding_sandbox_v1"
    : "omnex_onboarding_progress_v1";

  const [hydrated, setHydrated] = useState(false);
  const [step, setStep] = useState<OnboardingStep>(1);
  const [brainMode, setBrainMode] = useState<BrainMode | null>(null);

  // Step 3: Adaptive context fields (only workspace name is required)
  const [workspaceName, setWorkspaceName] = useState("Solo: Consulting");
  const [userNameOrRole, setUserNameOrRole] = useState(initialUserName);
  const [descriptor, setDescriptor] = useState<string>("");
  const [mainUse, setMainUse] = useState<string>("");
  const [teamType, setTeamType] = useState<string>("");
  const [teamSize, setTeamSize] = useState<string>("");

  // Step 4: Brain Vault manual context, uploaded files & selectable guidelines (stored strictly in Brain Vault)
  const [noteTitle, setNoteTitle] = useState("Client_Guidelines.md");
  const [noteContent, setNoteContent] = useState(
    starterNoteForBrain("personal").content
  );
  const [selectedGuidelineIds, setSelectedGuidelineIds] = useState<string[]>([
    GUIDELINE_PRESETS[0].id,
  ]);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedVaultFile[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Notify any open sign-up tab that email verification completed
  useEffect(() => {
    if (!isAuthenticated || sandboxMode) return;
    try {
      localStorage.setItem("omnex_email_verified", String(Date.now()));
    } catch {
      // Ignore storage errors
    }
  }, [isAuthenticated, sandboxMode]);

  // Step 5: AI proactivity preference
  const [proactivity, setProactivity] = useState<AiProactivity>("balanced");

  // Completion transition state (Preparing -> Setting up Brain -> Ready -> redirect)
  const [finishPhase, setFinishPhase] = useState<number | null>(null);
  const [allowHeroGlide, setAllowHeroGlide] = useState(false);

  // Restore saved progress on mount so closing a tab resumes cleanly
  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      try {
        const raw = localStorage.getItem(storageKey);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<SavedOnboardingState>;
          if (parsed.step && parsed.step >= 1 && parsed.step <= 5) {
            setStep(parsed.step);
          }
          if (parsed.brainMode === "personal" || parsed.brainMode === "company") {
            setBrainMode(parsed.brainMode);
          }
          if (typeof parsed.workspaceName === "string") {
            setWorkspaceName(parsed.workspaceName);
          }
          if (typeof parsed.userNameOrRole === "string" && parsed.userNameOrRole) {
            setUserNameOrRole(parsed.userNameOrRole);
          }
          if (typeof parsed.descriptor === "string") {
            setDescriptor(parsed.descriptor);
          }
          if (typeof parsed.mainUse === "string") {
            setMainUse(parsed.mainUse);
          }
          if (typeof parsed.teamType === "string") {
            setTeamType(parsed.teamType);
          }
          if (typeof parsed.teamSize === "string") {
            setTeamSize(parsed.teamSize);
          }
          if (typeof parsed.noteTitle === "string") {
            setNoteTitle(parsed.noteTitle);
          }
          if (typeof parsed.noteContent === "string") {
            setNoteContent(parsed.noteContent);
          }
          if (
            parsed.proactivity === "quiet" ||
            parsed.proactivity === "balanced" ||
            parsed.proactivity === "proactive"
          ) {
            setProactivity(parsed.proactivity);
          }
        }
      } catch {
        // Ignore storage read errors
      } finally {
        setHydrated(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [storageKey]);

  // Persist progress after every step/field update
  useEffect(() => {
    if (!hydrated || finishPhase !== null) return;
    try {
      const payload: SavedOnboardingState = {
        step,
        brainMode,
        workspaceName,
        userNameOrRole,
        descriptor,
        mainUse,
        teamType,
        teamSize,
        noteTitle,
        noteContent,
        proactivity,
      };
      localStorage.setItem(storageKey, JSON.stringify(payload));
    } catch {
      // Ignore storage write errors
    }
  }, [
    hydrated,
    finishPhase,
    storageKey,
    step,
    brainMode,
    workspaceName,
    userNameOrRole,
    descriptor,
    mainUse,
    teamType,
    teamSize,
    noteTitle,
    noteContent,
    proactivity,
  ]);

  const resolvedWorkspaceName =
    workspaceName.trim() ||
    (brainMode === "company" ? "Agency: Nova" : "Solo: Consulting");
  const liveSlug = slugifyWorkspaceName(resolvedWorkspaceName);
  const activeRoleLabel =
    brainMode === "company"
      ? teamType || userNameOrRole || "Team workspace"
      : descriptor || mainUse || "Personal workspace";

  function handleSelectBrain(mode: BrainMode) {
    setBrainMode(mode);
    const starter = starterNoteForBrain(mode);
    setWorkspaceName((prev) => {
      if (
        !prev.trim() ||
        prev === "Solo: Consulting" ||
        prev === "Agency: Nova"
      ) {
        return mode === "company" ? "Agency: Nova" : "Solo: Consulting";
      }
      return prev;
    });
    setNoteTitle((prev) => {
      if (
        !prev.trim() ||
        prev === "Client_Guidelines.md" ||
        prev === "Team_Operating_Brief.md"
      ) {
        return starter.title;
      }
      return prev;
    });
    setNoteContent((prev) => {
      const defaultPersonal = starterNoteForBrain("personal").content;
      const defaultCompany = starterNoteForBrain("company").content;
      if (!prev.trim() || prev === defaultPersonal || prev === defaultCompany) {
        return starter.content;
      }
      return prev;
    });
  }

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    const nextFiles: UploadedVaultFile[] = [];
    for (const file of Array.from(fileList)) {
      const lower = file.name.toLowerCase();
      const isSupported =
        lower.endsWith(".txt") ||
        lower.endsWith(".md") ||
        lower.endsWith(".csv") ||
        lower.endsWith(".json");
      if (!isSupported) {
        toast.error(
          `${file.name} is not supported yet. Use .md, .txt, .csv, or .json.`
        );
        continue;
      }
      if (file.size > 512 * 1024) {
        toast.error(`${file.name} exceeds the 512 KB text limit.`);
        continue;
      }
      try {
        const text = (await file.text()).trim();
        if (!text) {
          toast.error(`${file.name} is empty.`);
          continue;
        }
        const kb = Math.max(1, Math.round(file.size / 1024));
        nextFiles.push({
          id: `${file.name}-${file.lastModified}`,
          name: file.name,
          content: text.slice(0, 20_000),
          sizeLabel: `${kb} KB`,
        });
      } catch {
        toast.error(`Could not read ${file.name}.`);
      }
    }

    if (nextFiles.length > 0) {
      setUploadedFiles((prev) => {
        const existingNames = new Set(prev.map((f) => f.name));
        return [
          ...prev,
          ...nextFiles.filter((f) => !existingNames.has(f.name)),
        ];
      });
    }
    e.target.value = "";
  }

  function toggleGuideline(id: string) {
    setSelectedGuidelineIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  async function runFinishSequence(options?: { saveVaultNote?: boolean }) {
    if (finishPhase !== null) return;
    const saveContext = options?.saveVaultNote ?? true;
    const shouldSaveNote = saveContext && Boolean(noteContent.trim());
    const chosenGuidelines = saveContext
      ? GUIDELINE_PRESETS.filter((g) => selectedGuidelineIds.includes(g.id))
      : [];
    const filesToSave = saveContext ? uploadedFiles : [];
    const targetName = resolvedWorkspaceName;

    setFinishPhase(0);
    const wait = (ms: number) =>
      new Promise<void>((resolve) => setTimeout(resolve, ms));

    try {
      if (sandboxMode || !supabaseConfigured) {
        await wait(520);
        setFinishPhase(1);
        await wait(520);
        setFinishPhase(2);
        await wait(460);
        try {
          localStorage.removeItem(storageKey);
        } catch {
          // Ignore storage errors
        }
        const base = workspacePath(
          targetName,
          "incoming_threads",
          sandboxMode ? "/dev" : ""
        );
        router.push(`${base}?tour=1`);
        return;
      }

      if (!isAuthenticated) {
        setFinishPhase(null);
        toast.info("Please sign in to save your workspace");
        router.push("/login");
        return;
      }

      const toneSummary =
        proactivity === "proactive"
          ? "Direct, proactive commitment tracking"
          : proactivity === "quiet"
            ? "Calm, on-demand responses"
            : "Balanced, workspace-grounded drafts";

      const [wsRes] = await Promise.all([
        fetch("/api/workspaces", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: targetName,
            toneOfVoice: toneSummary,
          }),
        }),
        wait(480),
      ]);

      if (wsRes.status === 401) {
        setFinishPhase(null);
        toast.info("Please sign in to create your workspace");
        router.push("/login");
        return;
      }

      if (!wsRes.ok) {
        const err = await wsRes.json().catch(() => ({}));
        setFinishPhase(null);
        toast.error(err.error ?? "Could not create workspace");
        return;
      }

      const { workspace } = await wsRes.json();
      setFinishPhase(1);

      // Save Brain Vault items (manual context, uploaded files, and selected guidelines) with sourceType: "file"
      // so they live strictly in Brain Vault and NEVER pollute Incoming threads.
      const vaultEntries: { title: string; content: string }[] = [];
      if (shouldSaveNote) {
        vaultEntries.push({
          title: noteTitle.trim() || "Initial_Context.md",
          content: noteContent.trim(),
        });
      }
      for (const file of filesToSave) {
        vaultEntries.push({
          title: file.name,
          content: file.content,
        });
      }
      for (const guideline of chosenGuidelines) {
        vaultEntries.push({
          title: guideline.title,
          content: guideline.content,
        });
      }

      if (vaultEntries.length > 0) {
        const [results] = await Promise.all([
          Promise.all(
            vaultEntries.map((entry) =>
              fetch("/api/knowledge", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  workspaceId: workspace.id,
                  title: entry.title,
                  content: entry.content,
                  sourceType: "file",
                }),
              })
            )
          ),
          wait(480),
        ]);
        const failed = results.some((r) => !r.ok);
        if (failed) {
          toast.error(
            "Workspace created, but some Brain Vault items could not be saved."
          );
        }
      } else {
        await wait(480);
      }

      setFinishPhase(2);
      await wait(450);

      try {
        localStorage.removeItem(storageKey);
      } catch {
        // Ignore storage errors
      }

      router.push(`${workspacePath(workspace.name, "incoming_threads")}?tour=1`);
      router.refresh();
    } catch {
      setFinishPhase(null);
      toast.error("Something went wrong. Please try again.");
    }
  }

  function goNext() {
    if (finishPhase !== null) return;
    if (step === 1) {
      setAllowHeroGlide(true);
      setStep(2);
      return;
    }
    if (step === 2) {
      if (!brainMode) return;
      setStep(3);
      return;
    }
    if (step === 3) {
      if (!workspaceName.trim()) return;
      setStep(4);
      return;
    }
    if (step === 4) {
      setStep(5);
      return;
    }
    void runFinishSequence({ saveVaultNote: true });
  }

  function goBack() {
    if (finishPhase !== null) return;
    if (step > 1) {
      setAllowHeroGlide(false);
      setStep((step - 1) as OnboardingStep);
    }
  }

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (finishPhase !== null) return;
      if (e.key !== "Enter" || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === "textarea" || tag === "button" || tag === "a") return;
      if (step === 2 && !brainMode) return;
      if (step === 3 && !workspaceName.trim()) return;
      e.preventDefault();
      if (step === 5) {
        void runFinishSequence({ saveVaultNote: true });
      } else {
        if (step === 1) setAllowHeroGlide(true);
        setStep((prev) => (prev < 5 ? ((prev + 1) as OnboardingStep) : prev));
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const canContinue =
    step === 2
      ? brainMode !== null
      : step === 3
        ? Boolean(workspaceName.trim())
        : true;

  const showPreviewPane = step > 1 || finishPhase !== null;

  return (
    <div className="relative flex min-h-dvh w-full overflow-hidden bg-background text-foreground">
      {/* Full-viewport Ambient Horizon Beam on Step 1 Welcome — fades calmly out when entering Step 2 */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 z-0 transition-opacity duration-700 ease-out motion-reduce:transition-none",
          showPreviewPane ? "opacity-0" : "opacity-100"
        )}
      >
        <AmbientHorizonBeam variant="onboarding" />
      </div>

      {/* Fixed Top-Left Brand Anchor — NEVER moves across Step 1 Welcome Hero or Steps 2–5 */}
      <header className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-center justify-between px-6 py-6 sm:px-8 sm:py-7">
        <Link
          href="/"
          className="pointer-events-auto focus-visible:outline-none"
        >
          <BrandLogo />
        </Link>

        <div className="pointer-events-auto flex items-center gap-2">
          {sandboxMode ? (
            <span className="rounded border border-primary/35 bg-primary/10 px-2 py-0.5 font-mono text-[10px] text-primary">
              Dev sandbox
            </span>
          ) : null}
          {finishPhase !== null ? (
            <span className="font-mono text-[11px] text-[#4cc38a]">
              Initializing
            </span>
          ) : null}
        </div>
      </header>

      {/* LEFT PANE: centered on Step 1 via GPU translate-x-1/2, glides smoothly to left half ONLY when leaving Hero */}
      <div
        className={cn(
          "relative z-10 flex min-h-dvh w-full shrink-0 flex-col justify-between px-5 pt-20 pb-6 motion-reduce:transition-none sm:px-8 sm:pt-24 sm:pb-8 lg:w-1/2",
          allowHeroGlide
            ? "transition-transform duration-[580ms] ease-[cubic-bezier(0.32,0.72,0,1)]"
            : "transition-none",
          showPreviewPane ? "lg:translate-x-0" : "lg:translate-x-1/2"
        )}
      >
        {/* Center Step Body (or Short Completion Transition) */}
        <div className="relative z-10 mx-auto flex w-full max-w-[480px] flex-1 flex-col justify-center py-8">
          {finishPhase !== null ? (
            <div className="animate-pane-fade-only flex flex-col gap-6">
              <div className="flex flex-col gap-4">
                <OmnexLogoMotion size={52} />
                <div className="flex flex-col gap-2">
                  <h1 className="text-2xl font-medium tracking-[-0.02em] text-foreground sm:text-3xl">
                    {finishPhase === 2
                      ? "Your workspace is ready."
                      : "Setting up your Omnex Brain"}
                  </h1>
                  <p className="text-sm text-muted-foreground">
                    {resolvedWorkspaceName} ·{" "}
                    <span className="font-mono text-xs text-foreground/80">
                      /{liveSlug}/workspace
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-2.5 rounded-xl border border-border bg-card/30 p-4">
                {FINISH_STATUS_STEPS.map((label, idx) => {
                  const isDone = finishPhase > idx || (idx === 2 && finishPhase === 2);
                  const isCurrent = finishPhase === idx && !isDone;
                  return (
                    <div
                      key={label}
                      className="flex items-center gap-3 text-xs transition-opacity duration-200"
                    >
                      {isDone ? (
                        <CheckCircle2
                          className="size-4 shrink-0 text-[#4cc38a]"
                          strokeWidth={1.8}
                        />
                      ) : isCurrent ? (
                        <Spinner className="size-4 shrink-0 text-primary" />
                      ) : (
                        <span className="size-4 shrink-0 rounded-full border border-border" />
                      )}
                      <span
                        className={cn(
                          isDone || isCurrent
                            ? "font-medium text-foreground"
                            : "text-muted-foreground/60"
                        )}
                      >
                        {label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div key={step} className="animate-pane-fade-only flex flex-col gap-6">
              {/* STEP 1 · WELCOME */}
              {step === 1 ? (
                <div className="flex flex-col gap-6">
                  <div className="flex flex-col gap-3">
                    <h1 className="text-balance text-3xl leading-[1.12] font-medium tracking-[-0.03em] text-foreground sm:text-4xl">
                      Your work has a lot of context. Omnex brings it together.
                    </h1>
                    <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                      Create your workspace and build an AI brain that
                      understands how you work.
                    </p>
                  </div>

                  <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
                    <Button
                      type="button"
                      size="lg"
                      onClick={goNext}
                      className="cta-bone h-10 gap-2 px-5 text-sm font-medium"
                    >
                      <span>Get started</span>
                      <Kbd className="border-black/15 bg-black/10 text-[#0c0c0e]">
                        Enter
                      </Kbd>
                    </Button>

                    <Link
                      href={sandboxMode ? "/agency-nova/workspace?preview=1" : "/login"}
                      className="inline-flex h-10 items-center justify-center rounded-lg px-3 text-xs text-muted-foreground transition-colors duration-150 hover:text-foreground"
                    >
                      I already have a workspace
                    </Link>
                  </div>
                </div>
              ) : null}

              {/* STEP 2 · CHOOSE YOUR BRAIN (REQUIRED) */}
              {step === 2 ? (
                <div className="flex flex-col gap-5">
                  <div className="flex flex-col gap-1.5">
                    <h1 className="text-2xl font-medium tracking-[-0.02em] text-foreground">
                      Choose your Brain
                    </h1>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      This sets how your first workspace is structured. You can
                      add more anytime.
                    </p>
                  </div>

                  <div className="flex flex-col gap-3">
                    {(
                      [
                        {
                          id: "personal" as const,
                          title: "Personal Brain",
                          subtitle: "For individuals",
                          detail:
                            "Your knowledge, tasks, conversations, and personal workflows in one place.",
                          icon: User,
                        },
                        {
                          id: "company" as const,
                          title: "Company Brain",
                          subtitle: "For teams and organizations",
                          detail:
                            "Shared knowledge, team context, and coordinated workflows.",
                          icon: Building2,
                        },
                      ] as const
                    ).map((option) => {
                      const Icon = option.icon;
                      const isSelected = brainMode === option.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => handleSelectBrain(option.id)}
                          className={cn(
                            "press-tactile flex cursor-pointer items-start gap-4 rounded-xl border p-4 text-left transition-[border-color,background-color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60",
                            isSelected
                              ? "border-primary/60 bg-[#161522]"
                              : "border-border bg-card/40 hover:border-white/15 hover:bg-card/70"
                          )}
                        >
                          <span
                            className={cn(
                              "flex size-9 shrink-0 items-center justify-center rounded-lg border transition-colors duration-150",
                              isSelected
                                ? "border-primary/45 bg-primary/15 text-primary"
                                : "border-border bg-secondary/70 text-muted-foreground"
                            )}
                          >
                            <Icon className="size-4" strokeWidth={1.6} />
                          </span>
                          <div className="flex min-w-0 flex-1 flex-col gap-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-sm font-medium text-foreground">
                                {option.title}
                              </span>
                              <span className="font-mono text-[10px] text-muted-foreground">
                                {option.subtitle}
                              </span>
                            </div>
                            <p className="text-xs leading-relaxed text-muted-foreground">
                              {option.detail}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {/* STEP 3 · CREATE YOUR WORKSPACE (MINIMAL, OPTIONAL PROFILE/USE CASE) */}
              {step === 3 ? (
                <div className="flex flex-col gap-5">
                  <div className="flex flex-col gap-1.5">
                    <h1 className="text-2xl font-medium tracking-[-0.02em] text-foreground">
                      {brainMode === "company"
                        ? "Create your company workspace"
                        : "Create your workspace"}
                    </h1>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      Only the workspace name is required. Everything else is
                      optional.
                    </p>
                  </div>

                  <FieldGroup className="gap-4">
                    <Field>
                      <FieldLabel
                        htmlFor="onb-workspace-name"
                        className="text-xs"
                      >
                        {brainMode === "company"
                          ? "Company or team name"
                          : "Workspace name"}
                      </FieldLabel>
                      <Input
                        id="onb-workspace-name"
                        value={workspaceName}
                        onChange={(e) => setWorkspaceName(e.target.value)}
                        placeholder={
                          brainMode === "company"
                            ? "Agency: Nova"
                            : "Solo: Consulting"
                        }
                        className="h-9 bg-[#0b0c0f] text-xs"
                        required
                      />
                      <span className="font-mono text-[11px] text-muted-foreground">
                        theomnexlabs.com/
                        <span className="text-foreground">{liveSlug}</span>
                        /workspace
                      </span>
                    </Field>

                    <Field>
                      <FieldLabel htmlFor="onb-name-role" className="text-xs">
                        {brainMode === "company"
                          ? "Your role (optional)"
                          : "Your name (optional)"}
                      </FieldLabel>
                      <Input
                        id="onb-name-role"
                        value={userNameOrRole}
                        onChange={(e) => setUserNameOrRole(e.target.value)}
                        placeholder={
                          brainMode === "company"
                            ? "Founder, Account Lead, RevOps..."
                            : "Auto-filled from your account if available"
                        }
                        className="h-9 bg-[#0b0c0f] text-xs"
                      />
                    </Field>

                    {brainMode === "company" ? (
                      <>
                        <Field>
                          <FieldLabel className="text-xs">
                            Team type (optional)
                          </FieldLabel>
                          <div className="flex flex-wrap gap-1.5">
                            {COMPANY_TEAM_TYPES.map((type) => (
                              <button
                                key={type}
                                type="button"
                                aria-pressed={teamType === type}
                                onClick={() =>
                                  setTeamType((prev) =>
                                    prev === type ? "" : type
                                  )
                                }
                                className={cn(
                                  "cursor-pointer rounded-md border px-2.5 py-1 text-xs transition-colors duration-150",
                                  teamType === type
                                    ? "border-primary/50 bg-[#161522] font-medium text-foreground"
                                    : "border-border bg-card/30 text-muted-foreground hover:text-foreground"
                                )}
                              >
                                {type}
                              </button>
                            ))}
                          </div>
                        </Field>

                        <Field>
                          <FieldLabel className="text-xs">
                            Team size (optional)
                          </FieldLabel>
                          <div className="flex flex-wrap gap-1.5">
                            {COMPANY_TEAM_SIZES.map((size) => (
                              <button
                                key={size}
                                type="button"
                                aria-pressed={teamSize === size}
                                onClick={() =>
                                  setTeamSize((prev) =>
                                    prev === size ? "" : size
                                  )
                                }
                                className={cn(
                                  "cursor-pointer rounded-md border px-2.5 py-1 font-mono text-xs transition-colors duration-150",
                                  teamSize === size
                                    ? "border-primary/50 bg-[#161522] font-medium text-foreground"
                                    : "border-border bg-card/30 text-muted-foreground hover:text-foreground"
                                )}
                              >
                                {size}
                              </button>
                            ))}
                          </div>
                        </Field>

                        <p className="text-[11px] text-muted-foreground">
                          You can invite teammates anytime after entering your
                          workspace.
                        </p>
                      </>
                    ) : (
                      <>
                        <Field>
                          <FieldLabel className="text-xs">
                            Profile focus (optional)
                          </FieldLabel>
                          <div className="flex flex-wrap gap-1.5">
                            {PERSONAL_DESCRIPTORS.map((item) => (
                              <button
                                key={item}
                                type="button"
                                aria-pressed={descriptor === item}
                                onClick={() =>
                                  setDescriptor((prev) =>
                                    prev === item ? "" : item
                                  )
                                }
                                className={cn(
                                  "cursor-pointer rounded-md border px-2.5 py-1 text-xs transition-colors duration-150",
                                  descriptor === item
                                    ? "border-primary/50 bg-[#161522] font-medium text-foreground"
                                    : "border-border bg-card/30 text-muted-foreground hover:text-foreground"
                                )}
                              >
                                {item}
                              </button>
                            ))}
                          </div>
                        </Field>

                        <Field>
                          <FieldLabel className="text-xs">
                            Main use case (optional)
                          </FieldLabel>
                          <div className="flex flex-wrap gap-1.5">
                            {PERSONAL_USES.map((item) => (
                              <button
                                key={item}
                                type="button"
                                aria-pressed={mainUse === item}
                                onClick={() =>
                                  setMainUse((prev) =>
                                    prev === item ? "" : item
                                  )
                                }
                                className={cn(
                                  "cursor-pointer rounded-md border px-2.5 py-1 text-xs transition-colors duration-150",
                                  mainUse === item
                                    ? "border-primary/50 bg-[#161522] font-medium text-foreground"
                                    : "border-border bg-card/30 text-muted-foreground hover:text-foreground"
                                )}
                              >
                                {item}
                              </button>
                            ))}
                          </div>
                        </Field>
                      </>
                    )}
                  </FieldGroup>

                  <button
                    type="button"
                    disabled={!workspaceName.trim()}
                    onClick={() => void runFinishSequence({ saveVaultNote: false })}
                    className="w-fit cursor-pointer font-mono text-[11px] text-muted-foreground transition-colors duration-150 hover:text-foreground disabled:opacity-40"
                  >
                    Skip remaining setup and enter workspace now
                  </button>
                </div>
              ) : null}

              {/* STEP 4 · ADD YOUR CONTEXT (BRAIN VAULT AVAILABLE NOW vs UPCOMING CONNECTORS) */}
              {step === 4 ? (
                <div className="flex flex-col gap-5">
                  <div className="flex flex-col gap-1.5">
                    <h1 className="text-2xl font-medium tracking-[-0.02em] text-foreground">
                      Add your context
                    </h1>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      Start by adding a note or brief to your Brain Vault. You
                      can skip this step and add context later.
                    </p>
                  </div>

                  {/* Primary & Active: Brain Vault */}
                  <div className="flex flex-col gap-3 rounded-xl border border-primary/45 bg-[#14141d] p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-xs font-medium text-foreground">
                        <BookOpen
                          className="size-3.5 text-primary"
                          strokeWidth={1.6}
                        />
                        <span>Brain Vault</span>
                      </span>
                      <span className="inline-flex items-center gap-1 rounded border border-[#4cc38a]/35 bg-[#4cc38a]/10 px-1.5 py-0.5 font-mono text-[10px] text-[#4cc38a]">
                        <Check className="size-2.5" strokeWidth={2.2} />
                        Available now
                      </span>
                    </div>

                    <FieldGroup className="gap-2.5">
                      <Field>
                        <FieldLabel
                          htmlFor="onb-note-title"
                          className="text-[11px]"
                        >
                          Document title
                        </FieldLabel>
                        <Input
                          id="onb-note-title"
                          value={noteTitle}
                          onChange={(e) => setNoteTitle(e.target.value)}
                          className="h-8 bg-[#0b0c0f] font-mono text-xs"
                        />
                      </Field>
                      <Field>
                        <FieldLabel
                          htmlFor="onb-note-content"
                          className="text-[11px]"
                        >
                          Manual context (optional)
                        </FieldLabel>
                        <Textarea
                          id="onb-note-content"
                          rows={4}
                          value={noteContent}
                          onChange={(e) => setNoteContent(e.target.value)}
                          placeholder="Paste client guidelines, pricing, or SOP notes"
                          className="no-scrollbar h-[108px] max-h-[108px] resize-none overflow-y-auto bg-[#0b0c0f] text-xs leading-relaxed"
                        />
                      </Field>

                      {/* Upload local files to Brain Vault */}
                      <Field>
                        <div className="flex items-center justify-between gap-2">
                          <FieldLabel className="text-[11px]">
                            Upload files from computer
                          </FieldLabel>
                          <span className="font-mono text-[10px] text-muted-foreground">
                            .md · .txt · .csv · .json
                          </span>
                        </div>
                        <input
                          ref={fileInputRef}
                          type="file"
                          multiple
                          accept={ACCEPTED_FILE_EXTENSIONS}
                          onChange={(e) => void handleFileSelect(e)}
                          className="hidden"
                        />
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="flex h-9 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-[#0b0c0f] px-3 text-xs text-muted-foreground transition-colors duration-150 hover:border-primary/45 hover:text-foreground"
                        >
                          <Upload className="size-3.5 text-primary" strokeWidth={1.6} />
                          <span>Choose files to add to Brain Vault</span>
                        </button>
                        {uploadedFiles.length > 0 ? (
                          <div className="flex flex-col gap-1.5 pt-1">
                            {uploadedFiles.map((file) => (
                              <div
                                key={file.id}
                                className="flex items-center justify-between gap-2 rounded-md border border-border bg-[#0b0c0f] px-2.5 py-1.5 text-xs"
                              >
                                <span className="inline-flex min-w-0 items-center gap-1.5 font-mono text-[11px] text-foreground/90">
                                  <FileText
                                    className="size-3 shrink-0 text-primary"
                                    strokeWidth={1.6}
                                  />
                                  <span className="truncate">{file.name}</span>
                                </span>
                                <div className="flex shrink-0 items-center gap-2">
                                  <span className="font-mono text-[10px] text-muted-foreground">
                                    {file.sizeLabel}
                                  </span>
                                  <button
                                    type="button"
                                    aria-label={`Remove ${file.name}`}
                                    onClick={() =>
                                      setUploadedFiles((prev) =>
                                        prev.filter((f) => f.id !== file.id)
                                      )
                                    }
                                    className="cursor-pointer text-muted-foreground transition-colors hover:text-destructive"
                                  >
                                    <X className="size-3" strokeWidth={1.7} />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : null}
                      </Field>

                      {/* 3 Selectable Starter Guidelines (saved strictly to Brain Vault) */}
                      <Field>
                        <div className="flex items-center justify-between gap-2">
                          <FieldLabel className="text-[11px]">
                            Starter guidelines
                          </FieldLabel>
                          <span className="font-mono text-[10px] text-muted-foreground">
                            Saved to Brain Vault only
                          </span>
                        </div>
                        <div className="flex flex-col gap-1.5">
                          {GUIDELINE_PRESETS.map((guideline) => {
                            const checked = selectedGuidelineIds.includes(
                              guideline.id
                            );
                            return (
                              <button
                                key={guideline.id}
                                type="button"
                                role="checkbox"
                                aria-checked={checked}
                                onClick={() => toggleGuideline(guideline.id)}
                                className={cn(
                                  "flex w-full cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-left text-xs transition-colors duration-150",
                                  checked
                                    ? "border-primary/45 bg-primary/[0.08] text-foreground"
                                    : "border-border bg-[#0b0c0f] text-muted-foreground hover:border-white/20 hover:text-foreground"
                                )}
                              >
                                <span
                                  className={cn(
                                    "flex size-4 shrink-0 items-center justify-center rounded border transition-colors",
                                    checked
                                      ? "border-primary bg-primary text-primary-foreground"
                                      : "border-white/20 bg-transparent"
                                  )}
                                >
                                  {checked ? (
                                    <Check className="size-2.5" strokeWidth={2.5} />
                                  ) : null}
                                </span>
                                <span className="truncate font-medium">
                                  {guideline.title}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </Field>
                    </FieldGroup>
                  </div>

                  {/* Clearly Separated Planned Connectors (non-interactive) */}
                  <div className="flex flex-col gap-2 rounded-xl border border-dashed border-border bg-card/15 p-3.5 opacity-80">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-medium text-muted-foreground">
                        Upcoming tool connectors
                      </span>
                      <span className="rounded border border-border bg-white/[0.02] px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                        Not yet available
                      </span>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      {UPCOMING_CONNECTOR_GROUPS.map((item) => (
                        <div
                          key={item.group}
                          className="flex items-center justify-between gap-2 text-[11px]"
                        >
                          <span className="text-muted-foreground/80">
                            {item.group}
                          </span>
                          <span className="font-mono text-[10px] text-muted-foreground/70">
                            {item.tools.join(" · ")}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : null}

              {/* STEP 5 · SET YOUR AI BEHAVIOR (CLEAR SCOPE + HUMAN APPROVAL) */}
              {step === 5 ? (
                <div className="flex flex-col gap-5">
                  <div className="flex flex-col gap-1.5">
                    <h1 className="text-2xl font-medium tracking-[-0.02em] text-foreground">
                      How proactive should Omnex be?
                    </h1>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      Choose how Omnex assists inside your workspace. You can
                      change this anytime.
                    </p>
                  </div>

                  <div className="flex flex-col gap-2.5">
                    {AI_MODES.map((option) => {
                      const Icon = option.icon;
                      const isSelected = proactivity === option.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => setProactivity(option.id)}
                          className={cn(
                            "press-tactile flex cursor-pointer items-start gap-3.5 rounded-xl border p-4 text-left transition-[border-color,background-color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60",
                            isSelected
                              ? "border-primary/60 bg-[#161522]"
                              : "border-border bg-card/40 hover:border-white/15 hover:bg-card/70"
                          )}
                        >
                          <span
                            className={cn(
                              "flex size-8 shrink-0 items-center justify-center rounded-lg border",
                              isSelected
                                ? "border-primary/45 bg-primary/15 text-primary"
                                : "border-border bg-secondary/70 text-muted-foreground"
                            )}
                          >
                            <Icon className="size-4" strokeWidth={1.6} />
                          </span>
                          <div className="flex min-w-0 flex-1 flex-col gap-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-sm font-medium text-foreground">
                                {option.title}
                              </span>
                              {option.badge ? (
                                <span className="rounded border border-primary/35 bg-primary/10 px-1.5 py-0.5 font-mono text-[10px] text-primary">
                                  {option.badge}
                                </span>
                              ) : null}
                            </div>
                            <p className="text-xs leading-relaxed text-muted-foreground">
                              {option.description}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-2 rounded-lg border border-border bg-card/25 px-3 py-2 text-[11px] text-muted-foreground">
                    <Lock
                      className="size-3 shrink-0 text-[#4cc38a]"
                      strokeWidth={1.6}
                    />
                    <span>
                      Omnex never sends emails or acts automatically. You review
                      and approve every draft.
                    </span>
                  </div>
                </div>
              ) : null}
            </div>
          )}
        </div>

        {/* Bottom Progress & Controls */}
        <div className="relative z-10 mx-auto flex w-full max-w-[480px] items-center justify-between gap-3 border-t border-border pt-4">
          <div className="flex items-center gap-2">
            {finishPhase === null && step > 1 ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={goBack}
                className="h-8 gap-1 px-2 text-xs text-muted-foreground hover:text-foreground"
              >
                <ArrowLeft className="size-3.5" strokeWidth={1.6} />
                <span>Back</span>
              </Button>
            ) : (
              <Link
                href="/"
                className="inline-flex h-8 items-center gap-1 text-xs text-muted-foreground transition-colors duration-150 hover:text-foreground"
              >
                <ArrowLeft className="size-3.5" strokeWidth={1.6} />
                <span>Back to site</span>
              </Link>
            )}
          </div>

          {/* 5-step quiet progress dots */}
          <div
            aria-label="Onboarding progress"
            className="flex items-center gap-1.5"
          >
            {[1, 2, 3, 4, 5].map((dot) => (
              <span
                key={dot}
                className={cn(
                  "h-1.5 rounded-full transition-[width,background-color] duration-200",
                  finishPhase !== null
                    ? "w-1.5 bg-[#4cc38a]"
                    : step === dot
                      ? "w-5 bg-primary"
                      : step > dot
                        ? "w-1.5 bg-primary/55"
                        : "w-1.5 bg-white/15"
                )}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            {finishPhase === null && (step === 4 || step === 5) ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  if (step === 4) {
                    setStep(5);
                  } else {
                    void runFinishSequence({ saveVaultNote: true });
                  }
                }}
                className="h-8 px-2.5 text-xs text-muted-foreground hover:text-foreground"
              >
                Skip for now
              </Button>
            ) : null}

            {finishPhase === null && step >= 2 && step <= 5 ? (
              <Button
                type="button"
                size="sm"
                disabled={!canContinue}
                onClick={goNext}
                className="cta-bone h-8 px-3.5 text-xs font-medium"
              >
                {step === 5 ? "Finish" : "Continue"}
              </Button>
            ) : (
              <span className="w-14" aria-hidden="true" />
            )}
          </div>
        </div>
      </div>

      {/* RIGHT 50%: Live Contextual Workspace Preview — follows through smoothly after left pane glides */}
      <OnboardingVisualStage
        visible={showPreviewPane}
        step={step}
        isFinishing={finishPhase !== null}
        brainMode={brainMode}
        workspaceName={workspaceName}
        userNameOrRole={userNameOrRole}
        roleLabel={activeRoleLabel}
        teamSize={teamSize}
        noteTitle={noteTitle}
        noteContent={noteContent}
        proactivity={proactivity}
      />
    </div>
  );
}
