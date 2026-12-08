import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
vi.mock('../src/components/CodeEditor.jsx', () => ({ default: ({ label, value, onChange, readOnly }) => <textarea aria-label={label} value={value} readOnly={readOnly} onChange={(event) => onChange?.(event.target.value)} /> }))
import RepairPreview from '../src/tools/json/RepairPreview.jsx'

afterEach(cleanup)

it('shows a repair candidate and keeps the original input', async () => {
  const client = { repair: vi.fn().mockResolvedValue({ status: 'repaired', candidate: '{\n  "a": 1\n}', changes: [{ start: 1, end: 2, removed: "'", inserted: '"' }] }), cancel: vi.fn() }
  render(<RepairPreview createClient={() => client} />)
  fireEvent.change(screen.getByLabelText('Original JSON input'), { target: { value: "{'a':1}" } })
  fireEvent.click(screen.getByRole('button', { name: 'Repair JSON' }))
  await waitFor(() => expect(screen.getByText(/Repair candidate generated/)).toBeInTheDocument())
  expect(screen.getByLabelText('Original JSON input')).toHaveValue("{'a':1}")
  expect(screen.getByLabelText('Repair candidate output')).toHaveValue('{\n  "a": 1\n}')
  expect(screen.getByText(/Review proposed text changes/)).toBeInTheDocument()
})

it('shows an unrepairable message', async () => {
  const client = { repair: vi.fn().mockResolvedValue({ status: 'unrepairable', message: 'Unable to repair this JSON safely.' }), cancel: vi.fn() }
  render(<RepairPreview createClient={() => client} />)
  fireEvent.change(screen.getByLabelText('Original JSON input'), { target: { value: '{' } })
  fireEvent.click(screen.getByRole('button', { name: 'Repair JSON' }))
  await waitFor(() => expect(screen.getByText('Unable to repair this JSON safely.')).toBeInTheDocument())
})
