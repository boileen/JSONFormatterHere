import { useState } from 'react'
import { Button } from '../../components/ui.jsx'
import { Workspace } from '../../templates/Workspace.jsx'
import { ShieldCheck } from 'lucide-react'
import { ageBetween } from '../../engines/calculators/dates.js'

export default function AgeCalculatorPreview() {
  const [birth, setBirth] = useState('')
  const [asOf, setAsOf] = useState(() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` })
  const [result, setResult] = useState(null)
  return (<>
    <Workspace title="Age Calculator" description={<>Calculate age between two dates locally. <span className="preview-note">Development preview — not released.</span></>} toolbar={<Button className="button-primary" onClick={() => setResult(ageBetween(birth, asOf))}>Calculate Age</Button>} status={<div className="workspace-status-content"><span role="status" aria-live="polite" className="workspace-message status-empty">{result?.error || 'Month-end anniversaries use the last day of the month.'}</span></div>}>
      <div style={{ padding: '1rem', display: 'grid', gap: '1rem', maxWidth: 480 }}>
        <label>Birth date<input className="button" style={{ width: '100%', marginTop: 4 }} type="date" value={birth} onChange={(e) => { setBirth(e.target.value); setResult(null) }} /></label>
        <label>As of date<input className="button" style={{ width: '100%', marginTop: 4 }} type="date" value={asOf} onChange={(e) => { setAsOf(e.target.value); setResult(null) }} /></label>
        {result && !result.error && <div className="card" style={{ padding: '1rem' }}><h2 style={{ marginTop: 0 }}>Result</h2><p><strong>{result.years}</strong> years, <strong>{result.months}</strong> months, <strong>{result.days}</strong> days</p><p className="drop-hint">Total days: {result.totalDays}</p></div>}
      </div>
    </Workspace>
    <aside className="privacy-note"><ShieldCheck size={20} aria-hidden="true" /><div><strong>Local browser processing</strong><p>Calculations run in your browser.</p></div></aside>
  </>)
}
