'use client'

import { useEffect } from 'react'

/**
 * Pauses every CSS animation inside a section while that section is off screen.
 * The hero's light pulses and the floating stack otherwise keep repainting the whole time you scroll past them.
 */
export default function OffscreenPause() {
  useEffect(() => {
    const sections = document.querySelectorAll<HTMLElement>('.cv-hero, #stack, main > section, main > .v2 > section, footer')

    if (!('IntersectionObserver' in window) || !sections.length) return

    const observer = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          const el = entry.target as HTMLElement

          if (entry.isIntersecting) delete el.dataset.offscreen
          else el.dataset.offscreen = ''
        }
      },
      { rootMargin: '200px 0px' }
    )

    sections.forEach(s => observer.observe(s))

    return () => observer.disconnect()
  }, [])

  return null
}
