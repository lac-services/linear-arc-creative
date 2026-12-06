'use client'

import { useEffect, useState } from 'react'
import { MenuIcon, XIcon } from 'lucide-react'

/* ---------------------------------------------------------------------------------------------------------------
 * The one menu: sticky at the top of every screen, with the one call to action always in reach
 * ------------------------------------------------------------------------------------------------------------- */

export const CTA = { label: 'Schedule a chat', href: '#contact' }

const LINKS = [
  { label: 'Your stack', href: '#stack' },
  { label: 'Why now', href: '#why' },
  { label: 'Security', href: '#safe' }
]

const Mark = () => (
  <svg viewBox='150 150 760 640' className='la-nav-mark' aria-hidden>
    <defs>
      <linearGradient id='la-nav-pg' x1='0' y1='0' x2='1' y2='1'>
        <stop stopColor='#B9A3FF' />
        <stop offset='1' stopColor='#6D28D9' />
      </linearGradient>
    </defs>
    <path d='M265 705A300 300 0 0 1 741 456' fill='none' stroke='url(#la-nav-pg)' strokeWidth='58' strokeLinecap='round' />
    <line x1='512' y1='718' x2='862' y2='298' stroke='url(#la-nav-pg)' strokeWidth='44' strokeLinecap='round' />
    <circle cx='600' cy='230' r='44' fill='#14151f' />
  </svg>
)

export default function SiteNav() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)

    window.addEventListener('scroll', onScroll, { passive: true })

    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return

    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)

    window.addEventListener('keydown', onKey)

    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header className={`la-nav ${scrolled || open ? 'solid' : ''}`}>
      <div className='la-nav-in'>
        <a href='#top' className='la-nav-brand' aria-label='Linear Arc Creative, home'>
          <Mark />
          <span className='la-word'>
            LINEAR ARC <span>CREATIVE</span>
          </span>
        </a>
        <nav aria-label='Main' className='la-nav-links'>
          {LINKS.map(l => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>
        <a href={CTA.href} className='la-btn la-nav-cta'>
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
            <a key={l.href} href={l.href} onClick={() => setOpen(false)}>
              {l.label}
            </a>
          ))}
          <a href={CTA.href} className='la-btn' onClick={() => setOpen(false)}>
            {CTA.label}
          </a>
        </nav>
      )}
    </header>
  )
}
