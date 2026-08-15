import { act, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Reveal } from '@/components/motion/Reveal'
import { triggerIntersection } from '@/test/observer'

describe('Reveal', () => {
  it('renders its children', () => {
    render(<Reveal>hello</Reveal>)
    expect(screen.getByText('hello')).toBeInTheDocument()
  })

  it('starts hidden and becomes visible on intersection', () => {
    render(<Reveal>content</Reveal>)
    const el = screen.getByText('content')

    expect(el).toHaveClass('reveal')
    expect(el).not.toHaveClass('in')

    act(() => {
      triggerIntersection(true)
    })
    expect(el).toHaveClass('in')
  })

  it('merges a caller-supplied className', () => {
    render(<Reveal className="custom">content</Reveal>)
    expect(screen.getByText('content')).toHaveClass('custom')
  })

  it('applies a stagger delay as an inline transition-delay', () => {
    render(<Reveal delay={120}>content</Reveal>)
    expect(screen.getByText('content')).toHaveStyle({ transitionDelay: '120ms' })
  })
})
