import { Archive, ArchiveRestore, Eye, EyeOff, PackageSearch, Pencil, Plus, Search, Star, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ProductImage } from '../components/ProductImage'
import { EmptyState, ErrorState, Spinner } from '../components/States'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { deleteProduct, fetchAllProducts, fetchCategories, updateProductFields } from '../lib/api'
import { availabilityLabel, formatPrice, primaryImage } from '../lib/format'
import type { Availability, Product, ProductStatus } from '../lib/types'
import { ConfirmDialog, PageHeader, statusStyle, useToast } from './ui'

const tabs = [
  { key: 'active', label: 'Active' },
  { key: 'published', label: 'Published' },
  { key: 'featured', label: 'Featured' },
  { key: 'hidden', label: 'Hidden' },
  { key: 'archived', label: 'Archived' },
  { key: 'out_of_stock', label: 'Out of stock' },
  { key: 'no_photo', label: 'No photo' },
]

function filterByTab(p: Product, tab: string) {
  switch (tab) {
    case 'published': return p.status === 'published'
    case 'featured': return p.is_featured && p.status === 'published'
    case 'hidden': return p.status === 'hidden'
    case 'archived': return p.status === 'archived'
    case 'out_of_stock': return p.availability === 'out_of_stock' && p.status !== 'archived'
    case 'no_photo': return !p.images?.length && p.status !== 'archived'
    default: return p.status !== 'archived'
  }
}

