import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
const { toBlob, writer } = vi.hoisted(() => ({ toBlob: vi.fn(), writer: vi.fn() }))
vi.mock('write-excel-file/browser', () => ({ default: writer }))
vi.mock('../src/components/CodeEditor.jsx', () => ({ default: ({ label, value, onChange }) => <textarea aria-label={label} value={value} onChange={(event) => onChange?.(event.target.value)} /> }))
import JsonToExcelPreview from '../src/tools/converters/JsonToExcelPreview.jsx'
import { jsonToSheetData } from '../src/engines/converters/excel.js'

afterEach(() => { cleanup(); vi.restoreAllMocks(); writer.mockReset(); toBlob.mockReset() })

it('preserves numeric text and rejects ambiguous or empty data', () => {
  expect(jsonToSheetData('[{"n":9007199254740993,"nested":{"n":1.00},"ok":true}]')).toEqual([
    ['n', 'nested', 'ok'], ['9007199254740993', '{"n":1.00}', true],
  ])
  expect(() => jsonToSheetData('[{"a":1,"a":2}]')).toThrow(/duplicate/)
  expect(() => jsonToSheetData('[]')).toThrow(/empty/)
})

it('does not download an outdated workbook when input changes while creating it', async () => {
  let finish
  toBlob.mockReturnValue(new Promise((resolve) => { finish = resolve }))
  writer.mockReturnValue({ toBlob })
  const createUrl = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:test')
  render(<JsonToExcelPreview />)
  const input = screen.getByRole('textbox', { name: 'JSON input' })
  fireEvent.change(input, { target: { value: '[{"n":1}]' } })
  fireEvent.click(screen.getByRole('button', { name: 'Convert & Download XLSX' }))
  expect(writer).toHaveBeenCalledWith([['n'], ['1']])
  fireEvent.change(input, { target: { value: '[{"n":2}]' } })
  finish(new Blob(['old workbook']))
  await waitFor(() => expect(screen.getByRole('button', { name: 'Convert & Download XLSX' })).toBeEnabled())
  expect(createUrl).not.toHaveBeenCalled()
  expect(screen.queryByText('Excel file download started.')).not.toBeInTheDocument()
})
