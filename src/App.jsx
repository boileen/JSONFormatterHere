import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Link, Route, Routes } from 'react-router-dom'
import { Braces, Menu, Moon, Search, Sun, X } from 'lucide-react'
import { Button, Card, Status, TextInput } from './components/ui.jsx'
import { categories, getLaunchTools, getVisibleTools, searchVisibleTools, tools } from './registry/tools.js'
import Directory from './components/Directory.jsx'
import CategoryNavigation from './components/CategoryNavigation.jsx'
import InformationPage from './pages/InformationPages.jsx'

// Assessment builds are isolated from the ordinary production build and must
// never be deployed. They let us test unreleased tools after bundling.
const FormatterPreview = import.meta.env.DEV || import.meta.env.MODE === 'assessment' ? lazy(() => import('./tools/json/FormatterPreview.jsx')) : null
const ValidatorPreview = import.meta.env.DEV || import.meta.env.MODE === 'assessment' ? lazy(() => import('./tools/json/ValidatorPreview.jsx')) : null
const RepairPreview = import.meta.env.DEV || import.meta.env.MODE === 'assessment' ? lazy(() => import('./tools/json/RepairPreview.jsx')) : null
const MinifierPreview = import.meta.env.DEV || import.meta.env.MODE === 'assessment' ? lazy(() => import('./tools/json/MinifierPreview.jsx')) : null
const SorterPreview = import.meta.env.DEV || import.meta.env.MODE === 'assessment' ? lazy(() => import('./tools/json/SorterPreview.jsx')) : null
const EscapePreview = import.meta.env.DEV || import.meta.env.MODE === 'assessment' ? lazy(() => import('./tools/json/EscapePreview.jsx')) : null
const ViewerPreview = import.meta.env.DEV || import.meta.env.MODE === 'assessment' ? lazy(() => import('./tools/json/ViewerPreview.jsx')) : null
const DiffPreview = import.meta.env.DEV || import.meta.env.MODE === 'assessment' ? lazy(() => import('./tools/json/DiffPreview.jsx')) : null
const JsonToCsvPreview = import.meta.env.DEV || import.meta.env.MODE === 'assessment' ? lazy(() => import('./tools/converters/JsonToCsvPreview.jsx')) : null
const CsvToJsonPreview = import.meta.env.DEV || import.meta.env.MODE === 'assessment' ? lazy(() => import('./tools/converters/CsvToJsonPreview.jsx')) : null
const JsonToExcelPreview = import.meta.env.DEV || import.meta.env.MODE === 'assessment' ? lazy(() => import('./tools/converters/JsonToExcelPreview.jsx')) : null
const JsonToYamlPreview = import.meta.env.DEV || import.meta.env.MODE === 'assessment' ? lazy(() => import('./tools/converters/JsonToYamlPreview.jsx')) : null
const YamlToJsonPreview = import.meta.env.DEV || import.meta.env.MODE === 'assessment' ? lazy(() => import('./tools/converters/YamlToJsonPreview.jsx')) : null
const JsonToXmlPreview = import.meta.env.DEV || import.meta.env.MODE === 'assessment' ? lazy(() => import('./tools/converters/JsonToXmlPreview.jsx')) : null
const XmlToJsonPreview = import.meta.env.DEV || import.meta.env.MODE === 'assessment' ? lazy(() => import('./tools/converters/XmlToJsonPreview.jsx')) : null
const HashGeneratorPreview = import.meta.env.DEV || import.meta.env.MODE === 'assessment' ? lazy(() => import('./tools/developer/HashGeneratorPreview.jsx')) : null
const UnixTimestampPreview = import.meta.env.DEV || import.meta.env.MODE === 'assessment' ? lazy(() => import('./tools/developer/UnixTimestampPreview.jsx')) : null
const JsPrettyPrintPreview = import.meta.env.DEV || import.meta.env.MODE === 'assessment' ? lazy(() => import('./tools/developer/JsPrettyPrintPreview.jsx')) : null
const WordCounterPreview = import.meta.env.DEV || import.meta.env.MODE === 'assessment' ? lazy(() => import('./tools/text/WordCounterPreview.jsx')) : null
const LoremIpsumPreview = import.meta.env.DEV || import.meta.env.MODE === 'assessment' ? lazy(() => import('./tools/text/LoremIpsumPreview.jsx')) : null
const TextDiffPreview = import.meta.env.DEV || import.meta.env.MODE === 'assessment' ? lazy(() => import('./tools/text/TextDiffPreview.jsx')) : null
const SortLinesPreview = import.meta.env.DEV || import.meta.env.MODE === 'assessment' ? lazy(() => import('./tools/text/SortLinesPreview.jsx')) : null
const RemoveDuplicatesPreview = import.meta.env.DEV || import.meta.env.MODE === 'assessment' ? lazy(() => import('./tools/text/RemoveDuplicatesPreview.jsx')) : null
const WhitespaceRemoverPreview = import.meta.env.DEV || import.meta.env.MODE === 'assessment' ? lazy(() => import('./tools/text/WhitespaceRemoverPreview.jsx')) : null
const AgeCalculatorPreview = import.meta.env.DEV || import.meta.env.MODE === 'assessment' ? lazy(() => import('./tools/calculators/AgeCalculatorPreview.jsx')) : null
const BmiCalculatorPreview = import.meta.env.DEV || import.meta.env.MODE === 'assessment' ? lazy(() => import('./tools/calculators/BmiCalculatorPreview.jsx')) : null
const PercentageCalculatorPreview = import.meta.env.DEV || import.meta.env.MODE === 'assessment' ? lazy(() => import('./tools/calculators/PercentageCalculatorPreview.jsx')) : null
const DateDifferencePreview = import.meta.env.DEV || import.meta.env.MODE === 'assessment' ? lazy(() => import('./tools/calculators/DateDifferencePreview.jsx')) : null
const ColorPickerPreview = import.meta.env.DEV || import.meta.env.MODE === 'assessment' ? lazy(() => import('./tools/more/ColorPickerPreview.jsx')) : null
const QrGeneratorPreview = import.meta.env.DEV || import.meta.env.MODE === 'assessment' ? lazy(() => import('./tools/more/QrGeneratorPreview.jsx')) : null
const ContrastCheckerPreview = import.meta.env.DEV || import.meta.env.MODE === 'assessment' ? lazy(() => import('./tools/more/ContrastCheckerPreview.jsx')) : null
const DraftBlogDirectory = lazy(() => import('./blog/DraftBlog.jsx').then((module) => ({ default: module.DraftBlogDirectory })))
const DraftBlogArticle = lazy(() => import('./blog/DraftBlog.jsx').then((module) => ({ default: module.DraftBlogArticle })))

