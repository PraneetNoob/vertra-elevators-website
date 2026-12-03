# Hosting handoff

## Recommended complete deployment

Keep the domain registration at Hostinger or GoDaddy and host this application on Cloudflare Workers. Confirm the domain spelling with the owner: earlier work used vertra.in; the handoff conversation also mentioned Veltra.in. Do not change DNS until confirmed.

1. Clone this repository, install Node 22.13+, and run npm ci.
2. Sign in to your team's Cloudflare account with npx wrangler login.
3. Run npx wrangler d1 create vertra-contacts. Replace database_id in wrangler.jsonc with the returned ID.
4. Run npx wrangler r2 bucket create vertra-files. R2 stores historical attachments; no existing attachments are transferred by Git.
5. Run npx wrangler d1 migrations apply DB --remote --config wrangler.jsonc. This creates the tables, including callback contacts and rate limits.
6. Run npx wrangler secret put ADMIN_EMAIL --config wrangler.jsonc. Enter the owner's email. Then set ADMIN_PASSWORD using the same command with that name; use a unique password of at least 20 characters. The owner inbox at /manage uses browser HTTP Basic authentication, username admin. Serve only over HTTPS. The standalone Worker strips caller-supplied identity headers. No customer authentication is required to browse or request a callback.
7. Run npm run check, npm test, then npm run deploy:handoff. This builds with the standalone configuration and deploys the generated Worker/assets configuration. Do not deploy using the old Sites project metadata.
8. In Cloudflare, add the domain as a zone and follow its DNS/nameserver instructions at the registrar. Preserve existing email/MX/TXT records. In Workers & Pages, open this Worker and add the confirmed domain under Settings > Domains & Routes > Custom Domain. Configure www as required.
9. Set PUBLIC_SITE_URL to the confirmed HTTPS origin in the build environment before building, and as a Worker variable. Rebuild/redeploy so canonical URLs and sitemap use the real domain.
10. Test all pages and 42 previews on a phone; submit a consented test callback and verify it appears in /manage. Verify unsigned requests to /api/manage and attachment routes return 401. Export/delete test contacts through the owner inbox.

## OTP (optional, not currently connected)

Callbacks work without SMS. For verified customization configure TWILIO_API_KEY_SID, TWILIO_API_KEY_SECRET, TWILIO_VERIFY_SERVICE_SID and VERTRA_SESSION_SECRET as Worker secrets. Generate a cryptographically random signing secret. Never commit credentials. Verify SMS delivery before launch.

## Existing data

Git contains code/assets/schema, not the hosted customer database or attachment bucket. Export contacts from the existing owner inbox if needed and arrange a separate private data migration. No email, CRM or WhatsApp notifications are configured; callback requests appear in /manage and can be exported to CSV.

## Hostinger-only hosting

Do not upload these files directly into public_html and expect the backend to work. Basic shared hosting cannot run the current Worker/D1/R2 APIs. A Hostinger VPS or Node application still requires a deliberate database/storage/runtime migration and authentication review. Use the Cloudflare/domain route above for the existing implementation.

## References

- Cloudflare custom domains: https://developers.cloudflare.com/workers/configuration/routing/custom-domains/
- D1 migrations: https://developers.cloudflare.com/d1/reference/migrations/
- Vinext Cloudflare deployment: https://github.com/cloudflare/vinext

The original private Sites deployment is independent of this repository; no live DNS or customer data was changed during handoff.

## Deploy through GitHub Actions

The repository now includes .github/workflows/deploy.yml. After creating the Cloudflare D1 database and R2 bucket above, open GitHub Settings > Environments > production. Add secrets CLOUDFLARE_API_TOKEN (restricted to the target Cloudflare account with Workers Scripts edit, D1 edit and R2 edit permissions) and CLOUDFLARE_ACCOUNT_ID. Add environment variables CLOUDFLARE_DATABASE_ID and PUBLIC_SITE_URL. Configure owner/SMS secrets directly on the Cloudflare Worker as above. In GitHub Actions, choose Deploy complete website > Run workflow. The workflow installs, validates, tests, migrates the database and deploys the complete application. No GitHub Pages export is used. Run the workflow again for future deployments.

The initial Cloudflare deployment binds the new vertra-contacts D1 database. Existing private customer records and historical attachments were not migrated. R2 is optional for historical attachments and is not enabled in this initial configuration. Create/bind a bucket before migrating such files. Set ADMIN_EMAIL and a unique ADMIN_PASSWORD in Worker secrets to enable the owner inbox; until then its routes fail closed.

## Number capture and email notifications

OTP has been removed. A mobile number and contact consent are required to customize; name is optional. Leads are saved to D1 before FormSubmit is called. Notifications go to LEAD_NOTIFICATION_EMAIL, falling back to ADMIN_EMAIL. Activate FormSubmit using the email it sends to the recipient. No SMS provider or SMS credentials are needed. The browser session remembers contact capture only to avoid repeatedly showing the form; it does not verify the phone or grant owner access. Email delivery failure does not block customization after the lead is safely saved, and notification acceptance/failure is recorded in the private lead details.

LEAD_NOTIFICATION_EMAIL accepts up to two comma-separated recipient addresses. Each address must activate FormSubmit once. There is no SMS delivery or paid email account configured. The site sends notifications independently to both addresses and records accepted/requested counts privately.
