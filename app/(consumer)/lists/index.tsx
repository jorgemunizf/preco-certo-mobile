import { Link, router } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Screen } from '@/src/shared/components/Screen';
import { Card } from '@/src/shared/components/Card';
import { Button } from '@/src/shared/components/Button';
import { Input } from '@/src/shared/components/Input';
import { EmptyState } from '@/src/shared/components/EmptyState';
import { getTheme } from '@/src/core/theme/theme';
import { useColorScheme } from '@/components/useColorScheme';
import { useAuthSession } from '@/src/modules/auth/hooks/use-auth-session';
import { createList, listMyLists } from '@/src/modules/lists/services/lists-service';
import type { ShoppingList } from '@/src/shared/types/domain';

export default function ListsScreen() {
  const theme = getTheme(useColorScheme());
  const { profile } = useAuthSession();
  const [lists, setLists] = useState<ShoppingList[]>([]);
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!profile) return;
    setError(null);
    const res = await listMyLists(profile.id);
    if (res.error) { setError(res.error.message); return; }
    setLists(res.data ?? []);
  }, [profile]);

  useEffect(() => { void load(); }, [load]);

  const onCreate = async () => {
    if (!profile || !name.trim()) return;
    setLoading(true);
    const res = await createList({ consumerProfileId: profile.id, name: name.trim() });
    setLoading(false);
    if (res.error) { setError(res.error.message); return; }
    setName('');
    await load();
    if (res.data) router.push(`/(consumer)/lists/${res.data.id}` as never);
  };

  return (
    <Screen scroll={false} padded={false}>
      <FlatList
        contentContainerStyle={{ padding: 16, gap: 12 }}
        data={lists}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} />}
        ListHeaderComponent={
          <View style={{ marginBottom: 8 }}>
            <Text style={[styles.title, { color: theme.colors.text }]}>Minhas listas</Text>
            <Text style={[styles.subtitle, { color: theme.colors.textMuted }]}>Listas sincronizadas na sua conta. Login obrigatório.</Text>
            <Card style={{ marginTop: 12 }}>
              <Input label="Nova lista" value={name} onChangeText={setName} placeholder="Ex.: Compras do mês" />
              <Button label="Criar lista" onPress={onCreate} loading={loading} disabled={!name.trim()} />
              {error ? <Text style={{ color: theme.colors.danger, marginTop: 8 }}>{error}</Text> : null}
            </Card>
            <View style={{ marginTop: 16 }}>
              <Text style={[styles.section, { color: theme.colors.text }]}>Suas listas</Text>
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <Link href={`/(consumer)/lists/${item.id}` as never} asChild>
            <Pressable>
              <Card>
                <Text style={{ color: theme.colors.text, fontSize: 16, fontWeight: '700' }}>{item.name}</Text>
                <Text style={{ color: theme.colors.textMuted, marginTop: 4, fontSize: 13 }}>Toque para abrir</Text>
              </Card>
            </Pressable>
          </Link>
        )}
        ListEmptyComponent={<EmptyState title="Nenhuma lista ainda" description="Crie sua primeira lista para comparar o melhor total." />}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 28, fontWeight: '800' },
  subtitle: { fontSize: 14, color: '#666', marginTop: 6, lineHeight: 20 },
  section: { fontSize: 16, fontWeight: '700' },
});
