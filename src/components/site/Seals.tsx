'use client'

import { useRef } from 'react'
import { motion, useInView, useReducedMotion } from 'motion/react'
import { CredentialWaxSeal } from '@/components/ui/provably'
import type { SealPalette } from '@/components/ui/provably'

/* ---------------------------------------------------------------------------------------------------------------
 * The wax stamp, pressed in as it scrolls into view (used when a request is sent)
 * ------------------------------------------------------------------------------------------------------------- */

export type Seal = {
  key: string
  top: string
  bottom: string
  name: string
  text: string
  stream: string
  palette: SealPalette
  tint: string
  ink: string
}

/**
 * One seal that waits, grey and lifted, until it scrolls into view, then is pressed in: it drops, squashes on
 * impact, springs back in colour and sends out a ring, the same stamp the hero uses
 */
export function SealStamp({ seal, size, delay = 0, tilt = -6 }: { seal: Seal; size: number; delay?: number; tilt?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.6 })
  const reduce = useReducedMotion()
  const pressed = inView || !!reduce

  return (
    <div ref={ref} className='la-stamp' style={{ width: size, height: size }}>
      <motion.div
        className='la-stamp-body'
        initial={reduce ? false : { opacity: 0.5, scale: 1.3, rotate: tilt - 14, filter: 'grayscale(1)' }}
        animate={
          pressed
            ? { opacity: 1, scale: reduce ? 1 : [1.3, 0.9, 1.04, 1], rotate: tilt, filter: 'grayscale(0)' }
            : undefined
        }
        transition={{ duration: 0.65, delay, times: [0, 0.55, 0.8, 1], ease: 'easeOut' }}
      >
        <CredentialWaxSeal top={seal.top} bottom={seal.bottom} palette={seal.palette} active={pressed} className='la-stamp-svg' />
      </motion.div>
      {pressed && !reduce && (
        <motion.span
          className='la-stamp-ring'
          style={{ borderColor: seal.palette.mid }}
          initial={{ scale: 0.7, opacity: 0.55 }}
          animate={{ scale: 1.35, opacity: 0 }}
          transition={{ duration: 0.9, delay: delay + 0.35, ease: [0.22, 1, 0.36, 1] }}
          aria-hidden
        />
      )}
    </div>
  )
}
