import { Link } from 'react-router-dom'
import { useSettings } from '../hooks/SettingsContext'
import { publicImageUrl } from '../lib/supabase'

/** The hospital's uploaded logo, or the built-in mark when none has been uploaded. */
export function LogoMark({ className = 'h-10 w-10' }: { className?: string }) {
  const { settings } = useSettings()
  const url = publicImageUrl(settings.logo_path)
  if (url) {
    // Keep the height of the slot but let wide logos take the width they need.
    const height = className.split(' ').filter((c) => c.startsWith('h-')).join(' ') || 'h-10'
    return <img src={url} alt={`${settings.hospital_name} logo`} className={`${height} w-auto max-w-[180px] shrink-0 object-contain`} />
  }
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
  const showName = !(settings.logo_path && settings.logo_has_name)
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label={`${settings.hospital_name} home`}>
      <LogoMark className={showName ? 'h-10 w-10' : 'h-11 w-11'} />
      {showName && (
        <span className="flex flex-col leading-none">
          <span className={`font-display text-lg font-extrabold ${light ? 'text-white' : 'text-brand-950'}`}>{words.join(' ')}</span>
          {last && <span className={`mt-0.5 text-[10px] font-bold uppercase tracking-[0.28em] ${light ? 'text-brand-200' : 'text-brand-600'}`}>{last}</span>}
        </span>
      )}
    </Link>
  )
}
