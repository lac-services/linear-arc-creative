'use client'

import { useEffect, useRef, useState } from 'react'
import { CloudUploadIcon, FingerprintIcon, KeyRoundIcon, LockIcon, RotateCcwIcon, ShieldCheckIcon, Sparkle, SmartphoneIcon, XIcon } from 'lucide-react'
import { MiniSeal, useLive, useReduce, useSeen } from './fx'
import { siInstagram, siTiktok, siYoutube, siClaude, siGooglegemini } from 'simple-icons'

/* ---------------------------------------------------------------------------------------------------------------
 * Small working pictures for each audience and for the security section
 * ------------------------------------------------------------------------------------------------------------- */

const Glyph = ({ d, className }: { d: string; className?: string }) => (
  <svg viewBox='0 0 24 24' fill='currentColor' className={className} aria-hidden>
    <path d={d} />
  </svg>
)

/* ---- 1: quantum-safe grid: the cursor sends a wave that turns padlocks into ML-KEM shields ---- */
const COLS = 5
const ROWS = 3
const CELL = 64

export function QuantumGrid() {
  const ref = useRef<HTMLDivElement>(null)
  const seen = useSeen(ref, 0.5)
  const reduce = useReduce()
  const [flipped, setFlipped] = useState<Record<number, number>>({})
  const touched = useRef(false)
  const count = Object.keys(flipped).length
  const all = count === COLS * ROWS

  // Each cell remembers how far it was from the wave's origin, so the flip ripples outward
  const flipFrom = (ox: number, oy: number, radius: number) => {
    setFlipped(prev => {
      const next = { ...prev }

      for (let i = 0; i < COLS * ROWS; i++) {
        if (next[i] !== undefined) continue

        const cx = (i % COLS) * CELL + CELL / 2
        const cy = Math.floor(i / COLS) * CELL + CELL / 2
        const d = Math.hypot(cx - ox, cy - oy)

        if (d <= radius) next[i] = d
      }

      return next
    })
  }

  // Left alone, the centre switches first and the wave runs out to the corners
  useEffect(() => {
    if (!seen) return

    const t = window.setTimeout(() => !touched.current && flipFrom((COLS * CELL) / 2, (ROWS * CELL) / 2, 9999), reduce ? 0 : 1800)

    return () => window.clearTimeout(t)
  }, [seen, reduce])

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    touched.current = true

    const box = e.currentTarget.getBoundingClientRect()

    flipFrom(e.clientX - box.left, e.clientY - box.top, 70)
  }

  return (
    <div className='la-bc-vis' ref={ref}>
      <div className='la-qgrid' onPointerMove={handleMove} aria-hidden>
        {Array.from({ length: COLS * ROWS }).map((_, i) => {
          const d = flipped[i]
          const centre = i === COLS + 2

          return (
            <div key={i} className={`la-qcell ${d !== undefined ? 'on' : ''}`} style={{ '--d': `${Math.round((d ?? 0) * 3)}ms` } as React.CSSProperties}>
              <span className='la-qface front'>
                <LockIcon className='la-qlock' strokeWidth={1.6} />
              </span>
              <span className={`la-qface back ${centre ? 'centre' : ''}`}>
                <ShieldCheckIcon className='la-qicon' strokeWidth={2} />
                {centre && <small>ML-KEM</small>}
              </span>
            </div>
          )
        })}
      </div>
      <div className='la-qstatus' aria-live='polite'>
        {all ? (
          <>
            <b>All 15 quantum-safe</b>
            <button type='button' onClick={() => { touched.current = true; setFlipped({}) }} aria-label='Reset the grid'>
              <RotateCcwIcon className='la-qreset' strokeWidth={2} />
            </button>
          </>
        ) : (
          <span>{count === 0 ? 'Move across the grid to switch it' : `${count} of 15 switched`}</span>
        )}
      </div>
    </div>
  )
}

