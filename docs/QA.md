# QA

**Rule: every change that a visitor can see or use is checked against every flow, in Chrome's and Safari's engines, on desktop and phone sizes, before it ships.**

## Automated suite (`scripts/qa/qa.mjs`)

```bash
npx playwright install chromium webkit   # once per machine
npm run build && npm run preview         # http://localhost:4173
npm run qa                               # both engines; or: node scripts/qa/qa.mjs webkit 2
```

Sections (pass the numbers to run only some):

| # | Covers |
|---|---|
| 1 | Every way into booking: Start booking, Roadmap Review from far up the page, header and hero buttons, hero arrow, page guide |
| 2 | The booking flow: all 6 areas, all 5 slots (hover colour, tap size, carries into step 3), Back, rail steps, skip picking, Google frame, copy button, Done, X, Esc, click outside, focus, no sideways spill — at 1440, 1024, 390 and 320px |
| 3 | Time zones and edge times: Los Angeles, New York, India, London (across a clock change), just before and just after a slot starts, weekends |
| 4 | Message form: empty and bad email are refused, dropdown stays on screen, one valid send, thank-you, spam trap sends nothing (all posts intercepted) |
| 5 | Header links and lens, phone menu, page guide jumps, floating row in one line, back to top, the switch lined up with the "n" (±2px), setup cards |
| 6 | No sideways scrolling at 11 widths (320–1920), reduced motion, axe accessibility on the page, guide list and booking steps |

Options: `STUB=1` replaces Google's calendar frame with a stub; `W=1` / `D=1` limit section 2 to phone / desktop sizes; `BASE_URL` tests another address (for example the live site, read-only).

## By hand, before a visual change ships

- Look at the hero, stack, signal layer and booking on a real iPhone (Safari) and a desktop browser.
- Compare against the previous version for anything that moved or changed colour unintentionally.
- After deploy, open https://lineararccreative.com and repeat a booking up to Google's calendar (don't confirm a real booking).

## Release record

Note what was checked in the pull request (the template has a checklist) and in [CHANGELOG.md](../CHANGELOG.md).
