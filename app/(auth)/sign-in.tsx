import { Link, router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Screen } from '@/src/shared/components/Screen';
import { Input } from '@/src/shared/components/Input';
import { Button } from '@/src/shared/components/Button';
import { getTheme } from '@/src/core/theme/theme';
import { useColorScheme } from '@/components/useColorScheme';
import { signIn, getCurrentProfile, getRoleDefaultRoute } from '@/src/modules/auth/services/auth-service';

export default function SignInScreen() {
  const theme = getTheme(useColorScheme());
  const params = useLocalSearchParams<{ redirect?: string }>();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async () => {
    setError(null);
    setLoading(true);
    const res = await signIn({ email, password });
    setLoading(false);
    if (res.error) {
      setError(res.error.message);
      return;
    }
    const profileRes = await getCurrentProfile();
    const role = profileRes.data?.role;
    const target = typeof params.redirect === 'string' && params.redirect.startsWith('/') ? params.redirect : getRoleDefaultRoute(role);
    router.replace(target as never);
  };

  return (
    <Screen>
      <Text style={[styles.title, { color: theme.colors.text }]}>Entrar</Text>
      <Text style={[styles.subtitle, { color: theme.colors.textMuted }]}>Acesse sua conta para sincronizar listas ou gerenciar seu supermercado.</Text>
      <Input label="E-mail" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="seu@email.com" />
      <Input label="Senha" value={password} onChangeText={setPassword} secureTextEntry placeholder="Sua senha" />
      {error ? <Text style={{ color: theme.colors.danger, marginBottom: 12 }}>{error}</Text> : null}
      <Button label="Entrar" onPress={onSubmit} loading={loading} disabled={!email || !password} />
      <View style={styles.links}>
        <Link href="/(auth)/sign-up" style={{ color: theme.colors.primary, fontWeight: '600' }}>Criar conta de consumidor</Link>
        <Link href="/(auth)/sign-up?role=supermarket_admin" style={{ color: theme.colors.primary, fontWeight: '600' }}>Cadastrar supermercado</Link>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 28, fontWeight: '800', marginBottom: 8 },
  subtitle: { fontSize: 15, lineHeight: 22, marginBottom: 24 },
  links: { marginTop: 20, gap: 12 },
});
