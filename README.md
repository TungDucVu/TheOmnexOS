# TheOmnexOS — Workspace Intelligence Layer & Proactive AI Operating System

> A proactive AI operating system for individuals, teams, and B2B organizations — turning fragmented emails, notes, and SOP documents into verified workspace rules, evidence-backed Ghost Tasks, and policy-grounded drafts inside one calm, isolated intelligence layer.

**Last updated:** December 29, 2026 — 22:20 (UTC+7)

---

## 1. Current Implementation Status (MVP v1 · Mốc 1 Complete)

The main web application lives in [`TheOmnexOS/`](./TheOmnexOS) (Next.js 16.4.6 App Router + TypeScript + Tailwind CSS v4 + shadcn/ui + Supabase RLS + Drizzle ORM + Vercel AI SDK + Vitest).

### Shipped & Verified
- **Host-Based Architecture & Public Marketing**:
  - Clean split between public marketing (`theomnexlabs.com`: `/`, `/contact`, `/investors`, `/pricing`, `/about`, `/docs`, `/terms`, `/privacy`, `sitemap.ts`, `robots.ts`, Google-compliant static favicons) and the authenticated app host (`os.theomnexlabs.com`, `X-Robots-Tag: noindex, nofollow`, shared `.theomnexlabs.com` Supabase auth cookie via `src/lib/domains.ts`).
  - Microsoft Clarity isolated strictly to public marketing routes, with `data-clarity-mask="true"` enforced on real workspaces.
- **Authentication, 60s Onboarding & 5-Step Spotlight Tour**:
  - Email + Password and Google OAuth (`/login`, `/signup` with live cross-tab email verification), plus `/onboarding` supporting workspace creation, tone-of-voice selection, local file upload, and starter guidelines saved strictly to Brain Vault.
  - **5-Step Workspace Spotlight Tour** (`WorkspaceOnboardingTour`, triggered via `?tour=1` after onboarding and replayable anytime via **Settings → Replay workspace tour**, zero sample data injected, disabled in embedded landing demo):
    1. *Add documents to Brain Vault* (`brain_vault`)
    2. *Analyze SOPs & approve rules* (`brain_vault`)
    3. *Scan Ghost Tasks* (`incoming_threads`)
    4. *Promote to To-do* (`to_do`)
    5. *Generate grounded drafts* (`incoming_threads`)
- **Core Workspace (`/[slug]/[section]`)**:
  - Multi-Workspace Isolation (2-step verified workspace deletion in Settings), **0ms instant in-workspace tab switching** (`Incoming threads` ↔ `To-do` ↔ `Brain Vault`) with GPU-accelerated `.animate-tab-enter` transitions and native browser Back/Forward history sync.
  - Incoming Threads + Manual Capture (with `Edit & re-analyze` persistence and 1-click **Save to Vault**), To-do List & Month Calendar (accurate relative date resolution via `date-resolver.ts`, today highlight), and **Draft Composer** with per-workspace saved **Sender Templates**.
- **Brain Vault Intelligence Layer (Phases 1–3) & Hardened Ingestion**:
  - **Multi-Format Ingestion (`/api/knowledge/ingest`, Node.js runtime)**: 3-tab `AddVaultDocDialog` (**Upload file**: `.pdf`, `.docx`, `.md`, `.txt` up to 5 MB; **Import URL**: public web pages & public Google Docs `/export?format=txt`; **Paste text**) with `Auto-analyze SOPs after saving` enabled by default.
  - **Security & Resilience Guards (`src/lib/vault-ingestion.ts`)**: Strict magic-bytes + MIME + extension matching (`415`), PDF 40-page / 5s timeout limit (`unpdf`), DOCX ZIP-bomb guard (`<= 200` entries, `<= 25 MB` uncompressed, `<= 100:1` ratio via `mammoth`), SSRF & DNS/IPv4/IPv6 private-range blocking with manual redirect hop cap (`<= 4` hops), Google Docs HTML auth-wall detection, section-aware 20,000-char truncation, `content_hash` deduplication (`200` dedup vs `201`), Postgres fail-closed `ingest_vault` rate limit (15 req / 60s), and decoupled Save vs. Auto-Analyze so `429`/`503` on Gemini never loses saved documents.
  - **Human-in-the-Loop SOP Rule Engine (`public.vault_rules` + `/api/ai/analyze-vault` + `/api/vault-rules`)**: Extracts structured rules (`owner_routing`, `sop_trigger`, `sla_deadline`, `escalation_rule`, `response_policy`, `response_style`, `communication_guardrail`) with verbatim evidence verification, **default `is_active = false` (`pending_review`)**, deterministic conflict detection across documents, stale-rule tracking on edits, and live injection of **only approved + active** rules into both Ghost Task Detection (provenance badges + owner routing) and Email Drafts (`X-Omnex-Applied-Rules` header + applied-rule pills).
- **Ghost Task Scanner v1 (P0–P3 Production-Hardened)**:
  - `<untrusted_source_content>` XML prompt-injection defense, verbatim server-side `sourceSnippet` verification, `itemType` classification, conditional triggers, relative deadline resolution, persistent `ghost_task_candidates` vs. `tasks` separation, recipient-aware deduplication, and atomic `SECURITY INVOKER` Accept/Unaccept RPCs (`accept_ghost_candidate`, `unaccept_ghost_candidate`).
