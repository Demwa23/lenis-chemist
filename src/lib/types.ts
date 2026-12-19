export type Availability = 'in_stock' | 'low_stock' | 'out_of_stock' | 'on_request'
export type PrescriptionClass = 'otc' | 'pharmacy_only' | 'prescription_only'
export type ProductStatus = 'published' | 'hidden' | 'archived'

export interface Spec {
  label: string
  value: string
}

export interface Category {
  id: string
  name: string
  slug: string
  description: string | null
  icon: string | null
  sort_order: number
  is_active: boolean
  created_at?: string
}

export interface ProductImage {
  id: string
  product_id: string
  storage_path: string
  alt_text: string | null
  is_primary: boolean
  sort_order: number
}

export interface Product {
  id: string
  name: string
  slug: string
  category_id: string | null
  brand: string | null
  short_description: string | null
  description: string | null
  price: number | null
  show_price: boolean
  availability: Availability
  prescription: PrescriptionClass
  specifications: Spec[]
  status: ProductStatus
  is_featured: boolean
  created_at: string
  updated_at: string
  category?: Pick<Category, 'id' | 'name' | 'slug'> | null
  images?: ProductImage[]
}

export interface OpeningHours {
  days: string
  hours: string
}

export interface SiteSettings {
  pharmacy_name: string
  tagline: string | null
  phone: string | null
  whatsapp: string | null
  email: string | null
  address: string | null
  maps_url: string | null
  maps_embed_query: string | null
  opening_hours: OpeningHours[]
  ppb_licence: string | null
  /** Optional; only present once the brand_color migration has been run. */
  brand_color?: string | null
}

export type SortOption = 'featured' | 'name-asc' | 'name-desc' | 'price-asc' | 'price-desc' | 'newest'
