import { useId, useMemo, useRef, useState } from 'react'
import { createTreeRoot, getTreeChildren, copyTreeValue } from '../../engines/json/tree.js'
import { Button, TextInput } from '../../components/ui.jsx'

const ROW_HEIGHT = 44
const WINDOW_ROWS = 12
const OVERSCAN = 3

function indexTree(root) {
  const records = []
  const pending = [{ entry: createTreeRoot(root), parent: -1, depth: 0 }]
  while (pending.length) {
    const current = pending.pop()
    const index = records.length
    const children = getTreeChildren(current.entry)
    records.push({ ...current, index, hasChildren: children.length > 0 })
    for (let i = children.length - 1; i >= 0; i--) pending.push({ entry: children[i], parent: index, depth: current.depth + 1 })
  }
  return records
}

function visibleRows(records, query, expanded) {
  const keep = new Set()
  if (query) {
    for (const row of records) {
      const value = row.entry.node.type === 'string' ? row.entry.node.value : row.entry.node.raw ?? ''
      if (row.entry.label.toLowerCase().includes(query) || value.toLowerCase().includes(query)) {
        let index = row.index
        while (index >= 0 && !keep.has(index)) { keep.add(index); index = records[index].parent }
      }
    }
  }
  const visible = new Set()
  return records.filter((row) => {
    const show = query ? keep.has(row.index) : row.parent === -1 || (visible.has(row.parent) && expanded.has(row.parent))
    if (show) visible.add(row.index)
    return show
  })
}

export default function TreePreview({ root, onCopy }) {
  const [query, setQuery] = useState('')
  const [expanded, setExpanded] = useState(() => new Set([0]))
  const [scrollTop, setScrollTop] = useState(0)
  const [rowNumber, setRowNumber] = useState('1')
  const [navigationError, setNavigationError] = useState('')
  const idPrefix = useId()
  const viewport = useRef(null)
  const records = useMemo(() => indexTree(root), [root])
  const normalized = query.trim().toLowerCase()
  const rows = useMemo(() => visibleRows(records, normalized, expanded), [records, normalized, expanded])
  const start = Math.max(0, Math.min(Math.floor(scrollTop / ROW_HEIGHT) - OVERSCAN, Math.max(0, rows.length - 1)))
  const end = Math.min(rows.length, start + WINDOW_ROWS + OVERSCAN * 2)
  function resetScroll() { if (viewport.current) viewport.current.scrollTop = 0; setScrollTop(0); setRowNumber('1'); setNavigationError('') }
  function toggle(index) {
    setExpanded((previous) => { const next = new Set(previous); if (next.has(index)) next.delete(index); else next.add(index); return next })
  }
  function page(direction) {
    const next = Math.max(0, Math.min((rows.length - 1) * ROW_HEIGHT, scrollTop + direction * WINDOW_ROWS * ROW_HEIGHT))
    viewport.current.scrollTop = next
    setScrollTop(next)
  }
  function goToRow(event) {
    event.preventDefault()
    const row = Number(rowNumber)
    if (!Number.isInteger(row) || row < 1 || row > rows.length) {
      setNavigationError(`Enter a row number from 1 to ${rows.length}.`)
      return
    }
    setNavigationError('')
    const next = Math.max(0, Math.min((rows.length - WINDOW_ROWS) * ROW_HEIGHT, (row - 1) * ROW_HEIGHT))
    viewport.current.scrollTop = next
    setScrollTop(next)
  }

  return <div className="tree-preview">
    <div className="tree-controls">
      <label htmlFor="tree-filter">Filter keys or values</label>
      <TextInput id="tree-filter" type="search" value={query} onChange={(event) => { setQuery(event.target.value); resetScroll() }} placeholder="Filter keys or values..." />
      <Button onClick={() => { setExpanded(new Set(records.filter((row) => row.hasChildren).map((row) => row.index))); resetScroll() }} disabled={Boolean(normalized)}>Expand All</Button>
      <Button onClick={() => { setExpanded(new Set()); resetScroll() }} disabled={Boolean(normalized)}>Collapse All</Button>
    </div>
    {normalized && <p className="tree-filter-help">Matching branches are expanded while filtering.</p>}
    {rows.length === 0 ? <p role="status">No matching keys or values.</p> : <>
      <div className="tree-page-controls"><Button onClick={() => page(-1)} disabled={start === 0}>Previous rows</Button><span aria-live="polite">Showing {start + 1}–{end} of {rows.length} rows</span><Button onClick={() => page(1)} disabled={end === rows.length}>Next rows</Button></div>
      <form className="tree-page-controls" onSubmit={goToRow}><label htmlFor={`${idPrefix}-row`}>Go to row</label><input id={`${idPrefix}-row`} className="text-input tree-row-input" type="number" min="1" max={rows.length} value={rowNumber} onChange={(event) => setRowNumber(event.target.value)} aria-describedby={navigationError ? `${idPrefix}-error` : undefined} /><Button type="submit">Go</Button>{navigationError && <span id={`${idPrefix}-error`} role="alert">{navigationError}</span>}</form>
      <div ref={viewport} className="tree-viewport" role="region" tabIndex={0} aria-label="JSON tree rows" onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}>
        <ul className="tree-rows" style={{ paddingTop: start * ROW_HEIGHT, paddingBottom: (rows.length - end) * ROW_HEIGHT }}>
          {rows.slice(start, end).map(({ entry, depth, index, hasChildren }, offset) => {
            const occurrence = entry.occurrences.at(-1)
            const duplicateHere = occurrence?.path === entry.path
            const label = `${entry.label}${duplicateHere ? ` (occurrence ${occurrence.occurrence} of ${occurrence.total})` : ''}`
            const open = normalized ? true : expanded.has(index)
            const raw = entry.node.type === 'object' || entry.node.type === 'array' ? '' : entry.node.raw
            const contextId = `${idPrefix}-context-${index}`
            const context = `Level ${depth}. ${entry.node.type}. ${entry.ambiguous ? `Ambiguous path. ${entry.occurrences.map((item) => `${item.path}, occurrence ${item.occurrence} of ${item.total}`).join('; ')}` : `Path ${entry.copyPath}`}`
            return <li key={index} className="tree-row" aria-posinset={start + offset + 1} aria-setsize={rows.length} style={{ paddingLeft: depth * 16, height: ROW_HEIGHT }}>
              <span id={contextId} className="visually-hidden">{context}</span>
              {hasChildren && <Button aria-label={`${open ? 'Collapse' : 'Expand'} ${label}`} aria-describedby={contextId} aria-expanded={open} disabled={Boolean(normalized)} onClick={() => toggle(index)}>{open ? '−' : '+'}</Button>}
              <strong>{label}</strong><span className="tree-type">{entry.node.type}</span>
              {entry.ambiguous && <span className="tree-warning">Ambiguous path</span>}
              {raw && <code>{raw.length > 120 ? `${raw.slice(0, 120)}…` : raw}</code>}
              <Button aria-label={`Copy value for ${label}`} aria-describedby={contextId} onClick={() => onCopy(copyTreeValue(entry))}>Copy value</Button>
              <Button aria-label={`Copy path for ${label}`} aria-describedby={contextId} disabled={!entry.copyPath} onClick={() => onCopy(entry.copyPath)}>Copy path</Button>
            </li>
          })}
        </ul>
      </div>
    </>}
  </div>
}
