import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Pillars } from '@/components/sections/Pillars'
import { es } from '@/content/es'

describe('Pillars', () => {
  it('renders every pillar from content', () => {
    render(<Pillars content={es} />)
    for (const pillar of es.pillars) {
      expect(screen.getByText(pillar.title)).toBeInTheDocument()
      expect(screen.getByText(pillar.body)).toBeInTheDocument()
      expect(screen.getByText(pillar.kicker)).toBeInTheDocument()
    }
  })

  it('renders one heading per pillar', () => {
    render(<Pillars content={es} />)
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(es.pillars.length)
  })

  it('hides decorative visuals from assistive technology', () => {
    const { container } = render(<Pillars content={es} />)
    const visuals = container.querySelectorAll('[data-visual]')
    expect(visuals.length).toBe(es.pillars.length)
    for (const v of visuals) expect(v).toHaveAttribute('aria-hidden', 'true')
  })
})
