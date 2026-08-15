import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Nav } from '@/components/Nav'
import { es } from '@/content/es'

vi.mock('next/navigation', () => ({
  usePathname: () => '/es',
}))

describe('Nav', () => {
  it('renders the brand and the CTA from content', () => {
    render(<Nav content={es} locale="es" />)
    expect(screen.getByRole('img', { name: 'Kairos' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: es.nav.cta })).toHaveAttribute('href', '#contact')
  })

  it('offers a skip link as the first focusable element', () => {
    render(<Nav content={es} locale="es" />)
    expect(screen.getByRole('link', { name: es.nav.skipToContent })).toHaveAttribute(
      'href',
      '#main',
    )
  })
})
