/**
 * Design tokens - Preço Certo.
 * Identidade: confiança, economia, clareza. Verde como cor primária (economia/certo),
 * neutros quentes para legibilidade, alerta âmbar para promoções.
 */
export const colors = {
  brand: {
    primary: '#1E8E5A',
    primaryDark: '#166B44',
    primaryLight: '#E8F7F0',
    secondary: '#F4A623',
    secondaryLight: '#FFF8E7',
  },
  neutral: {
    white: '#FFFFFF',
    background: '#F7F8FA',
    surface: '#FFFFFF',
    surfaceAlt: '#F1F3F5',
    border: '#E3E7EC',
    borderStrong: '#C9D2DC',
    text: '#1A2330',
    textMuted: '#5C6B7A',
    textSubtle: '#8A96A3',
    inverse: '#FFFFFF',
  },
  semantic: {
    success: '#1E8E5A',
    successBg: '#E8F7F0',
    warning: '#D97706',
    warningBg: '#FFF8E7',
    danger: '#DC3A3A',
    dangerBg: '#FDECEC',
    info: '#2563EB',
    infoBg: '#EFF4FF',
  },
  dark: {
    background: '#0F1512',
    surface: '#18201C',
    surfaceAlt: '#1F2A25',
    border: '#2C3A33',
    text: '#F2F7F4',
    textMuted: '#A8B7AF',
  },
} as const;

export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const radius = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 20,
  pill: 999,
} as const;

export const typography = {
  family: {
    regular: 'System',
    medium: 'System',
    bold: 'System',
    mono: 'SpaceMono',
  },
  size: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 22,
    xxl: 28,
    hero: 34,
  },
  lineHeight: {
    tight: 1.2,
    normal: 1.4,
    relaxed: 1.6,
  },
  weight: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },
} as const;

export const shadow = {
  sm: {
    shadowColor: '#0B1F16',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 1,
  },
  md: {
    shadowColor: '#0B1F16',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
} as const;

export const touchTarget = { minHeight: 44, minWidth: 44 } as const;
