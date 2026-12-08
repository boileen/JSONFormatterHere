import { spawn } from 'node:child_process'
import { mkdtemp } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'

const executable = process.env.EDGE_PATH || 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
const profile = await mkdtemp(join(process.env.TEMP || tmpdir(), 'jfh-browser-'))
const browser = spawn(executable, [
  '--headless', '--disable-gpu', '--no-first-run', '--remote-debugging-port=0',
  `--user-data-dir=${profile}`, 'about:blank',
], { stdio: ['ignore', 'ignore', 'pipe'] })

let stderr = ''
try {
  const endpoint = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Edge did not start its debugging endpoint')), 20000)
    browser.stderr.on('data', (chunk) => {
      stderr += chunk.toString()
      const match = stderr.match(/DevTools listening on (ws:\/\/[^\s]+)/)
      if (match) { clearTimeout(timer); resolve(match[1]) }
    })
    browser.once('error', reject)
    browser.once('exit', (code) => reject(new Error(`Edge exited early (${code})`)))
  })
  const address = new URL(endpoint)
  const target = await fetch(`http://${address.host}/json/new?${encodeURIComponent('http://127.0.0.1:4178/tests/browser/worker-check.html')}`, { method: 'PUT' }).then((response) => response.json())
  const socket = new WebSocket(target.webSocketDebuggerUrl)
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject })
  let id = 0
  const pending = new Map()
  socket.onmessage = (event) => {
    const message = JSON.parse(event.data)
    if (message.id && pending.has(message.id)) {
      const { resolve, reject } = pending.get(message.id)
      pending.delete(message.id)
      if (message.error) reject(new Error(message.error.message))
      else resolve(message.result)
    }
  }
  function evaluate(expression) {
    return new Promise((resolve, reject) => {
      const command = ++id
      pending.set(command, { resolve, reject })
      socket.send(JSON.stringify({ id: command, method: 'Runtime.evaluate', params: { expression, returnByValue: true } }))
    })
  }
  const deadline = Date.now() + 90000
  let text = ''
  while (Date.now() < deadline) {
    const response = await evaluate('document.querySelector("#result")?.textContent || "LOADING"')
    text = response.result?.value || ''
    if (text.startsWith('{')) break
    await new Promise((resolve) => setTimeout(resolve, 500))
  }
  socket.close()
  if (!text.startsWith('{')) throw new Error('Browser check did not finish within 90 seconds')
  const report = JSON.parse(text)
  console.log(JSON.stringify(report, null, 2))
  if (report.status !== 'PASS') process.exitCode = 1
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
} finally {
  browser.kill()
}
