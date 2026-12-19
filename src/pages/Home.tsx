import { ArrowRight, BadgeCheck, Clock, FileLock2, MapPin, MessageCircle, Search, ShieldCheck, Stethoscope } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CategoryIcon } from '../components/CategoryIcon'
import { ProductCard } from '../components/ProductCard'
import { ProductImage } from '../components/ProductImage'
import { EmptyState, ErrorState, GridSkeleton } from '../components/States'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useSettings } from '../hooks/SettingsContext'
import { fetchCategories, fetchPublishedProducts } from '../lib/api'
import { primaryImage, whatsappLink } from '../lib/format'

export default function Home() {
  const { settings } = useSettings()
  useDocumentTitle(`${settings.pharmacy_name} · ${settings.tagline || 'Trusted Pharmacy'}`)
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const products = useAsync(fetchPublishedProducts)
  const categories = useAsync(() => fetchCategories())

  const featured = (products.data ?? []).filter((p) => p.is_featured)
  const showcase = (featured.length ? featured : products.data ?? []).slice(0, 8)
  const heroItems = showcase.slice(0, 3)
  const wa = whatsappLink(settings.whatsapp, `Hello ${settings.pharmacy_name}, I have an enquiry.`)

  function search(e: FormEvent) {
    e.preventDefault()
    navigate(q.trim() ? `/products?q=${encodeURIComponent(q.trim())}` : '/products')
  }

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,var(--color-mint-200),transparent_55%),radial-gradient(ellipse_at_bottom_left,var(--color-mint-100),transparent_50%)]" />
        <div className="container-page grid items-center gap-12 py-14 md:py-20 lg:grid-cols-[1.1fr_1fr] lg:py-24">
          <div className="animate-fade-up">
            <p className="eyebrow mb-5 flex items-center gap-2"><BadgeCheck className="h-4 w-4" /> Registered community pharmacy</p>
            <h1 className="text-[2.6rem] leading-[1.05] font-medium text-forest-950 sm:text-6xl lg:text-[4.2rem]">
              Care you can trust, <em className="font-normal text-forest-600 italic">close to home.</em>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-stone-600">
              Explore our range of medicines, vitamins, mother &amp; baby, skincare and health devices. Find what you need, then talk to our pharmacists by phone or WhatsApp.
            </p>
            <form onSubmit={search} className="mt-8 flex max-w-xl items-center gap-2 rounded-full border border-stone-200 bg-white p-1.5 pl-5 shadow-card focus-within:border-forest-400 focus-within:ring-4 focus-within:ring-forest-100" role="search">
              <Search className="h-5 w-5 shrink-0 text-stone-400" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products or brands" aria-label="Search products" className="min-w-0 flex-1 bg-transparent py-2.5 text-[15px] outline-none placeholder:text-stone-400" />
              <button type="submit" className="btn-primary">Search</button>
            </form>
            <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3 text-sm text-stone-600">
              <span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-forest-600" /> Genuine, quality-assured products</span>
              <span className="flex items-center gap-2"><Stethoscope className="h-4 w-4 text-forest-600" /> Free pharmacist advice</span>
            </div>
          </div>

          <div className="relative hidden h-[480px] sm:block animate-fade-in" aria-hidden="true">
            <div className="absolute inset-y-0 right-0 left-10 rounded-[2.5rem] bg-forest-800" />
            <div className="absolute top-10 right-10 h-40 w-40 rounded-full border border-white/10" />
            <div className="absolute right-24 bottom-8 h-24 w-24 rounded-full bg-forest-600/60" />
            {[0, 1, 2].map((i) => {
              const p = heroItems[i]
              const pos = ['top-6 left-0 w-48 rotate-[-4deg]', 'top-14 right-4 z-10 w-48 rotate-[3deg]', 'bottom-2 left-[36%] w-52 rotate-[-1deg]'][i]
              return (
                <div key={i} className={`absolute rounded-3xl bg-white p-3 shadow-lift ${pos}`}>
                  <ProductImage path={p ? primaryImage(p)?.storage_path : null} alt={p?.name ?? 'Pharmacy product'} className="aspect-square w-full rounded-2xl [&_img]:mix-blend-multiply" eager />
                  <p className="truncate px-1 pt-3 text-sm font-semibold text-ink">{p?.name ?? ['Vitamins', 'Personal care', 'Health devices'][i]}</p>
                  <p className="truncate px-1 pb-1 text-xs text-stone-500">{p?.brand ?? p?.category?.name ?? settings.pharmacy_name}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="container-page py-14">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow mb-2">Shop by need</p>
            <h2 className="text-3xl text-forest-950 sm:text-4xl">Browse categories</h2>
          </div>
          <Link to="/categories" className="hidden items-center gap-1.5 text-sm font-semibold text-forest-700 hover:text-forest-900 sm:flex">All categories <ArrowRight className="h-4 w-4" /></Link>
        </div>
        {categories.error ? (
          <ErrorState message={categories.error.message} onRetry={categories.reload} />
        ) : categories.loading ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{Array.from({ length: 8 }, (_, i) => <div key={i} className="h-28 animate-pulse rounded-2xl bg-mint-50" />)}</div>
        ) : categories.data?.length ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {categories.data.slice(0, 8).map((c) => (
              <Link key={c.id} to={`/categories/${c.slug}`} className="group flex items-center gap-4 rounded-2xl border border-stone-200/70 bg-white p-4 transition hover:border-forest-200 hover:bg-mint-50 sm:p-5">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-mint-100 text-forest-700 transition group-hover:bg-forest-800 group-hover:text-white">
                  <CategoryIcon name={c.icon} className="h-6 w-6" />
                </span>
                <span className="text-sm leading-snug font-semibold text-ink">{c.name}</span>
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState title="Categories coming soon" message="We are organising our catalogue. You can still browse all products." action={<Link to="/products" className="btn-primary">View products</Link>} />
        )}
      </section>

      {/* Featured */}
      <section className="bg-stone-25 py-16">
        <div className="container-page">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow mb-2">{featured.length ? 'Featured' : 'New in store'}</p>
              <h2 className="text-3xl text-forest-950 sm:text-4xl">Pharmacist favourites</h2>
            </div>
            <Link to="/products" className="flex shrink-0 items-center gap-1.5 text-sm font-semibold whitespace-nowrap text-forest-700 hover:text-forest-900">View all <ArrowRight className="h-4 w-4" /></Link>
          </div>
          {products.error ? (
            <ErrorState message={products.error.message} onRetry={products.reload} />
          ) : products.loading ? (
            <GridSkeleton count={4} />
          ) : showcase.length ? (
            <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
              {showcase.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
            </div>
          ) : (
            <EmptyState title="Our catalogue is being updated" message="New products are being added. In the meantime, contact us and our team will check availability for you." action={<Link to="/contact" className="btn-primary">Contact the pharmacy</Link>} />
          )}
        </div>
      </section>

      {/* How it works */}
      <section className="container-page py-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow mb-2">Simple &amp; personal</p>
          <h2 className="text-3xl text-forest-950 sm:text-4xl">How to get what you need</h2>
          <p className="mt-4 text-stone-600">We don't sell online. Instead, our pharmacists help you directly, so you always get the right product and the right advice.</p>
        </div>
        <ol className="mt-12 grid gap-6 md:grid-cols-3">
          {[
            { icon: Search, title: 'Browse the catalogue', text: 'Search by name, brand or category and check availability.' },
            { icon: MessageCircle, title: 'Enquire with one tap', text: 'Send a WhatsApp message or call us straight from any product page.' },
            { icon: MapPin, title: 'Visit or arrange collection', text: 'Our team confirms stock, price and the best way to get it to you.' },
          ].map((s, i) => (
            <li key={s.title} className="card relative p-7">
              <span className="absolute top-6 right-7 font-display text-5xl text-mint-200">0{i + 1}</span>
              <s.icon className="h-7 w-7 text-forest-600" strokeWidth={1.6} />
              <h3 className="mt-5 text-xl text-forest-950">{s.title}</h3>
              <p className="mt-2 text-sm leading-6 text-stone-600">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Prescription band */}
      <section className="container-page">
        <div className="relative overflow-hidden rounded-[2rem] bg-forest-900 px-6 py-12 text-white sm:px-12 lg:flex lg:items-center lg:gap-12">
          <div className="absolute -top-20 -right-20 h-72 w-72 rounded-full bg-forest-700/50" />
          <div className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/10">
            <FileLock2 className="h-8 w-8 text-mint-200" strokeWidth={1.5} />
          </div>
          <div className="relative mt-6 lg:mt-0">
            <h2 className="text-2xl sm:text-3xl">Prescription medicines, handled responsibly</h2>
            <p className="mt-3 max-w-2xl text-forest-100/80">
              Prescription-only medicines are dispensed only against a valid prescription from a licensed prescriber, after review by our registered pharmacist. Please bring your prescription to the pharmacy. Do not send prescriptions or medical details through this website.
            </p>
          </div>
          {wa && (
            <a href={wa} target="_blank" rel="noopener noreferrer" className="btn relative mt-8 shrink-0 bg-white text-forest-900 hover:bg-mint-100 lg:mt-0">
              Talk to a pharmacist
            </a>
          )}
        </div>
      </section>

      {/* Visit */}
      <section className="container-page grid gap-6 pt-20 md:grid-cols-2">
        <div className="card p-8">
          <Clock className="h-7 w-7 text-forest-600" strokeWidth={1.6} />
          <h2 className="mt-4 text-2xl text-forest-950">Opening hours</h2>
          {settings.opening_hours.length ? (
            <dl className="mt-5 divide-y divide-stone-100">
              {settings.opening_hours.map((h) => (
                <div key={h.days} className="flex justify-between gap-4 py-3 text-sm">
                  <dt className="text-stone-600">{h.days}</dt>
                  <dd className="font-semibold text-ink">{h.hours}</dd>
                </div>
              ))}
            </dl>
          ) : <p className="mt-4 text-sm text-stone-600">Please call us for current opening hours.</p>}
        </div>
        <div className="card flex flex-col p-8">
          <MapPin className="h-7 w-7 text-forest-600" strokeWidth={1.6} />
          <h2 className="mt-4 text-2xl text-forest-950">Visit the pharmacy</h2>
          <p className="mt-4 text-stone-600">{settings.address || 'Our address will be published here shortly.'}</p>
          <div className="mt-auto flex flex-wrap gap-3 pt-6">
            {settings.maps_url && <a href={settings.maps_url} target="_blank" rel="noopener noreferrer" className="btn-primary"><MapPin className="h-4 w-4" /> Get directions</a>}
            <Link to="/contact" className="btn-secondary">All contact details</Link>
          </div>
        </div>
      </section>
    </>
  )
}
