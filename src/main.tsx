import React from 'react'
import { flushSync } from 'react-dom'
import ReactDOM from 'react-dom/client'
import App from './App'
import { pages, pageTitle, type Page } from './routes'
import { preloadPages } from './preload'
import './index.css'
import './about.css'
import './contact.css'
import './demo.css'
import './evidence.css'
import './experience.css'
import './expertise.css'
import './classification.css'
import './drafting.css'
import './ember.css'
import './inspection.css'
import './labelae.css'
import './palms.css'
import './precheck.css'
import './quality.css'
import './strata.css'
import './tao.css'
import './pattern.css'
import './tobiwa.css'
import './tracking.css'
import './unfurl.css'
import './scene.css'

const base = import.meta.env.BASE_URL
function pageAt(pathname: string) {
  const path = pathname.replace(/index\.html$/, '')
  return pages.find((page) => base + page.path === path)
}

function updateMetadata(page: Page) {
  document.title = pageTitle(page)
  const url = 'https://elliotsu.com/' + page.path
  document.querySelector<HTMLLinkElement>('link[rel="canonical"]')!.href = url
  document.querySelector<HTMLMetaElement>('meta[property="og:url"]')!.content = url
  document.querySelector<HTMLMetaElement>('meta[property="og:title"]')!.content = document.title
  document.querySelector<HTMLMetaElement>('meta[property="og:description"]')!.content =
    page.id === 'home' ? page.ogDescription : page.description
  document.querySelector<HTMLMetaElement>('meta[name="description"]')!.content = page.description
}

function start(initial: Page) {
  const container = document.getElementById('root')!
  const root = ReactDOM.createRoot(container)
  let current: Page | undefined

  // Keep the header mounted and commit the destination before history restores scroll.
  function show(page: Page) {
    // The full entrance plays on arrival. Pages opened from within the site appear sooner.
    if (current) container.classList.add('navigated')
    current = page
    updateMetadata(page)
    flushSync(() =>
      root.render(
        <React.StrictMode>
          <App active={page.id} />
        </React.StrictMode>,
      ),
    )
  }

  show(initial)
  container.addEventListener('click', (event) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return
    const link = event.target instanceof Element && event.target.closest('a[href]')
    if (
      !(link instanceof HTMLAnchorElement) ||
      link.target ||
      link.hasAttribute('download') ||
      link.origin !== location.origin
    )
      return
    const page = pageAt(link.pathname)
    if (!page || (page === current && link.hash)) return

    event.preventDefault()
    if (link.href !== location.href) history.pushState(null, '', link.href)
    if (page !== current) show(page)
    window.scrollTo(0, 0)
    container.querySelector('main')?.focus({ preventScroll: true })
  })
  window.addEventListener('popstate', () => {
    const page = pageAt(location.pathname)
    if (page && page !== current) show(page)
  })
}

// Previous versions shared #about, #skills and #projects/<id> bookmarks.
const current = pageAt(location.pathname) ?? pages[0]
const legacy = pages.find((page) => page.id === location.hash.slice(1).split('/')[0])
if (current.id === 'home' && legacy && legacy.id !== 'home') {
  const project = location.hash.startsWith('#projects/') ? location.hash : ''
  location.replace(base + legacy.path + location.search + project)
} else {
  start(current)
  preloadPages()
}
