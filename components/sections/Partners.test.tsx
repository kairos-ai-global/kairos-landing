import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Partners } from '@/components/sections/Partners'
import { es } from '@/content/es'

describe('Partners', () => {
  it('renders nothing when partners.names is empty', () => {
    const content = { ...es, partners: { ...es.partners, names: [] } }
    const { container } = render(<Partners content={content} />)
    expect(container.firstChild).toBeNull()
  })

  it('renders the kicker and a list item for each name', () => {
    const content = { ...es, partners: { ...es.partners, names: ['Terasys', 'Acme'] } }
    render(<Partners content={content} />)
    expect(screen.getByText(content.partners.kicker)).toBeInTheDocument()
    const list = screen.getByRole('list')
    expect(list).toBeInTheDocument()
    for (const name of content.partners.names) {
      expect(screen.getByText(name)).toBeInTheDocument()
    }
  })
})
