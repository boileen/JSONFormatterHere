import { useEffect, useRef } from 'react'
import { EditorState, Transaction } from '@codemirror/state'
import { EditorView, keymap, lineNumbers, highlightActiveLineGutter } from '@codemirror/view'
import { defaultKeymap, history, historyKeymap } from '@codemirror/commands'
import { HighlightStyle, foldGutter, foldKeymap, indentOnInput, syntaxHighlighting } from '@codemirror/language'
import { json } from '@codemirror/lang-json'
import { highlightSelectionMatches, searchKeymap } from '@codemirror/search'
import { lintGutter, setDiagnostics } from '@codemirror/lint'
import { tags } from '@lezer/highlight'

const jsonHighlight = HighlightStyle.define([
  { tag: tags.propertyName, class: 'syntax-property' },
  { tag: tags.string, class: 'syntax-string' },
  { tag: tags.number, class: 'syntax-number' },
  { tag: [tags.bool, tags.null], class: 'syntax-atom' },
])

// CodeMirror normalizes line breaks internally, while parser offsets refer to
// the original source, which may contain CRLF or standalone CR characters.
export function editorOffset(source, offset) {
  return source.slice(0, Math.max(0, Math.min(offset, source.length))).replace(/\r\n|\r/g, '\n').length
}

export default function CodeEditor({ value, onChange, label, readOnly = false, diagnostic = null }) {
  const host = useRef(null)
  const editor = useRef(null)
  const onChangeRef = useRef(onChange)
  const syncing = useRef(false)
  onChangeRef.current = onChange

  useEffect(() => {
    const extensions = [
      lineNumbers(), highlightActiveLineGutter(), history(), foldGutter(), indentOnInput(),
      syntaxHighlighting(jsonHighlight), json(),
      highlightSelectionMatches(), lintGutter(),
      keymap.of([...defaultKeymap, ...historyKeymap, ...foldKeymap, ...searchKeymap]),
      EditorState.readOnly.of(readOnly), EditorView.editable.of(!readOnly),
      EditorView.contentAttributes.of({ 'aria-label': label, 'aria-multiline': 'true', spellcheck: 'false' }),
      EditorView.updateListener.of((update) => {
        if (update.docChanged && !syncing.current) onChangeRef.current?.(update.state.doc.toString())
      }),
    ]
    const view = new EditorView({ state: EditorState.create({ doc: value, extensions }), parent: host.current })
    view.scrollDOM.tabIndex = 0
    view.scrollDOM.setAttribute('role', 'region')
    view.scrollDOM.setAttribute('aria-label', `${label} scroll area`)
    editor.current = view
    return () => { editor.current = null; view.destroy() }
  }, [label, readOnly])

  useEffect(() => {
    const view = editor.current
    if (!view || view.state.doc.toString() === value) return
    syncing.current = true
    try {
      view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: value }, annotations: Transaction.addToHistory.of(false) })
    } finally { syncing.current = false }
  }, [value])

  useEffect(() => {
    const view = editor.current
    if (!view) return
    const position = diagnostic ? Math.min(editorOffset(value, diagnostic.offset), view.state.doc.length) : 0
    view.dispatch(setDiagnostics(view.state, diagnostic ? [{ from: position, to: Math.min(position + 1, view.state.doc.length), severity: 'error', message: diagnostic.reason }] : []))
  }, [diagnostic, value])

  return <div ref={host} className="code-editor" />
}
