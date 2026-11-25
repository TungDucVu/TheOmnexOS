# Graph Report - TheOmnexOS  (2026-11-25)

## Corpus Check
- Corpus is ~19,552 words - fits in a single context window. You may not need a graph.

## Summary
- 372 nodes · 875 edges · 16 communities (15 shown, 1 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 5 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- shadcn UI Primitives (0)
- shadcn UI Primitives (1)
- API Routes (2)
- shadcn UI Primitives (3)
- Supabase Auth & SSR (4)
- Core Module (5)
- Core Module (6)
- Core Module (7)
- Drizzle DB & Schema (8)
- Core Module (9)
- Core Module (10)
- Core Module (11)
- shadcn UI Primitives (12)
- Workspace OS (13)
- Core Module (14)
- Core Module (15)

## God Nodes (most connected - your core abstractions)
1. `WorkspaceShell()` - 63 edges
2. `AuthForm()` - 27 edges
3. `next` - 25 edges
4. `getAuthenticatedUser()` - 21 edges
5. `cn` - 18 edges
6. `react` - 18 edges
7. `OnboardingFlow()` - 18 edges
8. `compilerOptions` - 16 edges
9. `lucide-react` - 14 edges
10. `CommandPalette()` - 13 edges

## Surprising Connections (you probably didn't know these)
- `LoginPage()` --calls--> `AuthForm()`  [EXTRACTED]
  src/app/(auth)/login/page.tsx → src/components/auth/auth-form.tsx
- `GET()` --calls--> `isGeminiConfigured()`  [EXTRACTED]
  src/app/api/health/route.ts → src/lib/env.ts
- `GET()` --calls--> `getAuthenticatedUser()`  [EXTRACTED]
  src/app/api/knowledge/route.ts → src/lib/supabase/server.ts
- `POST()` --calls--> `getAuthenticatedUser()`  [EXTRACTED]
  src/app/api/knowledge/route.ts → src/lib/supabase/server.ts
- `DELETE()` --calls--> `getAuthenticatedUser()`  [EXTRACTED]
  src/app/api/knowledge/route.ts → src/lib/supabase/server.ts

## Import Cycles
- None detected.

## Communities (16 total, 1 thin omitted)

### Community 0 - "shadcn UI Primitives (0)"
Cohesion: 0.10
Nodes (40): cn, react, sonner, AuthForm(), handleEmailAuth(), handleGoogleLogin(), OnboardingFlow(), STARTER_TEMPLATES (+32 more)

### Community 1 - "shadcn UI Primitives (1)"
Cohesion: 0.10
Nodes (32): @base-ui/react@^1.9.0, @base-ui/react, lucide-react, AUDIENCES, HomePage(), PILLARS, CommandAction, CommandPalette() (+24 more)

### Community 2 - "API Routes (2)"
Cohesion: 0.09
Nodes (35): zod@^4.6.7, zod, POST(), POST(), DELETE(), GET(), POST(), uuidSchema (+27 more)

### Community 3 - "shadcn UI Primitives (3)"
Cohesion: 0.07
Nodes (19): DropdownMenu(), DropdownMenuContent(), DropdownMenuGroup(), DropdownMenuItem(), DropdownMenuLabel(), DropdownMenuSeparator(), DropdownMenuSubContent(), DropdownMenuTrigger() (+11 more)

### Community 4 - "Supabase Auth & SSR (4)"
Cohesion: 0.13
Nodes (17): nextConfig, next, @supabase/ssr, GET(), GET(), LoginPage(), OnboardingPage(), BrandLogo() (+9 more)

### Community 5 - "Core Module (5)"
Cohesion: 0.12
Nodes (22): devDependencies, dotenv@^18.0.10, drizzle-kit@^0.31.11, tailwindcss@4.3.3, @tailwindcss/turbopack@4.3.3, tsx@^4.23.15, @types/node@^22.20.5, @types/react@^19 (+14 more)

### Community 6 - "Core Module (6)"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 7 - "Core Module (7)"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 8 - "Drizzle DB & Schema (8)"
Cohesion: 0.12
Nodes (14): drizzle-orm@^0.45.4, drizzle-orm, KnowledgeItem, knowledgeItems, knowledgeItemsRelations, NewKnowledgeItem, NewTask, NewWorkspace (+6 more)

### Community 9 - "Core Module (9)"
Cohesion: 0.13
Nodes (15): dependencies, class-variance-authority@^0.7.1, cn@^0.5.2, lucide-react@^1.79.0, next@16.4.6, react@19.3.0, react-dom@19.3.0, shadcn@^4.23.0 (+7 more)

### Community 10 - "Core Module (10)"
Cohesion: 0.18
Nodes (11): scripts, build, check:env, db:generate, db:migrate, db:push, dev, lint (+3 more)

### Community 11 - "Core Module (11)"
Cohesion: 0.20
Nodes (8): ai@^7.0.181, @ai-sdk/google@^4.0.125, postgres@^4.1.1, @supabase/supabase-js@^2.119.2, ai, @ai-sdk/google, postgres, @supabase/supabase-js

### Community 12 - "shadcn UI Primitives (12)"
Cohesion: 0.24
Nodes (7): next-themes@^0.4.6, next-themes, inter, jetBrainsMono, metadata, RootLayout(), Toaster()

### Community 13 - "Workspace OS (13)"
Cohesion: 0.38
Nodes (8): WorkspaceShellProps, KnowledgeRecord, PREVIEW_KNOWLEDGE, PREVIEW_TASKS, PREVIEW_WORKSPACES, SANDBOX_SCENARIOS, TaskRecord, WorkspaceRecord

### Community 14 - "Core Module (14)"
Cohesion: 0.33
Nodes (5): eslintConfig, eslint@^9, eslint-config-next@16.4.6, eslint, eslint-config-next

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `Supabase Auth & SSR (4)` to `shadcn UI Primitives (0)`, `shadcn UI Primitives (1)`, `API Routes (2)`, `Core Module (5)`, `Core Module (9)`, `shadcn UI Primitives (12)`, `Workspace OS (13)`?**
  _High betweenness centrality (0.197) - this node is a cross-community bridge._
- **Should `shadcn UI Primitives (0)` be split into smaller, more focused modules?**
  _Cohesion score 0.0967741935483871 - nodes in this community are weakly interconnected._
- **Why does `WorkspaceShell()` connect `shadcn UI Primitives (3)` to `shadcn UI Primitives (0)`, `shadcn UI Primitives (1)`, `API Routes (2)`, `Supabase Auth & SSR (4)`, `Workspace OS (13)`?**
  _High betweenness centrality (0.087) - this node is a cross-community bridge._
- **Should `shadcn UI Primitives (1)` be split into smaller, more focused modules?**
  _Cohesion score 0.09528214616096208 - nodes in this community are weakly interconnected._
- **Why does `drizzle-orm` connect `Drizzle DB & Schema (8)` to `Core Module (5)`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Should `API Routes (2)` be split into smaller, more focused modules?**
  _Cohesion score 0.08879492600422834 - nodes in this community are weakly interconnected._
- **Should `shadcn UI Primitives (3)` be split into smaller, more focused modules?**
  _Cohesion score 0.07254623044096728 - nodes in this community are weakly interconnected._