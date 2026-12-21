import { Link } from 'react-router-dom'
import { useSettings } from '../hooks/SettingsContext'

export function LogoMark({ className = 'h-10 w-10' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="lm" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop stopColor="#1e97a6" />
          <stop offset="1" stopColor="#0f3a47" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill="url(#lm)" />
      <path d="M16.5 9.5h7v7h7v7h-7v7h-7v-7h-7v-7h7z" fill="#fff" />
      <path d="M9 21.5h6l2-4 3 8 2.5-5H31" fill="none" stroke="#ff9b37" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function Logo({ light = false }: { light?: boolean }) {
  const { settings } = useSettings()
  const words = settings.hospital_name.split(' ')
  const last = words.length > 1 ? words.pop() : null
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label={`${settings.hospital_name} home`}>
      <LogoMark />
      <span className="flex flex-col leading-none">
        <span className={`font-display text-lg font-extrabold ${light ? 'text-white' : 'text-brand-950'}`}>{words.join(' ')}</span>
        {last && <span className={`mt-0.5 text-[10px] font-bold uppercase tracking-[0.28em] ${light ? 'text-brand-200' : 'text-brand-600'}`}>{last}</span>}
      </span>
    </Link>
  )
}
