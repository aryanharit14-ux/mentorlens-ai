create table public.reviews (
 owner uuid not null references auth.users on delete cascade,
 version text not null check (length(version)<=80),
 problem text not null check (length(problem)<=80),
 choice smallint not null check(choice between 0 and 2),
 scores jsonb not null check (jsonb_array_length(scores)=2 and pg_column_size(scores)<1024),
 primary key(owner,version,problem)
);
alter table public.reviews enable row level security;
grant select,insert on public.reviews to authenticated;
create policy read_own on public.reviews for select to authenticated using (owner=auth.uid());
create policy submit_own on public.reviews for insert to authenticated with check (owner=auth.uid());
