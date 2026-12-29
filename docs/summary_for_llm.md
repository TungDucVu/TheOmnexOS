# TheOmnexOS — Complete Project Context & Roadmap (LLM Handoff)

> **Last updated:** 2026-12-29  
> **Repository:** `https://github.com/TungDucVu/TheOmnexOS.git` (branch `main`, latest pushed commit `7fa3b57`)  
> **Active App Directory:** `TheOmnexOS/` (Next.js App Router codebase)  
> **Production Domains:**  
> - Marketing / SEO: `https://theomnexlabs.com`  
> - Web Application: `https://os.theomnexlabs.com` (`/<workspace-slug>/(workspace|incoming_threads|brain_vault|to_do)`)

---

## 1. Product Positioning & Core Vision

**TheOmnexOS** is an **Isolated Multi-Workspace Active 2nd Brain** (*"One proactive brain. Zero missed work."*).

- **Not** a passive note graveyard like Obsidian, **not** a read-only research sandbox like NotebookLM, and **not** a single-inbox email speed wrapper like Superhuman/Fyxer.
- **Core Loop:**  
  `Remember (Isolated Brain Vault) → Reason & Govern (Human-Approved SOP Rules + Conflict Detection) → Catch Work (Ghost Task Detector + Verbatim Proof) → Act (To-do Calendar + Policy-Grounded Voice-Matched Drafts)`.

### Non-Negotiable Product & Security Guardrails
1. **Human-in-the-loop by default:** Newly extracted `vault_rules` ALWAYS start with `is_active = false` and `review_status = 'pending_review'`. Ghost Tasks require explicit `Accept / Dismiss`. Email drafts NEVER auto-send.
2. **Verbatim source attribution:** Every Ghost Task and Brain Vault rule carries a verbatim quote verified server-side (`verifyVerbatimEvidence`) with bidirectional UI highlight.
3. **Database-layer tenant isolation:** Every user table enforces `workspace_id` isolation via **PostgreSQL Row Level Security (RLS)** using `(select auth.uid())` and `TO authenticated`. Never use Supabase `service_role` in user-facing requests.
4. **Prompt-injection defense:** All incoming threads and Brain Vault documents are wrapped in `<untrusted_source_content>` delimiters during extraction and filtered via `isPromptInjectionArtifact()`. Only human-approved active rules enter trusted AI context.
5. **Budget constraint (current MVP):** Must run cleanly on **Google Gemini API Free Tier** (`gemini-flash-lite-latest`, 15 RPM) with fail-closed rate limiting and clean HTTP `429` + `Retry-After` handling.

---

## 2. Tech Stack & Deployment Architecture

| Layer | Technology |
| :--- | :--- |
| **Framework** | Next.js `16.4.6` (App Router, Turbopack), React `19.3`, TypeScript |
| **Styling & UI** | Tailwind CSS v4, shadcn/ui (`@base-ui/react`), Lucide icons, Sonner toasts |
| **Database & Auth** | Supabase (Email/Password + Google OAuth, PostgreSQL + RLS), Drizzle ORM (`src/db/schema.ts`) |
| **AI Layer** | Vercel AI SDK v7 (`ai`, `@ai-sdk/google`), Zod v4 structured output |
| **Testing** | Vitest `5.1.1` (10 suites, **43/43 passing**) |
| **Hosting & DNS** | Single Vercel project + Cloudflare DNS (`theomnexlabs.com` & `os.theomnexlabs.com`) |

### Multi-Domain Host Routing (`src/lib/domains.ts` + `src/lib/supabase/middleware.ts`)
- **Single Next.js app** serves both domains:
  - `theomnexlabs.com`: Public marketing, docs, investors, pricing, `/privacy`, `/terms`. Any app route visited here redirects `308` → `https://os.theomnexlabs.com<path>`.
  - `os.theomnexlabs.com`: Authenticated app (`/login`, `/signup`, `/onboarding`, `/workspace`, `/<slug>/<section>`, `/auth/callback`). Root `/` redirects to `/workspace` (signed in) or `/login` (signed out). Marketing paths redirect `308` → `https://theomnexlabs.com<path>`. All responses carry `X-Robots-Tag: noindex, nofollow`.
