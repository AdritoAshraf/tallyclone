-- TallyClone: tables, constraints, relationships and indexes
-- Created: 2026-12-28

-- ============================================================================
-- Profiles (1:1 with auth.users)
-- ============================================================================
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '' check (char_length(full_name) <= 120),
  email text not null check (email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  avatar_url text,
  language text not null default 'English' check (char_length(language) <= 40),
  notification_new_submissions boolean not null default true,
  notification_mentions boolean not null default true,
  notification_weekly_digest boolean not null default true,
  notification_product_updates boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.profiles is 'App-level user profile and notification preferences (Settings → Profile / Notifications).';

-- ============================================================================
-- Workspaces & membership
-- ============================================================================
create table public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 1 and 120),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 60),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  plan public.plan_tier not null default 'free',
  show_branding boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.workspaces is 'Workspaces (e.g. "My workspace"). Each user may own several; membership is tracked in workspace_members.';

create index workspaces_owner_id_idx on public.workspaces (owner_id);

create table public.workspace_members (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role public.workspace_role not null default 'editor',
  status public.member_status not null default 'active',
  last_active_at timestamptz not null default now(),
  joined_at timestamptz not null default now(),
  constraint workspace_members_workspace_user_key unique (workspace_id, user_id)
);

comment on table public.workspace_members is 'Members of a workspace and their role (Members page, role permissions).';

create index workspace_members_user_id_idx on public.workspace_members (user_id);
create index workspace_members_workspace_id_role_idx on public.workspace_members (workspace_id, role);

