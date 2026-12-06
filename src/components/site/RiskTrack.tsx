'use client'

import { useState } from 'react'
import { AtomIcon, LockIcon, LockOpenIcon } from 'lucide-react'
import { motion } from 'motion/react'
import { MiniSeal, useNow, useReduce } from './fx'

/* ---------------------------------------------------------------------------------------------------------------
 * Harvest now, decrypt later, as a picture: your data's secrecy runs along a track of years, and the padlock at
 * its end cracks open if the quantum computer you plan for arrives before it
 * ------------------------------------------------------------------------------------------------------------- */

const plural = (n: number) => (n === 1 ? 'year' : 'years')
const SPAN = 42

export default function RiskTrack({ embedded = false }: { embedded?: boolean }) {
  const [x, setX] = useState(10)
  const [y, setY] = useState(2)
  const [z, setZ] = useState(2035)
  const now = useNow(3_600_000)
  const thisYear = now ? now.getFullYear() : 2026
  const reduce = useReduce()

  const end = thisYear + y + x
  const exposed = z <= end
  const gap = end - z
  const pos = (year: number) => `${Math.min(100, Math.max(0, ((year - thisYear) / SPAN) * 100))}%`
  const ticks = Array.from({ length: 9 }, (_, i) => thisYear + i * 5).filter(t => t <= thisYear + SPAN)

  const verdict = exposed
    ? {
        cls: 'bad',
        title: gap === 0 ? 'On the edge' : 'Exposed today',
        text:
          gap === 0
            ? 'No margin at all. Any delay in your upgrade leaves data exposed.'
            : `Data you encrypt now could still matter ${gap} ${plural(gap)} after a quantum computer arrives. Anything copied today could be read then.`
      }
    : {
        cls: 'ok',
        title: 'Time to plan',
        text: `You have about ${-gap} ${plural(-gap)} of margin. Use it: upgrades take longer than expected, and the 2030 date does not move.`
      }

  const content = (
    <>
      <div className='la-check-head'>
        <h3>Is your data already exposed?</h3>
        <p>If it must stay private past the year quantum arrives, counting your upgrade time, it’s exposed today. Move the sliders.</p>
      </div>
        <div className='la-check'>
          <div className='la-ctl'>
            <div>
              <label htmlFor='rx'>
                How long must your data stay private? <output>{x} {plural(x)}</output>
              </label>
              <small>Tax records about 7 years, health and legal files often 10 to 25.</small>
              <input id='rx' type='range' min={1} max={30} value={x} onChange={e => setX(+e.target.value)} />
            </div>
            <div>
              <label htmlFor='ry'>
                How long would your upgrade take? <output>{y === 0 ? 'under a year' : `${y} ${plural(y)}`}</output>
              </label>
              <small>A person can switch in weeks; a small business usually needs 1 to 3 years.</small>
              <input id='ry' type='range' min={0} max={10} value={y} onChange={e => setY(+e.target.value)} />
            </div>
            <div>
              <label htmlFor='rz'>
                Your guess for when quantum breaks RSA <output>{z}</output>
              </label>
              <small>Experts disagree. Pick the year you would plan for.</small>
              <input id='rz' type='range' min={2028} max={2050} value={z} onChange={e => setZ(+e.target.value)} />
            </div>
          </div>

          <div className={`la-res la-res2 ${exposed ? 'exposed' : 'safe'}`} aria-live='polite'>
            <div className='la-track' aria-hidden>
              <div className='la-track-rail' />
              {ticks.map(t => (
                <span key={t} className='la-track-tick' style={{ left: pos(t) }}>{t}</span>
              ))}
              <motion.div className='la-track-classical' animate={{ width: pos(thisYear + y) }} transition={{ type: 'spring', stiffness: 160, damping: 22 }}>
                <span>Still classical</span>
              </motion.div>
              <motion.div className='la-track-secret' animate={{ width: pos(end) }} transition={{ type: 'spring', stiffness: 160, damping: 22 }} />
              <motion.div className='la-track-q' animate={{ left: pos(z) }} transition={{ type: 'spring', stiffness: 160, damping: 20 }}>
                <AtomIcon className='la-track-atom' strokeWidth={1.8} />
                <span>Quantum, {z}</span>
              </motion.div>
              <motion.div className='la-track-lock' animate={{ left: pos(end) }} transition={{ type: 'spring', stiffness: 160, damping: 20 }}>
                <span key={exposed ? 'open' : 'shut'} className={`la-lock ${exposed && !reduce ? 'crack' : ''}`}>
                  {exposed ? <LockOpenIcon strokeWidth={2.2} /> : <LockIcon strokeWidth={2.2} />}
                </span>
                <span className='la-lock-label'>Secret until {end}</span>
              </motion.div>
            </div>

            <div className='la-verdict-row'>
              <MiniSeal key={verdict.cls} on color={exposed ? '#e0457b' : '#22a06b'} size={36} />
              <div className={`la-verdict ${verdict.cls}`}>{verdict.title}</div>
            </div>
            <p>{verdict.text}</p>
            <p className='la-note'>This is a planning rule of thumb, not a guarantee. A roadmap review replaces the guesses with your real systems.</p>
          </div>
        </div>
    </>
  )

  if (embedded) return <div className='la-check-wrap' id='check'>{content}</div>

  return (
    <section className='la la-band' id='check'>
      <div className='la-wrap'>{content}</div>
    </section>
  )
}
