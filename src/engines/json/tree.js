import { serializeLossless } from './lossless-prototype.js'

// Bracket notation quotes every object key. Duplicate segments cannot be
// represented unambiguously in a conventional path, so copyPath is null.
export function createTreeRoot(node) {
  return { node, label: '$', path: '$', copyPath: '$', ambiguous: false, occurrences: [] }
}

export function getTreeChildren(entry) {
  const { node } = entry
  if (node.type === 'array') {
    return node.items.map((child, index) => {
      const path = `${entry.path}[${index}]`
      return { node: child, label: String(index), path, copyPath: entry.ambiguous ? null : path, ambiguous: entry.ambiguous, occurrences: entry.occurrences }
    })
  }
  if (node.type !== 'object') return []

  const counts = new Map()
  for (const member of node.members) counts.set(member.key.value, (counts.get(member.key.value) ?? 0) + 1)
  return node.members.map((member) => {
    const path = `${entry.path}[${JSON.stringify(member.key.value)}]`
    const total = counts.get(member.key.value)
    const ambiguous = entry.ambiguous || total > 1
    const occurrences = total > 1
      ? [...entry.occurrences, { path, occurrence: member.occurrence, total }]
      : entry.occurrences
    return { node: member.value, label: member.key.value, path, copyPath: ambiguous ? null : path, ambiguous, occurrences }
  })
}

export function copyTreeValue(entry) {
  return serializeLossless(entry.node)
}
