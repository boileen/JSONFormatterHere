import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import App from '../src/App.jsx'
import { MemoryRouter } from 'react-router-dom'

afterEach(cleanup)

function renderApp(path = '/') {
  return render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)
}

describe('development foundation', () => {
  it('identifies the site and clearly states that the tools are not ready', () => {
    renderApp()

    expect(screen.getByRole('link', { name: /JSONFormatterHere/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('The toolbox is being built.')
    expect(screen.getByText(/tools will appear here once/i)).toBeInTheDocument()
  })

  it('switches between light and dark', () => {
    const { container } = renderApp()
    const app = container.querySelector('.app')

    expect(app).toHaveAttribute('data-theme', 'light')
    fireEvent.click(screen.getByRole('button', { name: 'Dark mode' }))
    expect(app).toHaveAttribute('data-theme', 'dark')
    fireEvent.click(screen.getByRole('button', { name: 'Light mode' }))
    expect(app).toHaveAttribute('data-theme', 'light')
  })

  it('opens search and closes it with focus returned to the trigger', () => {
    const originalShow = HTMLDialogElement.prototype.showModal
    const originalClose = HTMLDialogElement.prototype.close
    HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', '') }
    HTMLDialogElement.prototype.close = function () {
      this.removeAttribute('open')
      this.dispatchEvent(new Event('close'))
    }

    try {
      renderApp()
      const trigger = screen.getByRole('button', { name: /search tools/i })
      trigger.focus()
      fireEvent.click(trigger)
      expect(screen.getByRole('dialog')).toBeInTheDocument()
      expect(screen.getByLabelText('Search released tools')).toBeInTheDocument()
      fireEvent.click(screen.getByRole('button', { name: 'Close' }))
      expect(trigger).toHaveFocus()
    } finally {
      HTMLDialogElement.prototype.showModal = originalShow
      HTMLDialogElement.prototype.close = originalClose
    }
  })

  it('renders category directories without exposing planned tools', () => {
    renderApp('/json-tools')
    expect(screen.getByRole('heading', { level: 1, name: 'JSON Tools' })).toBeInTheDocument()
    expect(within(screen.getByRole('main')).getByText('No tools have been released yet.')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'JSON Repair' })).not.toBeInTheDocument()
  })

  it('shows a not-found page for unfinished and unknown routes', () => {
    renderApp('/json-repair')
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument()
  })
})
