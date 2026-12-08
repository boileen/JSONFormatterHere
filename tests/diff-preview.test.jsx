import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
vi.mock('../src/components/CodeEditor.jsx', () => ({ default: ({ label, value, onChange, readOnly }) => <textarea aria-label={label} value={value} readOnly={readOnly} onChange={(event) => onChange?.(event.target.value)} /> }))
import DiffPreview from '../src/tools/json/DiffPreview.jsx'

afterEach(cleanup)

it('compares two JSON documents and shows differences', async () => {
  const client = { diff: vi.fn().mockResolvedValue({ status: 'ready', changes: [{ path: '$.a', kind: 'changed', left: '1', right: '2', detail: 'Primitive value changed.' }], truncated: false, summary: { total: 1, added: 0, removed: 0, changed: 1 }, leftDuplicates: [], rightDuplicates: [] }), cancel: vi.fn() }
  render(<DiffPreview createClient={() => client} />)
  fireEvent.change(screen.getByLabelText('Left JSON input'), { target: { value: '{"a":1}' } })
  fireEvent.change(screen.getByLabelText('Right JSON input'), { target: { value: '{"a":2}' } })
  fireEvent.click(screen.getByRole('button', { name: 'Compare JSON' }))
  await waitFor(() => expect(screen.getByText(/1 difference\(s\) found/)).toBeInTheDocument())
  expect(screen.getByText('$.a')).toBeInTheDocument()
  expect(client.diff).toHaveBeenCalledWith('{"a":1}', '{"a":2}')
})

it('does not claim duplicate-key inputs match', async () => {
  const client = { diff: vi.fn().mockResolvedValue({ status: 'unsupported', message: 'Cannot compare JSON with duplicate object keys reliably.', leftDuplicates: [], rightDuplicates: [{}] }), cancel: vi.fn() }
  render(<DiffPreview createClient={() => client} />)
  fireEvent.change(screen.getByLabelText('Left JSON input'), { target: { value: '{"a":1}' } })
  fireEvent.change(screen.getByLabelText('Right JSON input'), { target: { value: '{"a":1,"a":2}' } })
  fireEvent.click(screen.getByRole('button', { name: 'Compare JSON' }))
  expect(await screen.findByText(/Cannot compare JSON with duplicate object keys reliably/)).toBeInTheDocument()
  expect(screen.queryByText('No differences found.')).not.toBeInTheDocument()
})