export default function ProductsList() {
  useDocumentTitle('Products')
  const toast = useToast()
  const [params, setParams] = useSearchParams()
  const tab = params.get('status') ?? 'active'
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('')
  const { data, error, loading, reload } = useAsync(fetchAllProducts)
  const cats = useAsync(() => fetchCategories(true))
  const [items, setItems] = useState<Product[] | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [toDelete, setToDelete] = useState<Product | null>(null)
  const [deleting, setDeleting] = useState(false)

  const list = items ?? data ?? []
  const shown = useMemo(() => {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean)
    return list.filter((p) => {
      if (!filterByTab(p, tab)) return false
      if (cat && p.category_id !== cat) return false
      const hay = `${p.name} ${p.brand ?? ''} ${p.category?.name ?? ''}`.toLowerCase()
      return terms.every((t) => hay.includes(t))
    })
  }, [list, tab, q, cat])

  async function patch(p: Product, fields: Partial<Product>, success: string) {
    setBusyId(p.id)
    const before = list
    setItems(list.map((x) => (x.id === p.id ? { ...x, ...fields } : x)))
    try {
      await updateProductFields(p.id, fields)
      toast('success', success)
    } catch (e) {
      setItems(before)
      toast('error', e instanceof Error ? e.message : 'Update failed')
    } finally {
      setBusyId(null)
    }
  }

  async function confirmDelete() {
    if (!toDelete) return
    setDeleting(true)
    try {
      await deleteProduct(toDelete)
      setItems(list.filter((x) => x.id !== toDelete.id))
      toast('success', `“${toDelete.name}” was deleted.`)
      setToDelete(null)
    } catch (e) {
      toast('error', e instanceof Error ? e.message : 'Delete failed')
    } finally {
      setDeleting(false)
    }
  }

  const setStatus = (p: Product, status: ProductStatus) =>
    patch(p, { status, ...(status !== 'published' ? { is_featured: false } : {}) }, {
      published: `“${p.name}” is now visible on the website.`,
      hidden: `“${p.name}” is hidden from the website.`,
      archived: `“${p.name}” was archived.`,
    }[status])

  return (
    <>
      <PageHeader title="Products" description={`${list.filter((p) => p.status !== 'archived').length} active products`} actions={<Link to="/admin/products/new" className="btn-primary"><Plus className="h-4 w-4" /> Add product</Link>} />

      <div className="no-scrollbar -mx-4 mb-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        {tabs.map((t) => (
          <button key={t.key} type="button" onClick={() => setParams(t.key === 'active' ? {} : { status: t.key }, { replace: true })} className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${tab === t.key ? 'bg-forest-800 text-white' : 'bg-white text-stone-600 ring-1 ring-stone-200 hover:bg-mint-50'}`}>
            {t.label} <span className="opacity-60">{list.filter((p) => filterByTab(p, t.key)).length}</span>
          </button>
        ))}
      </div>

      <div className="mb-5 flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1">
          <span className="sr-only">Search products</span>
          <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} type="search" placeholder="Search by name, brand or category" className="input pl-11" />
        </label>
        <select value={cat} onChange={(e) => setCat(e.target.value)} className="input cursor-pointer sm:w-56" aria-label="Filter by category">
          <option value="">All categories</option>
          {cats.data?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      {error ? (
        <ErrorState message={error.message} onRetry={reload} />
      ) : loading ? (
        <div className="flex justify-center py-20 text-forest-700"><Spinner className="h-8 w-8" /></div>
      ) : shown.length === 0 ? (
        <EmptyState
          icon={<PackageSearch className="h-6 w-6" />}
          title={list.length ? 'No products match' : 'No products yet'}
          message={list.length ? 'Try a different tab, search or category.' : 'Add your first product to start building your catalogue.'}
          action={<Link to="/admin/products/new" className="btn-primary"><Plus className="h-4 w-4" /> Add product</Link>}
        />
      ) : (
        <ul className="space-y-3">
          {shown.map((p) => {
            const img = primaryImage(p)
            const busy = busyId === p.id
            return (
              <li key={p.id} className={`card flex flex-col gap-4 p-4 transition sm:flex-row sm:items-center ${busy ? 'opacity-60' : ''}`}>
                <Link to={`/admin/products/${p.id}`} className="flex min-w-0 flex-1 items-center gap-4">
                  <ProductImage path={img?.storage_path} alt={p.name} className="h-16 w-16 shrink-0 rounded-xl border border-stone-100 p-1" />
                  <span className="min-w-0">
                    <span className="flex items-center gap-2">
                      <span className="truncate font-semibold text-ink">{p.name}</span>
                      {p.is_featured && <Star className="h-4 w-4 shrink-0 fill-amber-400 text-amber-400" aria-label="Featured" />}
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-stone-500">
                      {[p.brand, p.category?.name ?? 'No category', p.show_price && p.price != null ? formatPrice(p.price) : 'Price hidden'].filter(Boolean).join(' · ')}
                    </span>
                    <span className={`mt-1.5 inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold capitalize ring-1 ring-inset ${statusStyle[p.status]}`}>{p.status}</span>
                  </span>
                </Link>

                <div className="flex flex-wrap items-center gap-2">
                  <select value={p.availability} disabled={busy} onChange={(e) => patch(p, { availability: e.target.value as Availability }, `Availability updated to “${availabilityLabel[e.target.value as Availability]}”.`)} className="input w-auto cursor-pointer py-2 text-xs" aria-label={`Availability of ${p.name}`}>
                    {Object.entries(availabilityLabel).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                  {p.status === 'published' && (
                    <button type="button" disabled={busy} onClick={() => patch(p, { is_featured: !p.is_featured }, p.is_featured ? 'Removed from homepage.' : 'Featured on homepage.')} className="btn-ghost btn-sm" title={p.is_featured ? 'Remove from homepage' : 'Feature on homepage'} aria-label={p.is_featured ? 'Remove from homepage' : 'Feature on homepage'}>
                      <Star className={`h-4 w-4 ${p.is_featured ? 'fill-amber-400 text-amber-500' : ''}`} />
                    </button>
                  )}
                  {p.status === 'published' && <button type="button" disabled={busy} onClick={() => setStatus(p, 'hidden')} className="btn-ghost btn-sm" title="Hide from website" aria-label="Hide from website"><EyeOff className="h-4 w-4" /></button>}
                  {p.status === 'hidden' && <button type="button" disabled={busy} onClick={() => setStatus(p, 'published')} className="btn-ghost btn-sm" title="Show on website" aria-label="Show on website"><Eye className="h-4 w-4" /></button>}
                  {p.status !== 'archived' ? (
                    <button type="button" disabled={busy} onClick={() => setStatus(p, 'archived')} className="btn-ghost btn-sm" title="Archive" aria-label="Archive"><Archive className="h-4 w-4" /></button>
                  ) : (
                    <>
                      <button type="button" disabled={busy} onClick={() => setStatus(p, 'hidden')} className="btn-ghost btn-sm" title="Restore (as hidden)" aria-label="Restore"><ArchiveRestore className="h-4 w-4" /></button>
                      <button type="button" disabled={busy} onClick={() => setToDelete(p)} className="btn-ghost btn-sm text-red-600 hover:bg-red-50 hover:text-red-700" title="Delete permanently" aria-label="Delete permanently"><Trash2 className="h-4 w-4" /></button>
                    </>
                  )}
                  <Link to={`/admin/products/${p.id}`} className="btn-secondary btn-sm"><Pencil className="h-3.5 w-3.5" /> Edit</Link>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete permanently?"
        message={<>“{toDelete?.name}” and all its photos will be removed for good. This cannot be undone.</>}
        confirmLabel="Delete"
        danger
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  )
}
