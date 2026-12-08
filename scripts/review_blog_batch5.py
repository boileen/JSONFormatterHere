import json
from pathlib import Path
path = Path('src/content/blog-drafts.json')
drafts = json.loads(path.read_text(encoding='utf-8'))
by_id = {d['id']: d for d in drafts}
ids = list(range(51, 61))
repls = {
51:[
{"type":"paragraph","text":"Converting JSON to CSV means turning structured JSON data into rows and columns. It works best when the JSON is an array of similar objects."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"[{\"id\":1,\"name\":\"Ada\"},{\"id\":2,\"name\":\"Bo\"}]"},
{"type":"paragraph","text":"This can become a CSV with columns `id,name` and two data rows: `1,Ada` and `2,Bo`."},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"CSV is flat. Nested objects, arrays, missing fields, and mixed types need a clear mapping rule. Also be careful with values that start with `=`, `+`, `-`, or `@` when opening CSV in spreadsheet apps."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Test a small sample first. Confirm column names, row count, quoting, and special values. For nested data, decide how it should be flattened before converting the full dataset."},
{"type":"paragraph","text":"Related reading: How to Convert CSV to JSON; JSON Data Types: A Developer Reference. For sensitive data, confirm how any tool handles input before use."},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"How to Convert CSV to JSON"},
{"type":"paragraph","text":"JSON Data Types: A Developer Reference"},
{"type":"paragraph","text":"Technical reference: RFC 8259 (JSON) and RFC 4180 (CSV)."}
],
52:[
{"type":"paragraph","text":"Converting CSV to JSON usually means turning each row into an object and using the header row as the keys."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"id,name\n1,Ada\n2,Bo"},
{"type":"paragraph","text":"A common result is: [{\"id\":\"1\",\"name\":\"Ada\"},{\"id\":\"2\",\"name\":\"Bo\"}]. Whether `id` should stay a string or become a number depends on your data contract."},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"CSV does not carry strong type information. Quoting, commas, newlines inside fields, and empty values need careful handling. Check how numbers, booleans, and missing fields should be interpreted."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Convert a small sample, then verify field names, types, row count, and any quoted values. If the CSV came from a spreadsheet, confirm IDs and codes were not changed by auto-formatting."},
{"type":"paragraph","text":"Related reading: How to Convert JSON to CSV; How to Convert JSON to Excel. For sensitive data, confirm how any tool handles input before use."},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"How to Convert JSON to CSV"},
{"type":"paragraph","text":"How to Convert JSON to Excel"},
{"type":"paragraph","text":"Technical reference: RFC 4180 (CSV) and RFC 8259 (JSON)."}
],
53:[
{"type":"paragraph","text":"Converting JSON to Excel means mapping JSON data into spreadsheet columns and rows. It is useful when people need to review or share data in a workbook."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"[{\"sku\":\"0012\",\"qty\":4}]"},
{"type":"paragraph","text":"You can map `sku` and `qty` to columns. `sku` should stay as text so the leading zeros are preserved."},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"Spreadsheets can change data unexpectedly: leading zeros may disappear, long numbers may lose precision, and formula-like text may be treated as formulas. Define how nested values and nulls should appear."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Open the exported file and check column headers, types, and sample rows. Pay special attention to IDs, dates, large numbers, and empty values."},
{"type":"paragraph","text":"Related reading: How to Convert JSON to CSV; How to Convert Excel to JSON. For sensitive data, confirm how any tool handles input before use."},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"How to Convert JSON to CSV"},
{"type":"paragraph","text":"How to Convert CSV to JSON"},
{"type":"paragraph","text":"Technical reference: RFC 8259 (JSON)."}
],
54:[
{"type":"paragraph","text":"Converting Excel to JSON means mapping spreadsheet rows into structured JSON objects. The header row usually becomes the object keys."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"sku | quantity\n0012 | 4"},
{"type":"paragraph","text":"A possible result is {\"sku\":\"0012\",\"quantity\":4}. The right types depend on your mapping rules."},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"Excel may store display values, formulas, dates, or numbers in ways you do not expect. Leading zeros and large IDs can be lost if columns are not treated as text."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Test with a representative sheet. Confirm headers, row count, data types, empty cells, and formula results before using the JSON in another system."},
{"type":"paragraph","text":"Related reading: How to Convert JSON to Excel; How to Convert CSV to JSON. For sensitive data, confirm how any tool handles input before use."},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"How to Convert JSON to Excel"},
{"type":"paragraph","text":"How to Convert CSV to JSON"},
{"type":"paragraph","text":"Technical reference: RFC 8259 (JSON)."}
],
55:[
{"type":"paragraph","text":"JSON can be converted to YAML because both represent structured data like objects and arrays. The result is often easier for humans to read in configuration files."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"{\"enabled\":true,\"code\":\"0012\"}"},
{"type":"paragraph","text":"In YAML, this can be written as:\nenabled: true\ncode: \"0012\""},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"YAML has features and parsing rules that JSON does not. Quote values when needed (for example, leading-zero codes like `0012`) so they are not interpreted as the wrong type."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Convert a sample, then parse the YAML back and compare the data. Confirm strings, booleans, numbers, and null values kept their intended meaning."},
{"type":"paragraph","text":"Related reading: How to Convert YAML to JSON; JSON Data Types: A Developer Reference. For sensitive data, confirm how any tool handles input before use."},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"How to Convert YAML to JSON"},
{"type":"paragraph","text":"JSON Data Types: A Developer Reference"},
{"type":"paragraph","text":"Technical reference: YAML 1.2 specification and RFC 8259 (JSON)."}
],
56:[
{"type":"paragraph","text":"Converting YAML to JSON means reading YAML data and writing it as JSON. This is useful when a system accepts JSON but the source is a YAML config."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"enabled: true\ncode: \"0012\""},
{"type":"paragraph","text":"The JSON result is: {\"enabled\":true,\"code\":\"0012\"}."},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"YAML supports features that JSON does not, such as comments, anchors/aliases, custom tags, and complex keys. Use safe parsing and decide how unsupported features should be handled."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Validate the JSON output and compare it with the original YAML data. Check quoted strings, booleans, nulls, and nested structures carefully."},
{"type":"paragraph","text":"Related reading: How to Convert JSON to YAML; How to Validate JSON Syntax. For sensitive data, confirm how any tool handles input before use."},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"How to Convert JSON to YAML"},
{"type":"paragraph","text":"How to Validate JSON Syntax"},
{"type":"paragraph","text":"Technical reference: YAML 1.2 specification and RFC 8259 (JSON)."}
],
57:[
{"type":"paragraph","text":"Converting JSON to XML requires a mapping rule because JSON and XML model data differently. XML uses elements and attributes; JSON uses objects, arrays, and values."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"{\"book\":{\"title\":\"North\"}}"},
{"type":"paragraph","text":"One possible XML mapping is: <book><title>North</title></book>."},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"There is no single universal JSON-to-XML mapping. Decide how to represent arrays, nulls, attributes, and object keys that are not valid XML names."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Test a small sample and confirm the XML is well-formed. Then check that the mapping rules are documented and consistent for your use case."},
{"type":"paragraph","text":"Related reading: How to Convert XML to JSON; JSON Data Types: A Developer Reference. For sensitive data, confirm how any tool handles input before use."},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"How to Convert XML to JSON"},
{"type":"paragraph","text":"JSON Data Types: A Developer Reference"},
{"type":"paragraph","text":"Technical reference: RFC 8259 (JSON) and XML 1.0 specification."}
],
58:[
{"type":"paragraph","text":"Converting XML to JSON means mapping XML elements, attributes, and text into JSON structures. The result depends on the mapping rules you choose."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"<item id=\"7\">Pen</item>"},
{"type":"paragraph","text":"One possible JSON mapping is: {\"item\":{\"@id\":\"7\",\"#text\":\"Pen\"}}. Other tools may use different conventions."},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"Repeated XML elements often need to become arrays. For untrusted XML, disable unsafe external entity processing. Also decide how to represent attributes, namespaces, and mixed content."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Test with representative XML, including repeated elements and attributes. Confirm the JSON output follows the mapping rules your application expects."},
{"type":"paragraph","text":"Related reading: How to Convert JSON to XML; How to Validate JSON Syntax. For sensitive data, confirm how any tool handles input before use."},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"How to Convert JSON to XML"},
{"type":"paragraph","text":"How to Validate JSON Syntax"},
{"type":"paragraph","text":"Technical reference: XML 1.0 specification and RFC 8259 (JSON)."}
],
59:[
{"type":"paragraph","text":"You can generate TypeScript types from a JSON sample, but the sample only shows one example of the data. It may not cover every valid case."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"{\"id\":\"A1\",\"active\":true}"},
{"type":"paragraph","text":"A simple inferred type could be:\ninterface Item {\n  id: string;\n  active: boolean;\n}"},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"TypeScript types are removed at runtime. They do not validate real input by themselves. Optional fields, unions, nulls, and nested objects may need manual adjustment."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Review the generated types against real API responses or sample data. Add runtime validation when the data comes from an untrusted source."},
{"type":"paragraph","text":"Related reading: JSON Data Types: A Developer Reference; How to Validate JSON Syntax. For sensitive data, confirm how any tool handles input before use."},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"JSON Data Types: A Developer Reference"},
{"type":"paragraph","text":"How to Validate JSON Syntax"},
{"type":"paragraph","text":"Technical reference: TypeScript Handbook (types/interfaces)."}
],
60:[
{"type":"paragraph","text":"Converting JSON to SQL INSERT statements means mapping JSON fields to table columns. This should be done with parameterized queries, not by pasting raw values into SQL strings."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"{\"name\":\"Ava\",\"qty\":2}"},
{"type":"paragraph","text":"A safe pattern is:\nINSERT INTO items (name, qty) VALUES (?, ?)\nwith parameters [\"Ava\", 2]."},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"Never concatenate untrusted JSON values into SQL. Also confirm column names, data types, null handling, and the placeholder style used by your database driver."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Test with a small sample in a safe environment. Verify the generated query, parameter values, and table schema before running it on real data."},
{"type":"paragraph","text":"Related reading: JSON Data Types: A Developer Reference; How to Validate JSON Syntax. For sensitive data, confirm how any tool handles input before use."},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"JSON Data Types: A Developer Reference"},
{"type":"paragraph","text":"How to Validate JSON Syntax"},
{"type":"paragraph","text":"Technical reference: OWASP SQL Injection Prevention Cheat Sheet."}
],
}
for i in ids:
    d=by_id[i]; d['status']='reviewed-draft'; d['blocks']=repls[i]
path.write_text(json.dumps(drafts, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print('updated', len(ids))
