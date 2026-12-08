import { useEffect, useRef, useState } from 'react'
import { Button } from '../../components/ui.jsx'
import { Workspace, WorkspacePanel, WorkspacePanels } from '../../templates/Workspace.jsx'
import CodeEditor from '../../components/CodeEditor.jsx'
import { Copy, Hash, ShieldCheck, Trash2 } from 'lucide-react'

const ALGOS = [
  ['SHA-256', 'SHA-256'],
  ['SHA-384', 'SHA-384'],
  ['SHA-512', 'SHA-512'],
  ['SHA-1', 'SHA-1'],
]

async function digest(algorithm, bytes) {
  const hash = await crypto.subtle.digest(algorithm, bytes)
  return Array.from(new Uint8Array(hash)).map((b) => b.toString(16).padStart(2, '0')).join('')
}

export default function HashGeneratorPreview() {
  const [source, setSource] = useState('')
  const [algo, setAlgo] = useState('SHA-256')
  const [output, setOutput] = useState('')
  const [notice, setNotice] = useState('')
  const [status, setStatus] = useState('empty')
  const [split, setSplit] = useState(50)
  const revision = useRef(0)
  useEffect(() => () => { revision.current++ }, [])
  function invalidate() { revision.current++; setOutput(''); setStatus('empty'); setNotice('') }

  async function run() {
    const current = ++revision.current
    try {
      setStatus('busy'); setNotice(''); setOutput('')
      const bytes = new TextEncoder().encode(source)
      const hex = await digest(algo, bytes)
      if (current !== revision.current) return
      setOutput(hex)
      setStatus('valid')
    } catch (error) { if (current === revision.current) { setStatus('error'); setNotice(error?.message || 'Could not generate hash.') } }
  }
  async function hashFile(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    const current = ++revision.current
    try {
      setStatus('busy'); setOutput(''); setNotice(`Hashing ${file.name} locally...`)
      const bytes = await file.arrayBuffer()
      if (current !== revision.current) return
      const hex = await digest(algo, bytes)
      if (current !== revision.current) return
      setOutput(hex)
      setStatus('valid')
      setNotice(`Hashed local file: ${file.name}`)
    } catch (error) { if (current === revision.current) { setStatus('error'); setNotice(error?.message || 'Could not hash file.') } }
  }
  async function copyOutput() { try { if (!output) throw new Error(); await navigator.clipboard.writeText(output); setNotice('Hash copied.') } catch { setNotice('Could not copy.') } }

  return (<>
    <Workspace title="Hash Generator" description={<>Generate cryptographic hashes locally. <span className="preview-note">Development preview — not released.</span></>} toolbar={<>
      <label htmlFor="hash-algo">Algorithm</label>
      <select id="hash-algo" className="button" value={algo} onChange={(e) => { setAlgo(e.target.value); invalidate() }}>{ALGOS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>
      <Button className="button-primary" onClick={() => void run()} disabled={status === 'busy'}><Hash size={15} aria-hidden="true" />Generate Hash</Button>
      <label className="button" style={{ cursor: 'pointer' }}>Hash File<input className="visually-hidden" type="file" aria-label="Choose file to hash" onChange={(e) => void hashFile(e)} /></label>
      <Button onClick={() => { setSource(''); invalidate() }}><Trash2 size={15} aria-hidden="true" />Clear</Button>
    </>} status={<div className="workspace-status-content"><span role="status" aria-live="polite" className={`workspace-message status-${status}`}>{notice || (status === 'valid' ? `${algo} hash generated locally.` : 'Enter text or choose a local file.')}</span></div>}>
      <WorkspacePanels split={split} onSplit={setSplit}>
        <WorkspacePanel title="Input text"><CodeEditor label="Text input" value={source} onChange={(v) => { setSource(v); invalidate() }} /></WorkspacePanel>
        <WorkspacePanel title="Hash output" actions={<Button onClick={() => void copyOutput()} disabled={!output}><Copy size={15} aria-hidden="true" />Copy Hash</Button>}><CodeEditor label="Hash output" value={output} readOnly /></WorkspacePanel>
      </WorkspacePanels>
      <p className="drop-hint">Uses the browser Web Crypto API. SHA-1 is included for compatibility but is not recommended for security-sensitive use.</p>
    </Workspace>
    <aside className="privacy-note"><ShieldCheck size={20} aria-hidden="true" /><div><strong>Local browser processing</strong><p>Hashes are generated in your browser. Input is not sent for processing.</p></div></aside>
  </>)
}
