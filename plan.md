# JSONFormatterHere Implementation Plan

## Working agreement

Before implementation work, consult `architecture.md`, `design.md`, the relevant approved screens in `stitch_jsonformatterhere_platform.zip`, and the master requirements in `JSONFormatterHere_Master_PRD_v1.0.pdf`. Flag conflicts or missing decisions rather than silently changing direction.

The agreed first launch includes **all 30 P0 tools**. All supplied Stitch pages are approved visual references; mobile screens show the intended mobile appearance. Extend the approved style for missing pages and states. Include dark mode, use a text-based JSONFormatterHere wordmark for now, do not link to existing image or PDF utilities, and address hosting after development.

Work in small, testable tasks. At each meaningful milestone report what is complete, what was tested, what remains, and any decisions or blockers. Do not present unfinished tools or placeholder controls as working.

## Phase 1: Prepare the project

### 1. Review source references

- Map the homepage, JSON tree and error states, all-tools directory, and six desktop/mobile category designs to planned pages and components.
- Identify individual tool workspaces and states that need to extend the approved design.
- Review the PRD's scope, privacy constraints and acceptance criteria.

**Exit:** The visual references and missing design coverage are understood.

### 2. Set up the application

- Create a clean React and Vite application with Tailwind CSS and Lucide icons.
- Establish the project structure, lockfile, development commands and production build.
- Preserve the existing PDF, ZIP and project documents.

**Exit:** The application runs locally and builds successfully; no unfinished tool is represented as complete.

### 3. Set up testing

- Establish unit tests for processing and calculation logic, and browser tests for key user journeys.
- Add build checks and fixtures for difficult inputs, including large JSON numbers and duplicate keys.
- Review proposed packages for suitability, compatibility and licenses.

**Exit:** Tests can run throughout development, rather than only at the end.

## Phase 2: Build the shared visual foundation

### 4. Establish the design system

- Translate `design.md` and the approved Stitch references into shared typography, spacing, surfaces, borders, controls and status styles.
- Self-host required fonts and assets after license review; do not use the mockups' runtime CDNs.
- Use the temporary text wordmark.
- Establish semantic tokens for light and dark themes from the start.

**Exit:** A consistent shared visual foundation exists for both themes.

### 5. Build reusable interface components

- Create buttons, form controls, cards, dialogs, menus, drawers, status messages and editor/result containers.
- Provide appropriate hover, focus, disabled and busy states.
- Check keyboard use and both themes as components are built.

**Exit:** Accessible, reusable building blocks are available for tool pages.

### 6. Build the shared site shell

- Implement the header, wordmark, desktop navigation, category menus, mobile drawer, global search, theme switcher, footer and shared layout.
- Follow the relevant desktop and mobile Stitch references and implement the PRD's actual interactions.

**Exit:** The common site structure works across desktop and mobile.

## Phase 3: Organize pages and tools

### 7. Create the central tool registry

- Define tool names, canonical routes, categories, aliases, descriptions, priority, publication status, metadata and lazy component loaders.
- Use the registry to drive navigation, search, directories and eventually the sitemap.
- Keep unfinished tools out of public-facing listings; gate the first launch on all 30 P0 tools.

**Exit:** A single source of truth controls tool discovery and publication.

### 8. Build page routing and directories

- Create the homepage, `/all-tools`, six category routes, individual tool routes and appropriate informational pages.
- Follow the approved directory and category designs; extend their visual language for missing pages.
- Avoid dead public routes and misleading placeholders.

**Exit:** The application has a coherent, responsive page structure.

### 9. Build reusable workspace layouts

- Establish flexible layouts for dual-pane code, converters, text processors, calculators, visual utilities, generators and specialized tools such as diff.
- Adapt each workspace to its task rather than forcing identical controls across tools.

**Exit:** Tool pages can reuse consistent layouts without sacrificing task-specific usability.

## Phase 4: Prove the JSON foundation

### 10. Prototype lossless JSON processing

- Evaluate approaches that preserve large numbers, numeric forms and duplicate members.
- Test scalar roots, nested structures and positioned syntax errors.
- Review candidate libraries and approaches before choosing one.

**Exit:** Tests demonstrate that the proposed processing approach protects input integrity.

### 11. Build the JSON processing foundation

- Implement reusable validation, formatting, minification, stable key sorting, tree representation, statistics and paths.
- Develop an explicit repair approach that validates candidates and reports changes or inability to repair.
- Design heavy work for cancellation and prevent old results from replacing newer input.

**Exit:** Shared JSON operations meet their documented fixtures and can be reused by related tools.

## Phase 5: Build the flagship experience

### 12. Implement the homepage formatter

- Follow the approved homepage reference for editable input, line numbers, local file selection, sample and clear actions, validation, formatting, minification, sorting, indentation, output, statistics, copy and download.
- Preserve raw input independently and prevent stale output from being presented as current.

### 13. Add tree and error states

- Follow the approved tree and invalid-state references.
- Implement expandable nodes, type labels, copying values and paths, duplicate warnings and useful positioned errors.

### 14. Complete advanced flagship controls

