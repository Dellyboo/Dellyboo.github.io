# Local Web Studio
This standalone GitHub Pages section is maintained separately from the generated Next.js root export. Do not overwrite the contents of `local-business/` with older export output. The main portfolio’s published logo and existing contact link are retained; no database or root site settings are changed.

- `index.html`, `studio.css`, `studio.js`: studio overview, carousel, bilingual interface, shared portfolio theme cookie, filtering and inquiry preview.
- `harbor-spice/`, `iron-line/`: unchanged original demos.
- `mori-mornings/`, `petal-studio/`, `kinoko-goods/`: original fictional café, nail and retail samples; `concept.css` and `concept.js` are shared standalone assets.

All previews operate locally in the browser and do not transmit information or make reservations or purchases. All businesses, sample prices and content are fictional illustrations of website capabilities.

## Japan-first studio (8 concepts)
All existing and new routes are fictional, default to Japanese on a fresh visitor session, retain English, preserve example-only transaction flows, and expose explicit design interest or project inquiry submission. Interest uses existing portfolio_messages INSERT and existing EmailJS front-end configuration (publishable browser values only). No schema or provider change. The form requires consent, name, valid reply email, uses a honeypot, in-flight guard and local cooldown; nothing is sent merely by opening a demo, clicking a heart, or generating a preview. It labels a stored inquiry with unconfirmed email separately from accepted notification. Avoid putting secrets or private addresses in these static files; update public browser configuration in interest.js if existing main portfolio contact config changes. Future Next exports must preserve this standalone directory.

## Browser language
The studio and all concept demos use saved manual English/Japanese preference if present, then compatible portfolio language cookie, then ordered browser preferences (regional tags normalized), falling back to English. The automatic initial selection is not written to studio storage; a deliberate switch updates both studio preference and the existing portfolio language cookie. Main static export includes an early locale bootstrap that selects en/fr/ja/sw/rn based on preferred browser languages only when existing manual cookie is absent or invalid. Auto main choice is a session cookie; the existing manual selector retains its longer-lived cookie. Reapply this source-level behavior in the Next.js root layout before hydration and in the locale preference helper on future exports; do not set a long-lived cookie on automatic detection.
