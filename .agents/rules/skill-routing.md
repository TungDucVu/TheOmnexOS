---
trigger: always_on
description: Automatically route TheOmnexOS development tasks to the matching installed global skills and enforce core architecture rules.
---

# TheOmnexOS — Skill Routing & Architecture Rules

When working in this repository (**TheOmnexOS** — Next.js App Router + TypeScript + Tailwind/shadcn + Supabase + Drizzle + Vercel AI SDK + Vitest/Playwright), ALWAYS read and apply the matching installed global skill(s) before writing or modifying code:

## 1. Automatic Skill Mapping by Task

| Task / Area | Required Skill(s) to Load |
| :--- | :--- |
| **Next.js App Router, React components, Server Actions, Routing, Performance** | `vercel-react-best-practices` |
| **UI / UX Design, Landing Pages, Dark Mode Dashboard (`/workspace`, `/onboarding`), Components** | `shadcn` + `frontend-design` |
| **UI Polish, Anti-AI-Slop Cleanup, Visual Audit & Redesigning Screens** | `unslop` + `shadcn` + `frontend-design` |
| **UI Motion, Transitions, Hover/Press States, Drawers, Modals, Onboarding Motion** | `ux-motion` + `ui-principle` |
| **PostgreSQL Schema, Migrations, Indexes, `pgvector`, Row Level Security (RLS)** | `supabase-postgres-best-practices` + `drizzle-orm-patterns` |
| **Supabase Auth (OAuth/Email), Storage, SSR Client, Middleware** | `supabase` |
| **AI Features (Ghost Task Detector, Brain Vault Co-pilot, Streaming, Structured Output/Zod, Tool Calling)** | `ai-sdk` |
| **Unit & Integration Tests (API, Workspace Isolation, Services)** | `vitest` |
| **End-to-End Browser Testing (Playwright)** | `webapp-testing` |
| **Codebase Architecture, Dependencies, File Relationships & Knowledge Graph (`graphify-out/`)** | `graphify` |
| **Researching external repos, web docs, or tech benchmarks** | `agent-reach` |

## 2. Non-Negotiable Architecture Rules
1. **Multi-Workspace Isolation at Database Layer**: Always enforce `workspace_id` / tenant isolation using PostgreSQL **Row Level Security (RLS)** and server-verified JWT identity — never rely solely on AI system prompts or client-supplied IDs.
2. **Protect Supabase `service_role` Key**: Never use the `service_role` key for normal user-facing requests (as it bypasses RLS). Forward the authenticated user's session/token so RLS policies apply.
3. **Do Not Modify Legacy Codebase**: `/TheOmnexOS_old/` is kept strictly for historical reference and is gitignored; build all new product features in the new Next.js codebase.
4. **Reference Docs**: Keep implementation aligned with the product specs and architecture decisions in `docs/`.
