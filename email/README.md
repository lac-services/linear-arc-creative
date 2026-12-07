# Booking confirmation email

A short, branded "You're booked" email sent from team@lineararccreative.com to each new guest of the **"Linear Scheduler - Website Leads"** appointment schedule. It goes out in addition to Google's own invite.

| File | What it is |
|---|---|
| `Booked.html` | The email (table layout and inline styles so it renders in Gmail, Outlook and Apple Mail) |
| `Code.gs` | The Apps Script: calendar trigger, finds new bookings, sends once per booking |

Installed as the Apps Script project **"Linear Arc - Booking confirmation email"** in team@'s Drive, with the **Google Calendar API** advanced service.

## How it decides what to send

- Runs when team@'s calendar changes and reads only what changed (Calendar sync token).
- Emails only events whose title starts with the schedule name, that start in the future, and that have a guest.
- Remembers each event it emailed, so a booking is never emailed twice. Cancelled bookings get nothing.
- `setup()` sends nothing: it installs the trigger and records the calendar's current state.

## Changing it

1. Edit `Booked.html` (and `Code.gs` if needed) here and commit.
2. Paste the new contents into the script project's files and save.
3. Run `sendSampleToMe` and check team@'s inbox.

The logo comes from https://lineararccreative.com/email/mark.png (`public/email/mark.png`).
