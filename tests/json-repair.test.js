import { describe, expect, it } from 'vitest'
import { repairJsonPrototype } from '../src/engines/json/repair-prototype.js'
import { parseLossless } from '../src/engines/json/lossless-prototype.js'

describe('explicit JSON repair prototype', () => {
  it('returns a validated candidate and a reproducible text replacement', () => {
    const source = "{'n':9007199254740993,}"
    const result = repairJsonPrototype(source)
    expect(result.status).toBe('repaired')
    expect(() => parseLossless(result.candidate)).not.toThrow()
    expect(result.candidate).toContain('9007199254740993')
    const [change] = result.changes
    expect(source.slice(0, change.start) + change.inserted + source.slice(change.end)).toBe(result.candidate)
    expect(source.slice(change.start, change.end)).toBe(change.removed)
    expect(source).toBe("{'n':9007199254740993,}")
  })

  it('preserves valid input exactly, including duplicate keys and numeric forms', () => {
    const source = '{"a":1.00e+20,"a":9007199254740993}'
    const result = repairJsonPrototype(source)
    expect(result.status).toBe('valid')
    expect(result.candidate).toBe(source)
    expect(result.changes).toEqual([])
    expect(result.duplicates).toHaveLength(1)
  })

  it('handles neutral, unrepairable and oversized input without exposing a candidate', () => {
    expect(repairJsonPrototype(' \n')).toEqual({ status: 'empty' })
    const unrepairable = repairJsonPrototype('}')
    expect(unrepairable.status).toBe('unrepairable')
    expect(unrepairable).not.toHaveProperty('candidate')
    expect(repairJsonPrototype('x'.repeat(256 * 1024 + 1)).status).toBe('unsupported')
  })
})
