import React from 'react';
import { SafeAreaView, ScrollView, StyleSheet, View, ViewProps } from 'react-native';
import { getTheme } from '@/src/core/theme/theme';
import { useColorScheme } from '@/components/useColorScheme';

type Props = ViewProps & { scroll?: boolean; padded?: boolean };

export function Screen({ children, scroll = true, padded = true, style, ...rest }: Props) {
  const theme = getTheme(useColorScheme());
  const content = (
    <View style={[{ flex: 1, backgroundColor: theme.colors.background, padding: padded ? theme.spacing.md : 0 }, style]} {...rest}>
      {children}
    </View>
  );
  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.colors.background }]}> 
      {scroll ? <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">{content}</ScrollView> : content}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { flexGrow: 1 },
});
