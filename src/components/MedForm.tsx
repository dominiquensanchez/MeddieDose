import { useState, type ReactNode } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { router } from 'expo-router';

import { Button, TextButton } from './Button';
import { Chip, ChipRow, Field, SwitchRow } from './Choice';
import { DayPicker, NumberChoice } from './DoseInputs';
import { Card, Notice } from './Layout';
import { Text } from './Text';
import { TextField } from './TextField';
import { TimeField } from './TimeField';
import {
  addDoseTimes,
  doseUnits,
  formatAmount,
  formatQuantity,
  formatTime,
  friendlyDataError,
  intervalTimes,
  listDoseTimes,
  type DoseTime,
  type Medication,
  type NewMedication,
  type ScheduleType,
} from '@/lib/meds';
import { useData } from '@/lib/useData';
import { colors } from '@/theme';

/** One schedule line in the form: some of your times, on some days, with an amount. */
type Line = { key: number; timeIds: string[]; everyDay: boolean; days: number[]; quantity: number | null };

const amountOptions = [0.5, 1, 1.5, 2];
let nextKey = 1;
const newLine = (partial: Partial<Line> = {}): Line => ({
  key: nextKey++,
  timeIds: [],
  everyDay: true,
  days: [],
  quantity: 1,
  ...partial,
});

const errorText = (msg?: string) =>
  msg ? (
    <Text variant="meta" color={colors.danger} accessibilityLiveRegion="polite">
      {msg}
    </Text>
  ) : null;

/** Add a new named time without leaving the form. */
function QuickAddTime({ onAdded }: { onAdded: (t: DoseTime) => void }) {
  const [open, setOpen] = useState(false);
  const [label, setLabel] = useState('');
  const [time, setTime] = useState('15:00');
  const [error, setError] = useState('');

  async function add() {
    if (!label.trim()) return setError('Give this time a name, like “After work”.');
    try {
      const [made] = await addDoseTimes([{ label, time }]);
      onAdded(made);
      setOpen(false);
      setLabel('');
      setError('');
    } catch (e) {
      setError(friendlyDataError(e));
    }
  }

  if (!open) return <TextButton label="+ Add a time" align="start" onPress={() => setOpen(true)} />;
  return (
    <Card style={{ gap: 12, borderWidth: 1.5, borderColor: colors.border }}>
      <TextField label="Name this time" value={label} onChangeText={setLabel} placeholder="e.g. After work" />
      <TimeField label="Time" value={time} onChange={setTime} />
      {error ? <Notice tone="danger">{error}</Notice> : null}
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <View style={{ flex: 1 }}>
          <Button label="Add time" onPress={add} />
        </View>
        <View style={{ flex: 1 }}>
          <Button label="Cancel" variant="outline" onPress={() => setOpen(false)} />
        </View>
      </View>
    </Card>
  );
}

/** Turns a saved med's schedule lines back into form lines: same days and amount → one line. */
function linesFrom(med: Medication): Line[] {
  const groups = new Map<string, Line>();
  for (const l of med.lines) {
    const key = `${l.days ? [...l.days].sort((a, b) => a - b).join(',') : 'all'}|${l.quantity}`;
    const g = groups.get(key) ?? newLine({ everyDay: !l.days, days: l.days ?? [], quantity: l.quantity, timeIds: [] });
    g.timeIds.push(l.doseTime.id);
    groups.set(key, g);
  }
  return groups.size ? [...groups.values()] : [newLine()];
}

type MedFormProps = {
  /** A saved med to edit. Leave out to add a new one. */
  initial?: Medication;
  submitLabel: string;
  /** Called with the checked answers. Throw to show an error; the form stays open. */
  onSubmit: (input: NewMedication) => Promise<void>;
  /** Extra questions shown just above the save button (e.g. "What changed?"). */
  extra?: ReactNode;
  /** Checks the extra questions; return a message to stop saving. */
  validateExtra?: () => string | null;
};

