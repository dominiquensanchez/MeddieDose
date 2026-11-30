import { useState } from 'react';
import { ActivityIndicator, Alert, Platform, Pressable, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

import { Button, TextButton } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { BackButton, Card, Notice, PageHeader } from '@/components/Layout';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { TextField } from '@/components/TextField';
import { TimeField } from '@/components/TimeField';
import {
  addDoseTimes,
  deleteDoseTime,
  formatTime,
  friendlyDataError,
  listDoseTimes,
  starterDay,
  updateDoseTime,
  type DoseTime,
} from '@/lib/meds';
import { useData } from '@/lib/useData';
import { colors } from '@/theme';

/* ---------- First time: set up your day ---------- */

type Draft = { label: string; time: string; include: boolean };

function SetUpYourDay({ onDone }: { onDone: () => void }) {
  const [rows, setRows] = useState<Draft[]>(starterDay.map((s) => ({ ...s, include: true })));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const update = (i: number, change: Partial<Draft>) => setRows(rows.map((r, j) => (j === i ? { ...r, ...change } : r)));

  async function save() {
    const chosen = rows.filter((r) => r.include && r.label.trim());
    if (!chosen.length) return setError('Keep at least one time of day.');
    const names = chosen.map((r) => r.label.trim().toLowerCase());
    if (new Set(names).size !== names.length) return setError('Each time needs its own name.');
    setBusy(true);
    setError('');
    try {
      await addDoseTimes(chosen.map(({ label, time }) => ({ label, time })));
      onDone();
    } catch (e) {
      setError(friendlyDataError(e));
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Set up your day"
        subtitle="When do these usually happen for you? Your dose times are built from your answers. Change anything later."
      />
      {rows.map((r, i) => (
        <Card key={i} style={{ gap: 10, opacity: r.include ? 1 : 0.6 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <Text variant="bodyStrong" style={{ flex: 1 }}>
              {r.label}
            </Text>
            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{ checked: r.include }}
              accessibilityLabel={`Include ${r.label}`}
              onPress={() => update(i, { include: !r.include })}
              hitSlop={8}
              style={{ minHeight: 44, justifyContent: 'center' }}
            >
              <Text variant="link">{r.include ? 'Skip this' : 'Add back'}</Text>
            </Pressable>
          </View>
          {r.include && <TimeField label={`${r.label} time`} value={r.time} onChange={(time) => update(i, { time })} />}
        </Card>
      ))}
      <TextButton
        label="+ Add another time"
        align="start"
        onPress={() => setRows([...rows, { label: '', time: '15:00', include: true }])}
      />
      {rows.slice(starterDay.length).map((r, k) => {
        const i = starterDay.length + k;
        return (
          <TextField
            key={`name-${i}`}
            label={`Name for the ${formatTime(r.time)} time`}
            value={r.label}
            onChangeText={(label) => update(i, { label })}
            placeholder="e.g. After work"
          />
        );
      })}
      {error ? <Notice tone="danger">{error}</Notice> : null}
      <Button label="Save my day" onPress={save} loading={busy} />
    </>
  );
}

/* ---------- After that: manage your times ---------- */

function confirmRemove(label: string, onYes: () => void) {
  const message = `Any medication taken at ${label} will no longer be scheduled then.`;
  if (Platform.OS === 'web') {
    if (window.confirm(`Remove ${label}? ${message}`)) onYes();
    return;
  }
  Alert.alert(`Remove ${label}?`, message, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Remove', style: 'destructive', onPress: onYes },
  ]);
}

function TimeRow({ time, onChanged }: { time: DoseTime; onChanged: () => void }) {
  const [editing, setEditing] = useState(false);
  const [label, setLabel] = useState(time.label);
  const [value, setValue] = useState(time.time);
  const [error, setError] = useState('');

  async function save() {
    if (!label.trim()) return setError('Give this time a name.');
    try {
      await updateDoseTime(time.id, { label, time: value });
      setEditing(false);
      onChanged();
    } catch (e) {
      setError(friendlyDataError(e));
    }
  }

  if (!editing) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${time.label}, ${formatTime(time.time)}`}
        accessibilityHint="Edit this time"
        onPress={() => setEditing(true)}
        style={({ pressed }) => ({
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          minHeight: 52,
          borderTopWidth: 1,
          borderTopColor: colors.border,
          opacity: pressed ? 0.7 : 1,
        })}
      >
        <Text variant="bodyStrong">{time.label}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Text color={colors.muted}>{formatTime(time.time)}</Text>
          <Icon name="pencil" size={16} color={colors.primary} />
        </View>
      </Pressable>
    );
  }

  return (
    <View style={{ gap: 12, paddingVertical: 12, borderTopWidth: 1, borderTopColor: colors.border }}>
      <TextField label="Name" value={label} onChangeText={setLabel} />
      <TimeField label={`${label} time`} value={value} onChange={setValue} />
      {error ? <Notice tone="danger">{error}</Notice> : null}
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <View style={{ flex: 1 }}>
          <Button label="Save" onPress={save} />
        </View>
        <View style={{ flex: 1 }}>
          <Button label="Cancel" variant="outline" onPress={() => setEditing(false)} />
        </View>
      </View>
      <TextButton
        label="Remove this time"
        align="start"
        onPress={() =>
          confirmRemove(time.label, async () => {
            try {
              await deleteDoseTime(time.id);
              onChanged();
            } catch (e) {
              setError(friendlyDataError(e));
            }
          })
        }
      />
    </View>
  );
}

function AddTime({ onAdded }: { onAdded: () => void }) {
  const [open, setOpen] = useState(false);
  const [label, setLabel] = useState('');
  const [time, setTime] = useState('15:00');
  const [error, setError] = useState('');

  async function add() {
    if (!label.trim()) return setError('Give this time a name, like “After work”.');
    try {
      await addDoseTimes([{ label, time }]);
      setOpen(false);
      setLabel('');
      setError('');
      onAdded();
    } catch (e) {
      setError(friendlyDataError(e));
    }
  }

  if (!open) return <TextButton label="+ Add a time" align="start" onPress={() => setOpen(true)} />;
  return (
    <Card style={{ gap: 12 }}>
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

export default function DoseTimes() {
  const { setup } = useLocalSearchParams<{ setup?: string }>();
  const { data: times, error, loading, reload } = useData(listDoseTimes);
  const done = () => (router.canGoBack() ? router.back() : router.replace('/meds'));

  return (
    <Screen>
      <BackButton label="Back" fallback="/meds" />
      {loading && !times ? (
        <ActivityIndicator color={colors.primary} accessibilityLabel="Loading your dose times" />
      ) : error && !times ? (
        <Notice tone="danger">{friendlyDataError(error)}</Notice>
      ) : times && times.length === 0 ? (
        <SetUpYourDay onDone={setup ? done : reload} />
      ) : (
        <>
          <PageHeader title="My dose times" subtitle="The times of day you take medications. Tap one to change it." />
          <Card style={{ gap: 0, paddingBottom: 4 }}>
            {(times ?? []).map((t) => (
              <TimeRow key={t.id} time={t} onChanged={reload} />
            ))}
          </Card>
          <AddTime onAdded={reload} />
          {setup ? <Button label="Done" onPress={done} /> : null}
        </>
      )}
    </Screen>
  );
}
