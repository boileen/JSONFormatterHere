import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import drafts from '../src/content/blog-drafts.json'
import { DraftBlogArticle, DraftBlogDirectory } from '../src/blog/DraftBlog.jsx'

afterEach(cleanup)

it('imports 100 uniquely identified blog articles with editorial metadata excluded from body', () => {
  expect(drafts).toHaveLength(100)
  expect(new Set(drafts.map((article) => article.id)).size).toBe(100)
  expect(new Set(drafts.map((article) => article.slug)).size).toBe(100)
  expect(new Set(drafts.map((article) => article.category)).size).toBe(10)
  expect(drafts.every((article) => ['draft', 'reviewed-draft'].includes(article.status) && article.blocks.length > 0 && article.blocks.every((block) => !block.text.includes('Publishing metadata')))).toBe(true)
  expect(drafts.filter((article) => article.status === 'reviewed-draft').length).toBe(100)
})

it('filters the blog directory by search and category', () => {
  render(<MemoryRouter><DraftBlogDirectory /></MemoryRouter>)
  expect(screen.getByRole('status')).toHaveTextContent('100 articles')
  fireEvent.change(screen.getByLabelText('Search guides'), { target: { value: 'trailing commas' } })
  expect(screen.getByRole('link', { name: /How to Fix Trailing Commas in JSON/ })).toBeInTheDocument()
  fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'API and debugging' } })
  expect(screen.getByRole('status')).toHaveTextContent('0 articles')
})

it('renders an article without publishing metadata or external link targets', () => {
  render(<MemoryRouter initialEntries={['/blog/what-is-json-a-practical-guide']}><Routes><Route path="/blog/:slug" element={<DraftBlogArticle />} /></Routes></MemoryRouter>)
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('What Is JSON? A Practical Guide')
  expect(screen.getByText('{"product":"Notebook","price":4.5,"available":true}')).toBeInTheDocument()
  expect(screen.queryByText('Publishing metadata')).not.toBeInTheDocument()
  expect(within(screen.getByRole('article')).queryAllByRole('link').every((link) => link.getAttribute('href') === '/blog')).toBe(true)
})

it('handles unknown article slugs', () => {
  render(<MemoryRouter initialEntries={['/blog/not-real']}><Routes><Route path="/blog/:slug" element={<DraftBlogArticle />} /></Routes></MemoryRouter>)
  expect(screen.getByRole('heading', { name: 'Article not found' })).toBeInTheDocument()
})
