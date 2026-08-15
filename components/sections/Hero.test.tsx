import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Hero } from '@/components/sections/Hero'
import { es } from '@/content/es'
import { en } from '@/content/en'

describe('Hero', () => {
  it('renders the full headline as one heading', () => {
    render(<Hero content={es} />)
    const heading = screen.getByRole('heading', { level: 1 })
    expect(heading).toHaveTextContent('El discovery de tu operación, en una conversación.')
  })

  it('puts the accent word in its own element so only it is coloured', () => {
    const { container } = render(<Hero content={es} />)
    const accent = container.querySelector('h1 span')
    expect(accent).toHaveTextContent(es.hero.titleAccent)
  })

  it('links the primary CTA to the contact section', () => {
    render(<Hero content={es} />)
    expect(screen.getByRole('link', { name: es.hero.ctaPrimary })).toHaveAttribute(
      'href',
      '#contact',
    )
  })

  it('links the secondary CTA to the product tour', () => {
    render(<Hero content={es} />)
    expect(screen.getByRole('link', { name: es.hero.ctaSecondary })).toHaveAttribute(
      'href',
      '#product',
    )
  })

  it('renders English content when given the English dictionary', () => {
    render(<Hero content={en} />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      "Your operation's discovery, in one conversation.",
    )
  })
})
