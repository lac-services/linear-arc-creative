# Security

## Reporting a vulnerability

Please report it privately, not in a public issue:

- GitHub: **Security → Report a vulnerability** at https://github.com/lac-services/linear-arc-creative/security/advisories/new
- Or email team@lineararccreative.com

We aim to reply within 3 business days.

## What's in scope

The website at https://lineararccreative.com and this repository: the page, its security policy, the booking and message flows, and the booking confirmation script in `email/`.

## What we have in place

- Content Security Policy limiting scripts, frames and form posts to known origins
- HTTPS enforced on GitHub Pages
- No secrets in the repository; secret scanning with push protection
- Dependabot alerts and security updates; CodeQL code scanning
- `main` protected from deletion and force-push
