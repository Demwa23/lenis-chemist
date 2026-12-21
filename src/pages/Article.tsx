import { ArrowLeft } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { ErrorState, Spinner } from '../components/States'
import { RichText } from '../components/ui'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { fetchPostBySlug } from '../lib/api'
import { formatDate } from '../lib/format'
import { publicImageUrl } from '../lib/supabase'
import NotFound from './NotFound'

export default function Article() {
  const { slug = '' } = useParams()
  const { data: post, error, loading, reload } = useAsync(() => fetchPostBySlug(slug), [slug])
  useDocumentTitle(post?.title, post?.excerpt ?? undefined)
  if (loading) return <div className="flex min-h-[50vh] items-center justify-center text-brand-700"><Spinner className="h-7 w-7" /></div>
  if (error) return <div className="container-page py-14"><ErrorState message={error.message} onRetry={reload} /></div>
  if (!post) return <NotFound />
  const cover = publicImageUrl(post.cover_path)
  return (
    <article className="container-page max-w-3xl py-12 sm:py-16">
      <Link to="/news" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700"><ArrowLeft className="h-4 w-4" /> All news</Link>
      <p className="mt-8 text-sm text-slate-500"><span className="chip mr-2 bg-brand-50 text-brand-700">{post.category}</span>{formatDate(post.published_at)}</p>
      <h1 className="mt-4 text-3xl font-extrabold text-brand-950 sm:text-5xl">{post.title}</h1>
      {post.excerpt && <p className="mt-5 text-lg leading-8 text-slate-600">{post.excerpt}</p>}
      {cover && <img src={cover} alt="" className="mt-8 w-full rounded-3xl object-cover" />}
      <div className="mt-8"><RichText text={post.body} /></div>
    </article>
  )
}
