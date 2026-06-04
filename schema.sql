create extension if not exists "pgcrypto";

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  event_name text not null,
  event_date date,
  venue text,
  created_at timestamptz not null default now()
);

insert into public.events (id, event_name, event_date, venue)
values ('00000000-0000-0000-0000-000000000001', 'Demo Event', current_date, 'Demo Venue')
on conflict (id) do nothing;

create table if not exists public.attendees (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  first_name text,
  last_name text,
  full_name text not null,
  email text,
  ticket_type text,
  booking_reference text,
  checked_in boolean not null default false,
  checked_in_at timestamptz,
  checked_in_by uuid,
  source text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(event_id, email)
);

create index if not exists attendees_event_idx on public.attendees(event_id);
create index if not exists attendees_status_idx on public.attendees(event_id, checked_in);
create index if not exists attendees_ticket_idx on public.attendees(event_id, ticket_type);
create index if not exists attendees_reference_idx on public.attendees(event_id, booking_reference);

create table if not exists public.check_in_logs (
  id uuid primary key default gen_random_uuid(),
  attendee_id uuid not null references public.attendees(id) on delete cascade,
  event_id uuid not null references public.events(id) on delete cascade,
  checked_in_at timestamptz not null,
  synced_at timestamptz default now(),
  checked_in_by uuid,
  device_id text not null,
  check_in_method text not null default 'search',
  sync_status text not null default 'synced',
  offline_created boolean not null default false,
  duplicate_attempt boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists checkin_logs_attendee_idx on public.check_in_logs(attendee_id);
create index if not exists checkin_logs_event_idx on public.check_in_logs(event_id);

create or replace function public.check_in_attendee(
  p_attendee_id uuid,
  p_checked_in_by uuid,
  p_device_id text,
  p_check_in_method text,
  p_checked_in_at timestamptz
)
returns jsonb
language plpgsql
security definer
as $$
declare
  attendee_row public.attendees%rowtype;
  duplicate boolean := false;
begin
  select * into attendee_row
  from public.attendees
  where id = p_attendee_id
  for update;

  if not found then
    raise exception 'Attendee not found';
  end if;

  if attendee_row.checked_in = true then
    duplicate := true;
  else
    update public.attendees
    set checked_in = true,
        checked_in_at = p_checked_in_at,
        checked_in_by = p_checked_in_by,
        updated_at = now()
    where id = p_attendee_id;
  end if;

  insert into public.check_in_logs (
    attendee_id,
    event_id,
    checked_in_at,
    synced_at,
    checked_in_by,
    device_id,
    check_in_method,
    sync_status,
    offline_created,
    duplicate_attempt
  ) values (
    p_attendee_id,
    attendee_row.event_id,
    p_checked_in_at,
    now(),
    p_checked_in_by,
    p_device_id,
    p_check_in_method,
    'synced',
    false,
    duplicate
  );

  return jsonb_build_object('success', true, 'duplicate_attempt', duplicate);
end;
$$;

alter table public.events enable row level security;
alter table public.attendees enable row level security;
alter table public.check_in_logs enable row level security;

-- Starter permissive policies for development only.
-- Tighten these before a live event by requiring authenticated users and role checks.
create policy "dev read events" on public.events for select using (true);
create policy "dev insert events" on public.events for insert with check (true);
create policy "dev read attendees" on public.attendees for select using (true);
create policy "dev insert attendees" on public.attendees for insert with check (true);
create policy "dev update attendees" on public.attendees for update using (true);
create policy "dev read logs" on public.check_in_logs for select using (true);
create policy "dev insert logs" on public.check_in_logs for insert with check (true);
