import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { pages } from './routes'
import './index.css'
import './demo.css'
import './scene.css'

const base = import.meta.env.BASE_URL
const path = location.pathname.slice(base.length).replace(/index\.html$/, '')
const current = pages.find((page) => page.path === path) ?? pages[0]

// Previous versions shared #about, #skills and #projects/<id> bookmarks.
const legacy = pages.find((page) => page.id === location.hash.slice(1).split('/')[0])
if (current.id === 'home' && legacy && legacy.id !== 'home') {
  const project = location.hash.startsWith('#projects/') ? location.hash : ''
  location.replace(base + legacy.path + location.search + project)
} else {
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <App active={current.id} />
    </React.StrictMode>,
  )
}
