import { describe, expect, it } from 'vitest'
import { categories, getReleasedTools, getLaunchTools, searchReleasedTools, getVisibleTools, searchVisibleTools, tools } from '../src/registry/tools.js'
import { toolLoaders } from '../src/registry/loaders.js'

describe('tool registry', () => {
  it('contains all 30 P0 tools with unique canonical routes and IDs', () => {
    expect(tools).toHaveLength(30)
    expect(new Set(tools.map((tool) => tool.id)).size).toBe(30)
    expect(new Set(tools.map((tool) => tool.path)).size).toBe(30)
    expect(categories.map((category) => tools.filter((tool) => tool.categoryIds.includes(category.id)).length)).toEqual([8, 6, 3, 6, 4, 3])
    expect(tools.every((tool) => tool.priority === 'P0')).toBe(true)
  })

  it('exposes only complete released tools', () => {
    expect(getReleasedTools()).toHaveLength(30)
    expect(getReleasedTools([{ ...tools[0], status: 'released', loader: null }])).toEqual([])
    expect(getReleasedTools([{ ...tools[0], status: 'planned', loader: () => {} }])).toEqual([])
  })

  it('searches only complete released entries by name, alias and description', () => {
    expect(searchReleasedTools('json formatter')[0].id).toBe('json-formatter')
    expect(searchReleasedTools('FORMATTER')[0].id).toBe('json-formatter')
    expect(searchReleasedTools('missing-token-xyz')).toEqual([])
  })

  it('keeps public discovery all-or-nothing for the 30 P0 entries', () => {
    const ready = tools.map((tool) => ({ ...tool, status: 'released', loader: () => {} }))
    expect(getLaunchTools()).toHaveLength(30)
    expect(getLaunchTools(ready)).toHaveLength(30)
    expect(getLaunchTools(ready.slice(1))).toEqual([])
    expect(getLaunchTools(ready.map((tool, index) => index === 0 ? { ...tool, status: 'planned' } : tool))).toEqual([])
    expect(getLaunchTools(ready.map((tool, index) => index === 0 ? { ...tool, loader: null } : tool))).toEqual([])
    expect(getLaunchTools(ready.map((tool, index) => index === 0 ? { ...tool, path: ready[1].path } : tool))).toEqual([])
  })

  it('makes the full P0 set visible in production and assessment modes', () => {
    expect(getVisibleTools(tools, false)).toHaveLength(30)
    expect(getVisibleTools(tools, true)).toHaveLength(30)
    expect(searchVisibleTools('json formatter', tools, false)[0].id).toBe('json-formatter')
  })

  it('provides exactly one loader per P0 tool', () => {
    expect(Object.keys(toolLoaders).sort()).toEqual(tools.map((tool) => tool.id).sort())
    expect(tools.every((tool) => typeof tool.loader === 'function')).toBe(true)
  })
})
