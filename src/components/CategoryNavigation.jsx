import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown } from 'lucide-react'
import { categories, getVisibleTools } from '../registry/tools.js'

export default function CategoryNavigation() {
  const [open, setOpen] = useState(null)
  const container = useRef(null)
  const buttons = useRef({})
  const released = getVisibleTools()

  useEffect(() => {
    if (!open) return
    function closeOutside(event) { if (!container.current?.contains(event.target)) setOpen(null) }
    function closeEscape(event) {
      if (event.key === 'Escape') { event.preventDefault(); setOpen(null); buttons.current[open]?.focus() }
    }
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('keydown', closeEscape)
    return () => { document.removeEventListener('pointerdown', closeOutside); document.removeEventListener('keydown', closeEscape) }
  }, [open])

  return <nav ref={container} className="category-nav" aria-label="Tool categories">
    <div className="category-nav-inner">
      <Link className="category-link" to="/all-tools" onClick={() => setOpen(null)}>All Tools</Link>
      {categories.map((category) => {
        const items = released.filter((tool) => tool.categoryIds.includes(category.id))
        const expanded = open === category.id
        return <div className="category-nav-item" key={category.id}>
          <Link className="category-link" to={category.path} onClick={() => setOpen(null)}>{category.title}</Link>
          <button ref={(element) => { buttons.current[category.id] = element }} className="category-chevron" type="button" aria-label={`${expanded ? 'Close' : 'Open'} ${category.title} menu`} aria-expanded={expanded} aria-controls={expanded ? `category-menu-${category.id}` : undefined} onClick={() => setOpen(expanded ? null : category.id)}><ChevronDown size={15} aria-hidden="true" /></button>
          {expanded && <div id={`category-menu-${category.id}`} className="category-popover">
            <strong>{category.title}</strong>
            {items.length ? <ul>{items.map((tool) => <li key={tool.id}><Link to={tool.path} onClick={() => setOpen(null)}>{tool.title}</Link></li>)}</ul> : <p>No tools have been released yet.</p>}
          </div>}
        </div>
      })}
      <Link className="category-link" to="/blog" onClick={() => setOpen(null)}>Blog</Link>
    </div>
  </nav>
}
