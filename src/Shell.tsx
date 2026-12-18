import { useEffect, useRef, useState, useCallback } from 'react'
import { WINDOWS, WindowId } from './App'
import { Prompt } from './components/Session'
import { Icon } from './Icon'
type Line = {
  kind: 'cmd' | 'out' | 'ok' | 'err' | 'hint' | 'art'
  text: string
}

const TRAIN = String.raw`
      ====        ________
  _D _|  |_______/        \__I_I_____===__|__________
   |(_)---  |   H\________/ |   |        =|___ ___|
   /     |  |   H  |  |     |   |         ||_| |_||
  |      |  |   H  |__--------------------| [___] |
  | ________|___H__/__|_____/[][]~\_______|       |
  |/ |   |-----------I_____I [][] []  D   |=======|__
`.replace(/^\n/, '')

function cowsay(text: string): string {
  const msg = text || 'moo'
  const border = '-'.repeat(msg.length + 2)
  return [
    ` ${'_'.repeat(msg.length + 2)}`,
    `< ${msg} >`,
    ` ${border}`,
    '        \\   ^__^',
    '         \\  (oo)\\_______',
    '            (__)\\       )\\/\\',
    '                ||----w |',
    '                ||     ||',
  ].join('\n')
}

const HELP: Line[] = [
  { kind: 'out', text: 'available commands:' },
  { kind: 'out', text: '  whoami        name and role' },
  { kind: 'out', text: '  about         bio and GitHub activity' },
  { kind: 'out', text: '  skills        jump to skills' },
  { kind: 'out', text: '  experience    jump to work experience' },
  { kind: 'out', text: '  projects      jump to projects' },
  { kind: 'out', text: '  contact       how to reach me' },
  { kind: 'out', text: '  ls            list sections' },
  { kind: 'out', text: '  cd <section>  open a section' },
  { kind: 'out', text: '  history       command history' },
  { kind: 'out', text: '  clear         clear the terminal' },
  { kind: 'hint', text: '# hints: ↑/↓ history · tab completion · try cowsay, matrix, sl' },
]

const COMMANDS = [
  'about',
  'cat',
  'cd',
  'clear',
  'contact',
  'cowsay',
  'date',
  'echo',
  'exit',
  'experience',
  'git log --oneline',
  'help',
  'history',
  'home',
  'ls',
  'matrix',
  'neofetch',
  'projects',
  'pwd',
  'skills',
  'sl',
  'sudo',
  'uname',
  'vim',
  'whoami',
]

// persists across window switches so ↑ still works after coming back to home
const cmdHistory: string[] = []
function windowSwitchLine(id: WindowId): Line {
  return { kind: 'ok', text: `opening ${WINDOWS.indexOf(id)}:${id} ...` }
}

