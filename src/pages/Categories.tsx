import { ArrowRight, LayoutGrid } from 'lucide-react'
import { Link } from 'react-router-dom'
import { CategoryIcon } from '../components/CategoryIcon'
import { EmptyState, ErrorState } from '../components/States'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { fetchCategories, fetchPublishedProducts } from '../lib/api'

export default function Categories() {
  useDocumentTitle('Product categories')
  const cats = useAsync(() => fetchCategories())
  const products = useAsync(fetchPublishedProducts)
  const counts = new Map<string, number>()
  products.data?.forEach((p) => p.category_id && counts.set(p.category_id, (counts.get(p.category_id) ?? 0) + 1))

  return (
    <div className="container-page py-12 md:py-16">
      <header className="mb-10 max-w-2xl">
        <p className="eyebrow mb-3">Categories</p>
        <h1 className="text-4xl text-forest-950 sm:text-5xl">Find products by need</h1>
        <p className="mt-4 text-stone-600">From everyday essentials to specialist care, our range is organised to help you find the right product quickly.</p>
      </header>

      {cats.error ? (
        <ErrorState message={cats.error.message} onRetry={cats.reload} />
      ) : cats.loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }, (_, i) => <div key={i} className="h-52 animate-pulse rounded-3xl bg-mint-50" />)}</div>
      ) : !cats.data?.length ? (
        <EmptyState icon={<LayoutGrid className="h-6 w-6" />} title="No categories yet" message="Our catalogue is being organised. You can still browse every product." action={<Link to="/products" className="btn-primary">View all products</Link>} />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {cats.data.map((c, i) => {
            const count = counts.get(c.id) ?? 0
            return (
              <Link key={c.id} to={`/categories/${c.slug}`} className="group relative flex flex-col overflow-hidden rounded-3xl border border-stone-200/70 bg-white p-7 shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-lift animate-fade-up" style={{ animationDelay: `${i * 40}ms` }}>
                <div className="absolute -top-10 -right-10 h-36 w-36 rounded-full bg-mint-100 transition duration-500 group-hover:scale-125" />
                <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-forest-800 text-mint-200">
                  <CategoryIcon name={c.icon} className="h-7 w-7" />
                </span>
                <h2 className="relative mt-6 text-2xl text-forest-950">{c.name}</h2>
                {c.description && <p className="relative mt-2 text-sm leading-6 text-stone-600">{c.description}</p>}
                <div className="relative mt-auto flex items-center justify-between pt-6 text-sm">
                  <span className="text-stone-500">{products.loading ? '…' : `${count} ${count === 1 ? 'product' : 'products'}`}</span>
                  <span className="flex items-center gap-1 font-semibold text-forest-700 transition group-hover:gap-2">Browse <ArrowRight className="h-4 w-4" /></span>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
