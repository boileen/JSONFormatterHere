import { useState } from 'react'
import { Button } from '../../components/ui.jsx'
import { Workspace, WorkspacePanel, WorkspacePanels } from '../../templates/Workspace.jsx'
import CodeEditor from '../../components/CodeEditor.jsx'
import { GitCompareArrows, ShieldCheck, Trash2 } from 'lucide-react'

export function diffLines(aText, bText) {
  if (aText.length + bText.length > 5 * 1024 * 1024) return { error: 'Input exceeds the 5,242,880 UTF-16 code unit limit for this preview.' }
  const a = aText === '' ? [] : aText.split(/\r\n|\r|\n/)
  const b = bText === '' ? [] : bText.split(/\r\n|\r|\n/)
  const max = 4000
  if (a.length > 5000 || b.length > 5000 || (a.length + 1) * (b.length + 1) > 2_000_000) return { error: 'Input is too large for this line-diff preview (limit based on line count).' }
  const dp = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0))
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1])
  const out = []
  let i = 0, j = 0
  while (i < a.length && j < b.length) {
    if (out.length >= max) return { error: 'Diff output limit reached (4000 lines shown).' , lines: out }
    if (a[i] === b[j]) { out.push({ kind: 'same', text: a[i] }); i++; j++ }
    else if (dp[i + 1][j] >= dp[i][j + 1]) { out.push({ kind: 'removed', text: a[i++] }) }
    else { out.push({ kind: 'added', text: b[j++] }) }
  }
  while (i < a.length && out.length < max) out.push({ kind: 'removed', text: a[i++] })
  while (j < b.length && out.length < max) out.push({ kind: 'added', text: b[j++] })
  if (i < a.length || j < b.length) return { error: 'Diff output limit reached (4000 lines shown).', lines: out }
  return { lines: out }
}

export default function TextDiffPreview() {
  const [left, setLeft] = useState('')
  const [right, setRight] = useState('')
  const [result, setResult] = useState(null)
  const [split, setSplit] = useState(50)

  function run() { setResult(diffLines(left, right)) }
  const counts = result?.lines ? { added: result.lines.filter(l => l.kind === 'added').length, removed: result.lines.filter(l => l.kind === 'removed').length } : null

  return (<>
    <Workspace title="Text Diff" description={<>Compare two texts line by line. <span className="preview-note">Development preview — not released.</span></>} toolbar={<>
      <Button className="button-primary" onClick={run}><GitCompareArrows size={15} aria-hidden="true" />Compare</Button>
      <Button onClick={() => { setLeft(''); setRight(''); setResult(null) }}><Trash2 size={15} aria-hidden="true" />Clear</Button>
    </>} status={<div className="workspace-status-content"><span role="status" aria-live="polite" className="workspace-message status-empty">{result?.error || (counts ? `Added: ${counts.added}, removed: ${counts.removed}.` : 'Enter two texts and compare.')}</span></div>}>
      <WorkspacePanels split={split} onSplit={setSplit}>
        <WorkspacePanel title="Original text"><CodeEditor label="Original text" value={left} onChange={(v) => { setLeft(v); setResult(null) }} /></WorkspacePanel>
        <WorkspacePanel title="Changed text"><CodeEditor label="Changed text" value={right} onChange={(v) => { setRight(v); setResult(null) }} /></WorkspacePanel>
      </WorkspacePanels>
      {result?.lines && <div className="diff-results" aria-label="Text diff result"><table className="diff-table"><thead><tr><th>Type</th><th>Line</th></tr></thead><tbody>{result.lines.map((line, i) => <tr key={i}><td>{line.kind}</td><td><code style={{ whiteSpace: 'pre-wrap' }}>{line.kind === 'added' ? '+ ' : line.kind === 'removed' ? '- ' : '  '}{line.text}</code></td></tr>)}</tbody></table></div>}
    </Workspace>
    <aside className="privacy-note"><ShieldCheck size={20} aria-hidden="true" /><div><strong>Local browser processing</strong><p>Comparison runs in your browser.</p></div></aside>
  </>)
}
