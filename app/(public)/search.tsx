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

export default function SearchScreen() {
  const theme = getTheme(useColorScheme());
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rows, setRows] = useState<ProductPriceComparison[]>([]);

  const onSearch = async () => {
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
            <Text style={[styles.title, { color: theme.colors.text }]}>Buscar</Text>
            <Text style={{ color: theme.colors.textMuted }}>Busque por nome, marca ou código de barras. Sem login.</Text>
            <Input label="Produto" value={q} onChangeText={setQ} placeholder="Ex.: arroz, leite, 789..." />
            <Button label="Buscar preços" onPress={onSearch} loading={loading} />
            {error ? <Text style={{ color: theme.colors.danger }}>{error}</Text> : null}
          </View>
        }
        renderItem={({ item }) => (
          <Pressable onPress={() => router.push(`/(public)/product/${item.product_id}` as never)}>
            <Card>
              <Text style={{ color: theme.colors.text, fontWeight: '700', fontSize: 16 }}>{item.product_name}</Text>
              <Text style={{ color: theme.colors.textMuted, marginTop: 2 }}>{[item.brand, item.supermarket_name].filter(Boolean).join(' • ')}</Text>
              <View style={styles.row}>
                <Text style={{ color: theme.colors.primary, fontWeight: '800', fontSize: 18 }}>{formatCentsBRL(item.effective_price_cents)}</Text>
                <Text style={{ color: theme.colors.textMuted, fontSize: 12 }}>Atualizado em {formatDateBR(item.checked_at)}</Text>
              </View>
            </Card>
          </Pressable>
        )}
        ListEmptyComponent={!loading ? <EmptyState title="Sem resultados" description="Faça uma busca para comparar preços." /> : undefined}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 28, fontWeight: '800' },
  row: { marginTop: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
