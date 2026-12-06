/* ---------------------------------------------------------------------------------------------------------------
 * The footer: one thin deep violet bar. Mark and name, the page links and email, and the notes tucked
 * into a small fold so the footnote stays one tap away without taking room.
 * ------------------------------------------------------------------------------------------------------------- */

const SITE = [
  { label: 'Your stack', href: '#stack' },
  { label: 'Why now', href: '#why' },
  { label: 'Security', href: '#safe' }
]

export default function Footer() {
  return (
    <footer className='la-foot'>
      <div className='la-wrap la-foot-row'>
        <a href='#top' className='la-foot-brand' aria-label='Linear Arc Creative, back to top'>
          <svg viewBox='150 150 760 640' aria-hidden>
            <path d='M265 705A300 300 0 0 1 741 456' fill='none' stroke='#c4b5fd' strokeWidth='64' strokeLinecap='round' />
            <line x1='512' y1='718' x2='862' y2='298' stroke='#c4b5fd' strokeWidth='50' strokeLinecap='round' />
            <circle cx='600' cy='230' r='50' fill='#fff' />
          </svg>
          <span className='la-word'>
            LINEAR ARC <span>CREATIVE</span>
          </span>
        </a>
        <nav aria-label='Footer'>
          {SITE.map(l => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
          <a href='mailto:team@lineararccreative.com'>team@lineararccreative.com</a>
        </nav>
      </div>
      <div className='la-wrap la-foot-row la-foot-small'>
        <span>© 2026 Linear Arc Creative, Los Angeles. Engineering what comes next.</span>
        <details className='la-notes' id='notes'>
          <summary>Notes</summary>
          <ol>
            <li>
              By “digital consciousness” we mean the connected version of you or your business: your accounts, data, tools
              and AI assistants working together, set up properly and protected. It’s a way of describing that, not a claim
              that AI is conscious.
            </li>
            <li>Examples marked “sample” or “illustrative” show the kind of work we do. They are not client results.</li>
          </ol>
        </details>
      </div>
    </footer>
  )
}
