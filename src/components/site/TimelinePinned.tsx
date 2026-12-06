'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { CSSProperties } from 'react'
import { motion, useMotionValueEvent, useScroll, useSpring, useTransform } from 'motion/react'
import { useNow, useReduce } from './fx'

/* ---------------------------------------------------------------------------------------------------------------
 * The deadline, pinned: the section holds still while scrolling carries a playhead from 2024 to 2036. Events stamp
 * in as it passes them, and the years after RSA's retirement turn grey and crack.
 * ------------------------------------------------------------------------------------------------------------- */

const T0 = 2024
const T1 = 2036
const pct = (year: number) => ((year - T0) / (T1 - T0)) * 100
const yearOf = (y: number, m: number, d: number) => y + (m - 1) / 12 + (d - 1) / 365

const DEADLINE = new Date(2031, 0, 1)

const EVENTS = [
  { y: yearOf(2024, 8, 13), t: 'Aug 2024', d: 'NIST publishes FIPS 203, 204 and 205 (ML-KEM, ML-DSA, SLH-DSA)', p: 'up' },
  { y: yearOf(2025, 3, 11), t: 'Mar 2025', d: 'HQC chosen as a backup key-exchange algorithm', p: 'dn' },
  { y: yearOf(2026, 10, 27), t: 'Oct 2026', d: 'NIST IR 8547 final: the transition plan', p: 'up' },
  { y: 0, t: 'Today', d: 'Harvest now, decrypt later is already happening', p: 'dn', c: 'now' },
  { y: 2031, t: 'After 2030', d: 'RSA and ECC deprecated', p: 'up', c: 'doom' },
  { y: 2036, t: 'After 2035', d: 'RSA and ECC disallowed', p: 'dn', c: 'end doom' }
]

const useWide = () =>
  useSyncExternalStore(
    cb => {
      const m = window.matchMedia('(min-width: 900px)')

      m.addEventListener('change', cb)

      return () => m.removeEventListener('change', cb)
    },
    () => window.matchMedia('(min-width: 900px)').matches,
    () => false
  )

function Countdown() {
  const [left, setLeft] = useState<number | null>(null)

  useEffect(() => {
    const tick = () => setLeft(Math.max(0, DEADLINE.getTime() - Date.now()))

    tick()

    const t = window.setInterval(tick, 1000)

    return () => window.clearInterval(t)
  }, [])

  const parts = left === null
    ? ['—', '—', '—', '—']
    : [Math.floor(left / 864e5), Math.floor(left / 36e5) % 24, Math.floor(left / 6e4) % 60, Math.floor(left / 1e3) % 60].map((n, i) =>
        i === 0 ? n.toLocaleString('en-US') : String(n).padStart(2, '0')
      )

  return (
    <div className='la-count' role='timer' aria-label='Time until RSA and ECC are deprecated'>
      {['days', 'hours', 'minutes', 'seconds'].map((u, i) => (
        <span key={u}>
          <b>{parts[i]}</b>
          <small>{u}</small>
        </span>
      ))}
    </div>
  )
}

export default function TimelinePinned() {
  const ref = useRef<HTMLElement>(null)
  const wide = useWide()
  const reduce = useReduce()
  const pinned = wide && !reduce
  const today = useNow(3_600_000)
  const now = today ? yearOf(today.getFullYear(), today.getMonth() + 1, today.getDate()) : yearOf(2026, 12, 6)

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const smooth = useSpring(scrollYProgress, { stiffness: 90, damping: 22 })
  const play = useTransform(smooth, p => T0 + Math.min(1, Math.max(0, p * 1.08)) * (T1 - T0))
  const headLeft = useTransform(play, y => `${pct(y)}%`)
  const doom = useTransform(play, [2030.4, 2031.2], [0, 1])
  const crack = useTransform(play, [2031, 2035.5], [0, 1])
  const [moved, setReached] = useState<number | null>(null)
  const reached = pinned ? (moved ?? T0) : T1
  const [label, setLabel] = useState('2024')

  useMotionValueEvent(play, 'change', y => {
    if (!pinned) return

    setReached(y)
    setLabel(String(Math.floor(y)))
  })

  const yOf = (e: (typeof EVENTS)[number]) => (e.c === 'now' ? now : e.y)
  const isOn = (e: (typeof EVENTS)[number]) => !pinned || reached >= yOf(e) - 0.02
  const years = Array.from({ length: (T1 - T0) / 2 + 1 }, (_, i) => T0 + i * 2)

  return (
    <section ref={ref} className={`la la-peach la-tl2 ${pinned ? 'pinned' : ''}`} id='timeline'>
      <div className='la-tl2-stick'>
        <div className='la-wrap'>
          <div className='la-tl2-head'>
            <div>
              <h2>The switch away from today’s encryption has a date.</h2>
              <p className='la-lede'>
                RSA and elliptic-curve cryptography protect almost every login, payment and private message. NIST’s final
                transition plan deprecates them after 2030 and disallows them after 2035. Attackers can already copy
                encrypted data now and wait to decrypt it later.
              </p>
            </div>
            <div className='la-tl2-count'>
              <Countdown />
              <small>until RSA and ECC are deprecated (1 January 2031)</small>
            </div>
          </div>

          <div className='la-scale la-tl2-scale' role='list' aria-label='Post-quantum transition timeline'>
            {pinned && (
              <>
                <motion.div className='la-doom' style={{ left: `${pct(2031)}%`, opacity: doom }} aria-hidden>
                  <svg viewBox='0 0 100 60' preserveAspectRatio='none'>
                    <motion.path d='M2 30 L18 22 L26 34 L44 18 L52 30 L70 20 L78 36 L98 26' style={{ pathLength: crack }} />
                    <motion.path d='M44 18 L48 6 M70 20 L74 50 M26 34 L22 52' style={{ pathLength: crack }} />
                  </svg>
                  <span>Classical crypto: retired</span>
                </motion.div>
                <div className='la-rail la-rail-base' />
                <motion.div className='la-rail-fill' style={{ width: headLeft }} />
                <motion.div className='la-head' style={{ left: headLeft }} aria-hidden>
                  <span>{label}</span>
                </motion.div>
              </>
            )}
            {!pinned && <div className='la-rail' style={{ '--now': `${pct(now)}%` } as CSSProperties} />}
            {years.map(y => (
              <span key={y}>
                <span className='la-tick' style={{ left: `${pct(y)}%` }} />
                <span className='la-yr' style={{ left: `${pct(y)}%` }}>{y}</span>
              </span>
            ))}
            {EVENTS.map(e => (
              <div key={e.t} role='listitem' className={`la-ev ${e.p} ${e.c ?? ''} ${isOn(e) ? 'on' : ''}`} style={{ left: `${pct(yOf(e))}%` }}>
                <b>{e.t}</b>
                {e.d}
              </div>
            ))}
          </div>

          {pinned && <p className='la-tl2-hint'>Keep scrolling to travel to 2036</p>}
          <p className='la-src'>
            Sources: NIST FIPS 203, 204 and 205 (August 2024); NIST selection of HQC (March 2025); NIST IR 8547, Transition
            to Post-Quantum Cryptography Standards (final, October 2026). Nobody knows the exact year a quantum computer will
            break RSA, which is why the standards set the dates.
          </p>
        </div>
      </div>
    </section>
  )
}
