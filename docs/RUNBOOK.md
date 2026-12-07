# Runbook

Everyday operations. Anything that changes a live system, DNS or email settings needs the owner's yes first.

## Deploy

Merging or pushing to `main` deploys automatically (workflow **Deploy site to GitHub Pages**, about 1 minute).
Watch it at https://github.com/lac-services/linear-arc-creative/actions.

## Roll back

1. Find the last good commit on `main`.
2. `git revert <bad-commit>` and push (or use **Revert** on the pull request in GitHub).
3. The deploy workflow publishes the reverted site. Never force-push `main` (the ruleset blocks it anyway).

## Domain and DNS

- Registrar and DNS: BigScoots (eNom name servers). Domain registered until 2027-06-30, auto-renew on, registrar lock on.
- Records that serve the site:
  - `@` A → 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153 (GitHub Pages)
  - `www` CNAME → `lac-services.github.io.`
  - `_github-pages-challenge-lac-services` TXT (verifies the domain for the lac-services organization)
- **Do not touch** the MX, SPF, DKIM or DMARC records (Google Workspace email) without a separate yes.
- GitHub settings: https://github.com/lac-services/linear-arc-creative/settings/pages (custom domain, Enforce HTTPS).
- If GitHub shows "DNS check in progress" for long, check the `www` record, then click **Save** next to the custom domain to re-run the check.

## Booking calendar

- Google Calendar appointment schedule **"Linear Scheduler - Website Leads"** on team@lineararccreative.com.
- Hours: Mon 11:45–12:30, Tue 12:30–1:00, Wed 12:00–1:00, Thu 11:45–12:30 (Pacific).
- If the hours change in Google Calendar, change `WINDOWS` in `src/components/site/BookingFlow.tsx` to match, then run QA.
- The booking page address lives in `src/components/site/booking.ts`.

## Booking confirmation email

- Google Apps Script **"Linear Arc - Booking confirmation email"** in team@'s Drive; source in `email/` (see `email/README.md`).
- To change the wording: edit `email/Booked.html` here, copy it into the script's `Booked` file, run `sendSampleToMe`, check team@'s inbox.
- To pause it: in the script, **Triggers** → delete the `onCalendarChange` trigger. To resume: run `setup`.

## Message form

- The "Send a message" tab posts to the Google Form **"Linear Arc Creative Intake"** (team@'s Drive). Its address and field IDs are in `src/components/site/Sections.tsx`.
- If the form's questions change, the `entry.*` IDs change too: update them and run QA (the suite intercepts the post, so it never creates real responses).

## Dependency updates

Dependabot opens pull requests for security fixes only. Each one runs the Check workflow; merge when it's green and QA passes.
