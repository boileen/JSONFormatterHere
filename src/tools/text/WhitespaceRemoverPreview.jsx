import { useState } from 'react'
import { Button } from '../../components/ui.jsx'
import { Workspace, WorkspacePanel, WorkspacePanels } from '../../templates/Workspace.jsx'
import CodeEditor from '../../components/CodeEditor.jsx'
import { Copy, ShieldCheck, Trash2 } from 'lucide-react'

export default function WhitespaceRemoverPreview() {
  const [source, setSource] = useState('')
  const [output, setOutput] = useState('')
  const [mode, setMode] = useState('trim-lines')
  const [notice, setNotice] = useState('')
  const [split, setSplit] = useState(50)

  function run() {
    let next = source
    if (mode === 'trim-lines') next = source.split(/\r\n|\r|\n/).map((l) => l.trim()).join('\n')
    if (mode === 'collapse-spaces') next = source.replace(/[ \t]+/g, ' ').replace(/[ \t]*\n[ \t]*/g, '\n').trim()
    if (mode === 'remove-empty-lines') next = source.split(/\r\n|\r|\n/).filter((l) => l.trim() !== '').join('\n')
    if (mode === 'normalize-line-endings') next = source.replace(/\r\n|\r/g, '\n')
    setOutput(next); setNotice('Whitespace updated locally.')
  }
  async function copyOutput() { try { if (!output) throw new Error(); await navigator.clipboard.writeText(output); setNotice('Copied.') } catch { setNotice('Could not copy.') } }

  return (<>
    <Workspace title="Whitespace Remover" description={<>Clean up spaces, line breaks, and empty lines locally. <span className="preview-note">Development preview — not released.</span></>} toolbar={<>
      <label htmlFor="ws-mode">Mode</label>
      <select id="ws-mode" className="button" value={mode} onChange={(e) => { setMode(e.target.value); setOutput(''); setNotice('') }}>
        <option value="trim-lines">Trim each line</option>
        <option value="collapse-spaces">Collapse spaces</option>
        <option value="remove-empty-lines">Remove empty lines</option>
        <option value="normalize-line-endings">Normalize line endings (LF)</option>
      </select>
      <Button className="button-primary" onClick={run}>Apply</Button>
      <Button onClick={() => { setSource(''); setOutput(''); setNotice('') }}><Trash2 size={15} aria-hidden="true" />Clear</Button>
    </>} status={<div className="workspace-status-content"><span role="status" aria-live="polite" className="workspace-message status-empty">{notice || 'Choose a whitespace action.'}</span></div>}>
      <WorkspacePanels split={split} onSplit={setSplit}>
        <WorkspacePanel title="Input text"><CodeEditor label="Input text" value={source} onChange={(v) => { setSource(v); setOutput(''); setNotice('') }} /></WorkspacePanel>
        <WorkspacePanel title="Output" actions={<Button onClick={() => void copyOutput()} disabled={!output}><Copy size={15} aria-hidden="true" />Copy Output</Button>}><CodeEditor label="Whitespace-cleaned output" value={output} readOnly /></WorkspacePanel>
      </WorkspacePanels>
    </Workspace>
    <aside className="privacy-note"><ShieldCheck size={20} aria-hidden="true" /><div><strong>Local browser processing</strong><p>Processing runs in your browser.</p></div></aside>
  </>)
}
