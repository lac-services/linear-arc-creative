'use client'

import { useEffect, useRef, useState } from 'react'
import { MenuIcon, XIcon } from 'lucide-react'

/* ---------------------------------------------------------------------------------------------------------------
 * The one menu: a glass capsule pinned at the top of every screen. A lens glides to the section you are reading,
 * an aurora line fills as you scroll, and the one call to action is always in reach.
 * ------------------------------------------------------------------------------------------------------------- */

export const CTA = { label: 'Schedule a chat', href: '#contact' }

const LINKS = [
  { label: 'Your stack', href: '#stack' },
  { label: 'AI models', href: '#models' },
  { label: 'Why now', href: '#why' },
  { label: 'Security', href: '#safe' }
]

const Mark = () => (
  <svg viewBox='150 150 760 640' className='la-nav-mark' aria-hidden>
    <defs>
      <linearGradient id='la-nav-pg' x1='0' y1='0' x2='1' y2='1'>
        <stop stopColor='#D9CCFF' />
        <stop offset='1' stopColor='#8B5CF6' />
      </linearGradient>
    </defs>
    <path d='M265 705A300 300 0 0 1 741 456' fill='none' stroke='url(#la-nav-pg)' strokeWidth='58' strokeLinecap='round' />
    <line x1='512' y1='718' x2='862' y2='298' stroke='url(#la-nav-pg)' strokeWidth='44' strokeLinecap='round' />
    <circle cx='600' cy='230' r='44' fill='#fff' />
  </svg>
)

export default function SiteNav() {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('')
  const [lens, setLens] = useState<{ x: number; w: number } | null>(null)
  const railRef = useRef<HTMLElement>(null)
  const barRef = useRef<HTMLSpanElement>(null)

  // Scroll progress, written straight to the aurora line (no re-render per frame)
  useEffect(() => {
    let frame = 0

    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight
        const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0

        barRef.current?.style.setProperty('--p', p.toFixed(4))
      })
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  // Which section is being read: the one crossing a line a third of the way down the screen
  useEffect(() => {
    const sections = LINKS.map(l => document.querySelector(l.href)).filter(Boolean) as Element[]

    if (!sections.length) return

    const seen = new Map<Element, boolean>()

    const io = new IntersectionObserver(
      entries => {
        entries.forEach(e => seen.set(e.target, e.isIntersecting))
        const hit = sections.find(s => seen.get(s))

        setActive(hit ? `#${hit.id}` : '')
      },
      { rootMargin: '-33% 0px -66% 0px' }
    )

    sections.forEach(s => io.observe(s))

    return () => io.disconnect()
  }, [])

  // Slide the lens under the active link
  useEffect(() => {
    const place = () => {
      const rail = railRef.current
      const link = active ? rail?.querySelector<HTMLAnchorElement>(`a[href='${active}']`) : null

      if (!rail || !link) return setLens(null)

      setLens({ x: link.offsetLeft, w: link.offsetWidth })
    }

    place()
    window.addEventListener('resize', place)

    return () => window.removeEventListener('resize', place)
  }, [active])

  useEffect(() => {
    if (!open) return

    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)

    window.addEventListener('keydown', onKey)

    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header className='la-nav'>
      <div className={`la-pod ${open ? 'open' : ''}`}>
        <span className='la-pod-haze' aria-hidden />
        <div className='la-nav-in'>
          <a href='#top' className='la-nav-brand' aria-label='Linear Arc Creative, home'>
            <Mark />
            <span className='la-word'>
              LINEAR ARC <span>CREATIVE</span>
            </span>
          </a>
          <nav aria-label='Main' className='la-nav-links' ref={railRef}>
            <span
              className='la-lens'
              aria-hidden
              style={lens ? { transform: `translateX(${lens.x}px)`, width: lens.w, opacity: 1 } : { opacity: 0 }}
            />
            {LINKS.map(l => (
              <a key={l.href} href={l.href} aria-current={active === l.href ? 'location' : undefined}>
                {l.label}
              </a>
            ))}
          </nav>
          <a href={CTA.href} className='la-nav-cta'>
            <span className='la-orb' aria-hidden />
            {CTA.label}
          </a>
          <button
            type='button'
            className='la-nav-menu'
            aria-expanded={open}
            aria-controls='la-mobile-menu'
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen(v => !v)}
          >
            {open ? <XIcon /> : <MenuIcon />}
          </button>
        </div>
        {open && (
          <nav id='la-mobile-menu' className='la-nav-sheet' aria-label='Main'>
            {LINKS.map(l => (
              <a
                key={l.href}
                href={l.href}
                aria-current={active === l.href ? 'location' : undefined}
                onClick={() => setOpen(false)}
              >
                {l.label}
              </a>
            ))}
          </nav>
        )}
        <span className='la-aurora' ref={barRef} aria-hidden />
      </div>
    </header>
  )
}
