import JsonWorker from './json.worker.js?worker&inline'

// The bundled worker is loaded with the formatter and can be recreated offline.
// Each submission owns a worker, so cancellation terminates synchronous work.
export function createJsonClient(createWorker = () => new JsonWorker()) {
  let revision = 0
  let active = null

  function cancel() {
    revision++
    if (active) {
      active.worker.terminate()
      active.resolve({ status: 'cancelled' })
      active = null
    }
  }

  function submit(source, options = {}, operation = 'process') {
    cancel()
    const current = revision
    return new Promise((resolve) => {
      let worker
      try {
        worker = createWorker()
        active = { worker, resolve }
        worker.onmessage = ({ data }) => {
          if (!active || current !== revision || data.revision !== current) return
          active = null
          worker.terminate()
          resolve(data.error ? { status: 'error', message: data.error } : data.result)
        }
        worker.onerror = () => {
          if (!active || current !== revision) return
          active = null
          worker.terminate()
          resolve({ status: 'error', message: 'Unable to process JSON.' })
        }
        worker.postMessage({ revision: current, source, options, operation })
      } catch {
        if (active?.worker === worker) active = null
        worker?.terminate()
        resolve({ status: 'error', message: 'Unable to start JSON processing.' })
      }
    })
  }

  return { submit, repair: (source) => submit(source, {}, 'repair'), tree: (source) => submit(source, {}, 'tree'), stringMode: (source, mode) => submit(source, {}, mode), diff: (left, right) => submit(left, { rightSource: right }, 'diff'), cancel }
}
