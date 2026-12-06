import { Link, router } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useColorScheme } from '@/components/useColorScheme';
import { getTheme } from '@/src/core/theme/theme';
import { Screen } from '@/src/shared/components/Screen';
import { Card } from '@/src/shared/components/Card';
import { Button } from '@/src/shared/components/Button';
import { EmptyState } from '@/src/shared/components/EmptyState';
import { useAuthSession } from '@/src/modules/auth/hooks/use-auth-session';
import { getMySupermarket } from '@/src/modules/supermarket/services/supermarket-service';
import { listMyStoreProducts } from '@/src/modules/supermarket/services/products-service';
import type { Supermarket } from '@/src/shared/types/domain';
import { signOut } from '@/src/modules/auth/services/auth-service';

export default function SupermarketDashboard() {
  const theme = getTheme(useColorScheme());
  const { profile } = useAuthSession();
  const [market, setMarket] = useState<Supermarket | null>(null);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!profile) return;
    setLoading(true);
    setError(null);
    const m = await getMySupermarket(profile.id);
    if (m.error) {
      setError(m.error.message);
      setLoading(false);
      return;
    }
    setMarket(m.data);
    if (m.data) {
      const p = await listMyStoreProducts(m.data.id);
      if (!p.error) setCount((p.data ?? []).length);
    } else {
      setCount(0);
    }
    setLoading(false);
  }, [profile]);

  useEffect(() => { void load(); }, [load]);

  return (
    <Screen scroll={false} padded={false}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }} refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}>
        <Text style={[styles.title, { color: theme.colors.text }]}>Painel do supermercado</Text>
        <Text style={{ color: theme.colors.textMuted }}>Autoatendimento: cadastre sua loja e mantenha os preços atualizados.</Text>
        {error ? <Text style={{ color: theme.colors.danger }}>{error}</Text> : null}

        {!market ? (
          <EmptyState
            title="Nenhum supermercado cadastrado"
            description="Cadastre seu supermercado para começar a publicar produtos e preços."
            actionLabel="Cadastrar supermercado"
            onAction={() => router.push('/(supermarket)/store-setup')}
          />
        ) : (
          <>
            <Card>
              <Text style={{ color: theme.colors.textMuted, fontSize: 12 }}>Supermercado</Text>
              <Text style={{ color: theme.colors.text, fontSize: 20, fontWeight: '800', marginTop: 4 }}>{market.name}</Text>
              <Text style={{ color: theme.colors.textMuted, marginTop: 6 }}>Status: {market.status}</Text>
              <Text style={{ color: theme.colors.textMuted, marginTop: 2 }}>Produtos com preço cadastrado: {count}</Text>
              <View style={{ marginTop: 12, gap: 8 }}>
                <Button label="Editar dados da loja" variant="secondary" onPress={() => router.push('/(supermarket)/store-setup')} />
                <Button label="Gerenciar produtos e preços" onPress={() => router.push('/(supermarket)/products')} />
              </View>
            </Card>

            <Card>
              <Text style={{ color: theme.colors.text, fontWeight: '700', marginBottom: 8 }}>Próximos passos do piloto</Text>
              <Text style={{ color: theme.colors.textMuted, lineHeight: 20 }}>- Cadastre os produtos com preço.</Text>
              <Text style={{ color: theme.colors.textMuted, lineHeight: 20 }}>- Use o código de barras quando houver para melhorar a comparação.</Text>
              <Text style={{ color: theme.colors.textMuted, lineHeight: 20 }}>- Mantenha os preços atualizados (campo "atualizado em" aparece para o consumidor).</Text>
            </Card>
          </>
        )}

        <View style={{ marginTop: 8, gap: 8 }}>
          <Link href="/(public)" style={{ color: theme.colors.primary, fontWeight: '600' }}>Ver área pública</Link>
          <Button label="Sair" variant="ghost" onPress={async () => { await signOut(); router.replace('/(public)'); }} />
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 28, fontWeight: '800' },
});
