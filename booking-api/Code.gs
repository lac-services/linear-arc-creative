/**
 * Linear Arc Creative: booking API for the website's "Pick a time" calendar (src/components/site/BookingCalendar.tsx).
 * A Google Apps Script web app on team@lineararccreative.com.
 *
 *   GET  ?from=ISO&to=ISO   → { busy: [{ start, end }] }   busy time inside the published call windows only
 *   POST { start, end, name, email, note, website }        → { ok: true } or { ok: false, error }
 *
 * Protections (code review, 13 Dec 2026):
 * - GET only answers for the bookable range (now to WEEKS_AHEAD) and only returns busy time that overlaps the call
 *   windows, so team@'s wider calendar is never exposed. Answers are cached for CACHE_SECONDS per range.
 * - POST: hidden spam-trap field, one booking per email per 6 hours, at most DAILY_CAP bookings across everyone per
 *   day (all checked under the lock), name cleaned of links, and the visitor's note never goes into the invite: it is
 *   kept in the event's private properties and emailed to team@ only. So nobody can use the invite to send text or links.
 * - The free-slot check reads the calendar directly (Events.list) as well as Freebusy, under the lock, so two
 *   bookings for the same time can't both succeed.
 *
 * The event title starts with SCHEDULE_NAME, so the "You're booked" email script (email/Code.gs) sends its branded
 * confirmation too.
 *
 * Setup (once, signed in as team@): new Apps Script project, paste this file, add the "Google Calendar API"
 * advanced service, then Deploy › New deployment › Web app: Execute as "Me", Who has access "Anyone".
 * Put the /exec URL in BOOKING_API (src/components/site/booking.ts).
 */

const SCHEDULE_NAME = 'Linear Scheduler - Website Leads'
const TEAM = 'team@lineararccreative.com'
const TZ = 'America/Los_Angeles'
const NOTICE_HOURS = 4
const WEEKS_AHEAD = 6
const SLOT_MIN = 30
const DAILY_CAP = 12 // bookings per day across all visitors; real demand is far below, a script hits it fast
const CACHE_SECONDS = 90
// Pacific-time call windows by weekday (0 = Sunday): [from, to] in minutes after midnight
const WINDOWS = { 1: [705, 750], 2: [750, 780], 3: [720, 780], 4: [705, 750] }

function doGet(e) {
  const now = Date.now()
  const hi = now + (WEEKS_AHEAD * 7 + 1) * 86400000
  let from = new Date(e.parameter.from)
  let to = new Date(e.parameter.to)
  if (isNaN(from) || isNaN(to) || to <= from) return json_({ busy: [] })
  from = new Date(Math.max(from.getTime(), now))
  to = new Date(Math.min(to.getTime(), hi, from.getTime() + 8 * 86400000))
  if (to <= from) return json_({ busy: [] })

  const cache = CacheService.getScriptCache()
  const key = 'g_' + Math.floor(from.getTime() / 3600000) + '_' + Math.floor(to.getTime() / 3600000)
  const hit = cache.get(key)
  if (hit) return ContentService.createTextOutput(hit).setMimeType(ContentService.MimeType.JSON)

  const busy = busy_(from, to).filter(function (b) {
    return overlapsWindow_(new Date(b.start), new Date(b.end))
  })
  const body = JSON.stringify({ busy: busy })
  cache.put(key, body, CACHE_SECONDS)
  return ContentService.createTextOutput(body).setMimeType(ContentService.MimeType.JSON)
}

