import { useState } from 'react'
import { Button } from '../../components/ui.jsx'
import { Workspace } from '../../templates/Workspace.jsx'
import { ShieldCheck } from 'lucide-react'
import { dateDifference } from '../../engines/calculators/dates.js'

export default function DateDifferencePreview() {
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')
  const [result, setResult] = useState(null)

  function run() {
    setResult(dateDifference(start, end))
  }

  return (<>
    <Workspace title="Date Difference" description={<>Calculate the difference between two calendar dates. <span className="preview-note">Development preview — not released.</span></>} toolbar={<Button className="button-primary" onClick={run}>Calculate Difference</Button>} status={<div className="workspace-status-content"><span role="status" aria-live="polite" className="workspace-message status-empty">{result?.error || 'Uses calendar dates (not time zones/hours).'}</span></div>}>
      <div style={{ padding: '1rem', display: 'grid', gap: '1rem', maxWidth: 480 }}>
        <label>Start date<input className="button" style={{ width: '100%', marginTop: 4 }} type="date" value={start} onChange={(e) => { setStart(e.target.value); setResult(null) }} /></label>
        <label>End date<input className="button" style={{ width: '100%', marginTop: 4 }} type="date" value={end} onChange={(e) => { setEnd(e.target.value); setResult(null) }} /></label>
        {result && !result.error && <div className="card" style={{ padding: '1rem' }}><h2 style={{ marginTop: 0 }}>Result</h2><p><strong>{result.days}</strong> day(s)</p><p><strong>{result.weeks}</strong> week(s)</p><p className="drop-hint">{result.direction}</p></div>}
      </div>
    </Workspace>
    <aside className="privacy-note"><ShieldCheck size={20} aria-hidden="true" /><div><strong>Local browser processing</strong><p>Calculations run in your browser.</p></div></aside>
  </>)
}
