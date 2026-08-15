'use client'

import { useState } from 'react'
import type { SiteContent } from '@/content/types'
import { Reveal } from '@/components/motion/Reveal'
import styles from './Contact.module.css'

type Status = 'idle' | 'sending' | 'sent'
type FieldName = 'name' | 'email' | 'company' | 'message'

const FIELD_NAMES: readonly FieldName[] = ['name', 'email', 'company', 'message']

function isFieldName(value: string): value is FieldName {
  return (FIELD_NAMES as readonly string[]).includes(value)
}

export function Contact({ content }: { content: SiteContent }) {
  const { contact } = content
  const [status, setStatus] = useState<Status>('idle')
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({})
  const [formError, setFormError] = useState<string | null>(null)

  function messageFor(code: string): string {
    if (code === 'required') return contact.errors.required
    if (code === 'email') return contact.errors.email
    if (code === 'too_long') return contact.errors.tooLong
    return contact.errors.failed
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatus('sending')
    setErrors({})
    setFormError(null)

    const data = Object.fromEntries(new FormData(event.currentTarget))

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(data),
      })
      const body = await res.json()

      if (res.status === 429) {
        setFormError(contact.errors.rateLimited)
        setStatus('idle')
        return
      }

      if (!res.ok || !body.ok) {
        const received = (body.errors ?? {}) as Record<string, string>
        const mapped: Partial<Record<FieldName, string>> = {}
        // Only known fields have a span to render an error into (e.g. the
        // honeypot's "website" never does). An error for anything else must
        // not be silently swallowed by the mapped.length check below, so it
        // is routed to the generic form-level error instead of being lost.
        for (const [field, code] of Object.entries(received)) {
          if (isFieldName(field)) mapped[field] = messageFor(code)
        }
        setErrors(mapped)
        if (Object.keys(mapped).length === 0) setFormError(contact.errors.failed)
        setStatus('idle')
        return
      }

      setStatus('sent')
    } catch {
      setFormError(contact.errors.failed)
      setStatus('idle')
    }
  }

  return (
    <section className={styles.section} id="contact">
      <div className="wrap">
        <Reveal className={styles.head}>
          <p className="kicker">{contact.kicker}</p>
          <h2>{contact.title}</h2>
          <p>{contact.sub}</p>
        </Reveal>

        {/* Always mounted, even while idle, so a screen reader has already
            registered this live region before its text ever changes. Only
            mounting it at the moment of success (as the old ternary here
            did) means the content and the region appear together, which
            many screen readers do not reliably announce. The class alone
            toggles between visually hidden and the visible success layout;
            the node itself never unmounts. */}
        <p className={status === 'sent' ? styles.success : styles.visuallyHidden} role="status">
          {status === 'sent' ? contact.success : ''}
        </p>

        {status !== 'sent' && (
          <form className={styles.form} onSubmit={onSubmit} noValidate>
            <div className={styles.row}>
              <div className={styles.field}>
                <label className={styles.label} htmlFor="name">
                  {contact.labels.name}
                </label>
                <input
                  className={styles.input}
                  id="name"
                  name="name"
                  required
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'name-error' : undefined}
                />
                {errors.name && (
                  <span className={styles.error} id="name-error" role="alert">
                    {errors.name}
                  </span>
                )}
              </div>

              <div className={styles.field}>
                <label className={styles.label} htmlFor="email">
                  {contact.labels.email}
                </label>
                <input
                  className={styles.input}
                  id="email"
                  name="email"
                  type="email"
                  required
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'email-error' : undefined}
                />
                {errors.email && (
                  <span className={styles.error} id="email-error" role="alert">
                    {errors.email}
                  </span>
                )}
              </div>
            </div>

            <div className={styles.field}>
              <label className={styles.label} htmlFor="company">
                {contact.labels.company} <span className={styles.optional}>({contact.optional})</span>
              </label>
              <input className={styles.input} id="company" name="company" />
            </div>

            <div className={styles.field}>
              <label className={styles.label} htmlFor="message">
                {contact.labels.message}
              </label>
              <textarea
                className={styles.textarea}
                id="message"
                name="message"
                required
                aria-invalid={Boolean(errors.message)}
                aria-describedby={errors.message ? 'message-error' : undefined}
              />
              {errors.message && (
                <span className={styles.error} id="message-error" role="alert">
                  {errors.message}
                </span>
              )}
            </div>

            {/* Honeypot. Hidden from sight and from assistive technology, so
                only an automated client fills it in. */}
            <div className={styles.honeypot} aria-hidden="true">
              <label htmlFor="website">Website</label>
              <input id="website" name="website" tabIndex={-1} autoComplete="off" />
            </div>

            {formError && (
              <p className={styles.error} role="alert">
                {formError}
              </p>
            )}

            <div className={styles.actions}>
              <button className="cta" type="submit" disabled={status === 'sending'}>
                {status === 'sending' ? contact.sending : contact.submit}
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  )
}
