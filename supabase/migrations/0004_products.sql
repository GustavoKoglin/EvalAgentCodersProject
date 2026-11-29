create table project_eval.products (
  id text primary key,
  name text not null check (length(trim(name)) between 2 and 120)
);
create unique index products_name_unique on project_eval.products(lower(name));
insert into project_eval.products values ('fones-sem-fio','Fones de ouvido sem fio');
alter table project_eval.feedback drop constraint feedback_product_check;
alter table project_eval.feedback add foreign key (product) references project_eval.products(id);
alter table project_eval.product_digests add foreign key (product) references project_eval.products(id);
do $$ begin
  if exists (select 1 from pg_roles where rolname='ressonar_signup') then
    grant select, insert on project_eval.products to ressonar_signup;
  end if;
end $$;
