export const COLORS = {
  // Primary palette — Pink / Dark Red
  primary: '#E91E63',
  primaryLight: '#FF4081',
  primaryDark: '#C2185B',
  
  // Accent colors
  accent: '#FF1744',
  accentLight: '#FF5252',
  accentGold: '#FFD700',
  
  // Background — Pure black
  backgroundDark: '#000000',
  backgroundMid: '#070707',
  backgroundLight: '#0E0E0E',
  backgroundCard: '#141414',
  
  // Surface colors
  surface: '#1A1A1A',
  surfaceLight: '#242424',
  surfaceHighlight: '#2E2E2E',
  
  // Text colors
  textPrimary: '#FFFFFF',
  textSecondary: '#A0A0A0',
  textMuted: '#5A5A5A',
  textAccent: '#E91E63',
  
  // Status colors
  success: '#00E676',
  warning: '#FFAB00',
  error: '#FF1744',
  info: '#448AFF',
  
  // Utility
  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',
  overlay: 'rgba(0, 0, 0, 0.75)',
  overlayLight: 'rgba(0, 0, 0, 0.4)',
  
  // Gradient presets
  gradientPrimary: ['#E91E63', '#C2185B'],
  gradientAccent: ['#FF1744', '#D50000'],
  gradientBackground: ['#000000', '#070707', '#0E0E0E'],
  gradientCard: ['#1A1A1A', '#141414'],
  gradientPlayer: ['#000000', '#0A0A0A', '#121212'],
  gradientGold: ['#FFD700', '#FFA000'],
};

export const FONTS = {
  light: { fontWeight: '300' },
  regular: { fontWeight: '400' },
  medium: { fontWeight: '500' },
  semiBold: { fontWeight: '600' },
  bold: { fontWeight: '700' },
  extraBold: { fontWeight: '800' },
};

export const SIZES = {
  // Spacing
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  
  // Border radius
  radiusSm: 8,
  radiusMd: 12,
  radiusLg: 16,
  radiusXl: 24,
  radiusFull: 999,
  
  // Font sizes
  fontXs: 10,
  fontSm: 12,
  fontMd: 14,
  fontLg: 16,
  fontXl: 20,
  fontXxl: 24,
  fontTitle: 28,
  fontHero: 36,
  
  // Icon sizes
  iconSm: 18,
  iconMd: 24,
  iconLg: 32,
  iconXl: 48,
  
  // Player
  miniPlayerHeight: 64,
  tabBarHeight: 60,
  headerHeight: 56,
};

export const SHADOWS = {
  small: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  medium: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
  },
  large: {
    shadowColor: '#E91E63',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 12,
  },
  glow: {
    shadowColor: '#E91E63',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 20,
    elevation: 15,
  },
};
