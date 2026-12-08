import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
vi.mock('../src/components/CodeEditor.jsx', () => ({ default: ({ label, value, onChange, readOnly }) => <textarea aria-label={label} value={value} readOnly={readOnly} onChange={(event) => onChange?.(event.target.value)} /> }))
import FormatterPreview from '../src/tools/json/FormatterPreview.jsx'

afterEach(cleanup)

it('shows the actual diagnostic and offers an explicit repair for invalid JSON', async () => {
  const client = { submit: vi.fn().mockResolvedValue({ status: 'invalid', diagnostic: { reason: 'Expected a JSON value', line: 2, column: 3 } }), cancel: vi.fn(), repair: vi.fn().mockResolvedValue({ status: 'unrepairable', message: 'Could not repair.' }) }
  render(<FormatterPreview createClient={() => client} />)
  fireEvent.change(screen.getByLabelText('JSON input'), { target: { value: '{\n  @' } })
  fireEvent.click(screen.getByRole('button', { name: 'Validate' }))
  expect(await screen.findByRole('heading', { name: 'Invalid JSON syntax' })).toBeInTheDocument()
  expect(screen.getByText('Line 2, column 3')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Copy Output' })).toBeDisabled()
  fireEvent.click(screen.getAllByRole('button', { name: 'Repair JSON' })[1])
  await waitFor(() => expect(client.repair).toHaveBeenCalledWith('{\n  @'))
})

it('clears stale output when source changes', async () => {
  const client = { submit: vi.fn().mockResolvedValue({ status: 'valid', output: '{"a":1}' }), cancel: vi.fn(), repair: vi.fn() }
  render(<FormatterPreview createClient={() => client} />)
  fireEvent.change(screen.getByLabelText('JSON input'), { target: { value: '{"a":1}' } })
  fireEvent.click(screen.getByRole('button', { name: 'Format JSON' }))
  await waitFor(() => expect(screen.getByLabelText('JSON output')).toHaveValue('{"a":1}'))
  expect(screen.getByRole('button', { name: 'Copy Output' })).toBeEnabled()
  expect(screen.getByRole('button', { name: 'Download' })).toBeEnabled()
  fireEvent.change(screen.getByLabelText('JSON input'), { target: { value: '{' } })
  expect(screen.getByLabelText('JSON output')).toHaveValue('')
  expect(screen.getByRole('button', { name: 'Copy Output' })).toBeDisabled()
  expect(screen.getByRole('button', { name: 'Download' })).toBeDisabled()
  expect(client.cancel).toHaveBeenCalled()
})

it('loads a sample and preserves existing input for unsupported files', async () => {
  const client = { submit: vi.fn(), cancel: vi.fn(), repair: vi.fn() }
  render(<FormatterPreview createClient={() => client} />)
  fireEvent.click(screen.getByRole('button', { name: 'Load Sample' }))
  expect(screen.getByLabelText('JSON input').value).toContain('JSONFormatterHere')
  fireEvent.change(screen.getByLabelText('Choose JSON file'), { target: { files: [new File(['bad'], 'notes.txt')] } })
  expect(await screen.findByText(/Choose a .json file/)).toBeInTheDocument()
  expect(screen.getByLabelText('JSON input').value).toContain('JSONFormatterHere')
})

it('automatically validates and passes selected formatting options', async () => {
  const client = { submit: vi.fn().mockResolvedValue({ status: 'valid', output: '{}', statistics: { inputBytes: 2, outputBytes: 2, inputLines: 1, outputLines: 1, nodeCount: 1, maxDepth: 0 } }), cancel: vi.fn(), repair: vi.fn() }
  render(<FormatterPreview createClient={() => client} />)
  fireEvent.change(screen.getByLabelText('Indent'), { target: { value: '\t' } })
  fireEvent.change(screen.getByLabelText('Sort keys'), { target: { value: 'desc' } })
  fireEvent.change(screen.getByLabelText('JSON input'), { target: { value: '{}' } })
  await waitFor(() => expect(client.submit).toHaveBeenCalledWith('{}', { indent: '\t', sort: 'desc' }))
  expect(screen.getByLabelText('JSON statistics')).toHaveTextContent('Max depth: 0')
})

it('imports a dropped JSON file and rejects multiple files without changing input', async () => {
  const client = { submit: vi.fn().mockResolvedValue({ status: 'valid', output: '{}' }), cancel: vi.fn(), repair: vi.fn() }
  render(<FormatterPreview createClient={() => client} />)
  const area = screen.getByLabelText('JSON file drop area')
  const file = { name: 'input.json', size: 7, arrayBuffer: async () => new TextEncoder().encode('{"x":1}').buffer }
  fireEvent.drop(area, { dataTransfer: { files: [file], types: ['Files'] } })
  await waitFor(() => expect(screen.getByLabelText('JSON input')).toHaveValue('{"x":1}'))
  fireEvent.drop(area, { dataTransfer: { files: [file, file], types: ['Files'] } })
  expect(await screen.findByText(/Choose one .json file/)).toBeInTheDocument()
  expect(screen.getByLabelText('JSON input')).toHaveValue('{"x":1}')
})

it('allows a busy operation to be cancelled without changing input', async () => {
  let finish
  const client = { submit: vi.fn(() => new Promise((resolve) => { finish = resolve })), cancel: vi.fn(), repair: vi.fn() }
  render(<FormatterPreview createClient={() => client} />)
  fireEvent.change(screen.getByLabelText('JSON input'), { target: { value: '{"x":1}' } })
  fireEvent.click(screen.getByRole('button', { name: 'Format JSON' }))
  fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
  expect(screen.getByLabelText('JSON input')).toHaveValue('{"x":1}')
  expect(screen.getByText(/Processing cancelled/)).toBeInTheDocument()
  finish({ status: 'valid', output: 'old result' })
  await waitFor(() => expect(screen.getByLabelText('JSON output')).toHaveValue(''))
})
