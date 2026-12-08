import { parseLossless, serializeLossless } from '../json/lossless-prototype.js'

function cell(node) {
  if (!node || node.type === 'null') return null
  if (node.type === 'string') return node.value
  if (node.type === 'number') return node.raw
  if (node.type === 'boolean') return node.raw === 'true'
  return serializeLossless(node, { indent: '' })
}

export function jsonToSheetData(source) {
  const parsed = parseLossless(source)
  if (parsed.duplicates.length) throw new Error('JSON contains duplicate object keys; resolve them before exporting.')
  if (parsed.root.type !== 'array') throw new Error('JSON to Excel expects a top-level array.')
  const rows = parsed.root.items
  if (!rows.length) throw new Error('The array is empty; there are no rows to export.')
  if (rows.every((item) => item.type === 'array')) return rows.map((row) => row.items.map(cell))
  if (rows.every((item) => item.type === 'object')) {
    const headers = []
    const seen = new Set()
    for (const row of rows) for (const member of row.members) if (!seen.has(member.key.value)) { seen.add(member.key.value); headers.push(member.key.value) }
    if (!headers.length) throw new Error('The objects have no keys to export.')
    return [headers, ...rows.map((row) => {
      const fields = new Map(row.members.map((member) => [member.key.value, member.value]))
      return headers.map((key) => cell(fields.get(key)))
    })]
  }
  throw new Error('JSON to Excel expects an array of objects or an array of arrays.')
}
