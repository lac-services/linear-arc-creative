'use client'

import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BellIcon,
  BoxesIcon,
  CheckIcon,
  ClapperboardIcon,
  CompassIcon,
  CopyIcon,
  CpuIcon,
  ExternalLinkIcon,
  MailIcon,
  ShieldCheckIcon,
  TelescopeIcon,
  VideoIcon,
  XIcon
} from 'lucide-react'
import { BOOKING_URL, bookingEmbedUrl } from './booking'
import '../v2/booking.css'

/* ---------------------------------------------------------------------------------------------------------------
 * The booking console: a week chart of when calls happen (in Pacific time and the visitor's own), then a three-step
 * pop-up whose last step is Google's own calendar inside a console frame. Google's screen itself can't be restyled.
 * ------------------------------------------------------------------------------------------------------------- */

const ADVANCE_MS = 420
const TZ = 'America/Los_Angeles'

const NEEDS = [
  { name: 'Brand and marketing', sub: 'Your look, website, content and campaigns', Icon: ClapperboardIcon },
  { name: 'Creator Match: find creators for my brand', sub: 'A hand-picked shortlist that fits your audience', Icon: CompassIcon },
  { name: 'Creator Match: join as a creator', sub: 'Get matched with brands that fit you', Icon: TelescopeIcon },
  { name: 'Business systems, integrations and AI', sub: 'Your tools connected, AI on call, busywork automated', Icon: CpuIcon },
  { name: 'Security and data protection', sub: 'Accounts, files and brand, protected now and for what’s next', Icon: ShieldCheckIcon },
  { name: 'Something else', sub: 'Something built to fit how you work, or anything on your mind', Icon: BoxesIcon }
]

// Weekly call windows in Pacific time: day (1 = Monday), start and end as minutes after midnight
const WINDOWS = [
  { day: 1, label: 'Mon', from: 11 * 60 + 45, to: 12 * 60 + 30 },
  { day: 2, label: 'Tue', from: 12 * 60 + 30, to: 13 * 60 },
  { day: 3, label: 'Wed', from: 12 * 60, to: 13 * 60 },
  { day: 4, label: 'Thu', from: 11 * 60 + 45, to: 12 * 60 + 30 }
]
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const SLOT = 30

// The 30-minute slots Google's schedule offers: back to back from the start of each window
const slotsFor = (w: (typeof WINDOWS)[number]) => {
  const out: number[] = []

  for (let m = w.from; m + SLOT <= w.to; m += SLOT) out.push(m)

  return out
}

type Slot = { day: number; start: number }
const AXIS_FROM = 11 * 60 + 30
const AXIS_TO = 13 * 60 + 15

const STEPS = [
  { t: 'Area of inquiry', s: 'What it’s about' },
  { t: 'What to expect', s: 'How the call runs' },
  { t: 'Pick a time', s: 'Google Calendar' }
]

const AGENDA = [
  { m: '0–10 min', t: 'Where you are', d: 'Your brand, audience or business, and what you rely on today.' },
  { m: '10–20 min', t: 'What’s worth doing first', d: 'The creators, content or systems that would make the biggest difference.' },
  { m: '20–30 min', t: 'What it would take', d: 'A short, plain-English plan and what it would take.' }
]

const hm = (mins: number) => {
  const h = Math.floor(mins / 60)
  const m = mins % 60

  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')}`
}

// Pacific wall-clock time on a given LA date → the real instant, so it can be shown in the visitor's own zone
function laInstant(y: number, mo: number, d: number, mins: number) {
  const guess = Date.UTC(y, mo, d, Math.floor(mins / 60), mins % 60)
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: TZ, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' })
    .formatToParts(new Date(guess))
    .reduce<Record<string, number>>((a, p) => (p.type !== 'literal' ? { ...a, [p.type]: +p.value } : a), {})
  const asLa = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute)

  return new Date(guess + (guess - asLa))
}

