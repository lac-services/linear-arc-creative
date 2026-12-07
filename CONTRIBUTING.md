# Contributing

## Who decides

The owner (team@lineararccreative.com) approves anything that changes the live site, DNS, email, Google accounts or repository settings. AI assistants and collaborators propose; the owner says yes. See [CLAUDE.md](CLAUDE.md) for the rules assistants follow.

## Branches and pull requests

- `main` is what's live. It can't be deleted or force-pushed.
- Work on a short branch named for the change, e.g. `booking-slot-picker` or `fix-hero-n-alignment`.
- Open a pull request. Fill in the template: what changed, why, and what was checked.
- The **Check** workflow must be green (lint, type check, build).
- For visible changes, run the QA suite ([docs/QA.md](docs/QA.md)) and attach before/after screenshots.
- Merge with **Squash and merge**; delete the branch after merging.

Small, owner-approved fixes may go straight to `main` when the Check steps pass locally (`npm run check`) and QA has been run.

## Reviews

- [.github/CODEOWNERS](.github/CODEOWNERS) requests the owner's review on every pull request.
- Reviewers check: does it do what it says, did QA cover every affected flow, is anything sent, stored or shared that shouldn't be, and is the copy accurate (no invented prices, clients or results).

## Commits

Plain-English subject in the present tense, describing what changed for the visitor or the project:

```
Pick a call slot on the week chart
Back to top sits beside the Roadmap Review button
```

## Code style

- TypeScript, React function components, CSS files next to the components that use them.
- Remove code and styles that no longer have a section (the history keeps them).
- Phone first, no sideways scrolling, visible keyboard focus, reduced motion respected.
- No secrets, keys or personal data in the repository.

## Recording changes

Add a line to [CHANGELOG.md](CHANGELOG.md) for anything a visitor would notice, and to [docs/DECISIONS.md](docs/DECISIONS.md) for choices the next person would ask about.
