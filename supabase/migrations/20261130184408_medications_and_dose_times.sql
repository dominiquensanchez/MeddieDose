-- MeddieDose: medications, each person's own dose times, and which meds go at which time.
--
-- Privacy model (applies to every table here):
--   * Row Level Security is on, and every row belongs to one person (user_id).
--   * Signed-in people can read and change only their own rows. Signed-out visitors
--     (the "anon" role) get no access at all.
--   * Tables are not exposed to the app until the explicit GRANTs at the bottom.

-- ---------------------------------------------------------------------------
-- Shared helper: keep updated_at current on every change.
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Dose times: the person's own named times of day ("Wake up · 7:00 AM").
-- ---------------------------------------------------------------------------
create table public.dose_times (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  label text not null check (char_length(btrim(label)) between 1 and 40),
  time_of_day time not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Lets other tables require that a dose time belongs to the same person.
  unique (id, user_id),
  -- One time per name per person, so "Bedtime" isn't saved twice.
  unique (user_id, label)
);

comment on table public.dose_times is 'Each person''s named times of day for taking meds.';

create index dose_times_user_id_idx on public.dose_times (user_id);

create trigger dose_times_set_updated_at
before update on public.dose_times
for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Medications (and supplements).
-- ---------------------------------------------------------------------------
create table public.medications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 120),
  strength text check (strength is null or char_length(strength) <= 60),        -- "50 mg", "1,000 IU"
  reason text check (reason is null or char_length(reason) <= 120),             -- what it's for, in their words
  is_supplement boolean not null default false,                                 -- over-the-counter / vitamin
  schedule_type text not null default 'scheduled'
    check (schedule_type in ('scheduled', 'as_needed')),
  -- Reserved for the pharmacy pack idea: what was actually dispensed.
  ndc text check (ndc is null or char_length(ndc) <= 20),
  manufacturer text check (manufacturer is null or char_length(manufacturer) <= 120),
  -- Stopped meds stay in history instead of being deleted.
  status text not null default 'active' check (status in ('active', 'stopped')),
  stopped_on date,
  stopped_reason text check (stopped_reason is null or char_length(stopped_reason) <= 200),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id),
  -- A stopped med always has a stop date; an active one never does.
  check ((status = 'stopped') = (stopped_on is not null))
);

comment on table public.medications is 'Each person''s medications and supplements, active or stopped.';
comment on column public.medications.ndc is 'National Drug Code of the dispensed product (manufacturer-specific). Optional.';

create index medications_user_id_idx on public.medications (user_id);

create trigger medications_set_updated_at
before update on public.medications
for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Schedule: which medication is taken at which dose time, and how many.
-- ---------------------------------------------------------------------------
create table public.medication_schedules (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  medication_id uuid not null,
  dose_time_id uuid not null,
  quantity numeric(6, 2) not null default 1 check (quantity > 0),
  created_at timestamptz not null default now(),
  unique (medication_id, dose_time_id),
  -- Both sides must belong to the same person as the schedule row itself.
  foreign key (medication_id, user_id) references public.medications (id, user_id) on delete cascade,
  foreign key (dose_time_id, user_id) references public.dose_times (id, user_id) on delete cascade
);

comment on table public.medication_schedules is 'Links a medication to the dose times it is taken at.';

create index medication_schedules_user_id_idx on public.medication_schedules (user_id);
create index medication_schedules_dose_time_id_idx on public.medication_schedules (dose_time_id);

-- ---------------------------------------------------------------------------
-- Row Level Security: each person sees and changes only their own rows.
-- (select auth.uid()) is evaluated once per query rather than once per row.
-- ---------------------------------------------------------------------------
alter table public.dose_times enable row level security;
alter table public.medications enable row level security;
alter table public.medication_schedules enable row level security;

create policy "Read own dose times" on public.dose_times
  for select to authenticated using (user_id = (select auth.uid()));
create policy "Add own dose times" on public.dose_times
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "Change own dose times" on public.dose_times
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "Remove own dose times" on public.dose_times
  for delete to authenticated using (user_id = (select auth.uid()));

create policy "Read own medications" on public.medications
  for select to authenticated using (user_id = (select auth.uid()));
create policy "Add own medications" on public.medications
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "Change own medications" on public.medications
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "Remove own medications" on public.medications
  for delete to authenticated using (user_id = (select auth.uid()));

create policy "Read own schedules" on public.medication_schedules
  for select to authenticated using (user_id = (select auth.uid()));
create policy "Add own schedules" on public.medication_schedules
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "Change own schedules" on public.medication_schedules
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "Remove own schedules" on public.medication_schedules
  for delete to authenticated using (user_id = (select auth.uid()));

-- ---------------------------------------------------------------------------
-- Expose the tables to signed-in people only (new tables aren't granted automatically).
-- ---------------------------------------------------------------------------
revoke all on public.dose_times, public.medications, public.medication_schedules from anon;
grant select, insert, update, delete on public.dose_times, public.medications, public.medication_schedules to authenticated;
