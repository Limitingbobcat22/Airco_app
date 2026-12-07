import { useEffect } from 'react'
import { applyPageMeta } from '@/lib/page-meta'

export function usePageMeta(pathname: string) {
  useEffect(() => {
    applyPageMeta(pathname)
  }, [pathname])
}
