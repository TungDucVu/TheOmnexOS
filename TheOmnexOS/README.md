# TheOmnexOS — Web Application Codebase

Next.js 16 (App Router) + TypeScript + Tailwind CSS v4 + shadcn/ui + Supabase (Auth & PostgreSQL RLS) + Drizzle ORM + Vercel AI SDK (`@ai-sdk/google`).

**Last updated:** December 29, 2026 — 22:20 (UTC+7)

---

## 1. Directory Structure

```text
TheOmnexOS/
├── src/
│   ├── app/
│   │   ├── (auth)/                   # /login, /signup (Email+Password & Google OAuth)
│   │   ├── (marketing)/[slug]/       # Dynamic marketing pages
│   │   ├── [slug]/[section]/         # Authenticated multi-workspace app (incoming_threads, brain_vault, to_do)
│   │   ├── dev/                      # Unauthenticated developer sandbox (/dev/onboarding, /dev/[workspaceSlug]/[section])
│   │   ├── api/
│   │   │   ├── ai/
│   │   │   │   ├── analyze-vault/    # Brain Vault SOP Rule Extractor (verbatim check, default is_active=false, Zod schema)
│   │   │   │   ├── extract-tasks/    # Ghost Task Detector (prompt-injection guard, active Vault rule injection, Zod schema)
│   │   │   │   └── draft/            # Workspace-grounded streaming AI reply drafter (X-Omnex-Applied-Rules header)
│   │   │   ├── dev/
│   │   │   │   └── ingest-preview/   # Dev-only ingestion parser preview (strictly HTTP 404 in production)
│   │   │   ├── ghost-tasks/          # CRUD + /accept & /unaccept atomic idempotent Postgres RPC routes
│   │   │   ├── knowledge/            # Brain Vault documents CRUD (GET/POST/PATCH/DELETE, RLS-enforced)
│   │   │   │   └── ingest/           # Hardened Node.js ingestion route (.pdf, .docx, .md, .txt, URL, Google Docs)
│   │   │   ├── tasks/                # Accepted To-do tasks CRUD (RLS-enforced)
│   │   │   ├── vault-rules/          # Persisted Brain Vault rules CRUD & approval status (RLS-enforced)
│   │   │   ├── workspaces/           # Workspace CRUD + 2-step deletion (RLS-enforced)
│   │   │   └── health/               # Service & integration health check
│   │   ├── about/, contact/, docs/, investors/, onboarding/, pricing/, privacy/, terms/, workspace/
│   │   ├── sitemap.ts & robots.ts    # SEO indexing configuration
│   │   └── layout.tsx                # Root layout, fonts, theme, static favicons & marketing-only Microsoft Clarity
│   ├── components/
│   │   ├── auth/                     # AuthForm (with live cross-tab email verification)
│   │   ├── marketing/                # SiteHeader, SiteFooter, Hero Interactive App, FAQ, Testimonials
│   │   ├── onboarding/               # 60s onboarding flow (redirects to /<slug>/incoming_threads?tour=1)
│   │   ├── workspace/                # OmnexAppShell (0ms tab switching), VaultRulesPanel, WorkspaceOnboardingTour (5-step),
│   │   │                             # AddVaultDocDialog (3-tab ingest), GhostTaskCard, DraftComposer, TodoMonthCalendar, Settings
│   │   └── ui/                       # shadcn/ui primitives
│   ├── db/
│   │   ├── schema.ts                 # Drizzle ORM schema & relations
│   │   └── migrations/
│   │       ├── 0000_init_rls.sql                     # workspaces, knowledge_items, tasks + RLS
│   │       ├── 0001_ghost_task_candidates_rls.sql    # ghost_task_candidates + RLS
│   │       ├── 0002_ghost_tasks_hardening_rls.sql    # Unique indexes, atomic RPCs, Postgres rate limits
│   │       └── 0003_vault_rules_rls.sql              # vault_rules table, indexes & RLS
│   └── lib/
│       ├── ai/
│       │   ├── provider.ts           # Google Gemini provider via @ai-sdk/google
│       │   ├── schemas.ts            # Zod request/response schemas
│       │   ├── extraction-guard.ts   # XML untrusted delimiter, verbatim snippet verifier, injection filter
│       │   └── rate-limit.ts         # Postgres-backed distributed rate limiter (fail-closed in production)
│       ├── supabase/                 # SSR server/browser clients, shared domain cookies & host-routing middleware
│       ├── domains.ts                # Marketing (theomnexlabs.com) vs. App (os.theomnexlabs.com) host helpers
│       ├── date-resolver.ts          # Deterministic relative & natural deadline resolution
│       ├── vault-ingestion.ts        # SSRF/DNS/redirect guards, magic bytes, PDF/DOCX bomb guards, Google Docs export
│       ├── vault-rules.ts            # Rule reconciliation, conflict detection, relevance ranking, content hashing
│       ├── workspace-trust.ts        # Candidate reconciliation, recipient-aware dedup, deterministic fallback
│       └── env.ts                    # Environment feature flags & model selection
├── scripts/
│   ├── eval-dataset-50.ts            # Fixed 50-email labeled evaluation dataset
│   ├── eval-ghost-tasks.ts           # Resumable Free-Tier-friendly live Gemini eval runner
│   └── eval-results.json             # Persisted 50/50 evaluation results
└── tests/
    └── unit/                         # 13 Vitest suites (63 deterministic unit, security, conflict & mocked-API tests)
```

