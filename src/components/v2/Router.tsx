'use client'

import { useEffect, useRef, useState } from 'react'
import { siClaude, siGooglegemini } from 'simple-icons'
import { TOOLS } from '../site/Integrations'
import type { Tool } from '../site/Integrations'
import { useReduce } from '../site/fx'

/* ---------------------------------------------------------------------------------------------------------------
 * Signal layer 1: the router. A request comes in, a pulse runs down the wire to the model that suits the job,
 * then the tools we wire in stream underneath.
 * ------------------------------------------------------------------------------------------------------------- */

const Glyph = ({ d }: { d: string }) => (
  <svg viewBox='0 0 24 24' width='1em' height='1em' fill='currentColor' aria-hidden>
    <path d={d} />
  </svg>
)

const MODELS = [
  { id: 'claude', name: 'Claude', by: 'Anthropic', good: 'Writing, analysis, agents', color: '#E07A55', icon: <Glyph d={siClaude.path} /> },
  { id: 'gemini', name: 'Gemini', by: 'Google', good: 'Google Workspace, images, video', color: '#6F9BFF', icon: <Glyph d={siGooglegemini.path} /> },
  { id: 'chatgpt', name: 'ChatGPT', by: 'OpenAI', good: 'Everyday help, custom GPTs', color: '#3CCB98', icon: <b>AI</b> },
  { id: 'agent', name: 'Your agent', by: 'Linear Arc', good: 'Your data, your rules', color: '#B79BFF', icon: <b>LA</b> }
]

const JOBS = [
  { ask: 'Turn last month’s invoices into a cash-flow summary I can read in two minutes.', to: 'claude' },
  { ask: 'Find this week’s client emails in Gmail and draft the replies.', to: 'gemini' },
  { ask: 'Give my team one assistant for everyday questions.', to: 'chatgpt' },
  { ask: 'Quote new jobs from our own price list and policies.', to: 'agent' }
]

// Wire geometry in a 0–100 box: the request enters at mid-height and fans out to the four model rows
const ROW_Y = [12.5, 37.5, 62.5, 87.5]
const wire = (y: number) => `M0 50 C 38 50, 52 ${y}, 100 ${y}`

function RouterVisual() {
  const reduce = useReduce()
  const [job, setJob] = useState(0)
  const [held, setHeld] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (reduce || held) return
    const el = ref.current
    let visible = false
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))

    if (el) io.observe(el)
    const t = window.setInterval(() => visible && !document.hidden && setJob(j => (j + 1) % JOBS.length), 4200)

    return () => {
      io.disconnect()
      window.clearInterval(t)
    }
  }, [reduce, held])

  const active = JOBS[job].to
  const activeIdx = MODELS.findIndex(m => m.id === active)

  return (
    <div className='v2-router' ref={ref}>
      <div className='v2-ask'>
        <span className='v2-ask-label'>A request comes in</span>
        <p key={job} className='v2-ask-text'>
          “{JOBS[job].ask}”
        </p>
        <div className='v2-jobs' role='tablist' aria-label='Example requests'>
          {JOBS.map((j, i) => (
            <button
              key={j.to}
              type='button'
              role='tab'
              aria-selected={i === job}
              aria-label={`Example ${i + 1}: ${j.ask}`}
              className={i === job ? 'on' : ''}
              onClick={() => {
                setJob(i)
                setHeld(true)
              }}
            />
          ))}
        </div>
      </div>

      <svg className='v2-wires' viewBox='0 0 100 100' preserveAspectRatio='none' aria-hidden>
        {ROW_Y.map((y, i) => (
          <path key={y} d={wire(y)} pathLength={100} className={`v2-wire ${i === activeIdx ? 'on' : ''}`} vectorEffect='non-scaling-stroke' />
        ))}
        <path key={`p${job}`} d={wire(ROW_Y[activeIdx])} pathLength={100} className='v2-pulse' vectorEffect='non-scaling-stroke' />
      </svg>

      <ul className='v2-models' aria-label='AI models we put to work'>
        {MODELS.map(m => (
          <li key={m.id} className={m.id === active ? 'on' : ''} style={{ '--c': m.color } as React.CSSProperties}>
            <span className='v2-model-ico'>{m.icon}</span>
            <span className='v2-model-name'>
              <b>{m.name}</b>
              <small>by {m.by}</small>
            </span>
            <span className='v2-model-good'>{m.good}</span>
            <span className='v2-model-state'>{m.id === active ? 'Answering' : 'On call'}</span>
          </li>
        ))}
      </ul>
      <p className='v2-fine'>Illustrative: how a request might be matched to a model.</p>
    </div>
  )
}

function ToolChip({ t }: { t: Tool }) {
  return (
    <li className='v2-tool' style={{ '--c': t.icon ? `#${t.icon.hex}` : '#B79BFF' } as React.CSSProperties}>
      <span className='v2-tool-ico' aria-hidden>
        {t.icon ? <Glyph d={t.icon.path} /> : <b>{t.mono}</b>}
      </span>
      {t.name}
    </li>
  )
}

function ToolStream() {
  const half = Math.ceil(TOOLS.length / 2)
  const rows = [TOOLS.slice(0, half), TOOLS.slice(half)]

  return (
    <div className='v2-stream'>
      <div className='v2-stream-head'>
        <h3>Wired into the tools you already use.</h3>
        <p>
          <b>{TOOLS.length}</b> apps and services we connect, from Gmail and QuickBooks to Shopify and Stripe.
        </p>
      </div>
      {rows.map((row, i) => (
        <div key={i} className={`v2-lane ${i ? 'rev' : ''}`}>
          <ul className='v2-lane-track' aria-label={i ? undefined : 'Tools we connect'} aria-hidden={i ? true : undefined}>
            {row.map(t => (
              <ToolChip key={t.name} t={t} />
            ))}
          </ul>
          <ul className='v2-lane-track dup' aria-hidden>
            {row.map(t => (
              <ToolChip key={t.name} t={t} />
            ))}
          </ul>
        </div>
      ))}
      <p className='v2-fine'>Product names and logos belong to their owners and are shown to name the tools we work with, not as endorsements.</p>
    </div>
  )
}

export default function Router() {
  return (
    <section className='v2-sec v2-route' id='models' aria-labelledby='v2-route-title'>
      <div className='la-wrap'>
        <header className='v2-head'>
          <h2 id='v2-route-title'>Every major AI model, on call for you.</h2>
          <p>You don’t have to pick a side or keep up with every release. We match the right model to each job and connect it to your own tools.</p>
        </header>
        <RouterVisual />
        <ToolStream />
      </div>
    </section>
  )
}
