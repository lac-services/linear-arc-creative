# Linear Arc Creative — lineararccreative.com

The website for **Linear Arc Creative**: applied intelligence and advanced systems. *Engineering what comes next.*

| | |
|---|---|
| Live site | https://lineararccreative.com |
| Repository | https://github.com/lac-services/linear-arc-creative |
| Owner | Linear Arc Creative (team@lineararccreative.com) |
| Hosting | GitHub Pages, deployed by GitHub Actions on every push to `main` |
| Stack | Next.js 16 (static export), React 19, TypeScript, Tailwind CSS 4, Motion, Plus Jakarta Sans |

## Quick start

```bash
nvm use            # Node 22 (see .nvmrc)
npm ci
npm run dev        # http://localhost:3000
npm run check      # lint + type check + production build (what CI runs)
```

Full QA in Chrome's and Safari's engines (see [docs/QA.md](docs/QA.md)):

```bash
npx playwright install chromium webkit   # once
npm run build && npm run preview         # serves out/ on http://localhost:4173
npm run qa                               # in a second terminal
```

## How changes reach the live site

1. Work on a branch, open a pull request. The **Check** workflow runs lint, type check and build.
2. Run the QA suite for anything a visitor can see or use.
3. Merge to `main`. **Deploy site to GitHub Pages** builds `out/` and publishes it (about 1 minute).
4. Rolling back is reverting the commit on `main` (see [docs/RUNBOOK.md](docs/RUNBOOK.md)).

Details: [CONTRIBUTING.md](CONTRIBUTING.md).

## Repository map

```
.github/            CI and deploy workflows, Dependabot, code owners, PR and issue templates
assets/source/      Original media kept for re-editing (not published)
docs/               Architecture, runbook, QA, decisions
email/              Branded booking confirmation (Google Apps Script on team@)
public/             Files served as-is: CNAME, robots, sitemap, share image, media, email logo
scripts/qa/         Automated QA suite (Playwright + axe)
src/app/            Page shell: layout, metadata, security policy, section order
src/components/     The site: hero, stack, signal layer, booking, form, header, page guide
```

## Documentation

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): how the site is built and what talks to what
- [docs/RUNBOOK.md](docs/RUNBOOK.md): deploys, rollbacks, domain and DNS, booking calendar, email, form
- [docs/QA.md](docs/QA.md): what gets checked before anything ships, and how
- [docs/DECISIONS.md](docs/DECISIONS.md): decisions and the reasons behind them
- [CONTRIBUTING.md](CONTRIBUTING.md): branches, reviews, commits
- [SECURITY.md](SECURITY.md): reporting a vulnerability
- [CHANGELOG.md](CHANGELOG.md): what changed and when
