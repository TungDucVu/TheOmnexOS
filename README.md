# TheOmnexOS — Company Brain & Proactive AI Operating System

> A proactive AI operating system for individuals, teams, and B2B organizations — unifying fragmented communications, private knowledge, and operational workflows into one calm, isolated intelligence layer.

**Last updated:** November 30, 2026 — 19:18 (UTC+5:30)

---

## 1. Current Implementation Status (MVP v1)

The main web application lives in [`TheOmnexOS/`](./TheOmnexOS) (Next.js 16.4.6 App Router + TypeScript + Tailwind CSS v4 + shadcn/ui + Supabase RLS + Drizzle ORM + Vercel AI SDK + Vitest).

### Shipped & Verified
- **Public Marketing & Legal**: Homepage `/`, `/contact`, `/investors`, `/pricing`, `/about`, `/docs`, `/terms`, `/privacy` (Terms of Service & Privacy Policy covering Google OAuth Limited Use, private workspaces, Microsoft Clarity, and MVP AI disclosure), `sitemap.ts` (19 routes), `robots.ts`, and Microsoft Clarity.
- **Authentication & 60s Onboarding**: Email + Password and Google OAuth (`/login`, `/signup` with live cross-tab email verification), plus `/onboarding` supporting workspace creation, tone-of-voice selection, local file upload (`.md`, `.txt`, `.csv`, `.json`), and 3 selectable starter guidelines saved strictly to Brain Vault.
- **Core Workspace (`/[slug]/[section]`)**: Multi-Workspace Isolation, Incoming Threads + Manual Capture (with exact `whitespace-pre-wrap` formatting and 1-click **Save to Vault**), isolated Brain Vault (excludes raw email threads, supports document deletion), To-do & Month Calendar, and workspace-grounded AI reply drafting with per-workspace saved **Sender Templates**.
- **Ghost Task Scanner v1 (P0–P3 Production-Hardened)**:
  - **Security & Evidence Integrity**: Wraps untrusted input in `<untrusted_source_content>` XML delimiters against prompt injection, filters injection artifacts, verifies `sourceSnippet` verbatim on the server (downgrading unverified items to `confidence: "needs_review"`), and enforces PostgreSQL-backed distributed rate limiting with **fail-closed** production behavior (`public.api_rate_limits` + `check_api_rate_limit`).
  - **Extraction Intelligence**: Explicit `itemType` classification (`task | follow_up | event | commitment`), structured conditional logic (`isConditional`, `conditionTrigger`), relative & event-based deadline intelligence (`rawDeadlineText`, `normalizedDueIso`, `deadlineCertainty`), and multi-factor `confidenceBreakdown`.
  - **Persistent Reconciliation & Smart Deduplication**: Keeps `public.ghost_task_candidates` strictly separate from accepted `public.tasks`, preserves immutable `original_title`/`original_snippet` after edits, never merges distinct deliverables or distinct recipients (`Review` vs `Send`, `Alice` vs `Bob`), never resurrects dismissed candidates on re-scan, and performs **atomic, idempotent Accept / Unaccept** via PostgreSQL RPCs (`accept_ghost_candidate`, `unaccept_ghost_candidate`).
- **Database & Migrations (Applied Live on Supabase)**:
  - `0000_init_rls.sql`: `workspaces`, `knowledge_items`, `tasks` + RLS.
  - `0001_ghost_task_candidates_rls.sql`: `ghost_task_candidates` + RLS.
  - `0002_ghost_tasks_hardening_rls.sql`: partial unique indexes, atomic `SECURITY INVOKER` Accept/Unaccept RPCs, and PostgreSQL distributed rate limiting.
- **Testing & Evaluation**:
  - **Deterministic Tests (`npm test`)**: **7/7 test files, 29/29 tests passing** (multi-workspace isolation, mocked-Gemini API route tests, fail-closed rate limiter, schema validation, deduplication & reconciliation regression).
  - **Live Gemini Evaluation (50/50 fixed labeled emails, Free Tier `gemini-flash-lite-latest`)**: **100.0% precision**, **100.0% recall**, **97.9% owner accuracy**, **100.0% deadline / conditional / verbatim snippet validity**, **7/7 negative FYI clean**, **7/7 prompt injection blocked** (persisted in `TheOmnexOS/scripts/eval-results.json`).

### Quick Start (`TheOmnexOS/`)
```bash
cd TheOmnexOS
npm run dev                                              # Start local dev server (localhost:3000)
npm test                                                 # Run 29 deterministic unit & regression tests
npx tsc --noEmit && npm run lint && npm run build        # Typecheck, lint, and production build
npx tsx scripts/eval-ghost-tasks.ts --delay-ms=5500      # Run / resume 50-email live Gemini eval
```

