import { useState, useEffect, useRef } from 'react'
import { Globe } from './Globe'
import { Scene, prepareScene } from './Scene'
import { Icon } from './Icon'
import { Monogram, Wordmark } from './Wordmark'
import { About, Skills, Experience, Contact, Socials } from './Page'
import { Projects } from './Projects'

import { pages, type PageId } from './routes'

const base = import.meta.env.BASE_URL
const views = {
  home: Home,
  projects: Projects,
  about: About,
  skills: Skills,
  experience: Experience,
  contact: Contact,
}
function Navigation({ active }: { active: PageId }) {
  const [open, setOpen] = useState(false)
  const [raised, setRaised] = useState(false)
  const menu = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    function update() {
      setRaised(scrollY > 40)
    }
    const close = () => setOpen(false)
    function escape(e: KeyboardEvent) {
      if (e.key === 'Escape' && open) {
        close()
        menu.current?.focus()
      }
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('pageshow', close)
    window.addEventListener('keydown', escape)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('pageshow', close)
      window.removeEventListener('keydown', escape)
    }
  }, [open])
  return (
    <header
      className={'mast' + (raised ? ' raised' : '') + (open ? ' expanded' : '')}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false)
      }}
    >
      <div className="nav-inner">
        <a
          className="signature"
          href={base}
          aria-label="Elliot Su home"
          onPointerEnter={prepareScene}
          onFocus={prepareScene}
          onClick={() => setOpen(false)}
        >
          <Monogram />
        </a>
        <button
          ref={menu}
          className="menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="links"
          onClick={() => setOpen(!open)}
        >
          <Icon name={open ? 'close' : 'menu'} />
        </button>
        <nav id="links" aria-label="Main">
          {pages
            .filter((p) => p.id !== 'contact')
            .map(({ id, label, path }) => (
              <a
                key={id}
                href={base + path}
                onPointerEnter={id === 'home' ? prepareScene : undefined}
                onFocus={id === 'home' ? prepareScene : undefined}
                onClick={() => setOpen(false)}
                aria-current={active === id ? 'page' : undefined}
              >
                <span>{label}</span>
              </a>
            ))}
        </nav>
        <a
          className="talk"
          href={base + 'contact/'}
          aria-current={active === 'contact' ? 'page' : undefined}
          onClick={() => setOpen(false)}
        >
          Get in touch <Icon name="arrow" />
        </a>
      </div>
    </header>
  )
}
function Clock() {
  const [now, set] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => set(new Date()), 15000)
    return () => clearInterval(id)
  }, [])
  return (
    <time dateTime={now.toISOString()}>
      {now.toLocaleTimeString('en-US', { timeZone: 'Asia/Taipei', hour: 'numeric', minute: '2-digit' })}
    </time>
  )
}
function Home() {
  const [globe, setGlobe] = useState(false)
  // Both scenes stay in place once the globe is needed, so switching only fades between them.
  const [near, setNear] = useState(false)
  const [motion, setMotion] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches)
  const approach = () => setNear(true)
  return (
    <section id="home" aria-label="Introduction" className={globe ? 'cosmos' : 'taipei'}>
      <Scene motion={motion} covered={globe} />
      {near && <div className="space" />}
      <div className="frame hero">
        <div className="intro">
          <p className="eyebrow">
            <span>
              Senior AI Engineer &amp; <i>iOS</i> Developer
            </span>
          </p>
          <Wordmark />
          <p className="summary">
            I build AI that helps people see what they might miss. I also create iPhone apps inspired by
            my curiosity about the world.
          </p>
          <a className="primary" href={base + 'work/'}>
            Explore my work <Icon name="arrow" />
          </a>
        </div>
        {near && <Globe />}
      </div>
      <div className="below">
        <div className="social-bar">
          <Socials />
          <span className="locale">
            Taipei, Taiwan <Clock />
          </span>
        </div>
        <div className="controls">
          {!globe && (
            <button
              className="circle"
              aria-label={motion ? 'Pause motion' : 'Enable motion'}
              title={motion ? 'Pause motion' : 'Enable motion'}
              onClick={() => setMotion(!motion)}
            >
              <Icon name={motion ? 'pause' : 'play'} />
            </button>
          )}
          <button
            className="switch"
            aria-label={globe ? 'Show Taipei' : 'Show globe'}
            onPointerEnter={approach}
            onFocus={approach}
            onClick={() => {
              approach()
              setGlobe(!globe)
            }}
          >
            <Icon name={globe ? 'city' : 'globe'} />
            {globe ? 'Taipei' : 'Globe'}
          </button>
        </div>
      </div>
    </section>
  )
}
export default function App({ active }: { active: PageId }) {
  const View = views[active]
  return (
    <>
      <Navigation active={active} />
      <main tabIndex={-1}>
        <View />
      </main>
    </>
  )
}
