import { Menu, MessageCircle, Phone, Search, X } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useSettings } from '../hooks/SettingsContext'
import { telLink, whatsappLink } from '../lib/format'
import { Logo } from './Logo'

const nav = [
  { to: '/', label: 'Home', end: true },
  { to: '/products', label: 'Products' },
  { to: '/categories', label: 'Categories' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
]

export function Header() {
  const { settings } = useSettings()
  const [open, setOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [scrolled, setScrolled] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    setOpen(false)
    setSearchOpen(false)
  }, [location.pathname])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (searchOpen) inputRef.current?.focus()
  }, [searchOpen])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
  }, [open])

  function submit(e: FormEvent) {
    e.preventDefault()
    const q = query.trim()
    navigate(q ? `/products?q=${encodeURIComponent(q)}` : '/products')
    setQuery('')
    setSearchOpen(false)
  }

  const tel = telLink(settings.phone)
  const wa = whatsappLink(settings.whatsapp, `Hello ${settings.pharmacy_name}, I have an enquiry.`)

  return (
    <header className={`sticky top-0 z-40 transition duration-300 ${scrolled || open ? 'bg-white/90 shadow-[0_1px_0_rgb(0_0_0/0.06)] backdrop-blur-xl' : 'bg-white/70 backdrop-blur'}`}>
      <div className="hidden bg-forest-900 text-forest-100 md:block">
        <div className="container-page flex h-9 items-center justify-between text-xs">
          <p>Registered pharmacy · Professional advice from qualified pharmacists</p>
          <div className="flex items-center gap-5">
            {tel && <a href={tel} className="flex items-center gap-1.5 hover:text-white"><Phone className="h-3.5 w-3.5" />{settings.phone}</a>}
            {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 hover:text-white"><MessageCircle className="h-3.5 w-3.5" />WhatsApp us</a>}
          </div>
        </div>
      </div>

      <div className="container-page flex h-16 items-center gap-6 md:h-20">
        <Logo />
        <nav className="ml-6 hidden items-center gap-1 lg:flex" aria-label="Main">
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `rounded-full px-4 py-2 text-sm font-medium transition ${isActive ? 'bg-mint-100 text-forest-900' : 'text-stone-600 hover:text-forest-900'}`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <button type="button" onClick={() => setSearchOpen((s) => !s)} className="flex h-11 w-11 items-center justify-center rounded-full text-forest-900 transition hover:bg-mint-100" aria-label="Search products" aria-expanded={searchOpen}>
            {searchOpen ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
          </button>
          {wa && (
            <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-primary hidden md:inline-flex">
              <MessageCircle className="h-4 w-4" /> Enquire
            </a>
          )}
          <button type="button" onClick={() => setOpen((o) => !o)} className="flex h-11 w-11 items-center justify-center rounded-full text-forest-900 transition hover:bg-mint-100 lg:hidden" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open}>
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-stone-100 bg-white animate-fade-in">
          <form onSubmit={submit} className="container-page flex items-center gap-3 py-4" role="search">
            <Search className="h-5 w-5 shrink-0 text-stone-400" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search medicines, brands, vitamins…"
              className="w-full bg-transparent py-2 text-base outline-none placeholder:text-stone-400"
              aria-label="Search products"
            />
            <button type="submit" className="btn-primary btn-sm">Search</button>
          </form>
        </div>
      )}

      {open && (
        <div className="fixed inset-x-0 top-16 bottom-0 z-40 overflow-y-auto bg-white lg:hidden animate-fade-in">
          <nav className="container-page flex flex-col py-6" aria-label="Mobile">
            {nav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `border-b border-stone-100 py-4 font-display text-2xl ${isActive ? 'text-forest-700' : 'text-forest-950'}`}
              >
                {item.label}
              </NavLink>
            ))}
            <div className="mt-8 flex flex-col gap-3">
              {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-whatsapp py-4"><MessageCircle className="h-4 w-4" /> WhatsApp us</a>}
              {tel && <a href={tel} className="btn-secondary py-4"><Phone className="h-4 w-4" /> Call {settings.phone}</a>}
            </div>
            <Link to="/privacy" className="mt-8 text-sm text-stone-500">Privacy policy</Link>
          </nav>
        </div>
      )}
    </header>
  )
}
