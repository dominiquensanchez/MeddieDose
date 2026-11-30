import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';

import { Button, TextButton } from '@/components/Button';
import { Chip, ChipRow, Field, SwitchRow } from '@/components/Choice';
import { BackButton, Card, Notice, PageHeader } from '@/components/Layout';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { TextField } from '@/components/TextField';
import { TimeStepper } from '@/components/TimeStepper';
import {
  addMedication,
  formatTime,
  friendlyDataError,
  listDoseTimes,
  suggestedDoseTimes,
  type DoseTime,
} from '@/lib/meds';
import { useData } from '@/lib/useData';
import { colors } from '@/theme';

/** A dose time option: one you've saved before (has an id) or a new one (key starts with "new:"). */
type Option = { key: string; label: string; time: string; id?: string };

export default function AddMed() {
  const { data: saved, error: loadError } = useData(listDoseTimes);

  const [name, setName] = useState('');
  const [strength, setStrength] = useState('');
  const [reason, setReason] = useState('');
  const [isSupplement, setIsSupplement] = useState(false);
  const [scheduleType, setScheduleType] = useState<'scheduled' | 'as_needed'>('scheduled');
  const [picked, setPicked] = useState<string[]>([]);
  const [custom, setCustom] = useState<Option[]>([]);
  const [adding, setAdding] = useState(false);
  const [newLabel, setNewLabel] = useState('');
  const [newTime, setNewTime] = useState('09:00');
  const [errors, setErrors] = useState<{ name?: string; times?: string; newLabel?: string }>({});
  const [saveError, setSaveError] = useState('');
  const [busy, setBusy] = useState(false);

  // Your saved times, plus suggestions you haven't saved yet, plus any you've just made.
  const options = useMemo<Option[]>(() => {
    const mine = (saved ?? []).map((d: DoseTime) => ({ key: d.id, id: d.id, label: d.label, time: d.time }));
    const taken = new Set(mine.map((o) => o.label.toLowerCase()));
    const suggestions = suggestedDoseTimes
      .filter((s) => !taken.has(s.label.toLowerCase()))
      .map((s) => ({ key: `new:${s.label}`, label: s.label, time: s.time }));
    return [...mine, ...suggestions, ...custom].sort((a, b) => a.time.localeCompare(b.time));
  }, [saved, custom]);

  const toggle = (key: string) => setPicked((p) => (p.includes(key) ? p.filter((k) => k !== key) : [...p, key]));

  function addCustomTime() {
    const label = newLabel.trim();
    if (!label) return setErrors((e) => ({ ...e, newLabel: 'Give this time a name, like “After walk”.' }));
    if (options.some((o) => o.label.toLowerCase() === label.toLowerCase()))
      return setErrors((e) => ({ ...e, newLabel: 'You already have a time with that name.' }));
    const key = `new:${label}`;
    setCustom((c) => [...c, { key, label, time: newTime }]);
    setPicked((p) => [...p, key]);
    setErrors((e) => ({ ...e, newLabel: undefined, times: undefined }));
    setNewLabel('');
    setAdding(false);
  }

  async function save() {
    const next: typeof errors = {};
    if (!name.trim()) next.name = 'Enter the medication’s name.';
    if (scheduleType === 'scheduled' && picked.length === 0) next.times = 'Pick at least one time, or choose “As needed”.';
    setErrors(next);
    setSaveError('');
    if (next.name || next.times) return;

    const times = scheduleType === 'scheduled'
      ? options.filter((o) => picked.includes(o.key)).map((o) => (o.id ? { id: o.id } : { label: o.label, time: o.time }))
      : [];
    setBusy(true);
    try {
      await addMedication({ name, strength, reason, isSupplement, scheduleType, times });
      router.back();
    } catch (e) {
      setSaveError(friendlyDataError(e));
      setBusy(false);
    }
  }

  return (
    <Screen>
      <BackButton label="MyMeds" fallback="/meds" />
      <PageHeader title="Add a med" subtitle="Type it in as it’s written on your label." />

      <TextField
        label="Name"
        value={name}
        onChangeText={(v) => {
          setName(v);
          if (errors.name) setErrors((e) => ({ ...e, name: undefined }));
        }}
        error={errors.name}
        placeholder="e.g. Sertraline"
        autoCapitalize="words"
        autoCorrect={false}
      />
      <TextField
        label="Strength (optional)"
        value={strength}
        onChangeText={setStrength}
        placeholder="e.g. 50 mg"
        autoCorrect={false}
      />
      <TextField
        label="What it’s for (optional)"
        value={reason}
        onChangeText={setReason}
        placeholder="e.g. anxiety, blood pressure"
      />
      <SwitchRow
        title="This is a supplement"
        description="Vitamins and over-the-counter products."
        value={isSupplement}
        onValueChange={setIsSupplement}
      />

      <Field label="How do you take it?">
        <ChipRow>
          <Chip label="At set times" selected={scheduleType === 'scheduled'} onPress={() => setScheduleType('scheduled')} />
          <Chip label="As needed" selected={scheduleType === 'as_needed'} onPress={() => setScheduleType('as_needed')} />
        </ChipRow>
      </Field>

      {scheduleType === 'scheduled' && (
        <Field label="When do you take it?" hint="Pick every time you take a dose. These become your dose times on Today.">
          {loadError ? <Notice tone="danger">{friendlyDataError(loadError)}</Notice> : null}
          <ChipRow>
            {options.map((o) => (
              <Chip
                key={o.key}
                label={`${formatTime(o.time)} · ${o.label}`}
                selected={picked.includes(o.key)}
                onPress={() => {
                  toggle(o.key);
                  setErrors((e) => ({ ...e, times: undefined }));
                }}
              />
            ))}
          </ChipRow>
          {errors.times ? (
            <Text variant="meta" color={colors.danger} accessibilityLiveRegion="polite">
              {errors.times}
            </Text>
          ) : null}

          {adding ? (
            <Card style={{ gap: 14 }}>
              <TextField
                label="Name this time"
                value={newLabel}
                onChangeText={(v) => {
                  setNewLabel(v);
                  if (errors.newLabel) setErrors((e) => ({ ...e, newLabel: undefined }));
                }}
                error={errors.newLabel}
                placeholder="e.g. After walk"
                autoCapitalize="sentences"
              />
              <TimeStepper value={newTime} onChange={setNewTime} />
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <View style={{ flex: 1 }}>
                  <Button label="Add time" onPress={addCustomTime} />
                </View>
                <View style={{ flex: 1 }}>
                  <Button label="Cancel" variant="outline" onPress={() => setAdding(false)} />
                </View>
              </View>
            </Card>
          ) : (
            <TextButton label="+ Add your own time" align="start" onPress={() => setAdding(true)} />
          )}
        </Field>
      )}

      {saveError ? <Notice tone="danger">{saveError}</Notice> : null}
      <Button label="Save med" onPress={save} loading={busy} />
    </Screen>
  );
}
