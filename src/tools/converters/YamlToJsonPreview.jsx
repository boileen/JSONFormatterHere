import { useState } from 'react'
import { Button } from '../../components/ui.jsx'
import { Workspace, WorkspacePanel, WorkspacePanels } from '../../templates/Workspace.jsx'
import CodeEditor from '../../components/CodeEditor.jsx'
import { Copy, Download, FileJson, ShieldCheck, Trash2 } from 'lucide-react'
import { yamlToJson } from '../../engines/converters/yaml.js'

const SAMPLE = 'name: JSONFormatterHere\nfeatures:\n  - format\n  - validate\n'

export default function YamlToJsonPreview() {
  const [source, setSource] = useState('')
  const [result, setResult] = useState({ status: 'empty' })
  const [notice, setNotice] = useState('')
  const [split, setSplit] = useState(50)

  function run() { try { setNotice(''); setResult(yamlToJson(source)) } catch (error) { setResult({ status: 'error', message: error.message || 'Could not convert YAML to JSON.' }) } }
  const output = result.status === 'valid' ? result.output : ''
  async function copyOutput() { try { if (!output || !navigator.clipboard?.writeText) throw new Error(); await navigator.clipboard.writeText(output); setNotice('JSON copied.') } catch { setNotice('Could not copy.') } }
  function downloadOutput() { const url = URL.createObjectURL(new Blob([output], { type: 'application/json' })); const a = document.createElement('a'); a.href = url; a.download = 'data.json'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 0); setNotice('Download started.') }
  let message = 'Enter YAML to convert to JSON.'
  if (result.status === 'valid') message = 'JSON generated locally.'
  if (result.status === 'error') message = result.message

  return (<>
    <Workspace title="YAML to JSON" description={<>Convert YAML to JSON locally. <span className="preview-note">Development preview — not released.</span></>} onKeyDown={(event) => { if (!event.defaultPrevented && (event.ctrlKey || event.metaKey) && event.key === 'Enter') { event.preventDefault(); run() } }} toolbar={<>
      <Button className="button-primary" onClick={run} disabled={!source.trim()}>Convert to JSON</Button>
      <Button onClick={() => { setSource(SAMPLE); setResult({ status: 'empty' }); setNotice('') }}><FileJson size={15} aria-hidden="true" />Load Sample</Button>
      <Button onClick={() => { setSource(''); setResult({ status: 'empty' }); setNotice('') }}><Trash2 size={15} aria-hidden="true" />Clear</Button>
    </>} status={<div className="workspace-status-content"><span role="status" aria-live="polite" className={`workspace-message status-${result.status}`}>{notice || message}</span></div>}>
      <WorkspacePanels split={split} onSplit={setSplit}>
        <WorkspacePanel title="YAML input"><CodeEditor label="YAML input" value={source} onChange={(v) => { setSource(v); setResult({ status: 'empty' }); setNotice('') }} /></WorkspacePanel>
        <WorkspacePanel title="JSON output" actions={<><Button onClick={copyOutput} disabled={!output}><Copy size={15} aria-hidden="true" />Copy Output</Button><Button onClick={downloadOutput} disabled={!output}><Download size={15} aria-hidden="true" />Download</Button></>}>
          <CodeEditor label="JSON output" value={output} readOnly />
        </WorkspacePanel>
      </WorkspacePanels>
      <p className="drop-hint">Only string mapping keys and JSON-compatible values are supported. Numbers that would change or lose precision are rejected.</p>
    </Workspace>
    <aside className="privacy-note"><ShieldCheck size={20} aria-hidden="true" /><div><strong>Local browser processing</strong><p>Conversion runs in your browser. Your data is not sent for processing.</p></div></aside>
  </>)
}
