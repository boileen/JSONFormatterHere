import { Children, useId, useRef, useState } from 'react'

// These are layout primitives, not processing engines or published tools.
export function Workspace({ title, description, toolbar, status, children, focused = false, onKeyDown }) {
  const titleId = useId()
  return (
    <section className={`workspace${focused ? ' workspace-focused' : ''}`} aria-labelledby={titleId} onKeyDown={onKeyDown}>
      <div className="workspace-intro">
        <h1 id={titleId}>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      <div className="workspace-surface">
        {toolbar && <div className="workspace-toolbar" role="group" aria-label={`${title} controls`}>{toolbar}</div>}
        {status && <div className="workspace-status workspace-status-top">{status}</div>}
        {children}
      </div>
    </section>
  )
}

export function WorkspacePanels({ children, split = 50, onSplit, mobileSwitcher = false }) {
  const container = useRef(null)
  const [activePanel, setActivePanel] = useState(0)
  const panelId = useId()
  const panels = Children.toArray(children)
  function move(event) {
    const bounds = container.current.getBoundingClientRect()
    if (bounds.width) onSplit?.(Math.max(25, Math.min(75, Math.round((event.clientX - bounds.left) / bounds.width * 100))))
  }
  return <>
    {mobileSwitcher && <div className="workspace-mobile-switcher" role="group" aria-label="Choose workspace panel">
      {['Input', 'Output'].map((label, index) => <button key={label} type="button" aria-pressed={activePanel === index} aria-controls={`${panelId}-${index}`} onClick={() => setActivePanel(index)}>{label}</button>)}
    </div>}
    <div ref={container} className={`workspace-panels${onSplit ? ' resizable' : ''}${mobileSwitcher ? ' workspace-switchable' : ''}`} style={{ '--panel-split': `${split}%` }}>
    {mobileSwitcher ? <div id={`${panelId}-0`} className={`workspace-mobile-panel${activePanel === 0 ? ' is-active' : ''}`}>{panels[0]}</div> : panels[0]}
    {onSplit && <div className="workspace-divider" role="separator" tabIndex={0} aria-label="Resize input and output panels" aria-orientation="vertical" aria-valuemin={25} aria-valuemax={75} aria-valuenow={split} onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); move(event) }} onPointerMove={(event) => { if (event.currentTarget.hasPointerCapture(event.pointerId)) move(event) }} onKeyDown={(event) => { if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); onSplit(Math.max(25, Math.min(75, split + (event.key === 'ArrowRight' ? 5 : -5)))) } }} />}
    {mobileSwitcher ? <div id={`${panelId}-1`} className={`workspace-mobile-panel${activePanel === 1 ? ' is-active' : ''}`}>{panels.slice(1)}</div> : panels.slice(1)}
  </div></>
}

export function WorkspacePanel({ title, actions, children }) {
  const titleId = useId()
  return (
    <section className="workspace-panel" aria-labelledby={titleId}>
      <div className="workspace-panel-header">
        <h2 id={titleId}>{title}</h2>
        {actions && <div className="workspace-panel-actions">{actions}</div>}
      </div>
      <div className="workspace-panel-content">{children}</div>
    </section>
  )
}
