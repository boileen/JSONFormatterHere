import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { parseLossless } from '../src/engines/json/lossless-prototype.js'
import TreePreview from '../src/tools/json/TreePreview.jsx'

afterEach(cleanup)

it('disables ambiguous paths, distinguishes duplicates, and copies exact values', () => {
  const onCopy = vi.fn()
  render(<TreePreview root={parseLossless('{"a":9007199254740993,"a":2,"b":3}').root} onCopy={onCopy} />)
  expect(screen.getByRole('button', { name: 'Copy path for a (occurrence 1 of 2)' })).toBeDisabled()
  expect(screen.getByRole('button', { name: 'Copy path for a (occurrence 2 of 2)' })).toBeDisabled()
  fireEvent.click(screen.getByRole('button', { name: 'Copy value for a (occurrence 1 of 2)' }))
  expect(onCopy).toHaveBeenCalledWith('9007199254740993')
  fireEvent.click(screen.getByRole('button', { name: 'Copy path for b' }))
  expect(onCopy).toHaveBeenCalledWith('$["b"]')
  fireEvent.click(screen.getByRole('button', { name: 'Collapse $' }))
  expect(screen.queryByRole('button', { name: 'Copy path for b' })).not.toBeInTheDocument()
})

it('filters nested keys and values and expands or collapses all', () => {
  render(<TreePreview root={parseLossless('{"parent":{"name":"hello world"},"other":7}').root} onCopy={vi.fn()} />)
  fireEvent.click(screen.getByRole('button', { name: 'Expand All' }))
  expect(screen.getByRole('button', { name: 'Copy path for name' })).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Collapse All' }))
  expect(screen.queryByRole('button', { name: 'Copy path for name' })).not.toBeInTheDocument()
  fireEvent.change(screen.getByLabelText('Filter keys or values'), { target: { value: 'HELLO' } })
  expect(screen.getByRole('button', { name: 'Copy path for name' })).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Copy path for other' })).not.toBeInTheDocument()
  fireEvent.change(screen.getByLabelText('Filter keys or values'), { target: { value: 'not-found' } })
  expect(screen.getByRole('status')).toHaveTextContent('No matching keys or values.')
})

it('windows a wide tree and lets users advance through the rows', () => {
  const source = `[${Array.from({ length: 3000 }, (_, index) => index).join(',')}]`
  render(<TreePreview root={parseLossless(source).root} onCopy={vi.fn()} />)
  expect(screen.getAllByRole('listitem').length).toBeLessThanOrEqual(18)
  expect(screen.getByText(/of 3001 rows/)).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Copy value for 30' })).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Next rows' }))
  expect(screen.getByText(/of 3001 rows/)).toHaveTextContent('Showing 10–27')
  expect(screen.getAllByRole('listitem').length).toBeLessThanOrEqual(18)
  fireEvent.change(screen.getByLabelText('Go to row'), { target: { value: '3001' } })
  fireEvent.click(screen.getByRole('button', { name: 'Go' }))
  expect(screen.getByRole('button', { name: 'Copy value for 2999' })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Copy value for 2999' })).toHaveAccessibleDescription(/Level 1.*Path/)
})
