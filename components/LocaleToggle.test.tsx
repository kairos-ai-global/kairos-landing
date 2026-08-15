import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { LocaleToggle } from '@/components/LocaleToggle'

vi.mock('next/navigation', () => ({
  usePathname: () => '/es',
}))

describe('LocaleToggle', () => {
  it('links to the other locale', () => {
    render(<LocaleToggle locale="es" />)
    expect(screen.getByRole('link', { name: /english/i })).toHaveAttribute('href', '/en')
  })

  it('marks the current locale for assistive technology', () => {
    render(<LocaleToggle locale="es" />)
    expect(screen.getByRole('link', { name: /english/i })).toHaveAttribute('lang', 'en')
  })
})
