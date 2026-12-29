import { ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { publicImageUrl } from '../lib/supabase'
import { initials } from '../lib/format'

export function PageHero({ eyebrow, title, intro, crumbs, children }: {
  eyebrow?: string; title: string; intro?: ReactNode; crumbs?: { to?: string; label: string }[]; children?: ReactNode
}) {
  return (
    <section className="relative overflow-hidden bg-brand-950 text-white">
      <div className="bg-grid absolute inset-0" aria-hidden="true" />
      <div className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-brand-500/30 blur-3xl" aria-hidden="true" />
      <div className="container-page relative py-12 sm:py-16">
        {crumbs && (
          <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-1 text-xs text-brand-200">
            <Link to="/" className="hover:text-white">Home</Link>
            {crumbs.map((c) => (
              <span key={c.label} className="flex items-center gap-1">
                <ChevronRight className="h-3 w-3" />
                {c.to ? <Link to={c.to} className="hover:text-white">{c.label}</Link> : <span className="text-white/80">{c.label}</span>}
              </span>
            ))}
          </nav>
        )}
        {eyebrow && <p className="text-xs font-bold uppercase tracking-[0.16em] text-sun-300">{eyebrow}</p>}
        <h1 className="mt-2 max-w-3xl text-3xl font-extrabold sm:text-5xl">{title}</h1>
        {intro && <div className="mt-4 max-w-2xl text-base leading-7 text-brand-100/90">{intro}</div>}
        {children}
      </div>
    </section>
  )
}

export function SectionHeading({ eyebrow, title, intro, action, center = false }: { eyebrow?: string; title: string; intro?: string; action?: ReactNode; center?: boolean }) {
  return (
    <div className={`mb-8 flex flex-col gap-4 sm:mb-10 ${center ? 'items-center text-center' : 'sm:flex-row sm:items-end sm:justify-between'}`}>
      <div className={center ? 'max-w-2xl' : 'max-w-2xl'}>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2 className="mt-2 text-3xl font-extrabold text-brand-950 sm:text-4xl">{title}</h2>
        {intro && <p className="mt-3 text-base leading-7 text-slate-600">{intro}</p>}
      </div>
      {action}
    </div>
  )
}

const avatarTones = ['from-brand-400 to-brand-700', 'from-sun-300 to-sun-500', 'from-sky-400 to-indigo-600', 'from-emerald-400 to-teal-700', 'from-rose-300 to-rose-600']

export function DoctorAvatar({ name, photo, className = 'h-20 w-20 text-xl', rounded = 'rounded-2xl' }: { name: string; photo: string | null; className?: string; rounded?: string }) {
  const url = publicImageUrl(photo)
  if (url) return <img src={url} alt={name} loading="lazy" className={`${className} ${rounded} object-cover`} />
  const tone = avatarTones[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % avatarTones.length]
  return (
    <div className={`${className} ${rounded} flex shrink-0 items-center justify-center bg-gradient-to-br ${tone} font-display font-extrabold text-white`} aria-hidden="true">
      {initials(name)}
    </div>
  )
}

/** Renders the simple text format used for articles: blank-line paragraphs, "## " headings and "- " lists. */
export function RichText({ text }: { text: string | null | undefined }) {
  if (!text) return null
  const blocks = text.replace(/\r/g, '').split(/\n{2,}/)
  return (
    <div className="prose-hospital">
      {blocks.map((block, i) => {
        const lines = block.split('\n').filter(Boolean)
        if (lines.every((l) => /^[-*] /.test(l))) return <ul key={i}>{lines.map((l, j) => <li key={j}>{l.slice(2)}</li>)}</ul>
        if (/^## /.test(block)) {
          const [head, ...rest] = lines
          return (
            <div key={i}>
              <h2>{head!.slice(3)}</h2>
              {rest.length > 0 && (rest.every((l) => /^[-*] /.test(l))
                ? <ul className="mt-3">{rest.map((l, j) => <li key={j}>{l.slice(2)}</li>)}</ul>
                : <p className="mt-3">{rest.join(' ')}</p>)}
            </div>
          )
        }
        if (/^### /.test(block)) return <h3 key={i}>{block.slice(4)}</h3>
        return <p key={i}>{lines.join(' ')}</p>
      })}
    </div>
  )
}

/** An insurer's uploaded logo, or its name when no logo has been uploaded. */
export function InsurerBadge({ name, logo, size = 'lg' }: { name: string; logo?: string | null; size?: 'sm' | 'lg' }) {
  const url = publicImageUrl(logo)
  const box = size === 'lg' ? 'h-14 px-5' : 'h-11 px-3'
  if (url) {
    return (
      <span className={`flex items-center justify-center rounded-xl border border-slate-200 bg-white ${box}`} title={name}>
        <img src={url} alt={name} loading="lazy" className={`${size === 'lg' ? 'h-9 max-w-[120px]' : 'h-7 max-w-[96px]'} w-auto object-contain`} />
      </span>
    )
  }
  return <span className={`flex items-center rounded-xl border border-slate-200 bg-white font-display font-bold text-brand-900 ${box} ${size === 'lg' ? 'text-sm' : 'text-xs'}`}>{name}</span>
}
