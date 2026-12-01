-- Medication history and editing.
--
-- medication_events is an append-only log for each med: added, changed, stopped, restarted.
-- A change keeps the reason the person gave ("Changed instructions"), an optional note,
-- a plain-language summary of what changed, and full before/after snapshots.
--
-- update_medication() saves an edit in one transaction: the med's fields, its schedule
-- lines and the history entry either all save or none do. It runs with the caller's
-- permissions (security invoker), so Row Level Security still applies.

create table public.medication_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  medication_id uuid not null,
  kind text not null check (kind in ('added', 'changed', 'stopped', 'restarted')),
  reason text check (reason is null or char_length(reason) <= 120),
  note text check (note is null or char_length(note) <= 500),
  summary text check (summary is null or char_length(summary) <= 2000),
  before jsonb,
  after jsonb,
  created_at timestamptz not null default now(),
  foreign key (medication_id, user_id) references public.medications (id, user_id) on delete cascade
);

comment on table public.medication_events is 'History of each medication: added, changed (with reason), stopped, restarted.';

create index medication_events_medication_id_idx on public.medication_events (medication_id, created_at desc);
create index medication_events_user_id_idx on public.medication_events (user_id);

alter table public.medication_events enable row level security;

-- History can be read and added to, but never edited or deleted by the app.
create policy "Read own medication history" on public.medication_events
  for select to authenticated using (user_id = (select auth.uid()));
create policy "Add own medication history" on public.medication_events
  for insert to authenticated with check (user_id = (select auth.uid()));

revoke all on public.medication_events from anon;
grant select, insert on public.medication_events to authenticated;

-- Meds added before this change get an "added" entry dated when they were created.
insert into public.medication_events (user_id, medication_id, kind, created_at)
select user_id, id, 'added', created_at from public.medications;

-- ---------------------------------------------------------------------------
-- Save an edit in one go.
-- p_fields: the medication's editable columns as JSON (same names as the table).
-- p_lines:  for scheduled meds, [{ "dose_time_id", "days_of_week", "quantity" }, ...].
-- ---------------------------------------------------------------------------
create or replace function public.update_medication(
  p_id uuid,
  p_fields jsonb,
  p_lines jsonb,
  p_reason text,
  p_note text,
  p_summary text
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_before jsonb;
  v_after jsonb;
  v_user uuid;
begin
  -- Snapshot before, including schedule lines. RLS hides other people's meds, so a
  -- missing row means "not yours or not found".
  select to_jsonb(m) || jsonb_build_object('lines', coalesce((
           select jsonb_agg(jsonb_build_object('dose_time_id', s.dose_time_id, 'days_of_week', s.days_of_week, 'quantity', s.quantity))
           from public.medication_schedules s where s.medication_id = m.id), '[]'::jsonb)),
         m.user_id
    into v_before, v_user
    from public.medications m
   where m.id = p_id;
  if v_before is null then
    raise exception 'Medication not found' using errcode = 'P0002';
  end if;

  update public.medications set
    name = p_fields ->> 'name',
    strength = p_fields ->> 'strength',
    reason = p_fields ->> 'reason',
    directions = p_fields ->> 'directions',
    is_supplement = coalesce((p_fields ->> 'is_supplement')::boolean, false),
    dose_unit = coalesce(p_fields ->> 'dose_unit', 'tablet'),
    schedule_type = p_fields ->> 'schedule_type',
    dose_quantity = (p_fields ->> 'dose_quantity')::numeric,
    interval_hours = (p_fields ->> 'interval_hours')::numeric,
    interval_start = (p_fields ->> 'interval_start')::time,
    interval_end = (p_fields ->> 'interval_end')::time,
    interval_while_awake = coalesce((p_fields ->> 'interval_while_awake')::boolean, false),
    max_doses_per_day = (p_fields ->> 'max_doses_per_day')::smallint
  where id = p_id;

  delete from public.medication_schedules where medication_id = p_id;
  if p_fields ->> 'schedule_type' = 'scheduled' then
    insert into public.medication_schedules (user_id, medication_id, dose_time_id, days_of_week, quantity)
    select v_user, p_id, (l ->> 'dose_time_id')::uuid,
           case when l -> 'days_of_week' is null or jsonb_typeof(l -> 'days_of_week') = 'null' then null
                else array(select jsonb_array_elements_text(l -> 'days_of_week')::smallint) end,
           (l ->> 'quantity')::numeric
      from jsonb_array_elements(coalesce(p_lines, '[]'::jsonb)) as l;
  end if;

  select to_jsonb(m) || jsonb_build_object('lines', coalesce((
           select jsonb_agg(jsonb_build_object('dose_time_id', s.dose_time_id, 'days_of_week', s.days_of_week, 'quantity', s.quantity))
           from public.medication_schedules s where s.medication_id = m.id), '[]'::jsonb))
    into v_after
    from public.medications m
   where m.id = p_id;

  insert into public.medication_events (user_id, medication_id, kind, reason, note, summary, before, after)
  values (v_user, p_id, 'changed', p_reason, nullif(btrim(p_note), ''), p_summary, v_before, v_after);
end;
$$;

revoke all on function public.update_medication(uuid, jsonb, jsonb, text, text, text) from public, anon;
grant execute on function public.update_medication(uuid, jsonb, jsonb, text, text, text) to authenticated;
