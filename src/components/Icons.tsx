import type { SVGProps } from 'react'

type P = SVGProps<SVGSVGElement>

function Base(props: P & { children: React.ReactNode }) {
  const { children, className = 'h-5 w-5', ...rest } = props
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      {...rest}
    >
      {children}
    </svg>
  )
}

export const IconWalk = (p: P) => (
  <Base {...p}>
    <circle cx="13" cy="4" r="2" />
    <path d="m9 21 2-6 3 3v3M7 12l2-4 4 1 3 3 2 1M11 15l-1-5" />
  </Base>
)
export const IconCar = (p: P) => (
  <Base {...p}>
    <path d="M5 17h14v-5l-2-5H7l-2 5v5Z" />
    <path d="M5 12h14M7.5 17v2M16.5 17v2" />
    <circle cx="8" cy="14.5" r=".5" fill="currentColor" />
    <circle cx="16" cy="14.5" r=".5" fill="currentColor" />
  </Base>
)
export const IconKey = (p: P) => (
  <Base {...p}>
    <circle cx="8" cy="15" r="4" />
    <path d="m10.8 12.2 8.2-8.2M17 6l2 2M15 8l1.5 1.5" />
  </Base>
)
export const IconUser = (p: P) => (
  <Base {...p}>
    <circle cx="12" cy="8" r="3.6" />
    <path d="M5 20c0-3.6 3.1-5.6 7-5.6s7 2 7 5.6" />
  </Base>
)
export const IconShield = (p: P) => (
  <Base {...p}>
    <path d="M12 3 5 6v5c0 4.5 3 8.5 7 10 4-1.5 7-5.5 7-10V6l-7-3Z" />
    <path d="m9 12 2 2 4-4" />
  </Base>
)
export const IconCard = (p: P) => (
  <Base {...p}>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="M3 10h18M7 15h4" />
  </Base>
)
export const IconCash = (p: P) => (
  <Base {...p}>
    <rect x="2" y="6" width="20" height="12" rx="2" />
    <circle cx="12" cy="12" r="2.5" />
    <path d="M6 9v.01M18 15v.01" />
  </Base>
)
export const IconClock = (p: P) => (
  <Base {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </Base>
)
export const IconPin = (p: P) => (
  <Base {...p}>
    <path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12Z" />
    <circle cx="12" cy="9" r="2.5" />
  </Base>
)
export const IconBack = (p: P) => (
  <Base {...p}>
    <path d="m15 18-6-6 6-6" />
  </Base>
)
export const IconChevron = (p: P) => (
  <Base {...p}>
    <path d="m9 18 6-6-6-6" />
  </Base>
)
export const IconCheck = (p: P) => (
  <Base {...p}>
    <path d="m5 12 5 5 9-10" />
  </Base>
)
export const IconHome = (p: P) => (
  <Base {...p}>
    <path d="m3 11 9-7 9 7M5 10v10h14V10" />
  </Base>
)
export const IconStar = (p: P) => (
  <Base {...p}>
    <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3Z" />
  </Base>
)
export const IconCamera = (p: P) => (
  <Base {...p}>
    <path d="M3 8h3l2-3h8l2 3h3v11H3V8Z" />
    <circle cx="12" cy="13" r="3.5" />
  </Base>
)
export const IconQr = (p: P) => (
  <Base {...p}>
    <rect x="3" y="3" width="7" height="7" rx="1" />
    <rect x="14" y="3" width="7" height="7" rx="1" />
    <rect x="3" y="14" width="7" height="7" rx="1" />
    <path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3" />
  </Base>
)
export const IconLock = (p: P) => (
  <Base {...p}>
    <rect x="5" y="11" width="14" height="10" rx="2" />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </Base>
)
export const IconBank = (p: P) => (
  <Base {...p}>
    <path d="M3 10 12 4l9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18" />
  </Base>
)
export const IconMap = (p: P) => (
  <Base {...p}>
    <path d="m9 4-5 2v14l5-2 6 2 5-2V4l-5 2-6-2Z" />
    <path d="M9 4v14M15 6v14" />
  </Base>
)
export const IconLocate = (p: P) => (
  <Base {...p}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
  </Base>
)
export const IconNavigate = (p: P) => (
  <Base {...p}>
    <path d="m3 11 18-8-8 18-2-8-8-2Z" />
  </Base>
)
export const IconSearch = (p: P) => (
  <Base {...p}>
    <circle cx="11" cy="11" r="6" />
    <path d="m20 20-4.5-4.5" />
  </Base>
)
export const IconX = (p: P) => (
  <Base {...p}>
    <path d="M6 6l12 12M18 6 6 18" />
  </Base>
)
export const IconPause = (p: P) => (
  <Base {...p}>
    <path d="M9 5v14M15 5v14" />
  </Base>
)
export const IconPlay = (p: P) => (
  <Base {...p}>
    <path d="M7 5v14l11-7L7 5Z" />
  </Base>
)
export const IconTurnLeft = (p: P) => (
  <Base {...p}>
    <path d="M15 20v-7a3 3 0 0 0-3-3H5" />
    <path d="m9 6-4 4 4 4" />
  </Base>
)
export const IconTurnRight = (p: P) => (
  <Base {...p}>
    <path d="M9 20v-7a3 3 0 0 1 3-3h7" />
    <path d="m15 6 4 4-4 4" />
  </Base>
)
export const IconArrowUp = (p: P) => (
  <Base {...p}>
    <path d="M12 20V4M6 10l6-6 6 6" />
  </Base>
)
export const IconSlightLeft = (p: P) => (
  <Base {...p}>
    <path d="M14 20v-6L7 7" />
    <path d="M7 12V7h5" />
  </Base>
)
export const IconSlightRight = (p: P) => (
  <Base {...p}>
    <path d="M10 20v-6l7-7" />
    <path d="M17 12V7h-5" />
  </Base>
)
export const IconUturn = (p: P) => (
  <Base {...p}>
    <path d="M8 20V9a4 4 0 0 1 8 0v4" />
    <path d="m12 10 4 4 4-4" />
  </Base>
)
export const IconFlag = (p: P) => (
  <Base {...p}>
    <path d="M5 21V4M5 4h11l-2 4 2 4H5" />
  </Base>
)
