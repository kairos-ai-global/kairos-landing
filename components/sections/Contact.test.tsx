import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Contact } from '@/components/sections/Contact'
import { es } from '@/content/es'

afterEach(() => {
  vi.restoreAllMocks()
})

describe('Contact', () => {
  it('labels every field from content', () => {
    render(<Contact content={es} />)
    expect(screen.getByLabelText(new RegExp(es.contact.labels.name))).toBeInTheDocument()
    expect(screen.getByLabelText(new RegExp(es.contact.labels.email))).toBeInTheDocument()
    expect(screen.getByLabelText(new RegExp(es.contact.labels.message))).toBeInTheDocument()
  })

  it('shows the success message after a successful submit', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(JSON.stringify({ ok: true }), { status: 200 })),
    )
    const user = userEvent.setup()
    render(<Contact content={es} />)

    await user.type(screen.getByLabelText(new RegExp(es.contact.labels.name)), 'Ada')
    await user.type(screen.getByLabelText(new RegExp(es.contact.labels.email)), 'ada@example.com')
    await user.type(screen.getByLabelText(new RegExp(es.contact.labels.message)), 'Hola')
    await user.click(screen.getByRole('button', { name: es.contact.submit }))

    await waitFor(() => {
      expect(screen.getByText(es.contact.success)).toBeInTheDocument()
    })
  })

  it('localises a server field error code', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response(JSON.stringify({ ok: false, errors: { email: 'email' } }), { status: 400 }),
      ),
    )
    const user = userEvent.setup()
    render(<Contact content={es} />)

    await user.type(screen.getByLabelText(new RegExp(es.contact.labels.name)), 'Ada')
    await user.type(screen.getByLabelText(new RegExp(es.contact.labels.email)), 'ada@example.com')
    await user.type(screen.getByLabelText(new RegExp(es.contact.labels.message)), 'Hola')
    await user.click(screen.getByRole('button', { name: es.contact.submit }))

    await waitFor(() => {
      expect(screen.getByText(es.contact.errors.email)).toBeInTheDocument()
    })
  })

  it("localises the server's too_long code, and never renders the raw code", async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response(JSON.stringify({ ok: false, errors: { message: 'too_long' } }), {
            status: 400,
          }),
      ),
    )
    const user = userEvent.setup()
    render(<Contact content={es} />)

    await user.type(screen.getByLabelText(new RegExp(es.contact.labels.name)), 'Ada')
    await user.type(screen.getByLabelText(new RegExp(es.contact.labels.email)), 'ada@example.com')
    await user.type(screen.getByLabelText(new RegExp(es.contact.labels.message)), 'Hola')
    await user.click(screen.getByRole('button', { name: es.contact.submit }))

    await waitFor(() => {
      expect(screen.getByText(es.contact.errors.tooLong)).toBeInTheDocument()
    })
    // The wire code itself must never reach the page.
    expect(screen.queryByText('too_long')).not.toBeInTheDocument()
  })

  it("localises the server's failed fallback code", async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response(JSON.stringify({ ok: false, errors: { name: 'failed' } }), { status: 400 }),
      ),
    )
    const user = userEvent.setup()
    render(<Contact content={es} />)

    await user.type(screen.getByLabelText(new RegExp(es.contact.labels.name)), 'Ada')
    await user.type(screen.getByLabelText(new RegExp(es.contact.labels.email)), 'ada@example.com')
    await user.type(screen.getByLabelText(new RegExp(es.contact.labels.message)), 'Hola')
    await user.click(screen.getByRole('button', { name: es.contact.submit }))

    await waitFor(() => {
      expect(screen.getByText(es.contact.errors.failed)).toBeInTheDocument()
    })
  })

  it('shows the rate limit message on a 429', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response(JSON.stringify({ ok: false, error: 'rate_limited' }), { status: 429 }),
      ),
    )
    const user = userEvent.setup()
    render(<Contact content={es} />)

    await user.type(screen.getByLabelText(new RegExp(es.contact.labels.name)), 'Ada')
    await user.type(screen.getByLabelText(new RegExp(es.contact.labels.email)), 'ada@example.com')
    await user.type(screen.getByLabelText(new RegExp(es.contact.labels.message)), 'Hola')
    await user.click(screen.getByRole('button', { name: es.contact.submit }))

    await waitFor(() => {
      expect(screen.getByText(es.contact.errors.rateLimited)).toBeInTheDocument()
    })
  })
})
