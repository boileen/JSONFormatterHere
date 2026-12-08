import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { Workspace, WorkspacePanel, WorkspacePanels } from '../src/templates/Workspace.jsx'

afterEach(cleanup)

it('provides named workspace regions without inventing tool behavior', () => {
  render(
    <Workspace title="Example" description="Description" toolbar={<button>Action</button>} status={<span>Ready</span>}>
      <WorkspacePanels>
        <WorkspacePanel title="Input"><label>Source<textarea /></label></WorkspacePanel>
        <WorkspacePanel title="Output"><p>Result area</p></WorkspacePanel>
      </WorkspacePanels>
    </Workspace>,
  )
  expect(screen.getByRole('heading', { level: 1, name: 'Example' })).toBeInTheDocument()
  expect(screen.getByRole('group', { name: 'Example controls' })).toContainElement(screen.getByRole('button', { name: 'Action' }))
  expect(within(screen.getByRole('region', { name: 'Input' })).getByLabelText('Source')).toBeInTheDocument()
  expect(within(screen.getByRole('region', { name: 'Output' })).getByText('Result area')).toBeInTheDocument()
})

it('allows the panel divider to be moved by keyboard', () => {
  const onSplit = vi.fn()
  render(<WorkspacePanels split={50} onSplit={onSplit}><div>Input</div><div>Output</div></WorkspacePanels>)
  fireEvent.keyDown(screen.getByRole('separator', { name: 'Resize input and output panels' }), { key: 'ArrowRight' })
  expect(onSplit).toHaveBeenCalledWith(55)
})

it('switches between mobile panels without unmounting their contents', () => {
  render(<WorkspacePanels mobileSwitcher><WorkspacePanel title="Input JSON"><textarea aria-label="Source" defaultValue="sample" /></WorkspacePanel><WorkspacePanel title="Result"><p>Converted output</p></WorkspacePanel></WorkspacePanels>)
  const input = screen.getByRole('button', { name: 'Input' })
  const output = screen.getByRole('button', { name: 'Output' })
  expect(input).toHaveAttribute('aria-pressed', 'true')
  fireEvent.click(output)
  expect(output).toHaveAttribute('aria-pressed', 'true')
  expect(document.getElementById(output.getAttribute('aria-controls'))).toHaveClass('is-active')
  fireEvent.click(input)
  expect(screen.getByLabelText('Source')).toHaveValue('sample')
})
