import { getSupabaseClient } from '@/src/core/supabase';
import { appError, toAppError } from '@/src/core/utils/errors';
import type { Profile, ServiceResult, UserRole } from '@/src/shared/types/domain';

export type SignInInput = { email: string; password: string };
export type SignUpInput = { email: string; password: string; displayName?: string; role: 'consumer' | 'supermarket_admin' };

export async function signIn(input: SignInInput): Promise<ServiceResult<{ userId: string }>> {
  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: input.email.trim(),
      password: input.password,
    });
    if (error) return { data: null, error: appError('AUTH_REQUIRED', error.message, error) };
    if (!data.user) return { data: null, error: appError('AUTH_REQUIRED', 'Não foi possível autenticar.') };
    return { data: { userId: data.user.id }, error: null };
  } catch (err) {
    return { data: null, error: toAppError(err) };
  }
}

export async function signUp(input: SignUpInput): Promise<ServiceResult<{ userId: string; needsEmailConfirmation: boolean }>> {
  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.auth.signUp({
      email: input.email.trim(),
      password: input.password,
      options: {
        data: {
          display_name: input.displayName?.trim() || null,
          role: input.role,
        },
      },
    });
    if (error) return { data: null, error: appError('VALIDATION', error.message, error) };
    if (!data.user) return { data: null, error: appError('UNKNOWN', 'Não foi possível criar a conta.') };
    return { data: { userId: data.user.id, needsEmailConfirmation: !data.session }, error: null };
  } catch (err) {
    return { data: null, error: toAppError(err) };
  }
}

export async function signOut(): Promise<ServiceResult<null>> {
  try {
    const supabase = getSupabaseClient();
    const { error } = await supabase.auth.signOut();
    if (error) return { data: null, error: toAppError(error) };
    return { data: null, error: null };
  } catch (err) {
    return { data: null, error: toAppError(err) };
  }
}

export async function getCurrentProfile(): Promise<ServiceResult<Profile | null>> {
  try {
    const supabase = getSupabaseClient();
    const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
    if (sessionError) return { data: null, error: toAppError(sessionError) };
    const user = sessionData.session?.user;
    if (!user) return { data: null, error: null };

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();

    if (error) return { data: null, error: toAppError(error) };
    return { data: (data as Profile | null) ?? null, error: null };
  } catch (err) {
    return { data: null, error: toAppError(err) };
  }
}

export function getRoleDefaultRoute(role: UserRole | null | undefined): string {
  if (role === 'supermarket_admin') return '/(supermarket)/dashboard';
  if (role === 'consumer') return '/(consumer)/lists';
  return '/(public)';
}
