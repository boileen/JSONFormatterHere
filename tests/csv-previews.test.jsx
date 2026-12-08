import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
vi.mock('../src/components/CodeEditor.jsx', () => ({ default: ({ label, value, onChange, readOnly }) => <textarea aria-label={label} value={value} readOnly={readOnly} onChange={(event) => onChange?.(event.target.value)} /> }))
import JsonToCsvPreview from '../src/tools/converters/JsonToCsvPreview.jsx'
import CsvToJsonPreview from '../src/tools/converters/CsvToJsonPreview.jsx'

afterEach(cleanup)

it('keeps CSV output current and preserves large JSON numbers', async () => {
  render(<JsonToCsvPreview />)
  fireEvent.change(screen.getByRole('textbox', { name: 'JSON input' }), { target: { value: '[{"n":9007199254740993}]' } })
  fireEvent.click(screen.getByRole('button', { name: 'Convert to CSV' }))
  expect(screen.getByRole('textbox', { name: 'CSV output' })).toHaveValue('n\n9007199254740993')
  expect(screen.getByRole('button', { name: 'Download' })).toBeEnabled()
  fireEvent.change(screen.getByRole('textbox', { name: 'JSON input' }), { target: { value: '[' } })
  expect(screen.getByRole('textbox', { name: 'CSV output' })).toHaveValue('')
  expect(screen.getByRole('button', { name: 'Download' })).toBeDisabled()
  fireEvent.click(screen.getByRole('button', { name: 'Convert to CSV' }))
  expect(await screen.findByText(/Input must be valid JSON/)).toBeInTheDocument()
})

it('reports inconsistent CSV rows instead of exporting partial data', async () => {
  render(<CsvToJsonPreview />)
  fireEvent.change(screen.getByRole('textbox', { name: 'CSV input' }), { target: { value: 'a,b\n1,2,3' } })
  fireEvent.click(screen.getByRole('button', { name: 'Convert to JSON' }))
  await waitFor(() => expect(screen.getByText(/CSV row 2 has 3 fields/)).toBeInTheDocument())
  expect(screen.getByRole('button', { name: 'Copy Output' })).toBeDisabled()
})
