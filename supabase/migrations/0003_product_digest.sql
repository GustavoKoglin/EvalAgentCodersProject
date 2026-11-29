create table project_eval.product_digests (
  product text primary key,
  review_count integer not null,
  digest text not null,
  generated_at timestamptz not null default now()
);

do $$
begin
  if exists (select 1 from pg_roles where rolname='ressonar_signup') then
    grant select, insert, update on project_eval.product_digests to ressonar_signup;
  end if;
end
$$;
