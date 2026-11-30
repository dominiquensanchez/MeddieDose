import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { dayLong, formatQuantity } from '@/lib/meds';
import { colors, fonts, radius } from '@/theme';
import { Chip, ChipRow } from './Choice';
import { Text } from './Text';

const order = [1, 2, 3, 4, 5, 6, 0]; // Mon → Sun, the way most labels and calendars read
const letters = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

/** Seven round day buttons, Monday first. Screen readers hear the full day name. */
export function DayPicker({ value, onChange }: { value: number[]; onChange: (days: number[]) => void }) {
  return (
    <View style={styles.days} accessibilityRole="none">
      {order.map((d) => {
        const on = value.includes(d);
        return (
          <Pressable
            key={d}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: on }}
            accessibilityLabel={dayLong[d]}
            onPress={() => onChange(on ? value.filter((x) => x !== d) : [...value, d])}
            style={[styles.day, on && styles.dayOn]}
          >
            <Text style={[styles.dayText, on && { color: colors.onPrimary }]}>{letters[d]}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/**
 * Pick a number from common choices, or type another.
 * Used for "how much" (½, 1, 2…), "every N hours", "at most N a day".
 */
export function NumberChoice({
  value,
  onChange,
  options,
  format = formatQuantity,
  suffix,
  allowNone,
  noneLabel = 'No limit',
  label,
}: {
  value: number | null;
  onChange: (v: number | null) => void;
  options: number[];
  format?: (n: number) => string;
  /** Shown after typed numbers, e.g. "hours". */
  suffix?: string;
  allowNone?: boolean;
  noneLabel?: string;
  /** For screen readers, e.g. "Hours between doses". */
  label: string;
}) {
  const isCustom = value !== null && !options.includes(value);
  const [typing, setTyping] = useState(isCustom);
  const [text, setText] = useState(isCustom && value !== null ? String(value) : '');

  return (
    <View style={{ gap: 10 }}>
      <ChipRow>
        {allowNone && (
          <Chip label={noneLabel} selected={value === null && !typing} onPress={() => { setTyping(false); onChange(null); }} />
        )}
        {options.map((o) => (
          <Chip key={o} label={format(o)} selected={value === o && !typing} onPress={() => { setTyping(false); onChange(o); }} />
        ))}
        <Chip label="Other" selected={typing} onPress={() => setTyping(true)} />
      </ChipRow>
      {typing && (
        <View style={styles.otherRow}>
          <TextInput
            accessibilityLabel={label}
            value={text}
            onChangeText={(t) => {
              const clean = t.replace(',', '.').replace(/[^0-9.]/g, '');
              setText(clean);
              const n = parseFloat(clean);
              onChange(Number.isFinite(n) && n > 0 ? n : null);
            }}
            keyboardType="decimal-pad"
            placeholder="e.g. 3"
            placeholderTextColor={colors.muted}
            style={styles.otherInput}
            autoFocus
          />
          {suffix && <Text variant="subtitle">{suffix}</Text>}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  days: { flexDirection: 'row', gap: 4 },
  day: {
    flex: 1,
    maxWidth: 48,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  dayText: { fontFamily: fonts.semibold, fontSize: 15, color: colors.ink },
  otherRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  otherInput: {
    minWidth: 100,
    minHeight: 48,
    paddingHorizontal: 14,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: colors.primary,
    backgroundColor: colors.surface,
    fontFamily: fonts.regular,
    fontSize: 16,
    color: colors.ink,
  },
});
