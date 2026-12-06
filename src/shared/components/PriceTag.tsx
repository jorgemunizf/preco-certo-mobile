import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { formatCentsBRL } from '@/src/core/utils/format';
import { getTheme } from '@/src/core/theme/theme';
import { useColorScheme } from '@/components/useColorScheme';

export function PriceTag({ cents, promoCents }: { cents: number; promoCents?: number | null }) {
  const theme = getTheme(useColorScheme());
  const effective = promoCents ?? cents;
  const isPromo = promoCents != null && promoCents < cents;
  return (
    <View style={styles.row}>
      <Text style={[styles.price, { color: theme.colors.primary }]}>{formatCentsBRL(effective)}</Text>
      {isPromo ? <Text style={[styles.old, { color: theme.colors.textMuted }]}>{formatCentsBRL(cents)}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  price: { fontSize: 20, fontWeight: '800' },
  old: { fontSize: 13, textDecorationLine: 'line-through' },
});
