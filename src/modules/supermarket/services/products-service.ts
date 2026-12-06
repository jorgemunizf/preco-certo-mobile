import { getSupabaseClient } from '@/src/core/supabase';
import { appError, toAppError } from '@/src/core/utils/errors';
import type { Category, Price, Product, ServiceResult } from '@/src/shared/types/domain';

export type StoreProductRow = Price & {
  product: Pick<Product, 'id' | 'name' | 'brand' | 'barcode' | 'unit' | 'package_quantity' | 'image_url' | 'category_id'> | null;
};

export async function listCategories(): Promise<ServiceResult<Category[]>> {
  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.from('categories').select('*').order('sort_order').order('name');
    if (error) return { data: null, error: toAppError(error) };
    return { data: (data ?? []) as Category[], error: null };
  } catch (err) {
    return { data: null, error: toAppError(err) };
  }
}

export async function listMyStoreProducts(supermarketId: string): Promise<ServiceResult<StoreProductRow[]>> {
  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('prices')
      .select('*, product:products(id,name,brand,barcode,unit,package_quantity,image_url,category_id)')
      .eq('supermarket_id', supermarketId)
      .order('updated_at', { ascending: false });
    if (error) return { data: null, error: toAppError(error) };
    return { data: (data ?? []) as unknown as StoreProductRow[], error: null };
  } catch (err) {
    return { data: null, error: toAppError(err) };
  }
}

export type UpsertStoreProductInput = {
  supermarketId: string;
  productId?: string;
  name: string;
  brand?: string;
  barcode?: string;
  unit: string;
  packageQuantity?: number | null;
  categoryId?: string | null;
  priceCents: number;
  promoPriceCents?: number | null;
};

function toCents(value: string): number | null {
  const normalized = value.replace(/\./g, '').replace(',', '.').replace(/[^0-9.]/g, '');
  if (!normalized) return null;
  const n = Number(normalized);
  if (!Number.isFinite(n) || n < 0) return null;
  return Math.round(n * 100);
}

export function parseBRLToCents(value: string): number | null {
  return toCents(value);
}

export async function upsertStoreProduct(input: UpsertStoreProductInput): Promise<ServiceResult<{ productId: string; priceId: string }>> {
  try {
    const supabase = getSupabaseClient();
    let productId = input.productId;

    if (!productId) {
      const barcode = input.barcode?.trim() || null;
      if (barcode) {
        const { data: existing, error: existingErr } = await supabase.from('products').select('id').eq('barcode', barcode).maybeSingle();
        if (existingErr) return { data: null, error: toAppError(existingErr) };
        if (existing?.id) productId = existing.id as string;
      }
    }

    if (!productId) {
      const productPayload = {
        name: input.name.trim(),
        brand: input.brand?.trim() || null,
        barcode: input.barcode?.trim() || null,
        unit: input.unit.trim() || 'un',
        package_quantity: input.packageQuantity ?? null,
        category_id: input.categoryId || null,
      };
      const { data: createdProduct, error: createProductErr } = await supabase
        .from('products')
        .insert(productPayload as never)
        .select('id')
        .single();
      if (createProductErr) return { data: null, error: toAppError(createProductErr) };
      productId = (createdProduct as { id: string }).id;
    } else {
      const { error: updateProductErr } = await supabase
        .from('products')
        .update({
          name: input.name.trim(),
          brand: input.brand?.trim() || null,
          barcode: input.barcode?.trim() || null,
          unit: input.unit.trim() || 'un',
          package_quantity: input.packageQuantity ?? null,
          category_id: input.categoryId || null,
        } as never)
        .eq('id', productId);
      if (updateProductErr) return { data: null, error: toAppError(updateProductErr) };
    }

    if (input.priceCents < 0) return { data: null, error: appError('VALIDATION', 'Preço inválido.') };

    const pricePayload = {
      supermarket_id: input.supermarketId,
      product_id: productId,
      price_cents: input.priceCents,
      promo_price_cents: input.promoPriceCents ?? null,
      is_promo: (input.promoPriceCents ?? null) !== null,
      checked_at: new Date().toISOString(),
      source: 'manual' as const,
    };

    const { data: upserted, error: upsertErr } = await supabase
      .from('prices')
      .upsert(pricePayload as never, { onConflict: 'supermarket_id,product_id' })
      .select('id')
      .single();
    if (upsertErr) return { data: null, error: toAppError(upsertErr) };

    return { data: { productId, priceId: (upserted as { id: string }).id }, error: null };
  } catch (err) {
    return { data: null, error: toAppError(err) };
  }
}

export async function deleteStoreProductPrice(priceId: string): Promise<ServiceResult<null>> {
  try {
    const supabase = getSupabaseClient();
    const { error } = await supabase.from('prices').delete().eq('id', priceId);
    if (error) return { data: null, error: toAppError(error) };
    return { data: null, error: null };
  } catch (err) {
    return { data: null, error: toAppError(err) };
  }
}
