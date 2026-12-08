import { spawn } from 'node:child_process'
import { mkdtemp, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { tools } from '../../src/registry/tools.js'

const base = process.env.OPENCODE_TEST_TEMP || join(process.env.USERPROFILE || tmpdir(), 'AppData', 'Local', 'Temp', 'opencode')
const appOrigin = new URL(process.env.JFH_TEST_ORIGIN || 'http://127.0.0.1:4178').origin
const workspace = await mkdtemp(join(base, 'jfh-ui-'))
const inputPath = join(workspace, 'sample.json')
const badPath = join(workspace, 'wrong.txt')
const bigPath = join(workspace, 'large.json')
const crlfPath = join(workspace, 'crlf.json')
await writeFile(inputPath, '{"id":9007199254740993}')
await writeFile(badPath, 'not json')
await writeFile(bigPath, 'x'.repeat(5 * 1024 * 1024 + 1))
await writeFile(crlfPath, '{\r\n"a": 1,\r\n"b": @\r\n}')
const browser = spawn(process.env.EDGE_PATH || 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', [
  '--headless', '--disable-gpu', '--no-first-run', '--remote-debugging-port=0', `--user-data-dir=${join(workspace, 'profile')}`, 'about:blank',
], { stdio: ['ignore', 'ignore', 'pipe'] })

