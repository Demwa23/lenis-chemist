import { PackageSearch, Search, SlidersHorizontal, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ProductCard } from '../components/ProductCard'
import { EmptyState, ErrorState, GridSkeleton } from '../components/States'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { fetchCategories, fetchPublishedProducts } from '../lib/api'
import type { Availability, PrescriptionClass, Product, SortOption } from '../lib/types'

const sortLabels: Record<SortOption, string> = {
  featured: 'Featured',
  newest: 'Newest',
  'name-asc': 'Name A–Z',
  'name-desc': 'Name Z–A',
  'price-asc': 'Price: low to high',
  'price-desc': 'Price: high to low',
}

function matches(p: Product, terms: string[]): boolean {
  if (!terms.length) return true
  const hay = [p.name, p.brand, p.category?.name, p.short_description, p.description, ...p.specifications.map((s) => s.value)]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
  return terms.every((t) => hay.includes(t))
}

function sortProducts(list: Product[], sort: SortOption): Product[] {
  const priced = (p: Product) => (p.show_price && p.price != null ? p.price : null)
  const byName = (a: Product, b: Product) => a.name.localeCompare(b.name)
  const copy = [...list]
  switch (sort) {
    case 'name-asc': return copy.sort(byName)
    case 'name-desc': return copy.sort((a, b) => byName(b, a))
    case 'newest': return copy.sort((a, b) => b.created_at.localeCompare(a.created_at))
    case 'price-asc':
    case 'price-desc': {
      const dir = sort === 'price-asc' ? 1 : -1
      // Products without a published price always go last.
      return copy.sort((a, b) => {
        const pa = priced(a), pb = priced(b)
        if (pa == null && pb == null) return byName(a, b)
        if (pa == null) return 1
        if (pb == null) return -1
        return (pa - pb) * dir
      })
    }
    default:
      return copy.sort((a, b) => Number(b.is_featured) - Number(a.is_featured) || b.created_at.localeCompare(a.created_at))
  }
}