- **Shared Auth Cookies:** Production Supabase clients (`server.ts`, `client.ts`, `middleware.ts`) set `domain: ".theomnexlabs.com"`, `sameSite: "lax"`, `secure: true` (automatically omitted on `localhost`).
- **Analytics Privacy (`src/components/analytics/microsoft-clarity.tsx`):** Microsoft Clarity (`zllvwjsny0`) loads **strictly on public marketing paths on `theomnexlabs.com`**, calls `window.clarity("consent", false)` on private route transitions, and `OmnexAppShell` sets `data-clarity-mask="true"` on real workspaces.

---

## 3. Database Schema (Live on Supabase)

All **4 migrations** are applied live on Supabase (`TheOmnexOS/src/db/migrations/`):
1. `0000_init_rls.sql`: `public.workspaces`, `public.knowledge_items`, `public.tasks` + RLS (`SELECT/INSERT/UPDATE/DELETE`).
2. `0001_ghost_task_candidates_rls.sql`: `public.ghost_task_candidates` (immutable `original_title`, `original_snippet`, `review_status`, `accepted_task_id`, `user_edited`, `fingerprint`) + RLS.
3. `0002_ghost_tasks_hardening_rls.sql`: Unique indexes, `public.api_rate_limits`, and 3 `SECURITY INVOKER` RPCs (`accept_ghost_candidate`, `unaccept_ghost_candidate`, `check_api_rate_limit`).
4. `0003_vault_rules_rls.sql`: `public.vault_rules` (`default is_active = false`, `review_status = 'pending_review'`, 7 `rule_type`s, `applies_to text[]`, `original_title`/`original_snippet`, `default_owner`/`default_owner_id`, `is_stale`, `user_edited`, `source_content_hash`, `fingerprint`, unique index `uq_vault_rules_ws_doc_fp`, `ON DELETE CASCADE` on `workspace_id` & `source_doc_id`, 4 RLS policies).

---

## 4. Everything Completed So Far

### A. Multi-Workspace App Shell & Reliability (`src/components/workspace/`)
- **3-Pane Workspace Layout** (`omnex-app-shell.tsx`) with resizable rails, invisible scrollbars (`no-scrollbar`), `Cmd+K` Command Dialog, and **Workspace Settings** (including 2-step **Danger Zone** workspace deletion with exact-name confirmation and automatic redirect to remaining workspace or `/`).
- **Timezone-Aware Date Resolution** (`src/lib/date-resolver.ts`): Resolves relative deadlines (`tomorrow`, `next Monday`, `by Friday`) accurately in the user's local timezone; live current-month & real-today highlight in `todo-month-calendar.tsx` and `deadline-wheel-picker.tsx`.
- **To-do Management:** Sorted nearest → farthest deadline (undated at bottom); full DB persistence on completion toggle and deletion across both `tasks` and `ghost_task_candidates` (`DELETE /api/tasks` + `DELETE /api/ghost-tasks`).
- **Full Persistence for Edits:** `PATCH /api/knowledge` persists **Edit & re-analyze** for both saved Incoming Threads and Brain Vault documents.

### B. Ghost Task Detector v1 & Hardening
- `POST /api/ai/extract-tasks`: Sentence-by-sentence audit, compound-sentence decomposition, conditional logic (`isConditional`, `conditionTrigger`), multi-factor confidence, verbatim evidence verification, prompt-injection stripping, Postgres fail-closed rate limiting, and structured JSON logging.
- Verified against a fixed **50-email labeled eval dataset** (`scripts/eval-dataset-50.ts`, `scripts/eval-results.json`).
- Atomic idempotent accept/unaccept RPC routes (`/api/ghost-tasks/accept`, `/api/ghost-tasks/unaccept`).

