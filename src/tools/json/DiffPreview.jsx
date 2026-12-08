import { useEffect, useRef, useState } from 'react'
import { Button } from '../../components/ui.jsx'
import { Workspace, WorkspacePanel, WorkspacePanels } from '../../templates/Workspace.jsx'
import { createJsonClient } from '../../workers/json-client.js'
import CodeEditor from '../../components/CodeEditor.jsx'
import { FileJson, GitCompareArrows, ShieldCheck, Trash2 } from 'lucide-react'

const LEFT = '{\n  "name": "JSONFormatterHere",\n  "version": 1,\n  "enabled": true\n}'
const RIGHT = '{\n  "name": "JSONFormatterHere",\n  "version": 2,\n  "enabled": true,\n  "extra": "value"\n}'

// Development-only preview; not a released tool.
export default function DiffPreview({ createClient = createJsonClient }) {
  const client = useRef(null)
  const revision = useRef(0)
  const [left, setLeft] = useState('')
  const [right, setRight] = useState('')
  const [result, setResult] = useState({ status: 'empty' })
  const [notice, setNotice] = useState('')
  const [split, setSplit] = useState(50)

  useEffect(() => { const i = createClient(); client.current = i; return () => { revision.current++; i.cancel(); client.current = null } }, [createClient])
  function clearResult() { revision.current++; client.current?.cancel(); setResult({ status: 'empty' }); setNotice('') }

  async function run() {
    const current = ++revision.current; setNotice(''); setResult({ status: 'busy' })
    const response = await client.current.diff(left, right)
    if (current === revision.current && response.status !== 'cancelled') setResult(response)
  }

  let message = 'Compare two JSON documents.'
  if (result.status === 'busy') message = 'Comparing...'
  if (result.status === 'ready') message = result.changes.length === 0 ? 'No differences found.' : result.truncated ? `Showing the first ${result.changes.length} differences; additional differences were not counted.` : `${result.changes.length} difference(s) found.`
  if (result.status === 'invalid') message = `Invalid ${result.side} JSON: ${result.diagnostic.reason} at line ${result.diagnostic.line}, column ${result.diagnostic.column}.`
  if (result.status === 'error' || result.status === 'unsupported') message = result.message
  const dupWarnings = []
  if (result.leftDuplicates?.length) dupWarnings.push(`Left has ${result.leftDuplicates.length} duplicate key occurrence(s).`)
  if (result.rightDuplicates?.length) dupWarnings.push(`Right has ${result.rightDuplicates.length} duplicate key occurrence(s).`)

  return (<>
    <Workspace title="JSON Diff" description={<>Compare two JSON documents by structure and values. <span className="preview-note">Development preview — not released.</span></>} onKeyDown={(event) => { if (!event.defaultPrevented && (event.ctrlKey || event.metaKey) && event.key === 'Enter') { event.preventDefault(); void run() } }} toolbar={<>
      <Button className="button-primary" onClick={() => run()} disabled={result.status === 'busy' || (!left.trim() && !right.trim())}><GitCompareArrows size={15} aria-hidden="true" />Compare JSON</Button>
      <Button onClick={() => { setLeft(LEFT); setRight(RIGHT); clearResult() }}><FileJson size={15} aria-hidden="true" />Load Sample</Button>
      <Button onClick={() => { setLeft(''); setRight(''); clearResult() }}><Trash2 size={15} aria-hidden="true" />Clear</Button>
      {result.status === 'busy' && <Button onClick={() => { revision.current++; client.current?.cancel(); setResult({ status: 'empty' }); setNotice('Comparison cancelled.') }}>Cancel</Button>}
    </>} status={<div className="workspace-status-content"><span role="status" aria-live="polite" className={`workspace-message status-${result.status === 'ready' && result.changes.length === 0 ? 'valid' : result.status}`}>{notice || message}</span>{result.status === 'ready' && <div className="workspace-statistics" aria-label="Diff summary"><span>Added: {result.summary.added}</span><span>Removed: {result.summary.removed}</span><span>Changed: {result.summary.changed}</span></div>}</div>}>
      <WorkspacePanels split={split} onSplit={setSplit}>
        <WorkspacePanel title="Left JSON"><CodeEditor label="Left JSON input" value={left} onChange={(v) => { setLeft(v); clearResult() }} diagnostic={result.status === 'invalid' && result.side === 'left' ? result.diagnostic : null} /></WorkspacePanel>
        <WorkspacePanel title="Right JSON"><CodeEditor label="Right JSON input" value={right} onChange={(v) => { setRight(v); clearResult() }} diagnostic={result.status === 'invalid' && result.side === 'right' ? result.diagnostic : null} /></WorkspacePanel>
      </WorkspacePanels>
      {dupWarnings.length > 0 && <p className="drop-hint" role="status">{dupWarnings.join(' ')}</p>}
      {result.status === 'ready' && result.changes.length > 0 && <div className="diff-results" aria-label="Diff results">
        <table className="diff-table"><thead><tr><th>Path</th><th>Change</th><th>Left</th><th>Right</th></tr></thead><tbody>
          {result.changes.map((change, index) => <tr key={index}><td><code>{change.path}</code></td><td>{change.kind}</td><td><code>{change.left}</code></td><td><code>{change.right}</code></td></tr>)}
        </tbody></table>
      </div>}
      <p className="drop-hint">Comparison policy: objects are compared by key; arrays are compared by index. Number text is preserved (for example 1.0 and 1 are different). Duplicate object keys must be resolved before comparison.</p>
    </Workspace>
    <aside className="privacy-note"><ShieldCheck size={20} aria-hidden="true" /><div><strong>Local browser processing</strong><p>JSON comparison is designed to run in your browser. Loading the site still requests application files from the host.</p></div></aside>
  </>)
}