// Canonical-route rehearsal is deliberately confined to the non-deployable
// assessment build. It does not mark any tool released in the public registry.
const assessmentComponents = import.meta.env.MODE === 'assessment' ? {
  'json-formatter': FormatterPreview, 'json-validator': ValidatorPreview, 'json-repair': RepairPreview,
  'json-minifier': MinifierPreview, 'json-sorter': SorterPreview, 'json-escape': EscapePreview,
  'json-viewer': ViewerPreview, 'json-diff': DiffPreview,
  'json-to-csv': JsonToCsvPreview, 'csv-to-json': CsvToJsonPreview, 'json-to-excel': JsonToExcelPreview,
  'json-to-yaml': JsonToYamlPreview, 'yaml-to-json': YamlToJsonPreview, 'json-to-xml': JsonToXmlPreview,
  'hash-generator': HashGeneratorPreview, 'unix-timestamp': UnixTimestampPreview, 'javascript-pretty-print': JsPrettyPrintPreview,
  'word-counter': WordCounterPreview, 'lorem-ipsum': LoremIpsumPreview, 'text-diff': TextDiffPreview,
  'sort-lines': SortLinesPreview, 'remove-duplicates': RemoveDuplicatesPreview, 'whitespace-remover': WhitespaceRemoverPreview,
  'age-calculator': AgeCalculatorPreview, 'bmi-calculator': BmiCalculatorPreview,
  'percentage-calculator': PercentageCalculatorPreview, 'date-difference': DateDifferencePreview,
  'color-picker': ColorPickerPreview, 'qr-generator': QrGeneratorPreview, 'color-contrast-checker': ContrastCheckerPreview,
} : null
const launchComponents = Object.fromEntries(tools.filter((tool) => tool.loader).map((tool) => [tool.id, lazy(tool.loader)]))

