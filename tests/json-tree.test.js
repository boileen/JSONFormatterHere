import { describe, expect, it } from 'vitest'
import { parseLossless } from '../src/engines/json/lossless-prototype.js'
import { copyTreeValue, createTreeRoot, getTreeChildren } from '../src/engines/json/tree.js'

describe('JSON tree representation', () => {
  it('escapes unusual keys and builds array paths', () => {
    const root = createTreeRoot(parseLossless('{"a.b\\\"x":[9007199254740993]}').root)
    const field = getTreeChildren(root)[0]
    const item = getTreeChildren(field)[0]
    expect(field.copyPath).toBe('$["a.b\\\"x"]')
    expect(item.copyPath).toBe('$["a.b\\\"x"][0]')
    expect(copyTreeValue(item)).toBe('9007199254740993')
    expect(getTreeChildren(item)).toEqual([])
  })

  it('marks both duplicate occurrences and descendants ambiguous', () => {
    const root = createTreeRoot(parseLossless('{"a":{"x":1},"\\u0061":{"x":2},"other":3}').root)
    const [first, second, other] = getTreeChildren(root)
    expect(first.copyPath).toBeNull()
    expect(second.copyPath).toBeNull()
    expect(first.occurrences).toEqual([{ path: '$["a"]', occurrence: 1, total: 2 }])
    expect(second.occurrences).toEqual([{ path: '$["a"]', occurrence: 2, total: 2 }])
    expect(getTreeChildren(first)[0].copyPath).toBeNull()
    expect(other.copyPath).toBe('$["other"]')
    expect(copyTreeValue(second)).toBe('{"x":2}')
  })

  it('preserves nested duplicate occurrence information', () => {
    const root = createTreeRoot(parseLossless('{"a":{"b":1,"b":2},"a":{}}').root)
    const child = getTreeChildren(getTreeChildren(root)[0])[1]
    expect(child.occurrences).toEqual([
      { path: '$["a"]', occurrence: 1, total: 2 },
      { path: '$["a"]["b"]', occurrence: 2, total: 2 },
    ])
  })
})
