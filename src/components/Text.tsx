import { StyleSheet, Text as RNText, type TextProps } from 'react-native';

import { colors, fonts } from '@/theme';

export type TextVariant =
  | 'brand'
  | 'titleXl'
  | 'title'
  | 'section'
  | 'serif'
  | 'body'
  | 'bodyStrong'
  | 'label'
  | 'subtitle'
  | 'meta'
  | 'eyebrow'
  | 'fineprint'
  | 'link';

type Props = TextProps & { variant?: TextVariant; color?: string };

/** All app text goes through here so fonts and sizes stay consistent with the design. */
export function Text({ variant = 'body', color, style, ...rest }: Props) {
  const headingRole =
    variant === 'title' || variant === 'titleXl' || variant === 'section' ? 'header' : undefined;
  return (
    <RNText
      accessibilityRole={headingRole}
      maxFontSizeMultiplier={1.6}
      {...rest}
      style={[styles.base, styles[variant], color ? { color } : null, style]}
    />
  );
}

const styles = StyleSheet.create({
  base: { color: colors.ink, fontFamily: fonts.regular, fontSize: 15 },
  brand: { fontFamily: fonts.bold, fontSize: 15, letterSpacing: 0.15, color: colors.primary },
  titleXl: { fontFamily: fonts.serif, fontSize: 36, lineHeight: 41 },
  title: { fontFamily: fonts.serif, fontSize: 30, lineHeight: 35 },
  section: { fontFamily: fonts.serif, fontSize: 19, lineHeight: 24 },
  serif: { fontFamily: fonts.serif, fontSize: 18, lineHeight: 23 },
  body: { fontSize: 15, lineHeight: 22 },
  bodyStrong: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 21 },
  label: { fontFamily: fonts.semibold, fontSize: 15 },
  subtitle: { fontSize: 14, lineHeight: 20, color: colors.muted },
  meta: { fontSize: 12.5, lineHeight: 17, color: colors.muted },
  eyebrow: {
    fontFamily: fonts.bold,
    fontSize: 12,
    letterSpacing: 0.72,
    color: colors.muted,
    textTransform: 'uppercase',
  },
  fineprint: { fontSize: 11.5, lineHeight: 17, color: colors.muted },
  link: { fontFamily: fonts.semibold, fontSize: 14, color: colors.primary },
});
