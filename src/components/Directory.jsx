import { useState } from 'react'
import { Link } from 'react-router-dom'
import { categories, getVisibleTools, searchVisibleTools } from '../registry/tools.js'
import { Card, Status, TextInput } from './ui.jsx'
import { ArrowRight, Braces, Calculator, ChevronRight, Code2, Grid2X2, Repeat2, Search, Type } from 'lucide-react'

const categoryPresentation = {
  json: { icon: Braces, description: 'Format, validate, repair, inspect, and transform JSON data with browser-based utilities.' },
  converters: { icon: Repeat2, heading: 'Data & Code Converters', description: 'Convert structured data between common formats in your browser.' },
  developer: { icon: Code2, description: 'Practical browser-based utilities for everyday development tasks.' },
  text: { icon: Type, heading: 'Text & Encoding Tools', description: 'Analyze, compare, and transform text in your browser.' },
  calculators: { icon: Calculator, heading: 'Online Calculators', description: 'Make everyday calculations directly in your browser.' },
  more: { icon: Grid2X2, heading: 'Additional Utilities', description: 'Explore more useful browser-based tools.' },
}

export default function Directory({ category }) {
  const [query, setQuery] = useState('')
  const available = getVisibleTools().filter((tool) => !category || tool.categoryIds.includes(category.id))
  const results = searchVisibleTools(query).filter((tool) => !category || tool.categoryIds.includes(category.id))
  const groups = category ? [category] : categories
  const presentation = categoryPresentation[category?.id]
  const Icon = presentation?.icon ?? Grid2X2

  return (
    <div className={`directory${category ? ' directory-category' : ' directory-all'}`}>
      {category && <nav aria-label="Breadcrumb"><Link to="/">Home</Link><ChevronRight size={14} aria-hidden="true" /><span>{category.title}</span></nav>}
      <div className="directory-intro">
        {category && <span className="directory-icon"><Icon size={20} aria-hidden="true" /></span>}
        <div><h1>{presentation?.heading ?? category?.title ?? 'Explore All Tools'}</h1>
        <p>{presentation?.description ?? 'Find browser-based tools for data, text, development, and everyday calculations.'}</p></div>
      </div>
      {import.meta.env.MODE === 'assessment' && <p className="assessment-notice">Assessment previews — not released. Do not deploy this build.</p>}
      <label className="visually-hidden" htmlFor="directory-search">Search {category?.title ?? 'all tools'}</label>
      <div className="directory-search"><Search size={18} aria-hidden="true" /><TextInput id="directory-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={category ? `Filter ${category.title.toLowerCase()}...` : 'Filter by tool name, format, or keyword...'} /></div>
      {available.length === 0 ? <Status className="directory-empty">No tools have been released yet.</Status> : results.length === 0 ? <Status className="directory-empty">No matching tools found.</Status> : groups.map((group) => {
        const items = results.filter((tool) => tool.categoryIds.includes(group.id))
        return items.length > 0 && <section key={group.id} className="directory-group"><h2>{group.title}</h2><div className="tool-grid">{items.map((tool) => <Card key={tool.id} className="tool-card"><Link to={tool.path}>{tool.title}<ArrowRight size={16} aria-hidden="true" /></Link><p>{tool.description}</p></Card>)}</div></section>
      })}
    </div>
  )
}
