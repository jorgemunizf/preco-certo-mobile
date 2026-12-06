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
import { createMySupermarket, getMySupermarket, getPilotCity, updateMySupermarket } from '@/src/modules/supermarket/services/supermarket-service';
import type { Supermarket } from '@/src/shared/types/domain';

export default function StoreSetupScreen() {
  const theme = getTheme(useColorScheme());
  const { profile } = useAuthSession();
  const [existing, setExisting] = useState<Supermarket | null>(null);
  const [cityId, setCityId] = useState('');
  const [name, setName] = useState('');
  const [cnpj, setCnpj] = useState('');
  const [phone, setPhone] = useState('');
  const [addressLine, setAddressLine] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!profile) return;
    setLoadingInitial(true);
    setError(null);
    const [marketRes, pilotRes] = await Promise.all([getMySupermarket(profile.id), getPilotCity()]);
    if (marketRes.error) setError(marketRes.error.message);
    if (marketRes.data) {
      const m = marketRes.data;
      setExisting(m);
      setCityId(m.city_id);
      setName(m.name);
      setCnpj(m.cnpj ?? '');
      setPhone(m.phone ?? '');
      setAddressLine(m.address_line ?? '');
      setNeighborhood(m.neighborhood ?? '');
    } else if (pilotRes.data) {
      setCityId(pilotRes.data.id);
    } else if (pilotRes.error) {
      setError((prev) => prev ?? pilotRes.error?.message ?? null);
    }
    setLoadingInitial(false);
  }, [profile]);

  useEffect(() => { void load(); }, [load]);

  const onSave = async () => {
    if (!profile) return;
    if (!name.trim()) { setError('Informe o nome do supermercado.'); return; }
    if (!cityId) { setError('Cidade piloto não encontrada. Crie uma cidade no Supabase (is_pilot=true).'); return; }
    setLoading(true);
    setError(null);
    setMessage(null);
    const payload = { ownerProfileId: profile.id, cityId, name, cnpj, phone, addressLine, neighborhood };
    const res = existing ? await updateMySupermarket(existing.id, payload) : await createMySupermarket(payload);
    setLoading(false);
    if (res.error) { setError(res.error.message); return; }
    setMessage(existing ? 'Dados atualizados.' : 'Supermercado cadastrado. Status inicial: pending (piloto).');
    if (!existing && res.data) setExisting(res.data);
    setTimeout(() => router.replace('/(supermarket)/dashboard'), 600);
  };

  return (
    <Screen>
      <Text style={[styles.title, { color: theme.colors.text }]}>{existing ? 'Editar supermercado' : 'Cadastrar supermercado'}</Text>
      <Text style={{ color: theme.colors.textMuted, marginBottom: 16, lineHeight: 20 }}>
        Autoatendimento (piloto). O cadastro é vinculado à sua conta.
      </Text>

      <Card>
        {loadingInitial ? <Text style={{ color: theme.colors.textMuted }}>Carregando...</Text> : null}
        <Input label="Nome do supermercado" value={name} onChangeText={setName} placeholder="Ex.: Mercado Central" />
        <Input label="CNPJ (opcional)" value={cnpj} onChangeText={setCnpj} placeholder="00.000.000/0000-00" />
        <Input label="Telefone/WhatsApp (opcional)" value={phone} onChangeText={setPhone} placeholder="(00) 00000-0000" />
        <Input label="Endereço (opcional)" value={addressLine} onChangeText={setAddressLine} placeholder="Rua, número" />
        <Input label="Bairro (opcional)" value={neighborhood} onChangeText={setNeighborhood} placeholder="Centro" />

        <View style={{ marginBottom: 12 }}>
          <Text style={{ color: theme.colors.textMuted, fontSize: 12, marginBottom: 4 }}>Cidade do piloto</Text>
          <Text style={{ color: theme.colors.text }}>{cityId ? 'Cidade piloto configurada (ID vinculado).' : 'Nenhuma cidade piloto encontrada.'}</Text>
          {!cityId ? <Text style={{ color: theme.colors.warning, marginTop: 6, fontSize: 12 }}>Crie um registro em `cities` com is_pilot=true no Supabase.</Text> : null}
        </View>

        {error ? <Text style={{ color: theme.colors.danger, marginBottom: 10 }}>{error}</Text> : null}
        {message ? <Text style={{ color: theme.colors.success, marginBottom: 10 }}>{message}</Text> : null}
        <Button label={existing ? 'Salvar alterações' : 'Cadastrar supermercado'} onPress={onSave} loading={loading} disabled={loadingInitial} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 28, fontWeight: '800', marginBottom: 8 },
});
