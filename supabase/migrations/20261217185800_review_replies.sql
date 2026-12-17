alter table public.reviews
  add column if not exists reply_body text,
  add column if not exists reply_status text check (reply_status is null or reply_status in ('draft', 'approved', 'rejected')),
  add column if not exists reply_approved_at timestamptz,
  add column if not exists reply_approved_by uuid;
