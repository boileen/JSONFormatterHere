import { useEffect, useRef, useState } from 'react'
import { Button } from '../../components/ui.jsx'
import { Workspace, WorkspacePanel, WorkspacePanels } from '../../templates/Workspace.jsx'
import { createJsonClient } from '../../workers/json-client.js'
import CodeEditor from '../../components/CodeEditor.jsx'
import { Copy, Download, FileJson, FolderOpen, Minimize2, ShieldCheck, Trash2 } from 'lucide-react'

const SAMPLE = '{\n  "name": "JSONFormatterHere",\n  "features": [\n    "format",\n    "minify"\n  ]\n}'
const MAX_FILE_BYTES = 5 * 1024 * 1024

// Development-only preview; not a released tool.
export default function MinifierPreview({ createClient = createJsonClient }) {
  const client = useRef(null)
  const revision = useRef(0)
  const fileInput = useRef(null)
  const [source, setSource] = useState('')
  const [result, setResult] = useState({ status: 'empty' })
  const [notice, setNotice] = useState('')
  const [split, setSplit] = useState(50)

  useEffect(() => { const i = createClient(); client.current = i; return () => { revision.current++; i.cancel(); client.current = null } }, [createClient])
  function updateSource(value) { revision.current++; client.current?.cancel(); setSource(value); setResult({ status: 'empty' }); setNotice('') }
  async function run() {
    const current = ++revision.current; setNotice(''); setResult({ status: 'busy' })
    const response = await client.current.submit(source, { indent: '', sort: null })
    if (current === revision.current && response.status !== 'cancelled') setResult(response)
  }
  async function openFiles(files) {
    const current = ++revision.current; client.current?.cancel(); setResult({ status: 'empty' })
    if (files.length !== 1) { setNotice('Choose one .json file. Your existing input is unchanged.'); return }
    const file = files[0]
    if (!file.name.toLowerCase().endsWith('.json')) { setNotice('Choose a .json file. Your existing input is unchanged.'); return }
    if (file.size > MAX_FILE_BYTES) { setNotice('File exceeds the 5 MiB preview limit. Your existing input is unchanged.'); return }
    setNotice('Opening local file...')
    try { const text = new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer()); if (revision.current === current) { updateSource(text); setNotice('Local file opened.') } }
    catch { if (revision.current === current) setNotice('Could not read this file as UTF-8. Your existing input is unchanged.') }
  }
  async function importFile(event) { const files = Array.from(event.target.files ?? []); event.target.value = ''; if (files.length) await openFiles(files) }
  async function copyOutput() { try { if (!output || !navigator.clipboard?.writeText) throw new Error(); await navigator.clipboard.writeText(output); setNotice('Minified JSON copied.') } catch { setNotice('Could not copy. Select and copy manually where available.') } }
  function downloadOutput() { const url = URL.createObjectURL(new Blob([output], { type: 'application/json' })); const a = document.createElement('a'); a.href = url; a.download = 'minified.json'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 0); setNotice('Download started.') }

  const output = result.status === 'valid' ? result.output : ''
  let message = 'Enter JSON to minify it.'
  if (result.status === 'busy') message = 'Minifying...'
  if (result.status === 'valid') message = 'JSON minified.'
  if (result.status === 'invalid') message = `Invalid JSON: ${result.diagnostic.reason} at line ${result.diagnostic.line}, column ${result.diagnostic.column}.`
  if (result.status === 'error' || result.status === 'unsupported') message = result.message
  if (result.duplicates?.length) message += ` Warning: ${result.duplicates.length} duplicate key occurrence(s).`

  return (<>
    <Workspace title="JSON Minifier" description={<>Remove unnecessary whitespace from JSON locally. <span className="preview-note">Development preview — not released.</span></>} onKeyDown={(event) => { if (!event.defaultPrevented && (event.ctrlKey || event.metaKey) && event.key === 'Enter' && source.trim()) { event.preventDefault(); void run() } }} toolbar={<>
      <Button className="button-primary" onClick={() => run()} disabled={!source.trim() || result.status === 'busy'}><Minimize2 size={15} aria-hidden="true" />Minify JSON</Button>
      {result.status === 'busy' && <Button onClick={() => { revision.current++; client.current?.cancel(); setResult({ status: 'empty' }); setNotice('Minify cancelled. Your input is unchanged.') }}>Cancel</Button>}
    </>} status={<div className="workspace-status-content"><span role="status" aria-live="polite" className={`workspace-message status-${result.status}`}>{notice || message}</span>{result.statistics && <div className="workspace-statistics" aria-label="JSON statistics"><span>Input: {result.statistics.inputBytes} bytes</span><span>Output: {result.statistics.outputBytes} bytes</span><span>Nodes: {result.statistics.nodeCount}</span></div>}</div>}>
      <WorkspacePanels split={split} onSplit={setSplit}>
        <WorkspacePanel title="Input JSON" actions={<><Button onClick={() => fileInput.current?.click()}><FolderOpen size={15} aria-hidden="true" />Open File</Button><input ref={fileInput} className="visually-hidden" type="file" accept=".json,application/json" aria-label="Choose JSON file" onChange={importFile} /><Button onClick={() => updateSource(SAMPLE)}><FileJson size={15} aria-hidden="true" />Load Sample</Button><Button onClick={() => updateSource('')}><Trash2 size={15} aria-hidden="true" />Clear</Button></>}><div aria-label="JSON file drop area" onDragOverCapture={(event) => { if (Array.from(event.dataTransfer.types).includes('Files')) { event.preventDefault(); event.dataTransfer.dropEffect = 'copy' } }} onDropCapture={(event) => { if (event.dataTransfer.files?.length) { event.preventDefault(); event.stopPropagation(); void openFiles(event.dataTransfer.files) } }}><CodeEditor label="JSON input" value={source} onChange={updateSource} diagnostic={result.status === 'invalid' ? result.diagnostic : null} /><p className="drop-hint">Drop one .json file here, or use Open File.</p></div></WorkspacePanel>
        <WorkspacePanel title="Minified output" actions={<><Button onClick={copyOutput} disabled={!output}><Copy size={15} aria-hidden="true" />Copy Output</Button><Button onClick={downloadOutput} disabled={!output}><Download size={15} aria-hidden="true" />Download</Button></>}><CodeEditor label="Minified JSON output" value={output} readOnly /></WorkspacePanel>
      </WorkspacePanels>
    </Workspace>
    <aside className="privacy-note"><ShieldCheck size={20} aria-hidden="true" /><div><strong>Local browser processing</strong><p>JSON minification is designed to run in your browser. Loading the site still requests application files from the host.</p></div></aside>
  </>)
}