function AssessmentPage({ tool, Component }) {
  useEffect(() => {
    const previousTitle = document.title
    const meta = document.querySelector('meta[name="description"]')
    const previousDescription = meta?.getAttribute('content')
    const description = meta || document.createElement('meta')
    if (!meta) { description.name = 'description'; document.head.appendChild(description) }
    document.title = `${tool.title} — JSONFormatterHere (Assessment)`
    description.content = `${tool.description} Development assessment preview; not released.`
    return () => { document.title = previousTitle; if (meta) description.setAttribute('content', previousDescription || ''); else description.remove() }
  }, [tool])
  return <Suspense fallback={<p>Loading assessment preview…</p>}><Component /></Suspense>
}

function LaunchPage({ tool, Component }) {
  useEffect(() => {
    const previousTitle = document.title
    const existing = document.querySelector('meta[name="description"]')
    const previousDescription = existing?.getAttribute('content')
    const description = existing || document.createElement('meta')
    if (!existing) { description.name = 'description'; document.head.appendChild(description) }
    document.title = tool.seo.title
    description.content = tool.seo.description
    return () => { document.title = previousTitle; if (existing) description.setAttribute('content', previousDescription || ''); else description.remove() }
  }, [tool])
  return <Suspense fallback={<p>Loading tool…</p>}><Component /></Suspense>
}

