import { useEffect, useRef, useState } from 'react'
import { Button } from '../../components/ui.jsx'
import { Workspace, WorkspacePanel, WorkspacePanels } from '../../templates/Workspace.jsx'
import { createJsonClient } from '../../workers/json-client.js'
import CodeEditor from '../../components/CodeEditor.jsx'
import TreePreview from './TreePreview.jsx'
import { FileJson, FolderOpen, ListTree, ShieldCheck, Trash2 } from 'lucide-react'

const SAMPLE = '{\n  "name": "JSONFormatterHere",\n  "tools": ["format", "validate", "view"],\n  "nested": {"active": true, "count": 3}\n}'
const MAX_FILE_BYTES = 5 * 1024 * 1024

// Development-only preview; not a released tool.
export default function ViewerPreview({ createClient = createJsonClient }) {
  const client = useRef(null)
  const revision = useRef(0)
  const fileInput = useRef(null)
  const [source, setSource] = useState('')
  const [tree, setTree] = useState(null)
  const [parse, setParse] = useState({ status: 'empty' })
  const [notice, setNotice] = useState('')
  const [split, setSplit] = useState(45)

  useEffect(() => { const i = createClient(); client.current = i; return () => { revision.current++; i.cancel(); client.current = null } }, [createClient])
  function updateSource(value) { revision.current++; client.current?.cancel(); setSource(value); setTree(null); setParse({ status: 'empty' }); setNotice('') }

  async function run() {
    const current = ++revision.current; setNotice(''); setParse({ status: 'busy' }); setTree({ status: 'busy' })
    const parsed = await client.current.submit(source, { indent: '  ', sort: null })
    if (current !== revision.current || parsed.status === 'cancelled') return
    setParse(parsed)
    if (parsed.status !== 'valid') { setTree(null); return }
    const built = await client.current.tree(source)
    if (current === revision.current && built.status !== 'cancelled') setTree(built)
  }

  async function openFiles(files) {
    const current = ++revision.current; client.current?.cancel(); setTree(null); setParse({ status: 'empty' })
    if (files.length !== 1) { setNotice('Choose one .json file. Your existing input is unchanged.'); return }
    const file = files[0]
    if (!file.name.toLowerCase().endsWith('.json')) { setNotice('Choose a .json file. Your existing input is unchanged.'); return }
    if (file.size > MAX_FILE_BYTES) { setNotice('File exceeds the 5 MiB preview limit. Your existing input is unchanged.'); return }
    setNotice('Opening local file...')
    try { const text = new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer()); if (revision.current === current) { updateSource(text); setNotice('Local file opened.') } }
    catch { if (revision.current === current) setNotice('Could not read this file as UTF-8. Your existing input is unchanged.') }
  }
  async function importFile(event) { const files = Array.from(event.target.files ?? []); event.target.value = ''; if (files.length) await openFiles(files) }
  async function copyText(text) { try { if (!navigator.clipboard?.writeText) throw new Error(); await navigator.clipboard.writeText(text); setNotice('Copied.') } catch { setNotice('Could not copy. Select and copy manually where available.') } }

  let message = 'Enter JSON and build a tree view.'
  if (parse.status === 'busy' || tree?.status === 'busy') message = 'Building tree...'
  if (parse.status === 'valid' && tree?.status === 'ready') message = 'JSON parsed. Explore the tree on the right.'
  if (parse.status === 'invalid') message = `Invalid JSON: ${parse.diagnostic.reason} at line ${parse.diagnostic.line}, column ${parse.diagnostic.column}.`
  if (tree?.status === 'unsupported') message = tree.message
  if (tree?.status === 'error') message = tree.message
  if (parse.status === 'error') message = parse.message
  if (parse.duplicates?.length) message += ` Warning: ${parse.duplicates.length} duplicate key occurrence(s).`

  return (<>
    <Workspace title="JSON Tree Viewer" description={<>Explore JSON structure as an interactive tree. <span className="preview-note">Development preview — not released.</span></>} onKeyDown={(event) => { if (!event.defaultPrevented && (event.ctrlKey || event.metaKey) && event.key === 'Enter' && source.trim()) { event.preventDefault(); void run() } }} toolbar={<>
      <Button className="button-primary" onClick={() => run()} disabled={!source.trim() || parse.status === 'busy' || tree?.status === 'busy'}><ListTree size={15} aria-hidden="true" />Build Tree</Button>
      {(parse.status === 'busy' || tree?.status === 'busy') && <Button onClick={() => { revision.current++; client.current?.cancel(); setParse({ status: 'empty' }); setTree(null); setNotice('Tree build cancelled. Your input is unchanged.') }}>Cancel</Button>}
    </>} status={<div className="workspace-status-content"><span role="status" aria-live="polite" className={`workspace-message status-${parse.status}`}>{notice || message}</span>{parse.statistics && <div className="workspace-statistics" aria-label="JSON statistics"><span>Nodes: {parse.statistics.nodeCount}</span><span>Max depth: {parse.statistics.maxDepth}</span></div>}</div>}>
      <WorkspacePanels split={split} onSplit={setSplit}>
        <WorkspacePanel title="Input JSON" actions={<><Button onClick={() => fileInput.current?.click()}><FolderOpen size={15} aria-hidden="true" />Open File</Button><input ref={fileInput} className="visually-hidden" type="file" accept=".json,application/json" aria-label="Choose JSON file" onChange={importFile} /><Button onClick={() => updateSource(SAMPLE)}><FileJson size={15} aria-hidden="true" />Load Sample</Button><Button onClick={() => updateSource('')}><Trash2 size={15} aria-hidden="true" />Clear</Button></>}><div aria-label="JSON file drop area" onDragOverCapture={(event) => { if (Array.from(event.dataTransfer.types).includes('Files')) { event.preventDefault(); event.dataTransfer.dropEffect = 'copy' } }} onDropCapture={(event) => { if (event.dataTransfer.files?.length) { event.preventDefault(); event.stopPropagation(); void openFiles(event.dataTransfer.files) } }}><CodeEditor label="JSON input" value={source} onChange={updateSource} diagnostic={parse.status === 'invalid' ? parse.diagnostic : null} /><p className="drop-hint">Drop one .json file here, or use Open File.</p></div></WorkspacePanel>
        <WorkspacePanel title="Tree view">
          {tree?.status === 'ready' ? <TreePreview root={tree.root} onCopy={copyText} /> : <p role="status" className="drop-hint" style={{ padding: '1rem' }}>{tree?.status === 'busy' ? 'Building tree...' : tree?.message ?? 'Build a tree to explore JSON values and paths.'}</p>}
        </WorkspacePanel>
      </WorkspacePanels>
    </Workspace>
    <aside className="privacy-note"><ShieldCheck size={20} aria-hidden="true" /><div><strong>Local browser processing</strong><p>Tree view is built locally in your browser. Large inputs may be limited for preview safety.</p></div></aside>
  </>)
}
