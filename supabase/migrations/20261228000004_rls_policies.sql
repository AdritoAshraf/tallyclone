-- TallyClone: row level security policies and table privileges
-- Created: 2026-12-28
--
-- Role model (per workspace, stored in workspace_members.role):
--   owner  – everything, including deleting the workspace (workspaces.owner_id)
--   admin  – manage members, invitations and domains; edit/delete forms
--   editor – create and edit forms, blocks and submissions
--   viewer – read-only access to workspace resources
--
-- Access helpers live in the private schema (see migration 0003):
--   private.is_workspace_member / can_edit_workspace / is_workspace_admin
--   private.can_access_form / can_edit_form / form_accepts_submissions
--   private.can_access_submission / can_edit_submission

alter table public.profiles enable row level security;
alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.workspace_invitations enable row level security;
alter table public.domains enable row level security;
alter table public.forms enable row level security;
alter table public.form_blocks enable row level security;
alter table public.form_views enable row level security;
alter table public.submissions enable row level security;
alter table public.submission_answers enable row level security;
alter table public.templates enable row level security;
alter table public.changelog_entries enable row level security;
alter table public.help_guides enable row level security;
alter table public.feature_requests enable row level security;
alter table public.feature_request_votes enable row level security;
alter table public.feature_request_comments enable row level security;
alter table public.contact_messages enable row level security;

-- ============================================================================
-- profiles
-- ============================================================================
create policy "profiles: users can view themselves and workspace teammates"
  on public.profiles for select to authenticated
  using (private.shares_workspace_with(id));

create policy "profiles: users can insert their own profile"
  on public.profiles for insert to authenticated
  with check (id = auth.uid());

create policy "profiles: users can update their own profile"
  on public.profiles for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- ============================================================================
-- workspaces
-- ============================================================================
create policy "workspaces: members can view their workspaces"
  on public.workspaces for select to authenticated
  using (private.is_workspace_member(id));

create policy "workspaces: users can create workspaces they own"
  on public.workspaces for insert to authenticated
  with check (owner_id = auth.uid());

create policy "workspaces: admins can update their workspace"
  on public.workspaces for update to authenticated
  using (private.is_workspace_admin(id))
  with check (private.is_workspace_admin(id));

create policy "workspaces: only the owner can delete a workspace"
  on public.workspaces for delete to authenticated
  using (private.is_workspace_owner(id));

-- ============================================================================
-- workspace_members
-- ============================================================================
create policy "workspace_members: members can view workspace membership"
  on public.workspace_members for select to authenticated
  using (private.is_workspace_member(workspace_id));

-- The owner row is created by the on_workspace_created trigger (security definer)
-- and can never be assigned through the API.
create policy "workspace_members: admins can add members"
  on public.workspace_members for insert to authenticated
  with check (private.is_workspace_admin(workspace_id) and role <> 'owner');

create policy "workspace_members: admins can change roles and status"
  on public.workspace_members for update to authenticated
  using (private.is_workspace_admin(workspace_id) and role <> 'owner')
  with check (private.is_workspace_admin(workspace_id) and role <> 'owner');

create policy "workspace_members: admins can remove members and members can leave"
  on public.workspace_members for delete to authenticated
  using (
    role <> 'owner'
    and (private.is_workspace_admin(workspace_id) or user_id = auth.uid())
  );

-- ============================================================================
-- workspace_invitations
-- ============================================================================
create policy "workspace_invitations: admins and the invitee can view invitations"
  on public.workspace_invitations for select to authenticated
  using (
    private.is_workspace_admin(workspace_id)
    or lower(coalesce(auth.jwt() ->> 'email', '')) = lower(email)
  );

create policy "workspace_invitations: admins can create invitations"
  on public.workspace_invitations for insert to authenticated
  with check (private.is_workspace_admin(workspace_id) and invited_by = auth.uid());

create policy "workspace_invitations: admins can update invitations"
  on public.workspace_invitations for update to authenticated
  using (private.is_workspace_admin(workspace_id))
  with check (private.is_workspace_admin(workspace_id));

