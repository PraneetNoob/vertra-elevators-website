# Vertra Elevators — complete website handoff

Start with [HOSTING-HANDOFF.md](HOSTING-HANDOFF.md). This repository includes the complete website, all 42 cabin previews and 3D design presets, images, fonts, source, lockfile and database migrations.

## Hosting decision

The current application uses React/TypeScript, Vinext, Cloudflare Workers, D1 and R2. It is **not a static HTML website**. Uploading to Hostinger public_html or enabling ordinary Node hosting will not preserve its database and server APIs.

The straightforward migration is Cloudflare Workers hosting with the domain registered at Hostinger/GoDaddy. Hostinger can remain the domain registrar. A Hostinger-only server deployment requires a backend/database port; this repository does not claim that port is complete.

## Quick start

Node 22.13 or later. Run npm ci, npm run check and npm test. For standalone hosting use npm run build:handoff, following the hosting guide first.

No credentials, existing customer contacts, real database files or private attachments are included. Current content includes the latest callback form and designer-curated order of all 42 cabins. Customers share a number without OTP to customize; lead notifications use FormSubmit and require one-time recipient activation.

This public repository is for the Vertra team handoff. No open-source license is granted to proprietary branding, website content or assets. Individual dependency/font licenses remain applicable.
