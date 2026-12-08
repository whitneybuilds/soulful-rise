-- Soulful Rise: Rachel's teachings and fair-use counts.
-- Row level security is on with no policies, so the app can't read or write
-- these tables directly. Only the server functions (service role) can.
-- People's own words are never stored.

create table if not exists public.teachings (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  title text not null check (char_length(title) between 1 and 200),
  body text not null check (char_length(body) between 1 and 8000),
  topic text,
  source text not null default 'written' check (source in ('voice', 'written', 'correction'))
);

create table if not exists public.usage (
  device_id text not null,
  day date not null default current_date,
  count int not null default 0,
  primary key (device_id, day)
);

alter table public.teachings enable row level security;
alter table public.usage enable row level security;

-- Adds one to today's count for a phone and returns the new total.
create or replace function public.bump_usage(p_device text)
returns int
language sql
security definer
set search_path = public
as $$
  insert into public.usage (device_id, day, count)
  values (p_device, current_date, 1)
  on conflict (device_id, day) do update set count = public.usage.count + 1
  returning count;
$$;

revoke all on function public.bump_usage(text) from public, anon, authenticated;
grant execute on function public.bump_usage(text) to service_role;
