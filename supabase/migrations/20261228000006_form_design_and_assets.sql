-- ============================================================================
-- 06 · Form branding (cover image, logo), design customization and storage
-- ----------------------------------------------------------------------------
-- Adds per-form branding fields and a public Storage bucket with RLS so
-- workspace editors can upload logos / cover images referenced by the form.
-- ============================================================================

alter table public.forms
  add column if not exists logo_url text,
  add column if not exists cover_url text,
  add column if not exists design jsonb not null default '{}'::jsonb;

alter table public.forms
  add constraint forms_logo_url_check
    check (logo_url is null or char_length(logo_url) between 1 and 1000),
  add constraint forms_cover_url_check
    check (cover_url is null or char_length(cover_url) between 1 and 1000),
  add constraint forms_design_object_check
    check (jsonb_typeof(design) = 'object');

comment on column public.forms.logo_url is
  'Public URL of the uploaded logo in Supabase Storage (bucket form-assets). NULL = no logo.';
comment on column public.forms.cover_url is
  'Public URL of the uploaded cover image in Supabase Storage (bucket form-assets). NULL = no cover.';
comment on column public.forms.design is
  'Per-form design tokens: accentColor, backgroundColor, textColor, font, buttonStyle, layout, coverHeight. Empty object = defaults.';

-- ============================================================================
-- Storage: public bucket for form logos and cover images
-- ============================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'form-assets',
  'form-assets',
  true,
  5242880,
  array['image/png', 'image/jpeg', 'image/webp', 'image/gif']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Assets are public-read because they render on anonymous public form pages.
create policy "form-assets: public read access"
  on storage.objects for select
  using (bucket_id = 'form-assets');

-- Writes are limited to workspace owners/admins/editors of the form the asset
-- belongs to. Object path convention: <workspace_id>/<form_id>/<kind>-<unique>.<ext>
create policy "form-assets: form editors can upload"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'form-assets'
    and private.can_edit_form(
      case
        when (storage.foldername(name))[2] ~*
          '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
        then ((storage.foldername(name))[2])::uuid
      end
    )
  );

create policy "form-assets: form editors can update"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'form-assets'
    and private.can_edit_form(
      case
        when (storage.foldername(name))[2] ~*
          '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
        then ((storage.foldername(name))[2])::uuid
      end
    )
  )
  with check (
    bucket_id = 'form-assets'
    and private.can_edit_form(
      case
        when (storage.foldername(name))[2] ~*
          '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
        then ((storage.foldername(name))[2])::uuid
      end
    )
  );

create policy "form-assets: form editors can delete"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'form-assets'
    and private.can_edit_form(
      case
        when (storage.foldername(name))[2] ~*
          '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
        then ((storage.foldername(name))[2])::uuid
      end
    )
  );
