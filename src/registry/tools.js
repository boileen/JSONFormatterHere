import { toolLoaders } from './loaders.js'

// A tool may be exposed publicly only after implementation, loader, metadata and
// acceptance checks are complete. Public launch is all-or-nothing for P0 tools.
export const categories = [
  { id: 'json', title: 'JSON Tools', path: '/json-tools' },
  { id: 'converters', title: 'Converters', path: '/converters' },
  { id: 'developer', title: 'Developer Tools', path: '/developer-tools' },
  { id: 'text', title: 'Text Tools', path: '/text-tools' },
  { id: 'calculators', title: 'Calculators', path: '/calculators' },
  { id: 'more', title: 'More Tools', path: '/more-tools' },
]

const definitions = [
  ['json-formatter', '/', 'JSON Formatter & Validator', 'json', 'Format and validate JSON.', 'code', ['json formatter']],
  ['json-validator', '/json-validator', 'JSON Validator', 'json', 'Validate JSON syntax.', 'code'],
  ['json-repair', '/json-repair', 'JSON Repair', 'json', 'Produce a candidate repair for malformed JSON.', 'code'],
  ['json-minifier', '/json-minifier', 'JSON Minifier', 'json', 'Remove unnecessary JSON whitespace.', 'code'],
  ['json-sorter', '/json-sorter', 'JSON Sorter', 'json', 'Sort object keys in JSON.', 'code'],
  ['json-escape', '/json-escape', 'JSON Escape', 'json', 'Escape or unescape JSON string literals.', 'code', ['json unescape']],
  ['json-viewer', '/json-viewer', 'JSON Tree Viewer', 'json', 'Explore JSON as a tree.', 'code'],
  ['json-diff', '/json-diff', 'JSON Diff', 'json', 'Compare two JSON documents.', 'specialized'],
  ['json-to-csv', '/json-to-csv', 'JSON to CSV', 'converters', 'Convert JSON records to CSV.', 'converter'],
  ['csv-to-json', '/csv-to-json', 'CSV to JSON', 'converters', 'Convert CSV records to JSON.', 'converter'],
  ['json-to-excel', '/json-to-excel', 'JSON to Excel', 'converters', 'Convert JSON records to an Excel workbook.', 'converter', ['xlsx']],
  ['json-to-yaml', '/json-to-yaml', 'JSON to YAML', 'converters', 'Convert JSON to YAML.', 'converter'],
  ['yaml-to-json', '/yaml-to-json', 'YAML to JSON', 'converters', 'Convert YAML to JSON.', 'converter'],
  ['json-to-xml', '/json-to-xml', 'JSON to XML', 'converters', 'Convert JSON to XML.', 'converter'],
  ['hash-generator', '/hash-generator', 'Hash Generator', 'developer', 'Generate a digest from text or a file.', 'generator'],
  ['unix-timestamp', '/unix-timestamp', 'Unix Timestamp', 'developer', 'Convert timestamps and dates.', 'calculator'],
  ['javascript-pretty-print', '/javascript-pretty-print', 'JavaScript Pretty Print', 'developer', 'Format JavaScript without executing it.', 'code', ['js formatter']],
  ['word-counter', '/word-counter', 'Word Counter', 'text', 'Count words, characters and other text statistics.', 'text'],
  ['lorem-ipsum', '/lorem-ipsum', 'Lorem Ipsum', 'text', 'Generate placeholder text.', 'generator'],
  ['text-diff', '/text-diff', 'Text Diff', 'text', 'Compare two pieces of text.', 'specialized'],
  ['sort-lines', '/sort-lines', 'Sort Lines', 'text', 'Sort text lines.', 'text'],
  ['remove-duplicates', '/remove-duplicates', 'Remove Duplicates', 'text', 'Remove duplicate text lines.', 'text'],
  ['whitespace-remover', '/whitespace-remover', 'Whitespace Remover', 'text', 'Adjust whitespace in text.', 'text'],
  ['age-calculator', '/age-calculator', 'Age Calculator', 'calculators', 'Calculate age between two dates.', 'calculator'],
  ['bmi-calculator', '/bmi-calculator', 'BMI Calculator', 'calculators', 'Calculate body mass index.', 'calculator'],
  ['percentage-calculator', '/percentage-calculator', 'Percentage Calculator', 'calculators', 'Calculate percentages, changes and ratios.', 'calculator'],
  ['date-difference', '/date-difference', 'Date Difference', 'calculators', 'Calculate the difference between dates.', 'calculator'],
  ['color-picker', '/color-picker', 'Color Picker', 'more', 'Pick a color and copy its values.', 'visual'],
  ['qr-generator', '/qr-generator', 'QR Generator', 'more', 'Generate a QR code locally.', 'generator', ['qr code']],
  ['color-contrast-checker', '/color-contrast-checker', 'Contrast Checker', 'more', 'Check color contrast against accessibility thresholds.', 'visual', ['wcag']],
]

export const tools = definitions.map(([id, path, title, category, description, template, aliases = []]) => ({
  id, path, title, categoryIds: [category], group: null, description, template, aliases,
  priority: 'P0', status: 'released', loader: toolLoaders[id] ?? null,
  seo: { title: `${title} — JSONFormatterHere`, description },
}))

export function getReleasedTools(registry = tools) {
  return registry.filter((tool) => tool.status === 'released' && typeof tool.loader === 'function' && tool.seo?.title && tool.seo?.description)
}

// First launch is all-or-nothing. A missing entry or incomplete P0 tool keeps
// public routes and discovery closed; assessment mode is explicitly separate.
export function getLaunchTools(registry = tools) {
  const p0 = registry.filter((tool) => tool.priority === 'P0')
  const released = getReleasedTools(p0)
  return p0.length === 30 && new Set(p0.map((tool) => tool.id)).size === 30 && new Set(p0.map((tool) => tool.path)).size === 30 && released.length === 30 ? released : []
}

export function searchReleasedTools(query, registry = tools) {
  const normalized = query.trim().toLocaleLowerCase()
  return getReleasedTools(registry).filter((tool) =>
    [tool.title, tool.description, ...tool.aliases].some((value) => value.toLocaleLowerCase().includes(normalized)),
  )
}

// Assessment navigation can expose planned entries only inside the explicitly
// non-deployable assessment build. Their status remains planned.
export function getVisibleTools(registry = tools, assessment = import.meta.env.MODE === 'assessment') {
  return assessment ? registry.filter((tool) => tool.priority === 'P0') : getLaunchTools(registry)
}

export function searchVisibleTools(query, registry = tools, assessment = import.meta.env.MODE === 'assessment') {
  const normalized = query.trim().toLocaleLowerCase()
  return getVisibleTools(registry, assessment).filter((tool) =>
    [tool.title, tool.description, ...tool.aliases].some((value) => value.toLocaleLowerCase().includes(normalized)),
  )
}
