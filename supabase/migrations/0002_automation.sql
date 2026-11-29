-- Schema privado, fora da API REST pública do Supabase.
create table project_eval.feedback (
  id uuid primary key,
  product text not null check (product = 'fones-sem-fio'),
  rating smallint not null check (rating between 1 and 5),
  comment text not null check (char_length(trim(comment)) between 3 and 500),
  created_at timestamptz not null default now()
);
create index feedback_product_created on project_eval.feedback(product, created_at desc);
create index accounts_created_at on public.accounts(created_at);

create table project_eval.daily_reports (
  day date primary key,
  registrations integer not null,
  generated_at timestamptz not null default now()
);

-- A aplicação recebe apenas a contagem agregada das contas.
create function project_eval.refresh_registrations(report_day date)
returns integer language sql security definer set search_path = '' as $$
  insert into project_eval.daily_reports(day, registrations)
  select report_day, count(*)::integer from public.accounts
  where created_at >= report_day::timestamp at time zone 'UTC'
    and created_at < (report_day + 1)::timestamp at time zone 'UTC'
  on conflict (day) do update set registrations = excluded.registrations, generated_at = now()
  returning registrations;
$$;
revoke all on function project_eval.refresh_registrations(date) from public;
revoke all on schema project_eval from public;
do $$
begin
  if exists (select 1 from pg_roles where rolname='ressonar_signup') then
    grant usage on schema project_eval to ressonar_signup;
    grant select, insert on project_eval.feedback to ressonar_signup;
    grant select on project_eval.daily_reports to ressonar_signup;
    grant execute on function project_eval.refresh_registrations(date) to ressonar_signup;
  end if;
end
$$;
