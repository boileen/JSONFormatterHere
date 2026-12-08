import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
vi.mock('../src/components/CodeEditor.jsx', () => ({ default: ({ label, value, onChange, readOnly }) => <textarea aria-label={label} value={value} readOnly={readOnly} onChange={(event) => onChange?.(event.target.value)} /> }))
import HashGeneratorPreview from '../src/tools/developer/HashGeneratorPreview.jsx'
import UnixTimestampPreview from '../src/tools/developer/UnixTimestampPreview.jsx'

afterEach(() => { cleanup(); vi.restoreAllMocks() })

it('ignores an old hash after the input is edited', async () => {
  let finish
  vi.spyOn(crypto.subtle, 'digest').mockReturnValue(new Promise((resolve) => { finish = resolve }))
  render(<HashGeneratorPreview />)
  fireEvent.change(screen.getByRole('textbox', { name: 'Text input' }), { target: { value: 'old' } })
  fireEvent.click(screen.getByRole('button', { name: 'Generate Hash' }))
  fireEvent.change(screen.getByRole('textbox', { name: 'Text input' }), { target: { value: 'new' } })
  finish(new Uint8Array([1, 2]).buffer)
  await waitFor(() => expect(screen.getByRole('button', { name: 'Copy Hash' })).toBeDisabled())
  expect(screen.getByRole('textbox', { name: 'Hash output' })).toHaveValue('')
})

it('converts explicit milliseconds and clears the result on edit', () => {
  render(<UnixTimestampPreview />)
  fireEvent.change(screen.getByLabelText('Unix timestamp'), { target: { value: '1000' } })
  fireEvent.change(screen.getByLabelText('Unit'), { target: { value: 'milliseconds' } })
  fireEvent.click(screen.getByRole('button', { name: 'Convert Timestamp' }))
  expect(screen.getByText(/1970-01-01T00:00:01.000Z/)).toBeInTheDocument()
  fireEvent.change(screen.getByLabelText('Unix timestamp'), { target: { value: '2000' } })
  expect(screen.queryByText(/1970-01-01T00:00:01.000Z/)).not.toBeInTheDocument()
})
