import { jsonrepair } from 'jsonrepair'
import { JsonSyntaxError, parseLossless } from './lossless-prototype.js'

// Temporary safety limit, not a measured support guarantee. This prototype
// must be executed in a cancellable worker before use in a public interface.
const MAX_INPUT_BYTES = 256 * 1024

function describeReplacement(source, candidate) {
  let start = 0
  while (start < source.length && start < candidate.length && source[start] === candidate[start]) start++
  let sourceEnd = source.length
  let candidateEnd = candidate.length
  while (sourceEnd > start && candidateEnd > start && source[sourceEnd - 1] === candidate[candidateEnd - 1]) {
    sourceEnd--
    candidateEnd--
  }
  return { start, end: sourceEnd, removed: source.slice(start, sourceEnd), inserted: candidate.slice(start, candidateEnd) }
}

export function repairJsonPrototype(source) {
  if (typeof source !== 'string') throw new TypeError('Input must be a string')
  if (/^[ \t\r\n]*$/.test(source)) return { status: 'empty' }
  if (new TextEncoder().encode(source).length > MAX_INPUT_BYTES) {
    return { status: 'unsupported', message: 'Input exceeds the prototype repair limit.' }
  }
  try {
    const existing = parseLossless(source)
    return { status: 'valid', candidate: source, changes: [], duplicates: existing.duplicates }
  } catch (error) {
    if (!(error instanceof JsonSyntaxError)) return { status: 'error', message: 'Unable to inspect input.' }
  }
  try {
    const candidate = jsonrepair(source)
    const parsed = parseLossless(candidate)
    return { status: 'repaired', candidate, changes: [describeReplacement(source, candidate)], duplicates: parsed.duplicates }
  } catch {
    // Do not expose dependency exception text, which may contain user content.
    return { status: 'unrepairable', message: 'Unable to produce a valid repair candidate.' }
  }
}