### C. Brain Vault Intelligence Layer (Phases 1–3 Complete)
- **Phase 1 — Rule Engine & 3-Pane Brain Vault UI:**
  - 7 rule types: `owner_routing`, `sop_trigger`, `sla_deadline`, `escalation_rule`, `response_policy`, `response_style`, `communication_guardrail`.
  - `src/lib/vault-rules.ts`: Cross-doc conflict detection (`detectVaultRuleConflicts` — numeric thresholds like 14 vs 30 days, conflicting owners, opposing polarity), non-destructive reconciliation (`reconcileVaultRules` — preserves edited/approved/dismissed rules & flags `isStale` on content hash change), and relevance ranking (`rankRelevantVaultRules` — strictly excludes inactive/unapproved rules).
  - APIs: `POST /api/ai/analyze-vault` + `GET/POST/PATCH/DELETE /api/vault-rules`.
  - 3-Pane UI: Collapsible Left Rail Brain Vault doc list (`Filter docs...`, `All | Active | Review`, rule badges, `+ Add`), Center Document Viewer (`Edit & re-analyze`, `Delete`, bidirectional verbatim highlights), Right Pane (`vault-rules-panel.tsx`: `Analyze SOPs`, `Active / Pending approval` toggle, Conflict & Stale badges, inline Edit, Dismiss/Restore, Delete).
- **Phase 2 — Ghost Task Detector → To-do Integration:**
  - `/api/ai/extract-tasks` queries ONLY approved+active `ghost_tasks` rules via RLS, enforces `STRICT ANTI-OVERTRIGGERING`, verifies `triggeredByRuleId` server-side, applies `defaultOwner`, and surfaces **`SOP · <Rule>`** badges on `GhostTaskCard` plus **`Triggered by Brain Vault SOP`** + `Inspect rule in Brain Vault` link in the To-do right pane.
- **Phase 3 — Email Draft Integration:**
  - `/api/ai/draft` queries ONLY approved+active `email_drafts` rules, enforces `communication_guardrail` / `response_policy` / `response_style`, and returns `X-Omnex-Applied-Rules` header on the stream.
  - `draft-composer.tsx`: Displays clickable **`Active rules (N)`** pills + per-workspace Saved Sender Templates.

### D. Marketing, Legal, SEO, Competitor Studies & Brand Media
- Published `/privacy` (`docs/privacy_policy_omnexos.md`), `/terms` (`docs/Terms_of_Service_TheOmnexOS_Revised.md`), `/investors`, `/about`, `/pricing`, `/contact`.
- Google Search-compliant static favicons in `TheOmnexOS/public/` (`favicon.ico`, `icon-48.png`, `icon-96.png`, `icon-192.png`, `apple-touch-icon.png`).
- Competitor Studies (`docs/competitor-studies/`): Deep 30-question studies on **Obsidian** & **Google NotebookLM** + comparative study of **Fyxer AI, Lindy AI, Shortwave, Superhuman, Front, Missive, Dust.tt**.
- 2D Brand Motion MP4s (`TheOmnexOS/public/brand/`): `omnex-loading-big-logo.mp4` (1920×1080 60fps loop), `omnex-merry-christmas-reels-A-20s.mp4` & `omnex-merry-christmas-reels-B-30s.mp4` (1080×1920 60fps Reels with synced stereo audio, 10/10 QA approved).

---

## 5. Future Plans & Roadmap

Reference docs: `docs/theomnex_plan2.md`, `docs/todo.md`.

### Immediate Next (Planned & Ready to Build)
1. **Close 100% of Mốc 1 (NOW) — Frictionless Brain Vault Ingestion (≤ 10s to Rules):**
   - Add `POST /api/knowledge/ingest` supporting **`.pdf` (`unpdf`), `.docx` (`mammoth`), `.md` (Obsidian), `.txt`, and public URL / Google Docs** with strict SSRF protection.
   - Upgrade `AddVaultDocDialog` with 3 tabs (`Upload file | Import URL | Paste text`) + default-on `Auto-analyze SOPs after saving`.
   - Add Golden Dataset conflict-detection unit tests (`tests/unit/vault-ingestion.test.ts`).