- Implement explicit repair, escape/unescape, applicable output search and folding, resizing, focus mode and keyboard shortcuts.
- Export appropriate current results as JSON or text as specified.
- Extend the approved visual direction to the mobile homepage layout.

### 15. Test the flagship

- Cover large integers, duplicate keys, invalid and empty inputs, nested arrays, unusual keys, edits during processing, import, copy and download.
- Review light and dark modes and responsive layouts.

**Exit:** The flagship is functional, visually consistent and tested before related tools depend on it.

## Phase 6: Complete the eight JSON tools

### 16. Build and test dedicated JSON pages

Reuse the shared engine for:

1. JSON Formatter & Validator (`/`).
2. JSON Validator (`/json-validator`).
3. JSON Repair (`/json-repair`).
4. JSON Minifier (`/json-minifier`).
5. JSON Sorter (`/json-sorter`).
6. JSON Escape / Unescape (`/json-escape`).
7. JSON Tree Viewer (`/json-viewer`).
8. JSON Diff (`/json-diff`).

Provide tool-specific controls, explanations and error handling. Define the diff tool's array comparison policy.

**Exit:** All eight JSON P0 tools pass their applicable fixtures and usability checks.

## Phase 7: Build the six converters

### 17. Implement and test converters in small groups

1. JSON to CSV (`/json-to-csv`).
2. CSV to JSON (`/csv-to-json`).
3. JSON to Excel (`/json-to-excel`).
4. JSON to YAML (`/json-to-yaml`).
5. YAML to JSON (`/yaml-to-json`).
6. JSON to XML (`/json-to-xml`).

For each, define supported input, mappings, settings, errors, unsupported cases, export behavior and potential loss of information. Address format-specific security, including spreadsheet formula injection and safe YAML parsing.

**Exit:** All six converters are functional and tested with clear limitations.

## Phase 8: Build the remaining 16 launch tools

### 18. Developer tools

- Hash Generator (`/hash-generator`).
- Unix Timestamp (`/unix-timestamp`).
- JavaScript Pretty Print (`/javascript-pretty-print`), formatting code without executing it.

### 19. Text tools

- Word Counter (`/word-counter`).
- Lorem Ipsum (`/lorem-ipsum`).
- Text Diff (`/text-diff`).
- Sort Lines (`/sort-lines`).
- Remove Duplicates (`/remove-duplicates`).
- Whitespace Remover (`/whitespace-remover`).

Define relevant Unicode, line-ending and counting behavior.

### 20. Calculators

- Age Calculator (`/age-calculator`).
- BMI Calculator (`/bmi-calculator`).
- Percentage Calculator (`/percentage-calculator`).
- Date Difference (`/date-difference`).

Document assumptions, validate inputs and include applicable caveats.

### 21. More tools

- Color Picker (`/color-picker`).
- QR Generator (`/qr-generator`).
- Contrast Checker (`/color-contrast-checker`).

Functional visual outputs may use color while the surrounding interface follows the graphite style.

**Exit:** All 30 P0 tools are individually implemented and tested.

## Phase 9: Supporting content and discoverability

### 22. Add useful page content

- Add appropriate introductions, instructions, examples, error guidance, FAQs and related tool links.
- Make content useful to users rather than repetitive search-engine filler.

### 23. Prepare search-engine metadata

- Generate unique titles, descriptions, canonical URLs, static page content, sitemap and robots instructions from released entries.
- Confirm final production-domain settings when hosting is addressed.

**Exit:** Released pages have useful content and the required static metadata.

## Phase 10: Full quality and privacy review

### 24. Test every tool end to end

- Verify valid, invalid and empty inputs, correct results, errors, copy/download, local file handling and stale-result prevention.
- Check desktop/mobile layouts and both themes.

### 25. Audit privacy and security

- Verify local processing and inspect network requests using seeded sensitive inputs.
- Confirm inputs, outputs, filenames, secrets and derived metrics are not transmitted or automatically persisted.
- Check for unapproved third-party runtime requests and sensitive logging.
- Test relevant untrusted-input protections. Distinguish normal site-asset requests from processing user content.

### 26. Test accessibility, speed and compatibility

- Check keyboard navigation, focus, labels, dialogs, status announcements and contrast.
- Test at 390, 768 and 1440 CSS px and on representative browsers and devices.
- Measure initial bundle size, loading performance and large-input behavior against PRD targets.
- Establish a measured safe input limit rather than assuming one.

**Exit:** Documented release checks pass, or outstanding issues are reported and resolved before launch.

## Phase 11: Release preparation and hosting

### 27. Produce the release build

After development and quality checks, prepare a clean production build, static route content and metadata, sitemap, robots instructions, suitable deployment configuration and a rollback checklist.

### 28. Address hosting when ready

After development and with the relevant hosting details and approval, verify cPanel/Apache configuration, HTTPS, direct routes and refreshes, security headers, caching, missing-page behavior, and live privacy and functionality. Do not assume server settings work without testing.

**Exit:** The site is deployed and verified only when hosting is available and the release is approved.

## After launch

Prioritize P1 tools in batches. Treat P2 tools as separate feasibility and security work. Keep HOLD tools unpublished until their documented blockers, rules and ownership are resolved.
