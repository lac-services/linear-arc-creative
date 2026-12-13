'use client'

import { useRef } from 'react'
import { useSeen } from '../site/fx'

/* ---------------------------------------------------------------------------------------------------------------
 * Signal layer 2: the gap readout. One big instrument line for small businesses (trying AI against having it
 * built in), the space between them lit as the gap, then three smaller readouts. Same figures and sources as before.
 * ------------------------------------------------------------------------------------------------------------- */

const SMALL = [
  { label: 'Use AI in some way', value: 66, src: 'Thryv, 2026' },
  { label: 'Have it built into how they work', value: 14, src: 'Goldman Sachs 10,000 Small Businesses, 2026' }
]

const MORE = [
  {
    who: 'Creators',
    rows: [
      { label: 'Use AI tools', shown: '94%', value: 94, src: 'Epidemic Sound, 2026' },
      { label: 'Feel pressure to keep up', shown: '89%', value: 89, src: 'Epidemic Sound, 2026' }
    ]
  },
  {
    who: 'American adults',
    rows: [
      { label: 'Use AI chatbots', shown: 'about half', value: 50, src: 'Pew Research Center, Feb 2026' },
      { label: 'More worried than excited', shown: '52%', value: 52, src: 'Pew Research Center, Jun 2026' }
    ]
  }
]

export default function Gap() {
  const ref = useRef<HTMLDivElement>(null)
  const seen = useSeen(ref, 0.4)
  const [hi, lo] = SMALL

  return (
    <section className='v2-sec v2-gapsec' id='why' aria-labelledby='v2-gap-title'>
      <div className='la-wrap'>
        <header className='v2-head'>
          <h2 id='v2-gap-title'>Too much tech, thrown at you all at once.</h2>
          <p>
            New AI tools and platforms land every week. Brands, creators and small businesses are all trying them; very few are getting real results. You’re not behind, and
            you don’t need to learn it all. You need the right few things, set up properly.
          </p>
        </header>

        <div ref={ref} className={`v2-readout ${seen ? 'seen' : ''}`} style={{ '--hi': hi.value, '--lo': lo.value } as React.CSSProperties}>
          <div className='v2-readout-top'>
            <span className='v2-tag'>Small businesses</span>
            <p className='v2-gapnum'>
              <b>{hi.value - lo.value}</b>
              <span>point gap between trying AI and building it in</span>
            </p>
          </div>

          <div className='v2-meter' role='img' aria-label={`${hi.value}% ${hi.label.toLowerCase()}; ${lo.value}% ${lo.label.toLowerCase()}`}>
            <div className='v2-meter-scale' aria-hidden>
              {[0, 25, 50, 75, 100].map(t => (
                <span key={t} style={{ left: `${t}%` }}>
                  {t}%
                </span>
              ))}
            </div>
            <div className='v2-bar v2-bar-hi'>
              <i />
            </div>
            <div className='v2-gapband' aria-hidden />
            <div className='v2-bar v2-bar-lo'>
              <i />
            </div>
          </div>

          <div className='v2-legend'>
            {SMALL.map((r, i) => (
              <div key={r.label} className={i ? 'lo' : 'hi'}>
                <b>{r.value}%</b>
                <span>{r.label}</span>
                <small>{r.src}</small>
              </div>
            ))}
          </div>
        </div>

        <div className='v2-mini'>
          {MORE.map(g => (
            <div key={g.who} className='v2-mini-card'>
              <span className='v2-tag'>{g.who}</span>
              {g.rows.map(r => (
                <div key={r.label} className='v2-mini-row'>
                  <div>
                    <span>{r.label}</span>
                    <b>{r.shown}</b>
                  </div>
                  <i className='v2-mini-bar' style={{ '--v': r.value } as React.CSSProperties} />
                  <small>{r.src}</small>
                </div>
              ))}
            </div>
          ))}
          <div className='v2-mini-card v2-mini-quote'>
            <span className='v2-tag ember'>Smaller firms</span>
            <p>
              <b>Falling behind.</b> From December 2025 to May 2026, AI use grew at U.S. firms with 20 or more staff and stayed flat at
              smaller ones.
            </p>
            <small>Source: U.S. Census Bureau, Business Trends and Outlook Survey (May 2026).</small>
          </div>
        </div>
      </div>
    </section>
  )
}
