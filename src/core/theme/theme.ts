import { colors, radius, shadow, spacing, touchTarget, typography } from './tokens';

export type AppTheme = {
  name: 'light' | 'dark';
  colors: {
    background: string;
    surface: string;
    surfaceAlt: string;
    border: string;
    text: string;
    textMuted: string;
    primary: string;
    primaryText: string;
    primarySoft: string;
    danger: string;
    warning: string;
    success: string;
    inputBg: string;
  };
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
  shadow: typeof shadow;
  touchTarget: typeof touchTarget;
};

export const lightTheme: AppTheme = {
  name: 'light',
  colors: {
    background: colors.neutral.background,
    surface: colors.neutral.surface,
    surfaceAlt: colors.neutral.surfaceAlt,
    border: colors.neutral.border,
    text: colors.neutral.text,
    textMuted: colors.neutral.textMuted,
    primary: colors.brand.primary,
    primaryText: colors.neutral.inverse,
    primarySoft: colors.brand.primaryLight,
    danger: colors.semantic.danger,
    warning: colors.semantic.warning,
    success: colors.semantic.success,
    inputBg: colors.neutral.white,
  },
  spacing,
  radius,
  typography,
  shadow,
  touchTarget,
};

export const darkTheme: AppTheme = {
  ...lightTheme,
  name: 'dark',
  colors: {
    background: colors.dark.background,
    surface: colors.dark.surface,
    surfaceAlt: colors.dark.surfaceAlt,
    border: colors.dark.border,
    text: colors.dark.text,
    textMuted: colors.dark.textMuted,
    primary: '#3CCB8A',
    primaryText: '#0F1512',
    primarySoft: '#173A2B',
    danger: '#F06A6A',
    warning: '#F4B451',
    success: '#3CCB8A',
    inputBg: '#18201C',
  },
};

export function getTheme(scheme: 'light' | 'dark' | null | undefined): AppTheme {
  return scheme === 'dark' ? darkTheme : lightTheme;
}
