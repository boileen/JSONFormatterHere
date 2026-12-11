import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import App from '../src/App.jsx'
import { MemoryRouter } from 'react-router-dom'

afterEach(cleanup)

function renderApp(path = '/') {
  return render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)
}

describe('app shell', () => {
  it('shows the released app shell on the home route', () => {
    renderApp()

    expect(screen.getByRole('link', { name: /JSONFormatterHere/i })).toBeInTheDocument()
    expect(screen.queryByText('The toolbox is being built.')).not.toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: 'Blog' }).length).toBeGreaterThan(0)
  })

  it('switches between light and dark', () => {
    const { container } = renderApp('/all-tools')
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
      renderApp('/all-tools')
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

  it('renders category directories with released tools', () => {
    renderApp('/json-tools')
    expect(screen.getByRole('heading', { level: 1, name: 'JSON Tools' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'JSON Repair' })).toBeInTheDocument()
    expect(screen.queryByText('No tools have been released yet.')).not.toBeInTheDocument()
  })

  it('shows a not-found page for unknown routes', () => {
    renderApp('/not-a-real-route')
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument()
  })

  it.each([
    ['/privacy-policy', 'Privacy Policy'],
    ['/terms-and-conditions', 'Terms and Conditions'],
    ['/about', 'About JSONFormatterHere'],
    ['/contact', 'Contact'],
  ])('renders the information page at %s', (path, title) => {
    renderApp(path)
    expect(screen.getByRole('heading', { level: 1, name: title })).toBeInTheDocument()
    expect(within(screen.getByRole('navigation', { name: 'Footer' })).getByRole('link', { name: 'Privacy Policy' })).toHaveAttribute('href', '/privacy-policy')
  })
})
