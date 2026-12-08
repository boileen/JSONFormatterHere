import json
from pathlib import Path

path = Path('src/content/blog-drafts.json')
drafts = json.loads(path.read_text(encoding='utf-8'))
by_id = {d['id']: d for d in drafts}

target_ids = [3,4,6,7,10,12,15,16,18,19]

replacements = {
    3: {
        'blocks': [
            {"type": "paragraph", "text": "People often use “beautify” and “format” to mean the same thing: make JSON easier to read by adding indentation and line breaks. In practice, the important part is that the tool keeps the data meaning the same."},
            {"type": "heading", "text": "A worked example"},
            {"type": "paragraph", "text": "{\"a\":1,\"b\":[2,3]}"},
            {"type": "paragraph", "text": "A formatted version might look like:\n{\n  \"a\": 1,\n  \"b\": [2, 3]\n}\nThe spacing changes, but the values do not."},
            {"type": "heading", "text": "What to watch for"},
            {"type": "paragraph", "text": "Some tools also offer options like sorting keys, changing indentation, or repairing invalid input. Those are different actions from formatting, so check which options are enabled."},
            {"type": "heading", "text": "How to check your result"},
            {"type": "paragraph", "text": "Compare the formatted output with the original input. Confirm strings, numbers, and array order are unchanged, and only spacing outside strings is different."},
            {"type": "paragraph", "text": "Related reading: How to Format JSON Online; How to Pretty Print JSON. For sensitive data, confirm how any tool handles input before use."},
            {"type": "heading", "text": "Related guides"},
            {"type": "paragraph", "text": "How to Format JSON Online"},
            {"type": "paragraph", "text": "How to Pretty Print JSON"},
            {"type": "paragraph", "text": "Technical reference: RFC 8259 (The JavaScript Object Notation (JSON) Data Interchange Format)."}
        ]
    },
    4: {
        'blocks': [
            {"type": "paragraph", "text": "Pretty printing JSON means formatting it with indentation and line breaks so people can read the structure more easily. It is especially helpful for nested objects and arrays."},
            {"type": "heading", "text": "A worked example"},
            {"type": "paragraph", "text": "{\"user\":{\"name\":\"Ada\",\"roles\":[\"admin\",\"editor\"]}}"},
            {"type": "paragraph", "text": "Pretty-printed JSON places each nested value on its own line. This makes it easier to see where objects and arrays begin and end."},
            {"type": "heading", "text": "What to watch for"},
            {"type": "paragraph", "text": "Pretty printing is not the same as validating or repairing. If the input is invalid JSON, fix the syntax first."},
            {"type": "heading", "text": "How to check your result"},
            {"type": "paragraph", "text": "After pretty printing, compare the result with the original. The structure and values should stay the same; only readability should improve."},
            {"type": "paragraph", "text": "Related reading: How to Format JSON Online; How to Read Nested JSON. For sensitive data, confirm how any tool handles input before use."},
            {"type": "heading", "text": "Related guides"},
            {"type": "paragraph", "text": "How to Format JSON Online"},
            {"type": "paragraph", "text": "How to Read Nested JSON"},
            {"type": "paragraph", "text": "Technical reference: RFC 8259 (The JavaScript Object Notation (JSON) Data Interchange Format)."}
        ]
    },
    6: {
        'blocks': [
            {"type": "paragraph", "text": "JSON indentation is a readability choice. Two spaces, four spaces, and tabs can all make structure visible, but teams usually pick one style for consistency."},
            {"type": "heading", "text": "A worked example"},
            {"type": "paragraph", "text": "{\n  \"name\": \"Ada\"\n}"},
            {"type": "paragraph", "text": "The same JSON can be indented with four spaces or a tab. The data is identical; only the whitespace outside strings changes."},
            {"type": "heading", "text": "What to watch for"},
            {"type": "paragraph", "text": "Indentation does not affect JSON meaning, but inconsistent formatting can make diffs noisy. Follow the style used by your project or team."},
            {"type": "heading", "text": "How to check your result"},
            {"type": "paragraph", "text": "After changing indentation, validate or compare the output to confirm no values changed. If you use version control, pick one style to avoid unnecessary diff churn."},
            {"type": "paragraph", "text": "Related reading: How to Format JSON Online; How to Pretty Print JSON. For sensitive data, confirm how any tool handles input before use."},
            {"type": "heading", "text": "Related guides"},
            {"type": "paragraph", "text": "How to Format JSON Online"},
            {"type": "paragraph", "text": "How to Pretty Print JSON"},
            {"type": "paragraph", "text": "Technical reference: RFC 8259 (The JavaScript Object Notation (JSON) Data Interchange Format)."}
        ]
    },
    7: {
        'blocks': [
            {"type": "paragraph", "text": "Nested JSON means objects or arrays are placed inside other objects or arrays. Reading it is easier when you follow one path at a time."},
            {"type": "heading", "text": "A worked example"},
            {"type": "paragraph", "text": "{\"order\":{\"id\":10,\"items\":[{\"sku\":\"A1\",\"qty\":2}]}}"},
            {"type": "paragraph", "text": "To find the quantity, follow the path: order → items → first item (index 0) → qty. The value is 2."},
            {"type": "heading", "text": "What to watch for"},
            {"type": "paragraph", "text": "Arrays are ordered by index, starting at 0 in most programming languages. Objects are accessed by key name, not by position."},
            {"type": "heading", "text": "How to check your result"},
            {"type": "paragraph", "text": "When debugging, write down the path to the value you need. A formatter or tree view can help you confirm the parent object, array index, and final value."},
            {"type": "paragraph", "text": "Related reading: How to View JSON as a Tree; What Is JSON? A Practical Guide. For sensitive data, confirm how any tool handles input before use."},
            {"type": "heading", "text": "Related guides"},
            {"type": "paragraph", "text": "How to View JSON as a Tree"},
            {"type": "paragraph", "text": "What Is JSON? A Practical Guide"},
            {"type": "paragraph", "text": "Technical reference: RFC 8259 (The JavaScript Object Notation (JSON) Data Interchange Format)."}
        ]
    },
    10: {
        'blocks': [
            {"type": "paragraph", "text": "A JSON file is usually a plain text file with a `.json` extension. You can open it in a text editor, code editor, or a JSON viewer to inspect its structure."},
            {"type": "heading", "text": "A worked example"},
            {"type": "paragraph", "text": "{\n  \"app\": \"demo\",\n  \"version\": 1\n}"},
            {"type": "paragraph", "text": "If the file opens as one long line, formatting it can make the structure easier to read. If it fails to parse, validate it to find the syntax issue."},
            {"type": "heading", "text": "What to watch for"},
            {"type": "paragraph", "text": "Opening a file is different from trusting its contents. Be careful with JSON from unknown sources, and avoid using sensitive data in tools you do not trust."},
            {"type": "heading", "text": "How to check your result"},
            {"type": "paragraph", "text": "After opening or formatting a JSON file, confirm it still parses and that important values did not change. Keep a backup before saving edits."},
            {"type": "paragraph", "text": "Related reading: How to Format JSON Online; How to Validate JSON Syntax. For sensitive data, confirm how any tool handles input before use."},
            {"type": "heading", "text": "Related guides"},
            {"type": "paragraph", "text": "How to Format JSON Online"},
            {"type": "paragraph", "text": "How to Validate JSON Syntax"},
            {"type": "paragraph", "text": "Technical reference: RFC 8259 (The JavaScript Object Notation (JSON) Data Interchange Format)."}
        ]
    },
    12: {
        'blocks': [
            {"type": "paragraph", "text": "A JSON syntax validator checks whether text follows JSON grammar. A JSON Schema validator checks something different: whether valid JSON data matches an expected structure or set of rules."},
            {"type": "heading", "text": "A worked example"},
            {"type": "paragraph", "text": "{\"age\":\"18\"}"},
            {"type": "paragraph", "text": "This is valid JSON syntax. But if a schema requires `age` to be an integer, a schema validator would reject it."},
            {"type": "heading", "text": "What to watch for"},
            {"type": "paragraph", "text": "Use syntax validation first when JSON cannot be parsed. Use schema validation when the JSON parses but you need to check required fields, types, or allowed values."},
            {"type": "heading", "text": "How to check your result"},
            {"type": "paragraph", "text": "Start with a small sample. Confirm the JSON parses, then test it against the schema or rules your application expects. If a schema is used, make sure the validator supports the schema version you need."},
            {"type": "paragraph", "text": "Related reading: How to Validate JSON Syntax; What Is JSON? A Practical Guide. For sensitive data, confirm how any tool handles input before use."},
            {"type": "heading", "text": "Related guides"},
            {"type": "paragraph", "text": "How to Validate JSON Syntax"},
            {"type": "paragraph", "text": "What Is JSON? A Practical Guide"},
            {"type": "paragraph", "text": "Technical reference: RFC 8259 (The JavaScript Object Notation (JSON) Data Interchange Format)."}
        ]
    },
    15: {
        'blocks': [
            {"type": "paragraph", "text": "Single quotes are common in JavaScript, but standard JSON requires double quotes around strings and object keys."},
            {"type": "heading", "text": "A worked example"},
            {"type": "paragraph", "text": "{'name':'Ada'}"},
            {"type": "paragraph", "text": "In strict JSON, this should be {\"name\":\"Ada\"}."},
            {"type": "heading", "text": "What to watch for"},
            {"type": "paragraph", "text": "When replacing quotes, be careful not to break apostrophes or escaped characters inside string values. Review the result before accepting an automatic repair."},
            {"type": "heading", "text": "How to check your result"},
            {"type": "paragraph", "text": "After changing quotes, validate the JSON again. Then check that string values still contain the intended text."},
            {"type": "paragraph", "text": "Related reading: How to Validate JSON Syntax; How to Fix Unquoted JSON Keys. For sensitive data, confirm how any tool handles input before use."},
            {"type": "heading", "text": "Related guides"},
            {"type": "paragraph", "text": "How to Fix Unquoted JSON Keys"},
            {"type": "paragraph", "text": "How to Validate JSON Syntax"},
            {"type": "paragraph", "text": "Technical reference: RFC 8259 (The JavaScript Object Notation (JSON) Data Interchange Format)."}
        ]
    },
    16: {
        'blocks': [
            {"type": "paragraph", "text": "In standard JSON, object keys must be double-quoted strings. Unquoted keys may look familiar from JavaScript, but they are not valid JSON."},
            {"type": "heading", "text": "A worked example"},
            {"type": "paragraph", "text": "{name:\"Ada\"}"},
            {"type": "paragraph", "text": "The key `name` needs quotes in JSON. The corrected version is {\"name\":\"Ada\"}."},
            {"type": "heading", "text": "What to watch for"},
            {"type": "paragraph", "text": "Only object member names need this treatment. Do not add quotes around numbers, booleans, null, objects, or arrays unless you intentionally want a string value."},
            {"type": "heading", "text": "How to check your result"},
            {"type": "paragraph", "text": "After quoting keys, validate the full document and confirm the data types are still correct. A repair tool should show the exact change before you accept it."},
            {"type": "paragraph", "text": "Related reading: How to Fix Single Quotes in JSON; How to Validate JSON Syntax. For sensitive data, confirm how any tool handles input before use."},
            {"type": "heading", "text": "Related guides"},
            {"type": "paragraph", "text": "How to Fix Single Quotes in JSON"},
            {"type": "paragraph", "text": "How to Validate JSON Syntax"},
            {"type": "paragraph", "text": "Technical reference: RFC 8259 (The JavaScript Object Notation (JSON) Data Interchange Format)."}
        ]
    },
    18: {
        'blocks': [
            {"type": "paragraph", "text": "An “unexpected token” error means the parser found a character that does not fit the JSON structure at that point. The real cause is often just before the reported position."},
            {"type": "heading", "text": "A worked example"},
            {"type": "paragraph", "text": "{\"name\":\"Ada\" \"role\":\"admin\"}"},
            {"type": "paragraph", "text": "The parser may report an unexpected token at the second quote because a comma is missing after \"Ada\"."},
            {"type": "heading", "text": "What to watch for"},
            {"type": "paragraph", "text": "Different parsers use slightly different wording. Focus on the location and nearby characters: missing commas, extra commas, wrong quotes, or unmatched brackets are common causes."},
            {"type": "heading", "text": "How to check your result"},
            {"type": "paragraph", "text": "Inspect the text around the reported position, fix one issue at a time, and validate again. For large files, use a formatter or validator that shows line and column numbers."},
            {"type": "paragraph", "text": "Related reading: How to Find a Missing Comma in JSON; How to Validate JSON Syntax. For sensitive data, confirm how any tool handles input before use."},
            {"type": "heading", "text": "Related guides"},
            {"type": "paragraph", "text": "How to Find a Missing Comma in JSON"},
            {"type": "paragraph", "text": "How to Validate JSON Syntax"},
            {"type": "paragraph", "text": "Technical reference: RFC 8259 (The JavaScript Object Notation (JSON) Data Interchange Format)."}
        ]
    },
    19: {
        'blocks': [
            {"type": "paragraph", "text": "Standard JSON does not support comments. Even though comments are common in programming languages, the JSON grammar has no comment syntax."},
            {"type": "heading", "text": "A worked example"},
            {"type": "paragraph", "text": "{\n  \"port\": 8080 /* local */\n}"},
            {"type": "paragraph", "text": "This is not valid JSON. To make it valid, remove the comment or move the note to separate documentation."},
            {"type": "heading", "text": "What to watch for"},
            {"type": "paragraph", "text": "Do not remove comment-like text inside JSON strings. For example, `https://` appears inside URLs and must stay intact."},
            {"type": "heading", "text": "How to check your result"},
            {"type": "paragraph", "text": "After removing comments, validate the JSON again. If you need comments in configuration files, consider a format designed for that purpose, but convert to strict JSON before a JSON parser reads it."},
            {"type": "paragraph", "text": "Related reading: How to Validate JSON Syntax; How to Detect Duplicate JSON Keys. For sensitive data, confirm how any tool handles input before use."},
            {"type": "heading", "text": "Related guides"},
            {"type": "paragraph", "text": "How to Validate JSON Syntax"},
            {"type": "paragraph", "text": "How to Detect Duplicate JSON Keys"},
            {"type": "paragraph", "text": "Technical reference: RFC 8259 (The JavaScript Object Notation (JSON) Data Interchange Format)."}
        ]
    },
}

for article_id in target_ids:
    d = by_id[article_id]
    d['status'] = 'reviewed-draft'
    d['blocks'] = replacements[article_id]['blocks']

path.write_text(json.dumps(drafts, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print('updated', len(target_ids))
