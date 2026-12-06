/**
 * Configuração pública do app. Apenas variáveis EXPO_PUBLIC_*.
 * Nunca inclua chaves secretas (service_role) aqui.
 */
import type { PilotCityConfig } from '@/src/shared/types/domain';

function readPublicEnv(name: string): string | undefined {
  const value = process.env[name];
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

export const env = {
  supabaseUrl: readPublicEnv('EXPO_PUBLIC_SUPABASE_URL'),
  supabaseAnonKey: readPublicEnv('EXPO_PUBLIC_SUPABASE_ANON_KEY'),
  pilotCity: {
    slug: readPublicEnv('EXPO_PUBLIC_PILOT_CITY_SLUG') ?? null,
    name: readPublicEnv('EXPO_PUBLIC_PILOT_CITY_NAME') ?? null,
  } satisfies PilotCityConfig,
} as const;

export function assertSupabaseEnv(): { url: string; anonKey: string } {
  const url = env.supabaseUrl;
  const anonKey = env.supabaseAnonKey;
  if (!url || !anonKey) {
    throw new Error(
      'Configuração do Supabase ausente. Defina EXPO_PUBLIC_SUPABASE_URL e EXPO_PUBLIC_SUPABASE_ANON_KEY no .env.local.'
    );
  }
  return { url, anonKey };
}
