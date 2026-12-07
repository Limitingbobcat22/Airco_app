const ORIGIN = 'https://aircoenwarmte.nl'

type PageMeta = {
  title: string
  description: string
  canonicalPath: string
}

const DEFAULT_META: PageMeta = {
  title: 'Airco en Warmte',
  description:
    'Duurzame airconditioning op maat. Bereken het vermogen voor uw ruimte of bekijk de Haier- en Mitsubishi-modellen.',
  canonicalPath: '/airco/home',
}

const PAGE_META: Record<string, PageMeta> = {
  '/': DEFAULT_META,
  '/airco/home': DEFAULT_META,
  '/airco/vermogen': {
    title: 'Bereken het vermogen | Airco en Warmte',
    description:
      'Bereken het benodigde aircovermogen op basis van de oppervlakte, de hoogte en het deel van de woning dat de airco verwarmt.',
    canonicalPath: '/airco/vermogen',
  },
  '/airco/modellen': {
    title: 'Kies een airco | Airco en Warmte',
    description:
      'Bekijk de Haier- en Mitsubishi-aircos en kies een model dat past bij het berekende vermogen van uw ruimte.',
    canonicalPath: '/airco/modellen',
  },
  '/airco/verbruik': {
    title: 'Bereken uw mogelijke besparing | Airco en Warmte',
    description:
      'Vul uw jaarlijks gasverbruik en energietarieven in. U ziet direct wat u per jaar bespaart met de gekozen airco.',
    canonicalPath: '/airco/verbruik',
  },
  '/airco/overzicht': {
    title: 'Overzicht en offerte | Airco en Warmte',
    description:
      'Bekijk het geschatte netto voordeel van de gekozen airco en vraag een offerte aan.',
    canonicalPath: '/airco/overzicht',
  },
  '/onderhoud': {
    title: 'Onderhoud | Airco en Warmte',
    description:
      'Met periodiek onderhoud blijft uw airco of ketel zuinig en betrouwbaar. Vraag onderhoud aan.',
    canonicalPath: '/onderhoud',
  },
  '/handleidingen': {
    title: 'Handleidingen | Airco en Warmte',
    description:
      'Bekijk de PDF-handleidingen bij onze producten.',
    canonicalPath: '/handleidingen',
  },
}

function normalizePath(pathname: string) {
  if (pathname.length > 1 && pathname.endsWith('/')) {
    return pathname.slice(0, -1)
  }
  return pathname
}

function upsertMeta(name: string, content: string) {
  let tag = document.querySelector<HTMLMetaElement>(`meta[name="${name}"]`)
  if (!tag) {
    tag = document.createElement('meta')
    tag.name = name
    document.head.appendChild(tag)
  }
  tag.content = content
}

function upsertCanonical(href: string) {
  let tag = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (!tag) {
    tag = document.createElement('link')
    tag.rel = 'canonical'
    document.head.appendChild(tag)
  }
  tag.href = href
}

export function applyPageMeta(pathname: string) {
  const path = normalizePath(pathname)
  const noindex = path.startsWith('/admin') || path.startsWith('/ketel')
  const meta = PAGE_META[path]
  const visible = meta && !noindex ? meta : DEFAULT_META

  document.title = visible.title
  upsertMeta('description', visible.description)
  upsertMeta('robots', noindex ? 'noindex, nofollow' : 'index, follow')

  if (meta && !noindex) {
    upsertCanonical(`${ORIGIN}${meta.canonicalPath}`)
  }
}
