import { ActivityIndicator, Pressable, StyleSheet, View, type PressableProps } from 'react-native';

import { colors, fonts, radius } from '@/theme';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

type Variant = 'primary' | 'outline' | 'plain';

type ButtonProps = Omit<PressableProps, 'children' | 'style'> & {
  label: string;
  variant?: Variant;
  icon?: IconName;
  loading?: boolean;
};

/** Full-width action, 50pt tall. */
export function Button({ label, variant = 'primary', icon, loading, disabled, ...rest }: ButtonProps) {
  const fg = variant === 'primary' ? colors.onPrimary : variant === 'outline' ? colors.primary : colors.muted;
  const off = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!off, busy: !!loading }}
      disabled={off}
      {...rest}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        pressed && variant === 'primary' && { backgroundColor: colors.primaryPressed },
        pressed && variant !== 'primary' && { opacity: 0.7 },
        off && styles.disabled,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <View style={styles.row}>
          {icon && <Icon name={icon} size={20} color={fg} />}
          <Text style={[styles.label, { color: fg }, variant === 'plain' && { fontSize: 14 }]}>{label}</Text>
        </View>
      )}
    </Pressable>
  );
}

/** Small text action ("Forgot password?", "Sign in instead"). */
export function TextButton({
  label,
  align = 'center',
  ...rest
}: Omit<PressableProps, 'children' | 'style'> & { label: string; align?: 'center' | 'start' }) {
  return (
    <Pressable
      accessibilityRole="button"
      hitSlop={8}
      {...rest}
      style={({ pressed }) => [
        styles.textBtn,
        { alignSelf: align === 'center' ? 'center' : 'flex-start' },
        pressed && { opacity: 0.6 },
      ]}
    >
      <Text variant="link">{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 50,
    paddingHorizontal: 18,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  primary: { backgroundColor: colors.primary },
  outline: { backgroundColor: 'transparent' },
  plain: { backgroundColor: 'transparent', borderColor: 'transparent', minHeight: 44 },
  disabled: { opacity: 0.5 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  label: { fontFamily: fonts.semibold, fontSize: 15 },
  textBtn: { minHeight: 44, justifyContent: 'center' },
});
