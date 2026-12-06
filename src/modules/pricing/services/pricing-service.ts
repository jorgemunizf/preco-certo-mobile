import { getSupabaseClient } from '@/src/core/supabase';
import { toAppError } from '@/src/core/utils/errors';
import type { ProductPriceComparison, ServiceResult } from '@/src/shared/types/domain';

export async function getComparisonsByProduct(productId: string): Promise<ServiceResult<ProductPriceComparison[]>> {
  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('product_price_comparisons')
      .select('*')
      .eq('product_id', productId)
      .order('effective_price_cents', { ascending: true });
    if (error) return { data: null, error: toAppError(error) };
    return { data: (data ?? []) as ProductPriceComparison[], error: null };
  } catch (err) {
    return { data: null, error: toAppError(err) };
  }
}

export async function searchComparisons(query: string): Promise<ServiceResult<ProductPriceComparison[]>> {
  try {
    const supabase = getSupabaseClient();
    const q = query.trim();
    let req = supabase.from('product_price_comparisons').select('*').order('effective_price_cents', { ascending: true }).limit(50);
    if (q) {
      req = supabase
        .from('product_price_comparisons')
        .select('*')
        .or(`product_name.ilike.%${q}%,brand.ilike.%${q}%,barcode.eq.${q}`)
        .order('effective_price_cents', { ascending: true })
        .limit(50);
    }
    const { data, error } = await req;
    if (error) return { data: null, error: toAppError(error) };
    return { data: (data ?? []) as ProductPriceComparison[], error: null };
  } catch (err) {
    return { data: null, error: toAppError(err) };
  }
}
