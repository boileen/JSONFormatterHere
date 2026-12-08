# JSONFormatterHere Architecture

## Purpose and status

This document describes the planned architecture for JSONFormatterHere. It is a development baseline, not a claim that the application or its tools have already been implemented or tested. The master requirements are in `JSONFormatterHere_Master_PRD_v1.0.pdf`; the approved visual references are in `stitch_jsonformatterhere_platform.zip`.

The Stitch export is a visual reference, not the production application. Build a maintainable React application rather than copying its standalone HTML pages. Extend the approved design for screens and states not included in the export, including individual tool pages. The supplied mobile screens are references for mobile layouts.

## Agreed project decisions

- The first public launch includes all 30 proposed P0 tools. Each must be complete and tested before launch.
- All supplied Stitch pages are approved as visual references.
- Light mode is the default. Dark mode is included in the first launch: establish theme support in the foundation, implement the light appearance first, and check both themes as components and tools are built.
- Use a simple text-based **JSONFormatterHere** wordmark for now.
- Do not add links to existing image or PDF utilities.
- Hosting and deployment will be addressed after development. The application should nevertheless remain compatible with the PRD's static cPanel hosting target.
- P1 and P2 tools are future work; HOLD tools require their documented blockers to be resolved. Do not publicly list unfinished tools.

## Product structure

The site is one modular, privacy-focused toolbox. Its homepage is the flagship JSON Formatter & Validator. The six categories are:

| Category | Directory | Proposed P0 count |
| --- | --- | ---: |
| JSON Tools | `/json-tools` | 8 |
| Converters | `/converters` | 6 |
| Developer Tools | `/developer-tools` | 3 |
| Text Tools | `/text-tools` | 6 |
| Calculators | `/calculators` | 4 |
| More Tools | `/more-tools` | 3 |
| **Total** | | **30** |

The homepage at `/` is the canonical formatter workspace. The site also needs `/all-tools`, the six category directories, canonical individual tool routes, and informational pages described in the PRD. Category references may point to the same canonical tool route; they must not create competing copies.

## First-release inventory

The following are the PRD's P0 tools and proposed canonical routes:

### JSON tools (8)

- JSON Formatter & Validator — `/`
- JSON Validator — `/json-validator`
- JSON Repair — `/json-repair`
- JSON Minifier — `/json-minifier`
- JSON Sorter — `/json-sorter`
- JSON Escape — `/json-escape`
- JSON Tree Viewer — `/json-viewer`
- JSON Diff — `/json-diff`

### Converters (6)

- JSON to CSV — `/json-to-csv`
- CSV to JSON — `/csv-to-json`
- JSON to Excel — `/json-to-excel`
- JSON to YAML — `/json-to-yaml`
- YAML to JSON — `/yaml-to-json`
- JSON to XML — `/json-to-xml`

### Developer tools (3)

- Hash Generator — `/hash-generator`
- Unix Timestamp — `/unix-timestamp`
- JavaScript Pretty Print — `/javascript-pretty-print`

### Text tools (6)

- Word Counter — `/word-counter`
- Lorem Ipsum — `/lorem-ipsum`
- Text Diff — `/text-diff`
- Sort Lines — `/sort-lines`
- Remove Duplicates — `/remove-duplicates`
- Whitespace Remover — `/whitespace-remover`

### Calculators (4)

- Age Calculator — `/age-calculator`
- BMI Calculator — `/bmi-calculator`
- Percentage Calculator — `/percentage-calculator`
- Date Difference — `/date-difference`

### More tools (3)

- Color Picker — `/color-picker`
- QR Generator — `/qr-generator`
- Contrast Checker — `/color-contrast-checker`

Tool-specific behavior, error cases and acceptance criteria are governed by the PRD and should be detailed in implementation tasks. Routes are based on the PRD's proposed slugs; record any approved changes explicitly.

## Technical architecture

```text
Static HTML, CSS, JavaScript and locally hosted assets
  └─ Application shell: routing, navigation, search and theme
      └─ Tool registry: routes, categories, status and metadata
          └─ Lazy-loaded tool pages and reusable templates
              └─ Shared processing engines and workers
                  └─ Browser APIs: files, clipboard and downloads
```

### Stack

- **Confirmed by the PRD:** React, Vite, Tailwind CSS and lucide-react; static deployment targeting cPanel.
- **Proposed, subject to suitability and license review:** TypeScript, React Router, CodeMirror 6, Vitest, Playwright, Web Workers and selective WebAssembly.
- Review dependency versions, licenses, browser support and bundle sizes before adoption. Avoid remote runtime assets, including the CDNs and Google Fonts used by the Stitch mockups.

### Proposed module boundaries

```text
src/
  app/          Application shell, routing and theme
  registry/     Tool and category definitions, publication status and metadata
  components/   Shared accessible UI and editor components
  templates/    Reusable workspace and page layouts
  tools/        Category-specific tool pages and settings
  engines/      Processing and calculation logic
  workers/      Background processing and cancellation protocol
  content/      Tool explanations, examples and informational copy
public/         Local fonts, static assets and deployment resources
tests/          Unit, integration and browser tests
```

This is a proposed structure, not a description of files that already exist. Refine it as implementation requires while retaining clear separation between UI and processing logic.

