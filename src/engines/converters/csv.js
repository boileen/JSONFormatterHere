import { parseLossless, serializeLossless } from '../json/lossless-prototype.js'

function splitCsv(text, delimiter = ',') {
  const rows = []
  let row = []
  let field = ''
  let i = 0
  let inQuotes = false
  let quoted = false
  let closedQuote = false
  while (i < text.length) {
    const char = text[i]
    if (inQuotes) {
      if (char === '"') {
        if (text[i + 1] === '"') { field += '"'; i += 2; continue }
        inQuotes = false; closedQuote = true; i++; continue
      }
      field += char; i++; continue
    }
    if (char === '"') {
      if (field !== '' || closedQuote) throw new Error('Unexpected quote in CSV field.')
      inQuotes = true; quoted = true; i++; continue
    }
    if (char === delimiter) { row.push(field); field = ''; quoted = false; closedQuote = false; i++; continue }
    if (char === '\r' || char === '\n') {
      if (char === '\r' && text[i + 1] === '\n') i++
      row.push(field); field = ''
      rows.push(row)
      row = []; quoted = false; closedQuote = false; i++; continue
    }
    if (closedQuote) throw new Error('Unexpected character after closing CSV quote.')
    field += char; i++
  }
  if (inQuotes) throw new Error('Unclosed quoted field in CSV.')
  if (field !== '' || row.length || quoted) { row.push(field); rows.push(row) }
  return rows
}

export function csvToJson(text, { delimiter = ',', headers = true } = {}) {
  if (typeof text !== 'string') throw new TypeError('Input must be a string')
  if (text.trim() === '') return { status: 'empty' }
  const rows = splitCsv(text, delimiter)
  if (!rows.length) return { status: 'empty' }
  if (!headers) return { status: 'valid', output: JSON.stringify(rows, null, 2), value: rows }
  const [headerRow, ...dataRows] = rows
  const seen = new Set()
  for (const name of headerRow) {
    if (seen.has(name)) throw new Error(`Duplicate CSV header: "${name}"`)
    seen.add(name)
  }
  const objects = dataRows.map((row, rowIndex) => {
    if (row.length !== headerRow.length) throw new Error(`CSV row ${rowIndex + 2} has ${row.length} fields; expected ${headerRow.length}.`)
    const out = {}
    headerRow.forEach((name, index) => { Object.defineProperty(out, name, { value: row[index], enumerable: true, writable: true, configurable: true }) })
    return out
  })
  return { status: 'valid', output: JSON.stringify(objects, null, 2), value: objects }
}

function escapeCsv(value, delimiter) {
  const text = value == null ? '' : String(value)
  if (text.includes('"') || text.includes('\n') || text.includes('\r') || text.includes(delimiter)) {
    return `"${text.replace(/"/g, '""')}"`
  }
  return text
}

function normalizeCell(node) {
  if (!node || node.type === 'null') return ''
  if (node.type === 'string') return node.value
  if (node.type === 'number' || node.type === 'boolean') return node.raw
  return serializeLossless(node, { indent: '' })
}

export function jsonToCsv(text, { delimiter = ',' } = {}) {
  if (typeof text !== 'string') throw new TypeError('Input must be a string')
  if (text.trim() === '') return { status: 'empty' }
  let parsed
  try { parsed = parseLossless(text) } catch { throw new Error('Input must be valid JSON within the supported nesting limit.') }
  if (parsed.duplicates.length) throw new Error('JSON contains duplicate object keys; resolve them before converting to CSV.')
  if (parsed.root.type !== 'array') throw new Error('JSON to CSV expects a top-level array.')
  const value = parsed.root.items
  if (value.length === 0) return { status: 'valid', output: '' }
  const allObjects = value.every((item) => item.type === 'object')
  const allArrays = value.every((item) => item.type === 'array')
  let rows
  if (allObjects) {
    const headers = []
    const seen = new Set()
    for (const item of value) for (const member of item.members) if (!seen.has(member.key.value)) { seen.add(member.key.value); headers.push(member.key.value) }
    rows = [headers, ...value.map((item) => {
      const fields = new Map(item.members.map((member) => [member.key.value, member.value]))
      return headers.map((key) => normalizeCell(fields.get(key)))
    })]
  } else if (allArrays) {
    rows = value.map((row) => row.items.map(normalizeCell))
  } else {
    throw new Error('JSON to CSV expects an array of objects or an array of arrays.')
  }
  return { status: 'valid', output: rows.map((row) => row.map((cell) => escapeCsv(cell, delimiter)).join(delimiter)).join('\n') }
}
