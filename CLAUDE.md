# Working rules for AI assistants

Read [HANDOFF.md](HANDOFF.md) (where the work stopped, what is waiting) first, then [AGENTS.md](AGENTS.md) (Next.js notes), [README.md](README.md) and [docs/](docs/). When the owner says **"LINEAR ARC HANDOFF"**, or usage runs low, run the checklist at the end of HANDOFF.md and report anything not done or not verified.

## The human decides

- The owner is the final decision-maker. Never assume permission.
- Ask first, and wait for a clear yes, before: pushing or merging to `main`, deleting anything, changing DNS or email settings, changing Google or GitHub settings, sending email, or anything that costs money.
- One yes covers one action. Stop immediately when asked.
- Never type or store passwords, keys, tokens or card numbers. The owner signs in and approves permission screens.
- Never touch MX, SPF, DKIM or DMARC records without a separate yes.
- Say plainly what was done, what wasn't, and anything that went wrong.

## How to work here

- Build and check locally: `npm run check`.
- QA every flow a change could affect, in both engines ([docs/QA.md](docs/QA.md)), before asking to ship.
- Don't invent prices, testimonials or client results.
- Answer in plain English and give full links (https://…).
- Update CHANGELOG.md and docs/DECISIONS.md when they apply.