/* ---- 2: AI that knows your business ---- */
const MODELS = [
  { name: 'Claude', d: siClaude.path, c: '#C15F3C' },
  { name: 'Gemini', d: siGooglegemini.path, c: '#3B6FE0' },
  { name: 'ChatGPT', d: '', c: '#0F8A62' }
]

export function AskYourBusiness() {
  const [m, setM] = useState(0)

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const t = window.setInterval(() => setM(x => (x + 1) % MODELS.length), 2600)

    return () => window.clearInterval(t)
  }, [])

  return (
    <div className='la-bc-vis la-ask' aria-hidden>
      <div className='la-ask-win'>
        <div className='la-ask-bar'>
          <span className='la-dots'><i /><i /><i /></span>
          <span className='la-ask-models'>
            {MODELS.map((mo, i) => (
              <span key={mo.name} className={i === m ? 'on' : ''} style={{ '--c': mo.c } as React.CSSProperties}>
                {mo.d ? <Glyph d={mo.d} className='la-ask-g' /> : <b>AI</b>}
                {mo.name}
              </span>
            ))}
          </span>
        </div>
        <div className='la-ask-body'>
          <p className='la-ask-src'>Reading from QuickBooks and Google Drive</p>
          <p className='la-ask-q'>What did we spend on supplies last quarter?</p>
          <p className='la-ask-a' key={m}>
            <span>$4,210 across 3 vendors, up 12% on the quarter before.</span> Want me to draft this month’s reorder in your
            usual format?
          </p>
          <span className='la-ask-tag'>Sample answer</span>
        </div>
      </div>
    </div>
  )
}

/* ---- 3: audience orbit: platforms circle you, pass behind you, and feed a home you own ---- */
const ORBIT = [
  { d: siYoutube.path, c: '#FF0000' },
  { d: siInstagram.path, c: '#E4405F' },
  { d: siTiktok.path, c: '#111111' }
]

const OCX = 130
const OCY = 80
const ORX = 112
const ORY = 46
const RING = `M${OCX + ORX} ${OCY}A${ORX} ${ORY} 0 1 1 ${OCX - ORX} ${OCY}A${ORX} ${ORY} 0 1 1 ${OCX + ORX} ${OCY}Z`
const ODUR = 15

// Fixed points on the ring that data leaves from on its way in to you
const SPOKES = [200, 330, 80].map(a => {
  const r = (a * Math.PI) / 180

  return [OCX + ORX * Math.cos(r), OCY + ORY * Math.sin(r)] as const
})

function Riders({ half }: { half: 'back' | 'front' }) {
  return (
    <g clipPath={`url(#la-orbit-${half})`}>
      {ORBIT.map((o, i) => (
        <g key={o.c}>
          <animateMotion dur={`${ODUR}s`} begin={`${(-i * ODUR) / ORBIT.length}s`} repeatCount='indefinite' path={RING} />
          <circle r='14' fill='#fff' filter='url(#la-orbit-shadow)' />
          <g transform='translate(-8 -8) scale(0.667)'>
            <path d={o.d} fill={o.c} />
          </g>
        </g>
      ))}
    </g>
  )
}