function runCommand(raw: string, active: WindowId): { lines: Line[]; action?: string } {
  const input = raw.trim()
  const [cmd, ...args] = input.split(/\s+/)

  switch (cmd) {
    case '':
      return { lines: [] }
    case 'help':
      return { lines: HELP }
    case 'whoami':
      return { lines: [{ kind: 'out', text: 'Elliot Su — Senior AI Engineer in Taipei, Taiwan' }] }
    case 'home':
      return { lines: [], action: 'home' }
    case 'about':
    case 'neofetch':
      return { lines: [windowSwitchLine('about')], action: 'about' }
    case 'skills':
      return { lines: [windowSwitchLine('skills')], action: 'skills' }
    case 'experience':
      return { lines: [windowSwitchLine('experience')], action: 'experience' }
    case 'projects':
      return { lines: [windowSwitchLine('projects')], action: 'projects' }
    case 'contact':
      return {
        lines: [
          { kind: 'out', text: 'email    → elliotsu.dev@gmail.com' },
          { kind: 'out', text: 'github   → github.com/sodinfeliz' },
          { kind: 'out', text: 'linkedin → linkedin.com/in/elliot-su' },
          windowSwitchLine('contact'),
        ],
        action: 'contact',
      }
    case 'git':
      return args[0] === 'log'
        ? { lines: [], action: 'experience' }
        : { lines: [{ kind: 'hint', text: 'Try git log --oneline' }] }
    case 'cd':
    case 'ls': {
      if (cmd === 'ls' && !args.length)
        return { lines: [{ kind: 'out', text: WINDOWS.join('/  ') + '/  README.md' }] }
      const dir = (args[0] || '').replace(/^~\/?/, '').replace(/\/$/, '')
      const target = dir === '..' || dir === '' ? 'home' : WINDOWS.find((id) => id === dir)
      return target
        ? { lines: [], action: target }
        : { lines: [{ kind: 'err', text: cmd + ': no such directory: ' + dir }] }
    }
    case 'cat': {
      const file = args[0]
      if (file === 'about.md' || file === 'skills.yml' || file === 'contact.txt')
        return { lines: [], action: file.split('.')[0] }
      if (args[0] === 'README.md') {
        return {
          lines: [{ kind: 'out', text: '# Elliot Su — computer vision, document AI and iPhone apps.' }],
        }
      }
      return { lines: [{ kind: 'err', text: `cat: ${args[0] ?? ''}: No such file or directory` }] }
    }
    case 'history':
      return {
        lines: cmdHistory.length
          ? cmdHistory.map(
              (h, i) => ({ kind: 'out', text: `  ${String(i + 1).padStart(3)}  ${h}` }) as Line,
            )
          : [{ kind: 'out', text: 'history: empty (this is your first session)' }],
      }
    case 'clear':
      return { lines: [], action: 'clear' }
    case 'sudo':
      return { lines: [{ kind: 'err', text: 'permission denied: nice try ;)' }] }
    case 'pwd':
      return {
        lines: [
          { kind: 'out', text: '/home/elliot/portfolio' + (active === 'home' ? '' : '/' + active) },
        ],
      }
    case 'date':
      return { lines: [{ kind: 'out', text: new Date().toString() }] }
    case 'uname':
      return { lines: [{ kind: 'out', text: 'PortfolioOS elliot-su 6.0.0-terminal aarch64' }] }
    case 'echo':
      return { lines: [{ kind: 'out', text: args.join(' ').replace(/^"|"$/g, '') }] }
    case 'vim':
      return {
        lines: [
          { kind: 'out', text: 'opening vim ...' },
          { kind: 'err', text: 'just kidding. nobody escapes vim, so we never enter.' },
        ],
      }
    case 'cowsay':
      return { lines: [{ kind: 'art', text: cowsay(args.join(' ')) }] }
    case 'sl':
      return {
        lines: [
          { kind: 'art', text: TRAIN },
          { kind: 'hint', text: '# you meant `ls`, right?' },
        ],
      }
    case 'matrix':
      return { lines: [{ kind: 'ok', text: 'wake up, neo ...' }], action: 'matrix' }
    case 'exit':
      return { lines: [{ kind: 'err', text: "there's no escape. try `help` instead." }] }
    default:
      return { lines: [{ kind: 'err', text: `zsh: command not found: ${cmd} — try \`help\`` }] }
  }
}

function LineView({ line }: { line: Line }) {
  if (line.kind === 'art') {
    return (
      <pre
        className="term-line"
        style={{
          color: 'var(--text-dim)',
          fontSize: 'clamp(8px, 2vw, 13px)',
          lineHeight: 1.3,
          margin: '6px 0',
          overflowX: 'auto',
        }}
      >
        {line.text}
      </pre>
    )
  }
  if (line.kind === 'cmd') {
    return (
      <div className="term-line">
        <Prompt />
        <span>{line.text}</span>
      </div>
    )
  }
  const color =
    line.kind === 'ok'
      ? 'var(--green)'
      : line.kind === 'err'
        ? 'var(--red)'
        : line.kind === 'hint'
          ? 'var(--text-faint)'
          : 'var(--text)'
  return (
    <div className="term-line" style={{ color }}>
      {line.text}
    </div>
  )
}

function MatrixRain({ onDone }: { onDone: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    canvas.width = window.innerWidth
    canvas.height = window.innerHeight
    const glyphs = 'アイウエオカキクケコサシスセソタチツテトナニヌネノ0123456789$#@ELLIOTSU'
    const fontSize = 16
    const columns = Math.floor(canvas.width / fontSize)
    const drops = Array.from({ length: columns }, () => Math.random() * -40)

    let raf = 0
    const draw = () => {
      ctx.fillStyle = 'rgba(10, 14, 20, 0.08)'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.fillStyle = '#4ade80'
      ctx.font = `${fontSize}px monospace`
      for (let i = 0; i < drops.length; i++) {
        const char = glyphs[Math.floor(Math.random() * glyphs.length)]
        ctx.fillText(char, i * fontSize, drops[i] * fontSize)
        if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) drops[i] = 0
        drops[i]++
      }
      raf = requestAnimationFrame(draw)
    }
    draw()

    const timer = setTimeout(onDone, 5000)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(timer)
    }
  }, [onDone])

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 200,
        pointerEvents: 'none',
        animation: 'matrixFade 5s ease both',
      }}
    />
  )
}

