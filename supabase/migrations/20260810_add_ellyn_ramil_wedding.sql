-- Add Ellyn & Ramil to an existing multi-tenant wedding database.
-- This migration is idempotent and does not modify other weddings.

insert into public.weddings (
  slug,
  couple_names,
  wedding_date,
  template_id,
  status
) values (
  'ellyn-and-ramil',
  'Ellyn & Ramil',
  '2027-05-22T15:00:00+08:00'::timestamptz,
  'elegant-floral',
  'active'
)
on conflict (slug) do update
set couple_names = excluded.couple_names,
    wedding_date = excluded.wedding_date,
    template_id = excluded.template_id,
    status = excluded.status,
    updated_at = now();

