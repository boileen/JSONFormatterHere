import { useEffect, useRef, useState } from 'react'
import QRCode from 'qrcode'
import { Button } from '../../components/ui.jsx'
import { Workspace } from '../../templates/Workspace.jsx'
import { Download, QrCode, ShieldCheck, Trash2 } from 'lucide-react'

export default function QrGeneratorPreview() {
  const [text, setText] = useState('https://jsonformatterhere.com')
  const [size, setSize] = useState(256)
  const [margin, setMargin] = useState(2)
  const [dark, setDark] = useState('#18181b')
  const [light, setLight] = useState('#ffffff')
  const [dataUrl, setDataUrl] = useState('')
  const [notice, setNotice] = useState('')
  const [status, setStatus] = useState('empty')
  const revision = useRef(0)
  useEffect(() => () => { revision.current++ }, [])
  function invalidate() { revision.current++; setDataUrl(''); setStatus('empty'); setNotice('') }

  async function generate() {
    const current = ++revision.current
    const value = text
    if (!value.trim()) {
      setNotice('Enter text or a URL to encode.')
      setStatus('error')
      setDataUrl('')
      return
    }
    try {
      setStatus('busy')
      setNotice('')
      const url = await QRCode.toDataURL(value, {
        width: Math.max(128, Math.min(1024, Number(size) || 256)),
        margin: Math.max(0, Math.min(10, Number(margin) || 0)),
        color: { dark: dark || '#000000', light: light || '#ffffff' },
        errorCorrectionLevel: 'M',
      })
      if (current !== revision.current) return
      setDataUrl(url)
      setStatus('valid')
      setNotice('QR code generated locally.')
    } catch (error) {
      if (current !== revision.current) return
      setStatus('error')
      setDataUrl('')
      setNotice(error?.message || 'Could not generate QR code.')
    }
  }

  function download() {
    if (!dataUrl) return
    const a = document.createElement('a')
    a.href = dataUrl
    a.download = 'qr-code.png'
    a.click()
  }

  function clear() {
    setText('')
    invalidate()
  }

  return (
    <>
      <Workspace
        title="QR Code Generator"
        description={<>Generate QR codes locally in your browser. <span className="preview-note">Development preview — not released.</span></>}
        toolbar={<>
          <Button className="button-primary" onClick={() => void generate()} disabled={status === 'busy'}><QrCode size={15} aria-hidden="true" />Generate QR</Button>
          <Button onClick={download} disabled={!dataUrl}><Download size={15} aria-hidden="true" />Download PNG</Button>
          <Button onClick={clear}><Trash2 size={15} aria-hidden="true" />Clear</Button>
        </>}
        status={<div className="workspace-status-content"><span role="status" aria-live="polite" className={`workspace-message status-${status === 'error' ? 'error' : 'empty'}`}>{notice || 'Enter content and generate a QR code. No data is sent anywhere.'}</span></div>}
      >
        <div className="qr-layout">
          <div className="card" style={{ padding: '1rem', display: 'grid', gap: '0.75rem' }}>
            <label htmlFor="qr-text">Text or URL</label>
            <textarea id="qr-text" className="button" style={{ width: '100%', minHeight: 160, resize: 'vertical', fontFamily: 'JetBrains Mono, monospace' }} value={text} onChange={(e) => { setText(e.target.value); invalidate() }} placeholder="Enter text or URL" />
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <label style={{ display: 'grid', gap: 4 }}>Size (px)
                <input className="button" type="number" min="128" max="1024" value={size} onChange={(e) => { setSize(e.target.value); invalidate() }} style={{ width: 110 }} />
              </label>
              <label style={{ display: 'grid', gap: 4 }}>Margin
                <input className="button" type="number" min="0" max="10" value={margin} onChange={(e) => { setMargin(e.target.value); invalidate() }} style={{ width: 90 }} />
              </label>
              <label style={{ display: 'grid', gap: 4 }}>Dark color
                <input type="color" value={dark} onChange={(e) => { setDark(e.target.value); invalidate() }} style={{ width: 56, height: 40, padding: 0, border: '1px solid var(--border)', borderRadius: 8 }} />
              </label>
              <label style={{ display: 'grid', gap: 4 }}>Light color
                <input type="color" value={light} onChange={(e) => { setLight(e.target.value); invalidate() }} style={{ width: 56, height: 40, padding: 0, border: '1px solid var(--border)', borderRadius: 8 }} />
              </label>
            </div>
            <p className="drop-hint">Generated as a PNG data URL locally. Keep content size reasonable for reliable scanning.</p>
          </div>
          <div className="card" style={{ padding: '1rem', display: 'grid', gap: '0.75rem', justifyItems: 'center' }}>
            <h2 style={{ margin: 0, justifySelf: 'start' }}>Preview</h2>
            {dataUrl ? (
              <img src={dataUrl} alt="Generated QR code preview" width={Math.max(128, Math.min(320, Number(size) || 256))} height={Math.max(128, Math.min(320, Number(size) || 256))} style={{ maxWidth: '100%', height: 'auto', border: '1px solid var(--border)', borderRadius: 8, background: light }} />
            ) : (
              <div style={{ width: 220, height: 220, border: '1px dashed var(--border)', borderRadius: 12, display: 'grid', placeItems: 'center', color: 'var(--text-muted)', textAlign: 'center', padding: '1rem' }}>
                QR preview will appear here.
              </div>
            )}
          </div>
        </div>
      </Workspace>
      <aside className="privacy-note"><ShieldCheck size={20} aria-hidden="true" /><div><strong>Local browser processing</strong><p>QR codes are generated in your browser. Your input is not sent anywhere.</p></div></aside>
    </>
  )
}
