// Internal prototype: preserves raw scalar tokens and all object members.
// It is not yet approved for public use or large-input processing.
export class JsonSyntaxError extends Error {
  constructor(message, source, offset) {
    const before = source.slice(0, offset)
    const lines = before.split(/\r\n|\r|\n/)
    const line = lines.length
    const column = lines[lines.length - 1].length + 1
    super(`${message} (line ${line}, column ${column})`)
    this.name = 'JsonSyntaxError'
    this.offset = offset
    this.line = line
    this.column = column
    this.reason = message
  }
}

export class JsonLimitError extends Error {}

export function parseLossless(source, { maxDepth = 256, maxNodes = Infinity } = {}) {
  if (typeof source !== 'string') throw new TypeError('Input must be a string')
  let index = 0
  const duplicates = []
  let nodeCount = 0
  const numberPattern = /-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/y
  const fail = (message, at = index) => { throw new JsonSyntaxError(message, source, at) }
  const whitespace = () => { while (index < source.length && /[ \t\r\n]/.test(source[index])) index++ }

  function string() {
    const start = index++
    while (index < source.length) {
      const char = source[index++]
      if (char === '"') {
        const raw = source.slice(start, index)
        return { raw, value: JSON.parse(raw), start }
      }
      if (char.charCodeAt(0) < 0x20) fail('Unescaped control character in string', index - 1)
      if (char === '\\') {
        if (index >= source.length) fail('Unterminated string escape')
        const escaped = source[index++]
        if (escaped === 'u') {
          if (!/^[0-9a-fA-F]{4}$/.test(source.slice(index, index + 4))) fail('Invalid Unicode escape', index)
          index += 4
        } else if (!'"\\/bfnrt'.includes(escaped)) fail('Invalid string escape', index - 1)
      }
    }
    fail('Unterminated string', start)
  }

  function value(depth) {
    whitespace()
    if (++nodeCount > maxNodes) throw new JsonLimitError('JSON value limit exceeded')
    if (depth > maxDepth) fail(`Maximum nesting depth of ${maxDepth} exceeded`)
    const start = index
    const char = source[index]
    if (char === '"') return { type: 'string', ...string() }
    if (char === '{') {
      index++
      const members = []
      const seen = new Map()
      whitespace()
      if (source[index] === '}') { index++; return { type: 'object', members, start } }
      while (true) {
        whitespace()
        if (source[index] !== '"') fail('Expected an object key in double quotes')
        const key = string()
        const occurrence = (seen.get(key.value) ?? 0) + 1
        seen.set(key.value, occurrence)
        if (occurrence > 1) duplicates.push({ key: key.value, occurrence, offset: key.start })
        whitespace()
        if (source[index] !== ':') fail('Expected a colon after object key')
        index++
        members.push({ key, value: value(depth + 1), occurrence })
        whitespace()
        if (source[index] === '}') { index++; break }
        if (source[index] !== ',') fail('Expected a comma or closing brace')
        index++
      }
      return { type: 'object', members, start }
    }
    if (char === '[') {
      index++
      const items = []
      whitespace()
      if (source[index] === ']') { index++; return { type: 'array', items, start } }
      while (true) {
        items.push(value(depth + 1))
        whitespace()
        if (source[index] === ']') { index++; break }
        if (source[index] !== ',') fail('Expected a comma or closing bracket')
        index++
      }
      return { type: 'array', items, start }
    }
    for (const literal of ['true', 'false', 'null']) {
      if (source.startsWith(literal, index)) {
        index += literal.length
        return { type: literal === 'null' ? 'null' : 'boolean', raw: literal, start }
      }
    }
    numberPattern.lastIndex = index
    const match = numberPattern.exec(source)
    if (match) {
      index += match[0].length
      return { type: 'number', raw: match[0], start }
    }
    fail('Expected a JSON value')
  }

  const root = value(0)
  whitespace()
  if (index !== source.length) fail('Unexpected character after JSON value')
  return { root, duplicates }
}

function compareCodePoints(a, b) {
  const left = Array.from(a, (char) => char.codePointAt(0))
  const right = Array.from(b, (char) => char.codePointAt(0))
  for (let i = 0; i < Math.min(left.length, right.length); i++) {
    if (left[i] !== right[i]) return left[i] - right[i]
  }
  return left.length - right.length
}

export function serializeLossless(root, { indent = '', sort = null } = {}) {
  if (!['', '  ', '    ', '\t'].includes(indent)) throw new TypeError('Unsupported indentation')
  if (![null, 'asc', 'desc'].includes(sort)) throw new TypeError('Unsupported sort order')
  const line = (depth) => indent ? `\n${indent.repeat(depth)}` : ''
  function write(node, depth) {
    if (node.type === 'array') {
      if (!node.items.length) return '[]'
      return `[${line(depth + 1)}${node.items.map((item) => write(item, depth + 1)).join(`,${line(depth + 1)}`)}${line(depth)}]`
    }
    if (node.type === 'object') {
      if (!node.members.length) return '{}'
      const members = [...node.members]
      if (sort) members.sort((a, b) => compareCodePoints(a.key.value, b.key.value) * (sort === 'asc' ? 1 : -1))
      return `{${line(depth + 1)}${members.map((member) => `${member.key.raw}:${indent ? ' ' : ''}${write(member.value, depth + 1)}`).join(`,${line(depth + 1)}`)}${line(depth)}}`
    }
    return node.raw
  }
  return write(root, 0)
}
