import { describe, expect, it } from 'vitest'
import { editorOffset } from '../src/components/CodeEditor.jsx'

describe('editor diagnostic offsets', () => {
  it('maps original CRLF and CR offsets to normalized editor text', () => {
    const source = '{\r\n"a":1,\r"b":@}'
    expect(editorOffset(source, source.indexOf('@'))).toBe(source.replace(/\r\n|\r/g, '\n').indexOf('@'))
  })
  it('clamps positions outside the source', () => {
    expect(editorOffset('a\r\nb', -5)).toBe(0)
    expect(editorOffset('a\r\nb', 100)).toBe(3)
  })
})
