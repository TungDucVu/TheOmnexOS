-- ==============================================================================
-- TheOmnexOS MVP Schema + PostgreSQL Row Level Security (RLS)
-- Chạy file này trong Supabase SQL Editor (hoặc qua drizzle-kit migrate).
-- Áp dụng chặt chẽ quy tắc Multi-Workspace Isolation ở tầng Database.
-- ==============================================================================

-- Sẵn sàng extension cho pgvector (Brain Vault RAG ở Phase 2) và UUID
create extension if not exists "pgcrypto";
create extension if not exists "vector";

-- 1. Bảng Workspaces (mỗi dự án / khách hàng là một không gian độc lập)
create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  tone_of_voice text not null default 'Chuyên nghiệp, súc tích và đi thẳng vào giải pháp',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_workspaces_user_id on public.workspaces (user_id);

-- 2. Bảng Knowledge Items (Brain Vault theo từng Workspace)
create table if not exists public.knowledge_items (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  title text not null,
  content text not null,
  source_type text not null default 'note',
  created_at timestamptz not null default now()
);

create index if not exists idx_knowledge_items_workspace_id on public.knowledge_items (workspace_id);

-- 3. Bảng Tasks (Command Center + Ghost Tasks trích xuất bởi AI)
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  title text not null,
  due_date text,
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high')),
  status text not null default 'todo' check (status in ('todo', 'done')),
  source_snippet text,
  is_ai_suggested boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_tasks_workspace_status on public.tasks (workspace_id, status);

-- ==============================================================================
-- Bật Row Level Security (RLS) trên toàn bộ bảng trong schema public
-- Quy tắc bảo mật Supabase:
--   - Dùng TO authenticated (không dùng auth.role() đã deprecated)
--   - Bọc (select auth.uid()) để tối ưu query plan Postgres
--   - UPDATE có đầy đủ cả USING và WITH CHECK chống chiếm quyền sở hữu
-- ==============================================================================

alter table public.workspaces enable row level security;
alter table public.knowledge_items enable row level security;
alter table public.tasks enable row level security;

-- Policies cho public.workspaces
drop policy if exists "workspaces_select_own" on public.workspaces;
create policy "workspaces_select_own"
  on public.workspaces for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "workspaces_insert_own" on public.workspaces;
create policy "workspaces_insert_own"
  on public.workspaces for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "workspaces_update_own" on public.workspaces;
create policy "workspaces_update_own"
  on public.workspaces for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "workspaces_delete_own" on public.workspaces;
create policy "workspaces_delete_own"
  on public.workspaces for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- Policies cho public.knowledge_items (khóa cứng qua quyền sở hữu workspace)
drop policy if exists "knowledge_select_own_workspace" on public.knowledge_items;
create policy "knowledge_select_own_workspace"
  on public.knowledge_items for select
  to authenticated
  using (
    exists (
      select 1 from public.workspaces w
      where w.id = knowledge_items.workspace_id
        and w.user_id = (select auth.uid())
    )
  );

drop policy if exists "knowledge_insert_own_workspace" on public.knowledge_items;
create policy "knowledge_insert_own_workspace"
  on public.knowledge_items for insert
  to authenticated
  with check (
    exists (
      select 1 from public.workspaces w
      where w.id = knowledge_items.workspace_id
        and w.user_id = (select auth.uid())
    )
  );

drop policy if exists "knowledge_update_own_workspace" on public.knowledge_items;
create policy "knowledge_update_own_workspace"
  on public.knowledge_items for update
  to authenticated
  using (
    exists (
      select 1 from public.workspaces w
      where w.id = knowledge_items.workspace_id
        and w.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.workspaces w
      where w.id = knowledge_items.workspace_id
        and w.user_id = (select auth.uid())
    )
  );

drop policy if exists "knowledge_delete_own_workspace" on public.knowledge_items;
create policy "knowledge_delete_own_workspace"
  on public.knowledge_items for delete
  to authenticated
  using (
    exists (
      select 1 from public.workspaces w
      where w.id = knowledge_items.workspace_id
        and w.user_id = (select auth.uid())
    )
  );

-- Policies cho public.tasks (khóa cứng qua quyền sở hữu workspace)
drop policy if exists "tasks_select_own_workspace" on public.tasks;
create policy "tasks_select_own_workspace"
  on public.tasks for select
  to authenticated
  using (
    exists (
      select 1 from public.workspaces w
      where w.id = tasks.workspace_id
        and w.user_id = (select auth.uid())
    )
  );

drop policy if exists "tasks_insert_own_workspace" on public.tasks;
create policy "tasks_insert_own_workspace"
  on public.tasks for insert
  to authenticated
  with check (
    exists (
      select 1 from public.workspaces w
      where w.id = tasks.workspace_id
        and w.user_id = (select auth.uid())
    )
  );

drop policy if exists "tasks_update_own_workspace" on public.tasks;
create policy "tasks_update_own_workspace"
  on public.tasks for update
  to authenticated
  using (
    exists (
      select 1 from public.workspaces w
      where w.id = tasks.workspace_id
        and w.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.workspaces w
      where w.id = tasks.workspace_id
        and w.user_id = (select auth.uid())
    )
  );

drop policy if exists "tasks_delete_own_workspace" on public.tasks;
create policy "tasks_delete_own_workspace"
  on public.tasks for delete
  to authenticated
  using (
    exists (
      select 1 from public.workspaces w
      where w.id = tasks.workspace_id
        and w.user_id = (select auth.uid())
    )
  );