export function AudienceOrbit() {
  const ref = useRef<SVGSVGElement>(null)
  const live = useLive(ref)

  useEffect(() => {
    const svg = ref.current

    if (!svg) return

    if (live) svg.unpauseAnimations()
    else svg.pauseAnimations()
  }, [live])

  return (
    <div className='la-bc-vis' aria-hidden>
      <svg ref={ref} className='la-orbit2' viewBox='0 0 260 160'>
        <defs>
          <clipPath id='la-orbit-back'>
            <rect x='-20' y='-20' width='300' height={OCY + 20} />
          </clipPath>
          <clipPath id='la-orbit-front'>
            <rect x='-20' y={OCY} width='300' height='120' />
          </clipPath>
          <filter id='la-orbit-shadow' x='-60%' y='-60%' width='220%' height='220%'>
            <feDropShadow dx='0' dy='3' stdDeviation='3' floodColor='#5b1530' floodOpacity='0.22' />
          </filter>
          <radialGradient id='la-you' cx='35%' cy='30%' r='75%'>
            <stop offset='0' stopColor='#ffd0e0' />
            <stop offset='1' stopColor='#e0457b' />
          </radialGradient>
        </defs>
        <ellipse cx={OCX} cy={OCY} rx={ORX} ry={ORY} fill='none' stroke='#eaa9c0' strokeWidth='1.2' strokeDasharray='3 5' />
        <Riders half='back' />
        {SPOKES.map(([x, y], i) => (
          <circle key={i} r='2.6' fill='#e0457b'>
            <animateMotion dur='2.4s' begin={`${i * 0.8}s`} repeatCount='indefinite' path={`M${x} ${y}L${OCX} ${OCY}`} />
            <animate attributeName='opacity' values='0;1;1;0' keyTimes='0;0.15;0.8;1' dur='2.4s' begin={`${i * 0.8}s`} repeatCount='indefinite' />
          </circle>
        ))}
        <circle cx={OCX} cy={OCY} r='34' fill='url(#la-you)' />
        <circle cx={OCX} cy={OCY} r='34' fill='none' stroke='#fff' strokeOpacity='0.5' />
        <text x={OCX} y={OCY - 2} textAnchor='middle' fill='#fff' fontSize='15' fontWeight='700'>You</text>
        <text x={OCX} y={OCY + 13} textAnchor='middle' fill='#fff' fontSize='8.5' opacity='0.9'>site + list</text>
        <Riders half='front' />
      </svg>
      <span className='la-plus a'>+1 subscriber</span>
      <span className='la-plus b'>+1 subscriber</span>
      <Sparkle className='la-spark a' />
      <Sparkle className='la-spark b' />
    </div>
  )
}

/* ---- 4: code you own: types itself out, then the lock-in line gets its seal ---- */
type Tok = [string, string]

const CODE: Tok[][] = [
  [['k', 'export const'], ['', ' '], ['f', 'yourStack'], ['', ' = {']],
  [['', '  '], ['p', 'owner'], ['', ': '], ['s', '"you"'], ['', ',']],
  [['', '  '], ['p', 'keyExchange'], ['', ': '], ['s', '"X25519 + ML-KEM-768"'], ['', ',']],
  [['', '  '], ['p', 'docs'], ['', ': '], ['n', 'true'], ['', ', '], ['p', 'training'], ['', ': '], ['n', 'true'], ['', ',']],
  [['', '  '], ['p', 'lockIn'], ['', ': '], ['x', 'false']],
  [['', '}']]
]

const TOTAL = CODE.flat().reduce((n, [, t]) => n + t.length, 0)

// Where each line and each token starts in the typing order, worked out once
const STARTS = (() => {
  let at = 0

  return CODE.map(line => line.map(([, t]) => { const s = at; at += t.length; return s }))
})()