---

## 2. Tech Stack & Architecture Principles

The team built the application from scratch using a **TypeScript-first** stack (legacy code in `/TheOmnexOS_old/` is gitignored and kept strictly for historical reference):

| Layer | Technology | Role in TheOmnexOS |
| :--- | :--- | :--- |
| **Framework (FE + BE)** | **Next.js 16 (App Router) + TypeScript** | Unifies the SEO-optimized Marketing Website and Core Web App (`/onboarding`, `/[slug]/[section]`) in a single repository. |
| **UI & Styling** | **Tailwind CSS v4 + shadcn/ui** | Dark Mode + Violet/Purple design system with reusable primitives (Sidebar, Workspace Switcher, Command Palette). |
| **Database + Vector + Auth** | **Supabase (PostgreSQL + `pgvector` + RLS + Auth)** | Email/Google OAuth, **Row Level Security (RLS)** for Multi-Workspace Isolation, atomic RPCs, PostgreSQL rate limiting, and `pgvector` for Phase 2 RAG. |
| **ORM & Migrations** | **Drizzle ORM + SQL Migrations** | Type-safe schema (`workspaces`, `knowledge_items`, `tasks`, `ghost_task_candidates`, `api_rate_limits`) and idempotent SQL migrations. |
| **AI Layer** | **Vercel AI SDK + Google Gemini (`@ai-sdk/google`)** | Streaming UI and **Structured Output (Zod)** for Ghost Task Detector & Reply Drafting (model configurable via `GEMINI_MODEL`). |
| **Testing & Evals** | **Vitest + Resumable 50-Email Eval Harness** | Workspace isolation tests, mocked-Gemini route tests, reconciliation regression, and resumable live evaluation. |

### Non-Negotiable Security Rules
1. **Database-Layer Multi-Workspace Isolation (Never Prompt-Only)**: All data queries, `SECURITY INVOKER` RPCs, and vector searches are locked to `workspace_id` via **PostgreSQL RLS** and server-verified JWT identity.
2. **Protect the `service_role` Key**: Never use the `service_role` key for normal user-facing requests (as it bypasses RLS); always forward the authenticated user session so RLS policies apply.

---

## 3. Self-Hosted & Enterprise Infrastructure Roadmap (3 Tiers)

Because **Next.js + Drizzle + PostgreSQL/`pgvector` + Vercel AI SDK** are open and portable, the platform can scale cleanly across 3 infrastructure tiers with minimal vendor lock-in:

### Tier 1: Lean Self-Hosted Infrastructure (VPS + Docker + Open-Source PaaS)
*Ideal for early production traffic, predictable cloud costs, or regional data residency (e.g. Singapore/Vietnam).*
* **Deployment**: Provision a VPS (Hetzner, DigitalOcean, or regional cloud) with **Coolify** or **Dokploy** for `git push` deployments.
* **Docker Stack**:
  * **App**: Next.js built with `output: 'standalone'`.
  * **Database & Vector**: Self-hosted Supabase (Docker) or standard PostgreSQL + `pgvector` (switch via `DATABASE_URL`).
  * **Storage & Queue**: **MinIO** (S3-compatible) + **Redis / BullMQ** for OmniFlow background jobs.
  * **AI Gateway**: **LiteLLM Proxy** for per-workspace quota enforcement, fallback routing, and self-hosted models (**vLLM / Ollama**).

### Tier 2: B2B Enterprise Private Cloud (AWS / GCP + Terraform)
*Ideal for Team/Enterprise plans requiring high SLAs, **Core Shield / SOC 2** alignment, and isolated networking.*
* **Compute**: **AWS ECS Fargate** or **Google Cloud Run** for managed autoscaling.
* **Database**: **AWS RDS** or **Cloud SQL (PostgreSQL + `pgvector`)** with automated backups, encryption at rest, and regional data residency.
* **Security & Networking**: Cloudflare WAF at the edge, DB and AI workers inside a **Private VPC**, KMS-managed encryption keys.
* **IaC**: **Terraform** for reproducible Staging and Production environments.

### Tier 3: Enterprise BYOC / On-Premise
*For large enterprise agreements requiring data to stay strictly inside customer-owned infrastructure:*
* Package the full stack (Next.js + Worker + PostgreSQL/`pgvector` + LiteLLM/vLLM) as a **Helm Chart (Kubernetes)** or **Docker bundle** deployed directly inside the customer's VPC.

> **Anti-Vendor-Lock-In Principle**: Keep all database access in **Drizzle ORM + standard SQL** and AI calls behind **Vercel AI SDK** so the entire stack can be containerized and migrated at any time.
