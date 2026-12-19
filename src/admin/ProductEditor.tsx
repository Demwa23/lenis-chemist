import { ArrowLeft, ChevronLeft, ChevronRight, ExternalLink, ImagePlus, Plus, Save, Star, Trash2, X } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useBlocker, useNavigate, useParams } from 'react-router-dom'
import { ProductImage } from '../components/ProductImage'
import { ErrorState, Spinner } from '../components/States'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import {
  clearPrimaryImage, deleteProductImage, fetchCategories, fetchProductById, saveProduct, updateImage, uploadProductImage,
  type ProductInput,
} from '../lib/api'
import { availabilityLabel, prescriptionLabel, slugify, sortImages } from '../lib/format'
import type { Availability, Category, PrescriptionClass, ProductImage as Img, ProductStatus, Spec } from '../lib/types'
import { ConfirmDialog, Toggle, useToast } from './ui'

type PhotoItem =
  | { key: string; kind: 'saved'; image: Img }
  | { key: string; kind: 'pending'; file: File; preview: string }

const MAX_PHOTOS = 10
const MAX_FILE_MB = 20

const empty: ProductInput = {
  name: '', slug: '', category_id: null, brand: '', short_description: '', description: '',
  price: null, show_price: true, availability: 'in_stock', prescription: 'otc', specifications: [],
  status: 'published', is_featured: false,
}

