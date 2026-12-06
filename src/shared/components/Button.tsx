import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, ViewStyle } from 'react-native';
import { getTheme } from '@/src/core/theme/theme';
import { useColorScheme } from '@/components/useColorScheme';

type Props = {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  testID?: string;
};

export function Button({ label, onPress, variant = 'primary', loading, disabled, style, testID }: Props) {
  const theme = getTheme(useColorScheme());
  const isDisabled = disabled || loading;
  const bg =
    variant === 'primary' ? theme.colors.primary :
    variant === 'danger' ? theme.colors.danger :
    variant === 'secondary' ? theme.colors.primarySoft : 'transparent';
  const fg = variant === 'primary' || variant === 'danger' ? theme.colors.primaryText : theme.colors.primary;
  const borderColor = variant === 'ghost' ? theme.colors.border : 'transparent';

  return (
    <Pressable
      accessibilityRole="button"
      testID={testID}
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: bg, borderColor, opacity: isDisabled ? 0.6 : pressed ? 0.85 : 1, minHeight: theme.touchTarget.minHeight },
        style,
      ]}
    >
      {loading ? <ActivityIndicator color={fg} /> : <Text style={[styles.label, { color: fg }]}>{label}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  label: { fontSize: 16, fontWeight: '600' },
});
