import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { HowItWorks, calloutVisible } from '@/components/sections/HowItWorks'
import { es } from '@/content/es'

describe('calloutVisible', () => {
  it('hides every callout at the start', () => {
    for (let i = 0; i < 4; i++) expect(calloutVisible(0, i)).toBe(false)
  })

  it('reveals callouts in order as progress grows', () => {
    expect(calloutVisible(0.15, 0)).toBe(true)
    expect(calloutVisible(0.15, 1)).toBe(false)
    expect(calloutVisible(0.35, 1)).toBe(true)
    expect(calloutVisible(0.35, 2)).toBe(false)
  })

  it('shows every callout by the end', () => {
    for (let i = 0; i < 4; i++) expect(calloutVisible(1, i)).toBe(true)
  })
})

describe('HowItWorks', () => {
  it('renders the section heading and kicker', () => {
    render(<HowItWorks content={es} />)
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(es.how.title)
    expect(screen.getByText(es.how.kicker)).toBeInTheDocument()
  })

  it('renders all four callouts with their bodies', () => {
    render(<HowItWorks content={es} />)
    for (const callout of es.how.callouts) {
      expect(screen.getByText(callout.title)).toBeInTheDocument()
      expect(screen.getByText(callout.body)).toBeInTheDocument()
    }
  })

  it('anchors at #how so the hero CTA can reach it', () => {
    const { container } = render(<HowItWorks content={es} />)
    expect(container.querySelector('#how')).not.toBeNull()
  })
})
