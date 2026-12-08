import { useState } from 'react'
import { Button } from '../../components/ui.jsx'
import { Workspace } from '../../templates/Workspace.jsx'
import { Copy, ShieldCheck } from 'lucide-react'

function hexToRgb(hex) {
  const clean = hex.trim().replace(/^#/, '')
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return null
  const n = parseInt(full, 16)
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 }
}
function rgbToHex({ r, g, b }) { return '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('') }
function rgbToHsl({ r, g, b }) {
  const rn = r / 255, gn = g / 255, bn = b / 255
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn)
  let h = 0, s = 0; const l = (max + min) / 2
  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) { case rn: h = (gn - bn) / d + (gn < bn ? 6 : 0); break; case gn: h = (bn - rn) / d + 2; break; default: h = (rn - gn) / d + 4 }
    h /= 6
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) }
}

export default function ColorPickerPreview() {
  const [hex, setHex] = useState('#3b82f6')
  const [notice, setNotice] = useState('')
  const parsed = hexToRgb(hex)
  const rgb = parsed || { r: 59, g: 130, b: 246 }
  const hsl = rgbToHsl(rgb)
  const safeHex = rgbToHex(rgb)
  const rgbText = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`
  const hslText = `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`

  async function copy(text) { try { await navigator.clipboard.writeText(text); setNotice(`Copied ${text}`) } catch { setNotice('Could not copy.') } }

  return (<>
    <Workspace title="Color Picker" description={<>Pick a color and copy common formats locally. <span className="preview-note">Development preview — not released.</span></>} status={<div className="workspace-status-content"><span role="status" aria-live="polite" className="workspace-message status-empty">{!parsed ? 'Enter a valid 3- or 6-digit hex color.' : notice || 'Choose a color.'}</span></div>}>
      <div style={{ padding: '1rem', display: 'grid', gap: '1rem', maxWidth: 560 }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <label style={{ display: 'grid', gap: 6 }}>Pick color<input type="color" value={safeHex} onChange={(e) => { setHex(e.target.value); setNotice('') }} style={{ width: 72, height: 44, padding: 0, border: '1px solid var(--border)', borderRadius: 8, background: 'transparent' }} /></label>
          {parsed && <div role="img" style={{ width: 96, height: 96, borderRadius: 12, border: '1px solid var(--border)', background: safeHex }} aria-label={`Color preview ${safeHex}`} />}
        </div>
        <label>Hex<input className="button" style={{ width: '100%', marginTop: 4 }} value={hex} onChange={(e) => { setHex(e.target.value); setNotice('') }} /></label>
        {parsed && <div className="card" style={{ padding: '1rem', display: 'grid', gap: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}><span><strong>HEX:</strong> {safeHex}</span><Button onClick={() => void copy(safeHex)}><Copy size={15} aria-hidden="true" />Copy</Button></div>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}><span><strong>RGB:</strong> {rgbText}</span><Button onClick={() => void copy(rgbText)}><Copy size={15} aria-hidden="true" />Copy</Button></div>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}><span><strong>HSL:</strong> {hslText}</span><Button onClick={() => void copy(hslText)}><Copy size={15} aria-hidden="true" />Copy</Button></div>
        </div>}
      </div>
    </Workspace>
    <aside className="privacy-note"><ShieldCheck size={20} aria-hidden="true" /><div><strong>Local browser processing</strong><p>Color values are calculated in your browser.</p></div></aside>
  </>)
}
