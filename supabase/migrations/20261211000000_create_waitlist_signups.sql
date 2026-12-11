create table public.waitlist_signups (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 120),
  specialty text check (specialty is null or char_length(specialty) <= 120),
  clinic text check (clinic is null or char_length(clinic) <= 160),
  phone text check (phone is null or char_length(phone) <= 40),
  email text not null
    check (email = lower(email))
    check (char_length(email) between 3 and 254)
    check (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$')
    unique,
  created_at timestamptz not null default now()
);

alter table public.waitlist_signups enable row level security;

revoke all on public.waitlist_signups from anon, authenticated;
grant insert on public.waitlist_signups to anon;

create policy "anon can join the waitlist"
  on public.waitlist_signups
  for insert
  to anon
  with check (true);
