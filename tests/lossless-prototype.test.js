import { describe, expect, it } from 'vitest'
import { JsonSyntaxError, parseLossless, serializeLossless } from '../src/engines/json/lossless-prototype.js'

describe('lossless JSON prototype', () => {
  it('preserves numeric lexemes and duplicate members during formatting and minification', () => {
    const source = '{"n":9007199254740993,"n":1.00e+30,"nested":[-0,3E-4]}'
    const parsed = parseLossless(source)
    expect(parsed.duplicates).toEqual([{ key: 'n', occurrence: 2, offset: 22 }])
    expect(serializeLossless(parsed.root)).toBe(source)
    expect(serializeLossless(parsed.root, { indent: '  ' })).toContain('"n": 9007199254740993')
    expect(serializeLossless(parsed.root, { indent: '  ' })).toContain('"n": 1.00e+30')
  })

  it('detects duplicate keys even when escaped differently', () => {
    const parsed = parseLossless('{"a":1,"\\u0061":2}')
    expect(parsed.duplicates[0].key).toBe('a')
    expect(serializeLossless(parsed.root)).toBe('{"a":1,"\\u0061":2}')
  })

  it('sorts recursively by code point, keeps duplicate order and preserves arrays', () => {
    const parsed = parseLossless('{"b":1,"a":2,"b":3,"arr":[{"z":0,"a":1},2]}')
    expect(serializeLossless(parsed.root, { sort: 'asc' })).toBe('{"a":2,"arr":[{"a":1,"z":0},2],"b":1,"b":3}')
    expect(serializeLossless(parseLossless('{"😀":1,"":2}').root, { sort: 'asc' })).toBe('{"":2,"😀":1}')
  })

  it.each(['null', '"hello"', 'true', '[]', '{}', '-0', '1e+10'])('accepts scalar and empty root %s', (source) => {
    expect(serializeLossless(parseLossless(source).root)).toBe(source)
  })

  it.each(['', ' ', '[1,]', '{"a":1,}', '01', '1.', '1e', '"\\u12xx"', '"x\ny"', 'true false'])('rejects invalid input %j', (source) => {
    expect(() => parseLossless(source)).toThrow(JsonSyntaxError)
  })

  it('reports a line and column and enforces a depth limit', () => {
    try { parseLossless('{\r\n  "a": [1,]\r\n}') } catch (error) {
      expect(error).toMatchObject({ line: 2, column: 11 })
    }
    expect(() => parseLossless('[[[0]]]', { maxDepth: 2 })).toThrow(/Maximum nesting depth/)
  })
})
