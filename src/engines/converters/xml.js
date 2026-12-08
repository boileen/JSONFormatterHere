import { parseLossless } from '../json/lossless-prototype.js'

function escapeXml(text) {
  if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/u.test(String(text))) throw new Error('Input contains characters not allowed in XML 1.0.')
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;')
}

function isValidName(name) {
  return /^[A-Za-z_][A-Za-z0-9_.-]*$/.test(name)
}

function toXml(value, name) {
  if (!isValidName(name)) throw new Error(`Invalid XML element name: ${JSON.stringify(name)}. Rename the JSON key before conversion.`)
  const tag = name
  if (value.type === 'null') return `<${tag}/>`
  if (value.type === 'array') return `<${tag}>${value.items.map((item) => toXml(item, 'item')).join('')}</${tag}>`
  if (value.type === 'object') {
    const inner = value.members.map((member) => toXml(member.value, member.key.value)).join('')
    return `<${tag}>${inner}</${tag}>`
  }
  return `<${tag}>${escapeXml(value.type === 'string' ? value.value : value.raw)}</${tag}>`
}

export function jsonToXml(text, { rootName = 'root' } = {}) {
  if (typeof text !== 'string') throw new TypeError('Input must be a string')
  if (text.trim() === '') return { status: 'empty' }
  let parsed
  try { parsed = parseLossless(text) } catch { throw new Error('Input must be valid JSON within the supported nesting limit.') }
  if (parsed.duplicates.length) throw new Error('JSON contains duplicate object keys; resolve them before converting to XML.')
  return { status: 'valid', output: `<?xml version="1.0" encoding="UTF-8"?>\n${toXml(parsed.root, rootName)}` }
}

function elementToJson(node) {
  if (node.attributes.length || node.namespaceURI || node.prefix) throw new Error('XML attributes and namespaces are not supported by this preview; conversion would lose data.')
  const children = Array.from(node.children)
  if (children.length === 0) {
    const text = node.textContent ?? ''
    if (text === '') return ''
    return text
  }
  if (Array.from(node.childNodes).some((child) => (child.nodeType === 3 || child.nodeType === 4) && child.nodeValue.trim())) throw new Error('Mixed XML text and child elements are not supported; conversion would lose data.')
  const names = children.map((child) => child.tagName)
  if (names.every((name) => name === 'item')) return children.map(elementToJson)
  const out = Object.create(null)
  const counts = new Map()
  for (const child of children) counts.set(child.tagName, (counts.get(child.tagName) || 0) + 1)
  for (const child of children) {
    const key = child.tagName
    const value = elementToJson(child)
    if (counts.get(key) === 1) out[key] = value
    else { if (!Object.prototype.hasOwnProperty.call(out, key)) out[key] = []; out[key].push(value) }
  }
  return out
}

export function xmlToJson(text) {
  if (typeof text !== 'string') throw new TypeError('Input must be a string')
  if (text.trim() === '') return { status: 'empty' }
  if (/<!DOCTYPE\b/i.test(text)) throw new Error('XML document types and entities are not supported.')
  const parser = new DOMParser()
  const doc = parser.parseFromString(text, 'application/xml')
  if (doc.doctype) throw new Error('XML document types and entities are not supported.')
  const error = doc.getElementsByTagName('parsererror')[0]
  if (error) throw new Error('Invalid XML input.')
  const root = doc.documentElement
  return { status: 'valid', output: JSON.stringify({ [root.tagName]: elementToJson(root) }, null, 2) }
}
