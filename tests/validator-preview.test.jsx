import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
vi.mock('../src/components/CodeEditor.jsx', () => ({ default: ({ label, value, onChange, readOnly }) => <textarea aria-label={label} value={value} readOnly={readOnly} onChange={(event) => onChange?.(event.target.value)} /> }))
import ValidatorPreview from '../src/tools/json/ValidatorPreview.jsx'

afterEach(cleanup)

it('validates JSON and shows a readable valid result', async () => {
  const client = { submit: vi.fn().mockResolvedValue({ status: 'valid', output: '{\n  "a": 1\n}', statistics: { inputBytes: 7, outputBytes: 10, inputLines: 1, outputLines: 3, nodeCount: 2, maxDepth: 1 } }), cancel: vi.fn() }
  render(<ValidatorPreview createClient={() => client} />)
  fireEvent.change(screen.getByLabelText('JSON input'), { target: { value: '{"a":1}' } })
  fireEvent.click(screen.getByRole('button', { name: 'Validate JSON' }))
  await waitFor(() => expect(screen.getByText('Valid JSON.')).toBeInTheDocument())
  expect(screen.getByLabelText('Validated JSON output')).toHaveValue('{\n  "a": 1\n}')
  expect(screen.getByLabelText('JSON statistics')).toHaveTextContent('Nodes: 2')
})

it('shows invalid JSON details and preserves input', async () => {
  const client = { submit: vi.fn().mockResolvedValue({ status: 'invalid', diagnostic: { reason: 'Unexpected token', line: 1, column: 2, offset: 1 } }), cancel: vi.fn() }
  render(<ValidatorPreview createClient={() => client} />)
  fireEvent.change(screen.getByLabelText('JSON input'), { target: { value: '{,' } })
  fireEvent.click(screen.getByRole('button', { name: 'Validate JSON' }))
  await waitFor(() => expect(screen.getByText(/Invalid JSON: Unexpected token at line 1, column 2/)).toBeInTheDocument())
  expect(screen.getByLabelText('JSON input')).toHaveValue('{,')
  expect(screen.getByLabelText('Validated JSON output')).toHaveValue('')
})
