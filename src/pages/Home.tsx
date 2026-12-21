import {
  Ambulance, ArrowRight, BadgeCheck, CalendarCheck, Clock, FlaskConical, HeartHandshake, Quote, Search, ShieldCheck,
  Siren, Star, Stethoscope, Wallet,
} from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { DepartmentIcon } from '../components/Icon'
import { DoctorAvatar, SectionHeading } from '../components/ui'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useSettings } from '../hooks/SettingsContext'
import { fetchDepartments, fetchDoctors, fetchPosts, fetchTestimonials } from '../lib/api'
import { formatDate, telLink } from '../lib/format'

export default function Home() {
  const { settings } = useSettings()
  useDocumentTitle(settings.hospital_name, settings.about ?? undefined)
  const departments = useAsync(fetchDepartments)
  const doctors = useAsync(fetchDoctors)
  const posts = useAsync(fetchPosts)
  const testimonials = useAsync(fetchTestimonials)
  const navigate = useNavigate()
  const [query, setQuery] = useState('')

  const featured = useMemo(() => {
    const all = doctors.data ?? []
    const f = all.filter((d) => d.is_featured)
    return (f.length ? f : all).slice(0, 4)
  }, [doctors.data])

  function search(e: FormEvent) {
    e.preventDefault()
    navigate(`/doctors${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ''}`)
  }

  const quick = [
    { to: '/book', icon: CalendarCheck, title: 'Book an appointment', text: 'Pick a doctor and a time that suits you.', tone: 'bg-brand-700 text-white' },
    { to: '/doctors', icon: Stethoscope, title: 'Find a doctor', text: 'Browse our specialists and their clinic days.', tone: 'bg-white text-brand-950' },
    { to: '/services', icon: Wallet, title: 'Services & prices', text: 'Clear prices for tests, scans and packages.', tone: 'bg-white text-brand-950' },
    { to: '/emergency', icon: Ambulance, title: 'Emergency & ambulance', text: 'Open 24 hours, every day of the year.', tone: 'bg-red-600 text-white' },
  ]

  return (
    <>
      {/* ---------------- Hero ---------------- */}
      <section className="relative overflow-hidden bg-brand-950 text-white">
        <div className="bg-grid absolute inset-0" aria-hidden="true" />
        <div className="absolute top-1/3 -left-40 h-96 w-96 rounded-full bg-brand-500/25 blur-3xl" aria-hidden="true" />
        <div className="absolute -right-20 -bottom-40 h-[28rem] w-[28rem] rounded-full bg-sun-400/15 blur-3xl" aria-hidden="true" />
        <div className="container-page relative grid items-center gap-12 pt-14 pb-32 lg:grid-cols-[1.15fr_1fr] lg:pt-20 lg:pb-40">
          <div className="animate-fade-up">
            <span className="chip bg-white/10 text-brand-100 ring-1 ring-white/15"><BadgeCheck className="h-3.5 w-3.5 text-sun-300" /> Licensed, accredited, trusted since day one</span>
            <h1 className="mt-6 text-4xl leading-[1.05] font-extrabold sm:text-6xl">
              Care that puts <span className="text-sun-300">people</span> first.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-brand-100/90">
              {settings.tagline}. Specialist doctors, a 24-hour emergency department, maternity, theatre, laboratory and imaging, all under one roof.
            </p>
            <form onSubmit={search} className="mt-8 flex max-w-xl flex-col gap-2 rounded-2xl bg-white p-2 shadow-lift sm:flex-row">
              <label className="flex flex-1 items-center gap-3 px-3">
                <Search className="h-5 w-5 text-slate-400" />
                <span className="sr-only">Search doctors or specialties</span>
                <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search a doctor, specialty or condition" className="h-12 w-full bg-transparent text-sm text-ink outline-none placeholder:text-slate-400" />
              </label>
              <button type="submit" className="btn-primary">Find a doctor</button>
            </form>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-brand-100/80">
              <span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-sun-300" /> SHA & major insurers</span>
              <span className="flex items-center gap-2"><Clock className="h-4 w-4 text-sun-300" /> Lab & pharmacy open 24h</span>
            </div>
          </div>

          {/* Hero visual: live-feeling status board */}
          <div className="relative hidden lg:block animate-fade-up [animation-delay:120ms]">
            <div className="rounded-[2rem] bg-white/5 p-6 ring-1 ring-white/10 backdrop-blur">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-brand-100">Today at {settings.hospital_name}</p>
                <span className="chip bg-emerald-400/15 text-emerald-300"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Open now</span>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3">
                {settings.stats.slice(0, 4).map((s) => (
                  <div key={s.label} className="rounded-2xl bg-white/[0.06] p-4 ring-1 ring-white/10">
                    <p className="font-display text-3xl font-extrabold text-white">{s.value}</p>
                    <p className="mt-1 text-xs text-brand-200">{s.label}</p>
                  </div>
                ))}
              </div>
              <div className="mt-3 rounded-2xl bg-white p-4 text-ink">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Featured specialists</p>
                <div className="mt-3 space-y-3">
                  {featured.slice(0, 3).map((d) => (
                    <Link key={d.id} to={`/doctors/${d.slug}`} className="flex items-center gap-3 rounded-xl p-1 hover:bg-brand-50">
                      <DoctorAvatar name={d.name} photo={d.photo_path} className="h-10 w-10 text-sm" rounded="rounded-xl" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">{d.name}</p>
                        <p className="truncate text-xs text-slate-500">{d.department?.name}</p>
                      </div>
                      <ArrowRight className="h-4 w-4 text-brand-600" />
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- Quick actions ---------------- */}
      <section className="container-page relative z-10 -mt-20 lg:-mt-24">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {quick.map((q) => (
            <Link key={q.to} to={q.to} className={`group rounded-2xl p-6 shadow-lift ring-1 ring-black/5 transition hover:-translate-y-1 ${q.tone}`}>
              <q.icon className="h-7 w-7" />
              <h2 className="mt-5 text-lg font-bold">{q.title}</h2>
              <p className="mt-1 text-sm opacity-80">{q.text}</p>
              <ArrowRight className="mt-4 h-5 w-5 transition group-hover:translate-x-1" />
            </Link>
          ))}
        </div>
      </section>

      {/* ---------------- Departments ---------------- */}
      <section className="container-page py-20 lg:py-24">
        <SectionHeading eyebrow="Centres of excellence" title="Departments & specialties" intro="Whatever you need, from a quick check-up to major surgery, our teams work together to look after you."
          action={<Link to="/departments" className="btn-secondary">All departments <ArrowRight className="h-4 w-4" /></Link>} />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {(departments.data ?? []).slice(0, 8).map((d) => (
            <Link key={d.id} to={`/departments/${d.slug}`} className="group card p-6 transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lift">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-700 transition group-hover:bg-brand-700 group-hover:text-white">
                <DepartmentIcon name={d.icon} />
              </div>
              <h3 className="mt-5 text-lg font-bold text-brand-950">{d.name}</h3>
              <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600">{d.summary}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* ---------------- Why us ---------------- */}
      <section className="bg-mist py-20 lg:py-24">
        <div className="container-page grid items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="eyebrow">Why families choose us</p>
            <h2 className="mt-2 text-3xl font-extrabold text-brand-950 sm:text-4xl">Modern medicine with a human touch</h2>
            <p className="mt-4 text-base leading-7 text-slate-600">{settings.about}</p>
            <Link to="/about" className="btn-secondary mt-8">Our story <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { icon: Siren, title: '24-hour emergency', text: 'Triage on arrival, resuscitation bays and an on-call theatre team.' },
              { icon: FlaskConical, title: 'Fast results', text: 'In-house lab and imaging, with most results the same day.' },
              { icon: HeartHandshake, title: 'Patient-centred', text: 'Clear explanations, privacy and respect at every step.' },
              { icon: Wallet, title: 'Transparent prices', text: 'Published prices and help with insurance pre-authorisation.' },
            ].map((f) => (
              <div key={f.title} className="card p-6">
                <f.icon className="h-6 w-6 text-sun-500" />
                <h3 className="mt-4 font-bold text-brand-950">{f.title}</h3>
                <p className="mt-1.5 text-sm leading-6 text-slate-600">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Doctors ---------------- */}
      {featured.length > 0 && (
        <section className="container-page py-20 lg:py-24">
          <SectionHeading eyebrow="Meet the team" title="Our specialists" intro="Experienced, board-registered doctors you can book directly online."
            action={<Link to="/doctors" className="btn-secondary">All doctors <ArrowRight className="h-4 w-4" /></Link>} />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((d) => (
              <div key={d.id} className="card flex flex-col overflow-hidden">
                <Link to={`/doctors/${d.slug}`} className="block bg-gradient-to-br from-brand-50 to-white p-6">
                  <DoctorAvatar name={d.name} photo={d.photo_path} className="h-24 w-24 text-2xl" />
                </Link>
                <div className="flex flex-1 flex-col p-6 pt-4">
                  <p className="text-xs font-semibold text-brand-600">{d.department?.name}</p>
                  <Link to={`/doctors/${d.slug}`} className="mt-1 text-lg font-bold text-brand-950 hover:text-brand-700">{d.name}</Link>
                  <p className="mt-1 text-sm text-slate-500">{d.title}</p>
                  <Link to={`/book?doctor=${d.slug}`} className="btn-secondary btn-sm mt-auto self-start translate-y-2">Book</Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ---------------- Emergency band ---------------- */}
      <section className="bg-red-600 text-white">
        <div className="container-page flex flex-col items-start justify-between gap-6 py-10 md:flex-row md:items-center">
          <div className="flex items-center gap-5">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/15"><Ambulance className="h-7 w-7" /></span>
            <div>
              <h2 className="text-2xl font-extrabold">In an emergency, don’t wait.</h2>
              <p className="mt-1 text-red-100">Our emergency team and ambulance are ready 24 hours a day.</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href={telLink(settings.emergency_phone) ?? '#'} className="btn bg-white text-red-700 hover:bg-red-50"><Siren className="h-4 w-4" /> {settings.emergency_phone}</a>
            {settings.ambulance_phone && <a href={telLink(settings.ambulance_phone)!} className="btn border border-white/40 text-white hover:bg-white/10"><Ambulance className="h-4 w-4" /> Ambulance {settings.ambulance_phone}</a>}
          </div>
        </div>
      </section>

      {/* ---------------- Testimonials ---------------- */}
      {(testimonials.data?.length ?? 0) > 0 && (
        <section className="container-page py-20 lg:py-24">
          <SectionHeading center eyebrow="Patient stories" title="What our patients say" />
          <div className="grid gap-5 md:grid-cols-3">
            {testimonials.data!.slice(0, 3).map((t) => (
              <figure key={t.id} className="card flex flex-col p-7">
                <Quote className="h-8 w-8 text-brand-200" />
                <blockquote className="mt-4 flex-1 text-[15px] leading-7 text-slate-700">“{t.quote}”</blockquote>
                <figcaption className="mt-6 flex items-center justify-between">
                  <span><span className="block font-bold text-brand-950">{t.author}</span><span className="text-xs text-slate-500">{t.role}</span></span>
                  <span className="flex text-sun-400" aria-label={`${t.rating} out of 5 stars`}>{Array.from({ length: t.rating }, (_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* ---------------- Insurers ---------------- */}
      {settings.insurers.length > 0 && (
        <section className="border-y border-slate-100 bg-mist py-12">
          <div className="container-page">
            <p className="text-center text-sm font-semibold text-slate-500">Insurance and schemes we accept</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {settings.insurers.map((i) => <span key={i} className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 font-display text-sm font-bold text-brand-900">{i}</span>)}
            </div>
          </div>
        </section>
      )}

      {/* ---------------- News ---------------- */}
      {(posts.data?.length ?? 0) > 0 && (
        <section className="container-page py-20 lg:py-24">
          <SectionHeading eyebrow="Stay informed" title="News & health tips" action={<Link to="/news" className="btn-secondary">All articles <ArrowRight className="h-4 w-4" /></Link>} />
          <div className="grid gap-5 md:grid-cols-3">
            {posts.data!.slice(0, 3).map((p) => (
              <Link key={p.id} to={`/news/${p.slug}`} className="group card flex flex-col p-6 transition hover:shadow-lift">
                <span className="chip self-start bg-brand-50 text-brand-700">{p.category}</span>
                <h3 className="mt-4 text-lg font-bold text-brand-950 group-hover:text-brand-700">{p.title}</h3>
                <p className="mt-2 line-clamp-3 flex-1 text-sm leading-6 text-slate-600">{p.excerpt}</p>
                <p className="mt-5 text-xs text-slate-400">{formatDate(p.published_at)}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ---------------- CTA ---------------- */}
      <section className="container-page pb-20 lg:pb-24">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-700 to-brand-950 px-8 py-14 text-white sm:px-14">
          <div className="bg-grid absolute inset-0" aria-hidden="true" />
          <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <h2 className="text-3xl font-extrabold sm:text-4xl">Book your visit in under two minutes</h2>
              <p className="mt-3 text-brand-100">Choose a department or doctor, pick a time, and we’ll confirm by phone.</p>
            </div>
            <Link to="/book" className="btn-accent px-7 py-4 text-base"><CalendarCheck className="h-5 w-5" /> Book an appointment</Link>
          </div>
        </div>
      </section>
    </>
  )
}
