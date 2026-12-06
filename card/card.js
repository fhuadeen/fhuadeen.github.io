// The "Let's swap contacts" form on /card/ (card/index.html).
// Posts to functions/api/card-contact.js (a Cloudflare Pages Function),
// which sends it to the Google Form,
// then opens card/fhuad-balogun.vcf so the visitor can save the contact.

const VCARD = '/card/fhuad-balogun.vcf'
const ENDPOINT = '/api/card-contact'
const FALLBACK = 'Please try again, or message us on WhatsApp. You can still save my contact below.'
const MESSAGES = {
  missing: 'Please fill in this field.',
  invalid_email: 'Please enter a valid email address.',
  invalid_phone: 'Please enter a valid phone number.',
  too_long: 'This is too long.',
  verification_failed: 'We could not check you are not a robot. Please try again.',
  not_sent: `Your details did not go through. ${FALLBACK}`,
  network: `We could not reach the server. ${FALLBACK}`,
}
const HINTS = { name: 'swap-name-hint', email: 'swap-email-hint', phone: 'swap-phone-hint' }
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PHONE_RE = /^\+?[0-9][0-9\s().-]{5,28}$/
const IN_APP_RE = /FBAN|FBAV|Instagram|LinkedInApp|Line\/|Snapchat|TikTok|\bwv\b|WhatsApp/i

function setHint(form, field, text) {
  const input = form.elements[field]
  const hint = document.getElementById(HINTS[field])
  if (!input || !hint) return
  hint.textContent = text || ''
  input.setAttribute('aria-invalid', text ? 'true' : 'false')
  if (text) input.setAttribute('aria-describedby', HINTS[field])
  else input.removeAttribute('aria-describedby')
}

function fieldError(field, value) {
  if (field !== 'phone' && !value) return MESSAGES.missing
  if (field === 'email' && !EMAIL_RE.test(value)) return MESSAGES.invalid_email
  if (field === 'phone' && value && !PHONE_RE.test(value)) return MESSAGES.invalid_phone
  return ''
}

function check(form, values) {
  let first = null
  for (const field of Object.keys(HINTS)) {
    const text = fieldError(field, values[field])
    setHint(form, field, text)
    if (text && !first) first = field
  }
  if (first) form.elements[first].focus()
  return !first
}

function showAlert(text) {
  const alert = document.getElementById('swap-alert')
  alert.textContent = text
  alert.hidden = !text
}

function track(name) {
  if (typeof window.gtag === 'function') window.gtag('event', name, { form: 'business_card' })
}

function readValues(form) {
  const data = new FormData(form)
  return {
    name: (data.get('name') || '').trim(),
    email: (data.get('email') || '').trim(),
    phone: (data.get('phone') || '').trim(),
    website: data.get('website') || '',
    turnstileToken: data.get('cf-turnstile-response') || '',
  }
}

async function post(values) {
  try {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(values),
    })
    return await res.json()
  } catch {
    return { ok: false, error: 'network' }
  }
}

function finish(form) {
  form.hidden = true
  document.getElementById('save-contact').textContent = 'Save my contact'
  const done = document.getElementById('swap-done')
  done.hidden = false
  done.focus()
  track('generate_lead')
  window.location.href = VCARD
}

async function submit(event) {
  event.preventDefault()
  const form = event.currentTarget
  const values = readValues(form)
  showAlert('')
  if (!check(form, values)) return
  if (!values.turnstileToken) return showAlert(MESSAGES.verification_failed)

  const button = form.querySelector('button[type="submit"]')
  const label = button.textContent
  button.disabled = true
  button.textContent = 'Sending…'
  const result = await post(values)
  button.disabled = false
  button.textContent = label

  if (result.ok) return finish(form)
  if (result.field && HINTS[result.field]) setHint(form, result.field, MESSAGES[result.error] || MESSAGES.missing)
  else showAlert(MESSAGES[result.error] || `Something went wrong. ${FALLBACK}`)
  if (window.turnstile) window.turnstile.reset()
}

document.getElementById('swap-form').addEventListener('submit', submit)
document.getElementById('save-contact').addEventListener('click', () => track('save_contact'))
if (IN_APP_RE.test(navigator.userAgent)) document.getElementById('inapp-note').hidden = false
