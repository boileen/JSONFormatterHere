import { useState } from 'react'
import { Button } from '../../components/ui.jsx'
import { Workspace, WorkspacePanel } from '../../templates/Workspace.jsx'
import CodeEditor from '../../components/CodeEditor.jsx'
import { Copy, ShieldCheck } from 'lucide-react'

const WORDS = 'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt in culpa qui officia deserunt mollit anim id est laborum'.split(' ')

function makeParagraph(sentences) {
  const out = []
  for (let s = 0; s < sentences; s++) {
    const len = 8 + Math.floor(Math.random() * 10)
    const words = Array.from({ length: len }, () => WORDS[Math.floor(Math.random() * WORDS.length)])
    words[0] = words[0][0].toUpperCase() + words[0].slice(1)
    out.push(words.join(' ') + '.')
  }
  return out.join(' ')
}

export default function LoremIpsumPreview() {
  const [count, setCount] = useState(3)
  const [output, setOutput] = useState('')
  const [notice, setNotice] = useState('')

  function generate() { const n = Number(count); if (!Number.isInteger(n) || n < 1 || n > 20) { setOutput(''); setNotice('Enter a whole number from 1 to 20.'); return } setOutput(Array.from({ length: n }, () => makeParagraph(4)).join('\n\n')); setNotice('') }
  async function copyOutput() { try { if (!output) throw new Error(); await navigator.clipboard.writeText(output); setNotice('Text copied.') } catch { setNotice('Could not copy.') } }

  return (<>
    <Workspace title="Lorem Ipsum Generator" description={<>Generate placeholder text locally. <span className="preview-note">Development preview — not released.</span></>} toolbar={<>
      <label htmlFor="lorem-count">Paragraphs</label>
      <input id="lorem-count" className="button" type="number" min="1" max="20" value={count} onChange={(e) => { setCount(e.target.value); setOutput(''); setNotice('') }} style={{ width: 90 }} />
      <Button className="button-primary" onClick={generate}>Generate</Button>
      <Button onClick={() => void copyOutput()} disabled={!output}><Copy size={15} aria-hidden="true" />Copy</Button>
    </>} status={<div className="workspace-status-content"><span role="status" aria-live="polite" className="workspace-message status-empty">{notice || 'Generate placeholder paragraphs.'}</span></div>}>
      <div style={{ padding: '1rem' }}><WorkspacePanel title="Generated text"><CodeEditor label="Generated lorem ipsum" value={output} readOnly /></WorkspacePanel></div>
    </Workspace>
    <aside className="privacy-note"><ShieldCheck size={20} aria-hidden="true" /><div><strong>Local browser processing</strong><p>Text is generated in your browser.</p></div></aside>
  </>)
}
