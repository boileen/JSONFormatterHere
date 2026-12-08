import { useState } from 'react'
import { Button } from '../../components/ui.jsx'
import { Workspace, WorkspacePanel, WorkspacePanels } from '../../templates/Workspace.jsx'
import CodeEditor from '../../components/CodeEditor.jsx'
import { Copy, Download, FileJson, ShieldCheck, Trash2 } from 'lucide-react'
import { jsonToCsv } from '../../engines/converters/csv.js'

const SAMPLE = '[\n  {"name":"Alice","age":30},\n  {"name":"Bob","age":25}\n]'

// Development-only preview; not a released tool.
export default function JsonToCsvPreview() {
  const [source, setSource] = useState('')
  const [result, setResult] = useState({ status: 'empty' })
  const [notice, setNotice] = useState('')
  const [split, setSplit] = useState(50)

  function run() {
    try { setNotice(''); setResult(jsonToCsv(source)) }
    catch (error) { setResult({ status: 'error', message: error.message || 'Could not convert JSON to CSV.' }) }
  }
  const output = result.status === 'valid' ? result.output : ''
  async function copyOutput() { try { if (result.status !== 'valid' || !navigator.clipboard?.writeText) throw new Error(); await navigator.clipboard.writeText(output); setNotice('CSV copied.') } catch { setNotice('Could not copy.') } }
  function downloadOutput() { const url = URL.createObjectURL(new Blob([output], { type: 'text/csv;charset=utf-8' })); const a = document.createElement('a'); a.href = url; a.download = 'data.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 0); setNotice('Download started.') }

  let message = 'Enter a JSON array of objects or arrays.'
  if (result.status === 'valid') message = 'CSV generated locally.'
  if (result.status === 'error') message = result.message

  return (<>
    <Workspace title="JSON to CSV" description={<>Convert JSON arrays to CSV locally. <span className="preview-note">Development preview — not released.</span></>} onKeyDown={(event) => { if (!event.defaultPrevented && (event.ctrlKey || event.metaKey) && event.key === 'Enter') { event.preventDefault(); run() } }} toolbar={<>
      <Button className="button-primary" onClick={run} disabled={!source.trim()}>Convert to CSV</Button>
      <Button onClick={() => { setSource(SAMPLE); setResult({ status: 'empty' }); setNotice('') }}><FileJson size={15} aria-hidden="true" />Load Sample</Button>
      <Button onClick={() => { setSource(''); setResult({ status: 'empty' }); setNotice('') }}><Trash2 size={15} aria-hidden="true" />Clear</Button>
    </>} status={<div className="workspace-status-content"><span role="status" aria-live="polite" className={`workspace-message status-${result.status}`}>{notice || message}</span></div>}>
      <WorkspacePanels split={split} onSplit={setSplit}>
        <WorkspacePanel title="JSON input"><CodeEditor label="JSON input" value={source} onChange={(v) => { setSource(v); setResult({ status: 'empty' }); setNotice('') }} /></WorkspacePanel>
        <WorkspacePanel title="CSV output" actions={<><Button onClick={copyOutput} disabled={result.status !== 'valid'}><Copy size={15} aria-hidden="true" />Copy Output</Button><Button onClick={downloadOutput} disabled={result.status !== 'valid'}><Download size={15} aria-hidden="true" />Download</Button></>}>
          <CodeEditor label="CSV output" value={output} readOnly />
        </WorkspacePanel>
      </WorkspacePanels>
      <p className="drop-hint">Supports a top-level JSON array of objects (uses keys as headers) or an array of arrays. Nested values become JSON text; null and missing values become empty cells. Spreadsheet apps may interpret cells beginning with =, +, -, or @ as formulas; review untrusted data before opening.</p>
    </Workspace>
    <aside className="privacy-note"><ShieldCheck size={20} aria-hidden="true" /><div><strong>Local browser processing</strong><p>Conversion runs in your browser. Your data is not sent for processing.</p></div></aside>
  </>)
}
