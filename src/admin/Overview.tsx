import { Archive, EyeOff, ImageOff, PackageCheck, PackageX, Plus, Star, Tags } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ErrorState, Spinner } from '../components/States'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { fetchAllProducts, fetchCategories } from '../lib/api'
import { PageHeader } from './ui'

export default function Overview() {
  useDocumentTitle('Dashboard')
  const products = useAsync(fetchAllProducts)
  const cats = useAsync(() => fetchCategories(true))

  if (products.error) return <ErrorState message={products.error.message} onRetry={products.reload} />
  if (products.loading) return <div className="flex justify-center py-20 text-forest-700"><Spinner className="h-8 w-8" /></div>

  const list = products.data ?? []
  const pub = list.filter((p) => p.status === 'published')
  const stats = [
    { label: 'Published', value: pub.length, icon: PackageCheck, to: '/admin/products?status=published', tone: 'text-forest-700 bg-mint-100' },
    { label: 'Featured on homepage', value: pub.filter((p) => p.is_featured).length, icon: Star, to: '/admin/products?status=featured', tone: 'text-amber-700 bg-amber-100' },
    { label: 'Hidden', value: list.filter((p) => p.status === 'hidden').length, icon: EyeOff, to: '/admin/products?status=hidden', tone: 'text-sky-700 bg-sky-100' },
    { label: 'Archived', value: list.filter((p) => p.status === 'archived').length, icon: Archive, to: '/admin/products?status=archived', tone: 'text-stone-600 bg-stone-100' },
    { label: 'Out of stock (published)', value: pub.filter((p) => p.availability === 'out_of_stock').length, icon: PackageX, to: '/admin/products?status=out_of_stock', tone: 'text-red-700 bg-red-100' },
    { label: 'Missing photos', value: list.filter((p) => p.status !== 'archived' && !p.images?.length).length, icon: ImageOff, to: '/admin/products?status=no_photo', tone: 'text-violet-700 bg-violet-100' },
  ]

  return (
    <>
      <PageHeader
        title="Overview"
        description="Changes you make here appear on the public website straight away."
        actions={<Link to="/admin/products/new" className="btn-primary"><Plus className="h-4 w-4" /> Add product</Link>}
      />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
        {stats.map((s) => (
          <Link key={s.label} to={s.to} className="card flex flex-col gap-3 p-5 transition hover:shadow-lift sm:flex-row sm:items-center">
            <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${s.tone}`}><s.icon className="h-5 w-5" /></span>
            <span>
              <span className="block text-2xl font-semibold text-ink">{s.value}</span>
              <span className="text-xs text-stone-500">{s.label}</span>
            </span>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <Link to="/admin/categories" className="card flex items-center gap-4 p-6 transition hover:shadow-lift">
          <Tags className="h-6 w-6 text-forest-600" />
          <span><span className="block font-semibold text-ink">Categories</span><span className="text-sm text-stone-500">{cats.data?.length ?? '–'} categories · create, rename and reorder</span></span>
        </Link>
        <Link to="/admin/settings" className="card flex items-center gap-4 p-6 transition hover:shadow-lift">
          <PackageCheck className="h-6 w-6 text-forest-600" />
          <span><span className="block font-semibold text-ink">Pharmacy details</span><span className="text-sm text-stone-500">Phone, WhatsApp, address, map and opening hours</span></span>
        </Link>
      </div>

      {list.length === 0 && (
        <div className="card mt-8 p-8 text-center">
          <h2 className="text-xl text-forest-950">Add your first product</h2>
          <p className="mt-2 text-sm text-stone-500">Take a photo with your phone, add a name and category, and it will appear on the website instantly.</p>
          <Link to="/admin/products/new" className="btn-primary mt-5"><Plus className="h-4 w-4" /> Add product</Link>
        </div>
      )}
    </>
  )
}