export function OwnedCode() {
  const ref = useRef<HTMLDivElement>(null)
  const seen = useSeen(ref, 0.5)
  const reduce = useReduce()
  const [count, setTyped] = useState(0)
  const typed = reduce && seen ? TOTAL : count

  useEffect(() => {
    if (!seen || reduce) return

    const t = window.setInterval(() => setTyped(n => (n >= TOTAL ? n : n + 1)), 26)

    return () => window.clearInterval(t)
  }, [seen, reduce])

  const done = typed >= TOTAL

  return (
    <div className='la-bc-vis' ref={ref} aria-hidden>
      <div className='la-code-glow' />
      <div className='la-code'>
        <div className='la-code-bar'>
          <span className='la-dots'><i /><i /><i /></span>
          <span>you-own-this.ts</span>
          <span>{done ? 'Handed over' : 'Writing…'}</span>
        </div>
        <pre>
          {CODE.map((line, li) => {
            const lineStart = typed - STARTS[li][0]
            const lineEnd = STARTS[li][line.length - 1] + line[line.length - 1][1].length

            const parts = line.map(([cls, text], ti) => {
              const show = Math.max(0, Math.min(text.length, typed - STARTS[li][ti]))

              return show > 0 ? (
                <span key={ti} className={cls}>{text.slice(0, show)}</span>
              ) : null
            })

            const cursorHere = !done && lineStart > 0 && typed <= lineEnd

            return (
              <div key={li} className='la-code-line'>
                {parts}
                {cursorHere && <span className='la-caret' />}
                {li === 4 && <span className='la-code-seal'><MiniSeal on={done} color='#22a06b' size={22} delay={0.15} /></span>}
              </div>
            )
          })}
        </pre>
      </div>
    </div>
  )
}

/* ---- 5: security belt: tiles ride a hump, growing as they come forward; hover pauses and names one ---- */
const BELT = [
  { name: 'Passkey', note: 'No password to steal', node: <KeyRoundIcon className='la-belt-i' />, bg: '#5b97f8' },
  { name: 'Two-factor', note: 'A second lock on every login', node: <SmartphoneIcon className='la-belt-i' />, bg: '#34b07b' },
  { name: 'Fingerprint', note: 'You are the key', node: <FingerprintIcon className='la-belt-i' />, bg: '#ee6c98' },
  { name: 'Backup', note: 'Lose a device, lose nothing', node: <CloudUploadIcon className='la-belt-i' />, bg: '#f0a43a' },
  { name: 'Scam filter', note: 'Phishing caught before you click', node: <ShieldCheckIcon className='la-belt-i' />, bg: '#7C3AED' },
  { name: 'Encryption', note: 'Locked, and quantum-safe', node: <LockIcon className='la-belt-i' />, bg: '#343b4a' }
]

const BELT_SECONDS = 20

// The track: a gentle hump across the card, highest in the middle
function beltAt(t: number, w: number, h: number) {
  const x = -0.12 * w + t * 1.24 * w
  const hump = Math.exp(-(((x - w / 2) / (0.3 * w)) ** 2))
  const y = h * 0.74 - hump * h * 0.36

  return { x, y, hump }
}

export function SecurityBelt() {
  const wrapRef = useRef<HTMLDivElement>(null)
  const tiles = useRef<(HTMLButtonElement | null)[]>([])
  const live = useLive(wrapRef)
  const reduce = useReduce()
  const [size, setSize] = useState({ w: 320, h: 200 })
  const [hover, setHover] = useState<number | null>(null)
  const paused = useRef(false)
  const clock = useRef(0)

  useEffect(() => {
    const el = wrapRef.current

    if (!el) return

    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }))

    ro.observe(el)

    return () => ro.disconnect()
  }, [])

  // The track: a gentle hump across the card, highest in the middle
  const at = (t: number) => beltAt(t, size.w, size.h)

  useEffect(() => {
    if (reduce) return

    let raf = 0
    let last = performance.now()

    const frame = (now: number) => {
      if (!paused.current && live) clock.current += (now - last) / 1000
      last = now

      BELT.forEach((_, i) => {
        const el = tiles.current[i]

        if (!el) return

        const t = (clock.current / BELT_SECONDS + i / BELT.length) % 1
        const { x, y, hump } = beltAt(t, size.w, size.h)
        const edge = Math.min(1, Math.min(t, 1 - t) * 7)

        el.style.transform = `translate(${x - 27}px, ${y - 27}px) scale(${0.72 + 0.42 * hump})`
        el.style.opacity = `${edge}`
        el.style.zIndex = `${Math.round(hump * 10)}`
      })

      raf = requestAnimationFrame(frame)
    }

    raf = requestAnimationFrame(frame)

    return () => cancelAnimationFrame(raf)
  }, [size, live, reduce])

  const line = Array.from({ length: 41 }, (_, i) => at(i / 40)).map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')

  return (
    <div className='la-bc-vis la-belt2' ref={wrapRef}>
      {!reduce && (
        <svg className='la-belt2-line' width={size.w} height={size.h} aria-hidden>
          <polyline points={line} fill='none' stroke='#cfdcf5' strokeWidth='1.5' strokeDasharray='4 6' />
        </svg>
      )}
      <div className={reduce ? 'la-belt-still on' : ''}>
        {BELT.map((b, i) => (
          <button
            key={b.name}
            ref={el => { tiles.current[i] = el }}
            type='button'
            className='la-belt-tile'
            style={{ background: b.bg }}
            aria-label={`${b.name}: ${b.note}`}
            onPointerEnter={() => { paused.current = true; setHover(i) }}
            onPointerLeave={() => { paused.current = false; setHover(null) }}
            onFocus={() => { paused.current = true; setHover(i) }}
            onBlur={() => { paused.current = false; setHover(null) }}
          >
            {b.node}
          </button>
        ))}
      </div>
      <p className='la-belt-note' aria-live='polite'>
        {hover !== null ? (
          <>
            <b>{BELT[hover].name}.</b> {BELT[hover].note}
          </>
        ) : (
          'Hover a tile to see what it protects'
        )}
      </p>
    </div>
  )
}

