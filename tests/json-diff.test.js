import { describe, expect, it } from 'vitest'
import { diffJson } from '../src/engines/json/diff.js'

describe('diffJson', () => {
  it('reports no differences for equal JSON', () => {
    const result = diffJson('{"a":1}', '{"a":1}')
    expect(result.status).toBe('ready')
    expect(result.changes).toEqual([])
  })

  it('reports added, removed and changed values', () => {
    const result = diffJson('{"a":1,"b":2}', '{"a":1,"c":3}')
    expect(result.status).toBe('ready')
    expect(result.changes.some((c) => c.kind === 'removed' && c.path === '$.b')).toBe(true)
    expect(result.changes.some((c) => c.kind === 'added' && c.path === '$.c')).toBe(true)
  })

  it('compares arrays by index and preserves number text', () => {
    const result = diffJson('[1.0,2]', '[1,2,3]')
    expect(result.changes.some((c) => c.path === '$[0]' && c.kind === 'changed')).toBe(true)
    expect(result.changes.some((c) => c.path === '$[2]' && c.kind === 'added')).toBe(true)
  })

  it('returns invalid side for bad JSON', () => {
    const result = diffJson('{', '{"a":1}')
    expect(result).toMatchObject({ status: 'invalid', side: 'left' })
  })

  it('rejects duplicate keys on either side instead of claiming equality', () => {
    expect(diffJson('{"a":1,"a":2}', '{"a":1}')).toMatchObject({ status: 'unsupported', message: expect.stringMatching(/duplicate object keys/) })
    expect(diffJson('{"a":1}', '{"a":1,"a":2}')).toMatchObject({ status: 'unsupported', message: expect.stringMatching(/duplicate object keys/) })
  })

  it('distinguishes special-character keys from nested paths', () => {
    const result = diffJson('{"a.b":1,"a":{"b":1},"":1}', '{"a.b":2,"a":{"b":2},"":2}')
    expect(result.changes.map((change) => change.path)).toEqual(['$["a.b"]', '$.a.b', '$[""]'])
  })
})
