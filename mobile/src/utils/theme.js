export const COLORS = {
  imigongoBlack: '#1A1A1A',
  imigongoRed: '#B83A2A',
  imigongoRedLight: '#E85D3A',
  imigongoRedDark: '#8B1A1A',
  imigongoWhite: '#FFFFFF',
  imigongoCream: '#FFF8F0',
  imigongoGold: '#D4A017',
  imigongoGoldLight: '#F0D060',
  imigongoEarth: '#6B3A2A',
  imigongoEarthLight: '#A0724A',
  imigongoBrown: '#4A2A1A',
  imigongoCharcoal: '#2D2D2D',
  imigongoGray: '#888888',
  imigongoGrayLight: '#D0C8C0',
  imigongoGrayBg: '#F5F0EB',
  success: '#4CAF50',
  warning: '#FF9800',
  error: '#C62828',
  info: '#2196F3',
};

export const AGE_TIER_COLORS = {
  EARLY_CHILDHOOD: { background: COLORS.imigongoCream, border: COLORS.imigongoGold, accent: COLORS.imigongoGoldLight },
  MIDDLE_CHILDHOOD: { background: '#FFF0EB', border: COLORS.imigongoRedLight, accent: COLORS.imigongoGold },
  EARLY_ADOLESCENCE: { background: '#F5E6E0', border: COLORS.imigongoRed, accent: COLORS.imigongoRedDark },
  LATE_ADOLESCENCE: { background: '#E8D8D0', border: COLORS.imigongoRedDark, accent: COLORS.imigongoBrown },
};

export const IMIGONGO_PATTERNS = {
  zigzag: [
    [0, 0, 10, 20, 20, 0],
    [0, 20, 10, 40, 20, 20],
    [20, 0, 30, 20, 40, 0],
    [20, 20, 30, 40, 40, 20],
  ],
  triangle: [
    [0, 0, 10, 20, 20, 0],
    [10, 20, 20, 0, 30, 20],
  ],
  diamond: [
    [0, 10, 10, 0, 20, 10, 10, 20],
    [10, 5, 15, 10, 10, 15, 5, 10],
  ],
};

export const FONTS = {
  regular: { fontWeight: '400' },
  medium: { fontWeight: '500' },
  semibold: { fontWeight: '600' },
  bold: { fontWeight: '700' },
  heavy: { fontWeight: '800' },
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const BORDERS = {
  radiusSm: 8,
  radiusMd: 12,
  radiusLg: 16,
  radiusXl: 20,
  radiusFull: 999,
};

export const SHADOWS = {
  sm: {
    shadowColor: COLORS.imigongoBlack,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  md: {
    shadowColor: COLORS.imigongoBlack,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 4,
  },
  lg: {
    shadowColor: COLORS.imigongoBlack,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
};
