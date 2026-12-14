# Changelog

Visitor-facing changes and project milestones, newest first.

## Unreleased
- Positioning: forward-deployed engineers for businesses, forward-deployed creatives for brands (section under the hero, the "Who is this for?" switch, a "What does forward-deployed … mean?" question on each side, Google description).
- Booking section: a "Who is this for?" switch (Brands & creators / Entrepreneurs & businesses); the intro line and the questions follow the side picked. Questions restyled as one glass panel with turning chevrons. Send a message restyled in the booking card's dark violet glass.
- Booking pop-up: centred on every screen and every step fits without scrolling (slimmer choices and call plan on phones; Google's calendar fills the last step).
- Hero label and line: "Contextual Intelligence, Creative Marketing & Secured Systems"; "We help entrepreneurs, brands and businesses navigate emerging technology, build creative assets, engineer intelligent systems, secure digital platforms, and evolve for the Quantum Leap." The security section (countdown, timeline, exposure sliders) is off the page; the menu links to Creative instead.
- New section under the hero (the hero, its robot film and its words are unchanged; its card stack gains five cards: Forward-deployed engineers, Forward-deployed creatives, Creative Link for brands, Creative Link for creators, Content system): "Your brand and business, switched on." introduces the two sides, Creative (brand, marketing and Creative Link, where brands meet the right creators) and Business systems (AI, integrations and automations for entrepreneurs and small businesses). Under it, "Your creative crew, on call": a lanyard rail of AI tools from the leading AI companies (Claude, Gemini, ChatGPT, Perplexity, ElevenLabs, Suno and your own agent), with a Creative Link button.
- Wording below the hero: business stack intro, a creative AI example, why-now line, booking topics (including Creative Link for brands and for creators), a Creative Link question in the FAQ, and the page's Google description.
- "Pick a time" is now the Linear Arc calendar: it reads team@'s free time live and books the call with a Google Meet invite (Apps Script "Linear Arc - Booking API" on team@, deployed 13 Dec 2026; `booking-api/`). Google's appointment page stays as the fallback (`NEXT_PUBLIC_BOOKING_API=off`).
- Phones: the header shows the Linear Arc Creative name; "Schedule a chat" becomes a round calendar button with an orbiting light.
- Phones and tablets: the menu opens as a mega menu: section cards with icons and a line each, plus Schedule a chat and Email us.
- Footer redesigned in the header's style: glass panel, aurora edge, page links as a rail (now including AI models), email button.

## 2026-12-07
- New copy: hero ("…evolve for the Quantum Leap.") and the stack intro ("…integrated autonomy layer that thinks, and acts proactively…").
- Repository set up with docs (architecture, runbook, QA, decisions), contributing and security guides, code owners, pull request and issue templates, and the QA suite in `scripts/qa/`.
- Removed 631 unused style rules left from earlier designs (page unchanged, checked pixel by pixel).
- Original background film kept in `assets/source/robot-original.mp4`.

## 2026-12-06
- Branded "You're booked" confirmation email (Apps Script on team@).
- Booking: pick a 30-minute slot on the week chart; it carries into Google's calendar step.
- Hero: tighter spacing, seal beside the setup cards, accent colours follow the top card, switch lined up with the "n" on every browser.
- Phone: stack layer cards float around the stack.
- Floating row: page guide, Roadmap Review, back to top.
- Glass header with a section lens and scroll line; "AI models" link.
- Compact AI model list; Plus Jakarta Sans throughout; background films in a fixed frame.
- `www` now points to the lac-services organization; GitHub DNS check passes.
- Moved to the lac-services GitHub organization; Dependabot, secret scanning, CodeQL and private vulnerability reporting on.

## 2026-12-05
- New Next.js site: hero, your stack, signal layer (AI models, why now, security), booking console, message form.
- QA pass: accessibility, small phones, spam trap, security policy, share image.
