// Google Calendar appointment schedule on team@lineararccreative.com: "Linear Scheduler - Website Leads"
export const BOOKING_URL =
  'https://calendar.google.com/calendar/appointments/schedules/AcZssZ1KR8EVbW1QB1LBnwCnebYLz1ZBqE6nivea9CJrVrN0oep3UHM-eyDGanmq_w0snvQcortH4_f9'

export const bookingEmbedUrl = (url: string) => (url ? `${url}${url.includes('?') ? '&' : '?'}gv=true` : '')
