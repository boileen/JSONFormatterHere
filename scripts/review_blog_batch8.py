import json
from pathlib import Path
path = Path('src/content/blog-drafts.json')
drafts = json.loads(path.read_text(encoding='utf-8'))
by_id = {d['id']: d for d in drafts}
ids=list(range(81,91))
note="For sensitive data, confirm how any tool handles input before use."
repls={
81:[
{"type":"paragraph","text":"Inspecting a JSON API response means looking at more than the body. You also need the HTTP status code, headers, and the API contract you expected."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"HTTP/1.1 200 OK\nContent-Type: application/json\n\n{\"status\":\"ok\",\"data\":[{\"id\":1}]}"},
{"type":"paragraph","text":"Check the status first, confirm the content type, then parse the JSON and inspect the fields your code depends on."},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"A `200 OK` response can still contain invalid JSON or the wrong data shape. Also check for error objects, empty arrays, pagination fields, and missing keys."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Use a test endpoint or sanitized sample. Compare the actual response with the expected schema/contract and handle error responses separately from parse errors."},
{"type":"paragraph","text":"Related reading: How to Validate JSON Syntax; How to Send JSON With the Fetch API. " + note},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"How to Validate JSON Syntax"},
{"type":"paragraph","text":"How to Send JSON With the Fetch API"},
{"type":"paragraph","text":"Technical reference: MDN Web Docs — HTTP messages and Fetch API."}
],
82:[
{"type":"paragraph","text":"The Fetch API can send JSON by serializing the data and setting the correct `Content-Type` header."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"const response = await fetch('/api/items', {\n  method: 'POST',\n  headers: { 'Content-Type': 'application/json' },\n  body: JSON.stringify({ name: 'Pen' })\n});\n\nif (!response.ok) throw new Error(`HTTP ${response.status}`);\nconst data = await response.json();"},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"`fetch()` rejects on network failures, but it does not reject just because the HTTP status is 404 or 500. Also check whether the response is actually JSON before calling `response.json()`."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Test against a safe endpoint. Inspect request headers/body, status code, and response body. Handle both HTTP errors and JSON parse errors."},
{"type":"paragraph","text":"Related reading: How to Inspect a JSON API Response; How to Send JSON With curl. " + note},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"How to Inspect a JSON API Response"},
{"type":"paragraph","text":"How to Send JSON With curl"},
{"type":"paragraph","text":"Technical reference: MDN Web Docs — Fetch API."}
],
83:[
{"type":"paragraph","text":"`curl` can send JSON in an HTTP request body. You usually need a `Content-Type: application/json` header and a JSON payload."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"curl -X POST https://example.com/api/items \\\n  -H 'Content-Type: application/json' \\\n  -d '{\"name\":\"Pen\"}'"},
{"type":"paragraph","text":"Replace the URL with an endpoint you are authorized to test."},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"Shell quoting rules differ between Windows, macOS, and Linux. Avoid putting secrets directly in command history, and do not send real tokens to example endpoints."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Inspect the response status and body. If the server rejects the request, confirm the JSON is valid and the required headers are present."},
{"type":"paragraph","text":"Related reading: How to Send JSON With the Fetch API; How to Inspect a JSON API Response. " + note},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"How to Send JSON With the Fetch API"},
{"type":"paragraph","text":"How to Inspect a JSON API Response"},
{"type":"paragraph","text":"Technical reference: curl documentation."}
],
84:[
{"type":"paragraph","text":"Postman can help you debug JSON APIs by sending requests and inspecting responses in a readable UI."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"{\n  \"name\": \"Pen\",\n  \"qty\": 2\n}"},
{"type":"paragraph","text":"Set the request body to raw JSON, choose the correct method and URL, send the request, then inspect the status code, headers, and response body."},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"Do not store real secrets, tokens, or customer data in shared collections or screenshots. Use test credentials and sanitized payloads."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Confirm the request body is valid JSON, the server returns the expected status, and the response structure matches what your client expects."},
{"type":"paragraph","text":"Related reading: How to Inspect a JSON API Response; How to Validate Webhook JSON Payloads. " + note},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"How to Inspect a JSON API Response"},
{"type":"paragraph","text":"How to Validate Webhook JSON Payloads"},
{"type":"paragraph","text":"Technical reference: Postman Learning Center."}
],
85:[
{"type":"paragraph","text":"If an API returns HTML instead of JSON, the problem is usually upstream: wrong URL, auth redirect, error page, proxy response, or missing `Accept`/route handling."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"<!doctype html><html><head><title>Sign in</title>..."},
{"type":"paragraph","text":"This is HTML, not JSON. Check the status code, final URL, and `Content-Type` header before trying to parse it as JSON."},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"Do not try to “repair” HTML into JSON. Fix the request or server behavior that caused the HTML response."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Check status, headers, auth, and endpoint path. Reproduce with a minimal request and confirm the server returns `application/json` when JSON is expected."},
{"type":"paragraph","text":"Related reading: How to Inspect a JSON API Response; How to Handle Empty JSON API Responses. " + note},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"How to Inspect a JSON API Response"},
{"type":"paragraph","text":"How to Handle Empty JSON API Responses"},
{"type":"paragraph","text":"Technical reference: MDN Web Docs — HTTP headers and Fetch API."}
],
86:[
{"type":"paragraph","text":"An empty JSON API response is sometimes valid. For example, a `204 No Content` response usually has no body and should not be parsed as JSON."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"HTTP/1.1 204 No Content"},
{"type":"paragraph","text":"In this case, handle the success state without calling a JSON parser."},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"An empty string is not valid JSON. Also check the API contract: some endpoints return `{}` or `null`, while others return no body at all."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Test success and error cases. Confirm your code checks status/content length/body presence before parsing JSON."},
{"type":"paragraph","text":"Related reading: How to Inspect a JSON API Response; How to Fix an API Returning HTML Instead of JSON. " + note},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"How to Inspect a JSON API Response"},
{"type":"paragraph","text":"How to Fix an API Returning HTML Instead of JSON"},
{"type":"paragraph","text":"Technical reference: MDN Web Docs — HTTP 204 No Content."}
],
87:[
{"type":"paragraph","text":"Paginated JSON APIs return data in chunks. The response usually includes items plus a cursor, page token, offset, or next link."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"{\n  \"items\": [{\"id\":1}],\n  \"nextCursor\": \"abc\"\n}"},
{"type":"paragraph","text":"Request the next page using the API's documented parameter (for example `cursor=abc`) until the API indicates there are no more results."},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"Do not guess pagination rules. Cursors may be opaque strings, may expire, and may not be numeric. Also handle duplicates, retries, and rate limits safely."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Test first page, middle page, and last page. Confirm you stop correctly and do not miss or duplicate records."},
{"type":"paragraph","text":"Related reading: How to Inspect a JSON API Response; How to Flatten Nested JSON. " + note},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"How to Inspect a JSON API Response"},
{"type":"paragraph","text":"How to Flatten Nested JSON"},
{"type":"paragraph","text":"Technical reference: API provider documentation for the specific pagination scheme."}
],
88:[
{"type":"paragraph","text":"Redacting sensitive JSON logs means removing or masking secrets before they are stored, displayed, or sent to logging systems."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"{\"email\":\"demo@example.com\",\"accessToken\":\"secret-value\"}"},
{"type":"paragraph","text":"A safer log might remove `accessToken` and mask `email` if the full value is not needed."},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"Redact before logging or transmitting data. Hiding values only in the UI is not enough. Watch for secrets in nested objects, headers, query params, and error traces too."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Test with sample payloads containing tokens, passwords, and personal data. Confirm the redacted output still preserves useful debugging fields."},
{"type":"paragraph","text":"Related reading: How to Validate Webhook JSON Payloads; How to Remove a Field From JSON. " + note},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"How to Remove a Field From JSON"},
{"type":"paragraph","text":"How to Validate Webhook JSON Payloads"},
{"type":"paragraph","text":"Technical reference: OWASP Logging Cheat Sheet."}
],
89:[
{"type":"paragraph","text":"Validating a webhook JSON payload means checking authenticity first, then parsing and validating the JSON structure."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"{\"event\":\"order.created\",\"id\":\"evt_1\"}"},
{"type":"paragraph","text":"Before trusting this payload, verify the webhook signature using the provider's documented method and the raw request body. Then parse the JSON and validate required fields."},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"Do not parse and reformat the body before signature verification unless the provider explicitly requires it. Signature checks often depend on the exact raw bytes."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Test with a valid signed request, an invalid signature, and a malformed payload. Confirm your handler rejects bad requests safely."},
{"type":"paragraph","text":"Related reading: How to Inspect a JSON API Response; How to Validate JSON Syntax. " + note},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"How to Inspect a JSON API Response"},
{"type":"paragraph","text":"How to Validate JSON Syntax"},
{"type":"paragraph","text":"Technical reference: Your webhook provider's signature verification docs."}
],
90:[
{"type":"paragraph","text":"Debugging a JSON config file means checking both syntax and application-specific rules. A file can be valid JSON and still be rejected by the app."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"{\n  \"timeout\": 30,\n  \"debug\": false\n}"},
{"type":"paragraph","text":"Validate the JSON first. Then compare field names, types, and allowed values with the application's documentation."},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"Common issues include trailing commas, wrong types (`\"30\"` vs `30`), unknown keys, missing required fields, and comments in strict JSON files."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Test config changes in a safe environment. Keep a backup of the last working file and change one setting at a time when debugging."},
{"type":"paragraph","text":"Related reading: How to Validate JSON Syntax; Why JSON Does Not Support Comments. " + note},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"How to Validate JSON Syntax"},
{"type":"paragraph","text":"Why JSON Does Not Support Comments"},
{"type":"paragraph","text":"Technical reference: RFC 8259 (The JavaScript Object Notation (JSON) Data Interchange Format)."}
],
}
for i in ids:
    d=by_id[i]; d['status']='reviewed-draft'; d['blocks']=repls[i]
path.write_text(json.dumps(drafts, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print('updated', len(ids))
