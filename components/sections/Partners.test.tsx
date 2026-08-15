import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Partners } from '@/components/sections/Partners'
import { es } from '@/content/es'

describe('Partners', () => {
  it('renders nothing when partners.items is empty', () => {
    const content = { ...es, partners: { ...es.partners, items: [] } }
    const { container } = render(<Partners content={content} />)
    expect(container.firstChild).toBeNull()
  })

  it('renders the kicker and a logo for each partner', () => {
    const content = {
      ...es,
      partners: {
        ...es.partners,
        items: [
          { name: 'Terasys', logo: '/terasys.png' },
          { name: 'Acme', logo: '/acme.png' },
        ],
      },
    }
    render(<Partners content={content} />)

    expect(screen.getByText(content.partners.kicker)).toBeInTheDocument()
    expect(screen.getByRole('list')).toBeInTheDocument()

    for (const partner of content.partners.items) {
      // The partner name is the logo's accessible name, so a screen reader
      // hears who the partner is rather than "image".
      expect(screen.getByRole('img', { name: partner.name })).toBeInTheDocument()
    }
  })

  it('points each logo at its own asset', () => {
    render(<Partners content={es} />)
    const logo = screen.getByRole('img', { name: 'Terasys' })
    expect(logo.getAttribute('src')).toContain('terasys')
  })
})
