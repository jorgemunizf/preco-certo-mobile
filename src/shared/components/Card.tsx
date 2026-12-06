import React from 'react';
import { StyleSheet, View, ViewProps } from 'react-native';
import { getTheme } from '@/src/core/theme/theme';
import { useColorScheme } from '@/components/useColorScheme';

export function Card({ style, children, ...props }: ViewProps) {
  const theme = getTheme(useColorScheme());
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: theme.colors.surface, borderColor: theme.colors.border, borderRadius: theme.radius.md },
        theme.shadow.sm,
        style,
      ]}
      {...props}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, padding: 16 },
});
