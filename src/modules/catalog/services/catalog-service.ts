import { getSupabaseClient } from '@/src/core/supabase';
import { toAppError } from '@/src/core/utils/errors';
import type { Product, ServiceResult } from '@/src/shared/types/domain';

export async function searchProducts(query: string): Promise<ServiceResult<Product[]>> {
  try {
    const supabase = getSupabaseClient();
    const q = query.trim();
    let req = supabase.from('products').select('*').order('name', { ascending: true }).limit(30);
    if (q) {
      // busca simples por nome/marca/barcode
      req = supabase
        .from('products')
        .select('*')
        .or(`name.ilike.%${q}%,brand.ilike.%${q}%,barcode.eq.${q}`)
        .order('name', { ascending: true })
        .limit(30);
    }
    const { data, error } = await req;
    if (error) return { data: null, error: toAppError(error) };
    return { data: (data ?? []) as Product[], error: null };
  } catch (err) {
    return { data: null, error: toAppError(err) };
  }
}

export async function getProductByBarcode(barcode: string): Promise<ServiceResult<Product | null>> {
  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.from('products').select('*').eq('barcode', barcode.trim()).maybeSingle();
    if (error) return { data: null, error: toAppError(error) };
    return { data: (data as Product | null) ?? null, error: null };
  } catch (err) {
    return { data: null, error: toAppError(err) };
  }
}
