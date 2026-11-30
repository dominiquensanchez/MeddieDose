import { Pressable, StyleSheet, View } from 'react-native';

import { formatTime } from '@/lib/meds';
import { colors, fonts, radius } from '@/theme';
import { Text } from './Text';

const toMinutes = (t: string) => {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
};
const fromMinutes = (n: number) => {
  const m = ((n % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
};

function Step({ label, a11y, onPress }: { label: string; a11y: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a11y}
      onPress={onPress}
      style={({ pressed }) => [styles.step, pressed && { opacity: 0.7 }]}
    >
      <Text style={styles.stepText}>{label}</Text>
    </Pressable>
  );
}

/** Pick a time of day by stepping hours and 15-minute blocks. Works the same on every phone. */
export function TimeStepper({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const shift = (by: number) => onChange(fromMinutes(toMinutes(value) + by));
  return (
    <View style={styles.wrap} accessible={false}>
      <View style={styles.col}>
        <Step label="− 1 hr" a11y="One hour earlier" onPress={() => shift(-60)} />
        <Step label="− 15 min" a11y="15 minutes earlier" onPress={() => shift(-15)} />
      </View>
      <Text
        style={styles.time}
        accessibilityRole="text"
        accessibilityLabel={`Time: ${formatTime(value)}`}
        accessibilityLiveRegion="polite"
      >
        {formatTime(value)}
      </Text>
      <View style={styles.col}>
        <Step label="+ 1 hr" a11y="One hour later" onPress={() => shift(60)} />
        <Step label="+ 15 min" a11y="15 minutes later" onPress={() => shift(15)} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  col: { gap: 8 },
  step: {
    minHeight: 44,
    minWidth: 84,
    paddingHorizontal: 10,
    borderRadius: radius.sm,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: { fontFamily: fonts.semibold, fontSize: 13, color: colors.primary },
  time: { fontFamily: fonts.serif, fontSize: 26, color: colors.primary, textAlign: 'center', flex: 1 },
});
