import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
vi.mock('../src/components/CodeEditor.jsx', () => ({ default: ({ label, value, onChange, readOnly }) => <textarea aria-label={label} value={value} readOnly={readOnly} onChange={(event) => onChange?.(event.target.value)} /> }))
import TextDiffPreview, { diffLines } from '../src/tools/text/TextDiffPreview.jsx'
import SortLinesPreview from '../src/tools/text/SortLinesPreview.jsx'
import RemoveDuplicatesPreview from '../src/tools/text/RemoveDuplicatesPreview.jsx'
import WhitespaceRemoverPreview from '../src/tools/text/WhitespaceRemoverPreview.jsx'
import WordCounterPreview from '../src/tools/text/WordCounterPreview.jsx'
import LoremIpsumPreview from '../src/tools/text/LoremIpsumPreview.jsx'
import JsPrettyPrintPreview from '../src/tools/developer/JsPrettyPrintPreview.jsx'

afterEach(cleanup)

it('reports additions to an empty document and explicitly flags truncation', () => {
  expect(diffLines('', 'hello').lines).toEqual([{ kind: 'added', text: 'hello' }])
  expect(diffLines('', Array(4002).fill('x').join('\n'))).toMatchObject({ error: expect.stringMatching(/limit reached/), lines: expect.any(Array) })
  expect(diffLines('', Array(5002).fill('x').join('\n')).error).toMatch(/too large/)
})

it('shows only differing lines and reports identical text', () => {
  render(<TextDiffPreview />)
  fireEvent.change(screen.getByRole('textbox', { name: 'Original text' }), { target: { value: 'shared\nold' } })
  fireEvent.change(screen.getByRole('textbox', { name: 'Changed text' }), { target: { value: 'shared\nnew' } })
  fireEvent.click(screen.getByRole('button', { name: 'Compare' }))
  expect(screen.getByText('- old')).toBeInTheDocument()
  expect(screen.getByText('+ new')).toBeInTheDocument()
  expect(screen.queryByText('shared')).not.toBeInTheDocument()
  fireEvent.change(screen.getByRole('textbox', { name: 'Changed text' }), { target: { value: 'shared\nold' } })
  fireEvent.click(screen.getByRole('button', { name: 'Compare' }))
  expect(screen.getByText('No differences found.')).toBeInTheDocument()
})

it.each([
  [SortLinesPreview, 'Sort Lines', 'Order', 'desc', 'Sorted text output'],
  [WhitespaceRemoverPreview, 'Apply', 'Mode', 'remove-empty-lines', 'Whitespace-cleaned output'],
])('invalidates output when text options change', (Component, action, option, value, output) => {
  render(<Component />)
  fireEvent.change(screen.getByRole('textbox', { name: 'Input text' }), { target: { value: 'b\na' } })
  fireEvent.click(screen.getByRole('button', { name: action }))
  expect(screen.getByRole('textbox', { name: output })).not.toHaveValue('')
  fireEvent.change(screen.getByLabelText(option), { target: { value } })
  expect(screen.getByRole('textbox', { name: output })).toHaveValue('')
  expect(screen.getByRole('button', { name: 'Copy Output' })).toBeDisabled()
})

it('invalidates duplicate removal on case option changes', () => {
  render(<RemoveDuplicatesPreview />)
  fireEvent.change(screen.getByRole('textbox', { name: 'Input text' }), { target: { value: 'A\na' } })
  fireEvent.click(screen.getByRole('button', { name: 'Remove Duplicates' }))
  expect(screen.getByRole('textbox', { name: 'Deduplicated text output' })).toHaveValue('A')
  fireEvent.click(screen.getByLabelText('Case sensitive'))
  expect(screen.getByRole('button', { name: 'Copy Output' })).toBeDisabled()
})

it('counts Unicode code points and unterminated final sentences', () => {
  render(<WordCounterPreview />)
  fireEvent.change(screen.getByRole('textbox', { name: 'Text input' }), { target: { value: 'Hi! 😀' } })
  expect(screen.getByText('Characters: 5')).toBeInTheDocument()
  expect(screen.getByText('Sentences: 2')).toBeInTheDocument()
})

it('rejects invalid paragraph counts and invalidates previously generated text', () => {
  render(<LoremIpsumPreview />)
  fireEvent.click(screen.getByRole('button', { name: 'Generate' }))
  expect(screen.getByRole('button', { name: 'Copy' })).toBeEnabled()
  fireEvent.change(screen.getByLabelText('Paragraphs'), { target: { value: '' } })
  expect(screen.getByRole('button', { name: 'Copy' })).toBeDisabled()
  fireEvent.click(screen.getByRole('button', { name: 'Generate' }))
  expect(screen.getByText(/whole number from 1 to 20/)).toBeInTheDocument()
})

it('formats JavaScript without keeping stale output', () => {
  render(<JsPrettyPrintPreview />)
  fireEvent.click(screen.getByRole('button', { name: 'Load Sample' }))
  fireEvent.click(screen.getByRole('button', { name: 'Format JavaScript' }))
  expect(screen.getByRole('button', { name: 'Copy Output' })).toBeEnabled()
  fireEvent.change(screen.getByRole('textbox', { name: 'JavaScript input' }), { target: { value: 'changed' } })
  expect(screen.getByRole('button', { name: 'Copy Output' })).toBeDisabled()
})

it('clears a text diff after editing either side', () => {
  render(<TextDiffPreview />)
  fireEvent.change(screen.getByRole('textbox', { name: 'Original text' }), { target: { value: 'old' } })
  fireEvent.click(screen.getByRole('button', { name: 'Compare' }))
  expect(screen.getByRole('table')).toBeInTheDocument()
  fireEvent.change(screen.getByRole('textbox', { name: 'Changed text' }), { target: { value: 'new' } })
  expect(screen.queryByRole('table')).not.toBeInTheDocument()
})
