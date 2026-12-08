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

  it('does not expose planned or incomplete tools', () => {
    expect(getReleasedTools()).toEqual([])
    expect(getReleasedTools([{ ...tools[0], status: 'released', loader: null }])).toEqual([])
    expect(searchReleasedTools('json')).toEqual([])
  })

  it('searches only complete released entries by name, alias and description', () => {
    const item = { ...tools[0], status: 'released', loader: () => {}, seo: { title: 'Title', description: 'Description' }, aliases: ['beautify'] }
    for (const query of ['FORMATTER', 'beautify', 'validate']) {
      expect(searchReleasedTools(query, [item, tools[1]])).toEqual([item])
    }
    expect(searchReleasedTools('missing', [item])).toEqual([])
  })

  it('exposes planned tools only in the isolated assessment view without releasing them', () => {
    expect(getVisibleTools(tools, false)).toEqual([])
    expect(getVisibleTools(tools, true)).toHaveLength(30)
    expect(searchVisibleTools('beautify', [{ ...tools[0], aliases: ['beautify'] }], true)).toHaveLength(1)
    expect(tools.every((tool) => tool.status === 'planned')).toBe(true)
  })

  it('keeps public discovery closed unless all 30 P0 entries are release-ready', () => {
    const ready = tools.map((tool) => ({ ...tool, status: 'released', loader: () => {} }))
    expect(getLaunchTools()).toEqual([])
    expect(getLaunchTools(ready)).toHaveLength(30)
    expect(getLaunchTools(ready.slice(1))).toEqual([])
    expect(getLaunchTools(ready.map((tool, index) => index === 0 ? { ...tool, status: 'planned' } : tool))).toEqual([])
    expect(getLaunchTools(ready.map((tool, index) => index === 0 ? { ...tool, loader: null } : tool))).toEqual([])
    expect(getLaunchTools(ready.map((tool, index) => index === 0 ? { ...tool, path: ready[1].path } : tool))).toEqual([])
  })

  it('provides exactly one loader per P0 tool only when explicitly opted in', () => {
    if (import.meta.env.VITE_ENABLE_LAUNCH === 'true') {
      expect(Object.keys(toolLoaders).sort()).toEqual(tools.map((tool) => tool.id).sort())
      expect(tools.every((tool) => typeof tool.loader === 'function')).toBe(true)
    } else expect(Object.keys(toolLoaders)).toEqual([])
    expect(getLaunchTools()).toEqual([])
  })
})
