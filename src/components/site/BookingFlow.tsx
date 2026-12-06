'use client'

import { useEffect, useRef, useState } from 'react'

const ADVANCE_MS = 260
import { BOOKING_URL, bookingEmbedUrl } from './booking'

const NEEDS = [
  'Applied intelligence for enterprise operations',
  'Creator systems and audience infrastructure',
  'Personal digital strategy and literacy',
  'Information security and post-quantum readiness',
  'Bespoke systems engineering',
  'An inquiry beyond these domains'
]

const WINDOWS = [
  { day: 'Mon', time: '11:45 – 12:30' },
  { day: 'Tue', time: '12:30 – 1:00' },
  { day: 'Wed', time: '12:00 – 1:00' },
  { day: 'Thu', time: '11:45 – 12:30' }
]

const STEPS = ['Area of inquiry', 'What to expect', 'Pick a time']

export function BookingLauncher() {
  const [open, setOpen] = useState(false)

  return (
    <div className='la-bf-launch'>
      <p className='la-bf-kicker'>30 min · Google Meet</p>
      <h3>Book in three quick steps</h3>
      <p>Tell us what you need, see how the call works, then pick a time that suits you.</p>
      <ul className='la-bf-chips' aria-label='Weekly call times, Pacific time'>
        {WINDOWS.map(w => (
          <li key={w.day}>
            <b>{w.day}</b> {w.time}
          </li>
        ))}
      </ul>
      <button type='button' className='la-btn' onClick={() => setOpen(true)}>
        Start booking
      </button>
      <BookingFlow open={open} onClose={() => setOpen(false)} />
    </div>
  )
}

function BookingFlow({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const [step, setStep] = useState(0)
  const [need, setNeed] = useState('')
  const [tried, setTried] = useState(false)

  useEffect(() => {
    const d = ref.current

    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])

  const close = () => {
    onClose()
    setStep(0)
    setTried(false)
  }

  const next = () => {
    if (step === 0 && !need) {
      setTried(true)

      return
    }

    if (step === STEPS.length - 1) close()
    else setStep(step + 1)
  }

  return (
    <dialog
      ref={ref}
      className='la-bf'
      aria-label='Review your roadmap'
      onClose={close}
      onClick={e => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div className='la-bf-card'>
        <div className='la-bf-top'>
          <ol className='la-bf-dots' aria-label='Steps'>
            {STEPS.map((s, i) => (
              <li key={s}>
                <button
                  type='button'
                  className={i === step ? 'on' : i < step ? 'done' : ''}
                  aria-current={i === step ? 'step' : undefined}
                  aria-label={`Step ${i + 1}: ${s}`}
                  onClick={() => (i <= step || need ? setStep(i) : setTried(true))}
                >
                  {i + 1}
                </button>
              </li>
            ))}
          </ol>
          <button type='button' className='la-bf-x' aria-label='Close' onClick={close}>
            <svg viewBox='0 0 24 24' width='20' height='20' aria-hidden='true'>
              <path d='M6 6l12 12M18 6L6 18' stroke='currentColor' strokeWidth='2' strokeLinecap='round' />
            </svg>
          </button>
        </div>

        <p className='la-bf-eyebrow'>Review your roadmap</p>
        <h3 id='la-bf-title'>{STEPS[step]}</h3>

        {step === 0 && (
          <div className='la-bf-body'>
            <p>Choose the area closest to your inquiry. You can add detail when you book.</p>
            <div className='la-bf-opts' role='radiogroup' aria-label='Area of inquiry'>
              {NEEDS.map(n => (
                <button
                  key={n}
                  type='button'
                  role='radio'
                  aria-checked={need === n}
                  className={need === n ? 'on' : ''}
                  onClick={() => {
                    setNeed(n)
                    setTried(false)
                    window.setTimeout(() => setStep(1), ADVANCE_MS)
                  }}
                >
                  {n}
                </button>
              ))}
            </div>
            {tried && !need && <p className='la-bf-err'>Choose one to continue.</p>}
          </div>
        )}

        {step === 1 && (
          <div className='la-bf-body'>
            <p>
              A 30-minute video call on Google Meet. We look at where you are, what’s worth doing first, and what it
              would take. No prep needed.
            </p>
            <ul className='la-bf-list'>
              <li>The Meet link arrives by email as soon as you book.</li>
              <li>You’ll get a reminder the day before.</li>
              <li>Calls run on these days, Pacific time:</li>
            </ul>
            <ul className='la-bf-chips'>
              {WINDOWS.map(w => (
                <li key={w.day}>
                  <b>{w.day}</b> {w.time}
                </li>
              ))}
            </ul>
          </div>
        )}

        {step === 2 && (
          <div className='la-bf-body'>
            <p>
              Choose a time below. In “What do you need help with?”, mention <b>{need || 'what you need'}</b>.
            </p>
            <div className='la-bf-cal'>
              {open && <iframe src={bookingEmbedUrl(BOOKING_URL)} title='Pick a time for your roadmap review' />}
            </div>
            <a href={BOOKING_URL} target='_blank' rel='noopener noreferrer' className='la-bf-open'>
              Calendar not showing? Open it in a new tab
            </a>
          </div>
        )}

        <div className='la-bf-foot'>
          <button type='button' className='la-bf-back' onClick={() => (step ? setStep(step - 1) : close())}>
            {step ? 'Back' : 'Cancel'}
          </button>
          {step > 0 && (
            <button type='button' className='la-bf-next' onClick={next}>
              {step === STEPS.length - 1 ? 'Done' : 'Next'}
            </button>
          )}
        </div>
      </div>
    </dialog>
  )
}