function doPost(e) {
  let b
  try {
    b = JSON.parse(e.postData.contents)
  } catch (err) {
    return json_({ ok: false, error: 'bad request' })
  }
  // Spam trap: people never see or fill "website"; bots usually do. Answer as if booked, book nothing.
  if (b.website) return json_({ ok: true })

  const start = new Date(b.start)
  const end = new Date(b.end)
  const name = cleanName_(b.name)
  const email = String(b.email || '').trim().toLowerCase().slice(0, 200)
  const note = String(b.note || '').trim().slice(0, 2000)
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return json_({ ok: false, error: 'name and email' })
  if (isNaN(start) || end - start !== SLOT_MIN * 60000) return json_({ ok: false, error: 'time' })
  if (!inWindow_(start, end)) return json_({ ok: false, error: 'outside the call windows' })
  const now = Date.now()
  if (start - now < NOTICE_HOURS * 3600000 || start - now > WEEKS_AHEAD * 7 * 86400000) return json_({ ok: false, error: 'too soon or too far' })

  const lock = LockService.getScriptLock()
  if (!lock.tryLock(20000)) return json_({ ok: false, error: 'busy, try again' })
  try {
    const props = PropertiesService.getScriptProperties()
    const day = Utilities.formatDate(new Date(), TZ, 'yyyyMMdd')
    const count = Number(props.getProperty('n_' + day) || 0)
    if (count >= DAILY_CAP) return json_({ ok: false, error: 'limit' })
    const cache = CacheService.getScriptCache()
    const mailKey = 'b_' + Utilities.base64EncodeWebSafe(email)
    if (cache.get(mailKey)) return json_({ ok: false, error: 'already booked' })
    if (taken_(start, end)) return json_({ ok: false, error: 'taken' })

    Calendar.Events.insert(
      {
        summary: SCHEDULE_NAME + ' (' + name + ')',
        description: 'Roadmap Review booked on lineararccreative.com.',
        start: { dateTime: start.toISOString(), timeZone: TZ },
        end: { dateTime: end.toISOString(), timeZone: TZ },
        attendees: [{ email: email, displayName: name }],
        conferenceData: { createRequest: { requestId: Utilities.getUuid(), conferenceSolutionKey: { type: 'hangoutsMeet' } } },
        extendedProperties: { private: { bookedBy: name, note: note.slice(0, 900) } },
        reminders: { useDefault: true }
      },
      'primary',
      { conferenceDataVersion: 1, sendUpdates: 'all' }
    )
    props.setProperty('n_' + day, String(count + 1))
    cache.put(mailKey, '1', 21600) // one booking per email per 6 hours (the cache's longest)
    if (note) {
      MailApp.sendEmail(TEAM, 'New website booking: ' + name, name + ' <' + email + '>\n' +
        Utilities.formatDate(start, TZ, 'EEE MMM d, h:mm a') + ' PT\n\n' + note)
    }
    return json_({ ok: true })
  } finally {
    lock.releaseLock()
  }
}

// Busy spans from Freebusy
function busy_(from, to) {
  const r = Calendar.Freebusy.query({ timeMin: from.toISOString(), timeMax: to.toISOString(), items: [{ id: 'primary' }] })
  const cal = r.calendars && r.calendars.primary
  return ((cal && cal.busy) || []).map(function (s) {
    return { start: s.start, end: s.end }
  })
}

// Is the slot taken? Freebusy can lag a few seconds behind a fresh insert, so also read events directly.
function taken_(start, end) {
  if (busy_(start, end).length) return true
  const ev = Calendar.Events.list('primary', { timeMin: start.toISOString(), timeMax: end.toISOString(), singleEvents: true, maxResults: 5 })
  return (ev.items || []).some(function (x) {
    return x.status !== 'cancelled' && x.transparency !== 'transparent'
  })
}

// Letters, spaces and simple punctuation only: no links or domains in the invite title
function cleanName_(v) {
  return String(v || '')
    .replace(/https?:\/\/\S+/gi, '')
    .replace(/\b\S+\.(com|net|org|io|co|app|xyz|info|ru|cn)\b/gi, '')
    .replace(/[^\p{L}\p{M}\s'.-]/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 60)
}

function mins_(d) {
  return Number(Utilities.formatDate(d, TZ, 'H')) * 60 + Number(Utilities.formatDate(d, TZ, 'm'))
}

function window_(d) {
  return WINDOWS[Number(Utilities.formatDate(d, TZ, 'u')) % 7] // 'u' is 1 = Monday … 7 = Sunday
}

function inWindow_(start, end) {
  const w = window_(start)
  if (!w) return false
  return Utilities.formatDate(start, TZ, 'yyyyMMdd') === Utilities.formatDate(end, TZ, 'yyyyMMdd') && mins_(start) >= w[0] && mins_(end) <= w[1]
}

// Does a busy span touch any call window? (Spans can cross midnight; check each day they cover.)
function overlapsWindow_(start, end) {
  for (let t = start.getTime(); ; t += 86400000) {
    const d = new Date(Math.min(t, end.getTime()))
    const w = window_(d)
    if (!w) {
      if (t >= end.getTime()) break
      continue
    }
    const dayStr = Utilities.formatDate(d, TZ, 'yyyyMMdd')
    const s = Utilities.formatDate(start, TZ, 'yyyyMMdd') === dayStr ? mins_(start) : 0
    const e = Utilities.formatDate(end, TZ, 'yyyyMMdd') === dayStr ? mins_(end) : 1440
    if (s < w[1] && e > w[0]) return true
    if (t >= end.getTime()) break
  }
  return false
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON)
}
