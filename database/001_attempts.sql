create table public.attempts (
 id uuid primary key,
 owner uuid not null references auth.users on delete cascade,
 problem text not null check (length(problem) between 1 and 80),
 passed boolean not null,
 hints smallint not null check (hints between 0 and 4),
 created_at timestamptz not null default now()
);
create index attempts_owner_recent on public.attempts(owner,created_at desc);
alter table public.attempts enable row level security;
grant select,insert,delete on public.attempts to authenticated;
create policy own_history on public.attempts for all to authenticated
 using (auth.uid() = owner) with check (auth.uid() = owner);
