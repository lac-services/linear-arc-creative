'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { RefObject } from 'react'
import { animate, motion, useInView, useReducedMotion } from 'motion/react'
import { CredentialSeal, CredentialTick } from '@/components/ui/provably'

/* ---------------------------------------------------------------------------------------------------------------
 * Shared effects: one motion language for every section below the heroes
 * ------------------------------------------------------------------------------------------------------------- */

// One easing and three durations, used everywhere so every section moves the same way
export const EASE = [0.22, 1, 0.36, 1] as const
export const DUR = { quick: 0.35, base: 0.6, slow: 1.1 }

// True once the element has been on screen; heavy effects wait for this before they start
export const useSeen = (ref: RefObject<Element | null>, amount = 0.35) => useInView(ref, { once: true, amount })

// True while the element is on screen and the tab is visible, so loops pause when nobody is looking
export function useLive(ref: RefObject<Element | null>) {
  const onScreen = useInView(ref, { amount: 0.15 })
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const sync = () => setVisible(!document.hidden)

    document.addEventListener('visibilitychange', sync)

    return () => document.removeEventListener('visibilitychange', sync)
  }, [])

  return onScreen && visible
}

export const useReduce = () => !!useReducedMotion()

/** A number that counts up from 0 once `start` turns true (or when it first scrolls into view if no start is given) */
export function CountUp({ to, suffix = '', duration = 1.2, start }: { to: number; suffix?: string; duration?: number; start?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null)
  const seen = useSeen(ref, 0.6)
  const reduce = useReduce()
  const go = start ?? seen
  const [n, setN] = useState(0)

  useEffect(() => {
    if (!go || reduce) return

    const c = animate(0, to, { duration, ease: EASE, onUpdate: v => setN(Math.round(v)) })

    return () => c.stop()
  }, [go, to, duration, reduce])

  return <span ref={ref}>{`${reduce && go ? to : n}${suffix}`}</span>
}

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789#%&*+=<>/'

/**
 * Text that scrambles from one string into another, letter by letter, left to right. Screen readers get
 * the target text straight away.
 */
export function Scramble({ text, duration = 900 }: { text: string; duration?: number }) {
  const [shown, setShown] = useState(text)
  const prev = useRef(text)
  const reduce = useReduce()

  useEffect(() => {
    if (prev.current === text) return

    const from = prev.current

    prev.current = text

    if (reduce) return

    const start = performance.now()
    const len = Math.max(from.length, text.length)
    let raf = 0

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      const settled = Math.floor(t * len)
      let out = ''

      for (let i = 0; i < len; i++) {
        const target = text[i] ?? ''

        if (i < settled) out += target
        else if (target === ' ' || target === '') out += target
        else out += GLYPHS[(Math.random() * GLYPHS.length) | 0]
      }

      setShown(out)

      if (t < 1) raf = requestAnimationFrame(tick)
      else setShown(text)
    }

    raf = requestAnimationFrame(tick)

    return () => cancelAnimationFrame(raf)
  }, [text, duration, reduce])

  return (
    <>
      <span className='sr-only'>{text}</span>
      <span aria-hidden>{reduce ? text : shown}</span>
    </>
  )
}

/**
 * A small rosette seal that is pressed in: drops, squashes, springs back and sends out a ring. Pass `on` to
 * stamp it; turning it off lifts it away again.
 */
export function MiniSeal({ on, color, size = 28, delay = 0 }: { on: boolean; color: string; size?: number; delay?: number }) {
  const reduce = useReduce()

  return (
    <span className='la-mini-seal' style={{ width: size, height: size }} aria-hidden>
      <motion.span
        className='la-abs'
        style={{ color }}
        initial={false}
        animate={
          on
            ? { opacity: 1, scale: reduce ? 1 : [1.7, 0.88, 1.04, 1], rotate: reduce ? 0 : [-24, 0, 0, 0] }
            : { opacity: 0, scale: 1.5, rotate: -24 }
        }
        transition={{ duration: on ? 0.55 : 0.2, delay: on ? delay : 0, ease: 'easeOut' }}
      >
        <CredentialSeal className='la-abs' />
        <CredentialTick drawn={on} delay={delay + 0.25} className='la-abs' style={{ color: '#fff' }} />
      </motion.span>
      {on && !reduce && (
        <motion.span
          className='la-mini-ring'
          style={{ borderColor: color }}
          initial={{ scale: 0.6, opacity: 0.6 }}
          animate={{ scale: 1.7, opacity: 0 }}
          transition={{ duration: 0.8, delay: delay + 0.2, ease: EASE }}
        />
      )}
    </span>
  )
}

const noop = () => () => {}

/**
 * The current time, read only in the browser and refreshed every `everyMs`. The server and the first browser render
 * see null, so nothing that depends on today's date is frozen into the static build or causes a mismatch.
 */
export function useNow(everyMs = 60_000) {
  const bucket = useSyncExternalStore(
    everyMs > 0
      ? cb => {
          const t = window.setInterval(cb, everyMs)

          return () => window.clearInterval(t)
        }
      : noop,
    () => Math.floor(Date.now() / everyMs),
    () => null
  )

  return bucket === null ? null : new Date(bucket * everyMs)
}
