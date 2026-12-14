# Linear Arc hand-off

Where the work stopped, what is live and what is waiting. The **Linear Arc Platform** map (https://claude.ai/artifact/FF1KhtgZqyuhVsSmEamPM4: Map, Needs you, Work, Records) shows the same at a glance; its source is `docs/map/index.html`, republished to that artifact. Read this first in every session, then `git log --oneline -15` and `gh pr list`. When the owner says **"LINEAR ARC HANDOFF"**, or usage runs low, update this file (checklist at the bottom) and report anything not done or not verified. It covers Linear Arc only; LAC and other projects keep their own hand-offs.

Last updated: 13 Dec 2026, after pull request #3 (`e5ec1e3`).

## Live now (https://lineararccreative.com)

- **Positioning:** two sides. Creative (brand, marketing and **Creative Link**: brands matched with creators) and Business systems (AI, integrations and automations for entrepreneurs and small businesses). Framing: *forward-deployed engineers for businesses, forward-deployed creatives for brands*. Never write "Creator Match".
- **Hero:** robot film and "Your digital consciousness, switched on." stay; the owner edits the hero's words himself. Label "Contextual Intelligence, Creative Marketing & Secured Systems"; card stack starts with Forward-deployed engineers, Forward-deployed creatives, Creative Link for brands, Creative Link for creators, Content system. "Schedule a chat" sits under the trust strip on every screen; on tablets the cards sit between the arrow button and the seal (checked every 10px from 640 to 1440).
- **Under the hero:** "Your brand and business, switched on." and the "Your creative crew, on call" lanyard rail (AI products, not people), transparent so the robot shows through. The security/quantum section is off the page (`src/components/v2/Clock.tsx` kept, not rendered).
- **Booking section:** "Who is this for?" switch with each side's questions; "Send a message" posts to the Google Form "Linear Arc Creative Intake" on team@.
- **"Pick a time": the Linear Arc calendar** (`BookingCalendar.tsx`), live since 13 Dec. It reads team@'s free time and books 30-minute Google Meet calls through the Apps Script **"Linear Arc - Booking API"** on team@ (deployment "Website booking calendar v1"; source `booking-api/`). Branded "You're booked" email: Apps Script "Linear Arc - Booking confirmation email" (`email/`).
- **Cloudflare** (owner's account, zone `0a4d587cdad3c44d55333ffe64f49a69`, DNS on Cloudflare name servers): HSTS 6 months, Always Use HTTPS, minimum TLS 1.2, anti-framing header rule.

## Waiting (owner's choice; nothing started)

1. **Booking email topics:** `email/Code.gs` in the repo has the new topic list; the copy in team@'s "Linear Arc - Booking confirmation email" project still has the old one. Paste and save.
2. **Human check on bookings:** Cloudflare Turnstile (free). The owner creates the keys. Until then a script could use up the 12-a-day booking cap.
3. **Cloudflare visitor statistics:** the Insights beacon is blocked by the site's security policy (it never worked). Either allow it in the CSP or turn Web Analytics off.
4. **React error #418** (hydration warning) on the live page: harmless so far, not investigated.
5. **Copy to teamla@losangelescricket.org:** considered on 13 Dec and dropped ("too much work"). If the team@ inbox gets missed, a Gmail forward on team@ is the simple route (email setting: the owner's yes).
6. **"Main hero heading update":** asked for on 13 Dec, wording never given.

## How things run

| What | Where / how |
|---|---|
| Deploy | Merge to `main` → workflow "Deploy site to GitHub Pages" (about 1 minute). Merge only with the owner's yes. |
| Checks | `npm run check` (lint, types, build); QA `node scripts/qa/qa.mjs` against `out/` served on port 4173 (see `docs/QA.md`). Last full run: 419 passed, 0 failed (Chromium). |
| Phone preview | Build, then copy `out/` to a folder with `; upgrade-insecure-requests` removed from the HTML and serve it on the PC's network address (iPhone can't load the robot film over plain http otherwise). |
| Booking script | Edit `booking-api/Code.gs` here, paste into the project on team@, save, then **Deploy › Manage deployments › edit › Version: New version**. The URL stays the same. Hours live in `WINDOWS` there and `OUTSIDE` in `BookingCalendar.tsx`: keep them in step. |
| Switch the calendar off | Build with `NEXT_PUBLIC_BOOKING_API=off`: "Pick a time" goes back to Google's appointment page. |
| Google account | team@lineararccreative.com is signed in to Chrome as account `/u/4`. The owner approves every Google permission screen. |

## Lessons

- **A booking test books for real.** Test the script with times outside the call windows or with bad input. On 13 Dec a "too soon" test was 14 hours ahead, booked Monday 11:45, and was deleted with the owner's yes.
- Don't run QA while a rebuild is going: it reads a half-written `out/`.
- Files use CRLF line endings: match them when replacing text with scripts.

## Hand-off checklist

1. `git status` clean; nothing unpushed; open pull requests listed above or merged.
2. Live site checked by eye (hero, section under it, booking) and the calendar shows free times.
3. "Live now" and "Waiting" above brought up to date; date and commit in "Last updated". The map (`docs/map/index.html`: NEEDS, WORK, records, "Updated" line) matches and is republished to its artifact.
4. `CHANGELOG.md` and `docs/DECISIONS.md` updated where they apply.
5. Background servers you started (ports 4173, 4174) stopped, or noted here.
6. Report: what was done, what wasn't, anything not verified.
