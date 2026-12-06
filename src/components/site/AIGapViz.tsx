'use client'

import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import { CountUp, EASE, Scramble, useReduce, useSeen } from './fx'

/* ---------------------------------------------------------------------------------------------------------------
 * Noise to signal: each chart starts buried in static that clears as it scrolls in, then the bars fill
 * ------------------------------------------------------------------------------------------------------------- */

type Row = { label: string; value: number; src: string; approx?: boolean }
type Group = { who: string; rows: Row[]; gap?: boolean }

export function GapCharts({ groups, children }: { groups: Group[]; children?: ReactNode }) {
  return (
    <div className='la-gap'>
      {groups.map((g, gi) => (
        <GapCard key={g.who} group={g} index={gi} />
      ))}
      {children}
    </div>
  )
}

function GapCard({ group, index }: { group: Group; index: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const seen = useSeen(ref, 0.45)
  const reduce = useReduce()
  const on = seen || reduce
  const [a, b] = group.rows

  return (
    <div ref={ref} className='la-gap-group'>
      <span className={`la-noise ${on ? 'clear' : ''}`} style={{ transitionDelay: `${index * 0.15}s` }} aria-hidden />
      <h3>{group.who}</h3>
      {group.rows.map((row, ri) => (
        <div key={row.label} className='la-gap-row' title={`Source: ${row.src}`}>
          <div className='la-gap-top'>
            <span>{row.label}</span>
            <b>{row.approx ? 'about half' : <CountUp to={row.value} suffix='%' start={on} duration={1.3} />}</b>
          </div>
          <div className='la-gap-track'>
            <motion.i
              initial={reduce ? false : { width: 0 }}
              animate={on ? { width: `${row.value}%` } : undefined}
              transition={{ duration: 1.1, delay: 0.5 + index * 0.15 + ri * 0.2, ease: EASE }}
            />
          </div>
          <small>{row.src}</small>
        </div>
      ))}
      {group.gap && (
        <div className='la-gapmeter' aria-label={`A ${a.value - b.value} point gap between using AI and building it in`}>
          <div className='la-gapmeter-track'>
            <span className='la-gapmeter-pin' style={{ left: `${b.value}%` }} />
            <span className='la-gapmeter-pin' style={{ left: `${a.value}%` }} />
            <motion.span
              className='la-gapmeter-span'
              style={{ left: `${b.value}%`, width: `${a.value - b.value}%` }}
              initial={reduce ? false : { scaleX: 0 }}
              animate={on ? { scaleX: 1 } : undefined}
              transition={{ type: 'spring', stiffness: 220, damping: 16, delay: 1.8 }}
            />
          </div>
          <motion.p initial={reduce ? false : { opacity: 0, y: 6 }} animate={on ? { opacity: 1, y: 0 } : undefined} transition={{ delay: 2.1, duration: 0.4 }}>
            <b>{a.value - b.value}-point gap</b> between using AI and building it in
          </motion.p>
        </div>
      )}
    </div>
  )
}

/* ---------------------------------------------------------------------------------------------------------------
 * The glossary as a switch: off shows the jargon you get thrown at you, on translates it to plain English
 * ------------------------------------------------------------------------------------------------------------- */

const TERMS = [
  {
    t: 'Model',
    jargon: 'A transformer-based foundation model with billions of parameters, pre-trained on web-scale corpora and fine-tuned with RLHF.',
    plain: 'The trained AI system itself, such as the ones behind ChatGPT, Claude or Gemini. New versions arrive every few months, each able to do more.',
    d: 'model'
  },
  {
    t: 'Chatbot',
    jargon: 'A conversational interface wrapping an LLM inference endpoint with a context window and a system prompt.',
    plain: 'An app where you type or talk to a model and it answers. The easiest way in, and where most people start.',
    d: 'chat'
  },
  {
    t: 'Prompt',
    jargon: 'The input token sequence, including system instructions and few-shot exemplars, that conditions the model’s output distribution.',
    plain: 'What you ask the AI. Clear, specific prompts with examples get far better results than one-line questions.',
    d: 'prompt'
  },
  {
    t: 'AI agent',
    jargon: 'An autonomous LLM loop with tool use, function calling and memory, planning multi-step actions against external APIs.',
    plain: 'An AI that takes actions for you, like booking, sending, filing or updating records, not just answering questions.',
    d: 'agent'
  },
  {
    t: 'Automation',
    jargon: 'Event-driven orchestration of webhooks and API calls across SaaS endpoints, with conditional branching logic.',
    plain: 'Rules that move information between your tools on their own, so repetitive work happens without you.',
    d: 'auto'
  },
  {
    t: 'Deepfake',
    jargon: 'Synthetic media generated by diffusion or GAN models conditioned on a target’s voice or likeness.',
    plain: 'Fake audio, video or images made with AI to look real. Increasingly used in scams that copy a boss’s or relative’s voice.',
    d: 'fake'
  }
]

function Diagram({ kind }: { kind: string }) {
  switch (kind) {
    case 'model':
      return (
        <svg viewBox='0 0 64 40' className='la-dg la-dg-model'>
          {[[10, 10], [10, 30], [32, 6], [32, 20], [32, 34], [54, 14], [54, 26]].map(([x, y], i, all) => (
            <g key={i}>
              {i < 2 && all.slice(2, 5).map(([x2, y2], j) => <line key={j} x1={x} y1={y} x2={x2} y2={y2} />)}
              {i >= 2 && i < 5 && all.slice(5).map(([x2, y2], j) => <line key={j} x1={x} y1={y} x2={x2} y2={y2} />)}
            </g>
          ))}
          {[[10, 10], [10, 30], [32, 6], [32, 20], [32, 34], [54, 14], [54, 26]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r='3.4' style={{ animationDelay: `${i < 2 ? 0 : i < 5 ? 0.3 : 0.6}s` }} />
          ))}
        </svg>
      )
    case 'chat':
      return (
        <svg viewBox='0 0 64 40' className='la-dg la-dg-chat'>
          <rect className='q' x='22' y='4' width='38' height='12' rx='6' />
          <rect className='a' x='4' y='22' width='44' height='14' rx='7' />
          <circle className='dot d1' cx='16' cy='29' r='1.8' /><circle className='dot d2' cx='22' cy='29' r='1.8' /><circle className='dot d3' cx='28' cy='29' r='1.8' />
        </svg>
      )
    case 'prompt':
      return (
        <svg viewBox='0 0 64 40' className='la-dg la-dg-prompt'>
          <rect x='4' y='10' width='56' height='20' rx='6' className='box' />
          <rect x='10' y='17' height='6' rx='3' className='text' />
          <rect x='10' y='15' width='2' height='10' className='caret' />
        </svg>
      )
    case 'agent':
      return (
        <svg viewBox='0 0 64 40' className='la-dg la-dg-agent'>
          <rect x='30' y='22' width='28' height='12' rx='6' className='btn' />
          <path className='cur' d='M0 0L0 12L3.5 9L6 14L8 13L5.5 8L10 8Z' />
        </svg>
      )
    case 'auto':
      return (
        <svg viewBox='0 0 64 40' className='la-dg la-dg-auto'>
          <rect x='4' y='12' width='16' height='16' rx='4' className='node' />
          <rect x='44' y='12' width='16' height='16' rx='4' className='node' />
          <line x1='22' y1='20' x2='42' y2='20' className='wire' />
          <circle cx='22' cy='20' r='2.6' className='pkt' />
        </svg>
      )
    default:
      return (
        <svg viewBox='0 0 64 40' className='la-dg la-dg-fake'>
          <g className='g1'><circle cx='32' cy='18' r='9' /><rect x='20' y='29' width='24' height='8' rx='4' /></g>
          <g className='g2'><circle cx='32' cy='18' r='9' /><rect x='20' y='29' width='24' height='8' rx='4' /></g>
          <g className='g0'><circle cx='32' cy='18' r='9' /><rect x='20' y='29' width='24' height='8' rx='4' /></g>
        </svg>
      )
  }
}

