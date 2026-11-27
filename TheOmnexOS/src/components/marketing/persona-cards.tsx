import Link from "next/link";
import {
  Briefcase,
  Building2,
  Check,
  ChevronRight,
  FileText,
  FolderLock,
  Layers,
  Search,
  Users,
} from "lucide-react";

/**
 * 4 vertical persona cards — strict Precision Dark (Graphite + Omnex Violet only).
 * - Full-card link routes to the matching Solution playbook (/solutions#<id>).
 * - Uniform preview height, baseline, border radius (rounded-lg), and border opacity.
 * - Hover: smooth violet atmospheric wash fade-in and gentle bottom UI lift.
 */
export function PersonaCardsGrid() {
  return (
    <div className="grid grid-cols-2 border-t border-l border-border lg:grid-cols-4">
      {/* CARD 1: FREELANCERS */}
      <Link
        href="/freelancers"
        aria-label="Freelancers solution"
        className="group relative flex min-h-[260px] min-w-0 flex-col justify-between overflow-hidden border-r border-b border-border bg-card/30 p-3.5 transition-[background-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-card/60 hover:shadow-[inset_0_-1px_0_0_rgba(124,107,240,0.65)] sm:min-h-[340px] sm:p-5 lg:min-h-[360px] lg:p-6"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:opacity-100"
          style={{
            background:
              "linear-gradient(to top, rgba(124,107,240,0.20) 0%, rgba(124,107,240,0.06) 42%, rgba(16,17,21,0) 80%)",
          }}
        />

        <div className="relative flex flex-col gap-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex size-8 items-center justify-center rounded-lg border border-border bg-secondary/70 text-sky-400">
                <Briefcase className="size-4" strokeWidth={1.6} />
              </span>
              <h3 className="text-sm font-medium text-foreground">
                Freelancers
              </h3>
            </div>
            <span className="flex size-7 items-center justify-center rounded-md border border-border bg-white/[0.02] text-muted-foreground transition-[border-color,color] duration-300 group-hover:border-primary/40 group-hover:text-primary">
              <ChevronRight
                className="size-3.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5"
                strokeWidth={1.75}
              />
            </span>
          </div>

          <p className="text-[13px] leading-relaxed text-muted-foreground">
            <span className="font-medium text-foreground">
              Run every client from one desk.
            </span>{" "}
            Keep briefs, conversations, and deliverables separate across
            workspaces.
          </p>
        </div>

        {/* Bottom Visual: Stacked Isolated Client Pills (uniform h-[132px] baseline) */}
        <div className="relative mt-5 flex h-[132px] flex-col justify-end gap-2 transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1 max-sm:[zoom:0.78] sm:mt-8 motion-reduce:transition-none">
          {[
            { name: "Nova Retail", meta: "Active", active: true },
            { name: "Studio K", meta: "Sealed", active: false },
            { name: "Northstar", meta: "Sealed", active: false },
          ].map((ws, idx) => (
            <div
              key={ws.name}
              style={{ opacity: idx === 2 ? 0.55 : idx === 1 ? 0.78 : 1 }}
              className={
                ws.active
                  ? "flex items-center justify-between rounded-lg border border-white/[0.09] bg-[#15161c] px-3 py-2 text-xs transition-[border-color,background-color] duration-350 group-hover:border-primary/45 group-hover:bg-[#191727]"
                  : "flex items-center justify-between rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2 text-xs"
              }
            >
              <span className="flex items-center gap-2 font-medium text-foreground/90">
                <FolderLock
                  className={
                    ws.active
                      ? "size-3.5 text-muted-foreground transition-colors duration-300 group-hover:text-primary"
                      : "size-3.5 text-muted-foreground"
                  }
                  strokeWidth={1.6}
                />
                {ws.name}
              </span>
              <span
                className={
                  ws.active
                    ? "font-mono text-[10px] text-muted-foreground transition-colors duration-300 group-hover:text-[#4cc38a]"
                    : "font-mono text-[10px] text-muted-foreground"
                }
              >
                {ws.meta}
              </span>
            </div>
          ))}
        </div>
      </Link>

      {/* CARD 2: AGENCIES */}
      <Link
        href="/agencies"
        aria-label="Agencies solution"
        className="group relative flex min-h-[260px] min-w-0 flex-col justify-between overflow-hidden border-r border-b border-border bg-card/30 p-3.5 transition-[background-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-card/60 hover:shadow-[inset_0_-1px_0_0_rgba(124,107,240,0.65)] sm:min-h-[340px] sm:p-5 lg:min-h-[360px] lg:p-6"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:opacity-100"
          style={{
            background:
              "linear-gradient(to top, rgba(124,107,240,0.20) 0%, rgba(124,107,240,0.06) 42%, rgba(16,17,21,0) 80%)",
          }}
        />

        <div className="relative flex flex-col gap-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex size-8 items-center justify-center rounded-lg border border-border bg-secondary/70 text-pink-400">
                <Layers className="size-4" strokeWidth={1.6} />
              </span>
              <h3 className="text-sm font-medium text-foreground">Agencies</h3>
            </div>
            <span className="flex size-7 items-center justify-center rounded-md border border-border bg-white/[0.02] text-muted-foreground transition-[border-color,color] duration-300 group-hover:border-primary/40 group-hover:text-primary">
              <ChevronRight
                className="size-3.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5"
                strokeWidth={1.75}
              />
            </span>
          </div>

          <p className="text-[13px] leading-relaxed text-muted-foreground">
            <span className="font-medium text-foreground">
              Keep every client moving.
            </span>{" "}
            Turn scattered conversations into tracked tasks, deadlines, and
            weekly recaps.
          </p>
        </div>

        {/* Bottom Visual: Layered Deliverable Cards (uniform h-[132px] baseline) */}
        <div className="relative mt-5 flex h-[132px] flex-col justify-end gap-2 transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1 max-sm:[zoom:0.78] sm:mt-8 motion-reduce:transition-none">
          <div className="flex flex-col gap-1 rounded-lg border border-white/[0.09] bg-[#15161c] px-3 py-2.5 transition-[border-color,background-color] duration-350 group-hover:border-primary/45 group-hover:bg-[#191727]">
            <div className="flex items-center justify-between text-[11px]">
              <span className="flex items-center gap-1.5 font-medium text-foreground/90">
                <Check
                  className="size-3 text-muted-foreground transition-colors duration-300 group-hover:text-[#4cc38a]"
                  strokeWidth={2.2}
                />
                Send CPA plan
              </span>
              <span className="font-mono text-[10px] tabular-nums text-muted-foreground transition-colors duration-300 group-hover:text-primary">
                Thu 15:00
              </span>
            </div>
            <span className="font-mono text-[10px] text-muted-foreground">
              From Marcus · Q4 Campaign
            </span>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2 text-[11px] opacity-80">
            <span className="truncate text-foreground/85">
              Verify logo v2.4 banners
            </span>
            <span className="font-mono text-[10px] text-muted-foreground">
              Next wk
            </span>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-1.5 text-[10px] opacity-55">
            <span className="truncate text-muted-foreground">
              Thursday client recap
            </span>
            <span className="font-mono text-[9px] text-muted-foreground">
              Drafted
            </span>
          </div>
        </div>
      </Link>

      {/* CARD 3: B2B SALES */}
      <Link
        href="/sales-ops"
        aria-label="B2B Sales solution"
        className="group relative flex min-h-[260px] min-w-0 flex-col justify-between overflow-hidden border-r border-b border-border bg-card/30 p-3.5 transition-[background-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-card/60 hover:shadow-[inset_0_-1px_0_0_rgba(124,107,240,0.65)] sm:min-h-[340px] sm:p-5 lg:min-h-[360px] lg:p-6"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:opacity-100"
          style={{
            background:
              "linear-gradient(to top, rgba(124,107,240,0.20) 0%, rgba(124,107,240,0.06) 42%, rgba(16,17,21,0) 80%)",
          }}
        />

        <div className="relative flex flex-col gap-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex size-8 items-center justify-center rounded-lg border border-border bg-secondary/70 text-orange-400">
                <Users className="size-4" strokeWidth={1.6} />
              </span>
              <h3 className="text-sm font-medium text-foreground">B2B Sales</h3>
            </div>
            <span className="flex size-7 items-center justify-center rounded-md border border-border bg-white/[0.02] text-muted-foreground transition-[border-color,color] duration-300 group-hover:border-primary/40 group-hover:text-primary">
              <ChevronRight
                className="size-3.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5"
                strokeWidth={1.75}
              />
            </span>
          </div>

          <p className="text-[13px] leading-relaxed text-muted-foreground">
            <span className="font-medium text-foreground">
              Never lose the next deal.
            </span>{" "}
            Turn demo notes into grounded proposals and follow-ups.
          </p>
        </div>

        {/* Bottom Visual: Active Deal Card & Follow-up Rail (uniform h-[132px] & rounded-lg) */}
        <div className="relative mt-5 flex h-[132px] flex-col justify-between rounded-lg border border-white/[0.09] bg-[#15161c] p-3 transition-[transform,border-color,background-color] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1 group-hover:border-primary/45 group-hover:bg-[#191727] max-sm:[zoom:0.78] sm:mt-8 motion-reduce:transition-none">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-foreground/90">
              Acme Corp
            </span>
            <span className="font-mono text-[10px] tabular-nums text-muted-foreground transition-colors duration-300 group-hover:text-[#4cc38a]">
              25 seats
            </span>
          </div>

          <div className="flex flex-col gap-1.5 border-t border-white/[0.06] pt-2 text-[11px]">
            <div className="flex items-center justify-between text-foreground/85">
              <span>Team quote</span>
              <span className="font-mono text-[10px] text-muted-foreground">
                Tomorrow PM
              </span>
            </div>
            <div className="flex items-center justify-between text-muted-foreground">
              <span>Security brief</span>
              <span className="font-mono text-[10px]">Before Mon</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 rounded-md border border-white/[0.06] bg-white/[0.03] px-2 py-1 font-mono text-[10px] text-muted-foreground">
            <FileText
              className="size-3 text-muted-foreground transition-colors duration-300 group-hover:text-primary"
              strokeWidth={1.5}
            />
            <span className="truncate">Team_Pricing_2026.txt</span>
          </div>
        </div>
      </Link>

      {/* CARD 4: FOUNDERS & OPS */}
      <Link
        href="/founders"
        aria-label="Founders and Ops solution"
        className="group relative flex min-h-[260px] min-w-0 flex-col justify-between overflow-hidden border-r border-b border-border bg-card/30 p-3.5 transition-[background-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-card/60 hover:shadow-[inset_0_-1px_0_0_rgba(124,107,240,0.65)] sm:min-h-[340px] sm:p-5 lg:min-h-[360px] lg:p-6"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:opacity-100"
          style={{
            background:
              "linear-gradient(to top, rgba(124,107,240,0.20) 0%, rgba(124,107,240,0.06) 42%, rgba(16,17,21,0) 80%)",
          }}
        />

        <div className="relative flex flex-col gap-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex size-8 items-center justify-center rounded-lg border border-border bg-secondary/70 text-yellow-300">
                <Building2 className="size-4" strokeWidth={1.6} />
              </span>
              <h3 className="text-sm font-medium text-foreground">
                Founders &amp; Ops
              </h3>
            </div>
            <span className="flex size-7 items-center justify-center rounded-md border border-border bg-white/[0.02] text-muted-foreground transition-[border-color,color] duration-300 group-hover:border-primary/40 group-hover:text-primary">
              <ChevronRight
                className="size-3.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5"
                strokeWidth={1.75}
              />
            </span>
          </div>

          <p className="text-[13px] leading-relaxed text-muted-foreground">
            <span className="font-medium text-foreground">
              Turn company knowledge into action.
            </span>{" "}
            Make SOPs, decisions, and policies searchable across your team.
          </p>
        </div>

        {/* Bottom Visual: Instant Company Brain Query (uniform h-[132px] & rounded-lg) */}
        <div className="relative mt-5 flex h-[132px] flex-col justify-end gap-2 transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1 max-sm:[zoom:0.78] sm:mt-8 motion-reduce:transition-none">
          <div className="flex items-center gap-2 rounded-lg border border-white/[0.09] bg-[#15161c] px-3 py-2.5 text-[11px] text-foreground/90 transition-[border-color,background-color] duration-350 group-hover:border-primary/45 group-hover:bg-[#191727]">
            <Search
              className="size-3.5 shrink-0 text-muted-foreground transition-colors duration-300 group-hover:text-primary"
              strokeWidth={1.6}
            />
            <span className="truncate">Q4 onboarding checklist</span>
          </div>

          <div className="flex flex-col gap-1.5 rounded-lg border border-white/[0.06] bg-white/[0.02] p-3 text-[11px]">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] text-foreground/85 transition-colors duration-300 group-hover:text-primary">
                Ops_Handbook.md
              </span>
              <span className="font-mono text-[9px] text-muted-foreground transition-colors duration-300 group-hover:text-[#4cc38a]">
                Matched
              </span>
            </div>
            <p className="text-[11px] leading-snug text-muted-foreground">
              3 spaces synced · Zero repeated questions
            </p>
          </div>
        </div>
      </Link>
    </div>
  );
}
