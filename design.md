# JSONFormatterHere Design

## Purpose and visual authority

This document records the design direction for JSONFormatterHere. The master product requirements are in `JSONFormatterHere_Master_PRD_v1.0.pdf`, and the approved visual references are in `stitch_jsonformatterhere_platform.zip`. Architecture and implementation boundaries are documented in `architecture.md`.

All supplied Stitch screens are approved as visual references. The separate mobile designs show the intended mobile appearance. Where a page or state is not supplied, extend the approved visual language; do not introduce a new visual identity. The Stitch HTML is a reference, not production-ready application code.

## Brand direction

**Graphite Monochrome:** a clean, understated technical toolbox with strong typography, white workspaces, subtle borders and restrained use of color. The functional tool should be the main focus, not a large promotional hero.

- Use **JSONFormatterHere** as a simple text wordmark for now.
- Default to light mode; include a graphite dark mode in the first release.
- Avoid decorative gradients, glass effects and unnecessary color.
- Color is appropriate for syntax highlighting, status messages and functional visual outputs such as the color picker and QR preview.
- Do not link to existing image or PDF utilities.

## Approved reference coverage

The Stitch export contains the homepage formatter, JSON tree view, invalid JSON state, all-tools directory, and desktop and mobile designs for all six category pages. It does not contain separate desktop and mobile designs for most individual tool workspaces. Extend the approved design to those pages and to missing states, including dark mode, while following the PRD's functional requirements.

## Color system

### Light theme baseline

| Token / use | Color |
| --- | --- |
| Primary text and primary actions | `#18181B` |
| Deep graphite / dark background | `#09090B` |
| Hover and pressed | `#27272A` |
| Secondary text | `#3F3F46` |
| Muted text | `#71717A` |
| Decorative or inactive elements only | `#A1A1AA` |
| Input border | `#D4D4D8` |
| Card border | `#E4E4E7` |
| Muted surface | `#F4F4F5` |
| Page background | `#FAFAFA` |
| Workspace surface | `#FFFFFF` |

### Semantic colors

| Meaning | PRD baseline |
| --- | --- |
| Success | `#15803D` |
| Error | `#DC2626` |
| Warning | `#B45309` |
| Information | `#2563EB` |

Use semantic colors to communicate meaning, not decoration. Accompany color with text, icons or other non-color cues. Check actual foreground and background combinations for contrast in both themes; adjust theme-specific values where needed.

### Dark theme

Establish semantic theme tokens from the start rather than hard-coding light colors throughout components. Derive dark surfaces, borders, text, focus and status colors from the same graphite direction. Dark-mode values and screen details must be designed and tested; the PRD does not prescribe a complete dark palette.

Implement the light appearance first, then implement and review the dark appearance as each shared component and tool is built. Verify both themes before marking the work complete. Theme-only persistence may be used; user-entered content must not be persisted automatically.

## Typography and icons

| Use | Specification |
| --- | --- |
| Headings | Space Grotesk, weights 500–700; page titles approximately 30–32 px and section titles 24 px |
| Body and UI | DM Sans, weights 400–600; body 15–16 px and controls 14 px |
| Code and data | JetBrains Mono, approximately 14 px; line numbers approximately 12 px |
| Icons | Lucide React |

Self-host application fonts as WOFF2 after reviewing licenses. Do not use the remote font, icon or Tailwind CDN links from the Stitch export in the production application.

## Spacing and components

- Use an 8 px spacing system as the common baseline.
- Use subtle 1 px borders, approximately 12 px card corners and 6–8 px button corners.
- Build reusable controls, cards, forms, dialogs, editor surfaces and workspace layouts so tools remain visually consistent.
- Show clear hover, pressed, focus, disabled and loading states where applicable. Disabled controls should not imply an available action.
- Use visible focus indicators and sufficiently large, clearly labeled interactive targets.
- Keep content readable and avoid clutter; explain advanced settings without overwhelming the primary task.

## Shared site layout

### Header and navigation

- Use a compact shared header with the text wordmark, category navigation, search and theme control.
- A top-level category link opens its category page; a separate chevron opens its menu.
- Global search matches tool names, aliases and descriptions. Support Ctrl/Cmd+K and an accessible search dialog.
- Mobile navigation uses a searchable drawer. Escape closes overlays and focus returns to the triggering control.
- Public navigation and search show released tools only. The first launch is gated on all 30 agreed P0 tools being ready.

### Page hierarchy

- `/` contains the flagship JSON formatter and validator, with the workspace visually prominent.
- `/all-tools` provides a searchable, category-grouped directory of released tools.
- Each category page uses the approved desktop and mobile references and includes the applicable heading, search, groups, featured tools, related categories and supporting information described in the PRD.
- Individual tool pages use a canonical route, tool-specific workspace, instructions, examples, FAQs and related links where useful.
- Supporting informational pages should have clear, finished content and must not imply a backend that does not exist.

## Tool workspace patterns

Use reusable patterns, adapting controls to the actual task rather than forcing every tool into an identical layout.

| Pattern | Intended use |
| --- | --- |
| Dual-pane code | Editable source and read-only result, toolbar, line numbers and diagnostics; for example JSON formatting |
| Converter | Source and target, mapping options, preview and export; for example JSON to CSV |
| Text processor | Text input, options, statistics and results; for example Word Counter |
| Calculator | Labeled fields, unit selectors, results and useful explanations; for example BMI |
| Visual utility | Interactive preview, fields and copyable values; for example Color Picker |
| Generator | Configuration and generated preview or download; for example QR Generator |
| Specialized | Task-specific layouts such as two inputs and comparison results for diff tools |

Where applicable provide local file import, sample, clear, copy and download controls. Do not describe local file selection as a remote upload. Keep original input intact when processing fails and never present an old result as if it matched the current input.

## Flagship JSON workspace

Use the approved homepage, tree and invalid-state screens as references. The workspace must support the PRD's actual behaviors, including raw input, positioned validation, formatting, minifying, sorting, code and tree output, explicit repair, escape/unescape, statistics and appropriate copy or download controls.

- Keep raw input separate from output; do not silently overwrite it.
- Clearly distinguish neutral, valid, invalid, warning and busy states.
- Make duplicate-key warnings and unusual data visible without silently changing the data.
- Provide readable code, internal editor scrolling, accessible labels and keyboard controls.
- Use side-by-side panels on suitable desktop widths; stack panels or provide accessible tabs on smaller screens.
- Provide resizing, focus mode and shortcuts as specified in the PRD, with accessible alternatives.

## Responsive and accessibility requirements

- Design and verify at 390, 768 and 1440 CSS px; avoid document-level horizontal overflow.
- Adapt spacing, navigation and workspace layouts to available width; do not assume the mobile mockups alone prove responsiveness.
- Target WCAG 2.2 AA: meaningful labels, keyboard operation, visible focus, accessible dialogs, live status and adequate contrast.
- Do not rely on color alone for errors or status. Explain errors in plain language and identify the affected field or editor position.
- Respect browser feature availability and show a useful unsupported state when a capability is unavailable.
- Verify both themes, including syntax colors and interactive controls, rather than assuming palette choices pass contrast checks.

## Design review and completion

A page is not complete because it resembles a mockup. Review it for visual consistency with the approved references, correct behavior, responsive layout, both themes, accessibility and the relevant PRD acceptance criteria. No fake results, dead public routes or nonfunctional placeholder controls should appear in a release.

Record any approved departures from the visual direction or product requirements explicitly.
