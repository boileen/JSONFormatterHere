import { useState } from 'react'
import { Button } from '../../components/ui.jsx'
import { Workspace } from '../../templates/Workspace.jsx'
import { ShieldCheck } from 'lucide-react'

const num = (v) => { if (!v.trim()) return null; const n = Number(v); return Number.isFinite(n) ? n : null }

export default function PercentageCalculatorPreview() {
  const [a, setA] = useState(''); const [b, setB] = useState(''); const [r1, setR1] = useState('')
  const [c, setC] = useState(''); const [d, setD] = useState(''); const [r2, setR2] = useState('')
  const [e, setE] = useState(''); const [f, setF] = useState(''); const [r3, setR3] = useState('')

  return (<>
    <Workspace title="Percentage Calculator" description={<>Common percentage calculations, done locally. <span className="preview-note">Development preview — not released.</span></>} status={<div className="workspace-status-content"><span role="status" aria-live="polite" className="workspace-message status-empty">Enter values and calculate.</span></div>}>
      <div style={{ padding: '1rem', display: 'grid', gap: '1rem' }}>
        <div className="card" style={{ padding: '1rem', display: 'grid', gap: 8 }}>
          <h2 style={{ margin: 0 }}>What is X% of Y?</h2>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}><input className="button" aria-label="Percent X" value={a} onChange={(e) => { setA(e.target.value); setR1('') }} placeholder="X" />% of<input className="button" aria-label="Value Y" value={b} onChange={(e) => { setB(e.target.value); setR1('') }} placeholder="Y" /><Button onClick={() => { const x = num(a), y = num(b), value = (x / 100) * y; setR1(x == null || y == null || !Number.isFinite(value) ? 'Enter valid numbers within the supported range.' : String(value)) }}>Calculate</Button></div>
          {r1 && <p role="status"><strong>Result:</strong> {r1}</p>}
        </div>
        <div className="card" style={{ padding: '1rem', display: 'grid', gap: 8 }}>
          <h2 style={{ margin: 0 }}>X is what percent of Y?</h2>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}><input className="button" aria-label="Value X" value={c} onChange={(e) => { setC(e.target.value); setR2('') }} placeholder="X" />is what % of<input className="button" aria-label="Value Y for percent" value={d} onChange={(e) => { setD(e.target.value); setR2('') }} placeholder="Y" /><Button onClick={() => { const x = num(c), y = num(d), value = (x / y) * 100; setR2(x == null || y == null || y === 0 || !Number.isFinite(value) ? 'Enter valid numbers (Y cannot be 0).' : `${value}%`) }}>Calculate</Button></div>
          {r2 && <p role="status"><strong>Result:</strong> {r2}</p>}
        </div>
        <div className="card" style={{ padding: '1rem', display: 'grid', gap: 8 }}>
          <h2 style={{ margin: 0 }}>Percentage change from X to Y</h2>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}><input className="button" aria-label="From value" value={e} onChange={(e) => { setE(e.target.value); setR3('') }} placeholder="From" />to<input className="button" aria-label="To value" value={f} onChange={(e) => { setF(e.target.value); setR3('') }} placeholder="To" /><Button onClick={() => { const x = num(e), y = num(f), value = ((y - x) / Math.abs(x)) * 100; setR3(x == null || y == null || x === 0 || !Number.isFinite(value) ? 'Enter valid numbers (From cannot be 0).' : `${value.toFixed(4).replace(/\.?0+$/, '')}%`) }}>Calculate</Button></div>
          {r3 && <p role="status"><strong>Result:</strong> {r3}</p>}
        </div>
      </div>
    </Workspace>
    <aside className="privacy-note"><ShieldCheck size={20} aria-hidden="true" /><div><strong>Local browser processing</strong><p>Calculations run in your browser.</p></div></aside>
  </>)
}
