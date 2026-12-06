import { router } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useColorScheme } from '@/components/useColorScheme';
import { getTheme } from '@/src/core/theme/theme';
import { Screen } from '@/src/shared/components/Screen';
import { Card } from '@/src/shared/components/Card';
import { Button } from '@/src/shared/components/Button';
import { EmptyState } from '@/src/shared/components/EmptyState';
import { PriceTag } from '@/src/shared/components/PriceTag';
import { useAuthSession } from '@/src/modules/auth/hooks/use-auth-session';
import { getMySupermarket } from '@/src/modules/supermarket/services/supermarket-service';
import { deleteStoreProductPrice, listMyStoreProducts, type StoreProductRow } from '@/src/modules/supermarket/services/products-service';
import { formatDateBR } from '@/src/core/utils/format';

export default function SupermarketProductsScreen() {
  const theme = getTheme(useColorScheme());
  const { profile } = useAuthSession();
  const [rows, setRows] = useState<StoreProductRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [supermarketId, setSupermarketId] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!profile) return;
    setLoading(true);
    setError(null);
    const marketRes = await getMySupermarket(profile.id);
    if (marketRes.error || !marketRes.data) {
      setError(marketRes.error?.message ?? 'Cadastre seu supermercado antes de adicionar produtos.');
      setRows([]);
      setSupermarketId(null);
      setLoading(false);
      return;
    }
    setSupermarketId(marketRes.data.id);
    const res = await listMyStoreProducts(marketRes.data.id);
    if (res.error) setError(res.error.message);
    setRows(res.data ?? []);
    setLoading(false);
  }, [profile]);

  useEffect(() => { void load(); }, [load]);

  const onDelete = async (priceId: string) => {
    const res = await deleteStoreProductPrice(priceId);
    if (res.error) { setError(res.error.message); return; }
    await load();
  };

  return (
    <Screen scroll={false} padded={false}>
      <FlatList
        contentContainerStyle={{ padding: 16, gap: 12 }}
        data={rows}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
        ListHeaderComponent={
          <View style={{ gap: 8, marginBottom: 4 }}>
            <Text style={[styles.title, { color: theme.colors.text }]}>Produtos e preços</Text>
            <Text style={{ color: theme.colors.textMuted }}>Cadastre preços do seu supermercado. O consumidor verá a comparação.</Text>
            <Button label="Novo produto/preço" onPress={() => router.push('/(supermarket)/products/new')} disabled={!supermarketId} />
            {!supermarketId && !loading ? <Button label="Cadastrar supermercado" variant="secondary" onPress={() => router.push('/(supermarket)/store-setup')} /> : undefined}
            {error ? <Text style={{ color: theme.colors.danger }}>{error}</Text> : null}
          </View>
        }
        renderItem={({ item }) => (
          <Card>
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={{ color: theme.colors.text, fontSize: 16, fontWeight: '700' }}>{item.product?.name ?? 'Produto'}</Text>
                <Text style={{ color: theme.colors.textMuted, marginTop: 2 }}>
                  {[item.product?.brand, item.product?.unit].filter(Boolean).join(' • ') || 'Sem detalhes'}
                </Text>
                {item.product?.barcode ? <Text style={{ color: theme.colors.textMuted, marginTop: 2, fontSize: 12 }}>EAN: {item.product.barcode}</Text> : null}
                <Text style={{ color: theme.colors.textMuted, marginTop: 6, fontSize: 12 }}>Atualizado em {formatDateBR(item.checked_at)}</Text>
              </View>
              <View style={{ alignItems: 'flex-end', gap: 8 }}>
                <PriceTag cents={item.promo_price_cents ?? item.price_cents} />
                <Pressable onPress={() => void onDelete(item.id)}>
                  <Text style={{ color: theme.colors.danger, fontWeight: '600' }}>Remover</Text>
                </Pressable>
              </View>
            </View>
          </Card>
        )}
        ListEmptyComponent={!loading ? <EmptyState title="Nenhum preço cadastrado" description="Cadastre seu primeiro produto para aparecer na comparação." /> : undefined}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 28, fontWeight: '800' },
  row: { flexDirection: 'row', gap: 12 },
});
