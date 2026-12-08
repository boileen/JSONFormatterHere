import { useState } from 'react'
import { Button } from '../../components/ui.jsx'
import { Workspace } from '../../templates/Workspace.jsx'
import { ShieldCheck } from 'lucide-react'

function bmiCategory(bmi) {
  if (bmi < 18.5) return 'Underweight'
  if (bmi < 25) return 'Normal weight'
  if (bmi < 30) return 'Overweight'
  return 'Obesity'
}

export default function BmiCalculatorPreview() {
  const [heightCm, setHeightCm] = useState('')
  const [weightKg, setWeightKg] = useState('')
  const [result, setResult] = useState(null)

  function run() {
    const h = Number(heightCm)
    const w = Number(weightKg)
    if (!Number.isFinite(h) || !Number.isFinite(w) || !(h > 0) || !(w > 0)) { setResult({ error: 'Enter a height and weight greater than zero.' }); return }
    const meters = h / 100
    const bmi = w / (meters * meters)
    if (!Number.isFinite(bmi)) { setResult({ error: 'Values are outside the supported range.' }); return }
    setResult({ bmi: bmi.toFixed(1), category: bmiCategory(bmi) })
  }

  return (<>
    <Workspace title="BMI Calculator" description={<>Calculate body mass index locally. <span className="preview-note">Development preview — not released.</span></>} toolbar={<Button className="button-primary" onClick={run}>Calculate BMI</Button>} status={<div className="workspace-status-content"><span role="status" aria-live="polite" className="workspace-message status-empty">{result?.error || 'BMI is a general screening measure, not a diagnosis.'}</span></div>}>
      <div style={{ padding: '1rem', display: 'grid', gap: '1rem', maxWidth: 480 }}>
        <label>Height (cm)<input className="button" style={{ width: '100%', marginTop: 4 }} type="number" min="1" value={heightCm} onChange={(e) => { setHeightCm(e.target.value); setResult(null) }} /></label>
        <label>Weight (kg)<input className="button" style={{ width: '100%', marginTop: 4 }} type="number" min="1" value={weightKg} onChange={(e) => { setWeightKg(e.target.value); setResult(null) }} /></label>
        {result && !result.error && <div className="card" style={{ padding: '1rem' }}><h2 style={{ marginTop: 0 }}>Result</h2><p><strong>BMI:</strong> {result.bmi}</p><p><strong>Category:</strong> {result.category}</p><p className="drop-hint">Categories use common adult BMI ranges. Consult a health professional for personal advice.</p></div>}
      </div>
    </Workspace>
    <aside className="privacy-note"><ShieldCheck size={20} aria-hidden="true" /><div><strong>Local browser processing</strong><p>Calculations run in your browser.</p></div></aside>
  </>)
}