export function Glossary() {
  const ref = useRef<HTMLDivElement>(null)
  const seen = useSeen(ref, 0.4)
  const reduce = useReduce()
  const [plain, setPlain] = useState(false)
  const touched = useRef(false)

  // Shows the jargon first, then translates itself once, unless the visitor flips the switch first
  useEffect(() => {
    if (!seen || touched.current) return

    const t = window.setTimeout(() => !touched.current && setPlain(true), reduce ? 0 : 1600)

    return () => window.clearTimeout(t)
  }, [seen, reduce])

  return (
    <div className='la-terms' ref={ref}>
      <div className='la-terms-head'>
        <h3>The words being thrown at you</h3>
        <button
          type='button'
          role='switch'
          aria-checked={plain}
          className='la-switch'
          onClick={() => {
            touched.current = true
            setPlain(v => !v)
          }}
        >
          <span className='la-switch-track'>
            <span className='la-switch-knob' />
          </span>
          <span className='la-switch-label'>{plain ? 'Plain English' : 'Jargon'}</span>
        </button>
      </div>
      <div className='la-terms-grid2'>
        {TERMS.map(term => (
          <div key={term.t} className={`la-term ${plain ? 'plain' : ''}`}>
            <div className='la-term-top'>
              <b>{term.t}</b>
              <Diagram kind={term.d} />
            </div>
            <p>
              <Scramble text={plain ? term.plain : term.jargon} duration={1000} />
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}