create policy "workspace_invitations: admins can revoke invitations"
  on public.workspace_invitations for delete to authenticated
  using (private.is_workspace_admin(workspace_id));

-- ============================================================================
-- domains
-- ============================================================================
create policy "domains: members can view workspace domains"
  on public.domains for select to authenticated
  using (private.is_workspace_member(workspace_id));

create policy "domains: admins can add domains"
  on public.domains for insert to authenticated
  with check (private.is_workspace_admin(workspace_id));

create policy "domains: admins can update domains"
  on public.domains for update to authenticated
  using (private.is_workspace_admin(workspace_id))
  with check (private.is_workspace_admin(workspace_id));

create policy "domains: admins can remove domains"
  on public.domains for delete to authenticated
  using (private.is_workspace_admin(workspace_id));

-- ============================================================================
-- forms
-- ============================================================================
create policy "forms: members can view all forms including trash"
  on public.forms for select to authenticated
  using (private.is_workspace_member(workspace_id));

-- Published, non-trashed forms are readable by visitors so a public share link
-- can render the form (and its blocks).
create policy "forms: published forms are publicly readable"
  on public.forms for select to anon, authenticated
  using (status = 'published' and deleted_at is null);

create policy "forms: editors can create forms in their workspace"
  on public.forms for insert to authenticated
  with check (private.can_edit_workspace(workspace_id));

create policy "forms: editors can update forms"
  on public.forms for update to authenticated
  using (private.can_edit_workspace(workspace_id))
  with check (private.can_edit_workspace(workspace_id));

create policy "forms: admins can permanently delete forms"
  on public.forms for delete to authenticated
  using (private.is_workspace_admin(workspace_id));

-- ============================================================================
-- form_blocks
-- ============================================================================
create policy "form_blocks: members can view blocks of workspace forms"
  on public.form_blocks for select to authenticated
  using (private.can_access_form(form_id));

create policy "form_blocks: blocks of published forms are publicly readable"
  on public.form_blocks for select to anon, authenticated
  using (private.form_accepts_submissions(form_id));

create policy "form_blocks: editors can add blocks"
  on public.form_blocks for insert to authenticated
  with check (private.can_edit_form(form_id));

create policy "form_blocks: editors can update blocks"
  on public.form_blocks for update to authenticated
  using (private.can_edit_form(form_id))
  with check (private.can_edit_form(form_id));

create policy "form_blocks: editors can delete blocks"
  on public.form_blocks for delete to authenticated
  using (private.can_edit_form(form_id));

-- ============================================================================
-- form_views (anonymous view tracking)
-- ============================================================================
create policy "form_views: anyone can record a view on a published form"
  on public.form_views for insert to anon, authenticated
  with check (private.form_accepts_submissions(form_id));

create policy "form_views: members can read views of workspace forms"
  on public.form_views for select to authenticated
  using (private.can_access_form(form_id));

-- ============================================================================
-- submissions
-- ============================================================================
create policy "submissions: members can view submissions of workspace forms"
  on public.submissions for select to authenticated
  using (private.can_access_form(form_id));

create policy "submissions: editors can insert submissions"
  on public.submissions for insert to authenticated
  with check (private.can_edit_form(form_id));

create policy "submissions: editors can update submissions"
  on public.submissions for update to authenticated
  using (private.can_edit_form(form_id))
  with check (private.can_edit_form(form_id));

create policy "submissions: editors can delete submissions"
  on public.submissions for delete to authenticated
  using (private.can_edit_form(form_id));

-- ============================================================================
-- submission_answers
-- ============================================================================
create policy "submission_answers: members can view answers of workspace forms"
  on public.submission_answers for select to authenticated
  using (private.can_access_submission(submission_id));

create policy "submission_answers: editors can add answers"
  on public.submission_answers for insert to authenticated
  with check (private.can_edit_submission(submission_id));

