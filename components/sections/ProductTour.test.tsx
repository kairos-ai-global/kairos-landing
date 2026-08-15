import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ProductTour } from '@/components/sections/ProductTour'
import { es } from '@/content/es'
import { en } from '@/content/en'

describe('ProductTour', () => {
  it('renders the section heading and kicker', () => {
    render(<ProductTour content={es} />)
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(es.product.title)
    expect(screen.getByText(es.product.kicker)).toBeInTheDocument()
  })

  it('renders every step with its number, title and body', () => {
    render(<ProductTour content={es} />)
    for (const step of es.product.steps) {
      expect(screen.getByText(step.step)).toBeInTheDocument()
      expect(screen.getByText(step.title)).toBeInTheDocument()
      expect(screen.getByText(step.body)).toBeInTheDocument()
    }
  })

  it('gives every screenshot a descriptive alt, not a filename', () => {
    render(<ProductTour content={es} />)
    for (const step of es.product.steps) {
      const shot = screen.getByRole('img', { name: step.alt })
      expect(shot).toBeInTheDocument()
      // The alt describes the screen. It must not be the step title repeated,
      // which would tell a screen-reader user nothing the heading did not.
      expect(step.alt).not.toBe(step.title)
      expect(step.alt.length).toBeGreaterThan(step.title.length)
    }
  })

  it('points each step at its own screenshot under /product', () => {
    render(<ProductTour content={es} />)
    for (const step of es.product.steps) {
      const shot = screen.getByRole('img', { name: step.alt })
      expect(shot.getAttribute('src')).toContain(
        step.image.replace('/product/', '').replace('.png', ''),
      )
    }
  })

  it('anchors at #product so the hero CTA can reach it', () => {
    const { container } = render(<ProductTour content={es} />)
    expect(container.querySelector('#product')).not.toBeNull()
  })

  it('renders English content when given the English dictionary', () => {
    render(<ProductTour content={en} />)
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(en.product.title)
  })
})
