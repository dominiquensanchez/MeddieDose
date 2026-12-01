import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { formatClock, skipReasons, type DoseLog } from '@/lib/doses';
import type { TodayItem } from '@/lib/meds';
import { colors, fonts, radius } from '@/theme';
import { Chip, ChipRow } from '../Choice';
import { Icon } from '../Icon';
import { Text } from '../Text';

type Props = {
  item: TodayItem;
  log: DoseLog | undefined;
  onLog: (status: 'taken' | 'later' | 'skipped') => Promise<void>;
  onUndo: () => Promise<void>;
  onSkipReason: (reason: string) => Promise<void>;
};

function SmallButton({ label, onPress, primary, disabled }: { label: string; onPress: () => void; primary?: boolean; disabled?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.btn, primary && styles.btnPrimary, (pressed || disabled) && { opacity: 0.7 }]}
    >
      <Text style={[styles.btnText, primary && { color: colors.onPrimary }]}>{label}</Text>
    </Pressable>
  );
}

function StatusPill({ tone, children }: { tone: 'good' | 'quiet'; children: string }) {
  return (
    <View style={[styles.pill, tone === 'good' ? styles.pillGood : styles.pillQuiet]}>
      {tone === 'good' && <Icon name="check" size={14} color={colors.success} />}
      <Text style={[styles.pillText, { color: tone === 'good' ? colors.success : colors.muted }]}>{children}</Text>
    </View>
  );
}

/** One medication within a dose time: Taken / Later / Skip, or its logged status with Undo. */
export function PlannedDose({ item, log, onLog, onUndo, onSkipReason }: Props) {
  const [busy, setBusy] = useState(false);
  const run = (fn: () => Promise<void>) => async () => {
    setBusy(true);
    try {
      await fn();
    } finally {
      setBusy(false);
    }
  };
  const title = item.med.strength ? `${item.med.name} ${item.med.strength}` : item.med.name;
  const laterActive = log?.status === 'later' && log.laterUntil && new Date(log.laterUntil) > new Date();

  return (
    <View style={styles.row}>
      <View style={styles.head}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="bodyStrong">{title}</Text>
          <Text variant="meta" style={{ fontSize: 13 }}>
            {[item.amount, item.med.reason].filter(Boolean).join(' · ')}
          </Text>
        </View>
        {log?.status === 'taken' && log.takenAt && <StatusPill tone="good">{formatClock(log.takenAt)}</StatusPill>}
        {log?.status === 'skipped' && <StatusPill tone="quiet">Skipped</StatusPill>}
        {log?.status === 'later' && log.laterUntil && (
          <StatusPill tone="quiet">{laterActive ? `Later · ${formatClock(log.laterUntil)}` : 'Due again'}</StatusPill>
        )}
      </View>

      {(!log || log.status === 'later') && (
        <View style={styles.actions}>
          <SmallButton label="Taken" primary disabled={busy} onPress={run(() => onLog('taken'))} />
          {!log && <SmallButton label="Later" disabled={busy} onPress={run(() => onLog('later'))} />}
          <SmallButton label="Skip" disabled={busy} onPress={run(() => onLog('skipped'))} />
        </View>
      )}

      {log?.status === 'skipped' && (
        <View style={{ gap: 8 }}>
          <Text variant="meta" style={{ fontSize: 13 }}>
            Want to say why? (optional)
          </Text>
          <ChipRow>
            {skipReasons.map((r) => (
              <Chip key={r} label={r} selected={log.skipReason === r} onPress={run(() => onSkipReason(r))} />
            ))}
          </ChipRow>
        </View>
      )}

      {log && (
        <Pressable accessibilityRole="button" accessibilityLabel={`Undo for ${title}`} onPress={run(onUndo)} hitSlop={8} style={styles.undo}>
          <Text variant="link" style={{ fontSize: 13, textDecorationLine: 'underline' }}>
            Undo
          </Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { gap: 10 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  actions: { flexDirection: 'row', gap: 8 },
  btn: {
    flex: 1,
    minHeight: 44,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnPrimary: { backgroundColor: colors.primary },
  btnText: { fontFamily: fonts.semibold, fontSize: 14, color: colors.primary },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  pillGood: { backgroundColor: colors.successSoft },
  pillQuiet: { backgroundColor: colors.primarySoft },
  pillText: { fontFamily: fonts.semibold, fontSize: 12 },
  undo: { alignSelf: 'flex-end', minHeight: 32, justifyContent: 'center' },
});
