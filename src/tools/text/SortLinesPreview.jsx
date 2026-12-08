import { useState } from 'react'
import { Button } from '../../components/ui.jsx'
import { Workspace, WorkspacePanel, WorkspacePanels } from '../../templates/Workspace.jsx'
import CodeEditor from '../../components/CodeEditor.jsx'
import { ArrowDownAZ, Copy, ShieldCheck, Trash2 } from 'lucide-react'

export default function SortLinesPreview() {
  const [source, setSource] = useState('')
  const [output, setOutput] = useState('')
  const [order, setOrder] = useState('asc')
  const [caseSensitive, setCaseSensitive] = useState(false)
  const [notice, setNotice] = useState('')
  const [split, setSplit] = useState(50)

  function run() {
    const lines = source.split(/\r\n|\r|\n/)
    const sorted = [...lines].sort((a, b) => {
      const aa = caseSensitive ? a : a.toLocaleLowerCase()
      const bb = caseSensitive ? b : b.toLocaleLowerCase()
      if (aa < bb) return order === 'asc' ? -1 : 1
      if (aa > bb) return order === 'asc' ? 1 : -1
      return 0
    })
    setOutput(sorted.join('\n'))
    setNotice('')
  }
  async function copyOutput() { try { if (!output) throw new Error(); await navigator.clipboard.writeText(output); setNotice('Copied.') } catch { setNotice('Could not copy.') } }

  return (<>
    <Workspace title="Sort Lines" description={<>Sort text lines locally. <span className="preview-note">Development preview — not released.</span></>} toolbar={<>
      <label htmlFor="sort-order">Order</label><select id="sort-order" className="button" value={order} onChange={(e) => { setOrder(e.target.value); setOutput(''); setNotice('') }}><option value="asc">A–Z</option><option value="desc">Z–A</option></select>
      <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><input type="checkbox" checked={caseSensitive} onChange={(e) => { setCaseSensitive(e.target.checked); setOutput(''); setNotice('') }} />Case sensitive</label>
      <Button className="button-primary" onClick={run}><ArrowDownAZ size={15} aria-hidden="true" />Sort Lines</Button>
      <Button onClick={() => { setSource(''); setOutput(''); setNotice('') }}><Trash2 size={15} aria-hidden="true" />Clear</Button>
    </>} status={<div className="workspace-status-content"><span role="status" aria-live="polite" className="workspace-message status-empty">{notice || 'Sort lines alphabetically.'}</span></div>}>
      <WorkspacePanels split={split} onSplit={setSplit}>
        <WorkspacePanel title="Input text"><CodeEditor label="Input text" value={source} onChange={(v) => { setSource(v); setOutput(''); setNotice('') }} /></WorkspacePanel>
        <WorkspacePanel title="Sorted output" actions={<Button onClick={() => void copyOutput()} disabled={!output}><Copy size={15} aria-hidden="true" />Copy Output</Button>}><CodeEditor label="Sorted text output" value={output} readOnly /></WorkspacePanel>
      </WorkspacePanels>
    </Workspace>
    <aside className="privacy-note"><ShieldCheck size={20} aria-hidden="true" /><div><strong>Local browser processing</strong><p>Sorting runs in your browser.</p></div></aside>
  </>)
}
