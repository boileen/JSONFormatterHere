import json
from pathlib import Path

path = Path('src/content/blog-drafts.json')
drafts = json.loads(path.read_text(encoding='utf-8'))
by_id = {d['id']: d for d in drafts}
ids = list(range(41, 51))

repls = {
41:[
{"type":"paragraph","text":"Escaping a JSON string means writing special characters so the result is valid JSON. For example, quotes, backslashes, and newlines must be escaped inside a JSON string."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"JSON.stringify('He said \"yes\"')"},
{"type":"paragraph","text":"The result is a JSON string literal: \"He said \\\"yes\\\"\". The inner quotes are escaped so the JSON stays valid."},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"Escaping is not encryption and not HTML sanitization. It only makes text safe to represent as JSON."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Parse the escaped value back and confirm you get the original text. Test strings that contain quotes, backslashes, tabs, and newlines."},
{"type":"paragraph","text":"Related reading: How to Unescape JSON Strings; JSON Strings and Escape Characters Explained. For sensitive data, confirm how any tool handles input before use."},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"How to Unescape JSON Strings"},
{"type":"paragraph","text":"JSON Strings and Escape Characters Explained"},
{"type":"paragraph","text":"Technical reference: RFC 8259 (JSON strings)."}
],
42:[
{"type":"paragraph","text":"Unescaping a JSON string usually means parsing a JSON string literal so escape sequences become real characters."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"JSON.parse('\"hello\\\\nworld\"')"},
{"type":"paragraph","text":"The result is a string containing a real newline between `hello` and `world`."},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"Do not remove every backslash. Some escapes represent quotes (`\\\"`), some represent control characters (`\\n`), and some represent a literal backslash (`\\\\`)."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Compare the raw JSON text with the parsed value. If the result looks wrong, check whether the input was double-encoded or missing escaping."},
{"type":"paragraph","text":"Related reading: How to Escape JSON Strings; How to Fix Double Encoded JSON. For sensitive data, confirm how any tool handles input before use."},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"How to Fix Double Encoded JSON"},
{"type":"paragraph","text":"JSON Strings and Escape Characters Explained"},
{"type":"paragraph","text":"Technical reference: RFC 8259 (JSON strings)."}
],
43:[
{"type":"paragraph","text":"Double-encoded JSON happens when JSON text is encoded as a string one extra time. You see lots of escaped quotes like `\\\"` and the value behaves like text instead of an object."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"const raw = JSON.stringify(JSON.stringify({id:1}));\n// raw is '\"{\\\"id\\\":1}\"'\nconst once = JSON.parse(raw);\nconst value = JSON.parse(once);"},
{"type":"paragraph","text":"The first parse returns JSON text. The second parse returns the actual object. Only do the second parse when your data contract really expects embedded JSON."},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"A string that contains JSON-like text may intentionally be a string. Do not auto-decode repeatedly without understanding the expected schema."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Inspect the value type after each parse. Stop when you reach the expected type (object, array, string, etc.) defined by your application."},
{"type":"paragraph","text":"Related reading: How to Unescape JSON Strings; How to Convert a JSON String to an Object. For sensitive data, confirm how any tool handles input before use."},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"How to Convert a JSON String to an Object"},
{"type":"paragraph","text":"JSON Strings and Escape Characters Explained"},
{"type":"paragraph","text":"Technical reference: RFC 8259 (JSON strings)."}
],
44:[
{"type":"paragraph","text":"Backslashes in JSON strings must be escaped. This comes up often with Windows file paths."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"{\"path\":\"C:\\\\Users\\\\Ava\\\\report.json\"}"},
{"type":"paragraph","text":"After parsing, the string value contains single backslashes: `C:\\Users\\Ava\\report.json`."},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"Do not blindly double every backslash. Existing valid escapes like `\\n`, `\\t`, or `\\\"` have specific meanings."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Parse the JSON and inspect the resulting string value. Confirm the path or text matches what the application expects."},
{"type":"paragraph","text":"Related reading: How to Escape JSON Strings; How to Encode Newlines in JSON. For sensitive data, confirm how any tool handles input before use."},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"How to Encode Newlines in JSON"},
{"type":"paragraph","text":"JSON Strings and Escape Characters Explained"},
{"type":"paragraph","text":"Technical reference: RFC 8259 (JSON strings)."}
],
45:[
{"type":"paragraph","text":"A newline inside a JSON string must be written as the escape sequence `\\n`. A raw line break inside a quoted JSON string makes the JSON invalid."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"{\"note\":\"first\\nsecond\"}"},
{"type":"paragraph","text":"The JSON text contains `\\n`. After parsing, the string value contains an actual newline character."},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"Use `\\n` for a newline character inside a string value. Do not confuse this with pretty-printed JSON, where real line breaks appear outside strings for readability."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Validate the JSON, then parse it and check the resulting string. If you expected two lines, confirm the parsed value contains a newline."},
{"type":"paragraph","text":"Related reading: JSON Strings and Escape Characters Explained; How to Escape JSON Strings. For sensitive data, confirm how any tool handles input before use."},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"JSON Strings and Escape Characters Explained"},
{"type":"paragraph","text":"How to Escape JSON Strings"},
{"type":"paragraph","text":"Technical reference: RFC 8259 (JSON strings)."}
],
46:[
{"type":"paragraph","text":"JSON strings are Unicode text. Characters can appear directly (when properly encoded) or as `\\uXXXX` escape sequences."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"{\"letter\":\"\\u00E9\",\"emoji\":\"😀\"}"},
{"type":"paragraph","text":"`\\u00E9` represents `é`. Emoji can also be represented by escape sequences, but direct UTF-8 characters are common when the file is encoded correctly."},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"Invalid or unpaired surrogate escapes can cause interoperability problems. Use well-formed Unicode text and UTF-8 encoding for JSON exchanged between systems."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Parse the JSON and confirm the decoded characters display as expected. If characters look corrupted, check both the JSON escapes and the file/transport encoding."},
{"type":"paragraph","text":"Related reading: JSON Encoding Errors: UTF-8 and BOM; JSON Strings and Escape Characters Explained. For sensitive data, confirm how any tool handles input before use."},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"JSON Encoding Errors: UTF-8 and BOM"},
{"type":"paragraph","text":"JSON Strings and Escape Characters Explained"},
{"type":"paragraph","text":"Technical reference: RFC 8259 (JSON strings and Unicode)."}
],
47:[
{"type":"paragraph","text":"JSON exchanged between systems should be encoded as UTF-8. A UTF-8 BOM (byte order mark) at the start of a JSON file can cause parsing problems in some environments."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"# Python: check for a UTF-8 BOM\nimport pathlib\nprint(pathlib.Path('data.json').read_bytes()[:3])"},
{"type":"paragraph","text":"The bytes `b'\\xef\\xbb\\xbf'` indicate a UTF-8 BOM."},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"Some tools accept a BOM and others do not. Remove only a real leading BOM; do not delete valid bytes from the JSON content."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Check the file encoding, remove a leading BOM if needed, then validate the JSON. Confirm the parsed content is unchanged."},
{"type":"paragraph","text":"Related reading: How Unicode Works in JSON; How to Open a JSON File. For sensitive data, confirm how any tool handles input before use."},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"How Unicode Works in JSON"},
{"type":"paragraph","text":"How to Open a JSON File"},
{"type":"paragraph","text":"Technical reference: RFC 8259 (character encoding)."}
],
48:[
{"type":"paragraph","text":"Converting a value to a JSON string means serializing it into JSON text. In JavaScript, this is usually done with `JSON.stringify()`."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"const value = { status: \"ready\" };\nconst jsonText = JSON.stringify(value);\n// jsonText is '{\"status\":\"ready\"}'"},
{"type":"paragraph","text":"The result is a string containing JSON."},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"`String(value)` does not produce JSON for objects. Use a JSON serializer so keys, quotes, and nested values are encoded correctly."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Parse the serialized text back with a JSON parser and confirm the structure and values match the original data."},
{"type":"paragraph","text":"Related reading: JSON.stringify Explained With Examples; How to Convert a JSON String to an Object. For sensitive data, confirm how any tool handles input before use."},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"JSON.stringify Explained With Examples"},
{"type":"paragraph","text":"How to Convert a JSON String to an Object"},
{"type":"paragraph","text":"Technical reference: MDN Web Docs — JSON.stringify()."}
],
49:[
{"type":"paragraph","text":"Converting a JSON string to an object means parsing JSON text into a runtime value. In JavaScript, use `JSON.parse()`."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"const value = JSON.parse('{\"status\":\"ready\"}');\nconsole.log(value.status); // \"ready\""},
{"type":"paragraph","text":"The parsed result can be an object, array, string, number, boolean, or null depending on the JSON."},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"If parsing fails, the input may be invalid JSON, double-encoded JSON, or not JSON at all. Check the error location and the source of the text."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"After parsing, confirm the expected type and fields. For untrusted input, handle parse errors safely."},
{"type":"paragraph","text":"Related reading: JSON.parse Explained With Examples; How to Fix Double Encoded JSON. For sensitive data, confirm how any tool handles input before use."},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"JSON.parse Explained With Examples"},
{"type":"paragraph","text":"How to Fix Double Encoded JSON"},
{"type":"paragraph","text":"Technical reference: MDN Web Docs — JSON.parse()."}
],
50:[
{"type":"paragraph","text":"AI-generated JSON often looks close to valid JSON but may include Markdown fences, comments, trailing commas, or missing closing brackets. Treat it as untrusted input and validate it."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"```json\n{\"answer\":42}\n```"},
{"type":"paragraph","text":"If your application expects raw JSON, remove the Markdown fence and parse the inner value. If the JSON is also malformed, review the repair before using it."},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"Do not guess missing data. If the output was truncated or contains placeholders, fix the source prompt or regenerate the data instead of inventing values."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Validate the final JSON, review any automated repair, and confirm the structure matches the schema or fields your application expects."},
{"type":"paragraph","text":"Related reading: How to Validate JSON Syntax; How to Fix Trailing Commas in JSON. For sensitive data, confirm how any tool handles input before use."},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"How to Validate JSON Syntax"},
{"type":"paragraph","text":"How to Fix Trailing Commas in JSON"},
{"type":"paragraph","text":"Technical reference: RFC 8259 (The JavaScript Object Notation (JSON) Data Interchange Format)."}
],
}

for i in ids:
    d = by_id[i]
    d['status'] = 'reviewed-draft'
    d['blocks'] = repls[i]

path.write_text(json.dumps(drafts, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print('updated', len(ids))
