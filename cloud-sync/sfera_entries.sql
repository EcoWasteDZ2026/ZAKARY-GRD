-- Sphera register for HENKEL ZAKARY GRD
-- Run once in Supabase SQL Editor. Uses the existing authenticated user model.
create extension if not exists pgcrypto;
create table if not exists public.sfera_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  event_date date not null,
  category text not null check (category in (
    'Production waste',
    'Obsolete - Non-Production waste',
    'Municipal waste',
    'Construction waste',
    'HQR',
    'Reused Waste'
  )),
  waste_item text not null,
  quantity numeric(14,3) not null check (quantity > 0),
  unit text not null default 'kg',
  handling_method text not null,
  notes text,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
alter table public.sfera_entries enable row level security;
drop policy if exists "Users manage own Sphera entries" on public.sfera_entries;
create policy "Users manage own Sphera entries"
on public.sfera_entries
for all
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);
create index if not exists sfera_entries_user_date_idx
on public.sfera_entries(user_id, event_date desc);


-- Include Sphera changes in the same protected audit trail as the other registers.
-- Run cloud-sync/schema.sql first so public.log_henkel_change() exists.
drop trigger if exists audit_sfera_entries on public.sfera_entries;
create trigger audit_sfera_entries
after insert or update or delete on public.sfera_entries
for each row execute function public.log_henkel_change();
