import { useEffect, useRef, useState } from 'react'
import writeXlsxFile from 'write-excel-file/browser'
import { Button } from '../../components/ui.jsx'
import { Workspace, WorkspacePanel, WorkspacePanels } from '../../templates/Workspace.jsx'
import CodeEditor from '../../components/CodeEditor.jsx'
import { Download, FileJson, ShieldCheck, Trash2 } from 'lucide-react'
import { jsonToSheetData } from '../../engines/converters/excel.js'

const SAMPLE = '[\n  {"name":"Alice","age":30,"active":true},\n  {"name":"Bob","age":25,"active":false}\n]'

export default function JsonToExcelPreview() {
  const [source, setSource] = useState('')
  const [notice, setNotice] = useState('')
  const [status, setStatus] = useState('empty')
  const [split, setSplit] = useState(50)
  const revision = useRef(0)
  useEffect(() => () => { revision.current++ }, [])

  function updateSource(value) { revision.current++; setSource(value); setStatus('empty'); setNotice('') }

  async function run() {
    const current = ++revision.current
    try {
      setNotice('')
      setStatus('busy')
      if (source.trim() === '') { setStatus('empty'); return }
      const sheetData = jsonToSheetData(source)
      const blob = await writeXlsxFile(sheetData).toBlob()
      if (revision.current !== current) return
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = 'data.xlsx'
      anchor.click()
      setTimeout(() => URL.revokeObjectURL(url), 0)
      setStatus('valid')
      setNotice('Excel file download started.')
    } catch (error) {
      if (revision.current !== current) return
      setStatus('error')
      setNotice(error?.message || 'Could not convert JSON to Excel.')
    }
  }

  return (<>
    <Workspace title="JSON to Excel" description={<>Convert JSON arrays to an Excel workbook locally. <span className="preview-note">Development preview — not released.</span></>} onKeyDown={(event) => { if (!event.defaultPrevented && (event.ctrlKey || event.metaKey) && event.key === 'Enter') { event.preventDefault(); void run() } }} toolbar={<>
      <Button className="button-primary" onClick={() => void run()} disabled={!source.trim() || status === 'busy'}><Download size={15} aria-hidden="true" />Convert & Download XLSX</Button>
      <Button onClick={() => updateSource(SAMPLE)}><FileJson size={15} aria-hidden="true" />Load Sample</Button>
      <Button onClick={() => updateSource('')}><Trash2 size={15} aria-hidden="true" />Clear</Button>
    </>} status={<div className="workspace-status-content"><span role="status" aria-live="polite" className={`workspace-message status-${status}`}>{notice || 'Enter a JSON array of objects or arrays, then download an XLSX file.'}</span></div>}>
      <WorkspacePanels split={split} onSplit={setSplit}>
        <WorkspacePanel title="JSON input"><CodeEditor label="JSON input" value={source} onChange={updateSource} /></WorkspacePanel>
        <WorkspacePanel title="Export details">
          <div style={{ padding: '1rem' }} className="drop-hint">
            <p><strong>Output:</strong> <code>data.xlsx</code></p>
            <p>Supported input: top-level array of objects, or array of arrays.</p>
            <p>Objects are converted to one sheet with headers. Nested values are serialized as JSON text. Numbers are exported as text to preserve their exact spelling and precision; convert them in Excel if needed.</p>
            <p>Values that look like formulas should be reviewed before opening in spreadsheet software.</p>
          </div>
        </WorkspacePanel>
      </WorkspacePanels>
    </Workspace>
    <aside className="privacy-note"><ShieldCheck size={20} aria-hidden="true" /><div><strong>Local browser processing</strong><p>The workbook is generated in your browser. Your data is not sent for processing.</p></div></aside>
  </>)
}
