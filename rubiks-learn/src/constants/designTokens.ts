/**
 * CubiLingo Design Tokens
 * Extracted from Stitch "Tactile Gamified Learning" Design System
 *
 * This design system powers an approachable, micro-learning environment
 * for mastering the Rubik's Cube. The aesthetic is playful, tactile,
 * and cartoon-physical — heavily inspired by Duolingo's gamified UI.
 */

// ─── Material Design 3 Color Tokens (Light Theme) ────────────────────
export const Colors = {
  // Primary (Mastery / Success Green)
  primary: '#2b6c00',
  onPrimary: '#ffffff',
  primaryContainer: '#58cc02',
  onPrimaryContainer: '#1e5000',
  inversePrimary: '#6be026',
  primaryFixed: '#87fe45',
  primaryFixedDim: '#6be026',
  onPrimaryFixed: '#082100',
  onPrimaryFixedVariant: '#1f5100',

  // Secondary (Focus / Cyan Blue)
  secondary: '#006590',
  onSecondary: '#ffffff',
  secondaryContainer: '#2fb8ff',
  onSecondaryContainer: '#004666',
  secondaryFixed: '#c8e6ff',
  secondaryFixedDim: '#88ceff',
  onSecondaryFixed: '#001e2e',
  onSecondaryFixedVariant: '#004c6e',

  // Tertiary (Reward / Star Yellow)
  tertiary: '#755b00',
  onTertiary: '#ffffff',
  tertiaryContainer: '#ddad00',
  onTertiaryContainer: '#574300',
  tertiaryFixed: '#ffdf92',
  tertiaryFixedDim: '#f4bf00',
  onTertiaryFixed: '#241a00',
  onTertiaryFixedVariant: '#594400',

  // Error (Challenge / Critical)
  error: '#ba1a1a',
  onError: '#ffffff',
  errorContainer: '#ffdad6',
  onErrorContainer: '#93000a',

  // Surface & Background
  surface: '#f9f9f9',
  surfaceDim: '#dadada',
  surfaceBright: '#f9f9f9',
  surfaceContainerLowest: '#ffffff',
  surfaceContainerLow: '#f3f3f3',
  surfaceContainer: '#eeeeee',
  surfaceContainerHigh: '#e8e8e8',
  surfaceContainerHighest: '#e2e2e2',
  surfaceVariant: '#e2e2e2',
  surfaceTint: '#2b6c00',

  // On Surface
  onSurface: '#1a1c1c',
  onSurfaceVariant: '#3f4a36',
  inverseSurface: '#2f3131',
  inverseOnSurface: '#f1f1f1',

  // Outline
  outline: '#6f7b64',
  outlineVariant: '#becbb1',

  // Background
  background: '#f9f9f9',
  onBackground: '#1a1c1c',

  // ─── Extended Interactive Color Pairs (Face + Bevel) ───────────
  // Used for the 3D push-button effect: face color + darker bottom border
  green: {
    face: '#58CC02',
    bevel: '#46A302',
  },
  blue: {
    face: '#1CB0F6',
    bevel: '#1899D6',
  },
  yellow: {
    face: '#FFC800',
    bevel: '#E5A500',
  },
  red: {
    face: '#FF4B4B',
    bevel: '#EA2B2B',
  },
  orange: {
    face: '#FF9600',
    bevel: '#CC7800',
  },
  purple: {
    face: '#A855F7',
    bevel: '#7E22CE',
  },
  neutral: {
    face: '#1F2D38',
    bevel: '#141E26',
    border: '#2A3F4F',
  },

  // ─── Duolingo Signature Dark Theme Tokens ─────────────────────────
  duo: {
    bg: '#131F24',
    sidebarBg: '#131F24',
    headerBg: 'rgba(19, 31, 36, 0.94)',
    card: '#182228',
    cardBorder: '#202F36',
    cardBevel: '#141B20',
    cardLight: '#1F2D38',
    cardLightBorder: '#2A3F4F',
    border: '#202F36',
    borderLight: 'rgba(255, 255, 255, 0.08)',
    text: '#FFFFFF',
    textMuted: '#8B9EA8',
    textSubtle: '#52656D',
    green: '#58CC02',
    greenDark: '#46A302',
    greenLight: '#6BE026',
    blue: '#1CB0F6',
    blueDark: '#1899D6',
    gold: '#FFC800',
    goldDark: '#D9A700',
    orange: '#FF9600',
    orangeDark: '#CC7800',
    red: '#FF4B4B',
    redDark: '#EA2B2B',
    purple: '#A855F7',
    purpleDark: '#7E22CE',
    purpleLight: '#C084FC',
    lockedNode: '#2B3942',
    lockedBorder: '#1E282F',
  },

  // ─── Canvas & Typography Colors ────────────────────────────────
  canvasBg: '#131F24',
  cardBg: '#182228',
  cardBorder: '#202F36',
  cardBevel: '#141B20',
  inkPrimary: '#FFFFFF',
  inkBody: '#E5E7EB',
  inkSubtle: '#8B9EA8',
} as const;

