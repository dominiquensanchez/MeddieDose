-- Dose logs: what the person did with each dose.
--
-- Scheduled and every-few-hours doses have a planned time (scheduled_for). There is at
-- most one log per med per planned time; its status can move between later, taken and
-- skipped, and Undo deletes it.
-- As-needed doses have no planned time (scheduled_for is null): each "I took it" is
-- its own row, with the time it was taken.
--
-- When someone logs an as-needed dose against the label's minimum gap or daily maximum,
-- the app warns them; if they log it anyway, the reason is kept (override_reason).

create table public.dose_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  medication_id uuid not null,
  -- The planned date and time of the dose, or null for an as-needed dose.
  scheduled_for timestamptz,
  status text not null check (status in ('taken', 'later', 'skipped')),
  -- When it was actually taken (taken only).
  taken_at timestamptz,
  quantity numeric(6, 2) check (quantity is null or quantity > 0),
  -- Later: when to look again.
  later_until timestamptz,
  skip_reason text check (skip_reason is null or char_length(skip_reason) <= 120),
  -- Set when the person logged an as-needed dose despite a too-soon or daily-maximum alert.
  override_reason text check (override_reason is null or char_length(override_reason) <= 200),
  -- How it was logged: tapped in the app, or (later) scanned from a pharmacy pack.
  source text not null default 'app' check (source in ('app', 'scan')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (medication_id, user_id) references public.medications (id, user_id) on delete cascade,
  -- One log per planned dose. (As-needed rows have a null time, and nulls never clash.)
  unique (medication_id, scheduled_for),
  check (status <> 'taken' or taken_at is not null),
  check (status <> 'later' or later_until is not null),
  check (scheduled_for is not null or status = 'taken')
);

comment on table public.dose_logs is 'Taken, later and skipped doses. As-needed doses have no scheduled_for.';

create index dose_logs_user_scheduled_idx on public.dose_logs (user_id, scheduled_for);
create index dose_logs_user_taken_idx on public.dose_logs (user_id, taken_at);
create index dose_logs_medication_idx on public.dose_logs (medication_id, taken_at desc);

create trigger dose_logs_set_updated_at
before update on public.dose_logs
for each row execute function public.set_updated_at();

alter table public.dose_logs enable row level security;

create policy "Read own dose logs" on public.dose_logs
  for select to authenticated using (user_id = (select auth.uid()));
create policy "Add own dose logs" on public.dose_logs
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "Change own dose logs" on public.dose_logs
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "Remove own dose logs" on public.dose_logs
  for delete to authenticated using (user_id = (select auth.uid()));

revoke all on public.dose_logs from anon;
grant select, insert, update, delete on public.dose_logs to authenticated;
