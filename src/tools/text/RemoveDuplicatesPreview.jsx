import { useState } from 'react'
import { Button } from '../../components/ui.jsx'
import { Workspace, WorkspacePanel, WorkspacePanels } from '../../templates/Workspace.jsx'
import CodeEditor from '../../components/CodeEditor.jsx'
import { Copy, ShieldCheck, Trash2 } from 'lucide-react'

export default function RemoveDuplicatesPreview() {
  const [source, setSource] = useState('')
  const [output, setOutput] = useState('')
  const [caseSensitive, setCaseSensitive] = useState(false)
  const [notice, setNotice] = useState('')
  const [split, setSplit] = useState(50)

  function run() {
    const lines = source.split(/\r\n|\r|\n/)
    const seen = new Set()
    const kept = []
    for (const line of lines) {
      const key = caseSensitive ? line : line.toLocaleLowerCase()
      if (seen.has(key)) continue
      seen.add(key)
      kept.push(line)
    }
    setOutput(kept.join('\n'))
    setNotice(`Removed ${lines.length - kept.length} duplicate line(s).`)
  }
  async function copyOutput() { try { if (!output) throw new Error(); await navigator.clipboard.writeText(output); setNotice('Copied.') } catch { setNotice('Could not copy.') } }

  return (<>
    <Workspace title="Remove Duplicate Lines" description={<>Remove duplicate lines while keeping the first occurrence. <span className="preview-note">Development preview — not released.</span></>} toolbar={<>
      <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><input type="checkbox" checked={caseSensitive} onChange={(e) => { setCaseSensitive(e.target.checked); setOutput(''); setNotice('') }} />Case sensitive</label>
      <Button className="button-primary" onClick={run}>Remove Duplicates</Button>
      <Button onClick={() => { setSource(''); setOutput(''); setNotice('') }}><Trash2 size={15} aria-hidden="true" />Clear</Button>
    </>} status={<div className="workspace-status-content"><span role="status" aria-live="polite" className="workspace-message status-empty">{notice || 'Keep the first occurrence of each line.'}</span></div>}>
      <WorkspacePanels split={split} onSplit={setSplit}>
        <WorkspacePanel title="Input text"><CodeEditor label="Input text" value={source} onChange={(v) => { setSource(v); setOutput(''); setNotice('') }} /></WorkspacePanel>
        <WorkspacePanel title="Output" actions={<Button onClick={() => void copyOutput()} disabled={!output}><Copy size={15} aria-hidden="true" />Copy Output</Button>}><CodeEditor label="Deduplicated text output" value={output} readOnly /></WorkspacePanel>
      </WorkspacePanels>
    </Workspace>
    <aside className="privacy-note"><ShieldCheck size={20} aria-hidden="true" /><div><strong>Local browser processing</strong><p>Processing runs in your browser.</p></div></aside>
  </>)
}
