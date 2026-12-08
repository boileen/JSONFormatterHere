import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import CategoryNavigation from '../src/components/CategoryNavigation.jsx'

afterEach(cleanup)

it('keeps category links separate from accessible menus and hides planned tools', () => {
  render(<MemoryRouter><CategoryNavigation /></MemoryRouter>)
  expect(screen.getByRole('link', { name: 'JSON Tools' })).toHaveAttribute('href', '/json-tools')
  const trigger = screen.getByRole('button', { name: 'Open JSON Tools menu' })
  fireEvent.click(trigger)
  expect(screen.getByRole('button', { name: 'Close JSON Tools menu' })).toHaveAttribute('aria-expanded', 'true')
  expect(screen.getByText('No tools have been released yet.')).toBeInTheDocument()
  expect(screen.queryByRole('link', { name: 'JSON Repair' })).not.toBeInTheDocument()
  fireEvent.keyDown(document, { key: 'Escape' })
  expect(screen.getByRole('button', { name: 'Open JSON Tools menu' })).toHaveFocus()
})
