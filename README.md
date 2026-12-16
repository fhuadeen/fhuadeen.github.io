# fhuadeen.github.io

## Logo Colour Codes
- #ff7a57
- #213161

## Business card
`/card/` is the digital business card the QR code opens (not indexed).

The site is deployed at https://fhuad.foslah.com by Cloudflare Pages from GitHub (pushing publishes it; other branches get preview deployments), which also runs `functions/` (Pages Functions).

- `card/index.html`, `card/card.css`, `card/card.js`: photo banner, "Founder, Foslah Technologies", a link to fhuad.foslah.com, Call, WhatsApp, Email and LinkedIn, "What we build" (Fosbiz Cloud, LodgeRev, Foslah Store Assistant), and the "Let's swap contacts" form (name, business email, optional phone) with Turnstile and a hidden honeypot field.
- The form posts to `functions/api/card-contact.js` (`/api/card-contact`), which checks the answers and Turnstile and sends them to the [Business Card contact form](https://forms.gle/xSZgwN8Re8zAoJte6) (`formResponse`). It answers ok only when Google accepts. The form ID and entry IDs are constants at its top: editing the form's questions means updating them (read them from `FB_PUBLIC_LOAD_DATA_` in the form's public page). Turnstile is Foslah's widget (its `foslah.com` hostname covers `fhuad.foslah.com`); its secret is `TURNSTILE_SECRET_KEY` on this site's Pages project. Run locally with `npx wrangler pages dev . --port 8788` and a git-ignored `.dev.vars` holding `TURNSTILE_SECRET_KEY=1x0000000000000000000000000000000AA` (Turnstile's always-pass test secret).
- `card/fhuad-balogun.vcf`: the contact (with photo), opened after the form is sent and by "Just save my contact". iPhones show "Create New Contact"; Android downloads it and opens it in Contacts.
- `card/qr.svg`, `card/qr.png`: the QR code for `https://fhuad.foslah.com/card/?src=qr`, with the logo in the middle (error correction H, so it still scans), made by `card/design/make_qr.py`. The page can change without reprinting it.
- `card/business-card.png`: the softcopy card to share. Source `card/design/business-card.html`; the rebuild command is in its header comment.
- `card/img/`: the photo and the product icons.

## Booking
- [Book a Session (Google Calendar)](https://calendar.app.google/GQVRkgUR2ZghJVWY6)

## Resources
- [AI icons](https://lobehub.com/icons)
- [Tech icons](https://techicons.dev/icons)
- [Free Website Templates](https://templatemo.com/page/2)
- [SVG icons (SVG Repo)](https://www.svgrepo.com/)
- [SVG icons (Get Bootstrap)](https://icons.getbootstrap.com/)
- [Logo Icons](https://www.stickpng.com/img/download/63061e44af6211fb49ecc47a)
