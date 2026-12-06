import { useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Screen } from '@/src/shared/components/Screen';
import { Card } from '@/src/shared/components/Card';
import { Input } from '@/src/shared/components/Input';
import { Button } from '@/src/shared/components/Button';
import { EmptyState } from '@/src/shared/components/EmptyState';
import { getTheme } from '@/src/core/theme/theme';
import { useColorScheme } from '@/components/useColorScheme';
import { addListItem, listItems, toggleListItem, deleteListItem } from '@/src/modules/lists/services/lists-service';
import type { ShoppingListItem } from '@/src/shared/types/domain';

export default function ListDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = getTheme(useColorScheme());
  const [items, setItems] = useState<ShoppingListItem[]>([]);
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!id) return;
    const res = await listItems(id);
    if (res.error) { setError(res.error.message); return; }
    setItems(res.data ?? []);
  }, [id]);

  useEffect(() => { void load(); }, [load]);

  const onAdd = async () => {
    if (!id || !name.trim()) return;
    const res = await addListItem({ listId: id, customName: name.trim(), quantity: 1 });
    if (res.error) { setError(res.error.message); return; }
    setName('');
    await load();
  };

  return (
    <Screen scroll={false} padded={false}>
      <FlatList
        contentContainerStyle={{ padding: 16, gap: 10 }}
        data={items}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          <View style={{ marginBottom: 8 }}>
            <Text style={[styles.title, { color: theme.colors.text }]}>Lista</Text>
            <Card style={{ marginTop: 12 }}>
              <Input label="Adicionar item" value={name} onChangeText={setName} placeholder="Ex.: Arroz 5kg" />
              <Button label="Adicionar" onPress={onAdd} disabled={!name.trim()} />
              {error ? <Text style={{ color: theme.colors.danger, marginTop: 8 }}>{error}</Text> : null}
            </Card>
          </View>
        }
        renderItem={({ item }) => (
          <Card>
            <View style={styles.row}>
              <Pressable
                onPress={async () => { await toggleListItem(item.id, !item.is_checked); await load(); }}
                style={[styles.check, { borderColor: theme.colors.border, backgroundColor: item.is_checked ? theme.colors.primary : 'transparent' }]}
              />
              <View style={{ flex: 1 }}>
                <Text style={{ color: theme.colors.text, fontSize: 16, textDecorationLine: item.is_checked ? 'line-through' : 'none' }}>{item.custom_name ?? 'Produto'}</Text>
                <Text style={{ color: theme.colors.textMuted, fontSize: 12 }}>Qtd: {String(item.quantity)}</Text>
              </View>
              <Pressable onPress={async () => { await deleteListItem(item.id); await load(); }}>
                <Text style={{ color: theme.colors.danger, fontWeight: '600' }}>Remover</Text>
              </Pressable>
            </View>
          </Card>
        )}
        ListEmptyComponent={<EmptyState title="Lista vazia" description="Adicione itens para organizar sua compra." />}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 28, fontWeight: '800' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  check: { width: 24, height: 24, borderRadius: 6, borderWidth: 2 },
});
