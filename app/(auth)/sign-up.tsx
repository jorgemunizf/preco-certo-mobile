import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { Screen } from '@/src/shared/components/Screen';
import { Input } from '@/src/shared/components/Input';
import { Button } from '@/src/shared/components/Button';
import { getTheme } from '@/src/core/theme/theme';
import { useColorScheme } from '@/components/useColorScheme';
import { signUp } from '@/src/modules/auth/services/auth-service';

export default function SignUpScreen() {
  const theme = getTheme(useColorScheme());
  const params = useLocalSearchParams<{ role?: string }>();
  const role = params.role === 'supermarket_admin' ? 'supermarket_admin' : 'consumer';
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const onSubmit = async () => {
    setError(null);
    setMessage(null);
    setLoading(true);
    const res = await signUp({ email, password, displayName, role });
    setLoading(false);
    if (res.error) {
      setError(res.error.message);
      return;
    }
    if (res.data?.needsEmailConfirmation) {
      setMessage('Conta criada. Confirme seu e-mail para entrar.');
      return;
    }
    router.replace(role === 'supermarket_admin' ? '/(supermarket)/dashboard' : '/(consumer)/lists');
  };

  return (
    <Screen>
      <Text style={[styles.title, { color: theme.colors.text }]}>{role === 'supermarket_admin' ? 'Cadastrar supermercado' : 'Criar conta'}</Text>
      <Text style={[styles.subtitle, { color: theme.colors.textMuted }]}>
        {role === 'supermarket_admin'
          ? 'Autoatendimento: crie sua conta para cadastrar e gerenciar seu supermercado.'
          : 'Crie sua conta para salvar e sincronizar suas listas de compras.'}
      </Text>
      <Input label="Nome" value={displayName} onChangeText={setDisplayName} placeholder="Seu nome" />
      <Input label="E-mail" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="seu@email.com" />
      <Input label="Senha" value={password} onChangeText={setPassword} secureTextEntry placeholder="Mínimo 6 caracteres" />
      {error ? <Text style={{ color: theme.colors.danger, marginBottom: 12 }}>{error}</Text> : null}
      {message ? <Text style={{ color: theme.colors.success, marginBottom: 12 }}>{message}</Text> : null}
      <Button label="Criar conta" onPress={onSubmit} loading={loading} disabled={!email || password.length < 6} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 28, fontWeight: '800', marginBottom: 8 },
  subtitle: { fontSize: 15, lineHeight: 22, marginBottom: 24 },
});
