// Google Calendar appointment schedule on team@lineararccreative.com: "Linear Scheduler - Website Leads"
export const BOOKING_URL =
  'https://calendar.google.com/calendar/appointments/schedules/AcZssZ1KR8EVbW1QB1LBnwCnebYLz1ZBqE6nivea9CJrVrN0oep3UHM-eyDGanmq_w0snvQcortH4_f9'

export const bookingEmbedUrl = (url: string) => (url ? `${url}${url.includes('?') ? '&' : '?'}gv=true` : '')

// The booking API: a Google Apps Script web app on team@ (booking-api/Code.gs). It reads team@'s free/busy and
// creates the Meet invite. Empty until the owner deploys it; until then "Pick a time" uses Google's schedule above.
export const BOOKING_API = process.env.NEXT_PUBLIC_BOOKING_API ?? ''

// Build with NEXT_PUBLIC_BOOKING_PREVIEW=1 to see the new calendar before the API exists (it books nothing)
export const BOOKING_PREVIEW = process.env.NEXT_PUBLIC_BOOKING_PREVIEW === '1'
