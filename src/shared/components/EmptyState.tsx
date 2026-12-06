import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { getTheme } from '@/src/core/theme/theme';
import { useColorScheme } from '@/components/useColorScheme';
import { Button } from '@/src/shared/components/Button';

export function EmptyState({ title, description, actionLabel, onAction }: { title: string; description?: string; actionLabel?: string; onAction?: () => void }) {
  const theme = getTheme(useColorScheme());
  return (
    <View style={styles.box}>
      <Text style={[styles.title, { color: theme.colors.text }]}>{title}</Text>
      {description ? <Text style={[styles.desc, { color: theme.colors.textMuted }]}>{description}</Text> : null}
      {actionLabel && onAction ? <View style={{ marginTop: 12 }}><Button label={actionLabel} onPress={onAction} /></View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { paddingVertical: 24, alignItems: 'center' },
  title: { fontSize: 16, fontWeight: '700', marginBottom: 6, textAlign: 'center' },
  desc: { fontSize: 14, textAlign: 'center', lineHeight: 20 },
});
