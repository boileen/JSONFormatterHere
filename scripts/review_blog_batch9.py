import json
from pathlib import Path
path = Path('src/content/blog-drafts.json')
drafts = json.loads(path.read_text(encoding='utf-8'))
by_id = {d['id']: d for d in drafts}
ids=list(range(91,101))
note="For sensitive data, confirm how any tool handles input before use."
repls={
91:[
{"type":"paragraph","text":"JSON and XML can both represent structured data, but they are designed for different styles of use. JSON is common in web APIs. XML is common in document-oriented systems, markup, and older integrations."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"JSON: {\"title\":\"Guide\"}\nXML: <title>Guide</title>"},
{"type":"paragraph","text":"JSON uses objects/arrays/values. XML uses elements, attributes, and text nodes, which can be useful for document markup."},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"Neither format is always better. Choose based on the systems you need to support, schema/validation needs, readability, and tooling. Parser settings and security also matter (for example, XML entity handling)."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Test with representative data and the real systems that will consume it. Confirm parsing, validation, and character/encoding behavior before choosing a format."},
{"type":"paragraph","text":"Related reading: JSON vs YAML for Configuration Files; How to Convert JSON to XML. " + note},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"JSON vs YAML for Configuration Files"},
{"type":"paragraph","text":"How to Convert JSON to XML"},
{"type":"paragraph","text":"Technical reference: RFC 8259 (JSON) and W3C XML 1.0."}
],
92:[
{"type":"paragraph","text":"JSON and YAML are both used for configuration, but they behave differently. JSON is strict and simple. YAML is more flexible and supports comments, but that flexibility can cause surprises."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"JSON:\n{\"port\":8080}\n\nYAML:\nport: 8080"},
{"type":"paragraph","text":"YAML can be easier to read for config files, but values like `yes`, `no`, or `0012` may need quoting depending on YAML rules and parser behavior."},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"Use the format your application expects. If you use YAML, test parsing with the same parser/version used in production. If you use JSON, remember comments and trailing commas are not allowed."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Validate the config in the target application or parser. Test edge-case values (booleans, numbers, strings with leading zeros, and multiline text)."},
{"type":"paragraph","text":"Related reading: JSON vs JSONC: Comments and Compatibility; How to Convert YAML to JSON. " + note},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"JSON vs JSONC: Comments and Compatibility"},
{"type":"paragraph","text":"How to Convert YAML to JSON"},
{"type":"paragraph","text":"Technical reference: RFC 8259 (JSON) and YAML 1.2 specification."}
],
93:[
{"type":"paragraph","text":"JSON and CSV are used for data exchange, but they fit different shapes. CSV is best for flat tables. JSON is better when data is nested or has mixed structures."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"JSON:\n[{\"id\":1,\"tags\":[\"a\",\"b\"]}]"},
{"type":"paragraph","text":"In CSV, `tags` needs a flattening rule (for example separate columns or a joined string). In JSON, the array can be represented directly."},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"CSV has no standard way to represent nested data or data types. Delimiters, quoting, and spreadsheet behavior can also change values."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Choose based on the data shape and the receiving system. Test a sample with nested values, commas, quotes, empty fields, and special characters."},
{"type":"paragraph","text":"Related reading: How to Convert JSON to CSV; How to Convert CSV to JSON. " + note},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"How to Convert JSON to CSV"},
{"type":"paragraph","text":"How to Convert CSV to JSON"},
{"type":"paragraph","text":"Technical reference: RFC 8259 (JSON) and RFC 4180 (CSV)."}
],
94:[
{"type":"paragraph","text":"JSON and JSONL (JSON Lines) are related but different. A normal JSON file usually contains one JSON value. A JSONL file contains one JSON value per line."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"{\"id\":1}\n{\"id\":2}"},
{"type":"paragraph","text":"Each line is a separate JSON object. You parse line by line, not as one big JSON array."},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"JSONL is useful for logs and large datasets because it can be streamed. But blank lines, broken lines, and embedded unescaped newlines can cause errors."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Confirm which format the producer/consumer expects. For JSONL, test line-by-line parsing and error handling for bad lines."},
{"type":"paragraph","text":"Related reading: How to Process Large JSON Files; How to Validate JSON Syntax. " + note},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"How to Process Large JSON Files"},
{"type":"paragraph","text":"How to Validate JSON Syntax"},
{"type":"paragraph","text":"Technical reference: JSON Lines website/spec conventions and RFC 8259 (JSON)."}
],
95:[
{"type":"paragraph","text":"JSONC means “JSON with comments” in some tools and editors. It is useful for config files, but it is not the same as standard JSON."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"{\n  // development port\n  \"port\": 8080\n}"},
{"type":"paragraph","text":"A JSONC-aware tool may accept this. A strict JSON parser will reject it because of the comment."},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"JSONC support varies by tool. Trailing commas may also be accepted in some JSONC contexts but not in strict JSON. Use the format your target system expects."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"If the target needs strict JSON, remove comments and trailing commas before parsing. Validate with a strict JSON validator."},
{"type":"paragraph","text":"Related reading: Why JSON Does Not Support Comments; JSON vs JSON5: Key Syntax Differences. " + note},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"Why JSON Does Not Support Comments"},
{"type":"paragraph","text":"JSON vs JSON5: Key Syntax Differences"},
{"type":"paragraph","text":"Technical reference: RFC 8259 (JSON); JSONC behavior is tool-specific."}
],
96:[
{"type":"paragraph","text":"JSON5 is a human-friendly extension of JSON syntax. It allows features like comments, unquoted keys, single quotes, and trailing commas, but it is not standard JSON."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"{name:'Ada', // comment\n age:30,}"},
{"type":"paragraph","text":"A JSON5 parser may accept this. A strict JSON parser will reject it."},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"If another system expects strict JSON, convert JSON5 to JSON first. Also test values that do not exist in standard JSON (such as non-finite numbers) and define how they should be handled."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Parse with a JSON5 parser, serialize to strict JSON, then validate the result with a strict JSON parser."},
{"type":"paragraph","text":"Related reading: JSON vs JSONC: Comments and Compatibility; How to Validate JSON Syntax. " + note},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"JSON vs JSONC: Comments and Compatibility"},
{"type":"paragraph","text":"How to Validate JSON Syntax"},
{"type":"paragraph","text":"Technical reference: JSON5 specification and RFC 8259 (JSON)."}
],
97:[
{"type":"paragraph","text":"Large JSON files can be slow to open, parse, and inspect because many tools load the whole document into memory. The right approach depends on file size and what you need to do."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"A 2 GB JSON array of records"},
{"type":"paragraph","text":"Instead of loading everything into a browser tab at once, use a streaming parser, command-line tools, or a line-oriented format like JSONL when possible."},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"Browser-based tools may have practical size limits. Very large inputs can make a tab unresponsive. Avoid workflows that promise unlimited file handling."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Test with representative file sizes. Measure memory use, parse time, and whether the output is complete. For production processing, prefer streaming and clear limits."},
{"type":"paragraph","text":"Related reading: JSON vs JSONL: When to Use Each; How to Minify JSON Without Changing Its Data. " + note},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"JSON vs JSONL: When to Use Each"},
{"type":"paragraph","text":"How to Minify JSON Without Changing Its Data"},
{"type":"paragraph","text":"Technical reference: RFC 8259 (JSON)."}
],
98:[
{"type":"paragraph","text":"JSON minification and gzip compression both reduce size, but they work differently. Minification removes unnecessary whitespace. Gzip compresses bytes for transfer or storage."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"{\n  \"message\": \"hello\"\n}"},
{"type":"paragraph","text":"Minified JSON might be {\"message\":\"hello\"}. Gzip then compresses that text into binary data for transport."},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"Minified JSON is still JSON. Gzipped data is not readable JSON until it is decompressed. Also measure real size savings on your actual payloads."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Compare original, minified, and gzipped sizes. Confirm the minified JSON parses to the same data and that clients can decompress gzip responses correctly."},
{"type":"paragraph","text":"Related reading: How to Minify JSON Without Changing Its Data; JSON vs JSONL: When to Use Each. " + note},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"How to Minify JSON Without Changing Its Data"},
{"type":"paragraph","text":"JSON vs JSONL: When to Use Each"},
{"type":"paragraph","text":"Technical reference: RFC 8259 (JSON) and RFC 1952/Gzip-related HTTP content encoding docs."}
],
99:[
{"type":"paragraph","text":"Using an online JSON formatter can be safe for non-sensitive data, but you should understand how the tool handles your input before pasting anything private."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"{\"apiKey\":\"REDACTED\",\"email\":\"demo@example.com\"}"},
{"type":"paragraph","text":"Before using a real payload, test with sanitized sample data and check whether the tool makes network requests while you format or validate."},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"A “client-side” claim is a good sign, but it is not the same as a full security review. Also consider browser extensions, copied output, and any site policies that apply. Avoid pasting secrets, tokens, or personal data into tools you do not trust."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Use sample data first, inspect network activity in browser devtools, and review the tool's privacy/security documentation. Follow your organization's rules for sensitive data."},
{"type":"paragraph","text":"Related reading: How to Test a JSON Formatter Before Using It; How to Redact Sensitive JSON Logs. " + note},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"How to Test a JSON Formatter Before Using It"},
{"type":"paragraph","text":"How to Redact Sensitive JSON Logs"},
{"type":"paragraph","text":"Technical reference: OWASP data protection guidance."}
],
100:[
{"type":"paragraph","text":"Before trusting a JSON formatter, test it with cases that reveal common bugs. A good formatter should keep meaning intact, not just make the output look pretty."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"{\"id\":\"9007199254740993\",\"text\":\"a b\",\"list\":[2,1]}"},
{"type":"paragraph","text":"After formatting, check that the long ID stays the same, the space inside `text` stays the same, and the array order stays `[2,1]`."},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"Also test invalid JSON, duplicate keys, nested objects, Unicode, escaped characters, and large inputs. A plain object comparison may hide issues like key-order changes or duplicate-key handling."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Use a small test suite with known inputs/outputs. Compare raw text where needed, validate parse results, and confirm the tool reports errors clearly instead of guessing."},
{"type":"paragraph","text":"Related reading: How to Format JSON Online; How to Minify JSON Without Changing Its Data. " + note},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"How to Format JSON Online"},
{"type":"paragraph","text":"How to Minify JSON Without Changing Its Data"},
{"type":"paragraph","text":"Technical reference: RFC 8259 (The JavaScript Object Notation (JSON) Data Interchange Format)."}
],
}
for i in ids:
    d=by_id[i]; d['status']='reviewed-draft'; d['blocks']=repls[i]
path.write_text(json.dumps(drafts, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print('updated', len(ids))
