# Blog Review — Batch 1 (Articles 1-20)

Status: **content-pass complete for batch 1 (20/20 reviewed drafts)**. 100 articles are imported; 20 are reviewed drafts and 80 remain unreviewed drafts. None are approved for publication.

## Batch scope
- Articles 1-10: Formatting and viewing
- Articles 11-20: Validation and syntax errors
- Reason: closest match to the existing JSON tool previews and highest launch relevance.

## Global issues found in all 20 drafts
- **Domain/CTA text:** every article ends with `visit JSONFormatterHere.com for the main resource.` Confirm the final domain and replace with approved product copy.
- **Privacy wording:** every article ends with `Avoid pasting confidential data into unverified tools.` This is cautious, but it should align with actual local-first behavior and privacy policy without overclaiming (no absolute "no logs" promise).
- **Internal links are draft targets:** proposed blog links use full `https://jsonformatterhere.com/blog/...` URLs. Convert to relative links only when target articles are reviewed/published.
- **No related-tool links:** bodies do not link to relevant tools. Add links only to tools that are actually released.
- **Thin/templated structure:** all drafts follow the same short pattern. Before publishing, add clearer examples, edge cases, and "when to use this tool" guidance where accurate.
- **Metadata not for display:** SEO title/description/keyword are useful as drafts, but must be reviewed; keyword candidates are not search-volume proof.

## Per-article review
| ID | Article | Category | Relevant P0 tool(s) | Status | Review notes |
|---:|---|---|---|---|---|
| 1 | What Is JSON? A Practical Guide | Formatting and viewing | `json-formatter`, `json-validator` | Draft | Good intro. Keep the six value types; avoid implying upload is required. |
| 2 | How to Format JSON Online | Formatting and viewing | `json-formatter`, `json-validator` | Draft | Caution text is mostly good ("cannot repair every invalid input..."). Replace CTA; mention formatter/validator flow only when released. |
| 3 | JSON Beautifier vs Formatter: What Is the Difference? | Formatting and viewing | `json-formatter` | Draft | Clear distinction. Do not imply a separate "beautifier" product exists unless we name it that. |
| 4 | How to Pretty Print JSON | Formatting and viewing | `json-formatter` | Draft | Very similar to #2/#3; differentiate or consolidate before publishing to avoid near-duplicate intent. |
| 5 | How to Minify JSON Without Changing Its Data | Formatting and viewing | `json-minifier` | Draft | Good fit. Align with minifier behavior (meaning preserved, no repair claim). |
| 6 | JSON Indentation: Two Spaces, Four Spaces, or Tabs? | Formatting and viewing | `json-formatter` | Draft | Practical. Match actual formatter indentation options. |
| 7 | How to Read Nested JSON | Formatting and viewing | `json-viewer`, `json-formatter` | Draft | Good fit for tree viewer + formatter. Keep examples small and non-sensitive. |
| 8 | How to Sort JSON Keys Alphabetically | Formatting and viewing | `json-sorter` | Draft | "Not a semantic guarantee" is a good caution. Verify against sorter behavior (object keys only; arrays untouched). |
| 9 | How to View JSON as a Tree | Formatting and viewing | `json-viewer` | Draft | Good fit. Mention large-input limits only if they match shipped behavior. |
| 10 | How to Open a JSON File | Formatting and viewing | `json-formatter`, `json-viewer`, `json-validator` | Draft | General file-opening advice; keep tool mentions generic. Avoid implying local files are uploaded to a server. |
| 11 | How to Validate JSON Syntax | Validation and syntax errors | `json-validator` | Draft | Core article. Must match actual validator diagnostics/behavior. |
| 12 | JSON Validator vs JSON Schema Validator | Validation and syntax errors | `json-validator` | Draft | Important mismatch: JSON Schema validation is **not** a P0 tool. Keep as educational comparison, but do not link to or promise a schema tool. |
| 13 | How to Find a Missing Comma in JSON | Validation and syntax errors | `json-validator`, `json-repair` | Draft | Good topic. Use cautious diagnostic wording ("may report..."), not exact parser text unless verified. |
| 14 | How to Fix Trailing Commas in JSON | Validation and syntax errors | `json-validator`, `json-repair` | Draft | Good. Distinguish strict JSON vs JSONC/JS objects; match repair behavior. |
| 15 | How to Fix Single Quotes in JSON | Validation and syntax errors | `json-validator`, `json-repair` | Draft | Good. Same strict-JSON distinction as #14. |
| 16 | How to Fix Unquoted JSON Keys | Validation and syntax errors | `json-validator`, `json-repair` | Draft | Good. Same strict-JSON distinction as #14. |
| 17 | How to Fix Unexpected End of JSON Input | Validation and syntax errors | `json-validator`, `json-repair` | Draft | Good. Mention truncation/copy-paste causes; avoid blaming the user. |
| 18 | How to Fix Unexpected Token Errors in JSON | Validation and syntax errors | `json-validator`, `json-repair` | Draft | Good general diagnostic article; avoid claiming one exact parser message across engines. |
| 19 | Why JSON Does Not Support Comments | Validation and syntax errors | `json-validator`, `json-repair` | Draft | Strong "Never..." phrasing is acceptable as safety advice; review tone. Keep the warning about comment-like characters inside strings/URLs. |
| 20 | How to Detect Duplicate JSON Keys | Validation and syntax errors | `json-validator`, `json-repair` | Draft | Strong fit. Must match actual behavior: duplicate keys are reported; describe repair/handling accurately. |

## Specific content checks
- **Article 2 / 8:** "cannot ... guarantee..." / "not a semantic guarantee..." are cautionary and can be kept if phrased clearly.
- **Article 12:** educationally useful, but JSON Schema validation is **not** a P0 tool. Do not imply JSONFormatterHere provides schema validation.
- **Article 19:** "Never strip comment-like characters inside strings..." is strong but good safety advice; keep the meaning, review tone.
- **Articles 13-20:** repair/diagnostic claims must match actual shipped behavior. Avoid quoting exact error messages unless verified against our validator/repair engine.
- **Near-duplicates to watch:** #2/#3/#4 overlap (format/beautify/pretty-print); #11/#12 overlap (syntax vs schema). Differentiate or merge before publishing.

## Recommended publish order (after fixes)
1. #1 What Is JSON?
2. #11 Validate JSON syntax
3. #2 Format JSON online
4. #5 Minify JSON
5. #9 View JSON as a tree
6. #8 Sort JSON keys
7. #13 Missing comma
8. #14 Trailing commas
9. #17 Unexpected end of JSON input
10. #20 Duplicate JSON keys

## Exit criteria for publishing batch 1
- [ ] Each article reviewed by a human for technical accuracy.
- [ ] CTA/privacy text replaced with approved copy.
- [ ] Internal links resolve to published pages only.
- [ ] Tool links point only to released tools.
- [ ] No unverified claims about privacy, security, compatibility, or rankings.
- [ ] Mobile/dark-mode/keyboard check for `/blog` and sampled article pages.
- [ ] Production metadata/canonical/sitemap/robots decided for the final domain.
