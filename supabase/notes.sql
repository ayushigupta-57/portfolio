-- Private "Send a note to me" inbox.
-- Visitors can ADD a note; nobody can read notes except you (in the Supabase dashboard).
create table public.notes (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 100),
  email text not null check (char_length(email) between 3 and 200),
  message text not null check (char_length(message) between 1 and 2000)
);

alter table public.notes enable row level security;

create policy "Visitors can send a note"
  on public.notes for insert
  to anon
  with check (true);

-- No select/update/delete policies: notes are private to the dashboard.

grant insert on public.notes to anon;

-- Keep-alive: a tiny function the GitHub Action calls every 3 days, so the free
-- project counts as active. It touches the notes table but only ever returns true,
-- so it reveals nothing (not even how many notes there are).
create or replace function public.keepalive()
returns boolean
language sql
security definer
set search_path = public
as $$ select count(*) >= 0 from public.notes $$;

grant execute on function public.keepalive() to anon;

-- 2026-11-30: email is optional.
alter table public.notes alter column email drop not null;
alter table public.notes drop constraint if exists notes_email_check;
alter table public.notes add constraint notes_email_check
  check (email is null or char_length(email) between 3 and 200);

-- 2026-11-30: sandpit drawings sent from the homepage ("Send to me").
-- Stored as a JPEG data URL; visitors can add but never read.
create table if not exists public.drawings (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  image text not null check (image like 'data:image/%' and char_length(image) < 1500000)
);
alter table public.drawings enable row level security;
create policy "Visitors can send a drawing" on public.drawings for insert to anon with check (true);
grant insert on public.drawings to anon;

-- 2026-11-30: drawings now go to Storage as real image files (bucket "drawings").
insert into storage.buckets (id, name, public) values ('drawings', 'drawings', false) on conflict (id) do nothing;
create policy "Visitors can upload drawings" on storage.objects for insert to anon with check (bucket_id = 'drawings');