export function Shell({ go, active }: { go: (page: WindowId) => void; active: WindowId }) {
  const [input, setInput] = useState('')
  const [lines, setLines] = useState<Line[]>([])
  const [open, setOpen] = useState(false)
  const [rain, setRain] = useState(false)
  const inputEl = useRef<HTMLInputElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const historyIndex = useRef(-1)
  const draft = useRef('')
  const endRain = useCallback(() => setRain(false), [])
  const options = COMMANDS.filter((c) => c.startsWith(input.toLowerCase()))
  const choices = input
    ? options.slice(0, 7)
    : ['help', 'projects', 'experience', 'contact', 'cowsay', 'matrix']
  useEffect(() => {
    setOpen(false)
    setInput('')
    inputEl.current?.blur()
  }, [active])
  useEffect(() => {
    const outside = (e: PointerEvent) => {
      if (!(e.target as Element).closest('.shell')) setOpen(false)
    }
    function handle(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setRain(false)
        setOpen(false)
        inputEl.current?.blur()
        return
      }
      if (
        ((e.metaKey || e.ctrlKey) && e.key === 'k') ||
        (e.key === '/' && e.target !== inputEl.current)
      ) {
        e.preventDefault()
        inputEl.current?.focus()
        setOpen(true)
      }
    }
    window.addEventListener('keydown', handle)
    document.addEventListener('pointerdown', outside)
    return () => {
      window.removeEventListener('keydown', handle)
      document.removeEventListener('pointerdown', outside)
    }
  }, [])
  useEffect(() => {
    if (panel.current) panel.current.scrollTop = panel.current.scrollHeight
  }, [open, lines])
  const log = (items: Line[]) => setLines((prev) => [...prev, ...items].slice(-200))
  function execute(raw: string) {
    const val = raw.trim()
    inputEl.current?.focus()
    setInput('')
    setOpen(true)
    historyIndex.current = -1
    if (!val) return
    cmdHistory.push(val)
    const { lines: out, action } = runCommand(val, active)
    log([{ kind: 'cmd', text: val }, ...out])
    if (action === 'clear') {
      setLines([])
      setOpen(false)
      inputEl.current?.blur()
    } else if (action === 'matrix') {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches)
        log([{ kind: 'hint', text: 'Motion is off in system settings.' }])
      else {
        setRain(true)
        setOpen(false)
      }
    } else if (action) {
      go(action as WindowId)
      setOpen(false)
      inputEl.current?.blur()
    }
  }
  function keydown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.nativeEvent.isComposing) return
    if (e.key === 'Enter') {
      e.preventDefault()
      execute(input)
    }
    if (e.key === 'Tab' && !e.shiftKey && input && options.length) {
      e.preventDefault()
      setOpen(true)
      if (options.length === 1 || options.includes(input)) setInput(options[0] + ' ')
      else setInput(options[0])
    }
    if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && cmdHistory.length) {
      e.preventDefault()
      if (historyIndex.current === -1) draft.current = input
      historyIndex.current = Math.max(
        -1,
        Math.min(cmdHistory.length - 1, historyIndex.current + (e.key === 'ArrowUp' ? 1 : -1)),
      )
      setInput(
        historyIndex.current < 0
          ? draft.current
          : cmdHistory[cmdHistory.length - 1 - historyIndex.current],
      )
      setOpen(true)
    }
  }
  return (
    <>
      {rain && <MatrixRain onDone={endRain} />}
      <div
        className="shell"
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false)
        }}
      >
        {open && (
          <section className="output" aria-label="Terminal">
            <div className="output-head">
              <span>zsh</span>
              <button
                onClick={() => {
                  setOpen(false)
                  inputEl.current?.blur()
                }}
                aria-label="Close terminal"
              >
                <Icon name="close" />
              </button>
            </div>
            <div className="log" role="log" ref={panel}>
              {lines.length === 0 ? (
                <span>Type a command or choose one below.</span>
              ) : (
                lines.map((line, i) => <LineView key={i} line={line} />)
              )}
            </div>
            {choices.length > 0 && (
              <div className="suggestions">
                {choices.map((c) => (
                  <button key={c} onMouseDown={(e) => e.preventDefault()} onClick={() => execute(c)}>
                    {c}
                  </button>
                ))}
              </div>
            )}
          </section>
        )}
        <div
          className="command"
          onClick={() => {
            inputEl.current?.focus()
            setOpen(true)
          }}
        >
          <span className="path">
            <span>elliot@su</span>
            <b>:</b>
            <em>~{active === 'home' ? '' : '/' + active}</em>
          </span>
          <i aria-hidden="true">❯</i>
          <input
            ref={inputEl}
            id="cmd"
            autoComplete="off"
            spellCheck={false}
            autoCapitalize="off"
            enterKeyHint="go"
            onFocus={() => setOpen(true)}
            aria-label="Terminal command"
            aria-expanded={open}
            placeholder="Type 'help' for commands"
            value={input}
            onChange={(e) => {
              setInput(e.target.value)
              historyIndex.current = -1
              setOpen(true)
            }}
            onKeyDown={keydown}
          />
          <button
            aria-label="Run command"
            onClick={(e) => {
              e.stopPropagation()
              execute(input || 'help')
            }}
          >
            {input ? (
              <Icon name="send" />
            ) : (
              <>
                <kbd>tab</kbd>
                <span>complete</span>
              </>
            )}
          </button>
        </div>
      </div>
    </>
  )
}
