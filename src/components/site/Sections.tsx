'use client'

import { useState } from 'react'
import type { FormEvent } from 'react'
import './site.css'
import { SealStamp } from './Seals'
import type { Seal } from './Seals'
import { SEAL_VIOLET } from '@/components/ui/provably'
import { BOOKING_API, BOOKING_PREVIEW, BOOKING_URL } from './booking'
import BookingCalendar from './BookingCalendar'
import { BookingLauncher } from './BookingFlow'
import { ChoiceSelect } from './ChoiceSelect'
import { BriefcaseIcon, ChevronDownIcon, PaletteIcon } from 'lucide-react'

/* ---------------------------------------------------------------------------------------------------------------
 * 8. Book: the one call to action, a short FAQ, and the form that gets sealed when it is sent
 * ------------------------------------------------------------------------------------------------------------- */

const GF = 'https://docs.google.com/forms/d/e/1FAIpQLScFvUIDUs-N8ShhJdJimUnH40N0WrHHO4R5xG7nUU-f9FV7Nw/formResponse'

// The form's "Project type" question predates these options, so each is sent as its closest old answer
// and the exact choice is added to the front of the message
const TYPES: Record<string, string> = {
  'Brand and marketing': 'Social media tooling',
  'Creative Link: find creators for my brand': 'Social media tooling',
  'Creative Link: join as a creator': 'Something else',
  'Business systems, integrations and AI': 'Platform integration',
  'Security and data protection': 'Technical consulting',
  'Something else': 'Something else'
}

const SENT_SEAL: Seal = {
  key: 'quantum',
  top: 'SWITCHED ON',
  bottom: 'LINEAR ARC CREATIVE',
  name: 'Switched on',
  text: '',
  stream: '',
  palette: SEAL_VIOLET,
  tint: 'var(--lilac)',
  ink: 'var(--lilac-ink)'
}

const REQUIRED = [
  { id: 'name', c: '#5b97f8' },
  { id: 'email', c: '#34b07b' },
  { id: 'type', c: '#f0a43a' },
  { id: 'msg', c: '#ee6c98' }
]

// The two sides of the studio, each with its own questions: visitors pick theirs and see only what applies
type Side = 'creative' | 'business'
const SIDES: { id: Side; label: string; sub: string; Icon: typeof PaletteIcon; lede: string; faq: { q: string; a: string }[] }[] = [
  {
    id: 'creative',
    label: 'Brands & creators',
    sub: 'Forward-deployed creatives',
    Icon: PaletteIcon,
    lede: 'Tell us what you’re launching or what you make. Pick a time and you’ll get a calendar invite with a video link straight away, or send us a message instead.',
    faq: [
      {
        q: 'What does forward-deployed creative mean?',
        a: 'We work alongside your team, inside your brand: we learn your voice and audience, then make and run the brand, content and creator work with you, rather than handing over a deck from a distance.'
      },
      {
        q: 'What is Creative Link?',
        a: 'Our way of matching brands with the right creators. Tell us what you’re launching and who you want to reach; we hand-pick a shortlist of creators who fit, help agree the terms, and can run the campaign so you can see what it delivered.'
      },
      {
        q: 'I’m a creator. How do I join?',
        a: 'Book a call or send a message and choose “Creative Link: join as a creator”. Tell us your channels, audience and rates. A person reviews every creator before any brand sees them.'
      },
      {
        q: 'What can you build for my brand?',
        a: 'Your website or shop, a content system that turns one video into many posts, and AI tools set up in your voice. We start with whatever makes the biggest difference first.'
      },
      {
        q: 'Who owns the content and accounts?',
        a: 'You do. Accounts, files and anything we build are yours, and you’re never locked in to us.'
      }
    ]
  },
  {
    id: 'business',
    label: 'Entrepreneurs & businesses',
    sub: 'Forward-deployed engineers',
    Icon: BriefcaseIcon,
    lede: 'Tell us about the tools, accounts and data you run on. Pick a time and you’ll get a calendar invite with a video link straight away, or send us a message instead.',
    faq: [
      {
        q: 'What does forward-deployed engineering mean?',
        a: 'We work inside your business, not from a distance: we learn how you run, build and connect the systems with your team in the tools you already use, and hand everything over documented.'
      },
      {
        q: 'What is a roadmap review?',
        a: 'A 30-minute call where we look at the tools, accounts and data you rely on, then give you a short plan: what to switch on first, where AI will actually save you time, and what needs securing.'
      },
      {
        q: 'What can you set up for my business?',
        a: 'AI on your own documents, inbox and follow-ups, the tools you already pay for connected to each other, old systems moved to Google Workspace, and your accounts secured.'
      },
      {
        q: 'Do I need to understand AI first?',
        a: 'No. That’s our job. We explain everything in plain English and only recommend what fits how you already work.'
      },
      {
        q: 'Will I be locked in to you?',
        a: 'No. You own the accounts, the code and the documentation, and we train you to run it.'
      },
      {
        q: 'Do I really need to think about quantum computers?',
        a: 'If your data has to stay private for years, yes. Attackers can copy it now and read it later. For most people it’s a few settings; for businesses it’s a planned upgrade.'
      }
    ]
  }
]

