'use client'

import { useEffect, useRef, useState } from 'react'
import {
  ArrowRightIcon,
  CalendarClockIcon,
  LayersIcon,
  MailIcon,
  MenuIcon,
  PaletteIcon,
  SparklesIcon,
  TrendingUpIcon,
  XIcon
} from 'lucide-react'

/* ---------------------------------------------------------------------------------------------------------------
 * The one menu: a glass capsule pinned at the top of every screen. A lens glides to the section you are reading,
 * an aurora line fills as you scroll, and the one call to action is always in reach.
 * ------------------------------------------------------------------------------------------------------------- */

export const CTA = { label: 'Schedule a chat', href: '#contact' }

// The phone menu: each section with its own icon and line, so the menu reads like a map of the page
const MEGA = [
  { href: '#creative', label: 'Creative', line: 'Brand, Creative Link and your creative crew.', Icon: PaletteIcon },
  { href: '#stack', label: 'Your stack', line: 'Five layers, one system you own.', Icon: LayersIcon },
  { href: '#models', label: 'AI models', line: 'Every major AI model, on call for you.', Icon: SparklesIcon },
  { href: '#why', label: 'Why now', line: 'Too much tech, thrown at you all at once.', Icon: TrendingUpIcon }
]

const LINKS = [
  { label: 'Creative', href: '#creative' },
  { label: 'Your stack', href: '#stack' },
  { label: 'AI models', href: '#models' },
  { label: 'Why now', href: '#why' }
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
  const megaRef = useRef<HTMLDivElement>(null)
  const menuBtnRef = useRef<HTMLButtonElement>(null)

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

  // Phone menu: Esc closes it, focus moves in and comes back to the button (the scrim keeps the page behind out of reach)
  useEffect(() => {
    if (!open) return

    const btn = menuBtnRef.current
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    const onResize = () => window.innerWidth > 1080 && setOpen(false)

    megaRef.current?.querySelector<HTMLElement>('a, button')?.focus({ preventScroll: true })
    window.addEventListener('keydown', onKey)
    window.addEventListener('resize', onResize)

    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', onResize)
      btn?.focus({ preventScroll: true })
    }
  }, [open])

  return (
    <header className='la-nav' data-open={open ? '' : undefined}>
      {open && <button type='button' className='la-mega-scrim' aria-label='Close menu' tabIndex={-1} onClick={() => setOpen(false)} />}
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
          <a href={CTA.href} className='la-nav-cta' aria-label={CTA.label}>
            <span className='la-orb' aria-hidden />
            <CalendarClockIcon className='la-cta-ico' aria-hidden />
            <span className='la-cta-text'>{CTA.label}</span>
          </a>
          <button
            ref={menuBtnRef}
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
          <div id='la-mobile-menu' className='la-mega' ref={megaRef}>
            <nav aria-label='Main' className='la-mega-grid'>
              {MEGA.map(({ href, label, line, Icon }, i) => (
                <a
                  key={href}
                  href={href}
                  className='la-mega-card'
                  style={{ ['--d' as string]: `${i * 45}ms` }}
                  aria-current={active === href ? 'location' : undefined}
                  onClick={() => setOpen(false)}
                >
                  <span className='la-mega-ico' aria-hidden>
                    <Icon />
                  </span>
                  <span className='la-mega-text'>
                    <b>{label}</b>
                    <small>{line}</small>
                  </span>
                  <ArrowRightIcon className='la-mega-go' aria-hidden />
                </a>
              ))}
            </nav>
            <div className='la-mega-cta' style={{ ['--d' as string]: '200ms' }}>
              <p>
                <b>Review your roadmap</b>
                <small>30 minutes on Google Meet. No prep needed.</small>
              </p>
              <div className='la-mega-actions'>
                <button
                  type='button'
                  className='la-mega-book'
                  onClick={() => {
                    setOpen(false)
                    window.dispatchEvent(new Event('la:book'))
                  }}
                >
                  <CalendarClockIcon aria-hidden />
                  Schedule a chat
                </button>
                <a className='la-mega-mail' href='mailto:team@lineararccreative.com' onClick={() => setOpen(false)}>
                  <MailIcon aria-hidden />
                  Email us
                </a>
              </div>
            </div>
          </div>
        )}
        <span className='la-aurora' ref={barRef} aria-hidden />
      </div>
    </header>
  )
}