export default function App() {
  const [dark, setDark] = useState(false)
  const [overlay, setOverlay] = useState(null)
  const [query, setQuery] = useState('')
  const dialog = useRef(null)
  const opener = useRef(null)
  const released = getVisibleTools()
  const results = searchVisibleTools(query)
  const launchTools = getLaunchTools()

  function openOverlay(kind) {
    opener.current = document.activeElement
    setQuery('')
    setOverlay(kind)
  }

  useEffect(() => {
    function shortcut(event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        if (!dialog.current?.open) openOverlay('search')
      }
    }
    document.addEventListener('keydown', shortcut)
    return () => document.removeEventListener('keydown', shortcut)
  }, [])

  useEffect(() => {
    if (overlay && !dialog.current.open) dialog.current.showModal()
  }, [overlay])

  function closeOverlay() {
    dialog.current.close()
  }

  function handleClose() {
    setOverlay(null)
    setQuery('')
    opener.current?.focus()
  }

  return (
    <div className="app" data-theme={dark ? 'dark' : 'light'}>
      <header className="header">
        <div className="header-inner">
          <Link className="brand" to="/">
            <span className="brand-mark"><Braces aria-hidden="true" size={18} /></span>
            <span>JSONFormatterHere</span>
          </Link>
          <CategoryNavigation />
          <div className="header-actions">
          <Button className="search-trigger" onClick={() => openOverlay('search')}>
            <Search aria-hidden="true" size={18} /> <span>Search tools</span><kbd>Ctrl K</kbd>
          </Button>
          <Button className="theme-button" aria-label={dark ? 'Light mode' : 'Dark mode'} onClick={() => setDark(!dark)}>
            {dark ? <Sun aria-hidden="true" size={18} /> : <Moon aria-hidden="true" size={18} />}
            <span>{dark ? 'Light mode' : 'Dark mode'}</span>
          </Button>
          <Button className="menu-trigger" aria-label="Open navigation" onClick={() => openOverlay('navigation')}>
            <Menu aria-hidden="true" size={20} />
          </Button>
          </div>
        </div>
      </header>
      <main className="page">
        <Routes>
        {!assessmentComponents && launchTools.length === 0 && <Route path="/" element={
        <Card className="notice" aria-labelledby="page-title">
          <p className="eyebrow">Development foundation</p>
          <h1 id="page-title">The toolbox is being built.</h1>
          <p>
            This is a development starting point. Tools will appear here once they
            have been implemented and tested.
          </p>
        </Card>
        } />}
        {assessmentComponents && tools.map((tool) => {
          const Component = assessmentComponents[tool.id]
          return Component ? <Route key={tool.id} path={tool.path} element={<AssessmentPage tool={tool} Component={Component} />} /> : null
        })}
        {!assessmentComponents && launchTools.map((tool) => {
          const Component = launchComponents[tool.id]
          return <Route key={tool.id} path={tool.path} element={<LaunchPage tool={tool} Component={Component} />} />
        })}
        <Route path="/all-tools" element={<Directory />} />
        <Route path="/blog" element={<Suspense fallback={<p>Loading…</p>}><DraftBlogDirectory /></Suspense>} />
        <Route path="/blog/:slug" element={<Suspense fallback={<p>Loading…</p>}><DraftBlogArticle /></Suspense>} />
        <Route path="/privacy-policy" element={<InformationPage page="privacy" />} />
        <Route path="/terms-and-conditions" element={<InformationPage page="terms" />} />
        <Route path="/about" element={<InformationPage page="about" />} />
        <Route path="/contact" element={<InformationPage page="contact" />} />
        {FormatterPreview && <Route path="/dev/json-formatter" element={<Suspense fallback={<p>Loading development preview…</p>}><FormatterPreview /></Suspense>} />}
        {ValidatorPreview && <Route path="/dev/json-validator" element={<Suspense fallback={<p>Loading development preview…</p>}><ValidatorPreview /></Suspense>} />}
        {RepairPreview && <Route path="/dev/json-repair" element={<Suspense fallback={<p>Loading development preview…</p>}><RepairPreview /></Suspense>} />}
        {MinifierPreview && <Route path="/dev/json-minifier" element={<Suspense fallback={<p>Loading development preview…</p>}><MinifierPreview /></Suspense>} />}
        {SorterPreview && <Route path="/dev/json-sorter" element={<Suspense fallback={<p>Loading development preview…</p>}><SorterPreview /></Suspense>} />}
        {EscapePreview && <Route path="/dev/json-escape" element={<Suspense fallback={<p>Loading development preview…</p>}><EscapePreview /></Suspense>} />}
        {ViewerPreview && <Route path="/dev/json-viewer" element={<Suspense fallback={<p>Loading development preview…</p>}><ViewerPreview /></Suspense>} />}
        {DiffPreview && <Route path="/dev/json-diff" element={<Suspense fallback={<p>Loading development preview…</p>}><DiffPreview /></Suspense>} />}
        {JsonToCsvPreview && <Route path="/dev/json-to-csv" element={<Suspense fallback={<p>Loading development preview…</p>}><JsonToCsvPreview /></Suspense>} />}
        {CsvToJsonPreview && <Route path="/dev/csv-to-json" element={<Suspense fallback={<p>Loading development preview…</p>}><CsvToJsonPreview /></Suspense>} />}
        {JsonToExcelPreview && <Route path="/dev/json-to-excel" element={<Suspense fallback={<p>Loading development preview…</p>}><JsonToExcelPreview /></Suspense>} />}
        {JsonToYamlPreview && <Route path="/dev/json-to-yaml" element={<Suspense fallback={<p>Loading development preview…</p>}><JsonToYamlPreview /></Suspense>} />}
        {YamlToJsonPreview && <Route path="/dev/yaml-to-json" element={<Suspense fallback={<p>Loading development preview…</p>}><YamlToJsonPreview /></Suspense>} />}
        {JsonToXmlPreview && <Route path="/dev/json-to-xml" element={<Suspense fallback={<p>Loading development preview…</p>}><JsonToXmlPreview /></Suspense>} />}
        {XmlToJsonPreview && <Route path="/dev/xml-to-json" element={<Suspense fallback={<p>Loading development preview…</p>}><XmlToJsonPreview /></Suspense>} />}
        {HashGeneratorPreview && <Route path="/dev/hash-generator" element={<Suspense fallback={<p>Loading development preview…</p>}><HashGeneratorPreview /></Suspense>} />}
        {UnixTimestampPreview && <Route path="/dev/unix-timestamp" element={<Suspense fallback={<p>Loading development preview…</p>}><UnixTimestampPreview /></Suspense>} />}
        {JsPrettyPrintPreview && <Route path="/dev/javascript-pretty-print" element={<Suspense fallback={<p>Loading development preview…</p>}><JsPrettyPrintPreview /></Suspense>} />}
        {WordCounterPreview && <Route path="/dev/word-counter" element={<Suspense fallback={<p>Loading development preview…</p>}><WordCounterPreview /></Suspense>} />}
        {LoremIpsumPreview && <Route path="/dev/lorem-ipsum" element={<Suspense fallback={<p>Loading development preview…</p>}><LoremIpsumPreview /></Suspense>} />}
        {TextDiffPreview && <Route path="/dev/text-diff" element={<Suspense fallback={<p>Loading development preview…</p>}><TextDiffPreview /></Suspense>} />}
        {SortLinesPreview && <Route path="/dev/sort-lines" element={<Suspense fallback={<p>Loading development preview…</p>}><SortLinesPreview /></Suspense>} />}
        {RemoveDuplicatesPreview && <Route path="/dev/remove-duplicates" element={<Suspense fallback={<p>Loading development preview…</p>}><RemoveDuplicatesPreview /></Suspense>} />}
        {WhitespaceRemoverPreview && <Route path="/dev/whitespace-remover" element={<Suspense fallback={<p>Loading development preview…</p>}><WhitespaceRemoverPreview /></Suspense>} />}
        {AgeCalculatorPreview && <Route path="/dev/age-calculator" element={<Suspense fallback={<p>Loading development preview…</p>}><AgeCalculatorPreview /></Suspense>} />}
        {BmiCalculatorPreview && <Route path="/dev/bmi-calculator" element={<Suspense fallback={<p>Loading development preview…</p>}><BmiCalculatorPreview /></Suspense>} />}
        {PercentageCalculatorPreview && <Route path="/dev/percentage-calculator" element={<Suspense fallback={<p>Loading development preview…</p>}><PercentageCalculatorPreview /></Suspense>} />}
        {DateDifferencePreview && <Route path="/dev/date-difference" element={<Suspense fallback={<p>Loading development preview…</p>}><DateDifferencePreview /></Suspense>} />}
        {ColorPickerPreview && <Route path="/dev/color-picker" element={<Suspense fallback={<p>Loading development preview…</p>}><ColorPickerPreview /></Suspense>} />}
        {QrGeneratorPreview && <Route path="/dev/qr-generator" element={<Suspense fallback={<p>Loading development preview…</p>}><QrGeneratorPreview /></Suspense>} />}
        {ContrastCheckerPreview && <Route path="/dev/contrast-checker" element={<Suspense fallback={<p>Loading development preview…</p>}><ContrastCheckerPreview /></Suspense>} />}
        {categories.map((category) => <Route key={category.id} path={category.path} element={<Directory key={category.id} category={category} />} />)}
        <Route path="*" element={<Card className="notice"><h1>Page not found</h1><p>This page is not available.</p><Link to="/">Return home</Link></Card>} />
        </Routes>
      </main>
      <footer className="site-footer"><div className="site-footer-inner"><strong>JSONFormatterHere</strong><nav aria-label="Footer"><Link to="/blog">Blog</Link><Link to="/about">About</Link><Link to="/contact">Contact</Link><Link to="/privacy-policy">Privacy Policy</Link><Link to="/terms-and-conditions">Terms and Conditions</Link></nav><span>Local browser tools.</span></div></footer>
      <dialog ref={dialog} className={`overlay ${overlay === 'navigation' ? 'drawer' : ''}`} onClose={handleClose} aria-labelledby="overlay-title">
        <div className="overlay-heading">
          <h2 id="overlay-title">{overlay === 'navigation' ? 'Navigation' : 'Search tools'}</h2>
          <Button aria-label="Close" onClick={closeOverlay}><X aria-hidden="true" size={18} /></Button>
        </div>
        {overlay === 'navigation' && <nav className="drawer-links" aria-label="Tool categories"><Link onClick={closeOverlay} to="/all-tools">All Tools</Link>{categories.map((category) => <Link onClick={closeOverlay} key={category.id} to={category.path}>{category.title}</Link>)}<Link onClick={closeOverlay} to="/blog">Blog</Link></nav>}
        <label htmlFor="tool-search">{assessmentComponents ? 'Search assessment previews (not released)' : 'Search released tools'}</label>
        <TextInput id="tool-search" type="search" placeholder="Search tools..." value={query} onChange={(event) => setQuery(event.target.value)} autoFocus />
        {released.length === 0 ? <Status>No tools have been released yet.</Status> : results.length === 0 ? <Status>No matching tools found.</Status> : (
          <ul className="search-results">
            {results.map((tool) => <li key={tool.id}><a href={tool.path}>{tool.title}<span>{tool.description}</span></a></li>)}
          </ul>
        )}
      </dialog>
    </div>
  )
}
