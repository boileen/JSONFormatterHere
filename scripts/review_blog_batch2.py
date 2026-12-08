import json
from pathlib import Path

path = Path('src/content/blog-drafts.json')
drafts = json.loads(path.read_text(encoding='utf-8'))
by_id = {d['id']: d for d in drafts}

target_ids = list(range(21, 31))

replacements = {
    21: [
        {"type":"paragraph","text":"A JSON object is a collection of name/value pairs wrapped in curly braces. Each name is a string, and each value can be any valid JSON type."},
        {"type":"heading","text":"A worked example"},
        {"type":"paragraph","text":"{\"city\":\"Perth\",\"population\":2000000}"},
        {"type":"paragraph","text":"This object has two members: `city` is a string and `population` is a number. The values are illustrative."},
        {"type":"heading","text":"What to watch for"},
        {"type":"paragraph","text":"Object member names are case-sensitive in most code (`Name` and `name` are different). Standard JSON also requires double quotes around names and string values."},
        {"type":"heading","text":"How to check your result"},
        {"type":"paragraph","text":"When reading an object, confirm the expected key names and value types. After editing or formatting, compare the parsed result with the original data."},
        {"type":"paragraph","text":"Related reading: JSON Arrays Explained With Examples; What Is JSON? A Practical Guide. For sensitive data, confirm how any tool handles input before use."},
        {"type":"heading","text":"Related guides"},
        {"type":"paragraph","text":"JSON Arrays Explained With Examples"},
        {"type":"paragraph","text":"What Is JSON? A Practical Guide"},
        {"type":"paragraph","text":"Technical reference: RFC 8259 (The JavaScript Object Notation (JSON) Data Interchange Format)."}
    ],
    22: [
        {"type":"paragraph","text":"A JSON array is an ordered list of values wrapped in square brackets. Arrays are useful when order matters, such as lists of items, results, or steps."},
        {"type":"heading","text":"A worked example"},
        {"type":"paragraph","text":"[\"red\",42,null,{\"ok\":true}]"},
        {"type":"paragraph","text":"This array has four values in a specific order. JSON arrays can contain different value types, including objects and other arrays."},
        {"type":"heading","text":"What to watch for"},
        {"type":"paragraph","text":"Arrays do not use named keys. Changing the order changes the meaning of the data, so formatting or sorting tools should not reorder array items unless you explicitly ask for that behavior."},
        {"type":"heading","text":"How to check your result"},
        {"type":"paragraph","text":"Check array length, item order, and each item's type. When comparing before/after results, make sure array positions are unchanged unless the change was intentional."},
        {"type":"paragraph","text":"Related reading: JSON Objects Explained With Examples; How to Read Nested JSON. For sensitive data, confirm how any tool handles input before use."},
        {"type":"heading","text":"Related guides"},
        {"type":"paragraph","text":"JSON Objects Explained With Examples"},
        {"type":"paragraph","text":"How to Read Nested JSON"},
        {"type":"paragraph","text":"Technical reference: RFC 8259 (The JavaScript Object Notation (JSON) Data Interchange Format)."}
    ],
    23: [
        {"type":"paragraph","text":"A JSON string is text wrapped in double quotes. Special characters inside strings use escape sequences, such as \\\" for a quote or \\n for a new line."},
        {"type":"heading","text":"A worked example"},
        {"type":"paragraph","text":"{\"quote\":\"She said \\\"hi\\\"\",\"line\":\"a\\nb\"}"},
        {"type":"paragraph","text":"After parsing, `quote` contains literal quotation marks and `line` contains a newline character."},
        {"type":"heading","text":"What to watch for"},
        {"type":"paragraph","text":"Strings must use double quotes in JSON. A literal control character inside a string is invalid; it must be escaped properly."},
        {"type":"heading","text":"How to check your result"},
        {"type":"paragraph","text":"If a string looks wrong after parsing, compare the raw JSON with the parsed value. Check escaping for quotes, backslashes, tabs, and newlines."},
        {"type":"paragraph","text":"Related reading: JSON Data Types: A Developer Reference; How to Validate JSON Syntax. For sensitive data, confirm how any tool handles input before use."},
        {"type":"heading","text":"Related guides"},
        {"type":"paragraph","text":"JSON Data Types: A Developer Reference"},
        {"type":"paragraph","text":"How to Validate JSON Syntax"},
        {"type":"paragraph","text":"Technical reference: RFC 8259 (The JavaScript Object Notation (JSON) Data Interchange Format)."}
    ],
    24: [
        {"type":"paragraph","text":"JSON numbers can be integers, decimals, or numbers with exponent notation. JSON does not include special numeric values like NaN or Infinity."},
        {"type":"heading","text":"A worked example"},
        {"type":"paragraph","text":"{\"id\":9007199254740993,\"rate\":1.2e3}"},
        {"type":"paragraph","text":"`rate` is 1200 in exponent notation. The `id` is a very large integer; some JavaScript environments cannot represent it exactly as a Number, so IDs are often safer as strings when exact value matters."},
        {"type":"heading","text":"What to watch for"},
        {"type":"paragraph","text":"Leading zeros, NaN, Infinity, and quoted numbers are not valid JSON number literals. Also check how your application parses large integers before formatting or converting data."},
        {"type":"heading","text":"How to check your result"},
        {"type":"paragraph","text":"Compare the parsed value with the original text. For large IDs, counters, or money values where precision matters, confirm the receiving system's expected type and precision rules."},
        {"type":"paragraph","text":"Related reading: JSON Data Types: A Developer Reference; How to Format JSON Online. For sensitive data, confirm how any tool handles input before use."},
        {"type":"heading","text":"Related guides"},
        {"type":"paragraph","text":"JSON Data Types: A Developer Reference"},
        {"type":"paragraph","text":"How to Format JSON Online"},
        {"type":"paragraph","text":"Technical reference: RFC 8259 (The JavaScript Object Notation (JSON) Data Interchange Format)."}
    ],
    25: [
        {"type":"paragraph","text":"JSON booleans have only two valid values: `true` and `false`. They are written in lowercase and without quotes."},
        {"type":"heading","text":"A worked example"},
        {"type":"paragraph","text":"{\"subscribed\":false,\"verified\":true}"},
        {"type":"paragraph","text":"`subscribed` and `verified` are booleans. They represent yes/no values, not text."},
        {"type":"heading","text":"What to watch for"},
        {"type":"paragraph","text":"`\"false\"` is a string, not a boolean. `True` and `FALSE` are also invalid in JSON because boolean literals must be lowercase."},
        {"type":"heading","text":"How to check your result"},
        {"type":"paragraph","text":"Check the value type after parsing. If your code expects a boolean, make sure the JSON does not send a quoted string or number instead."},
        {"type":"paragraph","text":"Related reading: JSON Null vs Missing Fields; JSON Data Types: A Developer Reference. For sensitive data, confirm how any tool handles input before use."},
        {"type":"heading","text":"Related guides"},
        {"type":"paragraph","text":"JSON Null vs Missing Fields"},
        {"type":"paragraph","text":"JSON Data Types: A Developer Reference"},
        {"type":"paragraph","text":"Technical reference: RFC 8259 (The JavaScript Object Notation (JSON) Data Interchange Format)."}
    ],
    26: [
        {"type":"paragraph","text":"In JSON, `null` is an explicit value that means “no value here.” A missing field means the key is not present at all. Those two cases can mean different things."},
        {"type":"heading","text":"A worked example"},
        {"type":"paragraph","text":"{\"middleName\":null}"},
        {"type":"paragraph","text":"This object has a `middleName` key with a null value. An empty object `{}` does not have that key."},
        {"type":"heading","text":"What to watch for"},
        {"type":"paragraph","text":"APIs may treat `null` as a request to clear a value, while a missing field may mean “leave unchanged.” Check the API or application contract."},
        {"type":"heading","text":"How to check your result"},
        {"type":"paragraph","text":"When debugging, check both presence and value. A key can exist with `null`, an empty string, `0`, or `false` — each means something different."},
        {"type":"paragraph","text":"Related reading: JSON Data Types: A Developer Reference; JSON Booleans: True and False. For sensitive data, confirm how any tool handles input before use."},
        {"type":"heading","text":"Related guides"},
        {"type":"paragraph","text":"JSON Data Types: A Developer Reference"},
        {"type":"paragraph","text":"JSON Booleans: True and False"},
        {"type":"paragraph","text":"Technical reference: RFC 8259 (The JavaScript Object Notation (JSON) Data Interchange Format)."}
    ],
    27: [
        {"type":"paragraph","text":"JSON has a small set of value types: object, array, string, number, boolean, and null. Many programming-language types must be represented using one of these."},
        {"type":"heading","text":"A worked example"},
        {"type":"paragraph","text":"{\"s\":\"text\",\"n\":2,\"b\":true,\"nil\":null,\"arr\":[],\"obj\":{}}"},
        {"type":"paragraph","text":"This example shows all six JSON value types in one object."},
        {"type":"heading","text":"What to watch for"},
        {"type":"paragraph","text":"Dates, binary data, undefined, functions, and sets are not native JSON types. They need an agreed representation, such as an ISO-style date string or a base64 string."},
        {"type":"heading","text":"How to check your result"},
        {"type":"paragraph","text":"Before sending JSON to another system, confirm how it expects non-native types to be represented. Then validate both syntax and the expected data contract."},
        {"type":"paragraph","text":"Related reading: How to Represent Dates and Times in JSON; What Is JSON? A Practical Guide. For sensitive data, confirm how any tool handles input before use."},
        {"type":"heading","text":"Related guides"},
        {"type":"paragraph","text":"How to Represent Dates and Times in JSON"},
        {"type":"paragraph","text":"What Is JSON? A Practical Guide"},
        {"type":"paragraph","text":"Technical reference: RFC 8259 (The JavaScript Object Notation (JSON) Data Interchange Format)."}
    ],
    28: [
        {"type":"paragraph","text":"JSON has no built-in date type. Dates and times are usually represented as strings, often in an RFC 3339 / ISO 8601-style format such as `2026-01-15T09:30:00Z`."},
        {"type":"heading","text":"A worked example"},
        {"type":"paragraph","text":"{\"createdAt\":\"2026-01-15T09:30:00Z\"}"},
        {"type":"paragraph","text":"The `Z` suffix means UTC. The receiving application can parse this string with its date library."},
        {"type":"heading","text":"What to watch for"},
        {"type":"paragraph","text":"A valid JSON string is not automatically a valid date. Also confirm timezone rules: UTC, local time, and date-only values can be interpreted differently."},
        {"type":"heading","text":"How to check your result"},
        {"type":"paragraph","text":"Validate the JSON syntax first, then confirm the date string matches the format your application expects. Test parsing in the target system."},
        {"type":"paragraph","text":"Related reading: JSON Data Types: A Developer Reference; Unix Timestamp Converter Guide. For sensitive data, confirm how any tool handles input before use."},
        {"type":"heading","text":"Related guides"},
        {"type":"paragraph","text":"JSON Data Types: A Developer Reference"},
        {"type":"paragraph","text":"What Is JSON? A Practical Guide"},
        {"type":"paragraph","text":"Technical reference: RFC 8259 (The JavaScript Object Notation (JSON) Data Interchange Format)."}
    ],
    29: [
        {"type":"paragraph","text":"JSON files commonly use the `.json` extension. For HTTP, the registered media type is `application/json`."},
        {"type":"heading","text":"A worked example"},
        {"type":"paragraph","text":"Content-Type: application/json"},
        {"type":"paragraph","text":"When an API sends JSON in an HTTP response or request body, this header tells the receiver to treat the body as JSON."},
        {"type":"heading","text":"What to watch for"},
        {"type":"paragraph","text":"A `.json` extension or `application/json` header does not guarantee the body is valid JSON. The content still needs to be parsed and validated."},
        {"type":"heading","text":"How to check your result"},
        {"type":"paragraph","text":"Check both metadata and content: confirm the file extension/header is correct, then validate the JSON body itself."},
        {"type":"paragraph","text":"Related reading: How to Open a JSON File; How to Validate JSON Syntax. For sensitive data, confirm how any tool handles input before use."},
        {"type":"heading","text":"Related guides"},
        {"type":"paragraph","text":"How to Open a JSON File"},
        {"type":"paragraph","text":"How to Validate JSON Syntax"},
        {"type":"paragraph","text":"Technical reference: RFC 8259 (The JavaScript Object Notation (JSON) Data Interchange Format)."}
    ],
    30: [
        {"type":"paragraph","text":"JSON and JavaScript objects look similar, but they are not the same thing. JSON is text. A JavaScript object is a runtime value in JavaScript code."},
        {"type":"heading","text":"A worked example"},
        {"type":"paragraph","text":"const value = {name: \"Lee\", count: 2};\nconst jsonText = JSON.stringify(value);"},
        {"type":"paragraph","text":"The JavaScript object uses an unquoted key in code. `JSON.stringify()` produces JSON text, where keys are quoted as strings like `\"name\"`."},
        {"type":"heading","text":"What to watch for"},
        {"type":"paragraph","text":"JavaScript can contain functions, `undefined`, symbols, comments, and other features that JSON cannot represent directly. Valid JavaScript object syntax is not always valid JSON."},
        {"type":"heading","text":"How to check your result"},
        {"type":"paragraph","text":"If you need JSON, parse or validate it as JSON. If you are working in JavaScript code, remember that object literals follow JavaScript rules, not JSON rules."},
        {"type":"paragraph","text":"Related reading: JSON.parse Explained With Examples; How to Validate JSON Syntax. For sensitive data, confirm how any tool handles input before use."},
        {"type":"heading","text":"Related guides"},
        {"type":"paragraph","text":"What Is JSON? A Practical Guide"},
        {"type":"paragraph","text":"How to Validate JSON Syntax"},
        {"type":"paragraph","text":"Technical reference: RFC 8259 (The JavaScript Object Notation (JSON) Data Interchange Format)."}
    ],
}

for article_id in target_ids:
    d = by_id[article_id]
    d['status'] = 'reviewed-draft'
    d['blocks'] = replacements[article_id]

path.write_text(json.dumps(drafts, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print('updated', len(target_ids))
