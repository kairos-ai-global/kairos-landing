import { contactSchema, type FieldError } from '@/lib/contactSchema'
import { checkRateLimit } from '@/lib/rateLimit'

function clientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) return forwarded.split(',')[0].trim()
  return request.headers.get('x-real-ip') ?? 'unknown'
}

export async function POST(request: Request): Promise<Response> {
  if (!checkRateLimit(clientIp(request))) {
    return Response.json({ ok: false, error: 'rate_limited' }, { status: 429 })
  }

  let payload: unknown
  try {
    payload = await request.json()
  } catch {
    return Response.json({ ok: false, errors: {} }, { status: 400 })
  }

  const parsed = contactSchema.safeParse(payload)

  if (!parsed.success) {
    const errors: Record<string, FieldError> = {}
    for (const issue of parsed.error.issues) {
      const field = String(issue.path[0] ?? '')
      // The schema's messages are error codes, not prose. The client
      // localises them via content.contact.errors.
      if (field && !errors[field]) errors[field] = issue.message as FieldError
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
  console.log('[contact]', { name, email, company, message })

  return Response.json({ ok: true }, { status: 200 })
}
