import { useEffect, useRef, useState } from 'react'
import { Button } from '../../components/ui.jsx'
import { Workspace, WorkspacePanel, WorkspacePanels } from '../../templates/Workspace.jsx'
import { createJsonClient } from '../../workers/json-client.js'
import CodeEditor from '../../components/CodeEditor.jsx'
import { Copy, FileJson, FolderOpen, ShieldCheck, Trash2, Wrench } from 'lucide-react'

const SAMPLE = "{'name': 'JSONFormatterHere',\n  \"items\": [1,2,],\n}"
const MAX_FILE_BYTES = 5 * 1024 * 1024

// Development-only preview; not a released tool.
export default function RepairPreview({ createClient = createJsonClient }) {
  const client = useRef(null)
  const revision = useRef(0)
  const fileInput = useRef(null)
  const [source, setSource] = useState('')
  const [result, setResult] = useState({ status: 'empty' })
  const [notice, setNotice] = useState('')
  const [split, setSplit] = useState(50)

  useEffect(() => {
    const instance = createClient()
    client.current = instance
    return () => { revision.current++; instance.cancel(); client.current = null }
  }, [createClient])

  function updateSource(value) {
    revision.current++
    client.current?.cancel()
    setSource(value)
    setResult({ status: 'empty' })
    setNotice('')
  }

  async function run() {
    const current = ++revision.current
    setNotice('')
    setResult({ status: 'busy' })
    const response = await client.current.repair(source)
    if (current === revision.current && response.status !== 'cancelled') setResult(response)
  }

  async function openFiles(files) {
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
    const text = result.status === 'repaired' ? result.candidate : ''
    try {
      if (!text || !navigator.clipboard?.writeText) throw new Error('Clipboard unavailable')
      await navigator.clipboard.writeText(text)
      setNotice('Repair candidate copied.')
    } catch { setNotice('Could not copy. Select and copy manually where available.') }
  }

  const output = result.status === 'repaired' ? result.candidate : ''
  let message = 'Enter malformed JSON to generate a repair candidate.'
  if (result.status === 'busy') message = 'Repairing...'
  if (result.status === 'repaired') message = `Repair candidate generated. ${result.changes.length} text change(s) reported. Review before use; your original input is unchanged.`
  if (result.status === 'unrepairable' || result.status === 'error' || result.status === 'unsupported') message = result.message
  if (result.duplicates?.length) message += ` Warning: ${result.duplicates.length} duplicate key occurrence(s).`

  return (
    <>
    <Workspace title="JSON Repair" description={<>Generate a reviewable repair candidate for malformed JSON. <span className="preview-note">Development preview — not released.</span></>} onKeyDown={(event) => { if (!event.defaultPrevented && (event.ctrlKey || event.metaKey) && event.key === 'Enter' && source.trim()) { event.preventDefault(); void run() } }} toolbar={<>
      <Button className="button-primary" onClick={() => run()} disabled={!source.trim() || result.status === 'busy'}><Wrench size={15} aria-hidden="true" />Repair JSON</Button>
      {(result.status === 'busy') && <Button onClick={() => { revision.current++; client.current?.cancel(); setResult({ status: 'empty' }); setNotice('Repair cancelled. Your input is unchanged.') }}>Cancel</Button>}
    </>} status={<div className="workspace-status-content"><span role="status" aria-live="polite" className={`workspace-message status-${result.status === 'repaired' ? 'valid' : result.status}`}>{notice || message}</span></div>}>
      <WorkspacePanels split={split} onSplit={setSplit}>
        <WorkspacePanel title="Original JSON" actions={<><Button onClick={() => fileInput.current?.click()}><FolderOpen size={15} aria-hidden="true" />Open File</Button><input ref={fileInput} className="visually-hidden" type="file" accept=".json,application/json" aria-label="Choose JSON file" onChange={importFile} /><Button onClick={() => updateSource(SAMPLE)}><FileJson size={15} aria-hidden="true" />Load Sample</Button><Button onClick={() => updateSource('')}><Trash2 size={15} aria-hidden="true" />Clear</Button></>}><div aria-label="JSON file drop area" onDragOverCapture={(event) => { if (Array.from(event.dataTransfer.types).includes('Files')) { event.preventDefault(); event.dataTransfer.dropEffect = 'copy' } }} onDropCapture={(event) => { if (event.dataTransfer.files?.length) { event.preventDefault(); event.stopPropagation(); void openFiles(event.dataTransfer.files) } }}><CodeEditor label="Original JSON input" value={source} onChange={updateSource} /><p className="drop-hint">Drop one .json file here, or use Open File.</p></div></WorkspacePanel>
        <WorkspacePanel title="Repair candidate" actions={<Button onClick={copyOutput} disabled={!output}><Copy size={15} aria-hidden="true" />Copy candidate</Button>}>
          <CodeEditor label="Repair candidate output" value={output} readOnly />
        </WorkspacePanel>
      </WorkspacePanels>
      {result.status === 'repaired' && result.changes.length > 0 && <details className="repair-report"><summary>Review proposed text changes ({result.changes.length})</summary>{result.changes.map((change, index) => <div key={index}><p>Replacement at character {change.start + 1}:</p><p>Removed:</p><pre>{change.removed || '(nothing)'}</pre><p>Inserted:</p><pre>{change.inserted || '(nothing)'}</pre></div>)}</details>}
      {result.status === 'repaired' && result.changes.length === 0 && <p className="drop-hint">No text changes were needed; the input was already valid JSON.</p>}
    </Workspace>
    <aside className="privacy-note"><ShieldCheck size={20} aria-hidden="true" /><div><strong>Local browser processing</strong><p>JSON repair is designed to run in your browser. Repair candidates are suggestions—review them before use.</p></div></aside>
    </>
  )
}
