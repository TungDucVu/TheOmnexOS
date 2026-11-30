-- ==============================================================================
-- TheOmnexOS Migration 0002: Atomic Accept/Unaccept RPCs, Dedup Uniqueness,
-- and Postgres-Backed Distributed Rate Limiting (Zero Paid Infrastructure)
-- Requires: 0000_init_rls.sql, 0001_ghost_task_candidates_rls.sql
-- ==============================================================================

-- 1. Enforce idempotency & prevent duplicate candidates/links at DB layer
create unique index if not exists uq_ghost_candidates_ws_source_fp
  on public.ghost_task_candidates (workspace_id, source_id, fingerprint)
  where source_id is not null;

create unique index if not exists uq_ghost_candidates_accepted_task_id
  on public.ghost_task_candidates (accepted_task_id)
  where accepted_task_id is not null;

-- 2. Atomic, idempotent Accept RPC (SECURITY INVOKER => enforces RLS as caller)
create or replace function public.accept_ghost_candidate(p_candidate_id uuid)
returns jsonb
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_candidate public.ghost_task_candidates%rowtype;
  v_task public.tasks%rowtype;
begin
  -- Lock candidate row under caller's RLS
  select *
    into v_candidate
    from public.ghost_task_candidates
   where id = p_candidate_id
     for update;

  if not found then
    raise exception 'Candidate not found or access denied' using errcode = 'P0002';
  end if;

  -- Idempotent return if already accepted and linked task still exists
  if v_candidate.review_status = 'accepted' and v_candidate.accepted_task_id is not null then
    select *
      into v_task
      from public.tasks
     where id = v_candidate.accepted_task_id;

    if found then
      return jsonb_build_object(
        'candidate', to_jsonb(v_candidate),
        'task', to_jsonb(v_task),
        'idempotent', true
      );
    end if;
  end if;

  -- Create accepted workspace task atomically
  insert into public.tasks (
    workspace_id,
    title,
    due_date,
    priority,
    status,
    source_snippet,
    is_ai_suggested
  ) values (
    v_candidate.workspace_id,
    v_candidate.title,
    v_candidate.due_date,
    v_candidate.priority,
    'todo',
    v_candidate.source_snippet,
    true
  )
  returning * into v_task;

  -- Link candidate -> task atomically
  update public.ghost_task_candidates
     set review_status = 'accepted',
         accepted_task_id = v_task.id,
         dismiss_reason = null,
         updated_at = now()
   where id = v_candidate.id
   returning * into v_candidate;

  return jsonb_build_object(
    'candidate', to_jsonb(v_candidate),
    'task', to_jsonb(v_task),
    'idempotent', false
  );
end;
$$;

grant execute on function public.accept_ghost_candidate(uuid) to authenticated;

-- 3. Atomic, idempotent Unaccept RPC (SECURITY INVOKER => enforces RLS as caller)
create or replace function public.unaccept_ghost_candidate(p_candidate_id uuid)
returns jsonb
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_candidate public.ghost_task_candidates%rowtype;
  v_deleted_task_id uuid;
begin
  select *
    into v_candidate
    from public.ghost_task_candidates
   where id = p_candidate_id
     for update;

  if not found then
    raise exception 'Candidate not found or access denied' using errcode = 'P0002';
  end if;

  v_deleted_task_id := v_candidate.accepted_task_id;

  update public.ghost_task_candidates
     set review_status = 'pending',
         accepted_task_id = null,
         updated_at = now()
   where id = v_candidate.id
   returning * into v_candidate;

  if v_deleted_task_id is not null then
    delete from public.tasks where id = v_deleted_task_id;
  end if;

  return jsonb_build_object(
    'candidate', to_jsonb(v_candidate),
    'deletedTaskId', v_deleted_task_id
  );
end;
$$;

grant execute on function public.unaccept_ghost_candidate(uuid) to authenticated;

-- 4. Postgres-backed Distributed Rate Limiting (Serverless-safe, Free Tier friendly)
create table if not exists public.api_rate_limits (
  user_id uuid not null references auth.users (id) on delete cascade,
  bucket text not null,
  window_start timestamptz not null default now(),
  request_count integer not null default 1,
  primary key (user_id, bucket)
);

alter table public.api_rate_limits enable row level security;

drop policy if exists "rate_limits_select_own" on public.api_rate_limits;
create policy "rate_limits_select_own"
  on public.api_rate_limits for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "rate_limits_insert_own" on public.api_rate_limits;
create policy "rate_limits_insert_own"
  on public.api_rate_limits for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "rate_limits_update_own" on public.api_rate_limits;
create policy "rate_limits_update_own"
  on public.api_rate_limits for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create or replace function public.check_api_rate_limit(
  p_bucket text,
  p_limit integer default 20,
  p_window_seconds integer default 60
)
returns jsonb
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_uid uuid := (select auth.uid());
  v_now timestamptz := now();
  v_row public.api_rate_limits%rowtype;
  v_elapsed numeric;
  v_retry integer;
begin
  if v_uid is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;

  insert into public.api_rate_limits (user_id, bucket, window_start, request_count)
  values (v_uid, p_bucket, v_now, 1)
  on conflict (user_id, bucket) do update
    set request_count = case
          when extract(epoch from (v_now - public.api_rate_limits.window_start)) >= p_window_seconds
            then 1
          else public.api_rate_limits.request_count + 1
        end,
        window_start = case
          when extract(epoch from (v_now - public.api_rate_limits.window_start)) >= p_window_seconds
            then v_now
          else public.api_rate_limits.window_start
        end
  returning * into v_row;

  v_elapsed := extract(epoch from (v_now - v_row.window_start));
  v_retry := greatest(1, ceil(p_window_seconds - v_elapsed)::integer);

  if v_row.request_count > p_limit then
    return jsonb_build_object(
      'allowed', false,
      'remaining', 0,
      'retryAfterSec', v_retry
    );
  end if;

  return jsonb_build_object(
    'allowed', true,
    'remaining', greatest(0, p_limit - v_row.request_count),
    'retryAfterSec', 0
  );
end;
$$;

grant execute on function public.check_api_rate_limit(text, integer, integer) to authenticated;
