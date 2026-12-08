import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowRight, BookOpen, Search } from 'lucide-react'
import drafts from '../content/blog-drafts.json'

export function DraftBlogDirectory() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const categories = useMemo(() => [...new Set(drafts.map((article) => article.category))], [])
  const normalized = query.trim().toLocaleLowerCase()
  const articles = drafts.filter((article) => (category === 'all' || article.category === category) && [article.title, article.description, article.keywordCandidate].some((value) => value.toLocaleLowerCase().includes(normalized)))
  return <div className="blog-directory">
    <div className="blog-heading"><span className="directory-icon"><BookOpen size={20} aria-hidden="true" /></span><div><h1>JSON Guides</h1><p>Explore practical articles about JSON, data formats, and common developer tasks.</p></div></div>
    <div className="blog-filters">
      <div className="directory-search"><label className="visually-hidden" htmlFor="blog-search">Search guides</label><Search size={18} aria-hidden="true" /><input id="blog-search" className="text-input" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search guides..." /></div>
      <label htmlFor="blog-category">Category</label><select id="blog-category" className="button" value={category} onChange={(event) => setCategory(event.target.value)}><option value="all">All categories</option>{categories.map((name) => <option key={name} value={name}>{name}</option>)}</select>
    </div>
    <p role="status" className="blog-count">{articles.length} {articles.length === 1 ? 'article' : 'articles'}</p>
    {articles.length ? <div className="blog-grid">{articles.map((article) => <article key={article.id} className="blog-card"><span className="blog-category">{article.category}</span><h2><Link to={`/blog/${article.slug}`}>{article.title}<ArrowRight size={16} aria-hidden="true" /></Link></h2><p>{article.description}</p></article>)}</div> : <p>No matching articles.</p>}
  </div>
}

export function DraftBlogArticle() {
  const { slug } = useParams()
  const article = drafts.find((item) => item.slug === slug)
  useEffect(() => {
    if (!article) return undefined
    const previous = document.title
    const existing = document.querySelector('meta[name="description"]')
    const previousDescription = existing?.getAttribute('content')
    const description = existing || document.createElement('meta')
    if (!existing) { description.name = 'description'; document.head.appendChild(description) }
    document.title = article.seoTitle
    description.content = article.description
    return () => { document.title = previous; if (existing) description.setAttribute('content', previousDescription || ''); else description.remove() }
  }, [article])
  if (!article) return <section className="blog-article"><h1>Article not found</h1><p>This article is not available.</p><Link to="/blog">Back to guides</Link></section>
  return <article className="blog-article">
    <nav aria-label="Breadcrumb"><Link to="/blog">JSON Guides</Link><span aria-hidden="true"> / </span><span>{article.category}</span></nav>
    <header><p className="blog-category">{article.category}</p><h1>{article.title}</h1></header>
    <div className="blog-article-body">{article.blocks.map((block, index) => block.type === 'heading' ? <h2 key={index}>{block.text}</h2> : <p key={index}>{block.text}</p>)}</div>
    <p><Link to="/blog">← Back to all guides</Link></p>
  </article>
}
