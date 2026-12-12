begin;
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
create table public.hint_reservations (
 learner uuid not null references auth.users on delete cascade,
 rid uuid not null,
 day date not null default (now() at time zone 'utc')::date,
 cost integer not null check(cost>0),
 primary key(learner,rid)
);
alter table public.hint_reservations enable row level security;
create index reservations_day on public.hint_reservations(day,learner);
create function public.reserve_hint(learner uuid,rid uuid,daily integer,budget integer,cost integer)
returns boolean language plpgsql security invoker set search_path='' as $$
declare today date := (now() at time zone 'utc')::date;
begin
 perform pg_advisory_xact_lock(481885);
 if $5<=0 or (select count(*) from public.hint_reservations h where h.day=today and h.learner=$1)>=$3
 or (select coalesce(sum(h.cost),0) from public.hint_reservations h where h.day=today)+$5>$4 then return false; end if;
 insert into public.hint_reservations values ($1,$2,today,$5) on conflict do nothing;
 return found;
end $$;
revoke execute on function public.reserve_hint from public, anon, authenticated;
grant execute on function public.reserve_hint to service_role;
grant select,insert on public.hint_reservations to service_role;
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
commit;
