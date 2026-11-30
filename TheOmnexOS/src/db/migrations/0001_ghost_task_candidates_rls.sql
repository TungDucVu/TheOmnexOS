-- ==============================================================================
-- TheOmnexOS Migration 0001: Persistent Ghost Task Candidates + RLS
-- Keeps AI-extracted Ghost Task Candidates separate from accepted public.tasks.
-- Preserves Accept / Edit / Dismiss decisions, original_title, and original_snippet
-- across reloads and repeated scans.
-- ==============================================================================

create table if not exists public.ghost_task_candidates (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  source_id uuid references public.knowledge_items (id) on delete set null,
  accepted_task_id uuid references public.tasks (id) on delete set null,
  item_type text not null default 'task'
    check (item_type in ('task', 'follow_up', 'event', 'commitment')),
  title text not null,
  original_title text not null,
  owner text,
  due_date text,
  raw_deadline_text text,
  normalized_due_iso text,
  deadline_certainty text not null default 'none'
    check (deadline_certainty in ('explicit_datetime', 'date_only', 'relative', 'event_based', 'ambiguous', 'none')),
  is_conditional boolean not null default false,
  condition_trigger text,
  confidence text not null default 'medium'
    check (confidence in ('high', 'medium', 'needs_review')),
  confidence_reason text,
  evidence_verified boolean not null default true,
  priority text not null default 'medium'
    check (priority in ('low', 'medium', 'high')),
  source_snippet text not null,
  original_snippet text not null,
  review_status text not null default 'pending'
    check (review_status in ('pending', 'accepted', 'dismissed')),
  dismiss_reason text
    check (dismiss_reason is null or dismiss_reason in ('not_a_task', 'already_done', 'duplicate', 'not_mine')),
  user_edited boolean not null default false,
  fingerprint text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_ghost_candidates_workspace_source
  on public.ghost_task_candidates (workspace_id, source_id);

create index if not exists idx_ghost_candidates_workspace_status
  on public.ghost_task_candidates (workspace_id, review_status);

-- ==============================================================================
-- PostgreSQL Row Level Security (RLS) for public.ghost_task_candidates
-- ==============================================================================

alter table public.ghost_task_candidates enable row level security;

drop policy if exists "ghost_candidates_select_own_workspace" on public.ghost_task_candidates;
create policy "ghost_candidates_select_own_workspace"
  on public.ghost_task_candidates for select
  to authenticated
  using (
    exists (
      select 1 from public.workspaces w
      where w.id = ghost_task_candidates.workspace_id
        and w.user_id = (select auth.uid())
    )
  );

drop policy if exists "ghost_candidates_insert_own_workspace" on public.ghost_task_candidates;
create policy "ghost_candidates_insert_own_workspace"
  on public.ghost_task_candidates for insert
  to authenticated
  with check (
    exists (
      select 1 from public.workspaces w
      where w.id = ghost_task_candidates.workspace_id
        and w.user_id = (select auth.uid())
    )
  );

drop policy if exists "ghost_candidates_update_own_workspace" on public.ghost_task_candidates;
create policy "ghost_candidates_update_own_workspace"
  on public.ghost_task_candidates for update
  to authenticated
  using (
    exists (
      select 1 from public.workspaces w
      where w.id = ghost_task_candidates.workspace_id
        and w.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.workspaces w
      where w.id = ghost_task_candidates.workspace_id
        and w.user_id = (select auth.uid())
    )
  );

drop policy if exists "ghost_candidates_delete_own_workspace" on public.ghost_task_candidates;
create policy "ghost_candidates_delete_own_workspace"
  on public.ghost_task_candidates for delete
  to authenticated
  using (
    exists (
      select 1 from public.workspaces w
      where w.id = ghost_task_candidates.workspace_id
        and w.user_id = (select auth.uid())
    )
  );
