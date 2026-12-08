import { spawn } from 'node:child_process'
import { mkdtemp } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'

const base = process.env.OPENCODE_TEST_TEMP || join(process.env.USERPROFILE || tmpdir(), 'AppData', 'Local', 'Temp', 'opencode')
const appOrigin = new URL(process.env.JFH_TEST_ORIGIN || 'http://127.0.0.1:4178').origin
const profile = await mkdtemp(join(base, 'jfh-firefox-bidi-'))
const browser = spawn(process.env.FIREFOX_PATH || 'C:\\Program Files\\Mozilla Firefox\\firefox.exe', [
  '--headless', '--profile', profile, '--remote-debugging-port', '0', 'about:blank',
], { stdio: ['ignore', 'pipe', 'pipe'] })
let socket

try {
  const endpoint = await new Promise((resolve, reject) => {
    let output = ''
    const timer = setTimeout(() => reject(new Error('Firefox BiDi startup timeout')), 20000)
    const onData = (chunk) => {
      output += chunk.toString()
      const match = output.match(/WebDriver BiDi listening on (ws:\/\/[^\s]+)/i)
      if (match) { clearTimeout(timer); resolve(match[1]) }
    }
    browser.stdout.on('data', onData)
    browser.stderr.on('data', onData)
    browser.once('error', reject)
    browser.once('exit', (code) => reject(new Error(`Firefox exited early (${code})`)))
  })
  socket = new WebSocket(`${endpoint.replace(/\/$/, '')}/session`)
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject })
  let id = 0
  const pending = new Map()
  socket.onmessage = ({ data }) => {
    const response = JSON.parse(data)
    if (!pending.has(response.id)) return
    const { resolve, reject } = pending.get(response.id)
    pending.delete(response.id)
    if (response.type === 'error') reject(new Error(response.message || response.error))
    else resolve(response.result)
  }
  function send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const current = ++id
      pending.set(current, { resolve, reject })
      socket.send(JSON.stringify({ id: current, method, params }))
    })
  }
  await send('session.new', { capabilities: {} })
  const { context } = await send('browsingContext.create', { type: 'tab' })
  await send('browsingContext.navigate', { context, url: 'http://127.0.0.1:4178/tests/browser/worker-check.html', wait: 'complete' })
  const deadline = Date.now() + 90000
  let text = ''
  while (Date.now() < deadline) {
    const result = await send('script.evaluate', { expression: 'document.querySelector("#result")?.textContent || "LOADING"', target: { context }, awaitPromise: true })
    text = result.result?.value || ''
    if (text.startsWith('{')) break
    await new Promise((resolve) => setTimeout(resolve, 500))
  }
  if (!text.startsWith('{')) throw new Error('Firefox worker check timed out')
  const report = JSON.parse(text)
  if (report.status !== 'PASS') throw new Error(`Firefox worker check failed: ${report.error}`)
  async function evaluate(expression) {
    const response = await send('script.evaluate', { expression, target: { context }, awaitPromise: true })
    if (response.type === 'exception') throw new Error(response.exceptionDetails?.text || 'Firefox script failed')
    return response.result?.value
  }
  async function waitFor(expression, label) {
    const until = Date.now() + 30000
    while (Date.now() < until) {
      if (await evaluate(expression)) return
      await new Promise((resolve) => setTimeout(resolve, 200))
    }
    throw new Error(`Firefox timed out: ${label}`)
  }
  await send('browsingContext.navigate', { context, url: `${appOrigin}/dev/json-formatter`, wait: 'complete' })
  await waitFor(`!!document.querySelector('[aria-label="JSON input"]')`, 'formatter preview')
  await evaluate(`Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === 'Load Sample').click()`)
  await waitFor(`document.querySelector('[aria-label="JSON output"]')?.textContent.includes('JSONFormatterHere')`, 'sample formatting')
  await evaluate(`Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === 'Tree').click()`)
  await waitFor(`!!document.querySelector('.tree-preview')`, 'tree view')
  await evaluate(`document.querySelector('[aria-label="Dark mode"]').click()`)
  if (!await evaluate(`document.querySelector('.app').dataset.theme === 'dark'`)) throw new Error('Firefox dark mode did not switch')
  report.checks.push('Firefox formatter loads, formats sample, opens tree and switches theme')
  console.log(JSON.stringify(report, null, 2))
  await send('session.end')
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
} finally {
  socket?.close()
  browser.kill()
  browser.stdout.destroy()
  browser.stderr.destroy()
  browser.unref()
}
await new Promise((resolve) => process.stdout.write('', resolve))
await new Promise((resolve) => process.stderr.write('', resolve))
process.exit(process.exitCode || 0)
