'use client'

import { useState } from 'react'
import type { ReactNode } from 'react'
import { AskYourBusiness, AudienceOrbit, IronBrand, OwnedCode, SecurityBelt } from './ServicesBento'

/* ---------------------------------------------------------------------------------------------------------------
 * 4. Who it's for: one tab per audience, each with one outcome, what you get, and a working picture of it.
 * Each audience keeps its own pastel everywhere it appears.
 * ------------------------------------------------------------------------------------------------------------- */

type Audience = {
  id: string
  tab: string
  outcome: string
  intro: string
  gets: string[]
  vis: ReactNode
  tone: 'butter' | 'rose' | 'sky' | 'mint'
}

const AUDIENCES: Audience[] = [
  {
    id: 'business',
    tab: 'Small businesses',
    outcome: 'AI that knows your business, wired into the tools you already use.',
    intro: 'We find where AI saves real hours, connect it to your own data, and train your team to use it.',
    gets: ['An AI audit: where it helps and where it’s hype', 'Assistants that work from your own documents', 'Automations that take repetitive work off your team', 'Training, plus a plan for post-quantum security'],
    vis: <AskYourBusiness />,
    tone: 'butter'
  },
  {
    id: 'creators',
    tab: 'Creators',
    outcome: 'More time creating, and an audience no platform can take away.',
    intro: 'We set up the tools that do the busywork, and protect the name you’ve built.',
    gets: ['AI-assisted editing and scheduling that keeps your voice', 'Your own site and email list', 'Handles, domains and likeness watched for fakes', 'Accounts that are hard to take over'],
    vis: (
      <div className='la-who-vis2'>
        <AudienceOrbit />
        <IronBrand />
      </div>
    ),
    tone: 'rose'
  },
  {
    id: 'individuals',
    tab: 'Individuals',
    outcome: 'A plain-English plan for the AI and accounts you actually need.',
    intro: 'One-to-one sessions that leave you confident, not overwhelmed, and your digital life locked down.',
    gets: ['What to use, what to skip, what to trust', 'Spotting AI scams and cloned voices', 'Passkeys, two-factor and backups set up properly', 'A checklist you keep'],
    vis: <SecurityBelt />,
    tone: 'sky'
  },
  {
    id: 'builds',
    tab: 'Custom builds',
    outcome: 'Software built for you, handed over, and yours to keep.',
    intro: 'Web apps, integrations and AI agents, built full-stack and secured for what’s next.',
    gets: ['Web and mobile apps, front end to database', 'Integrations and AI agents with guardrails', 'Post-quantum-ready from the first commit', 'Docs and training at handover'],
    vis: <OwnedCode />,
    tone: 'mint'
  }
]

export default function WhoFor() {
  const [active, setActive] = useState(0)
  const a = AUDIENCES[active]

  const handleKey = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return

    e.preventDefault()

    const next = (active + (e.key === 'ArrowRight' ? 1 : -1) + AUDIENCES.length) % AUDIENCES.length

    setActive(next)
    document.getElementById(`la-who-tab-${AUDIENCES[next].id}`)?.focus()
  }

  return (
    <section className='la la-band' id='who'>
      <div className='la-wrap'>
        <h2>Who it’s for.</h2>
        <div className='la-who-tabs' role='tablist' aria-label='Who we help'>
          {AUDIENCES.map((x, i) => (
            <button
              key={x.id}
              id={`la-who-tab-${x.id}`}
              type='button'
              role='tab'
              aria-selected={i === active}
              aria-controls={`la-who-panel-${x.id}`}
              tabIndex={i === active ? 0 : -1}
              className={`la-who-tab t-${x.tone} ${i === active ? 'on' : ''}`}
              onClick={() => setActive(i)}
              onKeyDown={handleKey}
            >
              {x.tab}
            </button>
          ))}
        </div>
        <div key={a.id} id={`la-who-panel-${a.id}`} role='tabpanel' aria-labelledby={`la-who-tab-${a.id}`} className={`la-who-panel t-${a.tone}`}>
          <div className='la-who-text'>
            <h3>{a.outcome}</h3>
            <p>{a.intro}</p>
            <ul>
              {a.gets.map(g => (
                <li key={g}>{g}</li>
              ))}
            </ul>
          </div>
          <div className='la-who-vis'>{a.vis}</div>
        </div>
      </div>
    </section>
  )
}
