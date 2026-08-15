-- Add the reusable sample wedding to an existing multi-tenant database.
-- This migration is idempotent and does not modify other weddings.

insert into public.weddings (
  slug,
  couple_names,
  wedding_date,
  template_id,
  status
) values (
  'sample-wedding',
  'Bride & Groom',
  '2027-12-18T15:00:00+08:00'::timestamptz,
  'elegant-floral',
  'active'
)
on conflict (slug) do update
set couple_names = excluded.couple_names,
    wedding_date = excluded.wedding_date,
    template_id = excluded.template_id,
    status = excluded.status,
    updated_at = now();
