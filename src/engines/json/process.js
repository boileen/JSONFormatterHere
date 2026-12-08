import { JsonSyntaxError, parseLossless, serializeLossless } from './lossless-prototype.js'

const bytes = (text) => new TextEncoder().encode(text).length
const lines = (text) => text === '' ? 0 : text.split(/\r\n|\r|\n/).length

export function processJson(source, options = {}) {
  if (typeof source !== 'string') throw new TypeError('Input must be a string')
  if (/^[ \t\r\n]*$/.test(source)) return { status: 'empty' }

  try {
    const { root, duplicates } = parseLossless(source)
    const output = serializeLossless(root, options)
    let nodeCount = 0
    let maxDepth = 0
    const pending = [{ node: root, depth: 0 }]
    while (pending.length) {
      const { node, depth } = pending.pop()
      nodeCount++
      maxDepth = Math.max(maxDepth, depth)
      if (node.type === 'array') for (const item of node.items) pending.push({ node: item, depth: depth + 1 })
      if (node.type === 'object') for (const member of node.members) pending.push({ node: member.value, depth: depth + 1 })
    }
    return {
      status: 'valid', output, duplicates,
      statistics: { inputBytes: bytes(source), outputBytes: bytes(output), inputLines: lines(source), outputLines: lines(output), nodeCount, maxDepth },
    }
  } catch (error) {
    if (!(error instanceof JsonSyntaxError)) throw error
    return { status: 'invalid', diagnostic: { reason: error.reason, line: error.line, column: error.column, offset: error.offset } }
  }
}