// The next date a weekly slot falls on that hasn't started yet, in Pacific time and the visitor's own
function slotDate({ day, start }: Slot) {
  const now = new Date()
  const la = new Intl.DateTimeFormat('en-US', { timeZone: TZ, year: 'numeric', month: 'numeric', day: 'numeric', weekday: 'short' })
    .formatToParts(now)
    .reduce<Record<string, string>>((a, p) => ({ ...a, [p.type]: p.value }), {})
  const wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(la.weekday)
  const base = Date.UTC(+la.year, +la.month - 1, +la.day)

  for (let add = 0; add < 15; add++) {
    if ((wd + add) % 7 !== day) continue
    const dt = new Date(base + add * 864e5)
    const at = laInstant(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate(), start)

    if (at.getTime() <= now.getTime()) continue

    return {
      pacific: `${new Intl.DateTimeFormat('en-US', { timeZone: TZ, weekday: 'short', day: 'numeric', month: 'short' }).format(at)}, ${hm(start)}–${hm(start + SLOT)} PT`,
      local: new Intl.DateTimeFormat(undefined, { weekday: 'short', hour: 'numeric', minute: '2-digit' }).format(at),
      dayOfMonth: dt.getUTCDate()
    }
  }

  return null
}

type Next = { label: string; local: string; day: number } | null

// The next weekly window that hasn't ended yet, plus each window in the visitor's own time
function useSchedule() {
  const [state, setState] = useState<{ next: Next; local: Record<number, string>; zone: string; sameZone: boolean } | null>(null)

  useEffect(() => {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone
    const sameZone = zone === TZ
    const fmt = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' })
    const dayFmt = new Intl.DateTimeFormat(undefined, { weekday: 'short' })
    const now = new Date()
    const la = new Intl.DateTimeFormat('en-US', { timeZone: TZ, year: 'numeric', month: 'numeric', day: 'numeric', weekday: 'short' })
      .formatToParts(now)
      .reduce<Record<string, string>>((a, p) => ({ ...a, [p.type]: p.value }), {})
    const wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(la.weekday)
    const base = Date.UTC(+la.year, +la.month - 1, +la.day)
    const local: Record<number, string> = {}
    let next: Next = null

    for (let add = 0; add < 8; add++) {
      const day = (wd + add) % 7
      const w = WINDOWS.find(x => x.day === day)

      if (!w) continue
      const dt = new Date(base + add * 864e5)
      const start = laInstant(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate(), w.from)
      const end = laInstant(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate(), w.to)

      if (!local[w.day]) local[w.day] = `${dayFmt.format(start)} ${fmt.format(start)}–${fmt.format(end)}`
      if (!next && end.getTime() > now.getTime()) {
        next = {
          label: `${add === 0 ? 'Today' : add === 1 ? 'Tomorrow' : w.label} ${hm(w.from)}–${hm(w.to)} PT`,
          local: `${dayFmt.format(start)} ${fmt.format(start)} your time`,
          day: w.day
        }
      }
    }

    // Reading the visitor's clock and time zone can only happen in the browser, after the page has loaded
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState({ next, local, zone, sameZone })
  }, [])

  return state
}