---

## 2. Environment Variables

Copy `.env.example` to `.env.local` and configure:

| Variable | Required | Purpose |
| :--- | :---: | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase anon key (RLS enforced via user JWT; never use `service_role` in user requests) |
| `DATABASE_URL` | Yes | PostgreSQL connection string for Drizzle / migrations |
| `GOOGLE_GENERATIVE_AI_API_KEY` | Yes | Google Gemini API key |
| `GEMINI_MODEL` | Optional | Override Gemini model ID (default: `gemini-flash-lite-latest`) |
| `NEXT_PUBLIC_APP_URL` | Optional | Public marketing origin (e.g. `https://theomnexlabs.com`) |
| `NEXT_PUBLIC_OS_APP_URL` | Optional | Authenticated app origin (e.g. `https://os.theomnexlabs.com`) |
| `RATE_LIMIT_ALLOW_MEMORY_FALLBACK` | Optional | Set `true` only if you want in-memory fallback instead of fail-closed on DB rate-limit errors in production |

---

## 3. Database Migrations & Security Model

Run migrations in order in Supabase SQL Editor (or via Drizzle):
1. `src/db/migrations/0000_init_rls.sql`
2. `src/db/migrations/0001_ghost_task_candidates_rls.sql`
3. `src/db/migrations/0002_ghost_tasks_hardening_rls.sql`
4. `src/db/migrations/0003_vault_rules_rls.sql`

Key guarantees:
- **Multi-Workspace Isolation**: Every table (`workspaces`, `knowledge_items`, `tasks`, `ghost_task_candidates`, `vault_rules`, `api_rate_limits`) has PostgreSQL **RLS enabled** (`TO authenticated`, `(select auth.uid())`).
- **Human-in-the-Loop Brain Vault Rules**: Extracted SOP rules default to `is_active = false` (`pending_review`); conflict detection runs deterministically across documents before activation, and only approved + active rules are injected into Ghost Task Detection and Email Drafting.
- **Hardened Ingestion (`POST /api/knowledge/ingest`)**: Validates magic bytes + MIME + extension, enforces PDF page/timeout and DOCX ZIP-bomb limits, blocks SSRF/private IPv4/IPv6/redirect loops, detects Google Docs HTML auth walls, parses in RAM before writing (zero orphan records), deduplicates by `content_hash`, and enforces Postgres `ingest_vault` rate limits (15 req / 60s).
- **Candidate vs. Task Separation**: AI-extracted candidates live in `public.ghost_task_candidates` with immutable `original_title` and `original_snippet`; accepted tasks live in `public.tasks` and are created/removed atomically via `SECURITY INVOKER` RPCs (`accept_ghost_candidate`, `unaccept_ghost_candidate`).
- **Distributed Rate Limiting**: `public.check_api_rate_limit` enforces per-user sliding windows across serverless instances in PostgreSQL, failing closed in production if the DB check fails.

---

## 4. Commands

```bash
# Install dependencies
npm install

# Run local development server (sandbox at /dev/onboarding and /dev/dev-personal/brain_vault)
npm run dev

# Run all 63 deterministic unit, security, conflict & mocked-Gemini tests
npm test

# Typecheck, lint, and production build
npx tsc --noEmit
npm run lint
npm run build

# Run / resume live 50-email Gemini evaluation (spaced for Free Tier 15 RPM)
npx tsx scripts/eval-ghost-tasks.ts --delay-ms=5500
```
