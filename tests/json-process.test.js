import { describe, expect, it } from 'vitest'
import { processJson } from '../src/engines/json/process.js'
import { createJsonClient } from '../src/workers/json-client.js'
import { runJsonTask } from '../src/workers/json-tasks.js'

describe('JSON processing foundation', () => {
  it('reports UTF-8 bytes, lines, value nodes and root-zero depth', () => {
    const result = processJson('{\r\n"é": [1, null], "é": {}}', { indent: '  ' })
    expect(result.status).toBe('valid')
    expect(result.statistics).toEqual({ inputBytes: 29, outputBytes: 45, inputLines: 2, outputLines: 7, nodeCount: 5, maxDepth: 2 })
    expect(result.duplicates).toHaveLength(1)
  })

  it('treats whitespace as neutral and reports errors without stale output', () => {
    expect(processJson(' \n')).toEqual({ status: 'empty' })
    const result = processJson('[1,]')
    expect(result.status).toBe('invalid')
    expect(result.diagnostic).toMatchObject({ line: 1, column: 4 })
    expect(result).not.toHaveProperty('output')
  })

  it('terminates old work and ignores late results', async () => {
    const workers = []
    const client = createJsonClient(() => {
      const worker = { postMessage(message) { this.message = message }, terminate() { this.terminated = true } }
      workers.push(worker)
      return worker
    })
    const first = client.submit('1')
    const second = client.submit('2')
    expect(await first).toEqual({ status: 'cancelled' })
    expect(workers[0].terminated).toBe(true)
    workers[0].onmessage({ data: { revision: workers[0].message.revision, result: { status: 'valid', output: '1' } } })
    workers[1].onmessage({ data: { revision: workers[1].message.revision, result: { status: 'valid', output: '2' } } })
    expect(await second).toEqual({ status: 'valid', output: '2' })
    expect(workers[1].terminated).toBe(true)
  })

  it('resolves explicit cancellation and worker startup failures', async () => {
    const client = createJsonClient(() => ({ postMessage() {}, terminate() {} }))
    const pending = client.submit('{}')
    client.cancel()
    expect(await pending).toEqual({ status: 'cancelled' })
    expect(await createJsonClient(() => { throw new Error('private') }).submit('{}')).toEqual({ status: 'error', message: 'Unable to start JSON processing.' })
  })

  it('routes repair tasks to a validated candidate and rejects unknown operations', async () => {
    const result = await runJsonTask({ operation: 'repair', source: "{'a':1,}" })
    expect(result.status).toBe('repaired')
    expect(result.candidate).toBe('{"a":1}')
    await expect(runJsonTask({ operation: 'unknown', source: '{}' })).rejects.toThrow('Unsupported operation')
  })

  it('limits tree previews without truncating the data', async () => {
    expect((await runJsonTask({ operation: 'tree', source: '{"a":1,"a":2}' })).root.members).toHaveLength(2)
    expect((await runJsonTask({ operation: 'tree', source: `[${Array(25000).fill('0').join(',')}]` })).status).toBe('unsupported')
    expect((await runJsonTask({ operation: 'tree', source: `"${'x'.repeat(5 * 1024 * 1024)}"` })).status).toBe('unsupported')
  })

  it('cancels an older repair when a newer task starts', async () => {
    const workers = []
    const client = createJsonClient(() => {
      const worker = { postMessage(message) { this.message = message }, terminate() { this.terminated = true } }
      workers.push(worker)
      return worker
    })
    const repair = client.repair("{'a':1}")
    expect(workers[0].message.operation).toBe('repair')
    const next = client.submit('{}')
    expect(await repair).toEqual({ status: 'cancelled' })
    workers[0].onmessage({ data: { revision: workers[0].message.revision, result: { status: 'repaired' } } })
    workers[1].onmessage({ data: { revision: workers[1].message.revision, result: { status: 'valid' } } })
    expect(await next).toEqual({ status: 'valid' })
  })
})
