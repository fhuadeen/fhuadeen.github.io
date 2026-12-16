/**
 * POST /api/card-contact: the "Let's swap contacts" form on the digital
 * business card (/card/), sent on to the "Business Card contact form" Google
 * Form (responses land in its sheet).
 *
 * The browser posts JSON here; this checks the answers and the Cloudflare
 * Turnstile token, then posts them to the form's formResponse from the server,
 * so a refusal by Google (an entry ID changed after editing the form) reaches
 * the visitor as an error instead of being lost.
 *
 * Editing the Google Form's questions means updating ENTRY below: read the IDs
 * from FB_PUBLIC_LOAD_DATA_ in the form's public page. Built like
 * functions/api/demo-request.js in Foslah's new-fosbiz-site and lodgiq-website.
 *
 * Needs the TURNSTILE_SECRET_KEY secret on the Pages project. Never logs answers.
 */

const FORM_ID = '1FAIpQLScQzIcb6Rn7hgVGF__aJy7X1ZRbfMIt-SolHv4GelL9NqhpYQ'
const ENTRY = {
  name: 'entry.1726430456',
  email: 'entry.194445075',
  phone: 'entry.609519749',
}
const MAX_LENGTH = { name: 200, email: 254, phone: 30 }
const REQUIRED = ['name', 'email']
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PHONE_RE = /^\+?[0-9][0-9\s().-]{5,28}$/

const json = (status, body) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  })

function readAnswers(body) {
  const answers = {}
  for (const key of Object.keys(MAX_LENGTH)) {
    const value = typeof body[key] === 'string' ? body[key].trim() : ''
    if (value.length > MAX_LENGTH[key]) return { error: 'too_long', field: key }
    answers[key] = value
  }
  const missing = REQUIRED.find((key) => !answers[key])
  if (missing) return { error: 'missing', field: missing }
  if (!EMAIL_RE.test(answers.email)) return { error: 'invalid_email', field: 'email' }
  if (answers.phone && !PHONE_RE.test(answers.phone)) return { error: 'invalid_phone', field: 'phone' }
  return { answers }
}

async function turnstileOk(token, secret, ip) {
  if (!token || !secret) return false
  const form = new FormData()
  form.append('secret', secret)
  form.append('response', token)
  if (ip) form.append('remoteip', ip)
  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: form,
    })
    const outcome = await res.json()
    return outcome.success === true
  } catch {
    return false
  }
}

async function sendToGoogleForm(answers) {
  const form = new URLSearchParams()
  form.append(ENTRY.name, answers.name)
  form.append(ENTRY.email, answers.email)
  if (answers.phone) form.append(ENTRY.phone, answers.phone)
  try {
    const res = await fetch(`https://docs.google.com/forms/d/e/${FORM_ID}/formResponse`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: form,
      redirect: 'manual',
    })
    return res.status === 200
  } catch {
    return false
  }
}

export async function onRequestPost({ request, env }) {
  let body
  try {
    body = await request.json()
  } catch {
    return json(400, { ok: false, error: 'bad_request' })
  }
  if (!body || typeof body !== 'object') return json(400, { ok: false, error: 'bad_request' })
  // Honeypot: people never see this field; pretend it worked.
  if (body.website) return json(200, { ok: true })

  const { answers, error, field } = readAnswers(body)
  if (error) return json(400, { ok: false, error, field })

  const ip = request.headers.get('CF-Connecting-IP')
  if (!(await turnstileOk(body.turnstileToken, env.TURNSTILE_SECRET_KEY, ip))) {
    return json(403, { ok: false, error: 'verification_failed' })
  }
  if (!(await sendToGoogleForm(answers))) return json(502, { ok: false, error: 'not_sent' })
  return json(200, { ok: true })
}

export const onRequest = () => json(405, { ok: false, error: 'method_not_allowed' })
