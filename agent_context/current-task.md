# Current Task

<!-- Task Name (DON'T DELETE THIS COMMENT) -->
Digital business card at /card/ with a contact swap form and a QR code

# Task Type

<!-- feature|fix|improvement (DON'T DELETE THIS COMMENT) -->
feature

## Status

<!-- Not Started|In Progress|Completed (DON'T DELETE THIS COMMENT) -->
Completed

## Background

<!-- What the task entails. You can also add thoughts and planning (DON'T DELETE THIS COMMENT) -->
A softcopy business card whose QR code opens a mobile page: Fhuad's photo and "Founder, Foslah Technologies", contact buttons, the products (Fosbiz Cloud, LodgeRev, Foslah Store Assistant), and a "Let's swap contacts" form. The answers go to the "Business Card contact form" Google Form, then the phone offers to save Fhuad's contact. First built on foslah.com, then moved here (6 Dec 2026). The site is at https://fhuad.foslah.com, deployed by Cloudflare Pages, so the form posts to its own Pages Function (`functions/api/card-contact.js`), which checks Turnstile.

## Goals

<!-- Goals & requirements (DON'T DELETE THIS COMMENT) -->
- `/card/`: rounded photo banner, name, "Founder, Foslah Technologies", a link to fhuad.foslah.com; Call and WhatsApp +234 808 457 8388, fhuad@foslah.com, linkedin.com/in/fhuadeen.
- "What we build" with the three products; the site's own colours (navy #213161, orange #ff7a57), Foslah's only in the product icons.
- Form: name, business email, optional phone; Turnstile and a honeypot; then the vCard opens. "Just save my contact" works without the form.
- vCard with photo, QR code to `https://fhuad.foslah.com/card/?src=qr` with the personal logo in the middle, softcopy card PNG.
- Mobile friendly, not indexed.

## Notes

<!-- Any extra notes (DON'T DELETE THIS COMMENT) -->
- Turnstile: Foslah's widget (site key `0x4AAAAAAGffiMAgoMahuMIq`); its `foslah.com` hostname covers `fhuad.foslah.com`. This site's Pages project needs `TURNSTILE_SECRET_KEY`.

## History

<!-- Keep this updated. Earliest to latest (DON'T DELETE THIS COMMENT) -->
- 2026-12-06: Previous task archived to `agent_context/tasks/`. Branch `feature/business-card` off `dev`. Page, styles, script, vCard, QR and softcopy card built; screenshots checked at phone width; the foslah.com function tested locally with wrangler (CORS preflight, other origins refused, field checks, Turnstile refusal). A real send to the Google Form not tested yet.
- 2026-12-06: Site is fhuad.foslah.com on Cloudflare Pages: the function moved here from foslah-website (same origin, no CORS), URLs, vCard and QR changed to fhuad.foslah.com; website link added to the banner; QR code has the logo in the middle (checked it decodes, also at 240 px).
- 2026-12-06: Committed and merged into `dev`. Still to check once deployed: one real send to the Google Form, and saving the contact on a phone.
