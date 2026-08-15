import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { POST } from '@/app/api/contact/route'
import { resetRateLimit, MAX_PER_WINDOW } from '@/lib/rateLimit'
import { contactSchema, MAX_BODY_BYTES } from '@/lib/contactSchema'

function request(body: unknown, ip = '1.2.3.4'): Request {
  return new Request('http://localhost/api/contact', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': ip },
    body: JSON.stringify(body),
  })
}

/** Send an exact body string and/or exact headers, bypassing JSON.stringify. */
function rawRequest(body: string, headers: Record<string, string> = {}): Request {
  return new Request('http://localhost/api/contact', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': '1.2.3.4', ...headers },
    body,
  })
}

const valid = {
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  company: 'Analytical Engines',
  message: 'We would like to talk about a pilot.',
}

beforeEach(() => {
  resetRateLimit()
  vi.spyOn(console, 'log').mockImplementation(() => {})
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('POST /api/contact', () => {
  it('accepts a valid submission', async () => {
    const res = await POST(request(valid))
    expect(res.status).toBe(200)
    await expect(res.json()).resolves.toEqual({ ok: true })
  })

  it('rejects a malformed email with a field error code', async () => {
    const res = await POST(request({ ...valid, email: 'not-an-email' }))
    expect(res.status).toBe(400)
    const body = await res.json()
    expect(body.ok).toBe(false)
    expect(body.errors.email).toBe('email')
  })

  it('rejects missing required fields', async () => {
    const res = await POST(request({ ...valid, name: '', message: '' }))
    expect(res.status).toBe(400)
    const body = await res.json()
    expect(body.errors.name).toBe('required')
    expect(body.errors.message).toBe('required')
  })

  it('treats company as optional', async () => {
    const { company: _company, ...withoutCompany } = valid
    const res = await POST(request(withoutCompany))
    expect(res.status).toBe(200)
  })

  it('silently accepts and discards a honeypot submission', async () => {
    const logSpy = vi.spyOn(console, 'log')
    const res = await POST(request({ ...valid, website: 'http://spam.example' }))

    expect(res.status).toBe(200)
    await expect(res.json()).resolves.toEqual({ ok: true })
    expect(logSpy).not.toHaveBeenCalled()
  })

  it('rejects malformed JSON', async () => {
    const res = await POST(
      new Request('http://localhost/api/contact', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: 'not json',
      }),
    )
    expect(res.status).toBe(400)
  })

  it('rate limits by client IP', async () => {
    for (let i = 0; i < MAX_PER_WINDOW; i++) {
      const ok = await POST(request(valid, '9.9.9.9'))
      expect(ok.status).toBe(200)
    }
    const blocked = await POST(request(valid, '9.9.9.9'))
    expect(blocked.status).toBe(429)
    await expect(blocked.json()).resolves.toEqual({ ok: false, error: 'rate_limited' })
  })

  it('does not rate limit a different IP', async () => {
    for (let i = 0; i < MAX_PER_WINDOW; i++) await POST(request(valid, '9.9.9.9'))
    const other = await POST(request(valid, '8.8.8.8'))
    expect(other.status).toBe(200)
  })
})

describe('POST /api/contact error codes, never prose', () => {
  it('returns the too_long CODE for an over-length field, not an English sentence', async () => {
    const res = await POST(request({ ...valid, name: 'a'.repeat(121) }))

    expect(res.status).toBe(400)
    const body = await res.json()
    expect(body.ok).toBe(false)
    // The exact code. Anything else here is untranslated English reaching a
    // Spanish visitor, which is the entire reason the codes exist.
    expect(body.errors.name).toBe('too_long')
  })

  it('returns too_long for every field that has a max, not just the first', async () => {
    const res = await POST(
      request({
        name: 'a'.repeat(121),
        email: `${'a'.repeat(200)}@example.com`,
        company: 'c'.repeat(161),
        message: 'm'.repeat(4001),
      }),
    )

    expect(res.status).toBe(400)
    const body = await res.json()
    expect(body.errors.name).toBe('too_long')
    expect(body.errors.company).toBe('too_long')
    expect(body.errors.message).toBe('too_long')
  })

  it("returns lowercase 'required' for an absent key, not zod's 'Required'", async () => {
    const { name: _name, ...withoutName } = valid
    const res = await POST(request(withoutName))

    expect(res.status).toBe(400)
    const body = await res.json()
    expect(body.errors.name).toBe('required')
    expect(body.errors.name).not.toBe('Required')
  })

  it('returns required for a field sent as a non-string', async () => {
    const res = await POST(request({ ...valid, name: 123 }))

    expect(res.status).toBe(400)
    const body = await res.json()
    // Not zod's "Expected string, received number".
    expect(body.errors.name).toBe('required')
  })

  it('degrades an unknown message to failed instead of passing prose through', async () => {
    // Simulate a future schema edit that adds a rule without a code, e.g.
    // .regex(...) or .url(). zod would attach its own English prose. The
    // whitelist in the route must replace it, not forward it. This is the
    // case no fuzz test over the CURRENT schema can reach.
    vi.spyOn(contactSchema, 'safeParse').mockReturnValue({
      success: false,
      error: {
        issues: [
          { path: ['name'], message: 'Invalid' },
          { path: ['email'], message: 'String must contain at most 200 character(s)' },
          { path: ['message'], message: 'required' },
        ],
      },
    } as unknown as ReturnType<typeof contactSchema.safeParse>)

    const res = await POST(request(valid))

    expect(res.status).toBe(400)
    const body = await res.json()
    expect(body.errors.name).toBe('failed')
    expect(body.errors.email).toBe('failed')
    // A legitimate code still passes through untouched.
    expect(body.errors.message).toBe('required')
  })

  it('never emits a message containing a space, so no code is prose', async () => {
    const res = await POST(request({ name: 123, email: null, message: undefined, company: [] }))

    expect(res.status).toBe(400)
    const body = await res.json()
    const codes = Object.values(body.errors) as string[]
    expect(codes.length).toBeGreaterThan(0)
    for (const code of codes) {
      expect(code).toMatch(/^[a-z_]+$/)
    }
  })
})

describe('POST /api/contact body size cap', () => {
  it('rejects a body over 64 KB with 413 and the too_large code', async () => {
    // 40k 'é' is 40k JS chars but 80k UTF-8 bytes. A length-based guard would
    // wave this through; the TextEncoder guard must not.
    const body = JSON.stringify({ ...valid, padding: 'é'.repeat(40_000) })
    expect(body.length).toBeLessThan(MAX_BODY_BYTES)
    expect(new TextEncoder().encode(body).length).toBeGreaterThan(MAX_BODY_BYTES)

    const res = await POST(rawRequest(body))

    expect(res.status).toBe(413)
    await expect(res.json()).resolves.toEqual({ ok: false, error: 'too_large' })
  })

  it('rejects an all-ASCII body over the cap with 413', async () => {
    const body = JSON.stringify({ ...valid, padding: 'a'.repeat(70_000) })
    expect(new TextEncoder().encode(body).length).toBeGreaterThan(MAX_BODY_BYTES)

    const res = await POST(rawRequest(body))

    expect(res.status).toBe(413)
    await expect(res.json()).resolves.toEqual({ ok: false, error: 'too_large' })
  })

  it('still accepts a large body that stays under the cap', async () => {
    const body = JSON.stringify({ ...valid, padding: 'a'.repeat(60_000) })
    expect(new TextEncoder().encode(body).length).toBeLessThan(MAX_BODY_BYTES)

    const res = await POST(rawRequest(body))

    expect(res.status).toBe(200)
    await expect(res.json()).resolves.toEqual({ ok: true })
  })

  it('does not trust a lying content-length header', async () => {
    // Claim a tiny body while sending an oversized one. The guard measures
    // the bytes it actually read, so the header buys the client nothing.
    const body = JSON.stringify({ ...valid, padding: 'a'.repeat(70_000) })
    const res = await POST(rawRequest(body, { 'content-length': '10' }))

    expect(res.status).toBe(413)
  })
})

describe('POST /api/contact x-forwarded-for spoofing', () => {
  it('ignores a varying leftmost hop and still rate limits on the last hop', async () => {
    // Only the final hop is appended by the platform's own proxy, so it is
    // the one entry a client cannot forge. Varying everything to its left
    // must not buy a fresh bucket.
    for (let i = 0; i < MAX_PER_WINDOW; i++) {
      const res = await POST(rawRequest(JSON.stringify(valid), {
        'x-forwarded-for': `10.0.0.${i}, 172.16.0.${i}, 4.4.4.4`,
      }))
      expect(res.status).toBe(200)
    }

    const blocked = await POST(rawRequest(JSON.stringify(valid), {
      'x-forwarded-for': '203.0.113.7, 198.51.100.9, 4.4.4.4',
    }))

    expect(blocked.status).toBe(429)
    await expect(blocked.json()).resolves.toEqual({ ok: false, error: 'rate_limited' })
  })

  it('does key on the last hop, so a genuinely different last hop is fresh', async () => {
    for (let i = 0; i < MAX_PER_WINDOW; i++) {
      await POST(rawRequest(JSON.stringify(valid), { 'x-forwarded-for': '10.0.0.1, 4.4.4.4' }))
    }
    expect(
      (await POST(rawRequest(JSON.stringify(valid), { 'x-forwarded-for': '10.0.0.1, 4.4.4.4' })))
        .status,
    ).toBe(429)

    const other = await POST(
      rawRequest(JSON.stringify(valid), { 'x-forwarded-for': '10.0.0.1, 5.5.5.5' }),
    )
    expect(other.status).toBe(200)
  })

  it('tolerates whitespace and empty hops without keying on an empty string', async () => {
    for (let i = 0; i < MAX_PER_WINDOW; i++) {
      const res = await POST(
        rawRequest(JSON.stringify(valid), { 'x-forwarded-for': '  1.1.1.1 ,  6.6.6.6  ' }),
      )
      expect(res.status).toBe(200)
    }

    const blocked = await POST(
      rawRequest(JSON.stringify(valid), { 'x-forwarded-for': '9.8.7.6,6.6.6.6' }),
    )
    expect(blocked.status).toBe(429)
  })
})
