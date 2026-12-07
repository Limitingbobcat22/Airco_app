import type { ReactNode } from 'react'
import { useLocation } from 'react-router'
import { getSectionFromPath } from '@/lib/topics'

const OWN_HEADING = new Set(['vermogen', 'modellen'])

type SectionTitleProps = {
  section: string
  className?: string
  children: ReactNode
}

export default function SectionTitle({
  section,
  className,
  children,
}: SectionTitleProps) {
  const { pathname } = useLocation()
  const active = getSectionFromPath(pathname)
  const isPrimary =
    section === 'home'
      ? active == null || !OWN_HEADING.has(active)
      : active === section
  const Tag = isPrimary ? 'h1' : 'h2'

  return <Tag className={className}>{children}</Tag>
}
