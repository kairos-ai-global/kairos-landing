import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Hero } from '@/components/sections/Hero'
import { es } from '@/content/es'
import { en } from '@/content/en'

describe('Hero', () => {
  it('renders the full headline as one heading', () => {
    render(<Hero content={es} />)
    const heading = screen.getByRole('heading', { level: 1 })
    expect(heading).toHaveTextContent('De un problema a una solución funcionando, en un día.')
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

  it('links the secondary CTA to the how-it-works section', () => {
    render(<Hero content={es} />)
    expect(screen.getByRole('link', { name: es.hero.ctaSecondary })).toHaveAttribute(
      'href',
      '#how',
    )
  })

  it('renders English content when given the English dictionary', () => {
    render(<Hero content={en} />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'From a problem to working software, in one day.',
    )
  })
})
