/**
 * Contratos de domínio compartilhados (fonte única no app).
 * Mantém alinhamento com o schema Supabase.
 */

export type UUID = string;
export type ISODateString = string;

export type UserRole = 'consumer' | 'supermarket_admin' | 'admin';

export type Profile = {
  id: UUID; // auth.users.id
  role: UserRole;
  display_name: string | null;
  phone: string | null;
  avatar_url: string | null;
  created_at: ISODateString;
  updated_at: ISODateString;
};

export type City = {
  id: UUID;
  name: string;
  state: string; // UF
  slug: string;
  is_pilot: boolean;
  is_active: boolean;
  created_at: ISODateString;
};

export type SupermarketStatus = 'pending' | 'active' | 'suspended';

export type Supermarket = {
  id: UUID;
  owner_profile_id: UUID;
  city_id: UUID;
  name: string;
  slug: string;
  cnpj: string | null;
  phone: string | null;
  address_line: string | null;
  neighborhood: string | null;
  latitude: number | null;
  longitude: number | null;
  logo_url: string | null;
  status: SupermarketStatus;
  created_at: ISODateString;
  updated_at: ISODateString;
};

export type Category = {
  id: UUID;
  name: string;
  slug: string;
  icon: string | null;
  sort_order: number;
};

export type Product = {
  id: UUID;
  category_id: UUID | null;
  name: string;
  brand: string | null;
  barcode: string | null;
  unit: string; // ex: un, kg, l
  package_quantity: number | null;
  image_url: string | null;
  normalized_name: string;
  created_at: ISODateString;
  updated_at: ISODateString;
};

export type PriceSource = 'manual' | 'import';

export type Price = {
  id: UUID;
  supermarket_id: UUID;
  product_id: UUID;
  price_cents: number; // inteiro para evitar float
  promo_price_cents: number | null;
  is_promo: boolean;
  source: PriceSource;
  checked_at: ISODateString;
  created_at: ISODateString;
  updated_at: ISODateString;
};

/** Produto com menor preço encontrado (view de comparação). */
export type ProductPriceComparison = {
  product_id: UUID;
  product_name: string;
  brand: string | null;
  barcode: string | null;
  unit: string;
  package_quantity: number | null;
  image_url: string | null;
  supermarket_id: UUID;
  supermarket_name: string;
  city_id: UUID;
  city_slug: string;
  price_cents: number;
  promo_price_cents: number | null;
  effective_price_cents: number;
  is_promo: boolean;
  checked_at: ISODateString;
};

export type ShoppingList = {
  id: UUID;
  consumer_profile_id: UUID;
  name: string;
  city_id: UUID | null;
  created_at: ISODateString;
  updated_at: ISODateString;
};

export type ShoppingListItem = {
  id: UUID;
  list_id: UUID;
  product_id: UUID | null;
  custom_name: string | null; // item livre sem produto cadastrado
  quantity: number;
  is_checked: boolean;
  notes: string | null;
  created_at: ISODateString;
  updated_at: ISODateString;
};

/** Comparação de total da lista por supermercado. */
export type ListSupermarketTotal = {
  list_id: UUID;
  supermarket_id: UUID;
  supermarket_name: string;
  total_cents: number;
  matched_items: number;
  missing_items: number;
};

/** Resultado padrão de serviços. */
export type ServiceResult<T> =
  | { data: T; error: null }
  | { data: null; error: AppError };

export type AppErrorCode =
  | 'AUTH_REQUIRED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'VALIDATION'
  | 'NETWORK'
  | 'CONFLICT'
  | 'UNKNOWN';

export type AppError = {
  code: AppErrorCode;
  message: string;
  cause?: unknown;
};

export type PilotCityConfig = {
  slug: string | null;
  name: string | null;
};
