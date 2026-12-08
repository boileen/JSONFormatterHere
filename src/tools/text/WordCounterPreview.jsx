import { useState } from 'react'
import { Button } from '../../components/ui.jsx'
import { Workspace, WorkspacePanel } from '../../templates/Workspace.jsx'
import CodeEditor from '../../components/CodeEditor.jsx'
import { ShieldCheck, Trash2 } from 'lucide-react'

function stats(text) {
  const chars = Array.from(text).length
  const charsNoSpaces = Array.from(text.replace(/\s/g, '')).length
  const words = text.trim() ? text.trim().split(/\s+/).length : 0
  const lines = text === '' ? 0 : text.split(/\r\n|\r|\n/).length
  const sentences = text.trim() ? text.trim().split(/[.!?]+(?:\s+|$)/).filter((part) => part.trim()).length : 0
  const paragraphs = text.trim() ? text.split(/(?:\r\n|\r|\n)[ \t]*(?:\r\n|\r|\n)/).filter((p) => p.trim()).length : 0
  return { chars, charsNoSpaces, words, lines, sentences, paragraphs }
}

export default function WordCounterPreview() {
  const [source, setSource] = useState('')
  const s = stats(source)
  return (<>
    <Workspace title="Word Counter" description={<>Count words, characters, and lines locally. <span className="preview-note">Development preview — not released.</span></>} toolbar={<Button onClick={() => setSource('')}><Trash2 size={15} aria-hidden="true" />Clear</Button>} status={<div className="workspace-status-content"><span role="status" aria-live="polite" className="workspace-message status-empty">Counts update as you type.</span></div>}>
      <div style={{ padding: '1rem', display: 'grid', gap: '1rem' }}>
        <WorkspacePanel title="Text input"><CodeEditor label="Text input" value={source} onChange={setSource} /></WorkspacePanel>
        <div className="card" style={{ padding: '1rem' }} aria-label="Text statistics">
          <h2 style={{ marginTop: 0 }}>Statistics</h2>
          <div className="workspace-statistics" style={{ display: 'grid', gap: '0.5rem' }}>
            <span>Words: {s.words}</span><span>Characters: {s.chars}</span><span>Characters (no spaces): {s.charsNoSpaces}</span><span>Lines: {s.lines}</span><span>Sentences: {s.sentences}</span><span>Paragraphs: {s.paragraphs}</span>
          </div>
        </div>
      </div>
      <p className="drop-hint">Characters are Unicode code points; sentence and word counts are estimates based on punctuation and whitespace.</p>
    </Workspace>
    <aside className="privacy-note"><ShieldCheck size={20} aria-hidden="true" /><div><strong>Local browser processing</strong><p>Counts are calculated in your browser.</p></div></aside>
  </>)
}
