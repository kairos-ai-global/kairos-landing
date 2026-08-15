import { contactSchema, MAX_BODY_BYTES, type FieldError } from '@/lib/contactSchema'
import { checkRateLimit } from '@/lib/rateLimit'

// Reading the body at all (request.text()/request.json()) fully buffers it
// before zod ever runs, so the per-field max() checks in contactSchema give
// zero protection against an oversized payload on their own. This is the
// actual cap, enforced against the real byte count below rather than a
// client-supplied content-length header, which can be absent or wrong.
// The only messages allowed out of this handler. Anything else is replaced
// with 'failed'. The schema is supposed to attach one of these codes to every
// rule, but that is a convention a future edit can forget: add a .regex(), a
// .url(), or a new required field without a message argument and zod's own
// English prose ("Invalid", "Required") would otherwise ship straight to a
// Spanish visitor. A test cannot cover rules that do not exist yet. This can.
const CODES = new Set<FieldError>(['required', 'email', 'too_long', 'failed'])

function clientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) {
    // The platform's edge proxy APPENDS its own observed address to any
    // inbound x-forwarded-for rather than replacing it, so a client can
    // prepend arbitrary values (`x-forwarded-for: 1.2.3.4, <real>`) but
    // cannot control the LAST entry. Trust only that last hop. The
    // leftmost entry is the intuitive-looking choice and is entirely
    // attacker-supplied — do not "fix" this back to [0].
    //
    // This is correct for EXACTLY ONE proxy layer in front of the app, which
    // is what Render gives us: it appends the peer address it actually saw.
    // Put a CDN or any second proxy in front and the last hop becomes that
    // edge's own IP, identical for every visitor, so the entire internet
    // collapses into a handful of rate-limit buckets and real users start
    // getting 429s from each other's traffic. It fails silently: nothing
    // errors, the limiter just quietly targets the wrong thing. If another
    // hop is ever added, this must become "Nth from the right" for a known,
    // configured N.
    const hops = forwarded
      .split(',')
      .map((hop) => hop.trim())
      .filter(Boolean)
    if (hops.length > 0) return hops[hops.length - 1]
  }
  return request.headers.get('x-real-ip') ?? 'unknown'
}

export async function POST(request: Request): Promise<Response> {
  if (!checkRateLimit(clientIp(request))) {
    return Response.json({ ok: false, error: 'rate_limited' }, { status: 429 })
  }

  let raw: string
  try {
    raw = await request.text()
  } catch {
    return Response.json({ ok: false, errors: {} }, { status: 400 })
  }

  // Measure actual bytes, not string length: the Spanish copy this feeds
  // into is full of multibyte UTF-8 characters. This does not rely on a
  // content-length header, which a client can omit entirely (e.g. chunked
  // transfer encoding) or simply lie about, so it is the only check that
  // actually enforces the cap regardless of what the client sends.
  if (new TextEncoder().encode(raw).length > MAX_BODY_BYTES) {
    return Response.json({ ok: false, error: 'too_large' }, { status: 413 })
  }

  let payload: unknown
  try {
    payload = JSON.parse(raw)
  } catch {
    return Response.json({ ok: false, errors: {} }, { status: 400 })
  }

  const parsed = contactSchema.safeParse(payload)

  if (!parsed.success) {
    const errors: Record<string, FieldError> = {}
    for (const issue of parsed.error.issues) {
      const field = String(issue.path[0] ?? '')
      // The schema's messages are error codes, not prose. The client
      // localises them via content.contact.errors. Anything not on the
      // whitelist is degraded to 'failed' rather than passed through, so an
      // untranslatable message is structurally unable to escape.
      const code = issue.message as FieldError
      if (field && !errors[field]) errors[field] = CODES.has(code) ? code : 'failed'
    }
    return Response.json({ ok: false, errors }, { status: 400 })
  }

  // Honeypot: a real user never sees this field. Return 200 so a bot cannot
  // tell it was caught, but drop the submission on the floor.
  if (parsed.data.website.trim() !== '') {
    return Response.json({ ok: true }, { status: 200 })
  }

  const { name, email, company, message } = parsed.data

  // TODO(resend): replace this log with delivery once the account, verified
  // sending domain, and destination address exist. The swap is:
  //
  //   const { Resend } = await import('resend')
  //   await new Resend(process.env.RESEND_API_KEY!).emails.send({
  //     from: 'Kairos <web@aikairos.co>',
  //     to: process.env.CONTACT_TO!,
  //     replyTo: email,
  //     subject: `Contacto web: ${name}`,
  //     text: `${name} <${email}>\n${company}\n\n${message}`,
  //   })
  //
  // Until then the handler still returns 200, so an unconfigured deploy shows
  // the visitor a success state instead of an error.
  //
  // Timing oracle warning: the honeypot branch above returns BEFORE this
  // point, so once it awaits a real network call, a trapped submission will
  // resolve measurably faster than a genuine one even though both return
  // the identical { ok: true } / 200. A bot that times its own request can
  // use that latency gap to learn the trap exists, which defeats the whole
  // point of returning 200 instead of 400 for a honeypot hit. Whoever wires
  // Resend must keep the two paths' latency indistinguishable (e.g. await a
  // matching artificial delay on the honeypot branch), not just match the
  // response shape.
  console.log('[contact]', { name, email, company, message })

  return Response.json({ ok: true }, { status: 200 })
}
