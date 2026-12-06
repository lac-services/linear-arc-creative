'use client'

import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'
import { motion, useInView, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'
import { Scramble } from './fx'
import { CredentialSeal, CredentialTick } from '@/components/ui/provably'

/* ---------------------------------------------------------------------------------------------------------------
 * A stack of cards in the hero's style: it takes turns on its own while on screen, and can be dragged aside or
 * flipped with the arrow keys. The top card is thrown off and tucks in at the back while the next comes forward.
 * ------------------------------------------------------------------------------------------------------------- */

export type StackItem = {
  id: string
  kicker: string
  title: string
  sub: string
  subStrong: string
  chips: string[]
  status: string
  accent: string
  icon: ReactNode
}

const SPRING = { type: 'spring' as const, stiffness: 170, damping: 19 }

function StackCard({
  item,
  place,
  count,
  unit,
  flying,
  onThrow,
  onKey,
  onLanded
}: {
  item: StackItem
  place: number
  count: number
  unit: number
  flying: 1 | -1 | null
  onThrow: (dir: 1 | -1) => void
  onKey: (event: KeyboardEvent<HTMLButtonElement>) => void
  onLanded: () => void
}) {
  const x = useMotionValue(0)
  const lean = useTransform(x, [-240, 0, 240], [-10, 0, 10])
  const isTop = place === 0
  const tilt = 4

  const pose = (p: number) => ({
    x: -0.75 * unit * p,
    y: 0.6 * unit * p,
    rotate: tilt + 4 * p,
    scale: 1 - 0.035 * p,
    zIndex: count - p
  })

  const back = pose(count - 1)

  // Thrown: arcs over the others and tucks in at the back
  const target = flying && !isTop
    ? {
        x: [null, 10 * unit * flying, back.x],
        y: [null, -1.4 * unit, back.y],
        rotate: [null, tilt + 16 * flying, back.rotate],
        scale: [null, 1.02, back.scale],
        zIndex: [count + 1, count + 1, 1]
      }
    : pose(place)

  const tint = `color-mix(in srgb, ${item.accent} 14%, white)`

  return (
    <motion.button
      type='button'
      tabIndex={isTop ? 0 : -1}
      aria-hidden={!isTop}
      inert={!isTop}
      aria-label={`${item.title}, ${item.sub} ${item.subStrong}. Drag or use the arrow keys for the next card`}
      aria-keyshortcuts='ArrowLeft ArrowRight'
      className='la-stack-card'
      style={{ x, rotateZ: lean, touchAction: 'pan-y' }}
      drag={isTop ? 'x' : false}
      dragSnapToOrigin
      dragElastic={0.5}
      dragMomentum={false}
      onDragEnd={(_, info) => {
        if (Math.abs(info.offset.x) > 70 || Math.abs(info.velocity.x) > 500) {
          onThrow(info.offset.x + info.velocity.x * 0.1 > 0 ? 1 : -1)
        }
      }}
      onKeyDown={onKey}
      initial={false}
      animate={{
        ...(target as object),
        boxShadow: isTop ? '0 26px 46px -22px rgba(91, 33, 182, 0.45)' : '0 10px 24px -18px rgba(91, 33, 182, 0.35)'
      }}
      transition={flying ? { duration: 0.5, times: [0, 0.4, 1], ease: [0.33, 0, 0.2, 1] } : SPRING}
      onAnimationComplete={onLanded}
    >
      <span className='la-stack-wash' style={{ background: `radial-gradient(120% 90% at 100% 0%, color-mix(in srgb, ${item.accent} 18%, transparent), transparent 62%)` }} />
      <span className='la-stack-frame' style={{ borderColor: `color-mix(in srgb, ${item.accent} 18%, transparent)` }} />
      <span className='la-stack-top'>
        <span className='la-stack-kicker'>
          <span className='la-stack-icon' style={{ background: tint, color: item.accent }}>{item.icon}</span>
          {item.kicker}
        </span>
        <span className='la-stack-status' style={{ background: tint, color: item.accent }}>{item.status}</span>
      </span>
      <span className='la-stack-title'>{item.title}</span>
      <span className='la-stack-sub'>
        {item.sub} <b>{item.subStrong}</b>
      </span>
      <span className='la-stack-foot'>
        <span className='la-stack-chips'>
          {item.chips.map(c => (
            <span key={c}>{c}</span>
          ))}
        </span>
        <span className='la-stack-seal' style={{ color: item.accent }}>
          <CredentialSeal className='la-abs' />
          <CredentialTick drawn className='la-abs' style={{ color: '#fff' }} />
        </span>
      </span>
    </motion.button>
  )
}

export default function CardStack({ items, label, every = 2.8, question }: { items: StackItem[]; label: string; every?: number; question?: string }) {
  const [top, setTop] = useState(0)
  const [flip, setFlip] = useState<{ card: number; dir: 1 | -1 } | null>(null)
  const [unit, setUnit] = useState(16)
  const wrapRef = useRef<HTMLDivElement>(null)
  const hovered = useRef(false)
  const stopped = useRef(false)
  const inView = useInView(wrapRef, { amount: 0.5 })
  const reduce = useReducedMotion()
  const count = items.length

  // The whole stack leans toward the pointer and a soft shine follows it across the top card
  const px = useMotionValue(0)
  const py = useMotionValue(0)
  const sx = useSpring(px, { stiffness: 120, damping: 16 })
  const sy = useSpring(py, { stiffness: 120, damping: 16 })
  const rotateY = useTransform(sx, v => v * 10)
  const rotateX = useTransform(sy, v => v * -8)
  const shineX = useTransform(sx, v => `${50 + v * 45}%`)
  const shineY = useTransform(sy, v => `${40 + v * 45}%`)

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== 'mouse') return

    const box = e.currentTarget.getBoundingClientRect()

    px.set(((e.clientX - box.left) / box.width - 0.5) * 2)
    py.set(((e.clientY - box.top) / box.height - 0.5) * 2)
  }

  // The stack is laid out from the card's em size, so it follows the card when the page resizes
  useEffect(() => {
    const wrap = wrapRef.current

    if (!wrap) return

    const observer = new ResizeObserver(() => setUnit(parseFloat(getComputedStyle(wrap).fontSize) || 16))

    observer.observe(wrap)

    return () => observer.disconnect()
  }, [])

  const cycle = (step: 1 | -1, dir: 1 | -1 = step) => {
    setFlip({ card: step === 1 ? top : (top - 1 + count) % count, dir })
    setTop(t => (t + step + count) % count)
  }

  // Takes turns on its own while on screen, until the visitor flips a card themselves
  useEffect(() => {
    if (!inView || reduce) return

    const timer = window.setInterval(() => {
      if (stopped.current || hovered.current || document.hidden) return

      setFlip({ card: top, dir: 1 })
      setTop(t => (t + 1) % count)
    }, every * 1000)

    return () => window.clearInterval(timer)
  }, [inView, reduce, every, count, top])

  const handleKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return

    event.preventDefault()
    stopped.current = true
    cycle(event.key === 'ArrowRight' ? 1 : -1)
  }

  return (
    <div className='la-stack-stage' onPointerMove={handleMove} onPointerLeave={() => { px.set(0); py.set(0) }}>
      {question && (
        <div className='la-stack-q'>
          <span>Same question, every model</span>
          <p>{question}</p>
        </div>
      )}
      <motion.div style={{ rotateX, rotateY, transformPerspective: 900 }} className='la-stack-tilt'>
        <div
          ref={wrapRef}
          className='la-stack'
          role='group'
          aria-label={label}
          onPointerEnter={() => (hovered.current = true)}
          onPointerLeave={() => (hovered.current = false)}
        >
          {items.map((item, index) => (
            <StackCard
              key={item.id}
              item={item}
              place={(index - top + count) % count}
              count={count}
              unit={unit}
              flying={flip?.card === index ? flip.dir : null}
              onThrow={dir => {
                stopped.current = true
                cycle(1, dir)
              }}
              onKey={handleKey}
              onLanded={() => flip?.card === index && setFlip(null)}
            />
          ))}
          <motion.span className='la-stack-shine' style={{ '--sx': shineX, '--sy': shineY } as unknown as React.CSSProperties} aria-hidden />
        </div>
      </motion.div>
      <p className='la-stack-now' aria-live='polite'>
        Now answering: <b><Scramble text={items[top].title} duration={500} /></b>
      </p>
    </div>
  )
}
