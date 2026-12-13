# Booking API

The Google Apps Script web app behind the website's "Pick a time" calendar (`src/components/site/BookingCalendar.tsx`). It runs on team@lineararccreative.com, reads team@'s free/busy time and creates the Google Meet invite. No server, nothing to pay for, no stored secrets.

| File | What it is |
|---|---|
| `Code.gs` | The script: `doGet` returns busy times, `doPost` checks and books a slot |

## Switching it on (owner, signed in as team@)

1. Create an Apps Script project "Linear Arc - Booking API" and paste `Code.gs`.
2. Services › add **Google Calendar API**.
3. Deploy › New deployment › **Web app**: Execute as *Me*, Who has access *Anyone*. Approve the permission screen.
4. Send the `/exec` URL to whoever updates the site: it goes in `BOOKING_API` in `src/components/site/booking.ts`.

Until step 4 the site keeps Google's own appointment page for "Pick a time".

## What it allows

- 30-minute calls inside the windows (Pacific time): Mon 11:45–12:30, Tue 12:30–1:00, Wed 12:00–1:00, Thu 11:45–12:30. Keep `WINDOWS` here and `OUTSIDE` in `BookingCalendar.tsx` the same.
- At least 4 hours' notice, at most 6 weeks ahead, only when team@'s calendar is free (checked twice: Freebusy and a direct read, under a lock, so two people can't book the same time).
- One booking per email address per 6 hours, and at most 12 bookings a day across everyone (`DAILY_CAP`).
- The event title starts with "Linear Scheduler - Website Leads", so `email/Code.gs` sends the branded confirmation as well.

## What it protects (code review, 13 Dec 2026)

- **Busy times:** only for the bookable 6 weeks, and only where they touch the call windows. The rest of team@'s calendar is never shown. Answers are cached for 90 seconds, so traffic doesn't use up Google's limits.
- **No spam through the invite:** the visitor's name is cleaned of links and domains, and their note never goes into the invite. It's kept privately on the event and emailed to team@ only.
- **Bots:** a hidden spam-trap field, plus the per-email and daily limits.

## Not covered yet (owner's choice)

- A human check (for example Cloudflare Turnstile, free) would stop a determined attacker using up the 12-a-day limit. It needs a site key and a secret key that the owner creates and enters; Claude never handles keys.
