import { Link, router } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Screen } from '@/src/shared/components/Screen';
import { Card } from '@/src/shared/components/Card';
import { Button } from '@/src/shared/components/Button';
import { getTheme } from '@/src/core/theme/theme';
import { useColorScheme } from '@/components/useColorScheme';
import { env } from '@/src/core/config/env';
import { hasSupabaseConfig } from '@/src/core/supabase';

export default function HomeScreen() {
  const theme = getTheme(useColorScheme());
  const pilot = env.pilotCity.name || env.pilotCity.slug || 'Cidade piloto (a definir)';
  return (
    <Screen>
      <View style={styles.hero}>
        <Text style={[styles.kicker, { color: theme.colors.primary }]}>ECONOMIA DE VERDADE</Text>
        <Text style={[styles.title, { color: theme.colors.text }]}>Preço Certo</Text>
        <Text style={[styles.subtitle, { color: theme.colors.textMuted }]}>
          Compare preços de supermercados e monte sua lista com o melhor total.
        </Text>
        <Text style={[styles.pilot, { color: theme.colors.textMuted }]}>Piloto: {pilot} (configurável)</Text>
      </View>

      {!hasSupabaseConfig() ? (
        <Card style={{ marginBottom: 16, borderColor: theme.colors.warning }}>
          <Text style={{ color: theme.colors.text, fontWeight: '700', marginBottom: 6 }}>Configuração necessária</Text>
          <Text style={{ color: theme.colors.textMuted }}>
            Defina EXPO_PUBLIC_SUPABASE_URL e EXPO_PUBLIC_SUPABASE_ANON_KEY no .env.local para habilitar dados reais.
          </Text>
        </Card>
      ) : null}

      <View style={styles.actions}>
        <Button label="Buscar produtos" onPress={() => router.push('/(public)/search')} />
        <Button label="Escanear código de barras" variant="secondary" onPress={() => router.push('/(public)/scan')} />
        <Button label="Comparar preços" variant="ghost" onPress={() => router.push('/(public)/compare')} />
      </View>

      <Card style={{ marginTop: 24 }}>
        <Text style={[styles.cardTitle, { color: theme.colors.text }]}>Como funciona</Text>
        <Text style={[styles.cardText, { color: theme.colors.textMuted }]}>1. Busque ou escaneie um produto.</Text>
        <Text style={[styles.cardText, { color: theme.colors.textMuted }]}>2. Compare preços entre supermercados.</Text>
        <Text style={[styles.cardText, { color: theme.colors.textMuted }]}>3. Crie sua lista (login necessário) e veja onde sai mais barato.</Text>
      </Card>

      <View style={{ marginTop: 24, gap: 8 }}>
        <Text style={[styles.cardTitle, { color: theme.colors.text }]}>Área do supermercado</Text>
        <Text style={{ color: theme.colors.textMuted, marginBottom: 8 }}>Cadastre seu mercado e mantenha preços atualizados (autoatendimento).</Text>
        <Link href="/(auth)/sign-up?role=supermarket_admin" asChild>
          <Button label="Cadastrar supermercado" variant="secondary" onPress={() => router.push('/(auth)/sign-up?role=supermarket_admin')} />
        </Link>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { paddingVertical: 16 },
  kicker: { fontSize: 12, fontWeight: '800', letterSpacing: 1.2, marginBottom: 8 },
  title: { fontSize: 36, fontWeight: '800', marginBottom: 8 },
  subtitle: { fontSize: 16, lineHeight: 24 },
  pilot: { marginTop: 10, fontSize: 13 },
  actions: { gap: 12, marginTop: 8 },
  cardTitle: { fontSize: 16, fontWeight: '700', marginBottom: 8 },
  cardText: { fontSize: 14, lineHeight: 22, marginBottom: 4 },
});
