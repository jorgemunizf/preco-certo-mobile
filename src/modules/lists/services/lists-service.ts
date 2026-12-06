import { getSupabaseClient } from '@/src/core/supabase';
import { toAppError } from '@/src/core/utils/errors';
import type { ServiceResult, ShoppingList, ShoppingListItem } from '@/src/shared/types/domain';

export async function listMyLists(consumerProfileId: string): Promise<ServiceResult<ShoppingList[]>> {
  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('shopping_lists')
      .select('*')
      .eq('consumer_profile_id', consumerProfileId)
      .order('updated_at', { ascending: false });
    if (error) return { data: null, error: toAppError(error) };
    return { data: (data ?? []) as ShoppingList[], error: null };
  } catch (err) {
    return { data: null, error: toAppError(err) };
  }
}

export async function createList(input: { consumerProfileId: string; name: string }): Promise<ServiceResult<ShoppingList>> {
  try {
    const supabase = getSupabaseClient();
    const payload = { consumer_profile_id: input.consumerProfileId, name: input.name };
    const { data, error } = await supabase
      .from('shopping_lists')
      .insert(payload as never)
      .select('*')
      .single();
    if (error) return { data: null, error: toAppError(error) };
    return { data: data as ShoppingList, error: null };
  } catch (err) {
    return { data: null, error: toAppError(err) };
  }
}

export async function listItems(listId: string): Promise<ServiceResult<ShoppingListItem[]>> {
  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('shopping_list_items')
      .select('*')
      .eq('list_id', listId)
      .order('created_at', { ascending: true });
    if (error) return { data: null, error: toAppError(error) };
    return { data: (data ?? []) as ShoppingListItem[], error: null };
  } catch (err) {
    return { data: null, error: toAppError(err) };
  }
}

export async function addListItem(input: { listId: string; customName: string; quantity: number }): Promise<ServiceResult<ShoppingListItem>> {
  try {
    const supabase = getSupabaseClient();
    const payload = { list_id: input.listId, custom_name: input.customName, quantity: input.quantity };
    const { data, error } = await supabase
      .from('shopping_list_items')
      .insert(payload as never)
      .select('*')
      .single();
    if (error) return { data: null, error: toAppError(error) };
    return { data: data as ShoppingListItem, error: null };
  } catch (err) {
    return { data: null, error: toAppError(err) };
  }
}

export async function toggleListItem(itemId: string, isChecked: boolean): Promise<ServiceResult<null>> {
  try {
    const supabase = getSupabaseClient();
    const { error } = await supabase.from('shopping_list_items').update({ is_checked: isChecked } as never).eq('id', itemId);
    if (error) return { data: null, error: toAppError(error) };
    return { data: null, error: null };
  } catch (err) {
    return { data: null, error: toAppError(err) };
  }
}

export async function deleteListItem(itemId: string): Promise<ServiceResult<null>> {
  try {
    const supabase = getSupabaseClient();
    const { error } = await supabase.from('shopping_list_items').delete().eq('id', itemId);
    if (error) return { data: null, error: toAppError(error) };
    return { data: null, error: null };
  } catch (err) {
    return { data: null, error: toAppError(err) };
  }
}
