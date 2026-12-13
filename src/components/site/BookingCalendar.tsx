'use client'

import { useEffect } from 'react'
import OpenSlotBooking from '@/components/ui/open-slot-booking'
import type { OsbBooking, OsbBusy } from '@/components/ui/open-slot-booking'
import { BOOKING_API } from './booking'
import './crew.css'

/* ---------------------------------------------------------------------------------------------------------------
 * Pick a time: the open-slot calendar in Linear Arc colours. Call windows match the Google schedule (Pacific time):
 * Mon 11:45–12:30, Tue 12:30–1:00, Wed 12:00–1:00, Thu 11:45–12:30. Real busy time and the booking itself go through
 * BOOKING_API; without it the calendar shows the windows and refuses to book, so nobody is told they are booked
 * when they are not.
 * ------------------------------------------------------------------------------------------------------------- */

// Everything between 11:45 and 1:00 that is outside each day's window
const OUTSIDE: OsbBusy[] = [
  { weekday: 1, from: '12:30', to: '13:00' },
  { weekday: 2, from: '11:45', to: '12:30' },
  { weekday: 3, from: '11:45', to: '12:00' },
  { weekday: 4, from: '12:30', to: '13:00' }
]

const ZONES = ['America/Los_Angeles', 'America/Denver', 'America/Chicago', 'America/New_York', 'Europe/London', 'Asia/Kolkata', 'Asia/Dubai', 'Australia/Sydney']

async function loadBusy(from: Date, to: Date): Promise<OsbBusy[]> {
  const r = await fetch(`${BOOKING_API}?from=${encodeURIComponent(from.toISOString())}&to=${encodeURIComponent(to.toISOString())}`)
  // A quota or error page from Google is a failure, not "nothing busy": throwing lets the calendar retry
  if (!r.ok) throw new Error('Availability check failed')
  const data = (await r.json()) as { busy?: { start: string; end: string }[] }
  if (!Array.isArray(data.busy)) throw new Error('Availability check failed')
  return data.busy.map(b => ({ start: b.start, end: b.end }))
}

async function book(b: OsbBooking) {
  if (!BOOKING_API) throw new Error('Booking is not connected yet')
  // text/plain keeps this a simple request (no CORS preflight), which Apps Script web apps need
  const r = await fetch(BOOKING_API, {
    method: 'POST',
    body: JSON.stringify({ start: b.start.toISOString(), end: b.end.toISOString(), name: b.name, email: b.email, note: b.note, timeZone: b.timeZone })
  })
  if (!r.ok) throw new Error('Not booked')
  const data = (await r.json()) as { ok?: boolean }
  if (!data.ok) throw new Error('Not booked')
}

export default function BookingCalendar() {
  // The header's calendar button and the Roadmap Review pill ask for the booking pop-up; with this calendar on the
  // page they bring the visitor here instead
  useEffect(() => {
    const go = () => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    window.addEventListener('la:book', go)
    return () => window.removeEventListener('la:book', go)
  }, [])

  return (
    <OpenSlotBooking
      className='la-osb'
      headline={null}
      description={null}
      altContact={null}
      host={{ name: 'Linear Arc Creative', role: 'Studio, Los Angeles', city: 'Los Angeles', avatar: '/email/mark.png', stamp: 'Linear Arc · roadmap review · ' }}
      meetingTitle='Roadmap Review'
      agenda='Your brand, audience or business, the creators or systems that would make the biggest difference, and a short plan for what to do first.'
      location='Google Meet, link in your invite'
      responseNote='Replies within 1 to 2 business days'
      bookingUrl='lineararccreative.com/#contact'
      bookingHref='https://lineararccreative.com/#contact'
      durations={[30]}
      defaultDuration={30}
      step={15}
      hostTimeZone='America/Los_Angeles'
      timeZones={ZONES}
      hours={{ days: [1, 2, 3, 4], from: '11:45', to: '13:00' }}
      hostBusy={OUTSIDE}
      loadHostBusy={BOOKING_API ? loadBusy : undefined}
      noticeHours={4}
      weeksAhead={6}
      clock='12h'
      onBook={book}
      colors={{ slab: '#7C3AED', from: '#7C3AED', to: '#D9466F', fromDark: '#B9A3FF', toDark: '#FF8CB0', action: '#7C3AED', window: '#140c2c' }}
      theme='light'
      fontFamily='var(--font-jakarta), "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif'
      height='auto'
      gridHeight={360}
      labels={{
        email: 'Email',
        note: 'What’s it about? Brand, Creative Link, systems…',
        confirm: 'Book the call',
        invite: 'Your Google Meet invite is on its way to {email}.',
        bookError: BOOKING_API ? 'That time couldn’t be booked. Pick another, or email team@lineararccreative.com.' : 'Booking from this calendar isn’t switched on yet. Use Send a message, or email team@lineararccreative.com.',
        empty: 'No open times this week.'
      }}
    />
  )
}