export default function Catalogue() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const category = slug ?? params.get('category') ?? ''
  const sort = (params.get('sort') as SortOption) || 'featured'
  const rx = (params.get('type') as PrescriptionClass | null) ?? ''
  const stock = (params.get('stock') as Availability | 'available' | null) ?? ''

  const products = useAsync(fetchPublishedProducts)
  const categories = useAsync(() => fetchCategories())
  const [draft, setDraft] = useState(q)
  const [filtersOpen, setFiltersOpen] = useState(false)
  useEffect(() => setDraft(q), [q])

  const currentCategory = categories.data?.find((c) => c.slug === category)
  useDocumentTitle(currentCategory ? currentCategory.name : q ? `Search: ${q}` : 'All products', currentCategory?.description ?? undefined)

  function update(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  function setCategory(value: string) {
    const qs = new URLSearchParams(params)
    qs.delete('category')
    const query = qs.toString() ? `?${qs}` : ''
    navigate(value ? `/categories/${value}${query}` : `/products${query}`)
  }

  // Debounced live search
  useEffect(() => {
    if (draft === q) return
    const t = setTimeout(() => update('q', draft.trim()), 250)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft])

  const results = useMemo(() => {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean)
    const list = (products.data ?? []).filter((p) => {
      if (category && p.category?.slug !== category) return false
      if (rx && p.prescription !== rx) return false
      if (stock === 'available' && p.availability === 'out_of_stock') return false
      return matches(p, terms)
    })
    return sortProducts(list, sort)
  }, [products.data, q, category, rx, stock, sort])

  const activeFilters = Number(Boolean(rx)) + Number(Boolean(stock))
  const hasAnyFilter = Boolean(q || category || rx || stock)

  function clearAll() {
    setDraft('')
    navigate('/products')
  }

  const unknownCategory = slug && categories.data && !currentCategory

  return (
    <div className="container-page py-10 md:py-14">
      <nav className="mb-6 text-sm text-stone-500" aria-label="Breadcrumb">
        <Link to="/" className="hover:text-forest-700">Home</Link>
        <span className="mx-2">/</span>
        {currentCategory ? (
          <>
            <Link to="/categories" className="hover:text-forest-700">Categories</Link>
            <span className="mx-2">/</span>
            <span className="text-ink">{currentCategory.name}</span>
          </>
        ) : <span className="text-ink">Products</span>}
      </nav>

      <header className="mb-8 max-w-3xl">
        <h1 className="text-4xl text-forest-950 sm:text-5xl">{currentCategory?.name ?? 'Our products'}</h1>
        <p className="mt-3 text-stone-600">
          {currentCategory?.description ?? 'Browse our range and enquire with our pharmacists. Availability and prices are confirmed when you contact us.'}
        </p>
      </header>

      {/* Search + sort */}
      <div className="sticky top-16 z-20 -mx-5 mb-6 border-b border-stone-100 bg-white/95 px-5 py-3 backdrop-blur md:top-[116px] sm:-mx-8 sm:px-8">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <label className="relative flex-1">
            <span className="sr-only">Search products</span>
            <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input value={draft} onChange={(e) => setDraft(e.target.value)} type="search" placeholder="Search by product, brand or ingredient" className="input rounded-full pl-11" />
          </label>
          <div className="flex gap-2">
            <button type="button" onClick={() => setFiltersOpen((o) => !o)} className="btn-secondary flex-1 md:flex-none" aria-expanded={filtersOpen}>
              <SlidersHorizontal className="h-4 w-4" /> Filters{activeFilters ? ` (${activeFilters})` : ''}
            </button>
            <label className="flex-1 md:flex-none">
              <span className="sr-only">Sort products</span>
              <select value={sort} onChange={(e) => update('sort', e.target.value === 'featured' ? '' : e.target.value)} className="input cursor-pointer rounded-full pr-10">
                {Object.entries(sortLabels).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </label>
          </div>
        </div>

        {/* Category chips */}
        <div className="no-scrollbar -mx-5 mt-3 flex gap-2 overflow-x-auto px-5 sm:-mx-8 sm:px-8">
          <button type="button" onClick={() => setCategory('')} className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${!category ? 'bg-forest-800 text-white' : 'bg-stone-100 text-stone-700 hover:bg-mint-100'}`}>All</button>
          {categories.data?.map((c) => (
            <button key={c.id} type="button" onClick={() => setCategory(c.slug)} className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${category === c.slug ? 'bg-forest-800 text-white' : 'bg-stone-100 text-stone-700 hover:bg-mint-100'}`}>{c.name}</button>
          ))}
        </div>

        {filtersOpen && (
          <div className="mt-3 grid gap-3 rounded-2xl bg-stone-25 p-4 sm:grid-cols-2 animate-fade-in">
            <label>
              <span className="label">Medicine type</span>
              <select value={rx} onChange={(e) => update('type', e.target.value)} className="input cursor-pointer">
                <option value="">All types</option>
                <option value="otc">Over the counter</option>
                <option value="pharmacy_only">Pharmacy medicine (advice required)</option>
                <option value="prescription_only">Prescription only</option>
              </select>
            </label>
            <label>
              <span className="label">Availability</span>
              <select value={stock} onChange={(e) => update('stock', e.target.value)} className="input cursor-pointer">
                <option value="">Show all</option>
                <option value="available">Hide out-of-stock items</option>
              </select>
            </label>
          </div>
        )}
      </div>

      {products.error ? (
        <ErrorState message={products.error.message} onRetry={products.reload} />
      ) : products.loading ? (
        <GridSkeleton />
      ) : unknownCategory ? (
        <EmptyState title="Category not found" message="This category may have been renamed or removed." action={<Link to="/categories" className="btn-primary">See all categories</Link>} />
      ) : results.length === 0 ? (
        <EmptyState
          icon={<PackageSearch className="h-6 w-6" />}
          title={q || rx || stock ? 'No matching products' : currentCategory ? 'Nothing in this category yet' : 'No products yet'}
          message={
            currentCategory && !q && !rx && !stock
              ? 'We are still adding products here. Contact us and our team will check availability for you.'
              : hasAnyFilter
              ? `We couldn't find products${q ? ` for "${q}"` : ''} with these filters. Try another search, or ask us – we may be able to order it for you.`
              : 'Our catalogue is being updated. Please contact us to check availability.'
          }
          action={
            <>
              {hasAnyFilter && <button type="button" onClick={clearAll} className="btn-secondary"><X className="h-4 w-4" /> Clear search &amp; filters</button>}
              <Link to="/contact" className="btn-primary">Ask the pharmacy</Link>
            </>
          }
        />
      ) : (
        <>
          <p className="mb-5 text-sm text-stone-500" aria-live="polite">
            {results.length} {results.length === 1 ? 'product' : 'products'}
            {q && <> for “<span className="font-medium text-ink">{q}</span>”</>}
          </p>
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {results.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
          </div>
        </>
      )}
    </div>
  )
}
