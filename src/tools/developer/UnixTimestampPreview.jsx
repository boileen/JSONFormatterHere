import { useState } from 'react'
import { Button } from '../../components/ui.jsx'
import { Workspace } from '../../templates/Workspace.jsx'
import { ShieldCheck, Clock3 } from 'lucide-react'

function formatDate(date) {
  if (Number.isNaN(date.getTime())) return 'Invalid date'
  return date.toISOString()
}

export default function UnixTimestampPreview() {
  const [timestamp, setTimestamp] = useState('')
  const [unit, setUnit] = useState('seconds')
  const [dateTime, setDateTime] = useState('')
  const [now, setNow] = useState(() => new Date())
  const [result, setResult] = useState('')
  const [notice, setNotice] = useState('')

  function useNow() { const d = new Date(); const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000); setNow(d); setTimestamp(String(Math.floor(d.getTime() / 1000))); setUnit('seconds'); setDateTime(local.toISOString().slice(0, 16)); setResult(''); setNotice('Current time loaded.') }
  function tsToDate() {
    const raw = timestamp.trim(); if (!raw) { setResult(''); setNotice('Enter a timestamp.'); return }
    const num = Number(raw)
    if (!Number.isFinite(num)) { setNotice('Timestamp must be a number.'); setResult(''); return }
    const ms = unit === 'seconds' ? num * 1000 : num
    const d = new Date(ms)
    if (Number.isNaN(d.getTime())) { setNotice('Invalid timestamp.'); setResult(''); return }
    setResult(`UTC: ${d.toISOString()}\nLocal: ${d.toLocaleString()}\nSeconds: ${Math.floor(d.getTime() / 1000)}\nMilliseconds: ${d.getTime()}`)
    setNotice('Timestamp converted locally.')
  }
  function dateToTs() {
    if (!dateTime) { setResult(''); setNotice('Enter a date and time.'); return }
    const d = new Date(dateTime)
    if (Number.isNaN(d.getTime())) { setNotice('Invalid date/time.'); setResult(''); return }
    setResult(`UTC: ${d.toISOString()}\nSeconds: ${Math.floor(d.getTime() / 1000)}\nMilliseconds: ${d.getTime()}`)
    setNotice('Date converted locally.')
  }

  return (<>
    <Workspace title="Unix Timestamp Converter" description={<>Convert Unix timestamps and dates locally. <span className="preview-note">Development preview — not released.</span></>} toolbar={<>
      <Button className="button-primary" onClick={useNow}><Clock3 size={15} aria-hidden="true" />Use Current Time</Button>
    </>} status={<div className="workspace-status-content"><span role="status" aria-live="polite" className="workspace-message status-empty">{notice || `Current UTC time: ${formatDate(now)}`}</span></div>}>
      <div style={{ padding: '1rem', display: 'grid', gap: '1rem' }}>
        <div className="card" style={{ padding: '1rem' }}>
          <h2 style={{ marginTop: 0 }}>Timestamp to date</h2>
          <label htmlFor="ts-input">Unix timestamp</label>
          <input id="ts-input" className="button" style={{ width: '100%', marginTop: '0.5rem' }} value={timestamp} onChange={(e) => { setTimestamp(e.target.value); setResult(''); setNotice('') }} placeholder="1717200000" />
          <label htmlFor="ts-unit">Unit</label><select id="ts-unit" className="button" value={unit} onChange={(e) => { setUnit(e.target.value); setResult(''); setNotice('') }}><option value="seconds">Seconds</option><option value="milliseconds">Milliseconds</option></select>
          <div style={{ marginTop: '0.75rem' }}><Button onClick={tsToDate}>Convert Timestamp</Button></div>
        </div>
        <div className="card" style={{ padding: '1rem' }}>
          <h2 style={{ marginTop: 0 }}>Date to timestamp</h2>
          <label htmlFor="date-input">Date and time (local)</label>
          <input id="date-input" className="button" style={{ width: '100%', marginTop: '0.5rem' }} type="datetime-local" value={dateTime} onChange={(e) => { setDateTime(e.target.value); setResult(''); setNotice('') }} />
          <div style={{ marginTop: '0.75rem' }}><Button onClick={dateToTs}>Convert Date</Button></div>
        </div>
        <div className="card" style={{ padding: '1rem' }}>
          <h2 style={{ marginTop: 0 }}>Result</h2>
          <pre style={{ whiteSpace: 'pre-wrap', margin: 0, fontFamily: 'JetBrains Mono, monospace', fontSize: '0.875rem' }}>{result || 'No conversion yet.'}</pre>
        </div>
      </div>
    </Workspace>
    <aside className="privacy-note"><ShieldCheck size={20} aria-hidden="true" /><div><strong>Local browser processing</strong><p>Conversions run in your browser.</p></div></aside>
  </>)
}