2. **Workspace Onboarding Tutorial (Interactive 4-Step Spotlight Tour):**
   - Build `WorkspaceOnboardingTour` (`data-tour-target` floating coachmark, triggered once via `?tour=1` after `/onboarding`, replayable from Settings, disabled on embedded demo).
   - Walks new users through: `1. Brain Vault (+ 1-click sample Refund SOP) → 2. Human-Approved Rules → 3. Incoming Threads & Ghost Tasks → 4. To-do & Voice-Matched Drafts`.

### Standout / Differentiator Wedge Features (`docs/todo.md` Section 0)
- **#1 Live Policy & Commitment Firewall *(Primary Wedge)***: Real-time "Grammarly for policies & promises" inside `DraftComposer` — flags sentences violating approved Brain Vault rules with 1-click compliant rewrite, and detects outbound commitments user just typed to offer 1-click To-do capture.
- **#2 Two-Way Promise Ledger**: Splits commitments into *"I Owe Them"* (with SLA countdown) vs. *"Waiting On Them"* (silence counter + 1-click Nudge Draft).
- **#3 Cross-Doc Conflict & Contradiction Radar**: Scans new contracts/docs/threads against the entire workspace Brain Vault with resolution actions.
- **#4 Visual Privacy Shield**: Visible in-UI PII/secret redaction tokens (`[CLIENT_1]`, `[AMOUNT_1]`) before AI processing + 1-click Local Ollama switch.

### Mốc 2 (NEXT — Live Capture & Daily Habit)
- **Proactive Intelligence v1:** Proactive Briefing Strip (24h deadlines, pending Ghost Tasks, conflicts, stale unanswered threads), Zero-click Pre-draft, Follow-up Nudge Detector, and Superhuman-style **Draft Placeholder Warnings** (never fabricate missing dates/IDs).
- **Live Capture:** Gmail / Outlook OAuth (`readonly` + `create draft` only, never auto-send) + Google/Outlook Calendar sync + Morning Briefing Digest.
- **Cross-Thread Memory & `Cmd+K` Ask Vault:** Link history per client/project across threads; NotebookLM-style workspace-wide Q&A with clickable verbatim citations.
- **Feedback Flywheel & Workflow/Doc Linking:** Learn workspace tone/priority from `Approve / Edit / Dismiss` signals; generate task outputs from combined uploaded docs + active workflow.

### Mốc 3 (LATER — Scale, Sovereign Privacy & Enterprise)
- **Privacy-First RAG & Sovereign AI:** Supabase `pgvector` + RLS embeddings, PII Redaction/Re-hydration, Document-level AI Scope flags (`Allow Cloud AI` / `Local AI only` / `Reference only`), BYO Ollama/Open-Weight endpoint, Paid Zero-Data-Retention (ZDR) cloud upgrade, and Private Open-Weight Cloud (self-hosted Qwen/Llama/Mistral on dedicated VPC).
- **Enterprise Readiness:** Bi-directional Slack/Notion/CRM/Drive sync, Conflict Resolution approval workflow, and task-based LLM cost routing (lightweight models for extraction/tagging, frontier models for cross-thread reasoning).

---

## 6. Operational Notes for Future Agents
- **Gitignored folders (do not modify/commit):** `/TheOmnexOS_old/` (legacy reference), `/openmotion/` (local OpenMotion skill workspace), `.env.local`.
- **Workspace rules:** Always follow `.agents/rules/skill-routing.md` for skill loading and architecture constraints.
- **Shell environment:** Windows PowerShell 5.1 — use `; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE } ;` instead of `&&`.
- **React 19 ESLint (`react-hooks/set-state-in-effect`):** Never call `setState` synchronously inside `useEffect`; wrap in `queueMicrotask` with a `cancelled` flag.
- **Verification command:**
  `cd "d:\Future Career\theomnex\TheOmnexOS" ; npm test ; npx tsc --noEmit ; npm run lint ; npm run build`
