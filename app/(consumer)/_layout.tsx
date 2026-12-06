import { Redirect, Stack } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { useAuthSession } from '@/src/modules/auth/hooks/use-auth-session';
import { getTheme } from '@/src/core/theme/theme';
import { useColorScheme } from '@/components/useColorScheme';

export default function ConsumerLayout() {
  const { session, profile, loading } = useAuthSession();
  const theme = getTheme(useColorScheme());
  if (loading) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.background }}><ActivityIndicator color={theme.colors.primary} /></View>;
  if (!session) return <Redirect href="/(auth)/sign-in?redirect=/(consumer)/lists" />;
  if (profile?.role === 'supermarket_admin') return <Redirect href="/(supermarket)/dashboard" />;
  return <Stack />;
}
