# Architecture

## In one paragraph

A single page, built with Next.js as a **static export** (`output: "export"` in `next.config.ts`). The build produces plain HTML, CSS and JavaScript in `out/`, which GitHub Pages serves at https://lineararccreative.com. There is no server, database or API of our own: bookings go to Google Calendar, messages go to a Google Form, and the confirmation email is sent by a Google Apps Script on team@lineararccreative.com.

```
Visitor ──► lineararccreative.com (GitHub Pages, HTTPS)
              │
              ├─ "Schedule a chat" ──► Google Calendar appointment page (embedded)
              │                              │
              │                              └─► booking on team@'s calendar ──► Apps Script ──► branded email to the guest
              │
              └─ "Send a message" ──► Google Form "Linear Arc Creative Intake" (team@'s Drive)
```

## The page, top to bottom

| Part | File | Notes |
|---|---|---|
| Header (glass capsule, section lens, scroll line) | `src/components/site/SiteNav.tsx` | Pinned; mega menu below 1080px; icon call to action below 560px |
| Hero ("switched on", setup cards, seal) | `src/components/site/Hero.tsx` → `src/components/ui/provably.tsx` | Accent colours follow the top setup card |
| Background films | `HeroVideo.tsx`, `v2/V2Video.tsx` | 16:9 frame, max 1280px, paused off screen |
| Your stack | `src/components/ui/stack-hero.tsx` | Five layers; opens on hover, or by itself on phones |
| AI models, Why now, Security | `src/components/v2/Router.tsx`, `Gap.tsx`, `Clock.tsx` | The dark "signal layer" |
| Review your roadmap (booking + message form) | `src/components/site/Sections.tsx`, `BookingFlow.tsx` | Three-step booking pop-up |
| Page guide, Roadmap Review, back to top | `src/components/site/PageGuide.tsx` | One floating row after the hero |
| Footer | `src/components/site/Footer.tsx` | Glass panel matching the header |

Section order lives in `src/app/page.tsx`; metadata, fonts and the security policy in `src/app/layout.tsx`.

## Booking flow

`BookingFlow.tsx`: **area of inquiry → what to expect (pick a 30-minute slot on the week chart) → Google's calendar**. Weekly call windows are in `WINDOWS` (Pacific time) and must match the appointment schedule's hours in Google Calendar. Slots run back to back from each window's start, the way Google offers them. Google does not let a website pre-select a time inside its calendar, so the chosen slot is shown above it for the visitor to tap.

The floating **Roadmap Review** button opens the same flow from anywhere by dispatching a `la:book` window event.

## Security

- Content Security Policy as a `<meta>` tag (GitHub Pages can't set headers): scripts, styles and media from our own origin; frames only from `calendar.google.com`; form posts only to `docs.google.com`.
- No secrets in the repository or the built site. The only third-party addresses are the public booking page and the public form.
- The message form has a hidden spam-trap field and length limits.
- Repository: Dependabot alerts and security updates, secret scanning with push protection, CodeQL, private vulnerability reporting, and a ruleset that blocks deleting or force-pushing `main`.

## Performance

- Animations use compositor-only properties; sections pause their CSS animations while off screen (`OffscreenPause.tsx`).
- Films are pre-graded (tone and softness baked into the files) so the browser plays plain video.
- Fonts are self-hosted through `next/font`.
