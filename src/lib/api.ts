import { demoCategories, demoProducts, demoSettings } from './demoData'
import { isSupabaseConfigured, requireSupabase, supabase, IMAGE_BUCKET } from './supabase'
import type { Category, Product, ProductImage, SiteSettings } from './types'

const PRODUCT_SELECT = '*, category:categories(id,name,slug), images:product_images(*)'

function fail(error: { message: string } | null, fallback: string): never {
  throw new Error(error?.message ? `${fallback} (${error.message})` : fallback)
}

function normalise(p: Product): Product {
  return {
    ...p,
    price: p.price == null ? null : Number(p.price),
    specifications: Array.isArray(p.specifications) ? p.specifications : [],
    images: p.images ?? [],
  }
}

/* ------------------------------ Public reads ------------------------------ */

export async function fetchSettings(): Promise<SiteSettings> {
  if (!supabase) return demoSettings
  const { data, error } = await supabase.from('site_settings').select('*').eq('id', 1).maybeSingle()
  if (error) fail(error, 'Could not load pharmacy details')
  return {
    ...demoSettings,
    ...(data ?? {}),
    opening_hours: data?.opening_hours ?? [],
    // undefined = the database has no brand_color column yet (see supabase/migrations).
    brand_color: data && 'brand_color' in data ? data.brand_color : undefined,
  } as SiteSettings
}

export async function fetchCategories(includeInactive = false): Promise<Category[]> {
  if (!supabase) return demoCategories
  let q = supabase.from('categories').select('*').order('sort_order').order('name')
  if (!includeInactive) q = q.eq('is_active', true)
  const { data, error } = await q
  if (error) fail(error, 'Could not load categories')
  return data as Category[]
}

/** Published products only (Row Level Security also enforces this). */
export async function fetchPublishedProducts(): Promise<Product[]> {
  if (!supabase) return demoProducts
  const { data, error } = await supabase
    .from('products')
    .select(PRODUCT_SELECT)
    .eq('status', 'published')
    .order('created_at', { ascending: false })
  if (error) fail(error, 'Could not load products')
  return (data as Product[]).map(normalise)
}

export async function fetchProductBySlug(slug: string): Promise<Product | null> {
  if (!supabase) return demoProducts.find((p) => p.slug === slug) ?? null
  const { data, error } = await supabase
    .from('products')
    .select(PRODUCT_SELECT)
    .eq('slug', slug)
    .eq('status', 'published')
    .maybeSingle()
  if (error) fail(error, 'Could not load this product')
  return data ? normalise(data as Product) : null
}

/* ------------------------------ Admin ------------------------------------ */

export async function fetchAllProducts(): Promise<Product[]> {
  const sb = requireSupabase()
  const { data, error } = await sb.from('products').select(PRODUCT_SELECT).order('updated_at', { ascending: false })
  if (error) fail(error, 'Could not load products')
  return (data as Product[]).map(normalise)
}

export async function fetchProductById(id: string): Promise<Product | null> {
  const sb = requireSupabase()
  const { data, error } = await sb.from('products').select(PRODUCT_SELECT).eq('id', id).maybeSingle()
  if (error) fail(error, 'Could not load product')
  return data ? normalise(data as Product) : null
}

export type ProductInput = Omit<Product, 'id' | 'created_at' | 'updated_at' | 'category' | 'images'>

export async function saveProduct(input: ProductInput, id?: string): Promise<Product> {
  const sb = requireSupabase()
  const payload = { ...input, specifications: input.specifications.filter((s) => s.label.trim() && s.value.trim()) }
  const query = id
    ? sb.from('products').update(payload).eq('id', id).select('*').single()
    : sb.from('products').insert(payload).select('*').single()
  const { data, error } = await query
  if (error) {
    if (error.code === '23505') throw new Error('Another product already uses this web address (slug). Please change it.')
    fail(error, 'Could not save the product')
  }
  return data as Product
}

export async function updateProductFields(id: string, fields: Partial<ProductInput>): Promise<void> {
  const { error } = await requireSupabase().from('products').update(fields).eq('id', id)
  if (error) fail(error, 'Could not update the product')
}

