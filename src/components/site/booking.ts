// Google Calendar appointment schedule on team@lineararccreative.com: "Linear Scheduler - Website Leads"
export const BOOKING_URL =
  'https://calendar.google.com/calendar/appointments/schedules/AcZssZ1KR8EVbW1QB1LBnwCnebYLz1ZBqE6nivea9CJrVrN0oep3UHM-eyDGanmq_w0snvQcortH4_f9'

export const bookingEmbedUrl = (url: string) => (url ? `${url}${url.includes('?') ? '&' : '?'}gv=true` : '')

// The booking API: a Google Apps Script web app on team@ (booking-api/Code.gs). It reads team@'s free/busy and
// creates the Meet invite. Deployed 13 Dec 2026 ("Linear Arc - Booking API", deployment "Website booking calendar v1").
// The URL is public by design: every visitor's browser calls it. Set NEXT_PUBLIC_BOOKING_API=off to fall back to Google's page.
const API_ENV = process.env.NEXT_PUBLIC_BOOKING_API
export const BOOKING_API =
  API_ENV === 'off'
    ? ''
    : API_ENV ||
      'https://script.google.com/macros/s/AKfycbwQDj4jWw-iIyz2syTRP22MiQ6GF8CuUwsKtlR7rM0owBqQSGAZ1VfJrzJ2zLBHe-3Chg/exec'

// Build with NEXT_PUBLIC_BOOKING_PREVIEW=1 to see the new calendar before the API exists (it books nothing)
export const BOOKING_PREVIEW = process.env.NEXT_PUBLIC_BOOKING_PREVIEW === '1'
