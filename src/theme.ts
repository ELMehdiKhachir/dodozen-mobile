export const COLORS = {
  // Backgrounds
  lightBg: '#F3F6FF',
  glass: 'rgba(255,255,255,0.9)',
  glassLight: 'rgba(255,255,255,0.85)',
  
  // Primary
  primary: '#7CB7FF',
  primaryLight: '#DCE9FF',
  primaryLighter: '#E8F4FF',
  
  // Text
  dark: '#2C3E50',
  gray: '#5A6C7D',
  lightGray: '#7F8C9D',
  
  // Accents
  success: '#95E1D3',
  warning: '#FFB74D',
  danger: '#FF6B6B',
  info: '#2196F3',
};

export const SHADOWS = {
  large: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  medium: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  small: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
};

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 9999,
};

export const TYPOGRAPHY = {
  heroTitle: {
    fontSize: 28,
    fontWeight: '700' as const,
    color: COLORS.dark,
  },
  heroSubtitle: {
    fontSize: 14,
    color: COLORS.lightGray,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: COLORS.dark,
  },
  cardLabel: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: COLORS.gray,
  },
  buttonText: {
    fontSize: 13,
    fontWeight: '600' as const,
  },
};
