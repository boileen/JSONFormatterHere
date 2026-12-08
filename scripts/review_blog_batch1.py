import json
from pathlib import Path

path = Path('src/content/blog-drafts.json')
drafts = json.loads(path.read_text(encoding='utf-8'))
by_id = {d['id']: d for d in drafts}

# First reviewed batch (draft content reviewed for obvious issues; not public).
target_ids = [1, 11, 2, 5, 9, 8, 13, 14, 17, 20]

replacements = {
    1: {
        'blocks': [
            {"type": "paragraph", "text": "JSON (JavaScript Object Notation) is a text format for structured data. Systems use it for configuration, APIs, and data exchange because it is easy for software to parse and readable for people."},
            {"type": "heading", "text": "A worked example"},
            {"type": "paragraph", "text": "{\"product\":\"Notebook\",\"price\":4.5,\"available\":true}"},
            {"type": "paragraph", "text": "This object has three members. \"price\" is a number, not a quoted string. \"available\" is a boolean."},
            {"type": "heading", "text": "JSON value types"},
            {"type": "paragraph", "text": "JSON values can be objects, arrays, strings, numbers, booleans (true/false), or null. Objects use named members in curly braces. Arrays use ordered values in square brackets."},
            {"type": "heading", "text": "What to watch for"},
            {"type": "paragraph", "text": "JSON is data, not executable code. It also has strict syntax rules: keys and strings use double quotes, and comments/trailing commas are not part of standard JSON."},
            {"type": "heading", "text": "How to check your result"},
            {"type": "paragraph", "text": "Use a copy of your input when testing. After formatting or validating, compare the output with the original and confirm quoted text, numbers, and array order are unchanged."},
            {"type": "paragraph", "text": "Related reading: How to Format JSON Online; How to Validate JSON Syntax. For sensitive data, confirm how any tool handles input before use."},
            {"type": "heading", "text": "Related guides"},
            {"type": "paragraph", "text": "How to Format JSON Online"},
            {"type": "paragraph", "text": "How to Validate JSON Syntax"},
            {"type": "paragraph", "text": "Technical reference: RFC 8259 (The JavaScript Object Notation (JSON) Data Interchange Format)."}
        ]
    },
    11: {
        'blocks': [
            {"type": "paragraph", "text": "Validating JSON checks whether the text follows JSON syntax rules. It can catch missing commas, broken strings, unmatched brackets, and other structural errors before another system reads the data."},
            {"type": "heading", "text": "A worked example"},
            {"type": "paragraph", "text": "{\"id\":7,\"active\":true,}"},
            {"type": "paragraph", "text": "This example is invalid because it has a trailing comma. A validator should report a syntax error near the comma or closing brace."},
            {"type": "heading", "text": "What to watch for"},
            {"type": "paragraph", "text": "Syntax validation is different from schema validation. A document can be valid JSON but still have the wrong fields, types, or business values for your application."},
            {"type": "heading", "text": "How to check your result"},
            {"type": "paragraph", "text": "Reproduce the problem with a small sample, fix the reported issue, then validate the full document again. Also confirm the data still matches the structure your application expects."},
            {"type": "paragraph", "text": "Related reading: JSON Validator vs JSON Schema Validator; How to Find a Missing Comma in JSON. For sensitive data, confirm how any tool handles input before use."},
            {"type": "heading", "text": "Related guides"},
            {"type": "paragraph", "text": "JSON Validator vs JSON Schema Validator"},
            {"type": "paragraph", "text": "How to Find a Missing Comma in JSON"},
            {"type": "paragraph", "text": "Technical reference: RFC 8259 (The JavaScript Object Notation (JSON) Data Interchange Format)."}
        ]
    },
    2: {
        'blocks': [
            {"type": "paragraph", "text": "Formatting JSON adds indentation and line breaks outside strings so the structure is easier to read. It does not change the meaning of valid JSON values."},
            {"type": "heading", "text": "A worked example"},
            {"type": "paragraph", "text": "{\"team\":{\"name\":\"Blue\",\"members\":[\"Ava\",\"Sam\"]}}"},
            {"type": "paragraph", "text": "After formatting, the nested object and array appear on separate indented lines. The values stay the same; only spacing outside strings changes."},
            {"type": "heading", "text": "What to watch for"},
            {"type": "paragraph", "text": "Formatting cannot fix every invalid input. If the JSON is broken, validate it first or use a repair workflow that shows the proposed changes before you accept them."},
            {"type": "heading", "text": "How to check your result"},
            {"type": "paragraph", "text": "Use a copy of your input and compare the formatted output with the original. Check quoted text, numbers, and array order before replacing the source document."},
            {"type": "paragraph", "text": "Related reading: What Is JSON? A Practical Guide; How to Validate JSON Syntax. For sensitive data, confirm how any tool handles input before use."},
            {"type": "heading", "text": "Related guides"},
            {"type": "paragraph", "text": "JSON Beautifier vs Formatter: What Is the Difference?"},
            {"type": "paragraph", "text": "How to Validate JSON Syntax"},
            {"type": "paragraph", "text": "Technical reference: RFC 8259 (The JavaScript Object Notation (JSON) Data Interchange Format)."}
        ]
    },
    5: {
        'blocks': [
            {"type": "paragraph", "text": "Minifying JSON removes unnecessary whitespace outside strings. It makes the payload smaller, but it should not change the data."},
            {"type": "heading", "text": "A worked example"},
            {"type": "paragraph", "text": "{\n  \"name\": \"Ada\",\n  \"roles\": [\"admin\", \"editor\"]\n}"},
            {"type": "paragraph", "text": "A minified version becomes: {\"name\":\"Ada\",\"roles\":[\"admin\",\"editor\"]}. The values and structure are the same."},
            {"type": "heading", "text": "What to watch for"},
            {"type": "paragraph", "text": "Only whitespace outside strings should be removed. Spaces inside a JSON string are part of the value and must stay."},
            {"type": "heading", "text": "How to check your result"},
            {"type": "paragraph", "text": "Minify a copy of the input, then parse or validate the result. If the data is important, compare the parsed values before using the minified output."},
            {"type": "paragraph", "text": "Related reading: How to Format JSON Online; What Is JSON? A Practical Guide. For sensitive data, confirm how any tool handles input before use."},
            {"type": "heading", "text": "Related guides"},
            {"type": "paragraph", "text": "How to Format JSON Online"},
            {"type": "paragraph", "text": "What Is JSON? A Practical Guide"},
            {"type": "paragraph", "text": "Technical reference: RFC 8259 (The JavaScript Object Notation (JSON) Data Interchange Format)."}
        ]
    },
    9: {
        'blocks': [
            {"type": "paragraph", "text": "A tree view shows JSON as expandable objects and arrays. It is useful when the document is deeply nested and hard to read as raw text."},
            {"type": "heading", "text": "A worked example"},
            {"type": "paragraph", "text": "{\"user\":{\"name\":\"Ada\",\"roles\":[\"admin\",\"editor\"]}}"},
            {"type": "paragraph", "text": "In a tree view, you can expand \"user\", then expand \"roles\" to inspect each item without scrolling through one long line."},
            {"type": "heading", "text": "What to watch for"},
            {"type": "paragraph", "text": "A tree view is a way to inspect data. It should not hide duplicate-key problems or change values. For very large files, check whether the viewer has a size limit."},
            {"type": "heading", "text": "How to check your result"},
            {"type": "paragraph", "text": "Use a copy of your input and inspect key paths, array indexes, and values. If you need to edit, compare the final text with the original before saving it."},
            {"type": "paragraph", "text": "Related reading: How to Read Nested JSON; How to Format JSON Online. For sensitive data, confirm how any tool handles input before use."},
            {"type": "heading", "text": "Related guides"},
            {"type": "paragraph", "text": "How to Read Nested JSON"},
            {"type": "paragraph", "text": "How to Format JSON Online"},
            {"type": "paragraph", "text": "Technical reference: RFC 8259 (The JavaScript Object Notation (JSON) Data Interchange Format)."}
        ]
    },
    8: {
        'blocks': [
            {"type": "paragraph", "text": "Sorting JSON keys alphabetically can make objects easier to compare during reviews or diffs. It should only reorder object member names, not array items."},
            {"type": "heading", "text": "A worked example"},
            {"type": "paragraph", "text": "{\"z\":1,\"a\":2}"},
            {"type": "paragraph", "text": "After sorting keys, the object becomes {\"a\":2,\"z\":1}. The values stay the same."},
            {"type": "heading", "text": "What to watch for"},
            {"type": "paragraph", "text": "Object member order is not usually meaningful in JSON. Do not use key sorting when the original order matters, and do not reorder arrays unless you intentionally mean to change sequence."},
            {"type": "heading", "text": "How to check your result"},
            {"type": "paragraph", "text": "Compare the sorted output with the original. Confirm keys moved as expected, array order stayed the same, and values were not changed."},
            {"type": "paragraph", "text": "Related reading: What Is JSON? A Practical Guide; How to View JSON as a Tree. For sensitive data, confirm how any tool handles input before use."},
            {"type": "heading", "text": "Related guides"},
            {"type": "paragraph", "text": "How to View JSON as a Tree"},
            {"type": "paragraph", "text": "How to Validate JSON Syntax"},
            {"type": "paragraph", "text": "Technical reference: RFC 8259 (The JavaScript Object Notation (JSON) Data Interchange Format)."}
        ]
    },
    13: {
        'blocks': [
            {"type": "paragraph", "text": "A missing comma is a common JSON syntax error. In objects and arrays, commas separate values; when one is missing, the parser cannot tell where one value ends and the next begins."},
            {"type": "heading", "text": "A worked example"},
            {"type": "paragraph", "text": "{\"name\":\"Ada\" \"role\":\"admin\"}"},
            {"type": "paragraph", "text": "This is invalid because there is no comma between the two object members. The fix is to add a comma after \"Ada\"."},
            {"type": "heading", "text": "What to watch for"},
            {"type": "paragraph", "text": "The parser may report the error at the next token, not exactly where the comma is missing. Check the characters just before the reported location."},
            {"type": "heading", "text": "How to check your result"},
            {"type": "paragraph", "text": "Fix the comma, then validate the whole document again. If the JSON was edited by hand, also check nearby brackets, quotes, and array items."},
            {"type": "paragraph", "text": "Related reading: How to Validate JSON Syntax; How to Fix Unexpected Token Errors in JSON. For sensitive data, confirm how any tool handles input before use."},
            {"type": "heading", "text": "Related guides"},
            {"type": "paragraph", "text": "How to Fix Trailing Commas in JSON"},
            {"type": "paragraph", "text": "How to Fix Unexpected Token Errors in JSON"},
            {"type": "paragraph", "text": "Technical reference: RFC 8259 (The JavaScript Object Notation (JSON) Data Interchange Format)."}
        ]
    },
    14: {
        'blocks': [
            {"type": "paragraph", "text": "A trailing comma is a comma after the last item in an object or array. Some JavaScript code allows it, but standard JSON does not."},
            {"type": "heading", "text": "A worked example"},
            {"type": "paragraph", "text": "{\"id\":7,\"active\":true,}"},
            {"type": "paragraph", "text": "The final comma before } makes this invalid JSON. Remove the trailing comma to fix it."},
            {"type": "heading", "text": "What to watch for"},
            {"type": "paragraph", "text": "Do not remove commas that separate two valid items. Also be careful not to change commas inside strings."},
            {"type": "heading", "text": "How to check your result"},
            {"type": "paragraph", "text": "After removing the trailing comma, validate the full document again. If a repair tool suggests the change, review the before/after result before accepting it."},
            {"type": "paragraph", "text": "Related reading: How to Validate JSON Syntax; How to Find a Missing Comma in JSON. For sensitive data, confirm how any tool handles input before use."},
            {"type": "heading", "text": "Related guides"},
            {"type": "paragraph", "text": "How to Find a Missing Comma in JSON"},
            {"type": "paragraph", "text": "How to Validate JSON Syntax"},
            {"type": "paragraph", "text": "Technical reference: RFC 8259 (The JavaScript Object Notation (JSON) Data Interchange Format)."}
        ]
    },
    17: {
        'blocks': [
            {"type": "paragraph", "text": "\"Unexpected end of JSON input\" usually means the JSON stopped before the structure was complete. A bracket, brace, quote, or value may be missing."},
            {"type": "heading", "text": "A worked example"},
            {"type": "paragraph", "text": "{\"name\":\"Ada\",\"roles\":[\"admin\"]"},
            {"type": "paragraph", "text": "This input is missing the final closing brace. The parser reaches the end of the text while the object is still open."},
            {"type": "heading", "text": "What to watch for"},
            {"type": "paragraph", "text": "This error can also happen when data was cut off during copy/paste, logging, or network transfer. Check whether the input is complete before editing values."},
            {"type": "heading", "text": "How to check your result"},
            {"type": "paragraph", "text": "Check the end of the document for missing closing characters, then validate the full JSON again. If the source was truncated, recover the complete input instead of guessing missing data."},
            {"type": "paragraph", "text": "Related reading: How to Validate JSON Syntax; How to Fix Unexpected Token Errors in JSON. For sensitive data, confirm how any tool handles input before use."},
            {"type": "heading", "text": "Related guides"},
            {"type": "paragraph", "text": "How to Fix Unexpected Token Errors in JSON"},
            {"type": "paragraph", "text": "How to Validate JSON Syntax"},
            {"type": "paragraph", "text": "Technical reference: RFC 8259 (The JavaScript Object Notation (JSON) Data Interchange Format)."}
        ]
    },
    20: {
        'blocks': [
            {"type": "paragraph", "text": "Duplicate JSON keys happen when the same object member name appears more than once. This can create confusion because different parsers and tools may handle duplicates differently."},
            {"type": "heading", "text": "A worked example"},
            {"type": "paragraph", "text": "{\"id\":1,\"id\":2}"},
            {"type": "paragraph", "text": "The key \"id\" appears twice. A good validator should report the duplicate so you can decide which value is correct."},
            {"type": "heading", "text": "What to watch for"},
            {"type": "paragraph", "text": "Do not assume the first or last value is the right one without checking the source. Duplicate keys often signal a merge bug, manual edit mistake, or unexpected export."},
            {"type": "heading", "text": "How to check your result"},
            {"type": "paragraph", "text": "Find every duplicate path, confirm the intended value, then validate the cleaned JSON again. If you use a repair flow, review the proposed output before accepting it."},
            {"type": "paragraph", "text": "Related reading: How to Validate JSON Syntax; Why JSON Does Not Support Comments. For sensitive data, confirm how any tool handles input before use."},
            {"type": "heading", "text": "Related guides"},
            {"type": "paragraph", "text": "How to Validate JSON Syntax"},
            {"type": "paragraph", "text": "Why JSON Does Not Support Comments"},
            {"type": "paragraph", "text": "Technical reference: RFC 8259 (The JavaScript Object Notation (JSON) Data Interchange Format)."}
        ]
    },
}

for article_id in target_ids:
    d = by_id[article_id]
    d['status'] = 'reviewed-draft'
    d['blocks'] = replacements[article_id]['blocks']
    # Keep proposed targets as-is for planning; they are not rendered.

path.write_text(json.dumps(drafts, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print('updated', len(target_ids))
