import { runJsonTask } from './json-tasks.js'

self.onmessage = async ({ data }) => {
  try {
    const result = await runJsonTask(data)
    self.postMessage({ revision: data.revision, result })
  } catch {
    // Do not forward exception messages: they could contain user content.
    self.postMessage({ revision: data.revision, error: 'Unable to process JSON.' })
  }
}
