/**
 * Linear Arc Creative: branded "You're booked" email for the Google Calendar appointment schedule
 * "Linear Scheduler - Website Leads" on team@lineararccreative.com.
 *
 * How it works
 * - A calendar trigger runs onCalendarChange() whenever the team@ calendar changes.
 * - It reads only what changed since the last run (Calendar API sync token).
 * - For each new booking from the schedule, it sends one branded email to the guest, from team@,
 *   with replies going to team@. Each booking is emailed once (remembered by event ID).
 * - Google still sends its own confirmation and invite; this email is in addition to it.
 *
 * Setup (once, signed in as team@): add the "Google Calendar API" advanced service, then run setup().
 * Nothing is sent by setup(): it only records where the calendar stands now.
 */

const SCHEDULE_NAME = 'Linear Scheduler - Website Leads'
const FROM_NAME = 'Linear Arc Creative'
const REPLY_TO = 'team@lineararccreative.com'
const TZ = 'America/Los_Angeles'
const AREAS = [
  'Applied intelligence for enterprise operations',
  'Creator systems and audience infrastructure',
  'Personal digital strategy and literacy',
  'Information security and post-quantum readiness',
  'Bespoke systems engineering',
  'An inquiry beyond these domains'
]

/** Run once: installs the calendar trigger and remembers today's state, sending nothing. */
function setup() {
  ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === 'onCalendarChange')
    .forEach(t => ScriptApp.deleteTrigger(t))
  ScriptApp.newTrigger('onCalendarChange').forUserCalendar(Session.getEffectiveUser().getEmail()).onEventUpdated().create()
  PropertiesService.getScriptProperties().setProperty('syncToken', freshSyncToken_())
  Logger.log('Ready. New bookings from "%s" will get the branded email.', SCHEDULE_NAME)
}

/** Calendar trigger: email each new booking once. */
function onCalendarChange() {
  const lock = LockService.getScriptLock()
  if (!lock.tryLock(20000)) return
  try {
    const props = PropertiesService.getScriptProperties()
    let token = props.getProperty('syncToken') || freshSyncToken_()
    let page
    do {
      let res
      try {
        res = Calendar.Events.list('primary', { syncToken: token, pageToken: page, maxResults: 100 })
      } catch (e) {
        // Google can expire a sync token; start again from now without re-sending anything
        props.setProperty('syncToken', freshSyncToken_())
        return
      }
      ;(res.items || []).forEach(ev => handle_(ev, props))
      page = res.nextPageToken
      if (res.nextSyncToken) token = res.nextSyncToken
    } while (page)
    props.setProperty('syncToken', token)
  } finally {
    lock.releaseLock()
  }
}

function handle_(ev, props) {
  if (ev.status === 'cancelled' || !ev.summary || ev.summary.indexOf(SCHEDULE_NAME) !== 0) return
  const key = 'sent_' + ev.id
  if (props.getProperty(key)) return
  const start = new Date(ev.start && (ev.start.dateTime || ev.start.date))
  if (!(start > new Date())) return // never email about calls already past
  const guest = (ev.attendees || []).find(a => !a.organizer && !a.self && !a.resource && a.email)
  if (!guest) return

  const name = (guest.displayName || bookedByName_(ev.description) || '').trim()
  const data = {
    firstName: name ? name.split(/\s+/)[0] : 'there',
    day: Utilities.formatDate(start, TZ, 'EEEE, MMMM d'),
    time: Utilities.formatDate(start, TZ, 'h:mm') + '–' + Utilities.formatDate(new Date(start.getTime() + 30 * 60000), TZ, 'h:mm a'),
    when: Utilities.formatDate(start, TZ, "EEE MMM d, h:mm a") + ' PT',
    area: areaFrom_(ev.description),
    meetUrl: meetUrl_(ev)
  }
  const t = HtmlService.createTemplateFromFile('Booked')
  Object.keys(data).forEach(k => (t[k] = data[k]))
  const html = t.evaluate().getContent()
  const subject = "You're booked: roadmap review, " + Utilities.formatDate(start, TZ, 'EEE MMM d') + ' at ' + Utilities.formatDate(start, TZ, 'h:mm a') + ' PT'
  const plain =
    "You're booked, " + data.firstName + '.\n\n' +
    data.day + ', ' + data.time + ' Pacific time, 30 minutes on Google Meet.\n' +
    (data.meetUrl ? 'Join: ' + data.meetUrl + '\n' : 'Your Meet link is in the calendar invite Google sent you.\n') +
    '\nNeed another time? Use the link in Google\'s invite, or reply to this email.\n\nLinear Arc Creative\nhttps://lineararccreative.com'

  GmailApp.sendEmail(guest.email, subject, plain, { htmlBody: html, name: FROM_NAME, replyTo: REPLY_TO })
  props.setProperty(key, new Date().toISOString())
}

function meetUrl_(ev) {
  if (ev.hangoutLink) return ev.hangoutLink
  const eps = (ev.conferenceData && ev.conferenceData.entryPoints) || []
  const v = eps.find(e => e.entryPointType === 'video')
  return v ? v.uri : ''
}

// The area the guest picked, if they pasted or typed one of ours into the booking form
function areaFrom_(desc) {
  const text = String(desc || '').replace(/<[^>]+>/g, ' ')
  return AREAS.find(a => text.indexOf(a) !== -1) || ''
}

function bookedByName_(desc) {
  const m = String(desc || '').replace(/<[^>]+>/g, '\n').match(/Booked by\s*\n+\s*([^\n]+)/i)
  return m ? m[1] : ''
}

function freshSyncToken_() {
  let page, token
  do {
    const res = Calendar.Events.list('primary', { pageToken: page, maxResults: 250 })
    page = res.nextPageToken
    token = res.nextSyncToken || token
  } while (page)
  return token
}

/** For checking the design only: emails a sample to the signed-in account (team@), nobody else. */
function sendSampleToMe() {
  const t = HtmlService.createTemplateFromFile('Booked')
  Object.assign(t, {
    firstName: 'Sam', day: 'Wednesday, December 9', time: '12:00–12:30 PM', when: 'Wed Dec 9, 12:00 PM PT',
    area: AREAS[4], meetUrl: 'https://meet.google.com/'
  })
  GmailApp.sendEmail(Session.getEffectiveUser().getEmail(), "[Sample] You're booked: roadmap review", 'Sample', { htmlBody: t.evaluate().getContent(), name: FROM_NAME })
}
