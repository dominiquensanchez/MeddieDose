import { colors, fonts, radius } from '@/theme';

type Props = { value: string; onChange: (value: string) => void; label: string };

/** Web version (for testing in a browser): the browser's own time input. Phones use TimeField.tsx. */
export function TimeField({ value, onChange, label }: Props) {
  return (
    <input
      type="time"
      aria-label={label}
      value={value}
      onChange={(e) => e.target.value && onChange(e.target.value)}
      style={{
        minHeight: 48,
        padding: '0 14px',
        borderRadius: radius.lg,
        border: `1.5px solid ${colors.border}`,
        background: colors.surface,
        fontFamily: fonts.semibold,
        fontSize: 16,
        color: colors.ink,
      }}
    />
  );
}
