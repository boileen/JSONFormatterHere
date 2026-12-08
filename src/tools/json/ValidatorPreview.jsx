import { useEffect, useRef, useState } from 'react'
import { Button } from '../../components/ui.jsx'
import { Workspace, WorkspacePanel, WorkspacePanels } from '../../templates/Workspace.jsx'
import { createJsonClient } from '../../workers/json-client.js'
import CodeEditor from '../../components/CodeEditor.jsx'
import { CheckCircle2, Copy, FileJson, FolderOpen, ShieldCheck, Trash2 } from 'lucide-react'

const SAMPLE = '{\n  "name": "JSONFormatterHere",\n  "valid": true\n}'
const MAX_FILE_BYTES = 5 * 1024 * 1024

// Development-only preview; not a released tool.
export default function ValidatorPreview({ createClient = createJsonClient }) {
  const client = useRef(null)
  const revision = useRef(0)
  const fileInput = useRef(null)
  const timer = useRef(null)
  const [source, setSource] = useState('')
  const [result, setResult] = useState({ status: 'empty' })
  const [notice, setNotice] = useState('')
  const [split, setSplit] = useState(50)

  useEffect(() => {
    const instance = createClient()
    client.current = instance
    return () => { revision.current++; instance.cancel(); client.current = null }
  }, [createClient])

  useEffect(() => {
    if (!/^[ \t\r\n]*$/.test(source)) timer.current = setTimeout(() => run(), 400)
    else { revision.current++; client.current?.cancel(); setResult({ status: 'empty' }); setNotice('') }
    return () => clearTimeout(timer.current)
  }, [source])

  function updateSource(value) {
    clearTimeout(timer.current)
    revision.current++
    client.current?.cancel()
    setSource(value)
    setResult({ status: 'empty' })
    setNotice('')
  }

  async function run() {
    clearTimeout(timer.current)
    const current = ++revision.current
    setNotice('')
    setResult({ status: 'busy' })
    const response = await client.current.submit(source, { indent: '  ', sort: null })
    if (current === revision.current && response.status !== 'cancelled') setResult(response)
  }

  async function openFiles(files) {
    clearTimeout(timer.current)
    const current = ++revision.current
    client.current?.cancel()
    setResult({ status: 'empty' })
    if (files.length !== 1) { setNotice('Choose one .json file. Your existing input is unchanged.'); return }
    const file = files[0]
    if (!file.name.toLowerCase().endsWith('.json')) { setNotice('Choose a .json file. Your existing input is unchanged.'); return }
    if (file.size > MAX_FILE_BYTES) { setNotice('File exceeds the 5 MiB preview limit. Your existing input is unchanged.'); return }
    setNotice('Opening local file...')
    try {
      const text = new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer())
      if (revision.current === current) { updateSource(text); setNotice('Local file opened.') }
    } catch {
      if (revision.current === current) setNotice('Could not read this file as UTF-8. Your existing input is unchanged.')
    }
  }

  async function importFile(event) {
    const files = Array.from(event.target.files ?? [])
    event.target.value = ''
    if (files.length) await openFiles(files)
  }

  async function copyOutput() {
    const text = result.status === 'valid' ? result.output : ''
    try {
      if (!text || !navigator.clipboard?.writeText) throw new Error('Clipboard unavailable')
      await navigator.clipboard.writeText(text)
      setNotice('Validated JSON copied.')
    } catch { setNotice('Could not copy. Select and copy manually where available.') }
  }

  const output = result.status === 'valid' ? result.output : ''
  let message = 'Enter JSON to check its syntax.'
  if (result.status === 'busy') message = 'Validating...'
  if (result.status === 'valid') message = 'Valid JSON.'
  if (result.status === 'invalid') message = `Invalid JSON: ${result.diagnostic.reason} at line ${result.diagnostic.line}, column ${result.diagnostic.column}.`
  if (result.status === 'error' || result.status === 'unsupported') message = result.message
  if (result.duplicates?.length) message += ` Warning: ${result.duplicates.length} duplicate key occurrence(s).`

  return (
    <>
    <Workspace title="JSON Validator" description={<>Check JSON syntax locally in your browser. <span className="preview-note">Development preview — not released.</span></>} onKeyDown={(event) => { if (!event.defaultPrevented && (event.ctrlKey || event.metaKey) && event.key === 'Enter' && source.trim()) { event.preventDefault(); void run() } }} toolbar={<>
      <Button className="button-primary" onClick={() => run()} disabled={!source.trim() || result.status === 'busy'}><CheckCircle2 size={15} aria-hidden="true" />Validate JSON</Button>
      {(result.status === 'busy') && <Button onClick={() => { clearTimeout(timer.current); revision.current++; client.current?.cancel(); setResult({ status: 'empty' }); setNotice('Validation cancelled. Your input is unchanged.') }}>Cancel</Button>}
    </>}>
      <div className="workspace-status workspace-status-top"><div className="workspace-status-content"><span role="status" aria-live="polite" className={`workspace-message status-${result.status}`}>{notice || message}</span>{result.statistics && <div className="workspace-statistics" aria-label="JSON statistics"><span>Input: {result.statistics.inputBytes} bytes, {result.statistics.inputLines} lines</span><span>Nodes: {result.statistics.nodeCount}</span><span>Max depth: {result.statistics.maxDepth}</span></div>}</div></div>
      <WorkspacePanels split={split} onSplit={setSplit}>
        <WorkspacePanel title="Input JSON" actions={<><Button onClick={() => fileInput.current?.click()}><FolderOpen size={15} aria-hidden="true" />Open File</Button><input ref={fileInput} className="visually-hidden" type="file" accept=".json,application/json" aria-label="Choose JSON file" onChange={importFile} /><Button onClick={() => updateSource(SAMPLE)}><FileJson size={15} aria-hidden="true" />Load Sample</Button><Button onClick={() => updateSource('')}><Trash2 size={15} aria-hidden="true" />Clear</Button></>}><div aria-label="JSON file drop area" onDragOverCapture={(event) => { if (Array.from(event.dataTransfer.types).includes('Files')) { event.preventDefault(); event.dataTransfer.dropEffect = 'copy' } }} onDropCapture={(event) => { if (event.dataTransfer.files?.length) { event.preventDefault(); event.stopPropagation(); void openFiles(event.dataTransfer.files) } }}><CodeEditor label="JSON input" value={source} onChange={updateSource} diagnostic={result.status === 'invalid' ? result.diagnostic : null} /><p className="drop-hint">Drop one .json file here, or use Open File.</p></div></WorkspacePanel>
        <WorkspacePanel title="Validation result" actions={<Button onClick={copyOutput} disabled={!output}><Copy size={15} aria-hidden="true" />Copy validated JSON</Button>}>
          <CodeEditor label="Validated JSON output" value={output} readOnly />
        </WorkspacePanel>
      </WorkspacePanels>
    </Workspace>
    <aside className="privacy-note"><ShieldCheck size={20} aria-hidden="true" /><div><strong>Local browser processing</strong><p>JSON validation is designed to run in your browser. Loading the site still requests application files from the host.</p></div></aside>
    </>
  )
}
