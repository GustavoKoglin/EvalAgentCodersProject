create function project_eval.link_google(account_id text, address text, subject text, expected_hash text)
returns boolean language sql security definer set search_path = '' as $$
  with linked as (
    update public.accounts
    set google_subject = subject, updated_at = now()
    where id = account_id and email = address and password_hash = expected_hash
      and is_active and (google_subject is null or google_subject = subject)
    returning 1
  )
  select exists(select 1 from linked);
$$;

revoke all on function project_eval.link_google(text,text,text,text) from public;
do $$ begin
  if exists(select 1 from pg_roles where rolname = 'ressonar_signup') then
    grant execute on function project_eval.link_google(text,text,text,text) to ressonar_signup;
  end if;
end $$;