- **Unauthenticated Developer Sandbox (`/dev`)**:
  - Test `/dev/onboarding`, `/dev/dev-personal/{brain_vault,incoming_threads,to_do}`, and real file/URL ingestion guards via dev-only `/api/dev/ingest-preview` (hard-disabled with HTTP `404` in production).
- **Database & Migrations (Applied Live on Supabase)**:
  - `0000_init_rls.sql`: `workspaces`, `knowledge_items`, `tasks` + RLS.
  - `0001_ghost_task_candidates_rls.sql`: `ghost_task_candidates` + RLS.
  - `0002_ghost_tasks_hardening_rls.sql`: partial unique indexes, atomic `SECURITY INVOKER` Accept/Unaccept RPCs, and PostgreSQL distributed rate limiting (`api_rate_limits` + `check_api_rate_limit`).
  - `0003_vault_rules_rls.sql`: `vault_rules` table, indexes, and workspace-scoped RLS policies.
- **Testing & Evaluation**:
  - **Deterministic Tests (`npm test`)**: **13/13 test files, 63/63 tests passing** (SSRF/redirect/PDF/DOCX/Google Docs ingestion guards, `/api/knowledge/ingest` route tests, 5-pair Golden SOP Conflict dataset, Brain Vault Phases 1–3 integration, multi-workspace isolation, mocked-Gemini API route tests, fail-closed rate limiter, date resolver, schema & reconciliation regression).
  - **Live Gemini Evaluation (50/50 fixed labeled emails, Free Tier `gemini-flash-lite-latest`)**: **100.0% precision**, **100.0% recall**, **97.9% owner accuracy**, **100.0% deadline / conditional / verbatim snippet validity**, **7/7 negative FYI clean**, **7/7 prompt injection blocked** (persisted in `TheOmnexOS/scripts/eval-results.json`).

### Quick Start (`TheOmnexOS/`)
```bash
cd TheOmnexOS
npm run dev                                              # Start local dev server (localhost:3000)
npm test                                                 # Run 63 deterministic unit & regression tests
npx tsc --noEmit && npm run lint && npm run build        # Typecheck, lint, and production build
npx tsx scripts/eval-ghost-tasks.ts --delay-ms=5500      # Run / resume 50-email live Gemini eval
```

---

## 2. Tech Stack & Architecture Principles

The team built the application from scratch using a **TypeScript-first** stack (legacy code in `/TheOmnexOS_old/` is gitignored and kept strictly for historical reference):

| Layer | Technology | Role in TheOmnexOS |
| :--- | :--- | :--- |
| **Framework (FE + BE)** | **Next.js 16 (App Router) + TypeScript** | Unifies the SEO-optimized Marketing Website (`theomnexlabs.com`) and Core Web App (`os.theomnexlabs.com`) in a single repository. |
| **UI & Styling** | **Tailwind CSS v4 + shadcn/ui** | Dark Mode + Violet/Purple design system with reusable primitives (3-pane workspace, Spotlight Tour, Command Palette, Settings). |
| **Database + Vector + Auth** | **Supabase (PostgreSQL + `pgvector` + RLS + Auth)** | Email/Google OAuth, **Row Level Security (RLS)** for Multi-Workspace Isolation, atomic RPCs, PostgreSQL rate limiting, and `pgvector` for semantic RAG. |
| **ORM & Migrations** | **Drizzle ORM + SQL Migrations** | Type-safe schema (`workspaces`, `knowledge_items`, `tasks`, `ghost_task_candidates`, `vault_rules`, `api_rate_limits`) and idempotent SQL migrations. |
| **Document Parsing** | **`unpdf` + `mammoth`** | Serverless-safe `.pdf` and `.docx` text extraction with decompression-bomb and timeout guards on Node.js runtime. |
| **AI Layer** | **Vercel AI SDK + Google Gemini (`@ai-sdk/google`)** | Streaming UI and **Structured Output (Zod)** for SOP Rule Extraction, Ghost Task Detector, and Reply Drafting (`GEMINI_MODEL`). |
| **Testing & Evals** | **Vitest + Resumable 50-Email Eval Harness** | Workspace isolation, SSRF/parser/route tests, Golden SOP conflict tests, mocked-Gemini routes, and resumable live evaluation. |

### Non-Negotiable Security Rules
1. **Database-Layer Multi-Workspace Isolation (Never Prompt-Only)**: All data queries, `SECURITY INVOKER` RPCs, and vector searches are locked to `workspace_id` via **PostgreSQL RLS** and server-verified JWT identity.
2. **Protect the `service_role` Key**: Never use the `service_role` key for normal user-facing requests (as it bypasses RLS); always forward the authenticated user session so RLS policies apply.
3. **Human-in-the-Loop Rule Governance**: AI-extracted Brain Vault rules always start as `is_active = false` (`pending_review`); only explicitly approved and activated rules may influence Ghost Task Detection or Email Drafting.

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
