/** Design tokens from docs/designs. */
export const colors = {
  background: '#F5F6F2',
  surface: '#FFFFFF',
  text: '#15201A',
  textSecondary: '#3E4842',
  textMuted: '#56615A',
  onDark: '#FFFFFF',

  border: '#E2E5DF',
  borderStrong: '#CFD5CC',
  borderDashed: '#B8C0B4',
  divider: '#EEF0EB',
  segmentTrack: '#E8EBE5',

  green: '#1E6B45',
  greenDark: '#14502F',
  greenSoft: '#EAF3EC',
  greenTint: '#E4EDE6',

  orange: '#B4520A',
  orangeText: '#9A4A0B',
  orangeDark: '#7A3A06',
  orangeInk: '#4A2A10',
  orangeSoft: '#FDF1E6',
  orangeBorder: '#F0C9A6',

  blue: '#1F5FA8',
} as const;

export type ColorName = keyof typeof colors;

/** Rubik is loaded per weight; React Native needs one family name per weight. */
export const fontFamily = {
  400: 'Rubik_400Regular',
  500: 'Rubik_500Medium',
  600: 'Rubik_600SemiBold',
  700: 'Rubik_700Bold',
} as const;

export type FontWeight = keyof typeof fontFamily;

export const radius = {
  sm: 10,
  md: 12,
  lg: 14,
  xl: 16,
  xxl: 18,
  pill: 999,
} as const;

/** Minimum touch target, in points. */
export const touchTarget = 44;

/** Horizontal page margin used by every screen. */
export const pageMargin = 16;
