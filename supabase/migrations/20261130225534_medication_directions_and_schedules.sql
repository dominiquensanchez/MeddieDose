-- MyMeds v2: label directions, three kinds of schedule, specific days, and amounts per dose.
--
-- Kinds of schedule (medications.schedule_type):
--   'scheduled' : taken at the person's own named dose times, on every day or on chosen days.
--                 Each medication_schedules row is one time + its days + how much to take,
--                 so "1 tablet Mon/Wed/Fri, ½ tablet the other days" is two rows.
--   'interval'  : every N hours from a start time. Round the clock by default; "while awake"
--                 limits it to a window (interval_start to interval_end).
--   'as_needed' : no schedule. Optional minimum gap between doses and a daily maximum,
--                 taken from the label and used to warn (never to block) when logging.

-- ---------------------------------------------------------------------------
-- Medications: directions, dose amount, and the rules for interval and as-needed meds.
-- ---------------------------------------------------------------------------
alter table public.medications
  drop constraint medications_schedule_type_check;

alter table public.medications
  add constraint medications_schedule_type_check
    check (schedule_type in ('scheduled', 'interval', 'as_needed')),
  -- The directions exactly as printed on the label, in the person's own words if they prefer.
  add column directions text check (directions is null or char_length(directions) <= 500),
  -- What one "1" means for this med: tablet, capsule, mL, puff, drop, unit...
  add column dose_unit text not null default 'tablet' check (char_length(dose_unit) between 1 and 20),
  -- Interval and as-needed meds: how much per dose (scheduled meds keep it per time slot).
  add column dose_quantity numeric(6, 2) check (dose_quantity is null or dose_quantity > 0),
  -- Interval: hours between doses. As needed: the minimum gap between doses, if the label gives one.
  add column interval_hours numeric(4, 1) check (interval_hours is null or interval_hours between 0.5 and 72),
  -- Interval only: the first dose of the day, and (while awake only) the last time a dose may fall.
  add column interval_start time,
  add column interval_end time,
  add column interval_while_awake boolean not null default false,
  -- As needed: the most doses in a day, if the label gives one.
  add column max_doses_per_day smallint check (max_doses_per_day is null or max_doses_per_day between 1 and 48),
  -- An interval med needs its spacing and a start time.
  add constraint medications_interval_needs_timing
    check (schedule_type <> 'interval' or (interval_hours is not null and interval_start is not null)),
  -- "While awake" needs an end time.
  add constraint medications_while_awake_needs_end
    check (not interval_while_awake or interval_end is not null);

comment on column public.medications.directions is 'Label directions as written, e.g. "Take 1 tablet by mouth every 6 hours as needed. Max 4 per day."';

-- ---------------------------------------------------------------------------
-- Schedules: each row is one dose time, on some days, with its own amount.
-- ---------------------------------------------------------------------------
alter table public.medication_schedules
  -- Days of the week this line applies to: 0 = Sunday ... 6 = Saturday. Null means every day.
  add column days_of_week smallint[] check (
    days_of_week is null
    or (cardinality(days_of_week) between 1 and 7 and days_of_week <@ array[0, 1, 2, 3, 4, 5, 6]::smallint[])
  );

-- One med can now appear at the same time on different days with different amounts,
-- so the old "one row per med per time" rule is replaced by "per med, time and set of days".
alter table public.medication_schedules
  drop constraint medication_schedules_medication_id_dose_time_id_key;

create unique index medication_schedules_med_time_days_key
  on public.medication_schedules (medication_id, dose_time_id, coalesce(days_of_week, '{}'::smallint[]));