let socket
try {
  const endpoint = await new Promise((resolve, reject) => {
    let text = ''
    const timer = setTimeout(() => reject(new Error('Edge startup timeout')), 20000)
    browser.stderr.on('data', (chunk) => {
      text += chunk.toString()
      const match = text.match(/DevTools listening on (ws:\/\/[^\s]+)/)
      if (match) { clearTimeout(timer); resolve(match[1]) }
    })
    browser.once('error', reject)
  })
  const host = new URL(endpoint).host
  const target = await fetch(`http://${host}/json/new?about:blank`, { method: 'PUT' }).then((response) => response.json())
  socket = new WebSocket(target.webSocketDebuggerUrl)
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject })
  let id = 0
  const pending = new Map()
  const requests = []
  const socketFrames = []
  socket.onmessage = ({ data }) => {
    const response = JSON.parse(data)
    if (response.method === 'Network.requestWillBeSent') requests.push(response.params.request)
    if (response.method === 'Network.webSocketFrameSent') socketFrames.push(response.params.response.payloadData)
    if (!pending.has(response.id)) return
    const { resolve, reject } = pending.get(response.id)
    pending.delete(response.id)
    if (response.error) reject(new Error(response.error.message))
    else resolve(response.result)
  }
  function send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const current = ++id
      pending.set(current, { resolve, reject })
      socket.send(JSON.stringify({ id: current, method, params }))
    })
  }
  async function evaluate(expression) {
    const response = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true, userGesture: true })
    if (response.exceptionDetails) throw new Error(response.exceptionDetails.text)
    return response.result.value
  }
  async function waitFor(expression, label) {
    const deadline = Date.now() + 20000
    while (Date.now() < deadline) {
      if (await evaluate(expression)) return
      await new Promise((resolve) => setTimeout(resolve, 100))
    }
    throw new Error(`Timed out: ${label}`)
  }
  function assert(condition, label) { if (!condition) throw new Error(label); checks.push(label) }
  const checks = []
  await send('Network.enable')
  await send('Page.enable')
  await send('Page.addScriptToEvaluateOnNewDocument', { source: "window.__jfhCspViolations = []; addEventListener('securitypolicyviolation', event => window.__jfhCspViolations.push(event.violatedDirective));" })
  await send('Browser.grantPermissions', { origin: appOrigin, permissions: ['clipboardReadWrite', 'clipboardSanitizedWrite'] })
  await send('Page.navigate', { url: `${appOrigin}/dev/json-formatter` })
  await send('Page.bringToFront')
  await waitFor('!!document.querySelector(\'[aria-label="JSON input"]\')', 'preview loads')
  async function auditAccessibility(label) {
    const result = await evaluate(`axe.run(document, {runOnly: {type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']}}).then(r => r.violations.map(v => ({id:v.id, impact:v.impact, targets:v.nodes.map(n => n.target)})))`)
    if (result.length) throw new Error(`Accessibility violations in ${label}: ${JSON.stringify(result)}`)
    checks.push(`automated accessibility scan: ${label}`)
  }
  if (process.env.JFH_CHECK_AXE === '1') {
    const axe = await readFile('node_modules/axe-core/axe.min.js', 'utf8')
    await send('Runtime.evaluate', { expression: axe })
    await auditAccessibility('initial light workspace')
  }
  if (process.env.JFH_SCREENSHOT_PATH) {
    await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false })
    await evaluate(`Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === 'Load Sample').click()`)
    await waitFor(`document.querySelector('[aria-label="JSON output"]')?.textContent.includes('JSONFormatterHere')`, 'sample ready for screenshot')
    const screenshot = await send('Page.captureScreenshot', { format: 'png' })
    await writeFile(process.env.JFH_SCREENSHOT_PATH, Buffer.from(screenshot.data, 'base64'))
    await evaluate(`Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === 'Clear').click()`)
  }
  await send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: workspace })
  await send('DOM.enable')
  const doc = await send('DOM.getDocument')
  const input = await send('DOM.querySelector', { nodeId: doc.root.nodeId, selector: 'input[type=file]' })
  async function selectFile(path) {
    await send('DOM.setFileInputFiles', { nodeId: input.nodeId, files: [path] })
  }
  await selectFile(inputPath)
  await waitFor('document.querySelector(\'[aria-label="JSON input"]\').textContent.includes("9007199254740993")', 'valid file imported')
  assert(true, 'valid local JSON imported')
  await evaluate(`(() => { const transfer = new DataTransfer(); transfer.items.add(new File(['{"dropped":true}'], 'drop.json', {type:'application/json'})); document.querySelector('[aria-label="JSON file drop area"]').dispatchEvent(new DragEvent('drop', {bubbles:true, cancelable:true, dataTransfer:transfer})); })()`)
  await waitFor('document.querySelector(\'[aria-label="JSON input"]\').textContent.includes("dropped")', 'dropped file imported')
  assert(true, 'dropped JSON file imported locally')
  await selectFile(inputPath)
  await waitFor('document.querySelector(\'[aria-label="JSON input"]\').textContent.includes("9007199254740993")', 'restore input after drop')
  await selectFile(badPath)
  await waitFor('document.querySelector("[role=status]")?.textContent.includes("Choose a .json")', 'unsupported file rejected')
  assert(await evaluate('document.querySelector(\'[aria-label="JSON input"]\').textContent.includes("9007199254740993")'), 'unsupported file preserves input')
  await selectFile(bigPath)
  await waitFor('document.querySelector("[role=status]")?.textContent.includes("5 MiB")', 'oversized file rejected')
  assert(await evaluate('document.querySelector(\'[aria-label="JSON input"]\').textContent.includes("9007199254740993")'), 'oversized file preserves input')
  const click = (label) => evaluate(`Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === ${JSON.stringify(label)}).click()`)
  await click('Format JSON')
  await waitFor('document.querySelector(\'[aria-label="JSON output"]\')?.textContent.includes("9007199254740993")', 'formatted output')
  assert(await evaluate(`document.querySelector('[aria-label="JSON output"]').getAttribute('contenteditable') === 'false'`), 'output editor is read-only')
  await click('Copy Output')
  await waitFor('/Output copied|Could not copy output/.test(document.querySelector("[role=status]")?.textContent)', 'clipboard response')
  const clipboardStatus = await evaluate('document.querySelector("[role=status]").textContent')
  assert(clipboardStatus === 'Output copied.', 'clipboard write succeeded')
  await click('Download')
  let downloaded
  for (let attempt = 0; attempt < 100; attempt++) {
    try { downloaded = await readFile(join(workspace, 'formatted.json'), 'utf8'); break } catch { await new Promise((resolve) => setTimeout(resolve, 100)) }
  }
  assert(downloaded?.includes('9007199254740993'), 'JSON download contains exact large integer')
  async function setSource(text) {
    await evaluate(`(() => { const input = document.querySelector('[aria-label="JSON input"]'); input.focus(); document.execCommand('selectAll'); })()`)
    await send('Input.insertText', { text })
  }
  await setSource('{')
  await waitFor('!document.querySelector(\'[aria-label="JSON output"]\')?.textContent', 'stale output cleared')
  assert(await evaluate(`['Copy Output','Download'].every(t => Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === t).disabled)`), 'stale copy and download disabled')
  await waitFor('!!document.querySelector(".cm-lint-marker-error")', 'editor error marker')
  assert(await evaluate('!!document.querySelector(".cm-lineNumbers")'), 'editor displays line numbers')
  assert(await evaluate(`!!document.querySelector('.formatter-diagnostic')`), 'invalid JSON diagnostic card is visible')
  async function shortcut(key, code, keyCode, modifiers) {
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode: keyCode, nativeVirtualKeyCode: keyCode, modifiers })
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: keyCode, nativeVirtualKeyCode: keyCode, modifiers })
  }
  await evaluate(`document.querySelector('[aria-label="JSON input"]').focus()`)
  await shortcut('z', 'KeyZ', 90, 2)
  await waitFor(`document.querySelector('[aria-label="JSON input"]').textContent.includes('9007199254740993')`, 'undo restores input')
  assert(true, 'editor undo restores previous input')
  await shortcut('y', 'KeyY', 89, 2)
  await waitFor(`document.querySelector('[aria-label="JSON input"]').textContent === '{'`, 'redo restores edit')
  assert(true, 'editor redo restores edit')
  await shortcut('f', 'KeyF', 70, 2)
  await waitFor('!!document.querySelector(".cm-search")', 'editor search opens')
  assert(true, 'editor search shortcut opens search panel')
  await shortcut('Escape', 'Escape', 27, 0)
  const duplicateInput = '{"a":9007199254740993,"a":2,"nested":{"x":1}}'
  await setSource(duplicateInput)
  await waitFor('document.querySelector(\'[aria-label="JSON output"]\')?.textContent.includes("9007199254740993")', 'duplicate input validated')
  assert(await evaluate('!!document.querySelector(".syntax-number")'), 'JSON syntax highlighting is present')
  async function syntaxContrast() {
    return evaluate(`(() => {
      const token = document.querySelector('.syntax-number');
      if (!token) return 0;
      const rgb = value => value.match(/[\\d.]+/g).slice(0, 3).map(Number).map(n => { const c = n / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
      const lum = value => { const [r,g,b] = rgb(value); return .2126*r + .7152*g + .0722*b; };
      const a = lum(getComputedStyle(token).color), b = lum(getComputedStyle(document.querySelector('.code-editor .cm-editor')).backgroundColor);
      return (Math.max(a,b) + .05) / (Math.min(a,b) + .05);
    })()`)
  }
  assert(await syntaxContrast() >= 4.5, 'number syntax contrast passes 4.5:1 in light mode')
  await evaluate(`document.querySelector('[aria-label="Resize input and output panels"]').focus()`)
  await shortcut('ArrowRight', 'ArrowRight', 39, 0)
  assert(await evaluate(`document.querySelector('[aria-label="Resize input and output panels"]').getAttribute('aria-valuenow') === '55'`), 'panel divider responds to keyboard')
  await click('Focus')
  assert(await evaluate(`!!document.querySelector('.workspace-focused')`), 'focus mode opens')
  await shortcut('Escape', 'Escape', 27, 0)
  assert(await evaluate(`!document.querySelector('.workspace-focused')`), 'Escape exits focus mode')
  await click('Tree')
  await waitFor('!!document.querySelector(".tree-preview")', 'tree renders')
  if (process.env.JFH_TREE_SCREENSHOT_PATH) {
    await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1100, deviceScaleFactor: 1, mobile: false })
    const screenshot = await send('Page.captureScreenshot', { format: 'png' })
    await writeFile(process.env.JFH_TREE_SCREENSHOT_PATH, Buffer.from(screenshot.data, 'base64'))
  }
  if (process.env.JFH_CHECK_AXE === '1') await auditAccessibility('light tree workspace')
  assert(await evaluate(`['Copy path for a (occurrence 1 of 2)', 'Copy path for a (occurrence 2 of 2)'].every(label => document.querySelector('[aria-label="' + label + '"]').disabled)`), 'duplicate paths disabled in tree')
  const accessibility = await send('Accessibility.getFullAXTree')
  assert(accessibility.nodes.some((node) => node.name?.value === 'Copy value for a (occurrence 1 of 2)' && node.description?.value?.includes('Ambiguous path')), 'browser accessibility tree exposes duplicate-path context')
  await evaluate(`document.querySelector('[aria-label="Expand nested"]').click()`)
  assert(await evaluate(`!!document.querySelector('[aria-label="Copy path for x"]')`), 'nested tree nodes expand')
  await evaluate(`document.querySelector('[aria-label="Collapse nested"]').click()`)
  assert(await evaluate(`!document.querySelector('[aria-label="Copy path for x"]')`), 'nested tree nodes collapse')
  await click('Expand All')
  assert(await evaluate(`!!document.querySelector('[aria-label="Copy path for x"]')`), 'expand all opens nested nodes')
  await click('Collapse All')
  assert(await evaluate(`!document.querySelector('[aria-label="Copy path for x"]')`), 'collapse all closes nested nodes')
  await evaluate(`(() => { const input = document.querySelector('#tree-filter'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, '9007199254740993'); input.dispatchEvent(new Event('input', {bubbles:true})); })()`)
  await waitFor(`!!document.querySelector('[aria-label="Copy value for a (occurrence 1 of 2)"]')`, 'tree filter matches value')
  assert(await evaluate(`!document.querySelector('[aria-label="Copy path for nested"]')`), 'tree filter hides unrelated branches')
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true })
  assert(await evaluate('document.documentElement.scrollWidth <= window.innerWidth'), 'no document overflow at 390px')
  await evaluate(`document.querySelector('[aria-label="Dark mode"]').click()`)
  assert(await evaluate('document.querySelector(".app").dataset.theme === "dark"'), 'dark mode toggles on mobile viewport')
  if (process.env.JFH_CHECK_AXE === '1') await auditAccessibility('dark mobile tree workspace')
  assert(await syntaxContrast() >= 4.5, 'number syntax contrast passes 4.5:1 in dark mode')
  for (const width of [768, 1440]) {
    await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: false })
    assert(await evaluate('document.documentElement.scrollWidth <= window.innerWidth'), `no document overflow at ${width}px`)
  }
  await evaluate(`(() => { const select = document.querySelector('#json-preview-mode'); select.value = 'unescape'; select.dispatchEvent(new Event('change', {bubbles:true})); })()`)
  await setSource('"hello\\nworld"')
  await waitFor(`document.querySelector('[role=status]')?.textContent === 'Text unescaped.'`, 'unescape result')
  assert(await evaluate(`document.querySelector('[aria-label="JSON output"]').textContent.includes('hello') && document.querySelector('[aria-label="JSON output"]').textContent.includes('world')`), 'JSON string unescaped in editor')
  assert(await evaluate(`Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === 'Tree').disabled`), 'tree disabled for plain text')
  await click('Download')
  let unescaped
  for (let attempt = 0; attempt < 100; attempt++) {
    try { unescaped = await readFile(join(workspace, 'unescaped.txt'), 'utf8'); break } catch { await new Promise((resolve) => setTimeout(resolve, 100)) }
  }
  assert(unescaped === 'hello\nworld', 'unescaped text downloads as exact .txt')
  await evaluate(`(() => { const select = document.querySelector('#json-preview-mode'); select.value = 'escape'; select.dispatchEvent(new Event('change', {bubbles:true})); })()`)
  await setSource('hello')
  await waitFor(`document.querySelector('[aria-label="JSON output"]')?.textContent === '"hello"'`, 'escaped text output')
  assert(true, 'plain text escapes to JSON string')
  await evaluate(`(() => { const select = document.querySelector('#json-preview-mode'); select.value = 'json'; select.dispatchEvent(new Event('change', {bubbles:true})); })()`)
  await selectFile(crlfPath)
  await waitFor(`document.querySelector('.cm-lintRange-error')?.textContent === '@'`, 'CRLF error marker')
  if (process.env.JFH_INVALID_SCREENSHOT_PATH) {
    await evaluate(`document.querySelector('[aria-label="Light mode"]')?.click()`)
    await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1100, deviceScaleFactor: 1, mobile: false })
    const screenshot = await send('Page.captureScreenshot', { format: 'png' })
    await writeFile(process.env.JFH_INVALID_SCREENSHOT_PATH, Buffer.from(screenshot.data, 'base64'))
  }
  assert(true, 'Windows line endings preserve error marker position')
  const wideSource = `[${Array.from({ length: 10000 }, (_, i) => i).join(',')}]`
  await setSource(wideSource)
  await waitFor(`document.querySelector('[role=status]')?.textContent === 'Valid JSON.'`, 'wide document validated')
  await click('Tree')
  await waitFor(`document.querySelector('.tree-page-controls')?.textContent.includes('of 10001 rows')`, 'wide tree indexed')
  assert(await evaluate('document.querySelectorAll(".tree-row").length <= 18'), 'wide tree renders at most 18 rows')
  await click('Next rows')
  assert(await evaluate(`document.querySelector('.tree-page-controls').textContent.includes('Showing 10–27')`), 'wide tree advances by keyboard-accessible page control')
  await evaluate(`(() => { const input = document.querySelector('.tree-row-input'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, '10001'); input.dispatchEvent(new Event('input', {bubbles:true})); })()`)
  await evaluate(`document.querySelector('.tree-row-input').focus()`)
  await send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 })
  await send('Input.dispatchKeyEvent', { type: 'char', key: 'Enter', code: 'Enter', text: '\r', windowsVirtualKeyCode: 13 })
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 })
  await waitFor(`!!document.querySelector('[aria-label="Copy value for 9999"]')`, 'jump to last tree row')
  assert(await evaluate(`document.querySelector('[aria-label="Copy value for 9999"]').getAttribute('aria-describedby') !== null`), 'last tree row has accessible context')
  await evaluate(`(() => { const input = document.querySelector('#tree-filter'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, '9999'); input.dispatchEvent(new Event('input', {bubbles:true})); })()`)
  await waitFor(`!!document.querySelector('[aria-label="Copy value for 9999"]')`, 'wide tree last value searchable')
  assert(true, 'last wide-tree value remains searchable')
  const nestedSource = '['.repeat(200) + '"needle"' + ']'.repeat(200)
  await setSource(nestedSource)
  await waitFor(`document.querySelector('[role=status]')?.textContent === 'Valid JSON.'`, 'deep document validated')
  await click('Tree')
  await waitFor('!!document.querySelector("#tree-filter")', 'deep tree ready')
  await evaluate(`(() => { const input = document.querySelector('#tree-filter'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, 'needle'); input.dispatchEvent(new Event('input', {bubbles:true})); })()`)
  await waitFor(`document.querySelector('.tree-page-controls')?.textContent.includes('of 201 rows')`, 'deep tree filtered')
  assert(await evaluate('document.querySelectorAll(".tree-row").length <= 18'), 'deep matching tree remains windowed')
  const limitStart = Date.now()
  const atLimit = `[${Array(24999).fill('0').join(',')}]`
  await setSource(atLimit)
  await waitFor(`document.querySelector('[role=status]')?.textContent === 'Valid JSON.'`, 'tree limit document validated')
  await click('Tree')
  await waitFor(`document.querySelector('.tree-page-controls')?.textContent.includes('of 25000 rows')`, 'tree value limit accepted')
  assert(await evaluate('document.querySelectorAll(".tree-row").length <= 18'), 'tree at 25,000-value limit remains windowed')
  const limitElapsedMs = Date.now() - limitStart
  const overLimit = `[${Array(25000).fill('0').join(',')}]`
  await setSource(overLimit)
  await waitFor(`document.querySelector('[role=status]')?.textContent === 'Valid JSON.'`, 'over-limit JSON validates')
  await click('Tree')
  await waitFor(`document.querySelector('.workspace-panel-content [role=status]')?.textContent.includes('25,000')`, 'tree limit warning')
  assert(true, 'tree rejects over-limit document without truncating')
  assert(!requests.some((request) => `${request.url} ${request.postData || ''}`.includes('9007199254740993')), 'observed page requests do not contain seeded input')
  assert(!socketFrames.some((frame) => frame.includes('9007199254740993')), 'observed websocket frames do not contain seeded input')
  assert(!requests.some((request) => /^https?:/.test(request.url) && new URL(request.url).origin !== appOrigin), 'observed page requests stay on local origin')
  assert(await evaluate(`![localStorage, sessionStorage].some(storage => Object.keys(storage).some(key => (key + storage.getItem(key)).includes('9007199254740993')))`), 'seeded input absent from local and session storage')
  assert(await evaluate(`(async () => typeof indexedDB.databases === 'function' ? (await indexedDB.databases()).length === 0 : false)()`), 'no IndexedDB databases created in fresh profile')
  assert(await evaluate(`!location.href.includes('9007199254740993')`), 'seeded input absent from page URL')
  assert(await evaluate(`window.__jfhCspViolations.length === 0`), 'no observed content-security-policy violations')
  if (process.env.JFH_CHECK_OFFLINE === '1') {
    await send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 })
    try {
      await setSource('{"offline":true}')
      await waitFor(`document.querySelector('[aria-label="JSON output"]')?.textContent.includes('offline')`, 'offline processing')
      assert(true, 'formatter processes new input after assets load while offline')
      await setSource("{'offline':true,}")
      await waitFor(`document.querySelector('[role=status]')?.textContent.includes('Invalid JSON')`, 'offline invalid input')
      await click('Repair JSON')
      await waitFor(`document.querySelector('[role=status]')?.textContent.includes('Repair candidate generated')`, 'offline repair')
      assert(await evaluate(`document.querySelector('[aria-label="JSON input"]').textContent.includes("'offline'")`), 'offline repair preserves original input')
    } finally {
      await send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 })
    }
  }
  await send('Page.navigate', { url: `${appOrigin}/dev/json-formatter?privacy-reload=1` })
  await waitFor(`location.search === '?privacy-reload=1' && !!document.querySelector('[aria-label="JSON input"]')`, 'preview reloads')
  assert(await evaluate(`!document.querySelector('[aria-label="JSON input"]').textContent`), 'input is cleared on reload')
  await send('Page.navigate', { url: `${appOrigin}/dev/json-viewer` })
  await waitFor(`location.pathname === '/dev/json-viewer' && !!document.querySelector('[aria-label="JSON input"]')`, 'tree viewer loads')
  await click('Load Sample')
  await click('Build Tree')
  await waitFor(`!!document.querySelector('.tree-preview')`, 'tree viewer builds using real worker client')
  assert(await evaluate(`document.querySelector('[role=status]')?.textContent.includes('JSON parsed')`), 'tree viewer validates then builds using real workers')
  const previews = [
    { path: 'json-validator', input: 'JSON input', action: 'Validate JSON', output: 'Validated JSON output', expected: 'Valid JSON.' },
    { path: 'json-repair', input: 'Original JSON input', action: 'Repair JSON', output: 'Repair candidate output', expected: 'Repair candidate generated' },
    { path: 'json-minifier', input: 'JSON input', action: 'Minify JSON', output: 'Minified JSON output', expected: 'JSON minified.' },
    { path: 'json-sorter', input: 'JSON input', action: 'Sort Keys', output: 'Sorted JSON output', expected: 'JSON keys sorted' },
    { path: 'json-escape', input: 'Plain text input', action: 'Escape', output: 'String output', expected: 'Text escaped' },
  ]
  for (const preview of previews) {
    await send('Page.navigate', { url: `${appOrigin}/dev/${preview.path}` })
    await waitFor(`location.pathname === ${JSON.stringify(`/dev/${preview.path}`)} && !!document.querySelector(${JSON.stringify(`[aria-label="${preview.input}"]`)})`, `${preview.path} loads`)
    await click('Load Sample')
    await waitFor(`!!document.querySelector(${JSON.stringify(`[contenteditable="true"][aria-label="${preview.input}"]`)})?.textContent && !Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === ${JSON.stringify(preview.action)})?.disabled`, `${preview.path} sample ready`)
    await click(preview.action)
    await waitFor(`document.querySelector('[role=status]')?.textContent.includes(${JSON.stringify(preview.expected)})`, `${preview.path} sample processed`)
    assert(await evaluate(`!!document.querySelector(${JSON.stringify(`[aria-label="${preview.output}"]`)})?.textContent`), `${preview.path} produces sample output`)
    await evaluate(`document.querySelector(${JSON.stringify(`[aria-label="${preview.input}"]`)}).focus(); document.execCommand('selectAll')`)
    await send('Input.insertText', { text: '{' })
    assert(await evaluate(`!document.querySelector(${JSON.stringify(`[aria-label="${preview.output}"]`)})?.textContent`), `${preview.path} clears stale output on edit`)
    const copyLabel = preview.path === 'json-validator' ? 'Copy validated JSON' : preview.path === 'json-repair' ? 'Copy candidate' : 'Copy Output'
    assert(await evaluate(`Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === ${JSON.stringify(copyLabel)}).disabled`), `${preview.path} disables stale copy`)
    if (['json-validator', 'json-minifier', 'json-sorter'].includes(preview.path)) {
      await click(preview.action)
      await waitFor(`document.querySelector('[role=status]')?.textContent.includes('Invalid JSON')`, `${preview.path} rejects invalid JSON`)
      assert(true, `${preview.path} reports invalid JSON`)
    }
    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true })
    assert(await evaluate('document.documentElement.scrollWidth <= window.innerWidth'), `${preview.path} has no mobile document overflow`)
    await evaluate(`document.querySelector('[aria-label="Dark mode"]').click()`)
    assert(await evaluate('document.querySelector(".app").dataset.theme === "dark"'), `${preview.path} switches to dark mode`)
    await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false })
  }
  await send('Page.navigate', { url: `${appOrigin}/dev/json-diff` })
  await waitFor(`location.pathname === '/dev/json-diff' && !!document.querySelector('[aria-label="Left JSON input"]')`, 'diff preview loads')
  await click('Load Sample')
  await click('Compare JSON')
  await waitFor(`!!document.querySelector('.diff-results')`, 'diff sample compared')
  assert(await evaluate(`document.querySelector('[role=status]')?.textContent.includes('difference')`), 'JSON diff compares sample using real worker')
  await evaluate(`document.querySelector('[aria-label="Right JSON input"]').focus(); document.execCommand('selectAll')`)
  await send('Input.insertText', { text: '{"a":1,"a":2}' })
  await click('Compare JSON')
  await waitFor(`document.querySelector('.workspace-message')?.textContent.includes('duplicate object keys')`, 'diff rejects duplicate keys')
  assert(await evaluate(`!document.querySelector('.diff-results')`), 'JSON diff avoids misleading results for duplicate keys')
  await send('Page.navigate', { url: `${appOrigin}/dev/json-to-excel` })
  await waitFor(`location.pathname === '/dev/json-to-excel' && !!document.querySelector('[contenteditable="true"][aria-label="JSON input"]')`, 'Excel preview loads')
  await click('Load Sample')
  await click('Convert & Download XLSX')
  await waitFor(`document.querySelector('.workspace-message')?.textContent.includes('Excel file download started.')`, 'Excel download begins')
  let workbook
  for (let attempt = 0; attempt < 100; attempt++) {
    try { workbook = await readFile(join(workspace, 'data.xlsx')); break } catch { await new Promise((resolve) => setTimeout(resolve, 100)) }
  }
  assert(workbook?.subarray(0, 2).toString() === 'PK', 'Excel preview downloads an XLSX archive')
  const conversions = [
    { path: 'json-to-yaml', input: 'JSON input', output: 'YAML output', action: 'Convert to YAML', expected: 'name:' },
    { path: 'yaml-to-json', input: 'YAML input', output: 'JSON output', action: 'Convert to JSON', expected: 'JSONFormatterHere' },
    { path: 'json-to-xml', input: 'JSON input', output: 'XML output', action: 'Convert to XML', expected: '<name>Alice</name>' },
    { path: 'xml-to-json', input: 'XML input', output: 'JSON output', action: 'Convert to JSON', expected: 'Alice' },
  ]
  for (const converter of conversions) {
    await send('Page.navigate', { url: `${appOrigin}/dev/${converter.path}` })
    await waitFor(`location.pathname === ${JSON.stringify(`/dev/${converter.path}`)} && !!document.querySelector(${JSON.stringify(`[contenteditable="true"][aria-label="${converter.input}"]`)})`, `${converter.path} loads`)
    if (process.env.JFH_CHECK_OFFLINE === '1') await send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 })
    await click('Load Sample')
    await click(converter.action)
    await waitFor(`document.querySelector(${JSON.stringify(`[contenteditable="false"][aria-label="${converter.output}"]`)})?.textContent.includes(${JSON.stringify(converter.expected)})`, `${converter.path} converts sample`)
    if (process.env.JFH_CHECK_OFFLINE === '1') { assert(true, `${converter.path} converts after load while offline`); await send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 }) }
    await evaluate(`document.querySelector(${JSON.stringify(`[contenteditable="true"][aria-label="${converter.input}"]`)}).focus(); document.execCommand('selectAll')`)
    await send('Input.insertText', { text: 'changed' })
    assert(await evaluate(`Array.from(document.querySelectorAll('button')).filter(b => ['Copy Output', 'Download'].includes(b.textContent.trim())).every(b => b.disabled)`), `${converter.path} disables stale exports`)
    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true })
    assert(await evaluate('document.documentElement.scrollWidth <= window.innerWidth'), `${converter.path} has no mobile document overflow`)
    await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false })
  }
  const otherPreviews = [
    ['hash-generator', 'Hash Generator'], ['unix-timestamp', 'Unix Timestamp Converter'],
    ['javascript-pretty-print', 'JavaScript Pretty Print'], ['word-counter', 'Word Counter'],
    ['lorem-ipsum', 'Lorem Ipsum Generator'], ['text-diff', 'Text Diff'], ['sort-lines', 'Sort Lines'],
    ['remove-duplicates', 'Remove Duplicate Lines'], ['whitespace-remover', 'Whitespace Remover'],
    ['age-calculator', 'Age Calculator'], ['bmi-calculator', 'BMI Calculator'],
    ['percentage-calculator', 'Percentage Calculator'], ['date-difference', 'Date Difference'],
    ['color-picker', 'Color Picker'], ['qr-generator', 'QR Code Generator'], ['contrast-checker', 'Contrast Checker'],
    ['json-to-csv', 'JSON to CSV'], ['csv-to-json', 'CSV to JSON'],
  ]
  async function enterEditor(label, text) {
    await evaluate(`(() => { const el = document.querySelector(${JSON.stringify(`[contenteditable="true"][aria-label="${label}"]`)}); el.focus(); document.execCommand('selectAll'); })()`)
    await send('Input.insertText', { text })
  }
  async function setInput(selector, value) {
    await evaluate(`(() => { const el = document.querySelector(${JSON.stringify(selector)}); const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; setter.call(el, ${JSON.stringify(value)}); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); })()`)
  }
  for (const [path, title] of otherPreviews) {
    await send('Page.navigate', { url: `${appOrigin}/dev/${path}` })
    await waitFor(`location.pathname === ${JSON.stringify(`/dev/${path}`)} && document.querySelector('h1')?.textContent === ${JSON.stringify(title)}`, `${path} loads`)
    if (process.env.JFH_CHECK_OFFLINE === '1') await send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 })
    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true })
    assert(await evaluate('document.documentElement.scrollWidth <= window.innerWidth'), `${path} has no mobile document overflow`)
    await evaluate(`document.querySelector('[aria-label="Dark mode"]').click()`)
    assert(await evaluate('document.querySelector(".app").dataset.theme === "dark"'), `${path} switches to dark mode`)
    if (process.env.JFH_CHECK_AXE === '1') {
      const axe = await readFile('node_modules/axe-core/axe.min.js', 'utf8')
      await send('Runtime.evaluate', { expression: axe })
      await auditAccessibility(`${path} dark mobile`)
    }
    if (path === 'hash-generator') {
      await evaluate(`document.querySelector('[contenteditable="true"][aria-label="Text input"]').focus()`)
      await send('Input.insertText', { text: 'abc' })
      await click('Generate Hash')
      await waitFor(`document.querySelector('[aria-label="Hash output"]')?.textContent.includes('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad')`, 'SHA-256 known vector')
      assert(true, 'hash generator produces SHA-256 known vector')
    }
    if (path === 'javascript-pretty-print') {
      await click('Load Sample'); await click('Format JavaScript')
      assert(await evaluate(`document.querySelector('[aria-label="Formatted JavaScript output"]')?.textContent.includes('function hello')`), 'JavaScript formatter produces sample output')
    }
    if (path === 'lorem-ipsum') {
      await click('Generate')
      assert(await evaluate(`!!document.querySelector('[aria-label="Generated lorem ipsum"]')?.textContent.trim()`), 'Lorem Ipsum generates text')
    }
    if (path === 'word-counter') {
      await enterEditor('Text input', 'hello JFH_PRIVATE_INPUT_932746')
      await waitFor(`document.body.textContent.includes('Words: 2')`, 'word count updated')
      assert(true, 'word counter counts two words')
    }
    if (path === 'text-diff') {
      await enterEditor('Original text', 'old'); await enterEditor('Changed text', 'new'); await click('Compare')
      assert(await evaluate(`document.querySelector('.diff-results')?.textContent.includes('old') && document.querySelector('.diff-results')?.textContent.includes('new')`), 'text diff compares both inputs')
      await enterEditor('Changed text', 'edited')
      assert(await evaluate(`!document.querySelector('.diff-results')`), 'text diff clears stale results')
    }
    if (path === 'sort-lines' || path === 'remove-duplicates' || path === 'whitespace-remover') {
      const action = path === 'sort-lines' ? 'Sort Lines' : path === 'remove-duplicates' ? 'Remove Duplicates' : 'Apply'
      const output = path === 'sort-lines' ? 'Sorted text output' : path === 'remove-duplicates' ? 'Deduplicated text output' : 'Whitespace-cleaned output'
      await enterEditor('Input text', path === 'remove-duplicates' ? 'b\nb\na' : 'b\na')
      await click(action)
      assert(await evaluate(`!!document.querySelector(${JSON.stringify(`[aria-label="${output}"]`)})?.textContent`), `${path} produces output`)
      await enterEditor('Input text', 'changed')
      assert(await evaluate(`Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === 'Copy Output').disabled`), `${path} disables stale copy`)
    }
    if (path === 'age-calculator' || path === 'date-difference') {
      const selectors = path === 'age-calculator' ? ['Birth date', 'As of date'] : ['Start date', 'End date']
      const labels = await evaluate(`Array.from(document.querySelectorAll('label')).filter(l => ${JSON.stringify(selectors)}.some(s => l.textContent.startsWith(s))).map(l => l.querySelector('input')?.outerHTML)`)
      assert(labels.length === 2, `${path} date inputs available`)
      await setInput('input[type="date"]:nth-of-type(1)', '2024-01-01')
      // Each input is inside a separate label, so address them by order.
      await evaluate(`(() => { const fields = document.querySelectorAll('input[type=date]'); const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; ['2024-01-01','2024-01-08'].forEach((v,i) => { setter.call(fields[i], v); fields[i].dispatchEvent(new Event('input', {bubbles:true})); fields[i].dispatchEvent(new Event('change', {bubbles:true})); }); })()`)
      await click(path === 'age-calculator' ? 'Calculate Age' : 'Calculate Difference')
      assert(await evaluate(`document.body.textContent.includes(${JSON.stringify(path === 'age-calculator' ? 'Total days: 7' : '7 day(s)')})`), `${path} calculates expected calendar interval`)
    }
    if (path === 'bmi-calculator') {
      await evaluate(`(() => { const fields = document.querySelectorAll('input[type=number]'); const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; ['170','70'].forEach((v,i) => { setter.call(fields[i], v); fields[i].dispatchEvent(new Event('input', {bubbles:true})); fields[i].dispatchEvent(new Event('change', {bubbles:true})); }); })()`)
      await click('Calculate BMI')
      assert(await evaluate(`document.body.textContent.includes('24.2')`), 'BMI calculator computes known value')
    }
    if (path === 'percentage-calculator') {
      await setInput('[aria-label="Percent X"]', '10'); await setInput('[aria-label="Value Y"]', '200')
      await evaluate(`Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === 'Calculate').click()`)
      assert(await evaluate(`document.body.textContent.includes('Result: 20')`), 'percentage calculator computes 10 percent of 200')
      await setInput('[aria-label="Value Y"]', '300')
      assert(await evaluate(`!document.body.textContent.includes('Result: 20')`), 'percentage calculator clears stale result')
    }
    if (path === 'unix-timestamp') {
      await setInput('#ts-input', '0'); await click('Convert Timestamp')
      assert(await evaluate(`document.body.textContent.includes('1970-01-01T00:00:00.000Z')`), 'timestamp converter handles Unix epoch')
      await setInput('#ts-input', '1')
      assert(await evaluate(`!document.body.textContent.includes('1970-01-01T00:00:00.000Z')`), 'timestamp converter clears stale result')
    }
    if (path === 'color-picker') {
      const field = await evaluate(`Array.from(document.querySelectorAll('label')).find(l => l.textContent.startsWith('Hex'))?.querySelector('input')?.outerHTML`)
      assert(Boolean(field), 'color picker hex input available')
      await evaluate(`(() => { const el = Array.from(document.querySelectorAll('label')).find(l => l.textContent.startsWith('Hex')).querySelector('input'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, 'invalid'); el.dispatchEvent(new Event('input', {bubbles:true})); })()`)
      assert(await evaluate(`document.body.textContent.includes('Enter a valid 3- or 6-digit hex color.')`), 'color picker rejects invalid hex')
    }
    if (path === 'json-to-csv' || path === 'csv-to-json') {
      await click('Load Sample'); await click(path === 'json-to-csv' ? 'Convert to CSV' : 'Convert to JSON')
      const label = path === 'json-to-csv' ? 'CSV output' : 'JSON output'
      await waitFor(`!!document.querySelector(${JSON.stringify(`[contenteditable="false"][aria-label="${label}"]`)})?.textContent`, `${path} converts sample`)
      assert(true, `${path} converts sample`)
    }
    if (path === 'contrast-checker') {
      await click('Check Contrast')
      assert(await evaluate(`document.body.textContent.includes('Contrast ratio:')`), 'contrast checker produces a result')
    }
    if (path === 'qr-generator') {
      await click('Generate QR')
      await waitFor(`!!document.querySelector('img[alt="Generated QR code preview"]')`, 'QR generated')
      assert(await evaluate(`document.querySelector('img[alt="Generated QR code preview"]').src.startsWith('data:image/png')`), 'QR generator creates a local PNG')
    }
    if (process.env.JFH_CHECK_OFFLINE === '1') { assert(true, `${path} checked after load while offline`); await send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 }) }
    await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false })
  }
  assert(!requests.some((request) => /^https?:/.test(request.url) && new URL(request.url).origin !== appOrigin), 'all observed preview navigation requests stay on local origin')
  assert(!requests.some((request) => `${request.url} ${request.postData || ''}`.includes('JFH_PRIVATE_INPUT_932746')), 'seeded text-tool input absent from observed requests')
  assert(!socketFrames.some((frame) => frame.includes('JFH_PRIVATE_INPUT_932746')), 'seeded text-tool input absent from observed websocket frames')
  if (process.env.JFH_CHECK_CANONICAL === '1') {
    const titles = {
      'json-escape': 'JSON Escape / Unescape', 'json-viewer': 'JSON Tree Viewer',
      'unix-timestamp': 'Unix Timestamp Converter', 'lorem-ipsum': 'Lorem Ipsum Generator',
      'remove-duplicates': 'Remove Duplicate Lines', 'qr-generator': 'QR Code Generator',
    }
    for (const tool of tools) {
      const title = titles[tool.id] || tool.title
      await send('Page.navigate', { url: `${appOrigin}${tool.path}` })
      await waitFor(`location.pathname === ${JSON.stringify(tool.path)} && document.querySelector('h1')?.textContent === ${JSON.stringify(title)}`, `${tool.id} canonical assessment route`)
      assert(await evaluate(`document.querySelector('.preview-note')?.textContent.includes('not released')`), `${tool.id} canonical assessment route is preview-labeled`)
      await waitFor(`document.title.includes(${JSON.stringify(tool.title)}) && document.querySelector('meta[name="description"]')?.content.includes(${JSON.stringify(tool.description)})`, `${tool.id} assessment metadata`)
    }
    await send('Page.navigate', { url: `${appOrigin}/all-tools` })
    await waitFor(`document.querySelectorAll('.directory .tool-card a').length === 30`, 'assessment directory lists 30 previews')
    assert(await evaluate(`document.querySelector('.assessment-notice')?.textContent.includes('not released')`), 'assessment directory labels previews as unreleased')
    assert(await evaluate(`document.querySelector('meta[name="robots"]')?.content.includes('noindex')`), 'assessment build remains noindex')
    await evaluate(`(() => { const el = document.querySelector('#directory-search'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, 'bmi'); el.dispatchEvent(new Event('input', {bubbles:true})); })()`)
    await waitFor(`document.querySelectorAll('.directory .tool-card a').length === 1 && document.querySelector('.directory .tool-card a').textContent.includes('BMI')`, 'assessment directory search filters previews')
    assert(true, 'assessment directory search filters the preview registry')
  }
  if (process.env.JFH_CHECK_BLOG === '1') {
    await send('Page.navigate', { url: `${appOrigin}/blog` })
    await waitFor(`location.pathname === '/blog' && document.querySelectorAll('.blog-card').length === 100`, 'draft blog loads')
    assert(await evaluate(`document.querySelector('.blog-draft-notice')?.textContent.includes('unreviewed drafts') && document.querySelector('meta[name="robots"]')?.content.includes('noindex')`), 'blog drafts are labeled and assessment is noindex')
    assert(await evaluate(`!!document.querySelector('header a[href="/blog"]') && !!document.querySelector('footer a[href="/blog"]')`), 'blog is linked in header and footer')
    await evaluate(`(() => { const el = document.querySelector('#blog-search'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, 'trailing commas'); el.dispatchEvent(new Event('input', {bubbles:true})); })()`)
    await waitFor(`document.querySelector('.blog-card a')?.textContent.includes('Trailing Commas')`, 'blog search filters')
    await evaluate(`document.querySelector('.blog-card a').click()`)
    await waitFor(`document.querySelector('.blog-article h1')?.textContent.includes('Trailing Commas')`, 'blog article loads')
    assert(await evaluate(`!document.querySelector('.blog-article-body').textContent.includes('Publishing metadata')`), 'editorial metadata is not displayed in article body')
    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true })
    assert(await evaluate('document.documentElement.scrollWidth <= window.innerWidth'), 'blog article has no mobile document overflow')
  }
  console.log(JSON.stringify({ status: 'PASS', checks, measurements: { treeLimitValues: 25000, treeLimitEndToEndMs: limitElapsedMs } }, null, 2))
  socket.close()
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
} finally {
  socket?.close()
  browser.kill()
  browser.stderr.destroy()
  browser.unref()
}
// Edge may leave debugging connections alive briefly after its parent exits.
// Flush the report and exit instead of leaving an otherwise finished test hung.
await new Promise((resolve) => process.stdout.write('', resolve))
await new Promise((resolve) => process.stderr.write('', resolve))
process.exit(process.exitCode || 0)
