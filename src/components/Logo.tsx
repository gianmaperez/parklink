interface LogoProps {
  /** dark: para fondos oscuros ("Park" en blanco). light: para fondos claros ("Park" en tinta). */
  tone?: 'dark' | 'light'
  tagline?: boolean
  className?: string
}

export function LogoMark({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 56" className={className} aria-hidden="true">
      <path
        d="M24 46 10.6 31.2A17 17 0 1 1 37.4 31.2Z"
        fill="none"
        stroke="#01CBDB"
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <path d="M19.5 31V12.5h6.5a6 6 0 0 1 0 12h-6.5" fill="none" stroke="#01CBDB" strokeWidth="5" strokeLinejoin="round" />
      <ellipse cx="24" cy="49.5" rx="15" ry="3" fill="none" stroke="#01CBDB" strokeWidth="2.2" />
    </svg>
  )
}

export function Logo({ tone = 'dark', tagline = false, className = '' }: LogoProps) {
  const park = tone === 'dark' ? 'text-white' : 'text-ink'
  return (
    <span className={`inline-flex items-center gap-2 ${className}`} aria-label="ParkLink, estaciona, paga, conecta" role="img">
      <LogoMark className="h-9 w-8 shrink-0" />
      <span className="flex flex-col leading-none">
        <span className="text-xl font-extrabold tracking-tight">
          <span className={park}>Park</span>
          <span className="text-brand">Link</span>
        </span>
        {tagline && (
          <span className={`mt-1 text-[9px] font-semibold tracking-[0.18em] ${tone === 'dark' ? 'text-white/80' : 'text-muted'}`}>
            ESTACIONA · PAGA · CONECTA
          </span>
        )}
      </span>
    </span>
  )
}