// Four arcs, one per required field, that fill in as the form is completed
function ReadyRing({ ready }: { ready: Record<string, boolean> }) {
  const done = REQUIRED.filter(f => ready[f.id]).length
  const R = 18
  const C = 2 * Math.PI * R
  const seg = C / 4

  return (
    <span className='la-ring' aria-live='polite'>
      <svg viewBox='0 0 44 44' aria-hidden>
        <circle cx='22' cy='22' r={R} className='la-ring-bg' />
        {REQUIRED.map((f, i) => (
          <circle
            key={f.id}
            cx='22'
            cy='22'
            r={R}
            className='la-ring-seg'
            stroke={f.c}
            strokeDasharray={`${ready[f.id] ? seg - 3 : 0} ${C}`}
            strokeDashoffset={-i * seg}
            transform='rotate(-90 22 22)'
          />
        ))}
      </svg>
      <span>{done === 4 ? 'Ready to send' : `${done} of 4 ready`}</span>
    </span>
  )
}

export function Book() {
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [mode, setMode] = useState<'book' | 'message'>(BOOKING_URL ? 'book' : 'message')
  const [ready, setReady] = useState<Record<string, boolean>>({})
  const [side, setSide] = useState<Side>('creative')
  const current = SIDES.find(x => x.id === side) ?? SIDES[0]

  const handleInput = (event: FormEvent<HTMLFormElement>) => {
    const form = event.currentTarget
    const next: Record<string, boolean> = {}

    REQUIRED.forEach(f => {
      const el = form.elements.namedItem(f.id) as HTMLInputElement | null

      next[f.id] = !!el && el.value.trim() !== '' && el.checkValidity()
    })
    setReady(next)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const form = event.currentTarget

    if (!form.checkValidity()) {
      form.reportValidity()

      return
    }

    const data = new FormData(form)
    const get = (k: string) => String(data.get(k) ?? '')

    // Spam trap: people never see or fill the "website" field, bots usually do. Show the thank-you and send nothing.
    if (get('website')) {
      setState('sent')

      return
    }
    const clean = (v: string) => v.replace(/[\r\n]+/g, ' ').trim()
    const params = new URLSearchParams()

    params.append('entry.331292761', clean(get('name')))
    params.append('entry.82473698', clean(get('email')))
    params.append('entry.1917180276', clean(get('company')))
    params.append('entry.937947895', TYPES[get('type')] ?? 'Something else')
    params.append('entry.1449458816', `[${get('type')}] ${get('msg').trim()}`)

    setState('sending')

    try {
      await fetch(GF, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
        body: params.toString()
      })
      setState('sent')
    } catch {
      setState('error')
    }
  }

  return (
    <section className='la la-band la-sky' id='contact'>
      <div className='la-wrap la-contact'>
        <div>
          <div className='la-glass'>
            <h2>Review your roadmap.</h2>
            <p className='la-lede'>
              {BOOKING_URL ? current.lede : 'Tell us who you are and what’s being thrown at you. We’ll reply within 1 to 2 business days with a time and a clear quote.'}
            </p>
          </div>
          <p className='la-side-q'>Who is this for?</p>
          <div className='la-sides' role='tablist' aria-label='Who is this for?' style={{ '--i': SIDES.findIndex(x => x.id === side) } as React.CSSProperties}>
            <span className='la-sides-pill' aria-hidden />
            {SIDES.map(({ id, label, sub, Icon }) => (
              <button key={id} type='button' role='tab' id={'side-' + id} aria-selected={side === id} aria-controls='side-faq' className={side === id ? 'on' : ''} onClick={() => setSide(id)}>
                <Icon aria-hidden />
                <span>
                  <b>{label}</b>
                  <small>{sub}</small>
                </span>
              </button>
            ))}
          </div>
          <div className='la-faq' id='side-faq' role='tabpanel' aria-labelledby={'side-' + side} key={side}>
            {current.faq.map(f => (
              <details key={f.q}>
                <summary>
                  {f.q}
                  <ChevronDownIcon aria-hidden />
                </summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
          <p className='la-info'>
            <span><b>Email</b> team@lineararccreative.com</span>
            <span><b>Studio</b> Los Angeles, California</span>
          </p>
        </div>
        <div className='la-book-col'>
        {BOOKING_URL && (
          <div className='la-book-tabs' role='tablist' aria-label='How to get in touch'>
            <button type='button' role='tab' aria-selected={mode === 'book'} className={mode === 'book' ? 'on' : ''} onClick={() => setMode('book')}>
              Pick a time
            </button>
            <button type='button' role='tab' aria-selected={mode === 'message'} className={mode === 'message' ? 'on' : ''} onClick={() => setMode('message')}>
              Send a message
            </button>
          </div>
        )}
        {BOOKING_URL && mode === 'book' ? (
          BOOKING_API || BOOKING_PREVIEW ? <BookingCalendar /> : <BookingLauncher />
        ) : state === 'sent' ? (
          <div className='la-ok la-ok2' role='status'>
            <SealStamp seal={SENT_SEAL} size={120} tilt={-8} />
            <div>
              <h3>Request sent. Consider it switched on.</h3>
              <p>We’ll reply within 1 to 2 business days.</p>
            </div>
          </div>
        ) : (
          <form className='la-form' noValidate onSubmit={handleSubmit} onInput={handleInput} onChange={handleInput}>
            <div className='la-hp' aria-hidden='true'>
              <label htmlFor='website'>Website</label>
              <input id='website' name='website' tabIndex={-1} autoComplete='off' />
            </div>
            <div className='la-f'>
              <label htmlFor='name'>Name</label>
              <input id='name' name='name' autoComplete='name' maxLength={120} required />
            </div>
            <div className='la-f'>
              <label htmlFor='email'>Email</label>
              <input id='email' name='email' type='email' autoComplete='email' maxLength={200} required />
            </div>
            <div className='la-f'>
              <label htmlFor='company'>Company (optional)</label>
              <input id='company' name='company' autoComplete='organization' maxLength={160} />
            </div>
            <div className='la-f w'>
              <label htmlFor='type' id='type-label'>Area of inquiry</label>
              <ChoiceSelect id='type' name='type' options={Object.keys(TYPES)} />
            </div>
            <div className='la-f w'>
              <label htmlFor='msg'>Tell us about it</label>
              <textarea id='msg' name='msg' maxLength={4000} required />
            </div>
            <div className='la-form-foot'>
              <button className='la-btn' type='submit' disabled={state === 'sending'}>
                {state === 'sending' ? 'Sending…' : 'Send request'}
              </button>
              <ReadyRing ready={ready} />
            </div>
            <p className={`la-msg ${state === 'error' ? 'err' : ''}`}>
              {state === 'error'
                ? 'The request did not go through. Try again, or email team@lineararccreative.com.'
                : 'Your details go only to our team.'}
            </p>
          </form>
        )}
        </div>
      </div>
    </section>
  )
}
