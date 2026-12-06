'use client'

import { useEffect, useRef } from 'react'
import { useReduce } from '../site/fx'

/**
 * The same silhouette film, fixed behind the dark lower half, baked as a faint violet glow on ink.
 * It is clipped to the dark area, so the light version keeps showing above it. Each film only plays while its
 * part of the page is on screen.
 */
export default function V2Video() {
  const reduce = useReduce()
  const clipRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (reduce) return
    const clip = clipRef.current
    const dark = clip?.querySelector('video')
    const light = document.querySelector<HTMLVideoElement>('.la-hero-video video')
    const top = document.querySelectorAll('.cv-hero, #stack')

    if (!clip || !dark) return

    const play = (v: HTMLVideoElement | null | undefined, on: boolean) => {
      if (!v) return
      if (on) v.play().catch(() => {})
      else v.pause()
    }

    const seenTop = new Set<Element>()
    const topIo = new IntersectionObserver(entries => {
      entries.forEach(e => (e.isIntersecting ? seenTop.add(e.target) : seenTop.delete(e.target)))
      play(light, seenTop.size > 0)
    })
    const darkIo = new IntersectionObserver(([e]) => play(dark, e.isIntersecting))

    top.forEach(t => topIo.observe(t))
    darkIo.observe(clip)

    return () => {
      topIo.disconnect()
      darkIo.disconnect()
    }
  }, [reduce])

  return (
    <div className='v2-bgclip' ref={clipRef} aria-hidden>
      <div className='v2-video'>
        {reduce ? (
          // eslint-disable-next-line @next/next/no-img-element -- a plain decorative still
          <img src='media/lac-silhouette-dark.jpg' alt='' />
        ) : (
          <video src='media/lac-silhouette-dark.mp4' poster='media/lac-silhouette-dark.jpg' muted loop playsInline preload='metadata' />
        )}
      </div>
    </div>
  )
}
