import { useState } from 'react'
import { Button } from '../../components/ui.jsx'
import { Workspace, WorkspacePanel, WorkspacePanels } from '../../templates/Workspace.jsx'
import CodeEditor from '../../components/CodeEditor.jsx'
import { Copy, Download, FileJson, ShieldCheck, Trash2 } from 'lucide-react'
import { jsonToXml } from '../../engines/converters/xml.js'

const SAMPLE = '{\n  "person": {\n    "name": "Alice",\n    "age": 30\n  }\n}'

export default function JsonToXmlPreview() {
  const [source, setSource] = useState('')
  const [result, setResult] = useState({ status: 'empty' })
  const [notice, setNotice] = useState('')
  const [split, setSplit] = useState(50)

  function run() { try { setNotice(''); setResult(jsonToXml(source, { rootName: 'root' })) } catch (error) { setResult({ status: 'error', message: error.message || 'Could not convert JSON to XML.' }) } }
  const output = result.status === 'valid' ? result.output : ''
  async function copyOutput() { try { if (!output || !navigator.clipboard?.writeText) throw new Error(); await navigator.clipboard.writeText(output); setNotice('XML copied.') } catch { setNotice('Could not copy.') } }
  function downloadOutput() { const url = URL.createObjectURL(new Blob([output], { type: 'application/xml;charset=utf-8' })); const a = document.createElement('a'); a.href = url; a.download = 'data.xml'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 0); setNotice('Download started.') }
  let message = 'Enter JSON to convert to XML.'
  if (result.status === 'valid') message = 'XML generated locally.'
  if (result.status === 'error') message = result.message

  return (<>
    <Workspace title="JSON to XML" description={<>Convert JSON to XML locally. <span className="preview-note">Development preview — not released.</span></>} onKeyDown={(event) => { if (!event.defaultPrevented && (event.ctrlKey || event.metaKey) && event.key === 'Enter') { event.preventDefault(); run() } }} toolbar={<>
      <Button className="button-primary" onClick={run} disabled={!source.trim()}>Convert to XML</Button>
      <Button onClick={() => { setSource(SAMPLE); setResult({ status: 'empty' }); setNotice('') }}><FileJson size={15} aria-hidden="true" />Load Sample</Button>
      <Button onClick={() => { setSource(''); setResult({ status: 'empty' }); setNotice('') }}><Trash2 size={15} aria-hidden="true" />Clear</Button>
    </>} status={<div className="workspace-status-content"><span role="status" aria-live="polite" className={`workspace-message status-${result.status}`}>{notice || message}</span></div>}>
      <WorkspacePanels split={split} onSplit={setSplit}>
        <WorkspacePanel title="JSON input"><CodeEditor label="JSON input" value={source} onChange={(v) => { setSource(v); setResult({ status: 'empty' }); setNotice('') }} /></WorkspacePanel>
        <WorkspacePanel title="XML output" actions={<><Button onClick={copyOutput} disabled={!output}><Copy size={15} aria-hidden="true" />Copy Output</Button><Button onClick={downloadOutput} disabled={!output}><Download size={15} aria-hidden="true" />Download</Button></>}>
          <CodeEditor label="XML output" value={output} readOnly />
        </WorkspacePanel>
      </WorkspacePanels>
      <p className="drop-hint">Object keys become element names; arrays contain <code>&lt;item&gt;</code> elements. Invalid element names and duplicate keys are rejected. XML does not preserve JSON scalar types.</p>
    </Workspace>
    <aside className="privacy-note"><ShieldCheck size={20} aria-hidden="true" /><div><strong>Local browser processing</strong><p>Conversion runs in your browser. Your data is not sent for processing.</p></div></aside>
  </>)
}
