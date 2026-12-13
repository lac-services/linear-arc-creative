# Decisions

Short records of choices that shape the site, newest first. Add one when a choice would surprise the next person.

| Date | Decision | Why |
|---|---|---|
| 2026-12-13 | The crew rail shows AI products, not people from AI companies | Named people and their photos would suggest they work with or endorse Linear Arc |
| 2026-12-13 | New booking calendar books through an Apps Script web app on team@, and stays off until it is deployed | GitHub Pages has no server; the calendar never says "booked" unless Google Calendar accepted it |
| 2026-12-13 | Library components keep their shadcn colour names, set to brand colours only inside their wrappers (`crew.css`) | Nothing else on the page changes colour |
| 2026-12-07 | Phone header: name stays, "Schedule a chat" becomes an icon; menu becomes a mega menu (after the LAC platform's) | The brand is visible on phones and the menu doubles as a map of the page |
| 2026-12-07 | Original film kept in `assets/source/` and in Drive (Brand) | The site's films are graded copies; the original is needed to re-edit |
| 2026-12-06 | Branded confirmation email sent by Apps Script on team@, in addition to Google's invite | Google's own email can't be restyled; the script needs no server and no stored secrets |
| 2026-12-06 | Visitors pick a 30-minute slot on the week chart before Google's calendar | Faster booking; Google doesn't allow pre-selecting a time, so the pick is shown above its calendar |
| 2026-12-06 | One floating row: page guide · Roadmap Review · back to top | Keeps the call to action and navigation in thumb reach without covering content |
| 2026-12-06 | Plus Jakarta Sans everywhere; Orbitron only in the logo | Consistent type across the page |
| 2026-12-06 | Background films in a fixed 16:9 frame (max 1280px) | Never stretched or blown up on large screens |
| 2026-12-06 | Repository in the lac-services GitHub organization (Team plan) | Shared security features, ownership outside a personal account |
| 2026-12-05 | Static export on GitHub Pages, no server | Nothing to patch or pay for; fast; fewer moving parts |
| 2026-12-05 | Security policy as a meta tag | GitHub Pages can't set response headers |
| 2026-12-05 | Dependabot for security fixes only | Keeps pull requests few and meaningful |
