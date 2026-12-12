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
