import { useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';

import { formatTime } from '@/lib/meds';
import { colors, fonts, radius } from '@/theme';
import { Icon } from './Icon';
import { Text } from './Text';

type Props = {
  /** "HH:MM", 24-hour. */
  value: string;
  onChange: (value: string) => void;
  /** Read by screen readers, e.g. "Start time". */
  label: string;
};

const toDate = (value: string) => {
  const [h, m] = value.split(':').map(Number);
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d;
};
const fromDate = (d: Date) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;

/** Shows the time; tapping opens the phone's own time picker (clock on Android, wheel on iPhone). */
export function TimeField({ value, onChange, label }: Props) {
  const [open, setOpen] = useState(false);

  function show() {
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value: toDate(value),
        mode: 'time',
        is24Hour: false,
        onValueChange: (_e, date) => onChange(fromDate(date)),
      });
    } else {
      setOpen(!open);
    }
  }

  return (
    <View style={{ gap: 8 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${formatTime(value)}`}
        accessibilityHint="Opens a time picker"
        onPress={show}
        style={({ pressed }) => [styles.field, open && styles.fieldOpen, pressed && { opacity: 0.8 }]}
      >
        <Text style={styles.value}>{formatTime(value)}</Text>
        <Icon name="calendar" size={18} color={colors.muted} />
      </Pressable>
      {Platform.OS === 'ios' && open && (
        <View style={styles.wheel}>
          <DateTimePicker
            value={toDate(value)}
            mode="time"
            display="spinner"
            onValueChange={(_e, date) => onChange(fromDate(date))}
          />
          <Pressable accessibilityRole="button" onPress={() => setOpen(false)} style={styles.done}>
            <Text variant="link">Done</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    minHeight: 48,
    paddingHorizontal: 14,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  fieldOpen: { borderColor: colors.primary },
  value: { fontFamily: fonts.semibold, fontSize: 16 },
  wheel: { backgroundColor: colors.surface, borderRadius: radius.lg },
  done: { alignSelf: 'flex-end', minHeight: 44, justifyContent: 'center', paddingHorizontal: 16 },
});
