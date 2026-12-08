import { describe, expect, it } from 'vitest'
import { processStringMode } from '../src/engines/json/string-mode.js'

describe('JSON string modes', () => {
  it('escapes text including empty strings and Unicode', () => {
    expect(processStringMode('', 'escape')).toEqual({ status: 'valid', output: '""', outputType: 'json' })
    expect(processStringMode('hello\n😀"', 'escape').output).toBe('"hello\\n😀\\""')
  })
  it('unescapes only a valid JSON string literal', () => {
    expect(processStringMode('""', 'unescape')).toEqual({ status: 'valid', output: '', outputType: 'text' })
    expect(processStringMode('"hi\\n😀"', 'unescape').output).toBe('hi\n😀')
    expect(processStringMode('null', 'unescape').status).toBe('invalid')
    expect(processStringMode('"\\u12xx"', 'unescape').status).toBe('invalid')
  })
})
