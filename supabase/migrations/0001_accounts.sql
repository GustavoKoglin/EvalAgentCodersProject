create table public.accounts (
  id text primary key,
  first_name text not null check (length(trim(first_name)) between 1 and 100),
  last_name text not null check (length(trim(last_name)) between 1 and 100),
  email text not null unique check (email = lower(trim(email)) and length(email) between 1 and 254),
  password_hash text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.accounts enable row level security;
revoke all on public.accounts from public;

-- O Supabase também concede privilégios por papel na criação de tabelas.
do $$
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    revoke all on public.accounts from anon;
  end if;
  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    revoke all on public.accounts from authenticated;
  end if;
end
$$;