// ─── Typography ──────────────────────────────────────────────────────
export const Typography = {
  display: {
    fontFamily: 'Rubik',
    fontSize: 40,
    fontWeight: '800' as const,
    lineHeight: 48,
    letterSpacing: -0.8,
  },
  displayMobile: {
    fontFamily: 'Rubik',
    fontSize: 30,
    fontWeight: '800' as const,
    lineHeight: 36,
    letterSpacing: -0.6,
  },
  headlineLg: {
    fontFamily: 'Rubik',
    fontSize: 28,
    fontWeight: '700' as const,
    lineHeight: 36,
    letterSpacing: -0.28,
  },
  headlineLgMobile: {
    fontFamily: 'Rubik',
    fontSize: 22,
    fontWeight: '700' as const,
    lineHeight: 28,
    letterSpacing: -0.22,
  },
  headlineMd: {
    fontFamily: 'Rubik',
    fontSize: 20,
    fontWeight: '700' as const,
    lineHeight: 26,
  },
  headlineSm: {
    fontFamily: 'Rubik',
    fontSize: 18,
    fontWeight: '700' as const,
    lineHeight: 24,
  },
  bodyLg: {
    fontFamily: 'Nunito Sans',
    fontSize: 18,
    fontWeight: '600' as const,
    lineHeight: 26,
  },
  bodyMd: {
    fontFamily: 'Nunito Sans',
    fontSize: 16,
    fontWeight: '600' as const,
    lineHeight: 24,
  },
  bodySm: {
    fontFamily: 'Nunito Sans',
    fontSize: 14,
    fontWeight: '600' as const,
    lineHeight: 20,
  },
  labelLg: {
    fontFamily: 'Rubik',
    fontSize: 15,
    fontWeight: '700' as const,
    lineHeight: 20,
    letterSpacing: 0.9,
  },
  labelMd: {
    fontFamily: 'Rubik',
    fontSize: 13,
    fontWeight: '700' as const,
    lineHeight: 18,
    letterSpacing: 0.52,
  },
  labelSm: {
    fontFamily: 'Rubik',
    fontSize: 11,
    fontWeight: '800' as const,
    lineHeight: 14,
    letterSpacing: 0.88,
  },
} as const;

// ─── Spacing (8px base rhythm) ───────────────────────────────────────
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 40,
  gutter: 16,
  gutterLg: 24,
  margin: 16,
  marginMd: 24,
  marginLg: 40,
} as const;

// ─── Border Radius ───────────────────────────────────────────────────
export const Radius = {
  xs: 4,
  sm: 6,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  full: 9999,
} as const;

// ─── Elevation / Bevel ───────────────────────────────────────────────
export const Bevel = {
  /** Standard 4px bottom border for push-button effect */
  standard: 4,
  /** Pressed state: reduced to 2px with translateY(2px) */
  pressed: 2,
  /** Small components */
  small: 3,
  /** Card containers */
  card: 4,
  /** Large/hero elements */
  large: 6,
} as const;

// ─── Navigation Items ────────────────────────────────────────────────
export const NAV_ITEMS = [
  { label: 'Home', icon: '🏠', materialIcon: 'home', route: '/' },
  { label: 'Learn', icon: '🧊', materialIcon: 'view_in_ar', route: '/learn' },
  { label: 'Notation', icon: '🔤', materialIcon: 'menu_book', route: '/explore' },
  { label: 'Practice', icon: '🎯', materialIcon: 'fitness_center', route: '/practice' },
  { label: 'Timer', icon: '⏱️', materialIcon: 'timer', route: '/timer' },
  { label: 'Statistics', icon: '📊', materialIcon: 'bar_chart', route: '/statistics' },
  { label: 'Leaderboard', icon: '🏆', materialIcon: 'military_tech', route: '/leaderboard' },
  { label: 'Profile', icon: '👤', materialIcon: 'account_circle', route: '/profile' },
] as const;

// ─── Sidebar Dimensions ──────────────────────────────────────────────
export const Layout = {
  sidebarWidth: 256,
  headerHeight: 64,
  maxContentWidth: 1400,
} as const;
