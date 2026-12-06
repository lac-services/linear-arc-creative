'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValueEvent, useScroll, useSpring } from 'motion/react'
import { MiniSeal, useReduce, useSeen } from './fx'
import { CTA } from './SiteNav'

/* ---------------------------------------------------------------------------------------------------------------
 * How we work: one line draws itself as you scroll, straight at first, then bending up into the Linear Arc
 * curve. Each step is stamped with its seal the moment the line reaches it.
 * ------------------------------------------------------------------------------------------------------------- */

const STEPS = [
  { p: 'Advisory', t: 'Inspect', d: 'We map the tools, accounts and data you rely on.', c: '#3b82f6' },
  { p: 'Advisory', t: 'Prioritise', d: 'We rank what to switch on first, by what saves you the most.', c: '#e0a315' },
  { p: 'Studio', t: 'Build and switch on', d: 'We set it up, connect it and secure it, without breaking what works.', c: '#6D28D9' },
  { p: 'Systems', t: 'Keep it running', d: 'We monitor and maintain it, or hand you the docs and the keys.', c: '#22a06b' }
]

const INCLUDED = [
  'A map of your tools, accounts and data',
  'Where AI will save you real time, and which model fits each job',
  'Security gaps, including what’s exposed to quantum',
  'A ranked plan: what to switch on first',
  'Yours to keep, whether or not you hire us'
]

const PATH = 'M30 150 L470 150 C640 150 770 128 970 26'
const XS = [125, 375, 625, 875]

function MobileStep({ step, i }: { step: (typeof STEPS)[number]; i: number }) {
  const ref = useRef<HTMLLIElement>(null)
  const seen = useSeen(ref, 0.7)
  const reduce = useReduce()

  return (
    <li ref={ref}>
      <MiniSeal on={seen || reduce} color={step.c} size={40} />
      <div>
        <small className='la-practice' style={{ color: step.c }}>{step.p}</small>
        <h3>
          {i + 1}. {step.t}
        </h3>
        <p>{step.d}</p>
      </div>
    </li>
  )
}

export default function MethodArc() {
  const ref = useRef<HTMLDivElement>(null)
  const pathRef = useRef<SVGPathElement>(null)
  const reduce = useReduce()
  const [nodes, setNodes] = useState<{ x: number; y: number; at: number }[]>([])
  const [reached, setReached] = useState(reduce ? 1 : 0)

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.55'] })
  const draw = useSpring(scrollYProgress, { stiffness: 80, damping: 20 })

  // Where each step sits on the line, as a share of the line's length, found by walking along it
  useEffect(() => {
    const path = pathRef.current

    if (!path) return

    const len = path.getTotalLength()

    setNodes(
      XS.map(x => {
        let lo = 0
        let hi = len

        for (let k = 0; k < 24; k++) {
          const mid = (lo + hi) / 2

          if (path.getPointAtLength(mid).x < x) lo = mid
          else hi = mid
        }

        const p = path.getPointAtLength(lo)

        return { x: p.x, y: p.y, at: lo / len }
      })
    )
  }, [])

  useMotionValueEvent(draw, 'change', v => !reduce && setReached(v))

  return (
    <section className='la la-band la-butter' id='how'>
      <div className='la-wrap'>
        <h2>How it works.</h2>
        <p className='la-lede'>We build. We secure. We evolve. Advice first, then the build, then we keep it running. Every engagement starts with a readiness review.</p>

        <div className='la-arc' ref={ref}>
          <div className='la-arc-fig' aria-hidden>
            <svg viewBox='0 0 1000 180' preserveAspectRatio='none'>
              <defs>
                <linearGradient id='la-arc-g' x1='0' x2='1'>
                  <stop offset='0' stopColor='#3b82f6' />
                  <stop offset='0.35' stopColor='#e0a315' />
                  <stop offset='0.65' stopColor='#6D28D9' />
                  <stop offset='1' stopColor='#22a06b' />
                </linearGradient>
              </defs>
              <path d={PATH} className='la-arc-ghost' />
              <motion.path ref={pathRef} d={PATH} className='la-arc-line' style={reduce ? undefined : { pathLength: draw }} />
            </svg>
            {nodes.map((n, i) => (
              <span key={i} className='la-arc-node' style={{ left: `${n.x / 10}%`, top: `${(n.y / 180) * 100}%` }}>
                <MiniSeal on={reached >= n.at - 0.01} color={STEPS[i].c} size={46} />
              </span>
            ))}
          </div>
          <ol className='la-arc-steps'>
            {STEPS.map((s, i) => (
              <li key={s.t} className={nodes[i] && reached >= nodes[i].at - 0.01 ? 'on' : ''}>
                <small className='la-practice' style={{ color: s.c }}>{s.p}</small>
                <h3>
                  <span style={{ color: s.c }}>{i + 1}</span> {s.t}
                </h3>
                <p>{s.d}</p>
              </li>
            ))}
          </ol>
          <ol className='la-arc-mobile'>
            {STEPS.map((s, i) => (
              <MobileStep key={s.t} step={s} i={i} />
            ))}
          </ol>
        </div>
        <div className='la-included'>
          <div>
            <h3>Your readiness review includes</h3>
            <ul>
              {INCLUDED.map(i => (
                <li key={i}>{i}</li>
              ))}
            </ul>
          </div>
          <a href={CTA.href} className='la-btn'>
            {CTA.label}
          </a>
        </div>
      </div>
    </section>
  )
}