### Registry and publication

Maintain one registry containing tool IDs, canonical routes, titles, categories, groups, aliases, descriptions, template, priority, status, lazy loaders and SEO metadata. Generate public navigation, search and sitemap entries from released tools only. Planned tools may appear in development previews, but not in public listings. The agreed first launch is gated on all 30 P0 tools being ready.

## Design and user experience

- Follow the approved Graphite Monochrome Stitch references and the PRD's design tokens. Use local WOFF2 fonts after license review.
- Use shared semantic theme tokens for light and dark modes. Both themes must be checked for readable contrast, visible focus and clear error states.
- Prioritize the workspace over oversized introductory content. Extend the design consistently for screens not supplied.
- Provide appropriate empty, valid, invalid, busy, success, warning and unsupported states. Never present outdated output as current.
- Support keyboard access, accessible labels, focus management and responsive layouts. Editors should scroll internally rather than causing page overflow.
- Search, navigation, dialogs and controls must be functional; do not publish placeholder links or buttons.

## JSON integrity

The flagship and related tools must use a token-preserving or lossless representation rather than relying on `JSON.parse` and `JSON.stringify` as the sole processing engine. Prototype and test the parser and serializer before selecting an implementation.

- Preserve large numbers and original numeric forms, including exponent notation.
- Detect and preserve duplicate object members; warn users that their interpretation can vary.
- Sort object keys deterministically and stably without changing array order.
- Preserve raw input separately from results. Repair must be explicit, produce a validated candidate and report changes or inability to repair; never silently overwrite the source.
- Provide positioned validation errors, safe copy paths, and occurrence-aware handling for ambiguous duplicate paths.
- Only enable export for current, appropriate output. Use `.json` for valid JSON and `.txt` for unescaped text.

The PRD's flagship requirements and fixtures remain authoritative for details such as statistics, tree behavior, editor controls and supported input sizes.

## Privacy, security and resilience

- Process user content locally in the browser. Do not transmit input, output, filenames, secrets or derived metrics to a server; do not add analytics, trackers, remote fonts or runtime CDNs.
- Do not automatically persist user content in browser storage or URLs. Theme-only persistence is optional. Clear input state on reset or reload.
- Import files locally; access the clipboard only on explicit user action; revoke generated download URLs.
- Render untrusted input safely. Address prototype pollution, unsafe HTML/SVG, XML external references, unsafe YAML and spreadsheet formula injection where applicable.
- Keep original input on failure. Provide actionable errors and resource limits; do not silently truncate or log sensitive data.
- Use background workers and revision IDs where appropriate so slow results do not replace newer input; support cancellation for heavy tasks.
- Advanced code-execution tools are not part of P0 and require a separate isolation and feasibility review before publication.
- Once required assets are loaded, tool processing should work without a network connection. Do not promise offline reload unless it is explicitly implemented and verified.
- Do not promise absolute privacy or zero hosting logs: ordinary requests for site assets still reach the host.

## SEO and eventual deployment

Generate unique static page metadata, canonical URLs, a sitemap and robots instructions from released registry entries. Pre-render public page content at build time. The target is a static production `dist/` suitable for cPanel, including appropriate Apache configuration; no backend or database is required for the baseline.

Deployment itself comes after development. Validate actual hosting permissions, HTTPS, direct routes, refreshes, security headers, caching and genuine 404 behavior when hosting is available. Do not assume the illustrative fallback in the PRD alone provides correct 404 responses.

## Quality gates

Before launch, all 30 P0 tools must satisfy their documented behavior and error cases, and the complete site must pass the applicable checks:

- Automated unit and browser tests; a clean production build.
- Privacy audit of runtime requests and browser storage using seeded sensitive input.
- Responsive checks at 390, 768 and 1440 CSS pixels, plus representative browser and device checks.
- WCAG 2.2 AA accessibility target, including keyboard operation, focus, labels and contrast in both themes.
- Measured performance against the PRD's proposed targets, including initial JavaScript of at most 350 KB gzip and LCP of at most 2.5 seconds on a representative mobile profile.
- JSON integrity fixtures including large integers, duplicate keys, scalar roots, invalid syntax, unusual keys and stale-result handling.
- Large-input testing at 1, 5 and 10 MiB, with a measured safe limit; the proposed baseline is 5 MiB on a reference desktop.
- Complete route metadata and successful deployment checks when hosting becomes available.

Performance and accessibility figures are targets to be measured, not guarantees already achieved.

## Implementation sequence

1. **Foundation:** establish the application, shared design and theme tokens, registry, routing, testing and static-generation approach.
2. **JSON P0:** prototype lossless processing, then implement and test the flagship and remaining JSON tools.
3. **Converters P0:** implement and test the six converters with explicit mapping and safety rules.
4. **Other P0:** implement and test the 16 developer, text, calculator and more-tools utilities in small batches.
5. **Release hardening:** verify all 30 tools, both themes, privacy, accessibility, performance and SEO.
6. **Deployment:** after development and approval, prepare and verify the cPanel release.
7. **Expansion:** prioritize P1 work, then separately assess P2 and HOLD items.

Each implementation task should define its scope, inputs and outputs, error states, fixtures and acceptance criteria. Record important decisions and deviations from the PRD explicitly.
