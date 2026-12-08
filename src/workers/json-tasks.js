import { processJson } from '../engines/json/process.js'
import { JsonLimitError, parseLossless } from '../engines/json/lossless-prototype.js'
import { processStringMode } from '../engines/json/string-mode.js'

const TREE_MAX_BYTES = 5 * 1024 * 1024
const TREE_MAX_VALUES = 25000

export async function runJsonTask({ operation, source, options }) {
  if (operation === 'process') return processJson(source, options)
  if (operation === 'escape' || operation === 'unescape') return processStringMode(source, operation)
  if (operation === 'diff') {
    const { diffJson } = await import('../engines/json/diff.js')
    return diffJson(source, options?.rightSource ?? '', { limit: options?.limit ?? 500 })
  }
  if (operation === 'tree') {
    if (new TextEncoder().encode(source).length > TREE_MAX_BYTES) return { status: 'unsupported', message: 'Tree preview is limited to 5 MiB for performance. Use code view for larger JSON.' }
    try {
      const { root } = parseLossless(source, { maxNodes: TREE_MAX_VALUES })
      return { status: 'ready', root }
    } catch (error) {
      if (error instanceof JsonLimitError) return { status: 'unsupported', message: `Tree preview is limited to ${TREE_MAX_VALUES.toLocaleString('en-US')} values for performance. Use code view for larger JSON.` }
      throw error
    }
  }
  if (operation === 'repair') {
    const { repairJsonPrototype } = await import('../engines/json/repair-prototype.js')
    return repairJsonPrototype(source)
  }
  throw new Error('Unsupported operation')
}