create table public.workspace_invitations (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  email text not null check (email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  role public.workspace_role not null default 'editor' check (role in ('admin', 'editor', 'viewer')),
  token uuid not null unique default gen_random_uuid(),
  status public.invitation_status not null default 'pending',
  invited_by uuid references public.profiles (id) on delete set null,
  expires_at timestamptz not null default (now() + interval '7 days'),
  accepted_at timestamptz,
  created_at timestamptz not null default now()
);

comment on table public.workspace_invitations is 'Pending email invitations (Members → Pending invitations). Accepted via public.accept_workspace_invitation(token).';

create index workspace_invitations_workspace_id_idx on public.workspace_invitations (workspace_id);
create index workspace_invitations_email_idx on public.workspace_invitations (lower(email));
-- Only one open invitation per email address per workspace.
create unique index workspace_invitations_pending_unique_idx
  on public.workspace_invitations (workspace_id, lower(email))
  where status = 'pending';

-- ============================================================================
-- Custom domains (Domains page)
-- ============================================================================
create table public.domains (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  domain text not null unique check (
    char_length(domain) <= 253
    and domain ~ '^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$'
  ),
  status public.domain_status not null default 'pending_dns',
  ssl_status public.ssl_status not null default 'pending',
  verification_token uuid not null default gen_random_uuid(),
  added_at timestamptz not null default now(),
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Target for the composite FK on forms so a form can only use a domain from
  -- its own workspace.
  constraint domains_id_workspace_key unique (id, workspace_id)
);

comment on table public.domains is 'Custom domains connected to a workspace. CNAME target is cname.tally.so; verified_at is set when DNS + SSL are active.';

create index domains_workspace_id_idx on public.domains (workspace_id);

-- ============================================================================
-- Forms, blocks, views (Dashboard, Builder, Share, Settings, Trash)
-- ============================================================================
create table public.forms (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  owner_id uuid references public.profiles (id) on delete set null,
  name text not null default 'Untitled' check (char_length(trim(name)) between 1 and 200),
  description text,
  status public.form_status not null default 'draft',
  share_slug text not null unique default lower(substr(md5(gen_random_uuid()::text), 1, 8))
    check (share_slug ~ '^[a-z0-9]{6,12}$'),
  custom_domain_id uuid,
  redirect_url text check (redirect_url is null or redirect_url ~* '^https?://'),
  notify_on_submission boolean not null default true,
  published_at timestamptz,
  -- Soft delete: rows with deleted_at set are shown on the Trash page and are
  -- excluded from public access. Purged permanently after 30 days.
  deleted_at timestamptz,
  deleted_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- A form can only use a domain that belongs to the same workspace.
  constraint forms_custom_domain_fkey foreign key (custom_domain_id, workspace_id)
    references public.domains (id, workspace_id) on delete set null (custom_domain_id)
);

comment on table public.forms is 'Forms. Trash = soft delete via deleted_at; closing a form = status ''closed''; publishing sets status ''published'' + published_at.';

create index forms_workspace_id_idx on public.forms (workspace_id) where deleted_at is null;
create index forms_workspace_id_trashed_idx on public.forms (workspace_id) where deleted_at is not null;
create index forms_owner_id_idx on public.forms (owner_id);
create index forms_custom_domain_id_idx on public.forms (custom_domain_id);
create index forms_published_idx on public.forms (status, published_at desc) where deleted_at is null;

create table public.form_blocks (
  id uuid primary key default gen_random_uuid(),
  form_id uuid not null references public.forms (id) on delete cascade,
  type public.block_type not null default 'short_answer',
  title text not null default '' check (char_length(title) <= 300),
  description text check (char_length(description) <= 5000),
  placeholder text check (char_length(placeholder) <= 300),
  required boolean not null default false,
  position integer not null default 0 check (position >= 0),
  -- Answer choices for choice-based blocks: [{ "id": "...", "label": "..." }]
  options jsonb not null default '[]'::jsonb check (jsonb_typeof(options) = 'array'),
  -- Block-specific settings: conditional logic rules, calculator expression,
  -- display formatting, hidden-field source, etc.
  config jsonb not null default '{}'::jsonb check (jsonb_typeof(config) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.form_blocks is 'Questions and content blocks of a form (builder). config stores logic rules, calculator expressions and hidden-field settings.';

create index form_blocks_form_id_position_idx on public.form_blocks (form_id, position);
create index form_blocks_type_idx on public.form_blocks (type);

create table public.form_views (
  id bigint generated always as identity primary key,
  form_id uuid not null references public.forms (id) on delete cascade,
  visitor_id text check (visitor_id is null or char_length(visitor_id) <= 100),
  referrer text check (referrer is null or char_length(referrer) <= 2000),
  viewed_at timestamptz not null default now()
);

comment on table public.form_views is 'Anonymous page views of a published form (Dashboard views metric). One row per view.';

create index form_views_form_id_viewed_at_idx on public.form_views (form_id, viewed_at desc);

-- ============================================================================
-- Submissions & answers (Submissions tab, Summary metrics, exports)
-- ============================================================================
create table public.submissions (
  id uuid primary key default gen_random_uuid(),
  form_id uuid not null references public.forms (id) on delete cascade,
  respondent_id uuid references public.profiles (id) on delete set null,
  -- Secret token emailed/linked to resume a partial submission (Pro: save & resume).
  resume_token uuid not null unique default gen_random_uuid(),
  completed boolean not null default false,
  started_at timestamptz not null default now(),
  submitted_at timestamptz,
  -- Client metadata such as user agent or UTM values captured alongside answers.
  metadata jsonb not null default '{}'::jsonb check (jsonb_typeof(metadata) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint submissions_completed_requires_submitted_at check (
    (completed and submitted_at is not null) or (not completed and submitted_at is null)
  )
);

comment on table public.submissions is 'Form submissions. Anonymous writes go through public.submit_form / public.save_partial_submission.';

create index submissions_form_id_submitted_at_idx on public.submissions (form_id, submitted_at desc) where completed;
create index submissions_form_id_incomplete_idx on public.submissions (form_id) where not completed;
create index submissions_respondent_id_idx on public.submissions (respondent_id);

create table public.submission_answers (
  id bigint generated always as identity primary key,
  submission_id uuid not null references public.submissions (id) on delete cascade,
  block_id uuid not null references public.form_blocks (id) on delete cascade,
  value jsonb not null default 'null'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint submission_answers_submission_block_key unique (submission_id, block_id)
);

comment on table public.submission_answers is 'One answer per block per submission. value is JSON so every block type (string, number, array, file metadata) fits.';

create index submission_answers_block_id_idx on public.submission_answers (block_id);

-- ============================================================================
-- Public content catalogs (Templates, What''s new, Help center / guides)
-- ============================================================================
create table public.templates (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (char_length(title) between 1 and 120),
  description text not null default '',
  category public.template_category not null,
  accent public.template_accent not null default 'slate',
  fields_count integer not null default 0 check (fields_count >= 0),
  uses_count integer not null default 0 check (uses_count >= 0),
  -- Starter blocks copied into a new form: [{ "type": "...", "title": "...", ... }]
  definition jsonb not null default '[]'::jsonb check (jsonb_typeof(definition) = 'array'),
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.templates is 'Template gallery (Templates page). Public read-only catalog.';

create index templates_category_idx on public.templates (category) where is_published;
create index templates_uses_count_idx on public.templates (uses_count desc) where is_published;

create table public.changelog_entries (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 160),
  description text not null default '',
  tag public.change_tag not null default 'new',
  highlights text[] not null default '{}',
  published_at timestamptz not null default now(),
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.changelog_entries is 'What''s new changelog entries. Public read-only catalog.';

create index changelog_entries_published_at_idx on public.changelog_entries (published_at desc) where is_published;

create table public.help_guides (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (char_length(title) between 1 and 160),
  excerpt text not null default '',
  category public.guide_category not null,
  read_time text not null default '3 min read',
  popular boolean not null default false,
  -- [{ "heading": "...", "paragraphs": ["..."], "steps": ["..."], "tip": "..." }]
  sections jsonb not null default '[]'::jsonb check (jsonb_typeof(sections) = 'array'),
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.help_guides is 'Help center / how-to guides. Public read-only catalog; categories power the Help center topics.';

create index help_guides_category_idx on public.help_guides (category) where is_published;
create index help_guides_popular_idx on public.help_guides (popular) where is_published and popular;

-- ============================================================================
-- Feature requests & votes (Feature requests page, Roadmap)
-- ============================================================================
create table public.feature_requests (
  id uuid primary key default gen_random_uuid(),
  author_id uuid references public.profiles (id) on delete set null,
  title text not null check (char_length(trim(title)) between 3 and 160),
  description text not null default '' check (char_length(description) <= 5000),
  category public.feature_category not null,
  status public.feature_status not null default 'under_review',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.feature_requests is 'Community feature requests with moderation status. Vote and comment counts are derived from the child tables.';

create index feature_requests_status_idx on public.feature_requests (status);
create index feature_requests_category_idx on public.feature_requests (category);
create index feature_requests_author_id_idx on public.feature_requests (author_id);
create index feature_requests_created_at_idx on public.feature_requests (created_at desc);

create table public.feature_request_votes (
  request_id uuid not null references public.feature_requests (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (request_id, user_id)
);

comment on table public.feature_request_votes is 'One upvote per user per request (composite PK enforces uniqueness).';

create index feature_request_votes_user_id_idx on public.feature_request_votes (user_id);

create table public.feature_request_comments (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.feature_requests (id) on delete cascade,
  author_id uuid references public.profiles (id) on delete set null,
  body text not null check (char_length(trim(body)) between 1 and 4000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.feature_request_comments is 'Threaded discussion under a feature request (comment count shown in the list).';

create index feature_request_comments_request_id_idx on public.feature_request_comments (request_id, created_at);
create index feature_request_comments_author_id_idx on public.feature_request_comments (author_id);

-- ============================================================================
-- Contact support (Contact support page)
-- ============================================================================
create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete set null,
  name text not null check (char_length(trim(name)) between 1 and 120),
  email text not null check (email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  topic public.contact_topic not null default 'other',
  message text not null check (char_length(trim(message)) between 10 and 5000),
  status public.contact_status not null default 'open',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.contact_messages is 'Messages submitted from the Contact support page. Readable only by their signed-in author (staff use service_role).';

create index contact_messages_user_id_idx on public.contact_messages (user_id);
create index contact_messages_status_created_at_idx on public.contact_messages (status, created_at desc);
