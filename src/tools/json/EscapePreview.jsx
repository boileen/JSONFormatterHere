import { useEffect, useRef, useState } from 'react'
import { Button } from '../../components/ui.jsx'
import { Workspace, WorkspacePanel, WorkspacePanels } from '../../templates/Workspace.jsx'
import { createJsonClient } from '../../workers/json-client.js'
import CodeEditor from '../../components/CodeEditor.jsx'
import { ArrowLeftRight, Copy, FileJson, ShieldCheck, Trash2 } from 'lucide-react'

const SAMPLE = 'Hello "JSON"\nLine 2\tTabbed'

// Development-only preview; not a released tool.
export default function EscapePreview({ createClient = createJsonClient }) {
  const client = useRef(null)
  const revision = useRef(0)
  const [source, setSource] = useState('')
  const [result, setResult] = useState({ status: 'empty' })
  const [notice, setNotice] = useState('')
  const [mode, setMode] = useState('escape')
  const [split, setSplit] = useState(50)

  useEffect(() => { const i = createClient(); client.current = i; return () => { revision.current++; i.cancel(); client.current = null } }, [createClient])
  function updateSource(value) { revision.current++; client.current?.cancel(); setSource(value); setResult({ status: 'empty' }); setNotice('') }
  async function run(nextMode = mode) {
    const current = ++revision.current; setNotice(''); setResult({ status: 'busy' })
    const response = await client.current.stringMode(source, nextMode)
    if (current === revision.current && response.status !== 'cancelled') setResult(response)
  }
  async function copyOutput() { try { if (result.status !== 'valid' || !navigator.clipboard?.writeText) throw new Error(); await navigator.clipboard.writeText(output); setNotice('Output copied.') } catch { setNotice('Could not copy. Select and copy manually where available.') } }

  const output = result.status === 'valid' ? result.output : ''
  let message = mode === 'escape' ? 'Enter text to escape as a JSON string literal.' : 'Enter a JSON string literal to unescape.'
  if (result.status === 'busy') message = mode === 'escape' ? 'Escaping...' : 'Unescaping...'
  if (result.status === 'valid') message = mode === 'escape' ? 'Text escaped as a JSON string literal.' : 'JSON string unescaped.'
  if (result.status === 'invalid') message = `Invalid input: ${result.diagnostic.reason} at line ${result.diagnostic.line}, column ${result.diagnostic.column}.`
  if (result.status === 'error' || result.status === 'unsupported') message = result.message

  return (<>
    <Workspace title="JSON Escape / Unescape" description={<>Escape plain text for JSON strings, or unescape a JSON string literal. <span className="preview-note">Development preview — not released.</span></>} onKeyDown={(event) => { if (!event.defaultPrevented && (event.ctrlKey || event.metaKey) && event.key === 'Enter') { event.preventDefault(); void run() } }} toolbar={<>
      <label htmlFor="json-string-mode">Mode</label>
      <select id="json-string-mode" className="button" value={mode} onChange={(event) => { revision.current++; client.current?.cancel(); setResult({ status: 'empty' }); setNotice(''); setMode(event.target.value) }}>
        <option value="escape">Escape text</option><option value="unescape">Unescape JSON string</option>
      </select>
      <Button className="button-primary" onClick={() => run()} disabled={result.status === 'busy'}><ArrowLeftRight size={15} aria-hidden="true" />{mode === 'escape' ? 'Escape' : 'Unescape'}</Button>
      {result.status === 'busy' && <Button onClick={() => { revision.current++; client.current?.cancel(); setResult({ status: 'empty' }); setNotice('Operation cancelled. Your input is unchanged.') }}>Cancel</Button>}
    </>} status={<div className="workspace-status-content"><span role="status" aria-live="polite" className={`workspace-message status-${result.status}`}>{notice || message}</span></div>}>
      <WorkspacePanels split={split} onSplit={setSplit}>
        <WorkspacePanel title="Input" actions={<><Button onClick={() => updateSource(SAMPLE)}><FileJson size={15} aria-hidden="true" />Load Sample</Button><Button onClick={() => updateSource('')}><Trash2 size={15} aria-hidden="true" />Clear</Button></>}>
          <CodeEditor label={mode === 'escape' ? 'Plain text input' : 'JSON string input'} value={source} onChange={updateSource} diagnostic={result.status === 'invalid' ? result.diagnostic : null} />
          <p className="drop-hint">{mode === 'escape' ? 'The result will be a quoted JSON string literal.' : 'Input should be a quoted JSON string, for example "hello\\nworld".'}</p>
        </WorkspacePanel>
        <WorkspacePanel title="Output" actions={<Button onClick={copyOutput} disabled={result.status !== 'valid'}><Copy size={15} aria-hidden="true" />Copy Output</Button>}>
          <CodeEditor label="String output" value={output} readOnly />
        </WorkspacePanel>
      </WorkspacePanels>
    </Workspace>
    <aside className="privacy-note"><ShieldCheck size={20} aria-hidden="true" /><div><strong>Local browser processing</strong><p>String conversion is designed to run in your browser. Loading the site still requests application files from the host.</p></div></aside>
  </>)
}
