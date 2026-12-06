import React from 'react';
import { Text } from 'react-native';
import { Screen } from '@/src/shared/components/Screen';
import { Button } from '@/src/shared/components/Button';
import { Card } from '@/src/shared/components/Card';
import { useAuthSession } from '@/src/modules/auth/hooks/use-auth-session';
import { signOut } from '@/src/modules/auth/services/auth-service';
import { router } from 'expo-router';
import { getTheme } from '@/src/core/theme/theme';
import { useColorScheme } from '@/components/useColorScheme';

export default function ConsumerProfile() {
  const { profile, session } = useAuthSession();
  const theme = getTheme(useColorScheme());
  return (
    <Screen>
      <Text style={{ fontSize: 28, fontWeight: '800', color: theme.colors.text, marginBottom: 16 }}>Meu perfil</Text>
      <Card>
        <Text style={{ color: theme.colors.textMuted }}>E-mail</Text>
        <Text style={{ color: theme.colors.text, fontSize: 16, marginBottom: 12 }}>{session?.user.email}</Text>
        <Text style={{ color: theme.colors.textMuted }}>Nome</Text>
        <Text style={{ color: theme.colors.text, fontSize: 16, marginBottom: 12 }}>{profile?.display_name ?? '-'}</Text>
        <Text style={{ color: theme.colors.textMuted }}>Perfil</Text>
        <Text style={{ color: theme.colors.text, fontSize: 16 }}>{profile?.role ?? 'consumer'}</Text>
      </Card>
      <Button label="Sair" variant="ghost" onPress={async () => { await signOut(); router.replace('/(public)'); }} style={{ marginTop: 16 }} />
    </Screen>
  );
}
