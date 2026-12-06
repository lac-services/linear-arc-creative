/* ---------------------------------------------------------------------------------------------------------------
 * What you need, what we do: the problem in the visitor's own words on the left, the practice that answers it
 * on the right. The science stays behind the scenes; the page speaks plainly.
 * ------------------------------------------------------------------------------------------------------------- */

const NEEDS = [
  { need: 'My digital life is scattered.', what: 'Digital architecture', how: 'One clear setup for your accounts, files and tools.', tone: 'sky' },
  { need: 'I don’t understand AI.', what: 'AI readiness', how: 'The few AI tools that fit you, set up and explained.', tone: 'lav' },
  { need: 'I want to protect my business.', what: 'Security and resilience', how: 'Accounts locked down, backups in place, ready for post-quantum.', tone: 'rose' },
  { need: 'I need to grow my brand.', what: 'Creative intelligence', how: 'Brand, content and websites, made faster with AI.', tone: 'butter' },
  { need: 'I need technology that works.', what: 'Systems engineering', how: 'Software, sites and automations, built properly.', tone: 'mint' },
  { need: 'I can’t maintain everything myself.', what: 'Managed technology', how: 'We monitor, update and fix it, so you don’t have to.', tone: 'sky' },
  { need: 'I want to be ready for what’s next.', what: 'Emerging technology advice', how: 'Plain advice on what’s coming and when to act.', tone: 'lav' }
]

export default function Needs() {
  return (
    <section className='la la-band' id='needs'>
      <div className='la-wrap'>
        <h2>What you need, what we do.</h2>
        <p className='la-lede'>The technology behind it is complicated. Working with us isn’t.</p>
        <ul className='la-needs'>
          {NEEDS.map(n => (
            <li key={n.what} className={`t-${n.tone}`}>
              <p className='la-need'>“{n.need}”</p>
              <span className='la-need-link' aria-hidden />
              <div className='la-need-what'>
                <h3>{n.what}</h3>
                <p>{n.how}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
