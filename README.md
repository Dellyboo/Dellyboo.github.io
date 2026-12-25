# Dellyboo Portfolio — Next.js
The portfolio is a static Next.js App Router application, optimized for GitHub Pages. BOXA-inspired navy, teal and amber styling is retained, with responsive sections, project details, an accessible contact form, multilingual controls, the local studio and a rule-based BOXA FAQ assistant.

## Develop locally
Use Node.js 22.13+ (Node 24 recommended).
```sh
npm ci
npm run dev
```
```sh
npm run typecheck
npm test
npm run build
npm start
```
For browser regression tests: `npx playwright install chromium`, then `npm run test:browser`. The test suite intercepts Supabase and EmailJS requests; it never submits real visitor data. An existing Chromium binary can be supplied with `PLAYWRIGHT_CHROMIUM_EXECUTABLE`.

## Deployment
GitHub Pages continues serving the repository root, so no hosting changes are required. The Next.js source is in `portfolio-next/` and its generated static export is committed at the repository root. To update:
```sh
cd portfolio-next
npm ci
npm run build
node scripts/publish.mjs
cd ..
git status
# Review changes, commit and push to main.
```
The .nojekyll file ensures the generated _next directory is served. Never edit the generated root assets directly. The original website remains recoverable from Git history.

## Supabase
The site uses the **BOXA Cloud** project (owner approved, no new paid project). Only dedicated portfolio-prefixed tables and a private trigger schema were added; no BOXA application tables were modified:
- `portfolio_hobbies`: published public hobby card data. Admins can add/update cards with title, description, HTTPS image_url, icon, sort_order and published.
- `portfolio_messages`: private inquiries, with visitor INSERT-only access, validated fields, request IDs and burst limits. View owner-side in Supabase Table Editor.
- `portfolio_analytics_intake`: accepts only allowlisted opt-in event+locale values, aggregates them, and discards the raw row.
- `portfolio_analytics_daily`: private daily counts; owner-side SELECT only.

The reviewed SQL is in `supabase/portfolio_schema.sql`. It was applied once to the existing project, so don't run it again there. New browser connections use a publishable key, never a service-role key. The public client config is intentionally present in `lib/supabase-public.ts`; overrides can be provided in `.env.local`. EmailJS retains the original public identifiers, with a direct email fallback.
 
## Existing Firebase records
Firebase is no longer used by the application. The three publicly visible fallback hobby cards were preserved in Supabase. Historical private Firestore contact records cannot be imported without an authorized export. Do not delete the Firebase project. If you obtain a JSON export containing arrays or Firestore REST documents, the offline `scripts/prepare-firestore-import.mjs` utility prepares idempotent SQL for review. Backup and review original records; import via an authenticated database owner only. Do not commit exports or private import files.

## Privacy
Essential cookies remember consent and language for 180 days. Analytics are off by default and anonymous daily counts are recorded only after opt-in. Cookie settings can be changed in the footer. Contact messages and chats are never used for tracking. The FAQ assistant does not use or claim to be a remote LLM, and its messages are not stored; optional speech features use browser APIs.

## Content
Project data is maintained in `lib/content.ts`; interface translations in `lib/i18n.ts` and `lib/base-translations.ts`. Project summaries are translated into five languages; technical case-study details, existing hobbies and experience descriptions remain English for now. The two local-business demo sites retain their distinct original fictional branding and bilingual interactions.
