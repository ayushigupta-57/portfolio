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
