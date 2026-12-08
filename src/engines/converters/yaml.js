import YAML from 'yaml'
import { parseLossless } from '../json/lossless-prototype.js'
import { isSafeDecimalConversion } from './safe-number.js'

export function jsonToYaml(text) {
  if (typeof text !== 'string') throw new TypeError('Input must be a string')
  if (text.trim() === '') return { status: 'empty' }
  let parsed
  try { parsed = parseLossless(text) } catch { throw new Error('Input must be valid JSON within the supported nesting limit.') }
  if (parsed.duplicates.length) throw new Error('JSON contains duplicate object keys; resolve them before converting to YAML.')
  const pending = [parsed.root]
  while (pending.length) {
    const node = pending.pop()
    if (node.type === 'number' && !isSafeDecimalConversion(node.raw, Number(node.raw))) throw new Error('A JSON number cannot be converted without losing precision; use a quoted string instead.')
    if (node.type === 'array') pending.push(...node.items)
    if (node.type === 'object') pending.push(...node.members.map((member) => member.value))
  }
  const value = JSON.parse(text)
  return { status: 'valid', output: YAML.stringify(value) }
}

export function yamlToJson(text) {
  if (typeof text !== 'string') throw new TypeError('Input must be a string')
  if (text.trim() === '') return { status: 'empty' }
  let document
  try { document = YAML.parseDocument(text, { uniqueKeys: true }) } catch (error) { throw new Error(error?.message || 'Invalid YAML input.') }
  if (document.errors.length || document.warnings.length) throw new Error((document.errors[0] || document.warnings[0]).message)
  YAML.visit(document, {
    Map(_key, node) {
      for (const pair of node.items) if (!YAML.isScalar(pair.key) || typeof pair.key.value !== 'string') throw new Error('Only string YAML mapping keys are supported for JSON conversion.')
    },
    Scalar(_key, node) {
      if (typeof node.value === 'number' && !isSafeDecimalConversion(node.source, node.value)) throw new Error('A YAML number cannot be converted to JSON without changing or losing its value.')
      if (node.value !== null && !['string', 'number', 'boolean'].includes(typeof node.value)) throw new Error('This YAML value is not supported in JSON.')
    },
  })
  let value, output
  try { value = document.toJS({ maxAliasCount: 100 }); output = JSON.stringify(value, null, 2) } catch { throw new Error('YAML aliases or values cannot be represented safely as JSON.') }
  if (output === undefined) throw new Error('YAML value cannot be represented as JSON.')
  return { status: 'valid', output, value }
}
