import { router } from 'expo-router';
import React, { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useColorScheme } from '@/components/useColorScheme';
import { getTheme } from '@/src/core/theme/theme';
import { Screen } from '@/src/shared/components/Screen';
import { Input } from '@/src/shared/components/Input';
import { Button } from '@/src/shared/components/Button';
import { Card } from '@/src/shared/components/Card';
import { EmptyState } from '@/src/shared/components/EmptyState';
import { searchComparisons } from '@/src/modules/pricing/services/pricing-service';
import { formatCentsBRL, formatDateBR } from '@/src/core/utils/format';
import type { ProductPriceComparison } from '@/src/shared/types/domain';

export default function CompareScreen() {
  const theme = getTheme(useColorScheme());
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rows, setRows] = useState<ProductPriceComparison[]>([]);

  const onCompare = async () => {
    setLoading(true);
    setError(null);
    const res = await searchComparisons(q);
    setLoading(false);
    if (res.error) { setError(res.error.message); return; }
    setRows(res.data ?? []);
  };

  return (
    <Screen scroll={false} padded={false}>
      <FlatList
        contentContainerStyle={{ padding: 16, gap: 12 }}
        data={rows}
        keyExtractor={(item) => `${item.product_id}-${item.supermarket_id}`}
        ListHeaderComponent={
          <View style={{ gap: 8, marginBottom: 4 }}>
            <Text style={[styles.title, { color: theme.colors.text }]}>Comparar preços</Text>
            <Text style={{ color: theme.colors.textMuted }}>Veja onde o mesmo produto está mais barato (ordenado por menor preço).</Text>
            <Input label="Produto ou código de barras" value={q} onChangeText={setQ} placeholder="Ex.: café 500g ou 789..." />
            <Button label="Comparar" onPress={onCompare} loading={loading} />
            {error ? <Text style={{ color: theme.colors.danger }}>{error}</Text> : null}
          </View>
        }
        renderItem={({ item, index }) => (
          <Pressable onPress={() => router.push(`/(public)/product/${item.product_id}` as never)}>
            <Card style={index === 0 ? { borderColor: theme.colors.primary } : undefined}>
              {index === 0 ? <Text style={{ color: theme.colors.primary, fontWeight: '800', fontSize: 12, marginBottom: 6 }}>MENOR PREÇO</Text> : null}
              <Text style={{ color: theme.colors.text, fontWeight: '700', fontSize: 16 }}>{item.product_name}</Text>
              <Text style={{ color: theme.colors.textMuted, marginTop: 2 }}>{item.supermarket_name}</Text>
              <View style={styles.row}>
                <Text style={{ color: theme.colors.primary, fontWeight: '800', fontSize: 18 }}>{formatCentsBRL(item.effective_price_cents)}</Text>
                <Text style={{ color: theme.colors.textMuted, fontSize: 12 }}>{formatDateBR(item.checked_at)}</Text>
              </View>
            </Card>
          </Pressable>
        )}
        ListEmptyComponent={!loading ? <EmptyState title="Nada para comparar" description="Informe um produto para ver os preços por supermercado." /> : undefined}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 28, fontWeight: '800' },
  row: { marginTop: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
