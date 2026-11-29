alter table public.accounts add column google_subject text unique;
alter table public.accounts alter column password_hash drop not null;
alter table public.accounts add check (password_hash is not null or google_subject is not null);

create table project_eval.sessions (
  token_hash text primary key, account_id text not null references public.accounts(id) on delete cascade,
  expires_at timestamptz not null default now() + interval '7 days'
);
create function project_eval.password_login(address text) returns table(id text,password_hash text)
language sql stable security definer set search_path='' as $$
 select a.id,a.password_hash from public.accounts a where a.email=address and a.is_active;
$$;
create function project_eval.google_login(subject text,address text,given text,family text,new_id text)
returns text language plpgsql security definer set search_path='' as $$
declare account text;
begin
 insert into public.accounts(id,first_name,last_name,email,google_subject)
 values(new_id,given,family,address,subject) on conflict do nothing;
 select id into account from public.accounts where google_subject=subject and is_active;
 return account;
end $$;
create function project_eval.session_user(digest text) returns table(id text,first_name text)
language sql stable security definer set search_path='' as $$
 select a.id,a.first_name from project_eval.sessions s join public.accounts a on a.id=s.account_id
 where s.token_hash=digest and s.expires_at>now() and a.is_active;
$$;
revoke all on function project_eval.password_login(text), project_eval.google_login(text,text,text,text,text), project_eval.session_user(text) from public;
do $$ begin
 if exists(select 1 from pg_roles where rolname='ressonar_signup') then
 grant execute on function project_eval.password_login(text), project_eval.google_login(text,text,text,text,text), project_eval.session_user(text) to ressonar_signup;
 grant insert, delete on project_eval.sessions to ressonar_signup;
 grant select(token_hash) on project_eval.sessions to ressonar_signup;
 end if;
end $$;