create policy "submission_answers: editors can update answers"
  on public.submission_answers for update to authenticated
  using (private.can_edit_submission(submission_id))
  with check (private.can_edit_submission(submission_id));

create policy "submission_answers: editors can delete answers"
  on public.submission_answers for delete to authenticated
  using (private.can_edit_submission(submission_id));

-- ============================================================================
-- Public content catalogs (read-only; manage with service_role / SQL editor)
-- ============================================================================
create policy "templates: published templates are public"
  on public.templates for select to anon, authenticated
  using (is_published);

create policy "changelog_entries: published entries are public"
  on public.changelog_entries for select to anon, authenticated
  using (is_published);

create policy "help_guides: published guides are public"
  on public.help_guides for select to anon, authenticated
  using (is_published);

-- ============================================================================
-- feature_requests
-- ============================================================================
create policy "feature_requests: anyone can view requests"
  on public.feature_requests for select to anon, authenticated
  using (true);

create policy "feature_requests: signed-in users can submit requests"
  on public.feature_requests for insert to authenticated
  with check (author_id = auth.uid());

create policy "feature_requests: authors can edit their own requests"
  on public.feature_requests for update to authenticated
  using (author_id = auth.uid())
  with check (author_id = auth.uid());

create policy "feature_requests: authors can delete their own requests"
  on public.feature_requests for delete to authenticated
  using (author_id = auth.uid());

-- ============================================================================
-- feature_request_votes
-- ============================================================================
create policy "feature_request_votes: anyone can view votes"
  on public.feature_request_votes for select to anon, authenticated
  using (true);

create policy "feature_request_votes: users can vote as themselves"
  on public.feature_request_votes for insert to authenticated
  with check (user_id = auth.uid());

create policy "feature_request_votes: users can remove their own vote"
  on public.feature_request_votes for delete to authenticated
  using (user_id = auth.uid());

-- ============================================================================
-- feature_request_comments
-- ============================================================================
create policy "feature_request_comments: anyone can view comments"
  on public.feature_request_comments for select to anon, authenticated
  using (true);

create policy "feature_request_comments: signed-in users can comment as themselves"
  on public.feature_request_comments for insert to authenticated
  with check (author_id = auth.uid());

create policy "feature_request_comments: authors can edit their own comments"
  on public.feature_request_comments for update to authenticated
  using (author_id = auth.uid())
  with check (author_id = auth.uid());

create policy "feature_request_comments: authors can delete their own comments"
  on public.feature_request_comments for delete to authenticated
  using (author_id = auth.uid());

-- ============================================================================
-- contact_messages
-- ============================================================================
create policy "contact_messages: anyone can send a support message"
  on public.contact_messages for insert to anon, authenticated
  with check (user_id is null or user_id = auth.uid());

create policy "contact_messages: signed-in users can view their own messages"
  on public.contact_messages for select to authenticated
  using (user_id = auth.uid());

-- ============================================================================
-- Table & sequence privileges (defense in depth on top of RLS)
-- ============================================================================
revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;

-- Signed-in users
grant select, insert, update, delete on
  public.workspaces,
  public.workspace_members,
  public.workspace_invitations,
  public.domains,
  public.forms,
  public.form_blocks,
  public.submissions,
  public.submission_answers
to authenticated;

grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.form_views to authenticated;
grant select on public.templates, public.changelog_entries, public.help_guides to authenticated;

grant select, insert, update, delete on
  public.feature_requests,
  public.feature_request_votes,
  public.feature_request_comments
to authenticated;

grant insert, select on public.contact_messages to authenticated;

grant usage, select on all sequences in schema public to authenticated;

-- Anonymous visitors (public share links, embeds, public catalogs)
grant select on public.forms, public.form_blocks to anon;
grant insert on public.form_views to anon;
grant select on public.templates, public.changelog_entries, public.help_guides to anon;
grant select on public.feature_requests, public.feature_request_votes, public.feature_request_comments to anon;
grant insert on public.contact_messages to anon;
grant usage, select on all sequences in schema public to anon;
