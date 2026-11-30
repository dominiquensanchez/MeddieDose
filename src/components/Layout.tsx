import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { router } from 'expo-router';

import { colors, radius } from '@/theme';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

/** "MeddieDose" wordmark row with an optional action on the right. */
export function BrandBar({ right }: { right?: ReactNode }) {
  return (
    <View style={styles.brandbar}>
      <Text variant="brand">MeddieDose</Text>
      {right}
    </View>
  );
}

/** "‹ Label" back button. Goes back if it can, otherwise to `fallback`. */
export function BackButton({ label, fallback = '/' }: { label: string; fallback?: Parameters<typeof router.replace>[0] }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Back to ${label}`}
      onPress={() => (router.canGoBack() ? router.back() : router.replace(fallback))}
      hitSlop={8}
      style={({ pressed }) => [styles.back, pressed && { opacity: 0.6 }]}
    >
      <Icon name="back" size={18} />
      <Text variant="link">{label}</Text>
    </Pressable>
  );
}

export function PageHeader({ title, subtitle, size = 'md' }: { title: string; subtitle?: string; size?: 'md' | 'xl' }) {
  return (
    <View style={{ gap: 4 }}>
      <Text variant={size === 'xl' ? 'titleXl' : 'title'}>{title}</Text>
      {subtitle && <Text variant="subtitle">{subtitle}</Text>}
    </View>
  );
}

type CardTone = 'surface' | 'soft' | 'success' | 'warning' | 'danger';

const toneBg: Record<CardTone, string> = {
  surface: colors.surface,
  soft: colors.primarySoft,
  success: colors.successSoft,
  warning: colors.warningSoft,
  danger: colors.dangerSoft,
};

export function Card({
  children,
  tone = 'surface',
  row,
  style,
}: {
  children: ReactNode;
  tone?: CardTone;
  row?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.card, { backgroundColor: toneBg[tone] }, row && styles.cardRow, style]}>{children}</View>
  );
}

export function IconTile({
  icon,
  round,
  size = 44,
  bg = colors.primarySoft,
  color = colors.primary,
}: {
  icon: IconName;
  round?: boolean;
  size?: number;
  bg?: string;
  color?: string;
}) {
  return (
    <View
      style={[
        styles.tile,
        { width: size, height: size, backgroundColor: bg, borderRadius: round ? radius.pill : radius.md },
      ]}
    >
      <Icon name={icon} color={color} size={size >= 60 ? 32 : 22} />
    </View>
  );
}

/** A short message in a tinted panel: errors, confirmations, safety notes. */
export function Notice({ tone, children }: { tone: 'warning' | 'danger' | 'success' | 'soft'; children: ReactNode }) {
  const color =
    tone === 'warning' ? colors.warningInk : tone === 'danger' ? colors.danger : tone === 'success' ? colors.success : colors.ink;
  return (
    <View
      accessibilityLiveRegion="polite"
      style={[styles.notice, { backgroundColor: toneBg[tone] }]}
    >
      <Text style={{ fontSize: 14, lineHeight: 20, color }}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  brandbar: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  back: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start' },
  card: { borderRadius: radius.xxl, padding: 16, gap: 12 },
  cardRow: { flexDirection: 'row', alignItems: 'center' },
  tile: { alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  notice: { borderRadius: radius.xl, paddingVertical: 14, paddingHorizontal: 16 },
});
