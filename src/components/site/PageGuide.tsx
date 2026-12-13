'use client'

import { useEffect, useState } from 'react'
import { ArrowUpIcon, ListIcon, XIcon } from 'lucide-react'

/* ---------------------------------------------------------------------------------------------------------------
 * "On this page", carried over from the LAC platform's article jumper: once the reader is past the hero, a small
 * round button at the foot of the screen shows how far down the page they are; a tap opens the list of sections.
 * Roadmap Review sits in the middle of the same row, back to top on the right.
 * ------------------------------------------------------------------------------------------------------------- */

const SECTIONS = [
  { id: 'creative', label: 'Creative' },
  { id: 'stack', label: 'Your stack' },
  { id: 'models', label: 'Every AI model, on call' },
  { id: 'why', label: 'Why now' },
  { id: 'contact', label: 'Schedule a chat' }
]

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

const jumpTo = (id: string) => {
  const el = document.getElementById(id)

  if (!el) return

  el.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' })
  history.replaceState(null, '', `#${id}`)
  if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1')
  el.focus({ preventScroll: true })
}

export default function PageGuide() {
  const [on, setOn] = useState(-1)
  const [show, setShow] = useState(false)
  const [open, setOpen] = useState(false)
  const [pct, setPct] = useState(0)

  useEffect(() => {
    let raf = 0

    const read = () => {
      raf = 0
      const line = Math.max(150, window.innerHeight * 0.35)
      let cur = -1

      SECTIONS.forEach((s, i) => {
        const el = document.getElementById(s.id)

        if (el && el.getBoundingClientRect().top < line) cur = i
      })
      setOn(cur)

      const max = document.documentElement.scrollHeight - window.innerHeight

      setPct(max > 0 ? Math.round(Math.min(1, window.scrollY / max) * 100) : 0)
      setShow(window.scrollY > window.innerHeight * 0.45)
    }

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(read)
    }

    read()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)

    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  useEffect(() => {
    if (!open) return

    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)

    document.addEventListener('keydown', onKey)

    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  const visible = show || open

  const toTop = () => {
    setOpen(false)
    window.scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' })
    history.replaceState(null, '', location.pathname)
    document.querySelector<HTMLElement>('.la-nav-brand')?.focus({ preventScroll: true })
  }

  return (
    <aside className='la-guide' aria-label='Page shortcuts' data-show={visible ? '' : undefined} data-open={open ? '' : undefined}>
      {open && <button type='button' className='la-guide-scrim' aria-label='Close the list' tabIndex={-1} onClick={() => setOpen(false)} />}
      {open && (
        <div className='la-guide-sheet' role='dialog' aria-label='On this page'>
          <p className='la-guide-head'>On this page</p>
          <ol>
            {SECTIONS.map((s, i) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  aria-current={i === on ? 'location' : undefined}
                  onClick={e => {
                    e.preventDefault()
                    setOpen(false)
                    jumpTo(s.id)
                  }}
                >
                  <span>{String(i + 1).padStart(2, '0')}</span>
                  {s.label}
                </a>
              </li>
            ))}
          </ol>
        </div>
      )}
      {/* One row at the foot of the screen: section list on the left, Roadmap Review in the middle, back to top on the right */}
      <div className='la-dock'>
        <button
          type='button'
          className='la-guide-pill'
          aria-expanded={open}
          aria-label={`On this page${on >= 0 ? `, now reading ${SECTIONS[on].label}` : ''}, ${pct}% through`}
          title={on >= 0 ? SECTIONS[on].label : 'On this page'}
          tabIndex={visible ? 0 : -1}
          onClick={() => setOpen(v => !v)}
          style={{ ['--pct' as string]: `${pct}%` }}
        >
          <span className='la-guide-ring' aria-hidden />
          {open ? <XIcon aria-hidden /> : <ListIcon aria-hidden />}
        </button>
        {/* Roadmap Review, always within reach (like the Lashings Player Hub pill on the LAC platform): opens the booking flow */}
        <a
          href='#contact'
          className='la-hub'
          tabIndex={visible ? 0 : -1}
          onClick={e => {
            e.preventDefault()
            setOpen(false)
            window.dispatchEvent(new Event('la:book'))
          }}
        >
          <span className='la-hub-mark' aria-hidden>
            <svg viewBox='150 150 760 640'>
              <path d='M265 705A300 300 0 0 1 741 456' fill='none' stroke='#fff' strokeWidth='64' strokeLinecap='round' />
              <line x1='512' y1='718' x2='862' y2='298' stroke='#fff' strokeWidth='50' strokeLinecap='round' />
              <circle cx='600' cy='230' r='50' fill='#67e8f9' />
            </svg>
          </span>
          <span className='la-hub-text'>
            <small>Linear Arc</small>Roadmap Review
          </span>
        </a>
        <button type='button' className='la-guide-top' aria-label='Back to top' tabIndex={visible ? 0 : -1} onClick={toTop}>
          <ArrowUpIcon aria-hidden strokeWidth={2.3} />
        </button>
      </div>
    </aside>
  )
}
