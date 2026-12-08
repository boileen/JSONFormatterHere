import { describe, expect, it } from 'vitest'
import { csvToJson, jsonToCsv } from '../src/engines/converters/csv.js'
import { jsonToXml, xmlToJson } from '../src/engines/converters/xml.js'
import { jsonToYaml, yamlToJson } from '../src/engines/converters/yaml.js'

describe('CSV converters', () => {
  it('converts JSON array of objects to CSV and back', () => {
    const csv = jsonToCsv('[{"name":"Alice","age":30},{"name":"Bob","age":25}]')
    expect(csv.status).toBe('valid')
    expect(csv.output).toContain('name,age')
    const json = csvToJson(csv.output)
    expect(json.status).toBe('valid')
    expect(JSON.parse(json.output)[0].name).toBe('Alice')
  })

  it('rejects non-array JSON for CSV', () => {
    expect(() => jsonToCsv('{"a":1}')).toThrow(/top-level array/)
  })

  it('preserves large numbers, numeric spelling and nested JSON without rounding', () => {
    const result = jsonToCsv('[{"n":9007199254740993,"fraction":1.00,"nested":{"n":9007199254740993}}]')
    expect(result.output).toContain('9007199254740993,1.00,')
    expect(result.output).toContain('9007199254740993}')
    expect(() => jsonToCsv('[{"a":1,"a":2}]')).toThrow(/duplicate object keys/)
  })

  it('preserves quoted commas, newlines, quotes, and special headers', () => {
    const result = csvToJson('__proto__,text\r\nvalue,"line 1,\nline ""2"""')
    expect(JSON.parse(result.output)).toEqual([{ ['__proto__']: 'value', text: 'line 1,\nline "2"' }])
    expect(csvToJson('""', { headers: false }).value).toEqual([['']])
  })

  it('rejects malformed fields and inconsistent row widths instead of losing values', () => {
    expect(() => csvToJson('a,b\n1,2,3')).toThrow(/row 2 has 3 fields/)
    expect(() => csvToJson('a,b\n1')).toThrow(/row 2 has 1 fields/)
    expect(() => csvToJson('a\nhello"world"')).toThrow(/Unexpected quote/)
    expect(() => csvToJson('a\n"hello"world')).toThrow(/after closing CSV quote/)
    expect(() => csvToJson('a\n"hello')).toThrow(/Unclosed/)
  })
})

describe('XML converters', () => {
  it('converts JSON to XML and back', () => {
    const xml = jsonToXml('{"person":{"name":"Alice","age":30}}')
    expect(xml.status).toBe('valid')
    expect(xml.output).toContain('<name>Alice</name>')
    const json = xmlToJson(xml.output)
    expect(json.status).toBe('valid')
    expect(JSON.parse(json.output).root.person.name).toBe('Alice')
  })

  it('rejects invalid XML', () => {
    expect(() => xmlToJson('<root>')).toThrow(/Invalid XML/)
  })

  it('preserves numeric text and array container names in JSON to XML', () => {
    const result = jsonToXml('{"values":[9007199254740993,1.00]}')
    expect(result.output).toContain('<values><item>9007199254740993</item><item>1.00</item></values>')
    expect(() => jsonToXml('{"bad key":1}')).toThrow(/Invalid XML element name/)
    expect(() => jsonToXml('{"a":1,"a":2}')).toThrow(/duplicate/)
    expect(() => jsonToXml('{"a":"\\u0000"}')).toThrow(/not allowed/)
  })

  it('rejects unsupported XML structures instead of silently discarding them', () => {
    expect(() => xmlToJson('<root id="1"/>')).toThrow(/attributes/)
    expect(() => xmlToJson('<root>hello <b>world</b></root>')).toThrow(/Mixed XML/)
    expect(() => xmlToJson('<root xmlns="urn:test"/>')).toThrow(/attributes|namespaces/)
    expect(() => xmlToJson('<!DOCTYPE root><root/>')).toThrow(/document types/)
    expect(JSON.parse(xmlToJson('<root><value>9007199254740993</value></root>').output).root.value).toBe('9007199254740993')
    expect(JSON.parse(xmlToJson('<root><x><item>1</item></x><y>ok</y><x><item>2</item></x></root>').output).root.x).toEqual([['1'], ['2']])
    expect(JSON.parse(xmlToJson('<root><name>A</name><name>B</name></root>').output).root).toEqual({ name: ['A', 'B'] })
  })
})

describe('YAML converters', () => {
  it('converts JSON to YAML and back', () => {
    const yaml = jsonToYaml('{"name":"Alice","age":30}')
    expect(yaml.status).toBe('valid')
    expect(yaml.output).toContain('name: Alice')
    const json = yamlToJson(yaml.output)
    expect(json.status).toBe('valid')
    expect(JSON.parse(json.output).age).toBe(30)
  })

  it('rejects duplicate JSON keys and numbers that would be rounded', () => {
    expect(() => jsonToYaml('{"x":1,"x":2}')).toThrow(/duplicate/)
    expect(() => jsonToYaml('{"n":9007199254740993}')).toThrow(/precision/)
    expect(jsonToYaml('{"n":1.00}').status).toBe('valid')
  })

  it('rejects unsafe numbers and non-string keys in YAML', () => {
    expect(() => yamlToJson('n: 9007199254740993')).toThrow(/number/)
    expect(() => yamlToJson('n: .inf')).toThrow(/number/)
    expect(() => yamlToJson('true: value')).toThrow(/string YAML mapping keys/)
    expect(() => yamlToJson('a: 1\na: 2')).toThrow()
    expect(yamlToJson('n: 1.00').value.n).toBe(1)
  })
})
