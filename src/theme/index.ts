/** MeddieDose design tokens, carried over from the prototype (see the `prototype` branch). */

export const colors = {
  bg: '#F7F4EE', // cream ground
  surface: '#FFFFFF',
  primary: '#36557A', // slate blue
  primarySoft: '#DFE7EF',
  primaryPressed: '#2C4766',
  onPrimary: '#FFFFFF',
  onPrimaryMuted: '#DCE5EF',
  ink: '#1A2533',
  muted: '#55606C',
  border: '#E4E1DA',
  success: '#2F6B4F',
  successSoft: '#DDEDE3',
  warningSoft: '#FBEFD9',
  warningInk: '#6B4A12',
  danger: '#A33A3A',
  dangerSoft: '#F6E3E3',
} as const;

/** Custom fonts each come as one file per weight, so weight is picked by family name. */
export const fonts = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
  serif: 'Lora_600SemiBold',
  serifMedium: 'Lora_500Medium',
} as const;

export const radius = {
  sm: 10,
  md: 12,
  lg: 14,
  xl: 16,
  xxl: 18,
  pill: 999,
} as const;

export const space = {
  screenX: 20,
  stack: 18,
  tapMin: 44,
} as const;
