import type { ReactNode } from 'react'
import manifestData from '../data/media-manifest.json'
import { paths, type IconName } from './paths'

type ManifestEntry = { logo?: string | null; preview?: string | null }
const mediaMap = manifestData as unknown as Record<string, ManifestEntry>

export function getMedia(slug: string): { logo: string | null; preview: string | null } {
  const m = mediaMap[slug]
  return { logo: m?.logo ?? null, preview: m?.preview ?? null }
}

export function Icon({ name, size = 16, className = '' }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
      style={{ flexShrink: 0 }}
    >
      <path d={paths[name]} />
    </svg>
  )
}

export function LogoMark({ slug, name, className = 'pk-item-logo' }: { slug: string; name: string; className?: string }) {
  const { logo } = getMedia(slug)
  if (logo) {
    return <img src={logo} alt="" width={36} height={36} loading="lazy" className={className} />
  }
  const letters = name
    .replace(/[^A-Za-z0-9 ]/g, '')
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0] || '')
    .join('')
    .toUpperCase()
    .slice(0, 2) || 'PK'
  return (
    <span className="pk-item-monogram" aria-hidden="true">
      {letters}
    </span>
  )
}

export function SelectWrap({
  id,
  label,
  value,
  onChange,
  children,
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  children: ReactNode
}) {
  return (
    <span className="pk-select-wrap">
      <label htmlFor={id} className="pk-sr-only">
        {label}
      </label>
      <select id={id} className="pk-select" value={value} onChange={(e) => onChange(e.target.value)}>
        {children}
      </select>
      <Icon name="arrow-down-s-line" size={16} className="pk-select-arrow" />
    </span>
  )
}
