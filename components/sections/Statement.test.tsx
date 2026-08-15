import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Statement, litCount } from '@/components/sections/Statement'
import { es } from '@/content/es'

describe('litCount', () => {
  it('lights nothing at the start', () => {
    expect(litCount(0, 10)).toBe(0)
  })

  it('lights everything at the end', () => {
    expect(litCount(1, 10)).toBe(10)
  })

  it('lights proportionally in between', () => {
    expect(litCount(0.5, 10)).toBe(5)
  })

  it('never exceeds the word count', () => {
    expect(litCount(2, 10)).toBe(10)
    expect(litCount(-1, 10)).toBe(0)
  })
})

describe('Statement', () => {
  it('renders every word of the sentence', () => {
    render(<Statement content={es} />)
    const full = `${es.statement.lead}${es.statement.accent}${es.statement.tail}`
    for (const word of full.split(/\s+/).filter(Boolean)) {
      expect(screen.getAllByText(word).length).toBeGreaterThan(0)
    }
  })

  it('exposes the sentence to assistive technology as one readable string', () => {
    render(<Statement content={es} />)
    const full = `${es.statement.lead}${es.statement.accent}${es.statement.tail}`
    expect(screen.getByRole('heading', { level: 2 })).toHaveAccessibleName(full.replace(/\s+/g, ' ').trim())
  })
})
