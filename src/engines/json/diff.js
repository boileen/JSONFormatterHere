import { parseLossless, JsonSyntaxError } from './lossless-prototype.js'

function isContainer(node) { return node.type === 'object' || node.type === 'array' }
function memberPath(path, name) { return /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(name) ? `${path}.${name}` : `${path}[${JSON.stringify(name)}]` }

function samePrimitive(a, b) {
  if (a.type !== b.type) return false
  if (a.type === 'number') return a.raw === b.raw
  if (a.type === 'string') return a.value === b.value
  if (a.type === 'boolean' || a.type === 'null') return a.raw === b.raw
  return false
}

function summarize(node) {
  if (!node) return 'missing'
  if (node.type === 'object') return `object (${node.members.length} keys)`
  if (node.type === 'array') return `array (${node.items.length} items)`
  if (node.type === 'string') return JSON.stringify(node.value)
  if (node.type === 'number') return node.raw
  return node.raw
}

function push(changes, path, kind, left, right, detail) {
  changes.push({ path, kind, left: summarize(left), right: summarize(right), detail })
}

function walk(left, right, path, changes, limit) {
  if (changes.length >= limit) return
  if (!left && right) { push(changes, path, 'added', left, right, 'Value exists only in right JSON.'); return }
  if (left && !right) { push(changes, path, 'removed', left, right, 'Value exists only in left JSON.'); return }
  if (left.type !== right.type) { push(changes, path, 'type-changed', left, right, `Type changed from ${left.type} to ${right.type}.`); return }
  if (!isContainer(left)) {
    if (!samePrimitive(left, right)) push(changes, path, 'changed', left, right, 'Primitive value changed.')
    return
  }
  if (left.type === 'array') {
    const max = Math.max(left.items.length, right.items.length)
    for (let i = 0; i < max; i++) {
      if (changes.length >= limit) return
      walk(left.items[i], right.items[i], `${path}[${i}]`, changes, limit)
    }
    return
  }
  // Duplicate keys are rejected before comparison, so each key is unambiguous.
  const rightMap = new Map()
  for (const member of right.members) if (!rightMap.has(member.key.value)) rightMap.set(member.key.value, member.value)
  const seen = new Set()
  for (const member of left.members) {
    if (changes.length >= limit) return
    const name = member.key.value
    const keyPath = memberPath(path, name)
    seen.add(name)
    if (!rightMap.has(name)) push(changes, keyPath, 'removed', member.value, undefined, 'Key exists only in left JSON.')
    else walk(member.value, rightMap.get(name), keyPath, changes, limit)
  }
  for (const member of right.members) {
    if (changes.length >= limit) return
    const name = member.key.value
    if (seen.has(name)) continue
    seen.add(name)
    push(changes, memberPath(path, name), 'added', undefined, member.value, 'Key exists only in right JSON.')
  }
}

export function diffJson(leftSource, rightSource, { limit = 500 } = {}) {
  if (typeof leftSource !== 'string' || typeof rightSource !== 'string') throw new TypeError('Inputs must be strings')
  let left, right
  try { left = parseLossless(leftSource) } catch (e) { if (e instanceof JsonSyntaxError) return { status: 'invalid', side: 'left', diagnostic: { reason: e.reason, line: e.line, column: e.column, offset: e.offset } }; throw e }
  try { right = parseLossless(rightSource) } catch (e) { if (e instanceof JsonSyntaxError) return { status: 'invalid', side: 'right', diagnostic: { reason: e.reason, line: e.line, column: e.column, offset: e.offset } }; throw e }
  if (left.duplicates.length || right.duplicates.length) return {
    status: 'unsupported',
    message: 'Cannot compare JSON with duplicate object keys reliably. Resolve duplicate keys and compare again.',
    leftDuplicates: left.duplicates,
    rightDuplicates: right.duplicates,
  }
  const changes = []
  walk(left.root, right.root, '$', changes, limit + 1)
  const truncated = changes.length > limit
  const visible = truncated ? changes.slice(0, limit) : changes
  return {
    status: 'ready',
    changes: visible,
    truncated,
    summary: {
      total: visible.length,
      added: visible.filter((c) => c.kind === 'added').length,
      removed: visible.filter((c) => c.kind === 'removed').length,
      changed: visible.filter((c) => c.kind === 'changed' || c.kind === 'type-changed').length,
    },
    leftDuplicates: left.duplicates,
    rightDuplicates: right.duplicates,
  }
}
