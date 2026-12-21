import { Newspaper } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { EmptyState, ErrorState, GridSkeleton } from '../components/States'
import { PageHero } from '../components/ui'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { fetchPosts } from '../lib/api'
import { formatDate } from '../lib/format'
import { publicImageUrl } from '../lib/supabase'

export default function News() {
  useDocumentTitle('News & health tips')
  const { data, error, loading, reload } = useAsync(fetchPosts)
  const [cat, setCat] = useState('')
  const cats = [...new Set((data ?? []).map((p) => p.category))]
  const posts = (data ?? []).filter((p) => !cat || p.category === cat)
  return (
    <>
      <PageHero eyebrow="News" title="News & health tips" intro="Hospital updates, upcoming events and practical advice from our doctors." crumbs={[{ label: 'News' }]} />
      <section className="container-page py-14">
        {cats.length > 1 && (
          <div className="mb-8 flex flex-wrap gap-2">
            {['', ...cats].map((c) => <button key={c || 'all'} type="button" onClick={() => setCat(c)} className={`chip py-2 ${cat === c ? 'bg-brand-700 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>{c || 'All'}</button>)}
          </div>
        )}
        {loading ? <GridSkeleton /> : error ? <ErrorState message={error.message} onRetry={reload} /> : posts.length === 0 ? (
          <EmptyState icon={<Newspaper className="h-6 w-6" />} title="No articles yet" message="Check back soon for news and health tips." />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => {
              const cover = publicImageUrl(p.cover_path)
              return (
                <Link key={p.id} to={`/news/${p.slug}`} className="group card flex flex-col overflow-hidden transition hover:shadow-lift">
                  {cover ? <img src={cover} alt="" loading="lazy" className="aspect-[16/9] w-full object-cover" /> : (
                    <div className="flex aspect-[16/9] items-center justify-center bg-gradient-to-br from-brand-100 via-brand-50 to-sun-50"><Newspaper className="h-10 w-10 text-brand-300" /></div>
                  )}
                  <div className="flex flex-1 flex-col p-6">
                    <span className="chip self-start bg-brand-50 text-brand-700">{p.category}</span>
                    <h2 className="mt-3 text-lg font-bold text-brand-950 group-hover:text-brand-700">{p.title}</h2>
                    <p className="mt-2 line-clamp-3 flex-1 text-sm leading-6 text-slate-600">{p.excerpt}</p>
                    <p className="mt-4 text-xs text-slate-400">{formatDate(p.published_at)}</p>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </section>
    </>
  )
}
