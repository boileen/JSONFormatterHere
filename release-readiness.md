# Release readiness — development assessment

## Status

Not approved for launch. All 30 P0 tools remain planned in the registry; `/dev/*` previews are restricted to development and assessment builds. The extra XML-to-JSON preview is not part of the 30 P0 inventory. Never deploy `dist-assessment`.

## Automated evidence

- `npx vitest run --maxWorkers=2 --testTimeout=20000`: 108 tests across 23 files passed.
- `npm run build`: passed; this build intentionally excludes the previews and is not a finished release.
- Assessment preview in Edge: formatter and tree workflows; representative JSON, converter, developer, text, calculator and visual-tool workflows; mobile-width overflow and dark-mode smoke checks; selected stale-output and download checks passed.
- Assessment preview in Edge with network disabled after each page load: formatter/repair and representative actions in YAML, XML, CSV, developer, text, calculator and visual utilities passed. This does not establish offline reload or exhaustive offline support.
- Observed HTTP requests during the browser run stayed on the local origin. Seeded JSON and text values were not found in observed request URLs/bodies or websocket frames. The formatter's seeded value was not found in local/session storage, URL or fresh-profile IndexedDB. These checks are not an exhaustive privacy audit.
- Automated axe checks passed for the formatter and selected dark/mobile initial states. They do not replace manual accessibility review.
- The user reported that the manual checks passed. Specific devices, browser versions, screen-reader combinations and coverage were not provided; obtain those details before treating the documented device matrix as verified.
- All 30 canonical P0 routes were opened in the assessment build by the Edge browser check, which verified their expected headings and unreleased-preview labels. This is a routing smoke test, not full per-tool acceptance; it does not change production publication status.
- The assessment-only directory and search expose all 30 explicitly labeled previews, and assessment routes set temporary client-side titles/descriptions. The build remains `noindex`. This is not production SEO or static prerendering.
- A registry-backed production routing and all-30 gate are prepared but closed: all entries remain `planned`, and ordinary builds omit preview workspaces. An isolated opt-in bundle verified the 30 loader mappings resolve; the opt-in alone does not mark anything released.

## Blocking work

1. Complete and document per-tool requirements and edge-case coverage, including all error, export and cancellation paths and representative large inputs. CSV/Excel/YAML/XML mappings have documented limitations that require product review.
2. Manually check Safari on macOS/iOS and Android Chrome on real devices, including input, output, download, responsive layout and dark mode. Record device/browser versions and outcomes.
3. Manually test keyboard navigation and screen-reader announcements (for example NVDA with Edge and VoiceOver with Safari), including errors, dialogs, tree navigation and status changes.
4. Finish privacy/security and performance review across the full tool inventory, including sensitive-input handling and third-party dependencies. Confirm actual hosting behavior and security headers when a host is selected.
5. Finish and verify production routes, release-approved tool components (the current loaders point to preview-labeled workspaces), homepage formatter, navigation/search, helpful content, canonical domain, static metadata, sitemap, robots and static-hosting artifacts for all 30 P0 tools together. Do not mark tools released before their checks pass.
6. Run final production-build and direct-route checks after release wiring. Hosting, deployment and live verification require hosting details and approval.

## Repeatable commands

```powershell
npx vitest run --maxWorkers=2 --testTimeout=20000
npm run build
npm run build:assessment
```

Serve the assessment build locally using `npm run preview:assessment` (or use the existing local server if already running). Then:

```powershell
$env:JFH_TEST_ORIGIN='http://127.0.0.1:4179'
$env:JFH_CHECK_OFFLINE='1'
node tests/browser/run-formatter-check.js
```

Set `$env:JFH_CHECK_AXE='1'` for the automated accessibility checks. These commands do not constitute release approval.
Set `$env:JFH_CHECK_CANONICAL='1'` when using the assessment server to check the canonical-route rehearsal.
