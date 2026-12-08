import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { ageBetween, dateDifference } from '../src/engines/calculators/dates.js'
import PercentageCalculatorPreview from '../src/tools/calculators/PercentageCalculatorPreview.jsx'
import ContrastCheckerPreview from '../src/tools/more/ContrastCheckerPreview.jsx'
import ColorPickerPreview from '../src/tools/more/ColorPickerPreview.jsx'
import QrGeneratorPreview from '../src/tools/more/QrGeneratorPreview.jsx'

vi.mock('qrcode', () => ({ default: { toDataURL: vi.fn() } }))
import QRCode from 'qrcode'
afterEach(() => { cleanup(); vi.clearAllMocks() })

it('calculates calendar ages and differences without daylight-saving drift', () => {
  expect(ageBetween('2024-01-31', '2024-02-29')).toEqual({ years: 0, months: 1, days: 0, totalDays: 29 })
  expect(ageBetween('2000-02-29', '2023-02-28')).toMatchObject({ years: 23, months: 0, days: 0 })
  expect(ageBetween('2024-03-01', '2024-02-29')).toHaveProperty('error')
  expect(dateDifference('2024-03-09', '2024-03-11').days).toBe(2)
  expect(dateDifference('2024-02-30', '2024-03-01')).toHaveProperty('error')
})

it('rejects blank percentage fields and clears the result on edit', () => {
  render(<PercentageCalculatorPreview />)
  fireEvent.click(screen.getAllByRole('button', { name: 'Calculate' })[0])
  expect(screen.getByText(/Enter valid numbers/)).toBeInTheDocument()
  fireEvent.change(screen.getByLabelText('Percent X'), { target: { value: '10' } })
  fireEvent.change(screen.getByLabelText('Value Y'), { target: { value: '200' } })
  fireEvent.click(screen.getAllByRole('button', { name: 'Calculate' })[0])
  expect(screen.getByText('20')).toBeInTheDocument()
  fireEvent.change(screen.getByLabelText('Value Y'), { target: { value: '300' } })
  expect(screen.queryByText('20')).not.toBeInTheDocument()
})

it('clears contrast results when a color changes', () => {
  render(<ContrastCheckerPreview />)
  fireEvent.change(screen.getByLabelText('Foreground'), { target: { value: '#000000' } })
  fireEvent.click(screen.getByRole('button', { name: 'Check Contrast' }))
  expect(screen.getByText(/21.00:1/)).toBeInTheDocument()
  fireEvent.change(screen.getByLabelText('Foreground'), { target: { value: '#ffffff' } })
  expect(screen.queryByText(/21.00:1/)).not.toBeInTheDocument()
})

it('does not display or copy a fallback color for invalid hex input', () => {
  render(<ColorPickerPreview />)
  fireEvent.change(screen.getByLabelText('Hex'), { target: { value: 'invalid' } })
  expect(screen.getByText(/Enter a valid 3- or 6-digit hex/)).toBeInTheDocument()
  expect(screen.queryAllByRole('button', { name: 'Copy' })).toHaveLength(0)
})

it('ignores QR generation completed after the input changes', async () => {
  let finish
  QRCode.toDataURL.mockReturnValue(new Promise((resolve) => { finish = resolve }))
  render(<QrGeneratorPreview />)
  fireEvent.click(screen.getByRole('button', { name: 'Generate QR' }))
  fireEvent.change(screen.getByLabelText('Text or URL'), { target: { value: 'new content' } })
  finish('data:image/png;base64,b2xk')
  await waitFor(() => expect(screen.getByRole('button', { name: 'Download PNG' })).toBeDisabled())
  expect(screen.queryByAltText('Generated QR code preview')).not.toBeInTheDocument()
})
