import { Stack, router, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useColorScheme } from '@/components/useColorScheme';
import { getTheme } from '@/src/core/theme/theme';
import { Screen } from '@/src/shared/components/Screen';
import { Card } from '@/src/shared/components/Card';
import { EmptyState } from '@/src/shared/components/EmptyState';
import { Button } from '@/src/shared/components/Button';
import { getComparisonsByProduct } from '@/src/modules/pricing/services/pricing-service';
import { formatCentsBRL, formatDateBR } from '@/src/core/utils/format';
import type { ProductPriceComparison } from '@/src/shared/types/domain';

export default function ProductCompareDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = getTheme(useColorScheme());
  const [rows, setRows] = useState<ProductPriceComparison[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    const res = await getComparisonsByProduct(id);
    setLoading(false);
    if (res.error) { setError(res.error.message); return; }
    setRows(res.data ?? []);
  }, [id]);

  useEffect(() => { void load(); }, [load]);

  const product = rows[0];
  const best = rows[0];
  const title = useMemo(() => product?.product_name ?? 'Produto', [product]);

  return (
    <Screen scroll={false} padded={false}>
      <Stack.Screen options={{ title: 'Comparativo' }} />
      <FlatList
        contentContainerStyle={{ padding: 16, gap: 12 }}
        data={rows}
        keyExtractor={(item) => `${item.product_id}-${item.supermarket_id}`}
        refreshing={loading}
        onRefresh={load}
        ListHeaderComponent={
          <View style={{ gap: 8, marginBottom: 4 }}>
            <Text style={[styles.title, { color: theme.colors.text }]}>{title}</Text>
            {product ? (
              <Text style={{ color: theme.colors.textMuted }}>
                {[product.brand, product.unit].filter(Boolean).join(' • ')}{product.barcode ? ` • EAN ${product.barcode}` : ''}
              </Text>
            ) : null}
            {best ? (
              <Card style={{ borderColor: theme.colors.primary }}>
                <Text style={{ color: theme.colors.primary, fontWeight: '800', fontSize: 12, marginBottom: 6 }}>MENOR PREÇO</Text>
                <Text style={{ color: theme.colors.text, fontWeight: '700' }}>{best.supermarket_name}</Text>
                <Text style={{ color: theme.colors.primary, fontWeight: '800', fontSize: 24, marginTop: 4 }}>{formatCentsBRL(best.effective_price_cents)}</Text>
                <Text style={{ color: theme.colors.textMuted, marginTop: 4, fontSize: 12 }}>Atualizado em {formatDateBR(best.checked_at)}</Text>
              </Card>
            ) : null}
            <Button label="Salvar na lista (login necessário)" variant="secondary" onPress={() => router.push('/(consumer)/lists')} />
            {error ? <Text style={{ color: theme.colors.danger }}>{error}</Text> : null}
            <Text style={{ color: theme.colors.text, fontWeight: '700', marginTop: 8 }}>Preços por supermercado</Text>
          </View>
        }
        renderItem={({ item, index }) => (
          <Card style={index === 0 ? { borderColor: theme.colors.primary } : undefined}>
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={{ color: theme.colors.text, fontWeight: '700' }}>{item.supermarket_name}</Text>
                <Text style={{ color: theme.colors.textMuted, fontSize: 12, marginTop: 2 }}>Atualizado em {formatDateBR(item.checked_at)}</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={{ color: index === 0 ? theme.colors.primary : theme.colors.text, fontWeight: '800', fontSize: 18 }}>
                  {formatCentsBRL(item.effective_price_cents)}
                </Text>
                {item.is_promo ? <Text style={{ color: theme.colors.success, fontSize: 12, fontWeight: '700' }}>Promoção</Text> : null}
              </View>
            </View>
          </Card>
        )}
        ListEmptyComponent={!loading ? <EmptyState title="Sem preços encontrados" description="Este produto ainda não tem preços cadastrados." /> : undefined}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 28, fontWeight: '800' },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
});
