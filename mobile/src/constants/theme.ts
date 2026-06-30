/**
 * Theme constants — derived directly from the Figma PNG screen references.
 * Centralizes colors, spacing, radii, typography and shadows so every screen
 * matches the exact same visual language.
 */

export const colors = {
  // Core brand
  primary: '#8B5CF6', // violet — buttons, active states, price, paw tab
  primaryDark: '#7C4DEF',
  primaryLight: '#D6C7FA', // light purple chips
  primarySoft: '#EDE6FE', // very light purple surfaces / quick actions

  // Accents
  coral: '#FF6B6B', // step buttons, log out, edit badge, listing price in chat
  coralSoft: '#FFE3E3',
  green: '#34C77B', // online dot / verified text
  greenBadge: '#C5E89A', // verified / open-now pill background
  greenBadgeText: '#3D6B1F',
  mintPill: '#BFE8B5',
  gold: '#FBB034', // star ratings
  blue: '#4DA6FF',

  // Neutrals
  background: '#FBF8E9', // app cream / ivory background
  surface: '#FFFFFF',
  surfaceMuted: '#F1F0EC',
  card: '#FFFFFF',

  // Text
  textDark: '#1E2433', // near-black navy headings
  textBody: '#3F4654',
  textMuted: '#6B7280',
  textFaint: '#9AA0AC',

  // Lines & misc
  border: '#ECEAE0',
  borderStrong: '#E2DFD4',
  dark: '#1A1A1A', // dark floating tab bar
  darkMuted: '#8A8A8A',
  white: '#FFFFFF',
  black: '#000000',
  skeleton: '#E8E7E1',
  skeletonHighlight: '#F4F3EE',
  overlay: 'rgba(20,20,25,0.45)',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
  pill: 999,
} as const;

export const fonts = {
  regular: 'Poppins_400Regular',
  medium: 'Poppins_500Medium',
  semibold: 'Poppins_600SemiBold',
  bold: 'Poppins_700Bold',
  extrabold: 'Poppins_800ExtraBold',
} as const;

export const fontSize = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 20,
  xxl: 24,
  title: 28,
  display: 34,
} as const;

export const shadow = {
  card: {
    shadowColor: '#1E2433',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 3,
  },
  soft: {
    shadowColor: '#1E2433',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  floating: {
    shadowColor: '#1E2433',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.18,
    shadowRadius: 24,
    elevation: 10,
  },
  button: {
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.28,
    shadowRadius: 18,
    elevation: 6,
  },
} as const;

export const theme = { colors, spacing, radius, fonts, fontSize, shadow };
export type Theme = typeof theme;
