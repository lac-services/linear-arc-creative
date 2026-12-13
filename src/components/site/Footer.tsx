/* ---------------------------------------------------------------------------------------------------------------
 * The footer, in the header's language: a dark-glass panel with a faint star haze and the aurora line along its
 * top edge. Mark, name and line on the left; the page links as a glass rail; email as a pill. The notes stay
 * tucked in a fold so the footnote is one tap away without taking room.
 * ------------------------------------------------------------------------------------------------------------- */

import { MailIcon } from 'lucide-react'

const SITE = [
  { label: 'Creative', href: '#creative' },
  { label: 'Your stack', href: '#stack' },
  { label: 'AI models', href: '#models' },
  { label: 'Why now', href: '#why' }
]

export default function Footer() {
  return (
    <footer className='la-foot'>
      <div className='la-foot-pod'>
        <span className='la-pod-haze' aria-hidden />
        <span className='la-foot-aurora' aria-hidden />
        <div className='la-foot-row'>
          <a href='#top' className='la-foot-brand'>
            <svg viewBox='150 150 760 640' aria-hidden>
              <defs>
                <linearGradient id='la-foot-g' x1='0' y1='0' x2='1' y2='1'>
                  <stop stopColor='#D9CCFF' />
                  <stop offset='1' stopColor='#8B5CF6' />
                </linearGradient>
              </defs>
              <path d='M265 705A300 300 0 0 1 741 456' fill='none' stroke='url(#la-foot-g)' strokeWidth='58' strokeLinecap='round' />
              <line x1='512' y1='718' x2='862' y2='298' stroke='url(#la-foot-g)' strokeWidth='44' strokeLinecap='round' />
              <circle cx='600' cy='230' r='44' fill='#fff' />
            </svg>
            <span className='la-foot-name'>
              <span className='la-word'>
                LINEAR ARC <span>CREATIVE</span>
              </span>
              <small>Engineering what comes next.</small>
              <span className='sr-only'>Back to top</span>
            </span>
          </a>
          <nav aria-label='Footer' className='la-foot-rail'>
            {SITE.map(l => (
              <a key={l.href} href={l.href}>
                {l.label}
              </a>
            ))}
          </nav>
          <a className='la-foot-mail' href='mailto:team@lineararccreative.com'>
            <MailIcon aria-hidden />
            team@lineararccreative.com
          </a>
        </div>
        <div className='la-foot-row la-foot-small'>
          <span>© 2026 Linear Arc Creative · Los Angeles</span>
          <details className='la-notes' id='notes'>
            <summary>Notes</summary>
            <ol>
              <li>
                By “digital consciousness” we mean the connected version of you or your business: your accounts, data,
                tools and AI assistants working together, set up properly and protected. It’s a way of describing that,
                not a claim that AI is conscious.
              </li>
              <li>Examples marked “sample” or “illustrative” show the kind of work we do. They are not client results.</li>
            </ol>
          </details>
        </div>
      </div>
    </footer>
  )
}
