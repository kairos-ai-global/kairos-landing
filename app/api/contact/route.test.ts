import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { POST } from '@/app/api/contact/route'
import { resetRateLimit, MAX_PER_WINDOW } from '@/lib/rateLimit'

function request(body: unknown, ip = '1.2.3.4'): Request {
  return new Request('http://localhost/api/contact', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': ip },
    body: JSON.stringify(body),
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
