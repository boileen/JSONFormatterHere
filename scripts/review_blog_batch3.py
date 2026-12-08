import json
from pathlib import Path

path = Path('src/content/blog-drafts.json')
drafts = json.loads(path.read_text(encoding='utf-8'))
by_id = {d['id']: d for d in drafts}

target_ids = list(range(31, 41))

replacements = {
    31: [
        {"type":"paragraph","text":"`JSON.parse()` converts a JSON string into a JavaScript value. Use it when you receive JSON text from an API, file, or user input."},
        {"type":"heading","text":"A worked example"},
        {"type":"paragraph","text":"const data = JSON.parse('{\"count\":2}');\nconsole.log(data.count); // 2"},
        {"type":"paragraph","text":"If the input is not valid JSON, `JSON.parse()` throws a `SyntaxError`. Wrap parsing in error handling when the input is untrusted or user-provided."},
        {"type":"heading","text":"What to watch for"},
        {"type":"paragraph","text":"Do not use `eval()` to parse JSON. `JSON.parse()` only accepts JSON syntax and is the safe built-in option for parsing JSON text."},
        {"type":"heading","text":"How to check your result"},
        {"type":"paragraph","text":"Test with a small sample first, handle parse errors, and confirm the parsed types match what your code expects (for example, numbers vs strings)."},
        {"type":"paragraph","text":"Related reading: JSON.stringify Explained With Examples; How to Format JSON in JavaScript. For sensitive data, confirm how any tool handles input before use."},
        {"type":"heading","text":"Related guides"},
        {"type":"paragraph","text":"JSON.stringify Explained With Examples"},
        {"type":"paragraph","text":"How to Format JSON in JavaScript"},
        {"type":"paragraph","text":"Technical reference: MDN Web Docs — JSON.parse()."}
    ],
    32: [
        {"type":"paragraph","text":"`JSON.stringify()` converts a JavaScript value into JSON text. It is commonly used before sending data to an API or saving it to a file."},
        {"type":"heading","text":"A worked example"},
        {"type":"paragraph","text":"const text = JSON.stringify({ a: 1, b: true }, null, 2);\nconsole.log(text);"},
        {"type":"paragraph","text":"The third argument adds indentation (2 spaces here), which makes the output easier to read."},
        {"type":"heading","text":"What to watch for"},
        {"type":"paragraph","text":"Not every JavaScript value serializes the same way. Circular references throw errors, `BigInt` needs special handling, and values like `undefined` or functions may be omitted or transformed depending on where they appear."},
        {"type":"heading","text":"How to check your result"},
        {"type":"paragraph","text":"Parse or inspect the generated JSON and confirm important fields are present with the expected types. Keep the original data available when debugging serialization issues."},
        {"type":"paragraph","text":"Related reading: JSON.parse Explained With Examples; How to Format JSON in JavaScript. For sensitive data, confirm how any tool handles input before use."},
        {"type":"heading","text":"Related guides"},
        {"type":"paragraph","text":"JSON.parse Explained With Examples"},
        {"type":"paragraph","text":"How to Format JSON in JavaScript"},
        {"type":"paragraph","text":"Technical reference: MDN Web Docs — JSON.stringify()."}
    ],
    33: [
        {"type":"paragraph","text":"In JavaScript, you can format JSON by parsing the JSON text and then stringifying it with indentation."},
        {"type":"heading","text":"A worked example"},
        {"type":"paragraph","text":"const input = '{\"a\":1,\"b\":[2,3]}';\nconst formatted = JSON.stringify(JSON.parse(input), null, 2);\nconsole.log(formatted);"},
        {"type":"paragraph","text":"This validates the JSON first (because `JSON.parse` fails on invalid input), then prints a readable version."},
        {"type":"heading","text":"What to watch for"},
        {"type":"paragraph","text":"This parse/stringify round trip can change representation details. For example, large integers may lose precision in JavaScript numbers, and duplicate-key behavior depends on parsing."},
        {"type":"heading","text":"How to check your result"},
        {"type":"paragraph","text":"Use a small test case, handle parse errors, and compare important values after formatting. For precision-sensitive data, avoid a lossy round trip."},
        {"type":"paragraph","text":"Related reading: JSON.parse Explained With Examples; How to Format JSON Online. For sensitive data, confirm how any tool handles input before use."},
        {"type":"heading","text":"Related guides"},
        {"type":"paragraph","text":"How to Format JSON in Python"},
        {"type":"paragraph","text":"How to Format JSON Online"},
        {"type":"paragraph","text":"Technical reference: MDN Web Docs — JSON.parse() and JSON.stringify()."}
    ],
    34: [
        {"type":"paragraph","text":"Python's standard `json` module can parse JSON and print it with indentation."},
        {"type":"heading","text":"A worked example"},
        {"type":"paragraph","text":"import json\n\nraw = '{\"a\":1,\"b\":[2,3]}'\nformatted = json.dumps(json.loads(raw), indent=2)\nprint(formatted)"},
        {"type":"paragraph","text":"`json.loads()` parses the JSON text. `json.dumps()` serializes it back with readable indentation."},
        {"type":"heading","text":"What to watch for"},
        {"type":"paragraph","text":"Python can represent some values that are not valid JSON. If you need strict JSON output, avoid `NaN`/`Infinity` and consider `allow_nan=False` when dumping data."},
        {"type":"heading","text":"How to check your result"},
        {"type":"paragraph","text":"Run the code in a test environment, handle `json.JSONDecodeError`, and confirm the output matches the original data."},
        {"type":"paragraph","text":"Related reading: How to Format JSON in JavaScript; How to Format JSON Online. For sensitive data, confirm how any tool handles input before use."},
        {"type":"heading","text":"Related guides"},
        {"type":"paragraph","text":"How to Format JSON in JavaScript"},
        {"type":"paragraph","text":"How to Format JSON Online"},
        {"type":"paragraph","text":"Technical reference: Python documentation — json module."}
    ],
    35: [
        {"type":"paragraph","text":"In Java, Jackson can read JSON and write it back with pretty printing."},
        {"type":"heading","text":"A worked example"},
        {"type":"paragraph","text":"ObjectMapper mapper = new ObjectMapper();\nJsonNode node = mapper.readTree(\"{\\\"a\\\":1}\");\nString formatted = mapper.writerWithDefaultPrettyPrinter().writeValueAsString(node);\nSystem.out.println(formatted);"},
        {"type":"paragraph","text":"This reads the JSON into a tree and serializes it in a readable format. Make sure Jackson is on your classpath."},
        {"type":"heading","text":"What to watch for"},
        {"type":"paragraph","text":"Default settings may not match every project. If duplicate keys or numeric precision matter, configure Jackson explicitly and test with representative data."},
        {"type":"heading","text":"How to check your result"},
        {"type":"paragraph","text":"Run the example in a test environment, handle parsing exceptions, and compare the formatted output with the original input."},
        {"type":"paragraph","text":"Related reading: How to Format JSON in Python; How to Format JSON Online. For sensitive data, confirm how any tool handles input before use."},
        {"type":"heading","text":"Related guides"},
        {"type":"paragraph","text":"How to Format JSON in Python"},
        {"type":"paragraph","text":"How to Format JSON Online"},
        {"type":"paragraph","text":"Technical reference: Jackson Databind documentation."}
    ],
    36: [
        {"type":"paragraph","text":"In C#, `System.Text.Json` can parse JSON and serialize it with indentation."},
        {"type":"heading","text":"A worked example"},
        {"type":"paragraph","text":"using System.Text.Json;\n\nusing var doc = JsonDocument.Parse(\"{\\\"a\\\":1}\");\nstring formatted = JsonSerializer.Serialize(doc.RootElement, new JsonSerializerOptions { WriteIndented = true });\nConsole.WriteLine(formatted);"},
        {"type":"paragraph","text":"This parses the JSON, then writes it back in a readable format."},
        {"type":"heading","text":"What to watch for"},
        {"type":"paragraph","text":"`JsonDocument` is disposable and its elements are tied to its lifetime. If you need to keep data after disposing the document, copy or deserialize it into your own model."},
        {"type":"heading","text":"How to check your result"},
        {"type":"paragraph","text":"Run the code in a test environment, handle `JsonException`, and confirm the formatted output preserves the values you expect."},
        {"type":"paragraph","text":"Related reading: How to Format JSON in Java With Jackson; How to Format JSON Online. For sensitive data, confirm how any tool handles input before use."},
        {"type":"heading","text":"Related guides"},
        {"type":"paragraph","text":"How to Format JSON in Java With Jackson"},
        {"type":"paragraph","text":"How to Format JSON Online"},
        {"type":"paragraph","text":"Technical reference: Microsoft .NET documentation — System.Text.Json."}
    ],
    37: [
        {"type":"paragraph","text":"PHP can decode JSON and encode it again with pretty printing using `json_decode()` and `json_encode()`."},
        {"type":"heading","text":"A worked example"},
        {"type":"paragraph","text":"<?php\n$raw = '{\"a\":1,\"b\":[2,3]}';\n$value = json_decode($raw, false, 512, JSON_THROW_ON_ERROR);\necho json_encode($value, JSON_PRETTY_PRINT | JSON_THROW_ON_ERROR);"},
        {"type":"paragraph","text":"`JSON_THROW_ON_ERROR` makes failures easier to catch. The example keeps objects as PHP objects; use `true` as the second `json_decode()` argument if you want associative arrays."},
        {"type":"heading","text":"What to watch for"},
        {"type":"paragraph","text":"Large integers can be tricky in PHP depending on platform and options. If exact big integer values matter, test with `JSON_BIGINT_AS_STRING` and representative data."},
        {"type":"heading","text":"How to check your result"},
        {"type":"paragraph","text":"Run the code in a test environment, handle JSON exceptions, and compare the output with the original data."},
        {"type":"paragraph","text":"Related reading: How to Format JSON in Python; How to Format JSON Online. For sensitive data, confirm how any tool handles input before use."},
        {"type":"heading","text":"Related guides"},
        {"type":"paragraph","text":"How to Format JSON in Python"},
        {"type":"paragraph","text":"How to Format JSON Online"},
        {"type":"paragraph","text":"Technical reference: PHP documentation — json_decode() and json_encode()."}
    ],
    38: [
        {"type":"paragraph","text":"In Go, `encoding/json` can format JSON text with `json.Indent`. This is useful when you want readable output without decoding into Go structs."},
        {"type":"heading","text":"A worked example"},
        {"type":"paragraph","text":"package main\n\nimport (\n\t\"bytes\"\n\t\"encoding/json\"\n\t\"fmt\"\n)\n\nfunc main() {\n\tvar out bytes.Buffer\n\terr := json.Indent(&out, []byte(`{\"a\":1}`), \"\", \"  \")\n\tif err != nil {\n\t\tpanic(err)\n\t}\n\tfmt.Println(out.String())\n}"},
        {"type":"paragraph","text":"Check the error before using the formatted output."},
        {"type":"heading","text":"What to watch for"},
        {"type":"paragraph","text":"Indenting raw JSON bytes avoids some decoding/encoding round-trip issues. If you decode into `interface{}`, numbers may be represented in ways you did not expect."},
        {"type":"heading","text":"How to check your result"},
        {"type":"paragraph","text":"Run the example in a test environment and confirm the formatted JSON is still valid and semantically equivalent for your use case."},
        {"type":"paragraph","text":"Related reading: How to Format JSON With jq; How to Format JSON Online. For sensitive data, confirm how any tool handles input before use."},
        {"type":"heading","text":"Related guides"},
        {"type":"paragraph","text":"How to Format JSON With jq"},
        {"type":"paragraph","text":"How to Format JSON Online"},
        {"type":"paragraph","text":"Technical reference: Go documentation — encoding/json package."}
    ],
    39: [
        {"type":"paragraph","text":"`jq` is a command-line tool for working with JSON. It can pretty-print JSON and also filter or transform it."},
        {"type":"heading","text":"A worked example"},
        {"type":"paragraph","text":"jq . input.json"},
        {"type":"paragraph","text":"This reads `input.json` and prints a formatted version. To save output, write to a new file (for example: `jq . input.json > formatted.json`)."},
        {"type":"heading","text":"What to watch for"},
        {"type":"paragraph","text":"Do not redirect output to the same input file in the shell (`jq . input.json > input.json`) because the shell can truncate the file before jq reads it."},
        {"type":"heading","text":"How to check your result"},
        {"type":"paragraph","text":"Compare the formatted output with the original data and confirm it is still valid JSON. Keep the original file until you trust the result."},
        {"type":"paragraph","text":"Related reading: How to Pretty Print JSON in VS Code; How to Format JSON Online. For sensitive data, confirm how any tool handles input before use."},
        {"type":"heading","text":"Related guides"},
        {"type":"paragraph","text":"How to Pretty Print JSON in VS Code"},
        {"type":"paragraph","text":"How to Format JSON Online"},
        {"type":"paragraph","text":"Technical reference: jq Manual."}
    ],
    40: [
        {"type":"paragraph","text":"Visual Studio Code can format JSON documents with its built-in formatting command."},
        {"type":"heading","text":"A worked example"},
        {"type":"paragraph","text":"Open a `.json` file, open the Command Palette, and run “Format Document”. You can also set indentation preferences such as tab size and spaces in settings."},
        {"type":"paragraph","text":"Example settings:\n{\n  \"editor.tabSize\": 2,\n  \"editor.insertSpaces\": true\n}"},
        {"type":"heading","text":"What to watch for"},
        {"type":"paragraph","text":"Make sure the file language mode is JSON when you need strict JSON. VS Code also supports JSON with Comments (JSONC) for some config files, which is not the same as standard JSON."},
        {"type":"heading","text":"How to check your result"},
        {"type":"paragraph","text":"After formatting, confirm the file is still valid for its target system. If the file is used by a strict JSON parser, avoid comments and trailing commas."},
        {"type":"paragraph","text":"Related reading: How to Format JSON Online; Why JSON Does Not Support Comments. For sensitive data, confirm how any tool handles input before use."},
        {"type":"heading","text":"Related guides"},
        {"type":"paragraph","text":"How to Format JSON Online"},
        {"type":"paragraph","text":"Why JSON Does Not Support Comments"},
        {"type":"paragraph","text":"Technical reference: Visual Studio Code documentation — JSON editing."}
    ],
}

for article_id in target_ids:
    d = by_id[article_id]
    d['status'] = 'reviewed-draft'
    d['blocks'] = replacements[article_id]

path.write_text(json.dumps(drafts, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print('updated', len(target_ids))
