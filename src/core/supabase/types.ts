/**
 * Tipagem mínima do banco (alinhada às migrations).
 * Mantida manualmente para o MVP; pode ser substituída por geração do Supabase CLI.
 */
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          role: 'consumer' | 'supermarket_admin' | 'admin';
          display_name: string | null;
          phone: string | null;
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          role?: 'consumer' | 'supermarket_admin' | 'admin';
          display_name?: string | null;
          phone?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          role?: 'consumer' | 'supermarket_admin' | 'admin';
          display_name?: string | null;
          phone?: string | null;
          avatar_url?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      cities: {
        Row: {
          id: string;
          name: string;
          state: string;
          slug: string;
          is_pilot: boolean;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          state: string;
          slug: string;
          is_pilot?: boolean;
          is_active?: boolean;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['cities']['Insert']>;
        Relationships: [];
      };
      supermarkets: {
        Row: {
          id: string;
          owner_profile_id: string;
          city_id: string;
          name: string;
          slug: string;
          cnpj: string | null;
          phone: string | null;
          address_line: string | null;
          neighborhood: string | null;
          latitude: number | null;
          longitude: number | null;
          logo_url: string | null;
          status: 'pending' | 'active' | 'suspended';
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_profile_id: string;
          city_id: string;
          name: string;
          slug: string;
          cnpj?: string | null;
          phone?: string | null;
          address_line?: string | null;
          neighborhood?: string | null;
          latitude?: number | null;
          longitude?: number | null;
          logo_url?: string | null;
          status?: 'pending' | 'active' | 'suspended';
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['supermarkets']['Insert']>;
        Relationships: [];
      };
      categories: {
        Row: { id: string; name: string; slug: string; icon: string | null; sort_order: number };
        Insert: { id?: string; name: string; slug: string; icon?: string | null; sort_order?: number };
        Update: Partial<Database['public']['Tables']['categories']['Insert']>;
        Relationships: [];
      };
      products: {
        Row: {
          id: string;
          category_id: string | null;
          name: string;
          brand: string | null;
          barcode: string | null;
          unit: string;
          package_quantity: number | null;
          image_url: string | null;
          normalized_name: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          category_id?: string | null;
          name: string;
          brand?: string | null;
          barcode?: string | null;
          unit: string;
          package_quantity?: number | null;
          image_url?: string | null;
          normalized_name?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['products']['Insert']>;
        Relationships: [];
      };
      prices: {
        Row: {
          id: string;
          supermarket_id: string;
          product_id: string;
          price_cents: number;
          promo_price_cents: number | null;
          is_promo: boolean;
          source: 'manual' | 'import';
          checked_at: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          supermarket_id: string;
          product_id: string;
          price_cents: number;
          promo_price_cents?: number | null;
          is_promo?: boolean;
          source?: 'manual' | 'import';
          checked_at?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['prices']['Insert']>;
        Relationships: [];
      };
      shopping_lists: {
        Row: { id: string; consumer_profile_id: string; name: string; city_id: string | null; created_at: string; updated_at: string };
        Insert: { id?: string; consumer_profile_id: string; name: string; city_id?: string | null; created_at?: string; updated_at?: string };
        Update: Partial<Database['public']['Tables']['shopping_lists']['Insert']>;
        Relationships: [];
      };
      shopping_list_items: {
        Row: { id: string; list_id: string; product_id: string | null; custom_name: string | null; quantity: number; is_checked: boolean; notes: string | null; created_at: string; updated_at: string };
        Insert: { id?: string; list_id: string; product_id?: string | null; custom_name?: string | null; quantity?: number; is_checked?: boolean; notes?: string | null; created_at?: string; updated_at?: string };
        Update: Partial<Database['public']['Tables']['shopping_list_items']['Insert']>;
        Relationships: [];
      };
    };
    Views: {
      product_price_comparisons: {
        Row: {
          product_id: string;
          product_name: string;
          brand: string | null;
          barcode: string | null;
          unit: string;
          package_quantity: number | null;
          image_url: string | null;
          supermarket_id: string;
          supermarket_name: string;
          city_id: string;
          city_slug: string;
          price_cents: number;
          promo_price_cents: number | null;
          effective_price_cents: number;
          is_promo: boolean;
          checked_at: string;
        };
      };
    };
    Functions: Record<string, never>;
    Enums: {
      user_role: 'consumer' | 'supermarket_admin' | 'admin';
      supermarket_status: 'pending' | 'active' | 'suspended';
      price_source: 'manual' | 'import';
    };
    CompositeTypes: Record<string, never>;
  };
};
