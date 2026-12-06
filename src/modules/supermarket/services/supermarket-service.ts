import { getSupabaseClient } from '@/src/core/supabase';
import { appError, toAppError } from '@/src/core/utils/errors';
import { slugify } from '@/src/core/utils/slug';
import type { City, ServiceResult, Supermarket } from '@/src/shared/types/domain';

export async function getMySupermarket(ownerProfileId: string): Promise<ServiceResult<Supermarket | null>> {
  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('supermarkets')
      .select('*')
      .eq('owner_profile_id', ownerProfileId)
      .maybeSingle();
    if (error) return { data: null, error: toAppError(error) };
    return { data: (data as Supermarket | null) ?? null, error: null };
  } catch (err) {
    return { data: null, error: toAppError(err) };
  }
}

export async function getPilotCity(): Promise<ServiceResult<City | null>> {
  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('cities')
      .select('*')
      .eq('is_pilot', true)
      .eq('is_active', true)
      .order('created_at', { ascending: true })
      .limit(1)
      .maybeSingle();
    if (error) return { data: null, error: toAppError(error) };
    return { data: (data as City | null) ?? null, error: null };
  } catch (err) {
    return { data: null, error: toAppError(err) };
  }
}

export async function listCities(): Promise<ServiceResult<City[]>> {
  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.from('cities').select('*').eq('is_active', true).order('name');
    if (error) return { data: null, error: toAppError(error) };
    return { data: (data ?? []) as City[], error: null };
  } catch (err) {
    return { data: null, error: toAppError(err) };
  }
}

export type UpsertMySupermarketInput = {
  ownerProfileId: string;
  cityId: string;
  name: string;
  cnpj?: string;
  phone?: string;
  addressLine?: string;
  neighborhood?: string;
};

export async function createMySupermarket(input: UpsertMySupermarketInput): Promise<ServiceResult<Supermarket>> {
  try {
    const supabase = getSupabaseClient();
    const base = slugify(input.name) || 'supermercado';
    const slug = `${base}-${Math.random().toString(36).slice(2, 7)}`;
    const payload = {
      owner_profile_id: input.ownerProfileId,
      city_id: input.cityId,
      name: input.name.trim(),
      slug,
      cnpj: input.cnpj?.trim() || null,
      phone: input.phone?.trim() || null,
      address_line: input.addressLine?.trim() || null,
      neighborhood: input.neighborhood?.trim() || null,
      status: 'pending' as const,
    };
    const { data, error } = await supabase.from('supermarkets').insert(payload as never).select('*').single();
    if (error) return { data: null, error: toAppError(error) };
    return { data: data as Supermarket, error: null };
  } catch (err) {
    return { data: null, error: toAppError(err) };
  }
}

export async function updateMySupermarket(id: string, input: Partial<UpsertMySupermarketInput>): Promise<ServiceResult<Supermarket>> {
  try {
    const supabase = getSupabaseClient();
    const payload: Record<string, unknown> = {};
    if (input.cityId) payload.city_id = input.cityId;
    if (input.name) { payload.name = input.name.trim(); payload.slug = slugify(input.name); }
    if (input.cnpj !== undefined) payload.cnpj = input.cnpj?.trim() || null;
    if (input.phone !== undefined) payload.phone = input.phone?.trim() || null;
    if (input.addressLine !== undefined) payload.address_line = input.addressLine?.trim() || null;
    if (input.neighborhood !== undefined) payload.neighborhood = input.neighborhood?.trim() || null;
    if (Object.keys(payload).length === 0) return { data: null, error: appError('VALIDATION', 'Nenhuma alteração informada.') };
    const { data, error } = await supabase.from('supermarkets').update(payload as never).eq('id', id).select('*').single();
    if (error) return { data: null, error: toAppError(error) };
    return { data: data as Supermarket, error: null };
  } catch (err) {
    return { data: null, error: toAppError(err) };
  }
}
