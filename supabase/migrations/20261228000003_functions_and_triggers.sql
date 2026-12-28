-- TallyClone: trigger functions, RLS helper functions and public RPCs
-- Created: 2026-12-28
--
-- Layout:
--   private schema  → internal helpers used by RLS policies and triggers.
--                     Not exposed through PostgREST (only public/graphql_public are).
--   public schema   → callable RPCs: submit_form, save_partial_submission,
--                     accept_workspace_invitation.

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated, service_role;

-- ============================================================================
-- Generic triggers
-- ============================================================================
create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Profiles are created automatically when a user signs up through Supabase Auth.
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', ''),
    coalesce(new.email, new.id::text || '@users.invalid')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- Every new workspace gets an owner membership row for its creator.
create or replace function private.handle_new_workspace()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.workspace_members (workspace_id, user_id, role, status)
  values (new.id, new.owner_id, 'owner', 'active')
  on conflict (workspace_id, user_id) do update set role = 'owner', status = 'active';
  return new;
end;
$$;

-- Ownership transfer must go through an explicit product flow, never a plain UPDATE.
create or replace function private.prevent_workspace_owner_change()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.owner_id is distinct from old.owner_id then
    raise exception 'Workspace ownership cannot be changed directly' using errcode = '42501';
  end if;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

create trigger on_workspace_created
  after insert on public.workspaces
  for each row execute function private.handle_new_workspace();

create trigger set_workspace_owner_guard
  before update on public.workspaces
  for each row execute function private.prevent_workspace_owner_change();

-- updated_at triggers
create trigger set_profiles_updated_at before update on public.profiles
  for each row execute function private.set_updated_at();
create trigger set_workspaces_updated_at before update on public.workspaces
  for each row execute function private.set_updated_at();
create trigger set_domains_updated_at before update on public.domains
  for each row execute function private.set_updated_at();
create trigger set_forms_updated_at before update on public.forms
  for each row execute function private.set_updated_at();
create trigger set_form_blocks_updated_at before update on public.form_blocks
  for each row execute function private.set_updated_at();
create trigger set_submissions_updated_at before update on public.submissions
  for each row execute function private.set_updated_at();
create trigger set_submission_answers_updated_at before update on public.submission_answers
  for each row execute function private.set_updated_at();
create trigger set_templates_updated_at before update on public.templates
  for each row execute function private.set_updated_at();
create trigger set_changelog_entries_updated_at before update on public.changelog_entries
  for each row execute function private.set_updated_at();
create trigger set_help_guides_updated_at before update on public.help_guides
  for each row execute function private.set_updated_at();
create trigger set_feature_requests_updated_at before update on public.feature_requests
  for each row execute function private.set_updated_at();
create trigger set_feature_request_comments_updated_at before update on public.feature_request_comments
  for each row execute function private.set_updated_at();
create trigger set_contact_messages_updated_at before update on public.contact_messages
  for each row execute function private.set_updated_at();

-- ============================================================================
-- RLS helper functions (security definer so policies can query membership
-- tables without triggering their own RLS policies recursively)
-- ============================================================================
create or replace function private.workspace_role_of(p_workspace_id uuid)
returns public.workspace_role
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when w.owner_id = auth.uid() then 'owner'::public.workspace_role
    else m.role
  end
  from public.workspaces w
  left join public.workspace_members m
    on m.workspace_id = w.id
   and m.user_id = auth.uid()
   and m.status = 'active'
  where w.id = p_workspace_id
  limit 1
$$;

