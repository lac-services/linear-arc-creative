'use client'

import { useRef, useState } from 'react'
import { animate, motion, useMotionValue, useMotionValueEvent, useScroll, useSpring } from 'motion/react'
import { useReduce } from './fx'

/* ---------------------------------------------------------------------------------------------------------------
 * The urgency band: two lines pull apart as you scroll, then one big switch sends the hero's colour wave across
 * the band and opens the way to book
 * ------------------------------------------------------------------------------------------------------------- */

export default function UrgencyWave() {
  const ref = useRef<HTMLElement>(null)
  const grayRef = useRef<HTMLDivElement>(null)
  const switchRef = useRef<HTMLButtonElement>(null)
  const reduce = useReduce()
  const [on, setOn] = useState(false)

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.9', 'center 0.5'] })
  const draw = useSpring(scrollYProgress, { stiffness: 80, damping: 20 })

  // The wave's radius, written straight into the grey layer's mask
  const radius = useMotionValue(0)

  useMotionValueEvent(radius, 'change', r => {
    const el = grayRef.current

    if (!el) return

    el.style.setProperty('--r0', `${Math.max(0, r - 120)}px`)
    el.style.setProperty('--r1', `${r}px`)
  })

  const handleFlip = () => {
    const band = ref.current
    const sw = switchRef.current
    const gray = grayRef.current

    if (!band || !sw || !gray) return

    const b = band.getBoundingClientRect()
    const s = sw.getBoundingClientRect()
    const x = s.left + s.width / 2 - b.left
    const y = s.top + s.height / 2 - b.top
    const far = Math.max(Math.hypot(x, y), Math.hypot(b.width - x, y), Math.hypot(x, b.height - y), Math.hypot(b.width - x, b.height - y)) + 120

    gray.style.setProperty('--wx', `${x}px`)
    gray.style.setProperty('--wy', `${y}px`)

    const next = !on

    setOn(next)

    if (reduce) radius.set(next ? far : 0)
    else animate(radius, next ? far : 0, { duration: next ? 0.9 : 0.5, ease: [0.33, 0.05, 0.25, 1] })
  }

  return (
    <section ref={ref} className={`la la-urgent la-urgent2 ${on ? 'is-on' : ''}`}>
      <div ref={grayRef} className='la-urgent-gray' aria-hidden />
      <div className='la-wrap'>
        <div>
          <h2>Every month you wait, the gap gets wider.</h2>
          <p>
            Bigger companies are pulling ahead on AI, platforms change the rules for creators without warning, and the 2030
            encryption deadline doesn’t move. One readiness review shows what’s classical, what’s exposed, and what to
            switch on first.
          </p>
          <figure className='la-diverge' aria-label='Firms with 20 or more staff increased AI use while smaller firms stayed flat'>
            <svg viewBox='0 0 400 150'>
              <line x1='0' y1='130' x2='400' y2='130' className='la-dv-axis' />
              <motion.path d='M10 112 C120 108 220 80 360 36' className='la-dv-big' style={reduce ? undefined : { pathLength: draw }} />
              <motion.path d='M10 116 C120 116 220 114 360 112' className='la-dv-small' style={reduce ? undefined : { pathLength: draw }} />
              <text x='366' y='40' className='la-dv-l big'>20+ staff</text>
              <text x='366' y='116' className='la-dv-l'>Smaller</text>
              <text x='10' y='146' className='la-dv-t'>Dec 2025</text>
              <text x='300' y='146' className='la-dv-t'>May 2026</text>
            </svg>
            <figcaption>The shape of the Census Bureau’s finding: AI use grew at firms with 20 or more staff and stayed flat at smaller ones. Illustrative, not to scale.</figcaption>
          </figure>
        </div>
        <div className='la-urgent-cta2'>
          <button ref={switchRef} type='button' role='switch' aria-checked={on} className='la-bigswitch' onClick={handleFlip}>
            <span className='la-bigswitch-track'>
              <span className='la-bigswitch-knob' />
            </span>
            <span className='la-bigswitch-label'>{on ? 'Switched on' : 'Flip the switch'}</span>
          </button>
          <motion.div className='la-urgent-links' initial={false} animate={on ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }} transition={{ duration: 0.45, delay: on ? 0.5 : 0 }}>
            <a href='#contact' className='la-btn' tabIndex={on ? 0 : -1}>Book a readiness review</a>
            <a href='#check' className='la-btn-ghost' tabIndex={on ? 0 : -1}>Check your risk</a>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
