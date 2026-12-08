import { createJsonClient } from '../../src/workers/json-client.js'

const result = document.querySelector('#result')
const checks = []
const client = createJsonClient()

function assert(condition, message) {
  if (!condition) throw new Error(message)
  checks.push(message)
}

async function run() {
  const source = "{'n':9007199254740993,}"
  const repaired = await client.repair(source)
  assert(repaired.status === 'repaired', 'repair produced a candidate')
  assert(source === "{'n':9007199254740993,}", 'source remained unchanged')
  const verified = await client.submit(repaired.candidate)
  assert(verified.status === 'valid' && verified.output.includes('9007199254740993'), 'candidate validates without changing large integer')
  const original = client.submit('[1,2,3]')
  const latest = client.submit('{"current":true}')
  assert((await original).status === 'cancelled', 'previous worker cancelled')
  assert((await latest).output === '{"current":true}', 'newest result returned')
  const nested = '['.repeat(257) + '0' + ']'.repeat(257)
  const depthResult = await client.submit(nested)
  assert(depthResult.status === 'invalid' && depthResult.diagnostic.reason.includes('Maximum nesting depth'), 'deep input rejected at configured depth')
  const wide = `[${Array(50000).fill('0').join(',')}]`
  const wideResult = await client.submit(wide)
  assert(wideResult.status === 'valid' && wideResult.statistics.nodeCount === 50001, 'wide array preserved all values')
  const longTask = client.submit(`"${'x'.repeat(5 * 1024 * 1024)}"`)
  client.cancel()
  assert((await longTask).status === 'cancelled', 'explicit cancellation terminates worker')

  const timings = []
  for (const size of [1, 5, 10]) {
    const data = `"${'x'.repeat(size * 1024 * 1024 - 2)}"`
    const start = performance.now()
    const response = await client.submit(data)
    const elapsedMs = Math.round(performance.now() - start)
    assert(response.status === 'valid' && response.output.length === data.length, `${size} MiB string input processed`)
    timings.push({ sizeMiB: size, elapsedMs })
  }
  result.textContent = JSON.stringify({ status: 'PASS', checks, timings })
}

await run().catch((error) => {
  client.cancel()
  result.textContent = JSON.stringify({ status: 'FAIL', checks, error: error.message })
})