export async function deleteProduct(product: Product): Promise<void> {
  const sb = requireSupabase()
  const paths = (product.images ?? []).map((i) => i.storage_path)
  const { error } = await sb.from('products').delete().eq('id', product.id)
  if (error) fail(error, 'Could not delete the product')
  if (paths.length) await sb.storage.from(IMAGE_BUCKET).remove(paths)
}

/* ------------------------------ Images ----------------------------------- */

/** Resize + compress on the device before upload so phone photos load fast. */
export async function compressImage(file: File, maxSize = 1600, quality = 0.85): Promise<Blob> {
  if (!file.type.startsWith('image/')) throw new Error(`${file.name} is not an image file.`)
  let bitmap: ImageBitmap
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  } catch {
    throw new Error(`${file.name} could not be read. Try a JPG, PNG or WebP photo.`)
  }
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const ctx = canvas.getContext('2d')!
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', quality))
  if (blob && blob.type === 'image/webp') return blob
  const jpeg = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality))
  if (!jpeg) throw new Error(`${file.name} could not be processed.`)
  return jpeg
}

export async function uploadProductImage(
  productId: string,
  file: File,
  opts: { isPrimary: boolean; sortOrder: number; altText: string },
): Promise<ProductImage> {
  const sb = requireSupabase()
  const blob = await compressImage(file)
  const ext = blob.type === 'image/webp' ? 'webp' : 'jpg'
  const path = `${productId}/${crypto.randomUUID()}.${ext}`
  const { error: upErr } = await sb.storage
    .from(IMAGE_BUCKET)
    .upload(path, blob, { contentType: blob.type, cacheControl: '31536000', upsert: false })
  if (upErr) fail(upErr, `Upload failed for ${file.name}`)
  const { data, error } = await sb
    .from('product_images')
    .insert({ product_id: productId, storage_path: path, is_primary: opts.isPrimary, sort_order: opts.sortOrder, alt_text: opts.altText })
    .select('*')
    .single()
  if (error) {
    await sb.storage.from(IMAGE_BUCKET).remove([path])
    fail(error, `Could not save ${file.name}`)
  }
  return data as ProductImage
}

/** Unset the main photo flag on every photo of a product (before choosing a new one). */
export async function clearPrimaryImage(productId: string): Promise<void> {
  const { error } = await requireSupabase().from('product_images').update({ is_primary: false }).eq('product_id', productId)
  if (error) fail(error, 'Could not update photos')
}

export async function updateImage(id: string, fields: Partial<Pick<ProductImage, 'is_primary' | 'sort_order' | 'alt_text'>>): Promise<void> {
  const { error } = await requireSupabase().from('product_images').update(fields).eq('id', id)
  if (error) fail(error, 'Could not update photo')
}

export async function deleteProductImage(image: ProductImage): Promise<void> {
  const sb = requireSupabase()
  const { error } = await sb.from('product_images').delete().eq('id', image.id)
  if (error) fail(error, 'Could not delete the photo')
  await sb.storage.from(IMAGE_BUCKET).remove([image.storage_path])
}

/* ------------------------------ Categories ------------------------------- */

export type CategoryInput = Omit<Category, 'id' | 'created_at'>

export async function saveCategory(input: CategoryInput, id?: string): Promise<void> {
  const sb = requireSupabase()
  const { error } = id
    ? await sb.from('categories').update(input).eq('id', id)
    : await sb.from('categories').insert(input)
  if (error) {
    if (error.code === '23505') throw new Error('Another category already uses this web address (slug).')
    fail(error, 'Could not save the category')
  }
}

export async function deleteCategory(id: string): Promise<void> {
  const { error } = await requireSupabase().from('categories').delete().eq('id', id)
  if (error) fail(error, 'Could not delete the category')
}

/* ------------------------------ Settings --------------------------------- */

export async function saveSettings(settings: SiteSettings): Promise<void> {
  const { error } = await requireSupabase().from('site_settings').update(settings).eq('id', 1)
  if (error) fail(error, 'Could not save pharmacy details')
}

export { isSupabaseConfigured }
