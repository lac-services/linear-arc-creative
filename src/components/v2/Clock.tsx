'use client'

import type { CSSProperties } from 'react'
import { useNow } from '../site/fx'
import RiskTrack from '../site/RiskTrack'

/* ---------------------------------------------------------------------------------------------------------------
 * Signal layer 3: the encryption clock. Big digits counting down to 1 January 2031, a fuse from 2024 to 2036 that
 * turns ember once today's encryption is retired, then the exposure check.
 * ------------------------------------------------------------------------------------------------------------- */

const T0 = 2024
const T1 = 2036
const pct = (year: number) => ((year - T0) / (T1 - T0)) * 100
const yearOf = (d: Date) => d.getFullYear() + d.getMonth() / 12 + (d.getDate() - 1) / 365
const DEADLINE = new Date(2031, 0, 1)

const EVENTS = [
  { y: 2024 + 7 / 12, t: 'Aug 2024', d: 'NIST publishes the first post-quantum standards', p: 'up' },
  { y: 2026 + 9.8 / 12, t: 'Oct 2026', d: 'NIST’s final transition plan', p: 'up' },
  { y: 0, t: 'Today', d: 'Data copied now can be read later', p: 'dn', now: true },
  { y: 2031, t: 'After 2030', d: 'RSA and ECC deprecated', p: 'up', doom: true },
  { y: 2036, t: 'After 2035', d: 'RSA and ECC disallowed', p: 'dn', doom: true }
]

function Digits() {
  const now = useNow(60_000)
  const left = now ? Math.max(0, DEADLINE.getTime() - now.getTime()) : null
  const days = left === null ? '—' : Math.floor(left / 864e5).toLocaleString('en-US')
  const hours = left === null ? '—' : String(Math.floor(left / 36e5) % 24).padStart(2, '0')
  const mins = left === null ? '—' : String(Math.floor(left / 6e4) % 60).padStart(2, '0')

  return (
    <div className='v2-clock' role='timer' aria-label='Time until RSA and ECC are deprecated'>
      <div className='v2-clock-days'>
        <b>{days}</b>
        <span>days</span>
      </div>
      <div className='v2-clock-hm'>
        <span>
          <b>{hours}</b> hours
        </span>
        <span>
          <b>{mins}</b> minutes
        </span>
      </div>
      <p className='v2-clock-cap'>until RSA and ECC are deprecated (1 January 2031)</p>
    </div>
  )
}

export default function Clock() {
  const now = useNow(3_600_000)
  const today = now ? yearOf(now) : 2026.93
  const years = Array.from({ length: (T1 - T0) / 2 + 1 }, (_, i) => T0 + i * 2)

  return (
    <section className='v2-sec v2-clocksec' id='safe' aria-labelledby='v2-safe-title'>
      <div className='la-wrap'>
        <div className='v2-clock-grid'>
          <header className='v2-head'>
            <h2 id='v2-safe-title'>Secure today, and for what’s next.</h2>
            <p>
              Quantum computers are expected to break the encryption behind most logins and payments. NIST has set the dates to
              retire it, and data copied today can be read later. Everything we set up is ready for the switch.
            </p>
          </header>
          <Digits />
        </div>

        <ol className='v2-fuse' aria-label='Post-quantum transition timeline' style={{ '--now': `${pct(today)}%`, '--doom': `${pct(2031)}%` } as CSSProperties}>
          <div className='v2-fuse-rail' aria-hidden>
            <i className='v2-fuse-burnt' />
            <i className='v2-fuse-zone'>
              <span>Today’s encryption retired</span>
            </i>
            <i className='v2-fuse-spark' />
          </div>
          <div className='v2-fuse-years' aria-hidden>
            {years.map(y => (
              <span key={y} style={{ left: `${pct(y)}%` }}>
                {y}
              </span>
            ))}
          </div>
          {EVENTS.map(e => (
            <li
              key={e.t}
              className={`v2-ev ${e.p} ${e.now ? 'now' : ''} ${e.doom ? 'doom' : ''} ${e.y === 2036 ? 'end' : ''}`}
              style={{ left: `${pct(e.now ? today : e.y)}%` }}
            >
              <b>{e.t}</b>
              <span>{e.d}</span>
            </li>
          ))}
        </ol>

        <div className='v2-check'>
          <RiskTrack embedded />
        </div>

        <p className='v2-fine'>
          Sources: NIST FIPS 203, 204 and 205 (August 2024); NIST IR 8547, Transition to Post-Quantum Cryptography Standards (final,
          October 2026).
        </p>
      </div>
    </section>
  )
}
