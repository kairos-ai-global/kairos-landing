import { describe, expect, it } from 'vitest'
import { es } from '@/content/es'
import { en } from '@/content/en'

type Json = string | string[] | { [k: string]: Json } | Json[]

function keyPaths(value: Json, prefix = ''): string[] {
  if (Array.isArray(value)) {
    return value.flatMap((v, i) => keyPaths(v as Json, `${prefix}[${i}]`))
  }
  if (typeof value === 'object' && value !== null) {
    return Object.entries(value).flatMap(([k, v]) =>
      keyPaths(v as Json, prefix ? `${prefix}.${k}` : k),
    )
  }
  return [prefix]
}

function stringValues(value: Json): string[] {
  if (Array.isArray(value)) return value.flatMap((v) => stringValues(v as Json))
  if (typeof value === 'object' && value !== null) {
    return Object.values(value).flatMap((v) => stringValues(v as Json))
  }
  return [String(value)]
}

describe('content dictionaries', () => {
  it('have identical key trees', () => {
    expect(keyPaths(en as unknown as Json)).toEqual(keyPaths(es as unknown as Json))
  })

  it('have no empty strings', () => {
    for (const [name, dict] of [['es', es], ['en', en]] as const) {
      const empties = stringValues(dict as unknown as Json).filter((s) => s.trim() === '')
      expect(empties, `${name} has empty strings`).toEqual([])
    }
  })

  it('use no em dashes, per the Kairos design system', () => {
    for (const [name, dict] of [['es', es], ['en', en]] as const) {
      const offenders = stringValues(dict as unknown as Json).filter((s) => s.includes('—'))
      expect(offenders, `${name} uses em dashes`).toEqual([])
    }
  })

  it('keeps the statement tail joinable to the accent phrase', () => {
    // Statement renders one span per word and inserts a space between them,
    // so a tail like "." would render detached as "weeks ." with a gap.
    for (const [name, dict] of [['es', es], ['en', en]] as const) {
      expect(dict.statement.tail.startsWith(' '), `${name} tail needs a leading space`).toBe(true)
      expect(dict.statement.tail.trim().length, `${name} tail needs a real word`).toBeGreaterThan(1)
    }
  })

  it('exposes exactly four how-it-works callouts', () => {
    expect(es.how.callouts).toHaveLength(4)
    expect(en.how.callouts).toHaveLength(4)
  })

  it('exposes exactly two pillars', () => {
    expect(es.pillars).toHaveLength(2)
    expect(en.pillars).toHaveLength(2)
  })
})
