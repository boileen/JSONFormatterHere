import { useState } from 'react'
import { Button } from '../../components/ui.jsx'
import { Workspace } from '../../templates/Workspace.jsx'
import { ShieldCheck } from 'lucide-react'

function hexToRgb(hex) {
  const clean = hex.trim().replace(/^#/, '')
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return null
  const n = parseInt(full, 16)
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 }
}
function luminance({ r, g, b }) {
  const f = [r, g, b].map((v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4) })
  return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]
}
function ratio(a, b) { const l1 = luminance(a), l2 = luminance(b); const lighter = Math.max(l1, l2); const darker = Math.min(l1, l2); return (lighter + 0.05) / (darker + 0.05) }
function badge(pass) { return pass ? 'Pass' : 'Fail' }

export default function ContrastCheckerPreview() {
  const [fg, setFg] = useState('#18181b')
  const [bg, setBg] = useState('#ffffff')
  const [result, setResult] = useState(null)
  const [notice, setNotice] = useState('')
  function changeFg(value) { setFg(value); setResult(null); setNotice('') }
  function changeBg(value) { setBg(value); setResult(null); setNotice('') }
  const colorValue = (value) => { const c = hexToRgb(value); return c ? `#${[c.r, c.g, c.b].map(v => v.toString(16).padStart(2, '0')).join('')}` : null }

  function run() {
    const a = hexToRgb(fg); const b = hexToRgb(bg)
    if (!a || !b) { setNotice('Enter valid hex colors (e.g. #18181b).'); setResult(null); return }
    const r = ratio(a, b)
    setResult({ ratio: r.toFixed(2), aaNormal: r >= 4.5, aaLarge: r >= 3, aaaNormal: r >= 7, aaaLarge: r >= 4.5 })
    setNotice('')
  }

  return (<>
    <Workspace title="Contrast Checker" description={<>Check color contrast against WCAG thresholds locally. <span className="preview-note">Development preview — not released.</span></>} toolbar={<Button className="button-primary" onClick={run}>Check Contrast</Button>} status={<div className="workspace-status-content"><span role="status" aria-live="polite" className="workspace-message status-empty">{notice || 'Enter foreground and background colors.'}</span></div>}>
      <div style={{ padding: '1rem', display: 'grid', gap: '1rem', maxWidth: 720 }}>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <label>Foreground<input className="button" style={{ width: '100%', marginTop: 4 }} value={fg} onChange={(e) => changeFg(e.target.value)} /></label>
          <label>Background<input className="button" style={{ width: '100%', marginTop: 4 }} value={bg} onChange={(e) => changeBg(e.target.value)} /></label>
          <input aria-label="Foreground color picker" type="color" value={colorValue(fg) || '#000000'} onChange={(e) => changeFg(e.target.value)} style={{ width: 56, height: 44, padding: 0, border: '1px solid var(--border)', borderRadius: 8 }} />
          <input aria-label="Background color picker" type="color" value={colorValue(bg) || '#ffffff'} onChange={(e) => changeBg(e.target.value)} style={{ width: 56, height: 44, padding: 0, border: '1px solid var(--border)', borderRadius: 8 }} />
        </div>
        <div className="card" style={{ padding: '1rem', background: colorValue(bg) || '#fff', color: colorValue(fg) || '#000', border: '1px solid var(--border)' }}>
          <p style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700 }}>Sample large text</p>
          <p style={{ marginBottom: 0 }}>Sample normal text for contrast preview.</p>
        </div>
        {result && <div className="card" style={{ padding: '1rem' }}>
          <h2 style={{ marginTop: 0 }}>Result</h2>
          <p><strong>Contrast ratio:</strong> {result.ratio}:1</p>
          <div className="workspace-statistics" style={{ display: 'grid', gap: 6 }}>
            <span>AA normal text (4.5:1): {badge(result.aaNormal)}</span>
            <span>AA large text (3:1): {badge(result.aaLarge)}</span>
            <span>AAA normal text (7:1): {badge(result.aaaNormal)}</span>
            <span>AAA large text (4.5:1): {badge(result.aaaLarge)}</span>
          </div>
        </div>}
      </div>
    </Workspace>
    <aside className="privacy-note"><ShieldCheck size={20} aria-hidden="true" /><div><strong>Local browser processing</strong><p>Contrast is calculated in your browser.</p></div></aside>
  </>)
}
