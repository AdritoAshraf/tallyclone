-- TallyClone: domain enums
-- Created: 2026-12-28
-- Every enum maps to a status/label rendered by the UI in lib/mock-data.ts.

-- Workspace & membership
create type public.workspace_role as enum ('owner', 'admin', 'editor', 'viewer');
create type public.member_status as enum ('active', 'suspended');
create type public.invitation_status as enum ('pending', 'accepted', 'revoked', 'expired');
create type public.plan_tier as enum ('free', 'pro');

-- Forms
create type public.form_status as enum ('draft', 'published', 'closed');

create type public.block_type as enum (
  'short_answer',
  'long_text',
  'email',
  'number',
  'phone',
  'url',
  'date',
  'date_range',
  'multiple_choice',
  'checkboxes',
  'dropdown',
  'rating',
  'file_upload',
  'hidden_field',
  'calculator',
  'statement'
);

-- Domains
create type public.domain_status as enum ('active', 'pending_dns', 'action_required');
create type public.ssl_status as enum ('issued', 'pending');

-- Public content catalogs
create type public.template_category as enum (
  'feedback',
  'registration',
  'order',
  'application',
  'survey',
  'contact'
);
create type public.template_accent as enum ('violet', 'blue', 'pink', 'amber', 'emerald', 'slate');
create type public.change_tag as enum ('new', 'improved', 'fixed');

create type public.guide_category as enum (
  'getting_started',
  'form_builder',
  'sharing_publishing',
  'integrations'
);

-- Feature requests
create type public.feature_category as enum (
  'form_builder',
  'input_type',
  'dashboard',
  'integrations'
);
create type public.feature_status as enum ('shipped', 'in_progress', 'planned', 'under_review');

-- Support
create type public.contact_topic as enum ('technical_issue', 'billing', 'feature_request', 'other');
create type public.contact_status as enum ('open', 'resolved', 'closed');