/** The full medication form, shared by Add a med and Edit. */
export function MedForm({ initial, submitLabel, onSubmit, extra, validateExtra }: MedFormProps) {
  const { data: times, loading: timesLoading, reload: reloadTimes } = useData(listDoseTimes);

  const [name, setName] = useState(initial?.name ?? '');
  const [strength, setStrength] = useState(initial?.strength ?? '');
  const [reason, setReason] = useState(initial?.reason ?? '');
  const [directions, setDirections] = useState(initial?.directions ?? '');
  const [isSupplement, setIsSupplement] = useState(initial?.isSupplement ?? false);
  const [unit, setUnit] = useState<string>(initial?.doseUnit ?? 'tablet');
  const [kind, setKind] = useState<ScheduleType>(initial?.scheduleType ?? 'scheduled');

  // At set times
  const [lines, setLines] = useState<Line[]>(() => (initial ? linesFrom(initial) : [newLine()]));
  // Every few hours
  const [hours, setHours] = useState<number | null>(initial?.scheduleType === 'interval' ? initial.intervalHours : 8);
  const [start, setStart] = useState(initial?.intervalStart ?? '06:00');
  const [whileAwake, setWhileAwake] = useState(initial?.whileAwake ?? false);
  const [end, setEnd] = useState(initial?.intervalEnd ?? '22:00');
  // Every few hours and as needed
  const [quantity, setQuantity] = useState<number | null>(initial?.doseQuantity ?? 1);
  // As needed
  const [minHours, setMinHours] = useState<number | null>(initial?.scheduleType === 'as_needed' ? initial.intervalHours : null);
  const [maxPerDay, setMaxPerDay] = useState<number | null>(initial?.maxPerDay ?? null);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saveError, setSaveError] = useState('');
  const [busy, setBusy] = useState(false);

  const setLine = (key: number, change: Partial<Line>) =>
    setLines((ls) => ls.map((l) => (l.key === key ? { ...l, ...change } : l)));
  const clear = (k: string) => {
    if (!errors[k]) return;
    const next = { ...errors, [k]: '' };
    setErrors(next);
    // Once every highlighted answer is fixed, the summary message goes too.
    if (!Object.values(next).some(Boolean)) setSaveError('');
  };

  function addLineForOtherDays() {
    // Copy the times of the last line, and start with the days it doesn't cover.
    const last = lines[lines.length - 1];
    const used = new Set(lines.flatMap((l) => (l.everyDay ? [0, 1, 2, 3, 4, 5, 6] : l.days)));
    const rest = [0, 1, 2, 3, 4, 5, 6].filter((d) => !used.has(d));
    setLines([...lines, newLine({ timeIds: [...last.timeIds], everyDay: false, days: rest, quantity: null })]);
  }

  function validate(): NewMedication | null {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = 'Enter the medication’s name.';

    let input: NewMedication | null = null;
    const base = { name, strength, reason, directions, isSupplement, doseUnit: unit };

    if (kind === 'scheduled') {
      lines.forEach((l, i) => {
        if (!l.timeIds.length) e[`times${i}`] = 'Pick at least one time.';
        if (!l.everyDay && !l.days.length) e[`days${i}`] = 'Pick at least one day, or choose “Every day”.';
        if (!l.quantity) e[`qty${i}`] = 'Choose how much to take.';
      });
      // The same time can't be on the same day twice.
      const seen = new Set<string>();
      lines.forEach((l, i) => {
        const days = l.everyDay ? [0, 1, 2, 3, 4, 5, 6] : l.days;
        for (const t of l.timeIds)
          for (const d of days) {
            const k = `${t}:${d}`;
            if (seen.has(k)) e[`days${i}`] = 'This line overlaps another one at the same time on the same day.';
            seen.add(k);
          }
      });
      input = {
        ...base,
        scheduleType: 'scheduled',
        lines: lines.flatMap((l) =>
          l.timeIds.map((doseTimeId) => ({
            doseTimeId,
            days: l.everyDay ? null : [...l.days].sort((a, b) => a - b),
            quantity: l.quantity ?? 1,
          })),
        ),
      };
    } else if (kind === 'interval') {
      if (!hours) e.hours = 'Choose how many hours apart.';
      if (!quantity) e.quantity = 'Choose how much to take.';
      input = { ...base, scheduleType: 'interval', quantity: quantity ?? 1, hours: hours ?? 8, start, whileAwake, end: whileAwake ? end : null };
    } else {
      if (!quantity) e.quantity = 'Choose how much to take.';
      input = { ...base, scheduleType: 'as_needed', quantity: quantity ?? 1, minHours, maxPerDay };
    }

    setErrors(e);
    return Object.values(e).some(Boolean) ? null : input;
  }

  async function save() {
    setSaveError('');
    const input = validate();
    const extraError = validateExtra?.() ?? null;
    if (!input) return setSaveError('Please check the highlighted answers above.');
    if (extraError) return setSaveError(extraError);
    setBusy(true);
    try {
      await onSubmit(input);
    } catch (err) {
      setSaveError(friendlyDataError(err));
      setBusy(false);
    }
  }

  const preview = kind === 'interval' && hours ? intervalTimes(hours, start, whileAwake, end) : [];
  const noTimesYet = times !== undefined && times.length === 0;

  return (
    <>
      <TextField
        label="Name"
        value={name}
        onChangeText={(v) => {
          setName(v);
          clear('name');
        }}
        error={errors.name}
        placeholder="e.g. Sertraline"
        autoCapitalize="words"
        autoCorrect={false}
      />
      <TextField label="Strength (optional)" value={strength} onChangeText={setStrength} placeholder="e.g. 50 mg" autoCorrect={false} />
      <TextField label="What it’s for (optional)" value={reason} onChangeText={setReason} placeholder="e.g. anxiety, blood pressure" />
      <TextField
        label="Directions on your label (optional)"
        hint="Exactly as printed. It stays with the med so you can check it any time."
        value={directions}
        onChangeText={setDirections}
        placeholder="e.g. Take 1 tablet by mouth twice daily with food"
        multiline
        style={{ minHeight: 88, paddingTop: 12, textAlignVertical: 'top' }}
      />
      <SwitchRow
        title="This is a supplement"
        description="Vitamins and over-the-counter products."
        value={isSupplement}
        onValueChange={setIsSupplement}
      />

      <Field label="What do you take?">
        <ChipRow>
          {doseUnits.map((u) => (
            <Chip key={u} label={u} selected={unit === u} onPress={() => setUnit(u)} />
          ))}
        </ChipRow>
      </Field>

      <Field label="How do you take it?">
        <ChipRow>
          <Chip label="At set times" selected={kind === 'scheduled'} onPress={() => setKind('scheduled')} />
          <Chip label="Every few hours" selected={kind === 'interval'} onPress={() => setKind('interval')} />
          <Chip label="As needed" selected={kind === 'as_needed'} onPress={() => setKind('as_needed')} />
        </ChipRow>
      </Field>

      {/* ---------- At set times ---------- */}
      {kind === 'scheduled' &&
        (timesLoading && !times ? (
          <ActivityIndicator color={colors.primary} accessibilityLabel="Loading your dose times" />
        ) : noTimesYet ? (
          <Card tone="soft" style={{ gap: 10 }}>
            <Text variant="bodyStrong">First, set up your day</Text>
            <Text variant="meta" style={{ fontSize: 13.5, lineHeight: 19 }}>
              Tell us when you usually wake up, eat and go to bed. Your dose times are built from your routine, not ours.
            </Text>
            <Button label="Set up your day" onPress={() => router.push({ pathname: '/times', params: { setup: '1' } })} />
          </Card>
        ) : (
          <>
            {lines.map((l, i) => (
              <Card key={l.key} style={{ gap: 16 }}>
                {lines.length > 1 && (
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text variant="eyebrow">Schedule {i + 1}</Text>
                    <TextButton label="Remove" onPress={() => setLines(lines.filter((x) => x.key !== l.key))} />
                  </View>
                )}
                <Field label="When?">
                  <ChipRow>
                    {(times ?? []).map((t) => (
                      <Chip
                        key={t.id}
                        label={`${formatTime(t.time)} · ${t.label}`}
                        selected={l.timeIds.includes(t.id)}
                        onPress={() => {
                          setLine(l.key, {
                            timeIds: l.timeIds.includes(t.id) ? l.timeIds.filter((x) => x !== t.id) : [...l.timeIds, t.id],
                          });
                          clear(`times${i}`);
                        }}
                      />
                    ))}
                  </ChipRow>
                  {errorText(errors[`times${i}`])}
                  <QuickAddTime
                    onAdded={(t) => {
                      reloadTimes();
                      setLine(l.key, { timeIds: [...l.timeIds, t.id] });
                      clear(`times${i}`);
                    }}
                  />
                </Field>
                <Field label="Which days?">
                  <ChipRow>
                    <Chip label="Every day" selected={l.everyDay} onPress={() => setLine(l.key, { everyDay: true })} />
                    <Chip label="Specific days" selected={!l.everyDay} onPress={() => setLine(l.key, { everyDay: false })} />
                  </ChipRow>
                  {!l.everyDay && (
                    <DayPicker
                      value={l.days}
                      onChange={(days) => {
                        setLine(l.key, { days });
                        clear(`days${i}`);
                      }}
                    />
                  )}
                  {errorText(errors[`days${i}`])}
                </Field>
                <Field label="How much each time?">
                  <NumberChoice
                    label="Amount each time"
                    value={l.quantity}
                    onChange={(q) => {
                      setLine(l.key, { quantity: q });
                      clear(`qty${i}`);
                    }}
                    options={amountOptions}
                    format={(n) => formatAmount(n, unit)}
                    suffix={unit}
                  />
                  {errorText(errors[`qty${i}`])}
                </Field>
              </Card>
            ))}
            <TextButton label="+ A different amount on other days" align="start" onPress={addLineForOtherDays} />
          </>
        ))}

      {/* ---------- Every few hours ---------- */}
      {kind === 'interval' && (
        <Card style={{ gap: 16 }}>
          <Field label="How many hours apart?">
            <NumberChoice
              label="Hours between doses"
              value={hours}
              onChange={(h) => {
                setHours(h);
                clear('hours');
              }}
              options={[4, 6, 8, 12]}
              format={(n) => `Every ${formatQuantity(n)} hr`}
              suffix="hours"
            />
            {errorText(errors.hours)}
          </Field>
          <Field label="First dose of the day">
            <TimeField label="First dose time" value={start} onChange={setStart} />
          </Field>
          <Field label="Round the clock, or only while you’re awake?" hint="Most “every few hours” labels mean round the clock. Some say “while awake”.">
            <ChipRow>
              <Chip label="Round the clock" selected={!whileAwake} onPress={() => setWhileAwake(false)} />
              <Chip label="Only while I’m awake" selected={whileAwake} onPress={() => setWhileAwake(true)} />
            </ChipRow>
            {whileAwake && <TimeField label="Last dose no later than" value={end} onChange={setEnd} />}
          </Field>
          <Field label="How much each time?">
            <NumberChoice
              label="Amount each time"
              value={quantity}
              onChange={(q) => {
                setQuantity(q);
                clear('quantity');
              }}
              options={amountOptions}
              format={(n) => formatAmount(n, unit)}
              suffix={unit}
            />
            {errorText(errors.quantity)}
          </Field>
          {preview.length > 0 && (
            <Notice tone="soft">
              {preview.length} doses a day: {preview.map(formatTime).join(', ')}
            </Notice>
          )}
        </Card>
      )}

      {/* ---------- As needed ---------- */}
      {kind === 'as_needed' && (
        <Card style={{ gap: 16 }}>
          <Field label="How much each time?">
            <NumberChoice
              label="Amount each time"
              value={quantity}
              onChange={(q) => {
                setQuantity(q);
                clear('quantity');
              }}
              options={amountOptions}
              format={(n) => formatAmount(n, unit)}
              suffix={unit}
            />
            {errorText(errors.quantity)}
          </Field>
          <Field label="How long between doses?" hint="If your label says “every 6 hours as needed”, choose 6. We’ll remind you if you log a dose sooner.">
            <NumberChoice
              label="Minimum hours between doses"
              value={minHours}
              onChange={setMinHours}
              options={[4, 6, 8, 12]}
              format={(n) => `${formatQuantity(n)} hr`}
              suffix="hours"
              allowNone
              noneLabel="Not on my label"
            />
          </Field>
          <Field label="Most doses in a day?" hint="If your label gives a daily limit. We’ll let you know when you reach it.">
            <NumberChoice
              label="Most doses in a day"
              value={maxPerDay}
              onChange={(n) => setMaxPerDay(n === null ? null : Math.round(n))}
              options={[2, 3, 4, 6]}
              format={(n) => `${n} a day`}
              suffix="a day"
              allowNone
              noneLabel="Not on my label"
            />
          </Field>
        </Card>
      )}

      {extra}
      {saveError ? <Notice tone="danger">{saveError}</Notice> : null}
      <Button label={submitLabel} onPress={save} loading={busy} disabled={kind === 'scheduled' && noTimesYet} />
    </>
  );
}