create or replace function private.is_workspace_member(p_workspace_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.workspace_role_of(p_workspace_id) is not null
$$;

create or replace function private.can_edit_workspace(p_workspace_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.workspace_role_of(p_workspace_id) in ('owner', 'admin', 'editor')
$$;

create or replace function private.is_workspace_admin(p_workspace_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.workspace_role_of(p_workspace_id) in ('owner', 'admin')
$$;

create or replace function private.is_workspace_owner(p_workspace_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.workspace_role_of(p_workspace_id) = 'owner'
$$;

-- True when the given user is the caller or shares an active workspace with them.
create or replace function private.shares_workspace_with(p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select p_user_id = auth.uid()
    or exists (
      select 1
      from public.workspace_members mine
      join public.workspace_members theirs on theirs.workspace_id = mine.workspace_id
      where mine.user_id = auth.uid()
        and mine.status = 'active'
        and theirs.user_id = p_user_id
        and theirs.status = 'active'
    )
$$;

create or replace function private.can_access_form(p_form_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.forms f
    where f.id = p_form_id
      and private.is_workspace_member(f.workspace_id)
  )
$$;

create or replace function private.can_edit_form(p_form_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.forms f
    where f.id = p_form_id
      and private.can_edit_workspace(f.workspace_id)
  )
$$;

-- Publicly fillable: published and not in trash.
create or replace function private.form_accepts_submissions(p_form_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.forms f
    where f.id = p_form_id
      and f.status = 'published'
      and f.deleted_at is null
  )
$$;

create or replace function private.can_access_submission(p_submission_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.submissions s
    where s.id = p_submission_id
      and private.can_access_form(s.form_id)
  )
$$;

create or replace function private.can_edit_submission(p_submission_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.submissions s
    where s.id = p_submission_id
      and private.can_edit_form(s.form_id)
  )
$$;

-- ============================================================================
-- Public RPC: submit_form
-- Atomically records a completed submission and its answers for a published
-- form. Works for anonymous visitors (anon key) and signed-in users.
-- p_answers format: [{ "block_id": "<uuid>", "value": <any JSON> }, ...]
-- Unknown block ids and malformed entries are ignored; answers for blocks
-- that do not belong to the form can never be written.
-- ============================================================================
create or replace function public.submit_form(
  p_form_id uuid,
  p_answers jsonb default '[]'::jsonb,
  p_resume_token uuid default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_submission_id uuid;
begin
  if not private.form_accepts_submissions(p_form_id) then
    raise exception 'This form is not accepting submissions' using errcode = 'P0001';
  end if;

  if jsonb_typeof(coalesce(p_answers, '[]'::jsonb)) <> 'array' then
    raise exception 'Answers must be a JSON array' using errcode = '22023';
  end if;

  -- Resume and complete an existing partial submission when the secret token matches.
  if p_resume_token is not null then
    select s.id
      into v_submission_id
      from public.submissions s
     where s.resume_token = p_resume_token
       and s.form_id = p_form_id
       and s.completed = false
     for update;
  end if;

  if v_submission_id is null then
    insert into public.submissions (form_id, respondent_id, resume_token, completed, submitted_at)
    values (p_form_id, auth.uid(), coalesce(p_resume_token, gen_random_uuid()), true, now())
    returning id into v_submission_id;
  else
    update public.submissions
       set completed = true,
           submitted_at = now(),
           respondent_id = coalesce(respondent_id, auth.uid())
     where id = v_submission_id;

    delete from public.submission_answers where submission_id = v_submission_id;
  end if;

  insert into public.submission_answers (submission_id, block_id, value)
  select v_submission_id, b.id, answer -> 'value'
  from jsonb_array_elements(coalesce(p_answers, '[]'::jsonb)) as answer
  join public.form_blocks b
    on b.form_id = p_form_id
   and b.id = (
     case
       when coalesce(answer ->> 'block_id', '') ~*
         '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
       then (answer ->> 'block_id')::uuid
     end
   )
  where jsonb_typeof(answer) = 'object'
    and answer ? 'value'
  on conflict (submission_id, block_id) do update set value = excluded.value;

  return v_submission_id;
end;
$$;

comment on function public.submit_form(uuid, jsonb, uuid) is
  'Anonymous-safe RPC: creates (or completes) a submission and stores answers for blocks of a published form.';

-- ============================================================================
-- Public RPC: save_partial_submission
-- Creates or updates an incomplete submission identified by a client-generated
-- p_resume_token. Calling submit_form with the same token finalises it.
-- ============================================================================
create or replace function public.save_partial_submission(
  p_form_id uuid,
  p_resume_token uuid,
  p_answers jsonb default '[]'::jsonb
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_submission_id uuid;
begin
  if p_resume_token is null then
    raise exception 'A resume token is required' using errcode = '22023';
  end if;

  if not private.form_accepts_submissions(p_form_id) then
    raise exception 'This form is not accepting submissions' using errcode = 'P0001';
  end if;

  if jsonb_typeof(coalesce(p_answers, '[]'::jsonb)) <> 'array' then
    raise exception 'Answers must be a JSON array' using errcode = '22023';
  end if;

  select s.id
    into v_submission_id
    from public.submissions s
   where s.resume_token = p_resume_token
     and s.form_id = p_form_id
     and s.completed = false
   for update;

  if v_submission_id is null then
    insert into public.submissions (form_id, respondent_id, resume_token, completed)
    values (p_form_id, auth.uid(), p_resume_token, false)
    returning id into v_submission_id;
  end if;

  delete from public.submission_answers where submission_id = v_submission_id;

  insert into public.submission_answers (submission_id, block_id, value)
  select v_submission_id, b.id, answer -> 'value'
  from jsonb_array_elements(coalesce(p_answers, '[]'::jsonb)) as answer
  join public.form_blocks b
    on b.form_id = p_form_id
   and b.id = (
     case
       when coalesce(answer ->> 'block_id', '') ~*
         '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
       then (answer ->> 'block_id')::uuid
     end
   )
  where jsonb_typeof(answer) = 'object'
    and answer ? 'value'
  on conflict (submission_id, block_id) do update set value = excluded.value;

  update public.submissions set updated_at = now() where id = v_submission_id;

  return v_submission_id;
end;
$$;

comment on function public.save_partial_submission(uuid, uuid, jsonb) is
  'Anonymous-safe RPC: upserts an incomplete submission keyed by a client resume token (partial submissions).';

-- ============================================================================
-- Public RPC: accept_workspace_invitation
-- The signed-in user accepts a pending invitation addressed to their email.
-- ============================================================================
create or replace function public.accept_workspace_invitation(p_token uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_invitation public.workspace_invitations%rowtype;
  v_user_id uuid := auth.uid();
begin
  if v_user_id is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;

  select *
    into v_invitation
    from public.workspace_invitations
   where token = p_token
     and status = 'pending'
   for update;

  if not found then
    raise exception 'Invitation not found or no longer pending' using errcode = 'P0001';
  end if;

  if v_invitation.expires_at < now() then
    update public.workspace_invitations
       set status = 'expired'
     where id = v_invitation.id;
    raise exception 'Invitation has expired' using errcode = 'P0001';
  end if;

  if lower(coalesce(auth.jwt() ->> 'email', '')) <> lower(v_invitation.email) then
    raise exception 'This invitation was sent to a different email address' using errcode = '42501';
  end if;

  insert into public.workspace_members (workspace_id, user_id, role, status)
  values (v_invitation.workspace_id, v_user_id, v_invitation.role, 'active')
  on conflict (workspace_id, user_id) do update
    set role = excluded.role,
        status = 'active';

  update public.workspace_invitations
     set status = 'accepted',
         accepted_at = now()
   where id = v_invitation.id;

  return v_invitation.workspace_id;
end;
$$;

comment on function public.accept_workspace_invitation(uuid) is
  'Signed-in user accepts a pending invitation sent to their email; adds them to workspace_members.';

-- ============================================================================
-- Function privileges
-- ============================================================================
-- Internal helpers: callable by signed-in users and anon (policies on public
-- tables evaluate as the caller), never by PUBLIC at large.
revoke all on all functions in schema private from public;
grant execute on all functions in schema private to anon, authenticated, service_role;

-- Public RPCs: explicit grants only.
revoke all on function public.submit_form(uuid, jsonb, uuid) from public;
grant execute on function public.submit_form(uuid, jsonb, uuid) to anon, authenticated, service_role;

revoke all on function public.save_partial_submission(uuid, uuid, jsonb) from public;
grant execute on function public.save_partial_submission(uuid, uuid, jsonb) to anon, authenticated, service_role;

revoke all on function public.accept_workspace_invitation(uuid) from public, anon;
grant execute on function public.accept_workspace_invitation(uuid) to authenticated, service_role;