/* ---- 6: iron brand: a scan finds the fake, a seal removes it, a cloned voice goes flat ---- */
const BARS = 26

export function IronBrand() {
  const ref = useRef<HTMLDivElement>(null)
  const live = useLive(ref)
  const reduce = useReduce()
  const [step, setPhase] = useState(0)
  const phase = reduce ? 4 : step

  // 0 scanning, 1 real handle verified, 2 fake flagged, 3 fake removed, 4 voice clone blocked
  useEffect(() => {
    if (reduce || !live) return

    const t = window.setInterval(() => setPhase(p => (p + 1) % 6), 1300)

    return () => window.clearInterval(t)
  }, [live, reduce])

  const removed = phase >= 3 && phase <= 5
  const blocked = phase >= 4

  return (
    <div className='la-bc-vis la-iron' ref={ref} aria-hidden>
      {phase <= 1 && !reduce && <span key={`scan-${phase === 0}`} className='la-scan' />}
      <div className={`la-handle real ${phase >= 1 ? 'ok' : ''}`}>
        <span className='la-avatar'>YB</span>
        <span>
          <b>@yourbrand</b>
          <small>{phase >= 1 ? 'Verified, all handles secured' : 'Scanning…'}</small>
        </span>
        <ShieldCheckIcon className={`la-iron-ok ${phase >= 1 ? 'on' : ''}`} strokeWidth={2.2} />
      </div>
      <div className={`la-handle fake ${phase >= 2 ? 'flag' : ''} ${removed ? 'gone' : ''}`}>
        <span className='la-avatar'>YB</span>
        <span>
          <b>@yourbrand.offical</b>
          <small>{phase >= 2 ? 'Impersonator found' : 'Scanning…'}</small>
        </span>
        <XIcon className='la-iron-x' strokeWidth={2.6} />
        <span className={`la-removed ${removed ? 'on' : ''}`}>Removed</span>
      </div>
      <div className={`la-voice ${blocked ? 'flat' : ''}`}>
        <span className='la-voice-bars'>
          {Array.from({ length: BARS }).map((_, i) => (
            <i key={i} style={{ animationDelay: `${(i * 97) % 600}ms`, '--h': `${30 + ((i * 53) % 70)}%` } as React.CSSProperties} />
          ))}
        </span>
        <span className='la-voice-label'>{blocked ? 'Cloned voice blocked' : 'Incoming call: “It’s your CEO…”'}</span>
      </div>
    </div>
  )
}
