import { useEffect, useRef, useState } from 'react'
import { Button } from '../../components/ui.jsx'
import { Workspace, WorkspacePanel, WorkspacePanels } from '../../templates/Workspace.jsx'
import { createJsonClient } from '../../workers/json-client.js'
import TreePreview from './TreePreview.jsx'
import CodeEditor from '../../components/CodeEditor.jsx'
import { AlertCircle, CheckCircle2, Code2, Copy, Download, FileJson, FolderOpen, ListTree, Maximize2, Minimize2, ShieldCheck, Sparkles, Trash2, Wrench } from 'lucide-react'

const SAMPLE = '{\n  "name": "JSONFormatterHere",\n  "features": ["format", "validate"]\n}'
const MAX_FILE_BYTES = 5 * 1024 * 1024 // Preview guardrail: keeps file-open responsive until measured support limits are finalized.

// Development-only preview; not a released formatter or a complete editor.
export default function FormatterPreview({ createClient = createJsonClient }) {
  const client = useRef(null)
  const revision = useRef(0)
  const fileInput = useRef(null)
  const validationTimer = useRef(null)
  const [source, setSource] = useState('')
  const [result, setResult] = useState({ status: 'empty' })
  const [notice, setNotice] = useState('')
  const [indent, setIndent] = useState('  ')
  const [sort, setSort] = useState('')
  const [mode, setMode] = useState('json')
  const [view, setView] = useState('code')
  const [tree, setTree] = useState(null)
  const [focused, setFocused] = useState(false)
  const [split, setSplit] = useState(50)

  useEffect(() => {
    const instance = createClient()
    client.current = instance
    return () => { revision.current++; instance.cancel(); client.current = null }
  }, [createClient])

  useEffect(() => {
    if (mode === 'escape' || !/^[ \t\r\n]*$/.test(source)) validationTimer.current = setTimeout(() => run('format'), 400)
    return () => clearTimeout(validationTimer.current)
  }, [source, indent, sort, mode])

  useEffect(() => {
    if (!focused) return
    function onKeyDown(event) { if (event.key === 'Escape' && !event.defaultPrevented) setFocused(false) }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [focused])

  function updateSource(value) {
    clearTimeout(validationTimer.current)
    revision.current++
    client.current?.cancel()
    setSource(value)
    setResult({ status: 'empty' })
    setTree(null)
    setView('code')
    setNotice('')
  }

  async function run(action) {
    clearTimeout(validationTimer.current)
    const current = ++revision.current
    setNotice('')
    setResult({ status: 'busy' })
    setTree(null)
    setView('code')
    const response = action === 'repair' ? await client.current.repair(source) : mode === 'escape' || mode === 'unescape' ? await client.current.stringMode(source, mode) : await client.current.submit(source, { indent: action === 'minify' ? '' : indent, sort: sort || null })
    if (current === revision.current && response.status !== 'cancelled') setResult(response)
  }

  const output = result.status === 'valid' && result.output !== undefined ? result.output : result.candidate ?? ''
  const canExport = (result.status === 'valid' || result.status === 'repaired') && (output !== '' || result.outputType === 'text')

  async function showTree() {
    const current = revision.current
    setView('tree')
    setTree({ status: 'busy' })
    const response = await client.current.tree(output)
    if (current === revision.current && response.status !== 'cancelled') setTree(response)
  }

  function cancelWork() {
    clearTimeout(validationTimer.current)
    revision.current++
    client.current?.cancel()
    if (result.status === 'busy') setResult({ status: 'empty' })
    setTree(null)
    setView('code')
    setNotice('Processing cancelled. Your input is unchanged.')
  }

  function invalidateOptions() {
    revision.current++
    client.current?.cancel()
    setResult({ status: 'empty' })
    setTree(null)
    setView('code')
    setNotice('')
  }

  async function importFile(event) {
    const files = Array.from(event.target.files ?? [])
    event.target.value = ''
    if (!files?.length) return
    await openFiles(files)
  }

  async function openFiles(files) {
    clearTimeout(validationTimer.current)
    const current = ++revision.current
    client.current?.cancel()
    setResult({ status: 'empty' })
    setTree(null)
    setView('code')
    if (files.length !== 1) {
      setNotice('Choose one .json file. Your existing input is unchanged.')
      return
    }
    const file = files[0]
    if (!file.name.toLowerCase().endsWith('.json')) {
      setNotice('Choose a .json file. Your existing input is unchanged.')
      return
    }
    if (file.size > MAX_FILE_BYTES) {
      setNotice('File is over the 5 MiB preview limit. Choose a smaller file or paste a section. Your existing input is unchanged.')
      return
    }
    setNotice('Opening local file...')
    try {
      const text = new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer())
      if (revision.current === current) { updateSource(text); setNotice('Local file opened.') }
    } catch {
      if (revision.current === current) setNotice('Could not read this file as UTF-8. Your existing input is unchanged.')
    }
  }

  async function copyOutput() {
    await copyText(output)
  }

  async function copyText(text) {
    const current = revision.current
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable')
      await navigator.clipboard.writeText(text)
      if (revision.current === current) setNotice('Output copied.')
    } catch {
      if (revision.current === current) setNotice('Could not copy. Select and copy manually where available.')
    }
  }

  function downloadOutput() {
    const textOutput = result.outputType === 'text'
    const url = URL.createObjectURL(new Blob([output], { type: textOutput ? 'text/plain;charset=utf-8' : 'application/json' }))
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = textOutput ? 'unescaped.txt' : 'formatted.json'
    anchor.click()
    setTimeout(() => URL.revokeObjectURL(url), 0)
    setNotice('Download started.')
  }
  let message = 'Enter JSON and choose an action.'
  if (result.status === 'busy') message = 'Processing...'
  if (result.status === 'valid') message = result.outputType === 'text' ? 'Text unescaped.' : 'Valid JSON.'
  if (result.status === 'invalid') message = `Invalid JSON: ${result.diagnostic.reason} at line ${result.diagnostic.line}, column ${result.diagnostic.column}.`
  if (result.status === 'repaired') message = `Repair candidate generated. ${result.changes.length} text change reported; the original input is unchanged.`
  if (['error', 'unsupported', 'unrepairable'].includes(result.status)) message = result.message
  if (result.duplicates?.length) message += ` Warning: ${result.duplicates.length} duplicate key occurrence(s).`

  return (
    <>
    <Workspace title="JSON Formatter & Validator" focused={focused} description={<>Format, validate, repair, minify and explore JSON in your browser. <span className="preview-note">Development preview - not released.</span></>} onKeyDown={(event) => { if (!event.defaultPrevented && (event.ctrlKey || event.metaKey) && event.key === 'Enter' && (mode === 'escape' || source.trim())) { event.preventDefault(); void run('format') } }} toolbar={<>
      <label htmlFor="json-preview-mode">Mode</label>
      <select id="json-preview-mode" className="button" value={mode} onChange={(event) => { invalidateOptions(); setMode(event.target.value) }}>
        <option value="json">JSON</option><option value="escape">Escape text</option><option value="unescape">Unescape JSON string</option>
      </select>
      {mode === 'json' ? <>
      <Button className="button-primary" onClick={() => run('format')} disabled={!source.trim() || result.status === 'busy'}><Sparkles size={15} aria-hidden="true" />Format JSON</Button>
      <Button onClick={() => run('minify')} disabled={!source.trim() || result.status === 'busy'}><Minimize2 size={15} aria-hidden="true" />Minify</Button>
      <Button onClick={() => run('format')} disabled={!source.trim() || result.status === 'busy'}><CheckCircle2 size={15} aria-hidden="true" />Validate</Button>
      <Button onClick={() => run('repair')} disabled={!source.trim() || result.status === 'busy'}><Wrench size={15} aria-hidden="true" />Repair JSON</Button>
      <label htmlFor="json-preview-indent">Indent</label>
      <select id="json-preview-indent" className="button" value={indent} onChange={(event) => { invalidateOptions(); setIndent(event.target.value) }}>
        <option value="  ">2 spaces</option><option value="    ">4 spaces</option><option value={'\t'}>Tab</option>
      </select>
      <label htmlFor="json-preview-sort">Sort keys</label>
      <select id="json-preview-sort" className="button" value={sort} onChange={(event) => { invalidateOptions(); setSort(event.target.value) }}>
        <option value="">Original order</option><option value="asc">A–Z</option><option value="desc">Z–A</option>
      </select>
      </> : <Button onClick={() => run(mode)} disabled={result.status === 'busy'}>{mode === 'escape' ? 'Escape' : 'Unescape'}</Button>}
      {(result.status === 'busy' || tree?.status === 'busy') && <Button onClick={cancelWork}>Cancel</Button>}
      <Button onClick={() => setFocused(!focused)} aria-pressed={focused}><Maximize2 size={15} aria-hidden="true" />{focused ? 'Exit focus' : 'Focus'}</Button>
    </>} status={<div className="workspace-status-content"><span role="status" aria-live="polite" className={`workspace-message status-${result.status}`}>{notice || message}</span>{result.statistics && <div className="workspace-statistics" aria-label="JSON statistics"><span>Input: {result.statistics.inputBytes} bytes, {result.statistics.inputLines} lines</span><span>Output: {result.statistics.outputBytes} bytes, {result.statistics.outputLines} lines</span><span>Nodes: {result.statistics.nodeCount}</span><span>Max depth: {result.statistics.maxDepth}</span></div>}</div>}>
      <WorkspacePanels split={split} onSplit={setSplit}>
        <WorkspacePanel title="Input JSON" actions={<><Button onClick={() => fileInput.current?.click()}><FolderOpen size={15} aria-hidden="true" />Open File</Button><input ref={fileInput} className="visually-hidden" type="file" accept=".json,application/json" aria-label="Choose JSON file" onChange={importFile} /><Button onClick={() => updateSource(SAMPLE)}><FileJson size={15} aria-hidden="true" />Load Sample</Button><Button onClick={() => updateSource('')}><Trash2 size={15} aria-hidden="true" />Clear</Button></>}><div aria-label="JSON file drop area" onDragOverCapture={(event) => { if (Array.from(event.dataTransfer.types).includes('Files')) { event.preventDefault(); event.dataTransfer.dropEffect = 'copy' } }} onDropCapture={(event) => { if (event.dataTransfer.files?.length) { event.preventDefault(); event.stopPropagation(); void openFiles(event.dataTransfer.files) } }}><CodeEditor label="JSON input" value={source} onChange={updateSource} diagnostic={result.status === 'invalid' ? result.diagnostic : null} /><p className="drop-hint">Drop one .json file here, or use Open File.</p></div></WorkspacePanel>
        <WorkspacePanel title="Output" actions={<><Button aria-pressed={view === 'code'} onClick={() => { client.current?.cancel(); setView('code'); setTree(null) }}><Code2 size={15} aria-hidden="true" />Code</Button><Button aria-pressed={view === 'tree'} onClick={showTree} disabled={!canExport || result.outputType === 'text'}><ListTree size={15} aria-hidden="true" />Tree</Button><Button onClick={copyOutput} disabled={!canExport}><Copy size={15} aria-hidden="true" />Copy Output</Button><Button onClick={downloadOutput} disabled={!canExport}><Download size={15} aria-hidden="true" />Download</Button></>}>
          {view === 'code' ? result.status === 'invalid' ? <div className="formatter-diagnostic" aria-labelledby="formatter-error-title">
            <div className="formatter-diagnostic-heading"><AlertCircle size={20} aria-hidden="true" /><h3 id="formatter-error-title">Invalid JSON syntax</h3><span>Line {result.diagnostic.line}, column {result.diagnostic.column}</span></div>
            <p>{result.diagnostic.reason}</p>
            <p>Correct the highlighted position in the input, or review a proposed repair.</p>
            <Button className="button-primary" onClick={() => run('repair')}><Wrench size={15} aria-hidden="true" />Repair JSON</Button>
          </div> : <CodeEditor label="JSON output" value={output} readOnly /> : tree?.status === 'ready' ? <TreePreview root={tree.root} onCopy={copyText} /> : <p role="status">{tree?.status === 'busy' ? 'Building tree…' : tree?.message ?? 'Tree unavailable.'}</p>}
        </WorkspacePanel>
      </WorkspacePanels>
      {result.status === 'repaired' && result.changes.length > 0 && <details className="repair-report"><summary>Review proposed text change</summary>{result.changes.map((change, index) => <div key={index}><p>Replacement at character {change.start + 1}:</p><p>Removed:</p><pre>{change.removed || '(nothing)'}</pre><p>Inserted:</p><pre>{change.inserted || '(nothing)'}</pre></div>)}</details>}
    </Workspace>
    <aside className="privacy-note"><ShieldCheck size={20} aria-hidden="true" /><div><strong>Local browser processing</strong><p>JSON processing is designed to run in your browser. Loading the site still requests application files from the host.</p></div></aside>
    <section className="formatter-guide" aria-labelledby="formatter-guide-title">
      <h2 id="formatter-guide-title">How to format and validate JSON</h2>
      <ol><li>Paste JSON or open a local file.</li><li>Review validation messages and choose formatting options.</li><li>Inspect the output, then copy or download it.</li></ol>
      <h2>Frequently asked questions</h2>
      <details><summary>Does my JSON get uploaded for processing?</summary><p>The formatter is designed to process input in your browser. Loading the website still requests its application files from the host.</p></details>
      <details><summary>What do duplicate-key warnings mean?</summary><p>The formatter preserves repeated object keys and warns because other applications may interpret them differently.</p></details>
      <details><summary>What does repair do?</summary><p>Repair proposes a valid candidate and shows a text-change report. Review the result; your original input is not replaced.</p></details>
      <p>Tip: use Ctrl+Enter or Cmd+Enter in the workspace to process the current input.</p>
    </section>
    </>
  )
}