function WeekChart({ nextDay, picked, onPick }: { nextDay?: number; picked?: Slot | null; onPick?: (slot: Slot) => void }) {
  const pos = (m: number) => ((m - AXIS_FROM) / (AXIS_TO - AXIS_FROM)) * 100

  return (
    <div
      className={`bk-week ${onPick ? 'pick' : ''}`}
      role={onPick ? 'group' : 'img'}
      aria-label={
        onPick
          ? 'Choose a 30-minute call time, Pacific time'
          : 'Call times each week, Pacific time: Monday 11:45 to 12:30, Tuesday 12:30 to 1:00, Wednesday 12:00 to 1:00, Thursday 11:45 to 12:30'
      }
    >
      <div className='bk-week-axis' aria-hidden>
        {[12 * 60, 12 * 60 + 30, 13 * 60].map(m => (
          <span key={m} style={{ left: `${pos(m)}%` }}>
            {hm(m)}
          </span>
        ))}
      </div>
      {DAYS.map((d, i) => {
        const w = WINDOWS.find(x => x.day === i + 1)

        return (
          <div key={d} className={`bk-week-row ${w ? '' : 'off'}`}>
            <b>{d}</b>
            <div className='bk-week-lane'>
              {w ? (
                <>
                  <i className={nextDay === w.day ? 'next' : ''} style={{ left: `${pos(w.from)}%`, width: `${pos(w.to) - pos(w.from)}%` } as CSSProperties} />
                  {onPick &&
                    slotsFor(w).map(start => {
                      const on = picked?.day === w.day && picked.start === start

                      return (
                        <button
                          key={start}
                          type='button'
                          className={`bk-slot ${on ? 'on' : ''}`}
                          style={{ left: `${pos(start)}%`, width: `${pos(start + SLOT) - pos(start)}%` }}
                          aria-pressed={on}
                          onClick={() => onPick({ day: w.day, start })}
                        >
                          <span>
                            <span className='sr-only'>{DAY_NAMES[w.day]} </span>
                            {hm(start)}–{hm(start + SLOT)}
                            <span className='sr-only'> Pacific</span>
                          </span>
                        </button>
                      )
                    })}
                </>
              ) : (
                <small>No calls</small>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}

export function BookingLauncher() {
  const [open, setOpen] = useState(false)
  const sched = useSchedule()
  const nextDay = sched?.next?.day

  // The floating "Roadmap Review" pill opens this same flow from anywhere on the page
  useEffect(() => {
    const onOpen = () => setOpen(true)

    window.addEventListener('la:book', onOpen)

    return () => window.removeEventListener('la:book', onOpen)
  }, [])

  return (
    <div className='bk-launch'>
      <div className='bk-launch-top'>
        <div>
          <p className='bk-kicker'>
            <VideoIcon aria-hidden /> 30 minutes on Google Meet
          </p>
          <h3>Book in three quick steps</h3>
        </div>
        {sched?.next && (
          <p className='bk-next'>
            <span className='bk-live' aria-hidden />
            <span>
              Next call window
              <b>{sched.next.label}</b>
              {!sched.sameZone && <small>{sched.next.local}</small>}
            </span>
          </p>
        )}
      </div>
      <WeekChart nextDay={nextDay} />
      <p className='bk-note'>Pacific time. Exact open times show when you pick a time.</p>
      <button type='button' className='bk-go' onClick={() => setOpen(true)}>
        Start booking <ArrowRightIcon aria-hidden />
      </button>
      <BookingFlow open={open} onClose={() => setOpen(false)} sched={sched} />
    </div>
  )
}

function BookingFlow({ open, onClose, sched }: { open: boolean; onClose: () => void; sched: ReturnType<typeof useSchedule> }) {
  const ref = useRef<HTMLDialogElement>(null)
  const [step, setStep] = useState(0)
  const [need, setNeed] = useState('')
  const [slot, setSlot] = useState<Slot | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const d = ref.current

    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])

  const close = () => {
    onClose()
    setStep(0)
    setCopied(false)
  }

  const pick = (n: string) => {
    setNeed(n)
    window.setTimeout(() => setStep(1), ADVANCE_MS)
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(need)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      setCopied(false)
    }
  }

  const choose = (picked: Slot) => {
    setSlot(picked)
    window.setTimeout(() => setStep(2), ADVANCE_MS)
  }

  const chosen = NEEDS.find(n => n.name === need)
  const when = slot ? slotDate(slot) : null

  return (
    <dialog
      ref={ref}
      className='bk-dlg'
      aria-label='Review your roadmap'
      onClose={close}
      onClick={e => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div className='bk-console' style={{ '--p': step / (STEPS.length - 1) } as CSSProperties}>
        <aside className='bk-rail'>
          <p className='bk-rail-brand'>Review your roadmap</p>
          <ol className='bk-steps'>
            {STEPS.map((s, i) => (
              <li key={s.t} className={i === step ? 'on' : i < step ? 'done' : ''}>
                <button type='button' aria-current={i === step ? 'step' : undefined} onClick={() => (i <= step || need ? setStep(i) : undefined)} disabled={i > step && !need}>
                  <span className='bk-node'>{i < step ? <CheckIcon aria-hidden /> : i + 1}</span>
                  <span>
                    <b>{s.t}</b>
                    <small>{s.s}</small>
                  </span>
                </button>
              </li>
            ))}
          </ol>
          <div className='bk-rail-foot'>
            {chosen ? (
              <p className='bk-chosen'>
                <chosen.Icon aria-hidden />
                {chosen.name}
              </p>
            ) : (
              <p className='bk-chosen empty'>Nothing chosen yet</p>
            )}
            {when && <p className='bk-chosen-time'>{when.pacific}</p>}
            <p className='bk-meta'>30 min · Google Meet · Pacific time</p>
          </div>
        </aside>

        <div className='bk-main'>
          <button type='button' className='bk-x' aria-label='Close' onClick={close}>
            <XIcon aria-hidden />
          </button>
          <div className='bk-progress' aria-hidden>
            <i />
          </div>

          {step === 0 && (
            <section className='bk-pane' key='s0'>
              <h3>What’s it about?</h3>
              <p>Choose the area closest to your inquiry. You can add detail when you book.</p>
              <div className='bk-areas' role='radiogroup' aria-label='Area of inquiry'>
                {NEEDS.map(({ name, sub, Icon }) => (
                  <button key={name} type='button' role='radio' aria-checked={need === name} className={need === name ? 'on' : ''} onClick={() => pick(name)}>
                    <span className='bk-area-ico'>
                      <Icon aria-hidden />
                    </span>
                    <span>
                      <b>{name}</b>
                      <small>{sub}</small>
                    </span>
                  </button>
                ))}
              </div>
            </section>
          )}

          {step === 1 && (
            <section className='bk-pane' key='s1'>
              <h3>Thirty minutes, three parts.</h3>
              <p>A video call on Google Meet. No prep needed.</p>
              <ol className='bk-agenda'>
                {AGENDA.map(a => (
                  <li key={a.t}>
                    <span>{a.m}</span>
                    <b>{a.t}</b>
                    <small>{a.d}</small>
                  </li>
                ))}
              </ol>
              <ul className='bk-facts'>
                <li>
                  <MailIcon aria-hidden /> The Meet link arrives by email as soon as you book
                </li>
                <li>
                  <BellIcon aria-hidden /> A reminder the day before
                </li>
              </ul>
              <p className='bk-pick-hint'>Tap a time to choose it</p>
              <WeekChart picked={slot} onPick={choose} />
              {sched && !sched.sameZone && (
                <p className='bk-note'>
                  In your time ({sched.zone.replace(/_/g, ' ')}): {WINDOWS.map(w => sched.local[w.day]).filter(Boolean).join(' · ')}
                </p>
              )}
            </section>
          )}

          {step === 2 && (
            <section className='bk-pane bk-pane-cal' key='s2'>
              <div className='bk-cal-head'>
                <h3>Pick a time.</h3>
                {need && (
                  <button type='button' className={`bk-copy ${copied ? 'ok' : ''}`} onClick={copy}>
                    {copied ? <CheckIcon aria-hidden /> : <CopyIcon aria-hidden />}
                    {copied ? 'Copied. Paste it into the booking form' : 'Copy your area for the booking form'}
                  </button>
                )}
              </div>
              {when && slot && (
                <p className='bk-picked'>
                  <span className='bk-live' aria-hidden />
                  <span>
                    Your time: <b>{when.pacific}</b>
                    {sched && !sched.sameZone && <small> ({when.local} your time)</small>}
                    <small>
                      Tap <b>{DAY_NAMES[slot.day].slice(0, 3)} {when.dayOfMonth}</b>, then <b>{hm(slot.start)}</b> in the calendar below to confirm it.
                    </small>
                  </span>
                </p>
              )}
              <div className='bk-screen'>
                {open && <iframe src={bookingEmbedUrl(BOOKING_URL)} title='Pick a time for your roadmap review' referrerPolicy='strict-origin-when-cross-origin' />}
              </div>
              <a href={BOOKING_URL} target='_blank' rel='noopener noreferrer' className='bk-open'>
                Calendar not showing? Open it in a new tab <ExternalLinkIcon aria-hidden />
              </a>
            </section>
          )}

          <div className='bk-foot'>
            <button type='button' className='bk-back' onClick={() => (step ? setStep(step - 1) : close())}>
              {step ? (
                <>
                  <ArrowLeftIcon aria-hidden /> Back
                </>
              ) : (
                'Cancel'
              )}
            </button>
            {step === 1 && (
              <button type='button' className='bk-next-btn' onClick={() => setStep(2)}>
                Pick a time <ArrowRightIcon aria-hidden />
              </button>
            )}
            {step === 2 && (
              <button type='button' className='bk-next-btn' onClick={close}>
                Done
              </button>
            )}
          </div>
        </div>
      </div>
    </dialog>
  )
}
