import { useState } from 'react'
import beautify from 'js-beautify'
import { Button } from '../../components/ui.jsx'
import { Workspace, WorkspacePanel, WorkspacePanels } from '../../templates/Workspace.jsx'
import CodeEditor from '../../components/CodeEditor.jsx'
import { Copy, ShieldCheck, Sparkles, Trash2 } from 'lucide-react'

const SAMPLE = "function hello(name){if(!name){return 'hi'}return 'hi '+name;}"

export default function JsPrettyPrintPreview() {
  const [source, setSource] = useState('')
  const [output, setOutput] = useState('')
  const [notice, setNotice] = useState('')
  const [split, setSplit] = useState(50)

  function run() {
    try {
      setNotice('')
      setOutput(beautify.js(source, { indent_size: 2, space_in_empty_paren: false, preserve_newlines: true }))
    } catch (error) { setNotice(error?.message || 'Could not format JavaScript.'); setOutput('') }
  }
  async function copyOutput() { try { if (!output) throw new Error(); await navigator.clipboard.writeText(output); setNotice('Formatted code copied.') } catch { setNotice('Could not copy.') } }

  return (<>
    <Workspace title="JavaScript Pretty Print" description={<>Format JavaScript code locally without executing it. <span className="preview-note">Development preview — not released.</span></>} toolbar={<>
      <Button className="button-primary" onClick={run} disabled={!source.trim()}><Sparkles size={15} aria-hidden="true" />Format JavaScript</Button>
      <Button onClick={() => { setSource(SAMPLE); setOutput(''); setNotice('') }}>Load Sample</Button>
      <Button onClick={() => { setSource(''); setOutput(''); setNotice('') }}><Trash2 size={15} aria-hidden="true" />Clear</Button>
    </>} status={<div className="workspace-status-content"><span role="status" aria-live="polite" className="workspace-message status-empty">{notice || 'Formatting only. Code is not executed.'}</span></div>}>
      <WorkspacePanels split={split} onSplit={setSplit}>
        <WorkspacePanel title="JavaScript input"><CodeEditor label="JavaScript input" value={source} onChange={(v) => { setSource(v); setOutput(''); setNotice('') }} /></WorkspacePanel>
        <WorkspacePanel title="Formatted output" actions={<Button onClick={() => void copyOutput()} disabled={!output}><Copy size={15} aria-hidden="true" />Copy Output</Button>}><CodeEditor label="Formatted JavaScript output" value={output} readOnly /></WorkspacePanel>
      </WorkspacePanels>
    </Workspace>
    <aside className="privacy-note"><ShieldCheck size={20} aria-hidden="true" /><div><strong>Local browser processing</strong><p>Formatting runs in your browser. The code is not executed.</p></div></aside>
  </>)
}
