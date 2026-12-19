import { Link } from 'react-router-dom'
import { useSettings } from '../hooks/SettingsContext'

export function LogoMark({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect width="40" height="40" rx="12" className="fill-forest-800" />
      <path d="M17 9h6v8h8v6h-8v8h-6v-8H9v-6h8z" className="fill-mint-200" />
      <circle cx="31" cy="9" r="3" className="fill-forest-400" />
    </svg>
  )
}

export function Logo({ light = false }: { light?: boolean }) {
  const { settings } = useSettings()
  const [first, ...rest] = settings.pharmacy_name.split(' ')
  return (
    <Link to="/" className="group flex items-center gap-2.5" aria-label={`${settings.pharmacy_name} home`}>
      <LogoMark />
      <span className={`font-display text-xl leading-none font-semibold ${light ? 'text-white' : 'text-forest-900'}`}>
        {first}
        {rest.length > 0 && <span className={light ? 'text-forest-200' : 'text-forest-500'}> {rest.join(' ')}</span>}
      </span>
    </Link>
  )
}
