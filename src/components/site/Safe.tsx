'use client'

import type { CSSProperties } from 'react'
import { useNow } from './fx'
import RiskTrack from './RiskTrack'

/* ---------------------------------------------------------------------------------------------------------------
 * 6. Safe for what's next: the dates NIST has set for retiring today's encryption, a countdown in days, hours
 * and minutes, and the padlock check
 * ------------------------------------------------------------------------------------------------------------- */

const T0 = 2024
const T1 = 2036
const pct = (year: number) => ((year - T0) / (T1 - T0)) * 100
const yearOf = (d: Date) => d.getFullYear() + d.getMonth() / 12 + (d.getDate() - 1) / 365
const DEADLINE = new Date(2031, 0, 1)

const EVENTS = [
  { y: 2024 + 7 / 12, t: 'Aug 2024', d: 'NIST publishes the first post-quantum standards', p: 'up' },
  { y: 2026 + 9.8 / 12, t: 'Oct 2026', d: 'NIST’s final transition plan', p: 'up' },
  { y: 0, t: 'Today', d: 'Data copied now can be read later', p: 'dn', c: 'now' },
  { y: 2031, t: 'After 2030', d: 'RSA and ECC deprecated', p: 'up', c: 'doom' },
  { y: 2036, t: 'After 2035', d: 'RSA and ECC disallowed', p: 'dn', c: 'end doom' }
]

function Countdown() {
  const now = useNow(60_000)
  const left = now ? Math.max(0, DEADLINE.getTime() - now.getTime()) : null
  const parts =
    left === null
      ? ['—', '—', '—']
      : [Math.floor(left / 864e5).toLocaleString('en-US'), String(Math.floor(left / 36e5) % 24).padStart(2, '0'), String(Math.floor(left / 6e4) % 60).padStart(2, '0')]

  return (
    <div className='la-count' role='timer' aria-label='Time until RSA and ECC are deprecated'>
      {['days', 'hours', 'minutes'].map((u, i) => (
        <span key={u}>
          <b>{parts[i]}</b>
          <small>{u}</small>
        </span>
      ))}
    </div>
  )
}

export default function Safe() {
  const now = useNow(3_600_000)
  const today = now ? yearOf(now) : 2026.93
  const years = Array.from({ length: (T1 - T0) / 2 + 1 }, (_, i) => T0 + i * 2)

  return (
    <section className='la la-band la-peach' id='safe'>
      <div className='la-wrap'>
        <div className='la-tl2-head'>
          <div className='la-glass'>
            <h2>Secure today, and for what’s next.</h2>
            <p className='la-lede'>
              Quantum computers are expected to break the encryption behind most logins and payments. NIST has set the dates
              to retire it, and data copied today can be read later. Everything we set up is ready for the switch.
            </p>
          </div>
          <div className='la-tl2-count'>
            <Countdown />
            <small>until RSA and ECC are deprecated (1 January 2031)</small>
          </div>
        </div>

        <div className='la-scale la-safe-scale' role='list' aria-label='Post-quantum transition timeline'>
          <div className='la-doom la-doom-static' style={{ left: `${pct(2031)}%` }} aria-hidden>
            <span>Today’s encryption retired</span>
          </div>
          <div className='la-rail' style={{ '--now': `${pct(today)}%` } as CSSProperties} />
          {years.map(y => (
            <span key={y}>
              <span className='la-tick' style={{ left: `${pct(y)}%` }} />
              <span className='la-yr' style={{ left: `${pct(y)}%` }}>{y}</span>
            </span>
          ))}
          {EVENTS.map(e => (
            <div key={e.t} role='listitem' className={`la-ev ${e.p} ${e.c ?? ''}`} style={{ left: `${pct(e.c === 'now' ? today : e.y)}%` }}>
              <b>{e.t}</b>
              {e.d}
            </div>
          ))}
        </div>

        <RiskTrack embedded />

        <p className='la-src'>
          Sources: NIST FIPS 203, 204 and 205 (August 2024); NIST IR 8547, Transition to Post-Quantum Cryptography Standards
          (final, October 2026).
        </p>
      </div>
    </section>
  )
}
