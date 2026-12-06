# Linear Arc Creative — lineararccreative.com

One-page site for Linear Arc Creative: applied intelligence and advanced systems. *Engineering what comes next.*

Built with Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Motion and Plus Jakarta Sans.

## Work on it

```bash
npm ci
npm run dev        # http://localhost:3000
npm run lint
npm run build      # static site in out/
```

## How it goes live

`next.config.ts` uses `output: "export"`, so the build is plain HTML, CSS and JS in `out/`.
`.github/workflows/pages.yml` builds that on every push to `main` and deploys it to GitHub Pages.
`public/CNAME` keeps the custom domain `lineararccreative.com`.

Before the first deploy from Actions: repository **Settings → Pages → Build and deployment → Source: GitHub Actions**.

## Where things are

- `src/app/page.tsx` — section order
- `src/components/site/` — the site's sections, booking pop-up (`BookingFlow.tsx`), message form, footer, `site.css`
- `src/components/site/booking.ts` — the Google Calendar booking page (team@lineararccreative.com)
- `src/components/ui/` — the hero (`provably.tsx`) and the stack hero
- `public/media/` — the background silhouette video and its still

## History

`main` up to commit 1a2a64e is the previous single-file site (index.html + video).
