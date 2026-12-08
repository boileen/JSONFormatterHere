import { useState } from 'react'
import { Button } from '../../components/ui.jsx'
import { Workspace, WorkspacePanel, WorkspacePanels } from '../../templates/Workspace.jsx'
import CodeEditor from '../../components/CodeEditor.jsx'
import { Copy, Download, FileJson, ShieldCheck, Trash2 } from 'lucide-react'
import { csvToJson } from '../../engines/converters/csv.js'

const SAMPLE = 'name,age\nAlice,30\nBob,25'

// Development-only preview; not a released tool.
export default function CsvToJsonPreview() {
  const [source, setSource] = useState('')
  const [result, setResult] = useState({ status: 'empty' })
  const [notice, setNotice] = useState('')
  const [split, setSplit] = useState(50)

  function run() {
    try { setNotice(''); setResult(csvToJson(source, { headers: true })) }
    catch (error) { setResult({ status: 'error', message: error.message || 'Could not convert CSV to JSON.' }) }
  }
  const output = result.status === 'valid' ? result.output : ''
  async function copyOutput() { try { if (!output || !navigator.clipboard?.writeText) throw new Error(); await navigator.clipboard.writeText(output); setNotice('JSON copied.') } catch { setNotice('Could not copy.') } }
  function downloadOutput() { const url = URL.createObjectURL(new Blob([output], { type: 'application/json' })); const a = document.createElement('a'); a.href = url; a.download = 'data.json'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 0); setNotice('Download started.') }

  let message = 'Enter CSV to convert to JSON.'
  if (result.status === 'valid') message = 'JSON generated locally.'
  if (result.status === 'error') message = result.message

  return (<>
    <Workspace title="CSV to JSON" description={<>Convert CSV rows to JSON locally. <span className="preview-note">Development preview — not released.</span></>} onKeyDown={(event) => { if (!event.defaultPrevented && (event.ctrlKey || event.metaKey) && event.key === 'Enter') { event.preventDefault(); run() } }} toolbar={<>
      <Button className="button-primary" onClick={run} disabled={!source.trim()}>Convert to JSON</Button>
      <Button onClick={() => { setSource(SAMPLE); setResult({ status: 'empty' }); setNotice('') }}><FileJson size={15} aria-hidden="true" />Load Sample</Button>
      <Button onClick={() => { setSource(''); setResult({ status: 'empty' }); setNotice('') }}><Trash2 size={15} aria-hidden="true" />Clear</Button>
    </>} status={<div className="workspace-status-content"><span role="status" aria-live="polite" className={`workspace-message status-${result.status}`}>{notice || message}</span></div>}>
      <WorkspacePanels split={split} onSplit={setSplit}>
        <WorkspacePanel title="CSV input"><CodeEditor label="CSV input" value={source} onChange={(v) => { setSource(v); setResult({ status: 'empty' }); setNotice('') }} /></WorkspacePanel>
        <WorkspacePanel title="JSON output" actions={<><Button onClick={copyOutput} disabled={!output}><Copy size={15} aria-hidden="true" />Copy Output</Button><Button onClick={downloadOutput} disabled={!output}><Download size={15} aria-hidden="true" />Download</Button></>}>
          <CodeEditor label="JSON output" value={output} readOnly />
        </WorkspacePanel>
      </WorkspacePanels>
      <p className="drop-hint">The first row is treated as headers. Values are imported as strings; review types if needed.</p>
    </Workspace>
    <aside className="privacy-note"><ShieldCheck size={20} aria-hidden="true" /><div><strong>Local browser processing</strong><p>Conversion runs in your browser. Your data is not sent for processing.</p></div></aside>
  </>)
}
