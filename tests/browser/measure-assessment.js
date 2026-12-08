import { readdir, readFile } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'
import { join } from 'node:path'

const directory = 'dist-assessment/assets'
const names = (await readdir(directory)).filter((name) => /^(index-|FormatterPreview-|json\.worker-).*\.js$/.test(name))
const assets = []
for (const name of names) {
  const bytes = await readFile(join(directory, name))
  assets.push({ name, bytes: bytes.length, gzipBytes: gzipSync(bytes).length })
}
console.log(JSON.stringify({ assets, totalGzipBytes: assets.reduce((sum, asset) => sum + asset.gzipBytes, 0), note: 'Assessment build only; excludes CSS, fonts and HTTP overhead.' }, null, 2))
