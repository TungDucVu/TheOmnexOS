-- ==============================================================================
-- TheOmnexOS Migration 0003: Brain Vault Workspace Intelligence Layer (vault_rules)
-- Stores AI-extracted, human-approved operational & communication rules derived
-- from Brain Vault documents. Default is_active = false (explicit human approval
-- required before any rule influences Ghost Task Detector or Email Drafting).
-- ==============================================================================

create table if not exists public.vault_rules (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  source_doc_id uuid not null references public.knowledge_items (id) on delete cascade,
  rule_type text not null check (rule_type in (
    'owner_routing',
    'sop_trigger',
    'sla_deadline',
    'escalation_rule',
    'response_policy',
    'response_style',
    'communication_guardrail'
  )),
  applies_to text[] not null default array['ghost_tasks', 'email_drafts']::text[],
  title text not null,
  original_title text not null,
  trigger_condition text not null,
  expected_action text not null,
  default_owner text,
  default_owner_id uuid,
  source_snippet text not null,
  original_snippet text not null,
  evidence_verified boolean not null default true,
  review_status text not null default 'pending_review'
    check (review_status in ('pending_review', 'approved', 'dismissed')),
  is_active boolean not null default false,
  is_stale boolean not null default false,
  user_edited boolean not null default false,
  source_content_hash text not null,
  fingerprint text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists uq_vault_rules_ws_doc_fp
  on public.vault_rules (workspace_id, source_doc_id, fingerprint);

create index if not exists idx_vault_rules_ws_active
  on public.vault_rules (workspace_id, is_active);

-- ==============================================================================
-- PostgreSQL Row Level Security (RLS) for public.vault_rules
-- ==============================================================================

alter table public.vault_rules enable row level security;

drop policy if exists "vault_rules_select_own_workspace" on public.vault_rules;
create policy "vault_rules_select_own_workspace"
  on public.vault_rules for select
  to authenticated
  using (
    exists (
      select 1 from public.workspaces w
      where w.id = vault_rules.workspace_id
        and w.user_id = (select auth.uid())
    )
  );

drop policy if exists "vault_rules_insert_own_workspace" on public.vault_rules;
create policy "vault_rules_insert_own_workspace"
  on public.vault_rules for insert
  to authenticated
  with check (
    exists (
      select 1 from public.workspaces w
      where w.id = vault_rules.workspace_id
        and w.user_id = (select auth.uid())
    )
  );

drop policy if exists "vault_rules_update_own_workspace" on public.vault_rules;
create policy "vault_rules_update_own_workspace"
  on public.vault_rules for update
  to authenticated
  using (
    exists (
      select 1 from public.workspaces w
      where w.id = vault_rules.workspace_id
        and w.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.workspaces w
      where w.id = vault_rules.workspace_id
        and w.user_id = (select auth.uid())
    )
  );

drop policy if exists "vault_rules_delete_own_workspace" on public.vault_rules;
create policy "vault_rules_delete_own_workspace"
  on public.vault_rules for delete
  to authenticated
  using (
    exists (
      select 1 from public.workspaces w
      where w.id = vault_rules.workspace_id
        and w.user_id = (select auth.uid())
    )
  );
