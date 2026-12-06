import { router } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useColorScheme } from '@/components/useColorScheme';
import { getTheme } from '@/src/core/theme/theme';
import { Screen } from '@/src/shared/components/Screen';
import { Card } from '@/src/shared/components/Card';
import { Input } from '@/src/shared/components/Input';
import { Button } from '@/src/shared/components/Button';
import { useAuthSession } from '@/src/modules/auth/hooks/use-auth-session';
import { getMySupermarket } from '@/src/modules/supermarket/services/supermarket-service';
import { listCategories, parseBRLToCents, upsertStoreProduct } from '@/src/modules/supermarket/services/products-service';
import type { Category } from '@/src/shared/types/domain';

export default function NewStoreProductScreen() {
  const theme = getTheme(useColorScheme());
  const { profile } = useAuthSession();
  const [supermarketId, setSupermarketId] = useState<string | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [barcode, setBarcode] = useState('');
  const [unit, setUnit] = useState('un');
  const [packageQuantity, setPackageQuantity] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [price, setPrice] = useState('');
  const [promoPrice, setPromoPrice] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!profile) return;
    const [marketRes, catRes] = await Promise.all([getMySupermarket(profile.id), listCategories()]);
    if (marketRes.data) setSupermarketId(marketRes.data.id);
    else setError(marketRes.error?.message ?? 'Cadastre seu supermercado antes.');
    if (catRes.data) setCategories(catRes.data);
  }, [profile]);

  useEffect(() => { void load(); }, [load]);

  const onSave = async () => {
    if (!supermarketId) { setError('Cadastre seu supermercado antes.'); return; }
    if (!name.trim()) { setError('Informe o nome do produto.'); return; }
    const priceCents = parseBRLToCents(price);
    if (priceCents == null) { setError('Informe um preço válido. Ex.: 9,99'); return; }
    const promoCents = promoPrice.trim() ? parseBRLToCents(promoPrice) : null;
    if (promoPrice.trim() && promoCents == null) { setError('Preço promocional inválido.'); return; }

    setLoading(true);
    setError(null);
    setMessage(null);
    const res = await upsertStoreProduct({
      supermarketId,
      name,
      brand,
      barcode,
      unit,
      packageQuantity: packageQuantity ? Number(packageQuantity.replace(',', '.')) : null,
      categoryId: categoryId || null,
      priceCents,
      promoPriceCents: promoCents,
    });
    setLoading(false);
    if (res.error) { setError(res.error.message); return; }
    setMessage('Produto/preço salvo com sucesso.');
    setName(''); setBrand(''); setBarcode(''); setPackageQuantity(''); setPrice(''); setPromoPrice('');
    setTimeout(() => router.replace('/(supermarket)/products'), 500);
  };

  return (
    <Screen>
      <Text style={[styles.title, { color: theme.colors.text }]}>Novo produto/preço</Text>
      <Text style={{ color: theme.colors.textMuted, marginBottom: 16, lineHeight: 20 }}>
        Cadastre o produto e o preço do seu supermercado. Se o código de barras já existir, o produto será vinculado.
      </Text>

      <Card>
        <Input label="Nome do produto *" value={name} onChangeText={setName} placeholder="Ex.: Arroz Tipo 1" />
        <Input label="Marca (opcional)" value={brand} onChangeText={setBrand} placeholder="Ex.: Tio João" />
        <Input label="Código de barras/EAN (opcional)" value={barcode} onChangeText={setBarcode} placeholder="789..." keyboardType="numeric" />
        <Input label="Unidade" value={unit} onChangeText={setUnit} placeholder="un, kg, l" autoCapitalize="none" />
        <Input label="Quantidade da embalagem (opcional)" value={packageQuantity} onChangeText={setPackageQuantity} placeholder="Ex.: 5" keyboardType="decimal-pad" />
        <Input label="ID da categoria (opcional)" value={categoryId} onChangeText={setCategoryId} placeholder="Cole o ID da categoria (MVP)" autoCapitalize="none" />
        {categories.length > 0 ? (
          <View style={{ marginBottom: 12 }}>
            <Text style={{ color: theme.colors.textMuted, fontSize: 12, marginBottom: 6 }}>Categorias disponíveis (toque para usar):</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {categories.map((c) => (
                <Text
                  key={c.id}
                  onPress={() => setCategoryId(c.id)}
                  style={{ color: categoryId === c.id ? theme.colors.primary : theme.colors.text, borderWidth: 1, borderColor: categoryId === c.id ? theme.colors.primary : theme.colors.border, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, fontSize: 12 }}
                >
                  {c.name}
                </Text>
              ))}
            </View>
          </View>
        ) : null}
        <Input label="Preço (R$) *" value={price} onChangeText={setPrice} placeholder="Ex.: 9,99" keyboardType="decimal-pad" />
        <Input label="Preço promocional (opcional)" value={promoPrice} onChangeText={setPromoPrice} placeholder="Ex.: 8,49" keyboardType="decimal-pad" />

        {error ? <Text style={{ color: theme.colors.danger, marginBottom: 10 }}>{error}</Text> : null}
        {message ? <Text style={{ color: theme.colors.success, marginBottom: 10 }}>{message}</Text> : null}
        <Button label="Salvar produto/preço" onPress={onSave} loading={loading} disabled={!supermarketId} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 28, fontWeight: '800', marginBottom: 8 },
});
