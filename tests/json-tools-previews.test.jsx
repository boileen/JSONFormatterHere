import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
vi.mock('../src/components/CodeEditor.jsx', () => ({ default: ({ label, value, onChange, readOnly }) => <textarea aria-label={label} value={value} readOnly={readOnly} onChange={(event) => onChange?.(event.target.value)} /> }))
import MinifierPreview from '../src/tools/json/MinifierPreview.jsx'
import SorterPreview from '../src/tools/json/SorterPreview.jsx'
import EscapePreview from '../src/tools/json/EscapePreview.jsx'
import ViewerPreview from '../src/tools/json/ViewerPreview.jsx'

afterEach(cleanup)

it('minifies JSON', async () => {
  const client = { submit: vi.fn().mockResolvedValue({ status: 'valid', output: '{"a":1}', statistics: { inputBytes: 8, outputBytes: 7, inputLines: 2, outputLines: 1, nodeCount: 2, maxDepth: 1 } }), cancel: vi.fn() }
  render(<MinifierPreview createClient={() => client} />)
  fireEvent.change(screen.getByLabelText('JSON input'), { target: { value: '{\n  "a": 1\n}' } })
  fireEvent.click(screen.getByRole('button', { name: 'Minify JSON' }))
  await waitFor(() => expect(screen.getByText('JSON minified.')).toBeInTheDocument())
  expect(client.submit).toHaveBeenCalledWith('{\n  "a": 1\n}', { indent: '', sort: null })
})

it('sorts JSON keys', async () => {
  const client = { submit: vi.fn().mockResolvedValue({ status: 'valid', output: '{"a":1,"b":2}', statistics: { inputBytes: 13, outputBytes: 13, inputLines: 1, outputLines: 1, nodeCount: 3, maxDepth: 1 } }), cancel: vi.fn() }
  render(<SorterPreview createClient={() => client} />)
  fireEvent.change(screen.getByLabelText('JSON input'), { target: { value: '{"b":2,"a":1}' } })
  fireEvent.click(screen.getByRole('button', { name: 'Sort Keys' }))
  await waitFor(() => expect(screen.getByText(/JSON keys sorted/)).toBeInTheDocument())
  expect(client.submit).toHaveBeenCalledWith('{"b":2,"a":1}', { indent: '  ', sort: 'asc' })
})

it('escapes text as a JSON string', async () => {
  const client = { stringMode: vi.fn().mockResolvedValue({ status: 'valid', output: '"hello\\nworld"', outputType: 'text' }), cancel: vi.fn() }
  render(<EscapePreview createClient={() => client} />)
  fireEvent.change(screen.getByLabelText('Plain text input'), { target: { value: 'hello\nworld' } })
  fireEvent.click(screen.getByRole('button', { name: 'Escape' }))
  await waitFor(() => expect(screen.getByText('Text escaped as a JSON string literal.')).toBeInTheDocument())
  expect(client.stringMode).toHaveBeenCalled()
})

it('builds a tree view', async () => {
  const client = { submit: vi.fn().mockResolvedValue({ status: 'valid', output: '{"a":1}', statistics: { inputBytes: 7, outputBytes: 7, inputLines: 1, outputLines: 1, nodeCount: 2, maxDepth: 1 }, duplicates: [] }), tree: vi.fn().mockResolvedValue({ status: 'ready', root: { type: 'object', members: [{ key: 'a', value: { type: 'number', raw: '1' } }] } }), cancel: vi.fn() }
  render(<ViewerPreview createClient={() => client} />)
  fireEvent.change(screen.getByLabelText('JSON input'), { target: { value: '{"a":1}' } })
  fireEvent.click(screen.getByRole('button', { name: 'Build Tree' }))
  await waitFor(() => expect(screen.getByText(/JSON parsed/)).toBeInTheDocument())
  expect(client.tree).toHaveBeenCalledWith('{"a":1}')
})

it('waits for validation before starting the tree worker', async () => {
  let finishValidation
  const client = {
    submit: vi.fn(() => new Promise((resolve) => { finishValidation = resolve })),
    tree: vi.fn().mockResolvedValue({ status: 'ready', root: { type: 'number', raw: '1' } }),
    cancel: vi.fn(),
  }
  render(<ViewerPreview createClient={() => client} />)
  fireEvent.change(screen.getByLabelText('JSON input'), { target: { value: '1' } })
  fireEvent.click(screen.getByRole('button', { name: 'Build Tree' }))
  expect(client.tree).not.toHaveBeenCalled()
  finishValidation({ status: 'valid', output: '1' })
  await waitFor(() => expect(client.tree).toHaveBeenCalledWith('1'))
  await waitFor(() => expect(screen.getByText(/JSON parsed/)).toBeInTheDocument())
})

it('does not build a tree for invalid JSON', async () => {
  const client = { submit: vi.fn().mockResolvedValue({ status: 'invalid', diagnostic: { reason: 'Expected a value', line: 1, column: 2 } }), tree: vi.fn(), cancel: vi.fn() }
  render(<ViewerPreview createClient={() => client} />)
  fireEvent.change(screen.getByLabelText('JSON input'), { target: { value: '[}' } })
  fireEvent.click(screen.getByRole('button', { name: 'Build Tree' }))
  await waitFor(() => expect(screen.getByText(/Invalid JSON/)).toBeInTheDocument())
  expect(client.tree).not.toHaveBeenCalled()
  expect(screen.queryByText('Building tree...')).not.toBeInTheDocument()
})

it('allows copying a valid empty unescaped string', async () => {
  const writeText = vi.fn().mockResolvedValue(undefined)
  vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } })
  try {
    const client = { stringMode: vi.fn().mockResolvedValue({ status: 'valid', output: '' }), cancel: vi.fn() }
    render(<EscapePreview createClient={() => client} />)
    fireEvent.change(screen.getByLabelText('Mode'), { target: { value: 'unescape' } })
    fireEvent.change(screen.getByLabelText('JSON string input'), { target: { value: '""' } })
    fireEvent.click(screen.getByRole('button', { name: 'Unescape' }))
    await waitFor(() => expect(screen.getByRole('button', { name: 'Copy Output' })).toBeEnabled())
    fireEvent.click(screen.getByRole('button', { name: 'Copy Output' }))
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(''))
  } finally { vi.unstubAllGlobals() }
})