export default function ProductEditor() {
  const { id } = useParams()
  const isNew = !id
  const navigate = useNavigate()
  const toast = useToast()
  useDocumentTitle(isNew ? 'Add product' : 'Edit product')

  const [form, setForm] = useState<ProductInput>(empty)
  const [priceText, setPriceText] = useState('')
  const [slugTouched, setSlugTouched] = useState(false)
  const [categories, setCategories] = useState<Category[]>([])
  const [photos, setPhotos] = useState<PhotoItem[]>([])
  const [primaryKey, setPrimaryKey] = useState<string | null>(null)
  const [removed, setRemoved] = useState<Img[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [progress, setProgress] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [dirty, setDirty] = useState(false)
  const [dragOver, setDragOver] = useState(false)
  const fileInput = useRef<HTMLInputElement>(null)
  const [reloadTick, setReloadTick] = useState(0)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setLoadError(null)
    Promise.all([fetchCategories(true), id ? fetchProductById(id) : Promise.resolve(null)])
      .then(([cats, product]) => {
        if (cancelled) return
        setCategories(cats)
        if (id && !product) {
          setLoadError('This product no longer exists.')
          return
        }
        if (product) {
          const { id: _i, created_at: _c, updated_at: _u, category: _cat, images, ...rest } = product
          void _i; void _c; void _u; void _cat
          setForm({ ...rest, brand: rest.brand ?? '', short_description: rest.short_description ?? '', description: rest.description ?? '' })
          setPriceText(rest.price != null ? String(rest.price) : '')
          setSlugTouched(true)
          const items: PhotoItem[] = sortImages(images).map((image) => ({ key: image.id, kind: 'saved', image }))
          setPhotos(items)
          setPrimaryKey(items[0]?.key ?? null)
          setRemoved([])
        }
        setDirty(false)
      })
      .catch((e: Error) => !cancelled && setLoadError(e.message))
      .finally(() => !cancelled && setLoading(false))
    return () => {
      cancelled = true
    }
  }, [id, reloadTick])

  // Release preview URLs when leaving the page.
  const photosRef = useRef(photos)
  photosRef.current = photos
  useEffect(() => () => photosRef.current.forEach((p) => p.kind === 'pending' && URL.revokeObjectURL(p.preview)), [])

  // Warn before leaving with unsaved changes.
  const blocker = useBlocker(({ currentLocation, nextLocation }) => dirty && !saving && currentLocation.pathname !== nextLocation.pathname)
  useEffect(() => {
    if (!dirty) return
    const h = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', h)
    return () => window.removeEventListener('beforeunload', h)
  }, [dirty])

  function set<K extends keyof ProductInput>(key: K, value: ProductInput[K]) {
    setForm((f) => {
      const next = { ...f, [key]: value }
      if (key === 'name' && !slugTouched) next.slug = slugify(String(value))
      if (key === 'status' && value !== 'published') next.is_featured = false
      return next
    })
    setErrors((e) => ({ ...e, [key]: '', ...(key === 'name' && !slugTouched ? { slug: '' } : {}) }))
    setDirty(true)
  }

  function addFiles(files: FileList | File[]) {
    const list = Array.from(files)
    const room = MAX_PHOTOS - photos.length
    const rejected: string[] = []
    const accepted: PhotoItem[] = []
    for (const file of list) {
      if (!file.type.startsWith('image/')) { rejected.push(`${file.name} is not an image`); continue }
      if (file.size > MAX_FILE_MB * 1024 * 1024) { rejected.push(`${file.name} is larger than ${MAX_FILE_MB} MB`); continue }
      if (accepted.length >= room) { rejected.push(`Only ${MAX_PHOTOS} photos per product`); break }
      accepted.push({ key: `new-${crypto.randomUUID()}`, kind: 'pending', file, preview: URL.createObjectURL(file) })
    }
    if (rejected.length) toast('error', rejected.join('. '))
    if (accepted.length) {
      setPhotos((p) => [...p, ...accepted])
      setPrimaryKey((k) => k ?? accepted[0].key)
      setDirty(true)
    }
  }

  function removePhoto(item: PhotoItem) {
    setPhotos((list) => {
      const next = list.filter((p) => p.key !== item.key)
      if (primaryKey === item.key) setPrimaryKey(next[0]?.key ?? null)
      return next
    })
    if (item.kind === 'saved') setRemoved((r) => [...r, item.image])
    else URL.revokeObjectURL(item.preview)
    setDirty(true)
  }

  function move(index: number, dir: -1 | 1) {
    setPhotos((list) => {
      const j = index + dir
      if (j < 0 || j >= list.length) return list
      const next = [...list]
      ;[next[index], next[j]] = [next[j], next[index]]
      return next
    })
    setDirty(true)
  }

  function validate(): boolean {
    const e: Record<string, string> = {}
    if (!form.name.trim()) e.name = 'Enter the product name.'
    if (!form.slug || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(form.slug)) e.slug = 'Use lowercase letters, numbers and dashes only.'
    if (priceText.trim()) {
      const n = Number(priceText.replace(/,/g, ''))
      if (!Number.isFinite(n) || n < 0) e.price = 'Enter a valid price in KSh, e.g. 450.'
    } else if (form.show_price) {
      e.price = 'Enter a price, or turn off “Show price on website”.'
    }
    setErrors(e)
    if (Object.keys(e).length) {
      document.getElementById(`field-${Object.keys(e)[0]}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return false
    }
    return true
  }

  async function submit(ev: FormEvent) {
    ev.preventDefault()
    if (!validate()) return
    setSaving(true)
    setProgress('Saving details…')
    try {
      const priceValue = priceText.trim() ? Number(priceText.replace(/,/g, '')) : null
      const saved = await saveProduct(
        {
          ...form,
          name: form.name.trim(),
          brand: form.brand?.trim() || null,
          short_description: form.short_description?.trim() || null,
          description: form.description?.trim() || null,
          price: priceValue,
        },
        id,
      )
      const productId = saved.id

      for (const img of removed) await deleteProductImage(img)

      const primary = primaryKey ?? photos[0]?.key ?? null
      if (photos.some((p) => p.kind === 'saved')) await clearPrimaryImage(productId)

      let uploadFailures = 0
      const pendingCount = photos.filter((p) => p.kind === 'pending').length
      let uploaded = 0
      for (const [index, item] of photos.entries()) {
        const isPrimary = item.key === primary
        if (item.kind === 'saved') {
          await updateImage(item.image.id, { sort_order: index, is_primary: isPrimary })
        } else {
          uploaded += 1
          setProgress(`Uploading photo ${uploaded} of ${pendingCount}…`)
          try {
            await uploadProductImage(productId, item.file, { isPrimary, sortOrder: index, altText: form.name.trim() })
          } catch (e) {
            uploadFailures += 1
            toast('error', e instanceof Error ? e.message : `Could not upload ${item.file.name}`)
          }
        }
      }

      setDirty(false)
      toast(uploadFailures ? 'error' : 'success', uploadFailures ? `Saved, but ${uploadFailures} photo(s) failed to upload. Please try adding them again.` : isNew ? 'Product added. It is now on the website.' : 'Changes saved.')
      if (isNew) navigate(`/admin/products/${productId}`, { replace: true })
      else setReloadTick((t) => t + 1)
    } catch (e) {
      toast('error', e instanceof Error ? e.message : 'Could not save the product.')
      if (e instanceof Error && /slug/i.test(e.message)) setErrors((x) => ({ ...x, slug: e.message }))
    } finally {
      setSaving(false)
      setProgress('')
    }
  }

  function setSpec(i: number, key: keyof Spec, value: string) {
    const specs = [...form.specifications]
    specs[i] = { ...specs[i], [key]: value }
    set('specifications', specs)
  }

  if (loading) return <div className="flex justify-center py-20 text-forest-700"><Spinner className="h-8 w-8" /></div>
  if (loadError) return <ErrorState message={loadError} onRetry={() => setReloadTick((t) => t + 1)} />

  return (
    <form onSubmit={submit} noValidate className="pb-24">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link to="/admin/products" className="mb-2 inline-flex items-center gap-1 text-sm text-stone-500 hover:text-forest-700"><ArrowLeft className="h-4 w-4" /> All products</Link>
          <h1 className="text-3xl text-forest-950">{isNew ? 'Add product' : form.name || 'Edit product'}</h1>
        </div>
        {!isNew && form.status === 'published' && (
          <a href={`${import.meta.env.BASE_URL}products/${form.slug}`} target="_blank" rel="noopener noreferrer" className="btn-secondary btn-sm"><ExternalLink className="h-3.5 w-3.5" /> View on website</a>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          {/* Photos */}
          <section className="card p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div>
                <h2 className="font-sans text-base font-semibold text-ink">Photos</h2>
                <p className="text-xs text-stone-500">Up to {MAX_PHOTOS}. Tap the star to choose the main photo. Photos are resized automatically.</p>
              </div>
              <span className="text-xs text-stone-500">{photos.length}/{MAX_PHOTOS}</span>
            </div>

            <div
              onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => { e.preventDefault(); setDragOver(false); addFiles(e.dataTransfer.files) }}
              className={`grid grid-cols-2 gap-3 rounded-2xl transition sm:grid-cols-3 ${dragOver ? 'bg-mint-50 ring-2 ring-forest-300' : ''}`}
            >
              {photos.map((item, i) => {
                const isPrimary = item.key === (primaryKey ?? photos[0]?.key)
                return (
                  <div key={item.key} className={`group relative overflow-hidden rounded-2xl border-2 bg-white ${isPrimary ? 'border-forest-600' : 'border-stone-200'}`}>
                    {item.kind === 'saved' ? (
                      <ProductImage path={item.image.storage_path} alt="" className="aspect-square w-full p-2" />
                    ) : (
                      <img src={item.preview} alt="" className="aspect-square w-full object-contain p-2" />
                    )}
                    {isPrimary && <span className="absolute top-2 left-2 rounded-full bg-forest-700 px-2 py-0.5 text-[10px] font-semibold text-white">Main photo</span>}
                    {item.kind === 'pending' && <span className="absolute top-2 right-2 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-900">Not saved</span>}
                    <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-1 bg-gradient-to-t from-black/50 to-transparent p-2">
                      <div className="flex gap-1">
                        <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-ink disabled:opacity-40" aria-label="Move left"><ChevronLeft className="h-4 w-4" /></button>
                        <button type="button" onClick={() => move(i, 1)} disabled={i === photos.length - 1} className="flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-ink disabled:opacity-40" aria-label="Move right"><ChevronRight className="h-4 w-4" /></button>
                      </div>
                      <div className="flex gap-1">
                        <button type="button" onClick={() => { setPrimaryKey(item.key); setDirty(true) }} className="flex h-8 w-8 items-center justify-center rounded-full bg-white/90" aria-label="Set as main photo" title="Set as main photo">
                          <Star className={`h-4 w-4 ${isPrimary ? 'fill-amber-400 text-amber-500' : 'text-ink'}`} />
                        </button>
                        <button type="button" onClick={() => removePhoto(item)} className="flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-red-600" aria-label="Remove photo" title="Remove photo"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </div>
                  </div>
                )
              })}
              {photos.length < MAX_PHOTOS && (
                <button type="button" onClick={() => fileInput.current?.click()} className="flex aspect-square flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-stone-300 bg-stone-25 text-sm text-stone-600 transition hover:border-forest-400 hover:bg-mint-50 hover:text-forest-800">
                  <ImagePlus className="h-7 w-7" />
                  <span className="font-medium">Add photos</span>
                  <span className="hidden text-xs text-stone-400 sm:block">or drag &amp; drop</span>
                </button>
              )}
            </div>
            <input ref={fileInput} type="file" accept="image/*" multiple className="hidden" onChange={(e) => { if (e.target.files) addFiles(e.target.files); e.target.value = '' }} />
          </section>

          {/* Details */}
          <section className="card space-y-5 p-5 sm:p-6">
            <h2 className="font-sans text-base font-semibold text-ink">Product details</h2>
            <label className="block" id="field-name">
              <span className="label">Product name *</span>
              <input value={form.name} onChange={(e) => set('name', e.target.value)} className="input" placeholder="e.g. Vitamin C 1000mg Effervescent" aria-invalid={Boolean(errors.name)} />
              {errors.name && <span className="mt-1 block text-xs text-red-700">{errors.name}</span>}
            </label>
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block">
                <span className="label">Brand</span>
                <input value={form.brand ?? ''} onChange={(e) => set('brand', e.target.value)} className="input" placeholder="e.g. Redoxon" />
              </label>
              <label className="block">
                <span className="label">Category</span>
                <select value={form.category_id ?? ''} onChange={(e) => set('category_id', e.target.value || null)} className="input cursor-pointer">
                  <option value="">No category</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}{c.is_active ? '' : ' (hidden)'}</option>)}
                </select>
                {categories.length === 0 && <Link to="/admin/categories" className="mt-1 block text-xs text-forest-700 underline">Create a category first</Link>}
              </label>
            </div>
            <label className="block">
              <span className="label">Short summary</span>
              <input value={form.short_description ?? ''} onChange={(e) => set('short_description', e.target.value)} className="input" maxLength={160} placeholder="e.g. Pack of 100 film-coated tablets" />
            </label>
            <label className="block">
              <span className="label">Description</span>
              <textarea value={form.description ?? ''} onChange={(e) => set('description', e.target.value)} rows={6} className="input resize-y" placeholder="Factual product information from the packaging. Avoid medical claims or treatment recommendations." />
              <span className="mt-1 block text-xs text-stone-500">Use only manufacturer or packaging information. Do not add unverified health claims.</span>
            </label>
            <label className="block" id="field-slug">
              <span className="label">Web address</span>
              <div className="flex items-center rounded-xl border border-stone-200 bg-stone-25 focus-within:border-forest-500 focus-within:ring-4 focus-within:ring-forest-100">
                <span className="hidden pl-4 text-sm text-stone-400 sm:inline">/products/</span>
                <input value={form.slug} onChange={(e) => { setSlugTouched(true); set('slug', e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/-+/g, '-')) }} className="w-full bg-transparent px-4 py-3 text-sm outline-none sm:pl-1" aria-invalid={Boolean(errors.slug)} />
              </div>
              {errors.slug && <span className="mt-1 block text-xs text-red-700">{errors.slug}</span>}
            </label>
          </section>

          {/* Specs */}
          <section className="card p-5 sm:p-6">
            <div className="mb-4">
              <h2 className="font-sans text-base font-semibold text-ink">Specifications</h2>
              <p className="text-xs text-stone-500">e.g. Strength · 500 mg, Pack size · 30 tablets, Volume · 200 ml</p>
            </div>
            <div className="space-y-2">
              {form.specifications.map((s, i) => (
                <div key={i} className="flex gap-2">
                  <input value={s.label} onChange={(e) => setSpec(i, 'label', e.target.value)} className="input w-2/5" placeholder="Label" aria-label="Specification label" />
                  <input value={s.value} onChange={(e) => setSpec(i, 'value', e.target.value)} className="input flex-1" placeholder="Value" aria-label="Specification value" />
                  <button type="button" onClick={() => set('specifications', form.specifications.filter((_, j) => j !== i))} className="btn-ghost shrink-0" aria-label="Remove specification"><X className="h-4 w-4" /></button>
                </div>
              ))}
            </div>
            <button type="button" onClick={() => set('specifications', [...form.specifications, { label: '', value: '' }])} className="btn-secondary btn-sm mt-3"><Plus className="h-3.5 w-3.5" /> Add specification</button>
          </section>
        </div>

        <div className="space-y-6">
          {/* Visibility */}
          <section className="card space-y-5 p-5 sm:p-6">
            <h2 className="font-sans text-base font-semibold text-ink">Visibility</h2>
            <div className="grid grid-cols-3 gap-2 rounded-2xl bg-stone-100 p-1">
              {(['published', 'hidden', 'archived'] as ProductStatus[]).map((s) => (
                <button key={s} type="button" onClick={() => set('status', s)} className={`rounded-xl py-2 text-xs font-semibold capitalize transition ${form.status === s ? 'bg-white text-forest-900 shadow-sm' : 'text-stone-500'}`}>{s === 'published' ? 'Visible' : s}</button>
              ))}
            </div>
            <p className="text-xs text-stone-500">
              {form.status === 'published' ? 'Customers can see this product.' : form.status === 'hidden' ? 'Hidden from customers. Use for items temporarily withdrawn.' : 'Archived and hidden. Keep for records or delete later.'}
            </p>
            <Toggle checked={form.is_featured} disabled={form.status !== 'published'} onChange={(v) => set('is_featured', v)} label="Feature on homepage" description="Shown in “Pharmacist favourites”." />
          </section>

          {/* Price & stock */}
          <section className="card space-y-5 p-5 sm:p-6">
            <h2 className="font-sans text-base font-semibold text-ink">Price &amp; availability</h2>
            <label className="block" id="field-price">
              <span className="label">Price (KSh)</span>
              <div className="relative">
                <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-sm text-stone-400">KSh</span>
                <input value={priceText} onChange={(e) => { setPriceText(e.target.value); setErrors((x) => ({ ...x, price: '' })); setDirty(true) }} inputMode="decimal" className="input pl-14" placeholder="0" aria-invalid={Boolean(errors.price)} />
              </div>
              {errors.price && <span className="mt-1 block text-xs text-red-700">{errors.price}</span>}
            </label>
            <Toggle checked={form.show_price} onChange={(v) => { set('show_price', v); setErrors((x) => ({ ...x, price: '' })) }} label="Show price on website" description="Turn off to show “Price on enquiry”." />
            <label className="block">
              <span className="label">Availability</span>
              <select value={form.availability} onChange={(e) => set('availability', e.target.value as Availability)} className="input cursor-pointer">
                {Object.entries(availabilityLabel).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </label>
          </section>

          {/* Classification */}
          <section className="card space-y-3 p-5 sm:p-6">
            <h2 className="font-sans text-base font-semibold text-ink">Medicine classification</h2>
            {(Object.keys(prescriptionLabel) as PrescriptionClass[]).map((k) => (
              <label key={k} className={`flex cursor-pointer gap-3 rounded-2xl border p-3.5 transition ${form.prescription === k ? 'border-forest-500 bg-mint-50' : 'border-stone-200 hover:bg-stone-25'}`}>
                <input type="radio" name="prescription" checked={form.prescription === k} onChange={() => set('prescription', k)} className="mt-1 accent-forest-700" />
                <span>
                  <span className="block text-sm font-medium text-ink">{prescriptionLabel[k]}</span>
                  <span className="block text-xs leading-5 text-stone-500">
                    {k === 'otc' && 'General sale. Customers can enquire freely.'}
                    {k === 'pharmacy_only' && 'Supplied after a pharmacist consultation.'}
                    {k === 'prescription_only' && 'Shown with prescription restrictions. Customers are told to bring a valid prescription.'}
                  </span>
                </span>
              </label>
            ))}
          </section>
        </div>
      </div>

      {/* Save bar */}
      <div className="fixed inset-x-0 bottom-[60px] z-20 border-t border-stone-200 bg-white/95 px-4 py-3 backdrop-blur lg:bottom-0 lg:left-64">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <span className="text-xs text-stone-500">{saving ? progress : dirty ? 'You have unsaved changes' : isNew ? 'New product' : 'All changes saved'}</span>
          <div className="flex gap-2">
            <Link to="/admin/products" className="btn-secondary">Cancel</Link>
            <button type="submit" disabled={saving} className="btn-primary">{saving ? <Spinner className="h-4 w-4" /> : <Save className="h-4 w-4" />} {isNew ? 'Add product' : 'Save changes'}</button>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={blocker.state === 'blocked'}
        title="Leave without saving?"
        message="Your changes to this product will be lost."
        confirmLabel="Leave page"
        danger
        onConfirm={() => blocker.proceed?.()}
        onCancel={() => blocker.reset?.()}
      />
    </form>
  )
}
