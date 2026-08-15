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

  it('pairs each pillar label with its own visual, not the other one', () => {
    const { container } = render(<Pillars content={es} />)
    // Identify each card by its own CSS module class (the light "soft"
    // telemetry card vs. the "dark" private card), not by DOM position,
    // so a reordering of the VISUALS array cannot hide a mislabeled card.
    const telemetryCard = container.querySelector('[data-visual][class*="soft"]')
    const privateCard = container.querySelector('[data-visual][class*="dark"]')
    expect(telemetryCard).toBeTruthy()
    expect(privateCard).toBeTruthy()

    // Pillar 0 (real-time coaching) supplies the live label to the
    // telemetry card, not the boundary label.
    expect(telemetryCard).toHaveTextContent(es.pillars[0].visualLabel)
    expect(telemetryCard).not.toHaveTextContent(es.pillars[1].visualLabel)

    // Pillar 1 (infrastructure) supplies the boundary label to the
    // private/dark card, not the live label.
    expect(privateCard).toHaveTextContent(es.pillars[1].visualLabel)
    expect(privateCard).not.toHaveTextContent(es.pillars[0].visualLabel)
  })
})
