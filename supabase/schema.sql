-- ZAKARY GRD shared state table
-- Run this script once in Supabase SQL Editor for project HENKEL-ZAKARY-GRD.
create table if not exists public.zakary_app_state (
  id text primary key check (id = 'henkel-main'),
  payload jsonb not null default '{"contracts":[],"records":[],"sphera":[]}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.zakary_app_state enable row level security;
revoke all on public.zakary_app_state from anon;
grant select, insert, update on public.zakary_app_state to authenticated;
drop policy if exists "zakary members can read shared state" on public.zakary_app_state;
drop policy if exists "zakary members can insert shared state" on public.zakary_app_state;
drop policy if exists "zakary members can update shared state" on public.zakary_app_state;
create policy "zakary members can read shared state"
on public.zakary_app_state for select to authenticated using (auth.uid() is not null);
create policy "zakary members can insert shared state"
on public.zakary_app_state for insert to authenticated with check (auth.uid() is not null);
create policy "zakary members can update shared state"
on public.zakary_app_state for update to authenticated using (auth.uid() is not null) with check (auth.uid() is not null);
