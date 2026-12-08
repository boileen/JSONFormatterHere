import { JsonSyntaxError, parseLossless } from './lossless-prototype.js'

export function processStringMode(source, mode) {
  if (typeof source !== 'string') throw new TypeError('Input must be a string')
  if (mode === 'escape') return { status: 'valid', output: JSON.stringify(source), outputType: 'json' }
  if (mode !== 'unescape') throw new TypeError('Unsupported mode')
  try {
    const { root } = parseLossless(source)
    if (root.type !== 'string') return { status: 'invalid', diagnostic: { reason: 'Expected a JSON string literal', line: 1, column: 1, offset: 0 } }
    return { status: 'valid', output: root.value, outputType: 'text' }
  } catch (error) {
    if (!(error instanceof JsonSyntaxError)) throw error
    return { status: 'invalid', diagnostic: { reason: error.reason, line: error.line, column: error.column, offset: error.offset } }
  }
}
