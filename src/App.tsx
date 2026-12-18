import { useState, useEffect } from 'react'
import { Scene } from './Scene'
import { Globe } from './Globe'
import { Brand, Icon } from './Icon'
import { Wordmark } from './Wordmark'
import { Shell } from './Shell'
import { Page } from './Page'

export const WINDOWS = ['home', 'about', 'skills', 'experience', 'projects', 'contact'] as const
export type WindowId = (typeof WINDOWS)[number]
const icons = ['home', 'about', 'skills', 'experience', 'folder', 'mail'] as const

function readHash(): WindowId {
  return WINDOWS.find((id) => id === location.hash.slice(1).split('/')[0]) || 'home'
}
function Clock() {
  const [now, set] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => set(new Date()), 1000)
    return () => clearInterval(t)
  }, [])
  return (
    <time dateTime={now.toISOString()}>
      {now.toLocaleTimeString('en-GB', { timeZone: 'Asia/Taipei' })}
    </time>
  )
}
function Home({ globe }: { globe: boolean }) {
  return (
    <section className="hero" aria-label="Introduction">
      <div className="intro">
        <div className="prompt">
          <span>elliot@su</span>
          <b>:</b>
          <em>~</em>
          <i>❯</i> whoami
        </div>
        <Wordmark />
        <p className="role">
          Senior AI Engineer
          <span className="cursor" aria-hidden="true" />
        </p>
        <p className="summary">
          I build AI systems for document review and industrial inspection. After hours, I make apps for
          iPhone.
        </p>
        <div className="actions">
          <a href="#projects" className="primary">
            <Icon name="folder" /> View projects
          </a>
          <a href="#contact">
            <Icon name="mail" /> Get in touch
          </a>
        </div>
      </div>
      {globe && <Globe />}
    </section>
  )
}
export default function App() {
  const [globe, toggle] = useState(false)
  const [motion, setMotion] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [active, set] = useState(readHash)
  function go(next: WindowId) {
    if (location.hash !== '#' + next) location.hash = next
    else window.scrollTo(0, 0)
  }
  useEffect(() => {
    const change = () => {
      set(readHash())
      window.scrollTo(0, 0)
    }
    function keydown(e: KeyboardEvent) {
      if (
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        e.shiftKey ||
        e.defaultPrevented ||
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLSelectElement
      )
        return
      if (/^[0-5]$/.test(e.key)) go(WINDOWS[Number(e.key)])
    }
    window.addEventListener('hashchange', change)
    window.addEventListener('keydown', keydown)
    return () => {
      window.removeEventListener('hashchange', change)
      window.removeEventListener('keydown', keydown)
    }
  }, [])
  useEffect(() => {
    document.title =
      'Elliot Su — ' +
      (active === 'home'
        ? 'Senior AI Engineer & iOS Developer'
        : active[0].toUpperCase() + active.slice(1))
  }, [active])
  return (
    <>
      {active === 'home' && !globe && <Scene motion={motion} />}
      <header className="topbar">
        <span className="lights" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <a className="identity" href="#home" aria-label="Elliot Su home">
          <Icon name="terminal" /> <b>elliot@su</b>
          <span>~/portfolio{active === 'home' ? '' : '/' + active}</span>
        </a>
        <div className="tools">
          <a aria-label="GitHub" href="https://github.com/sodinfeliz" target="_blank" rel="noreferrer">
            <Brand name="GitHub" />
            <span>GitHub</span>
          </a>
          <a
            aria-label="LinkedIn"
            href="https://www.linkedin.com/in/elliot-su/"
            target="_blank"
            rel="noreferrer"
          >
            <Brand name="LinkedIn" />
            <span>LinkedIn</span>
          </a>
          <button
            className="hotkey"
            aria-label="Open terminal"
            onClick={() => document.querySelector<HTMLInputElement>('#cmd')?.focus()}
          >
            <Icon name="search" />
            <kbd>{/Mac/.test(navigator.platform) ? '⌘' : 'Ctrl'} K</kbd>
          </button>
        </div>
      </header>
      <main>
        <div className="wrap" key={active}>
          {active === 'home' ? <Home globe={globe} /> : <Page active={active} />}
        </div>
      </main>
      {active === 'home' && (
        <div className="scenes">
          {!globe && (
            <button
              aria-label={motion ? 'Pause motion' : 'Enable motion'}
              title={motion ? 'Pause motion' : 'Enable motion'}
              onClick={() => setMotion(!motion)}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                <path d={motion ? 'M4 2h2.6v12H4zM9.5 2H12v12H9.5z' : 'M4 2l10 6-10 6z'} />
              </svg>
            </button>
          )}
          <button onClick={() => toggle(!globe)}>
            <svg
              width="17"
              height="17"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              aria-hidden="true"
            >
              {globe ? (
                <path d="M2 18V9h4v9M9 18V4h5v14M11.5 4V1M16 11h2v7M1 18h18" />
              ) : (
                <>
                  <circle cx="10" cy="10" r="8" />
                  <ellipse cx="10" cy="10" rx="3.5" ry="8" />
                  <path d="M2 10h16" />
                </>
              )}
            </svg>
            {globe ? 'Taipei' : 'Globe'}
          </button>
        </div>
      )}
      <Shell active={active} go={go} />
      <footer>
        <nav aria-label="Terminal windows">
          {WINDOWS.map((id, i) => (
            <a
              key={id}
              href={'#' + id}
              aria-current={active === id ? 'page' : undefined}
              aria-keyshortcuts={String(i)}
            >
              <Icon name={icons[i]} />
              <span>{i}</span>
              {id}
            </a>
          ))}
        </nav>
        <div className="status">
          <span className="available">
            <i />
            Open to work
          </span>
          <span className="clock">
            TPE <Clock />
          </span>
        </div>
      </footer>
    </>
  )
}
