import json
from pathlib import Path
path = Path('src/content/blog-drafts.json')
drafts = json.loads(path.read_text(encoding='utf-8'))
by_id = {d['id']: d for d in drafts}
ids = list(range(61, 71))
repls={
61:[
{"type":"paragraph","text":"Comparing two JSON files is most useful when you compare structure and values, not just text lines. Formatting differences alone should not count as a data change."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"{\"a\":1,\"b\":2} vs {\"b\":2,\"a\":1}"},
{"type":"paragraph","text":"The text is different, but the objects contain the same keys and values. A structural comparison may treat them as equivalent depending on comparison rules."},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"Array order usually matters. Object key order may not. Also check how your tool handles duplicate keys, missing fields, nulls, and number formatting."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Test with a small sample: one changed value, one missing key, and one reordered array. Confirm the diff reports the changes you care about."},
{"type":"paragraph","text":"Related reading: How to Sort JSON Keys Alphabetically; How to Validate JSON Syntax. For sensitive data, confirm how any tool handles input before use."},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"How to Sort JSON Keys Alphabetically"},
{"type":"paragraph","text":"How to Validate JSON Syntax"},
{"type":"paragraph","text":"Technical reference: RFC 8259 (The JavaScript Object Notation (JSON) Data Interchange Format)."}
],
62:[
{"type":"paragraph","text":"Merging JSON objects means combining members from two objects into one result. The important part is defining what happens when both objects contain the same key."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"{\"a\":1,\"nested\":{\"x\":1}} + {\"nested\":{\"y\":2}}"},
{"type":"paragraph","text":"A shallow merge may replace `nested` entirely. A deep merge may combine nested keys and produce `{\"x\":1,\"y\":2}`. The right choice depends on your data rules."},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"Define conflict rules before merging: overwrite, keep first, keep last, or fail. Also decide how arrays, nulls, and nested objects should behave. In JavaScript, avoid unsafe keys like `__proto__` when building objects from untrusted input."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Test with conflicting keys, nested objects, empty objects, and arrays. Compare the merged result with the expected output."},
{"type":"paragraph","text":"Related reading: How to Compare Two JSON Files; How to Flatten Nested JSON. For sensitive data, confirm how any tool handles input before use."},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"How to Compare Two JSON Files"},
{"type":"paragraph","text":"How to Flatten Nested JSON"},
{"type":"paragraph","text":"Technical reference: RFC 8259 (The JavaScript Object Notation (JSON) Data Interchange Format)."}
],
63:[
{"type":"paragraph","text":"Flattening JSON converts nested objects into a single-level structure with path-like keys. It is useful for exports, search, or table-style views."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"{\"user\":{\"name\":\"Ada\"}}"},
{"type":"paragraph","text":"One common flattened result is: {\"user.name\":\"Ada\"}."},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"Flattening needs a clear convention. Decide how to handle arrays, nulls, and keys that already contain dots. Without a convention, you can create collisions or lose meaning."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Test nested objects, arrays, empty values, and keys containing separators. If you need to unflatten later, make sure the convention is reversible."},
{"type":"paragraph","text":"Related reading: How to Unflatten JSON; How to Read Nested JSON. For sensitive data, confirm how any tool handles input before use."},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"How to Unflatten JSON"},
{"type":"paragraph","text":"How to Read Nested JSON"},
{"type":"paragraph","text":"Technical reference: RFC 8259 (The JavaScript Object Notation (JSON) Data Interchange Format)."}
],
64:[
{"type":"paragraph","text":"Unflattening JSON rebuilds nested objects from flat keys. It is the reverse of flattening, but only when the key naming convention is clear."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"{\"user.name\":\"Ada\",\"user.age\":22}"},
{"type":"paragraph","text":"Using dot notation, this can become: {\"user\":{\"name\":\"Ada\",\"age\":22}}."},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"You need rules for conflicts and array paths. For example, `items.0.name` might mean an array index or a literal object key depending on your convention."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Round-trip a small sample: flatten it, unflatten it, then compare with the original structure. Test conflicts like `{\"a\":1,\"a.b\":2}`."},
{"type":"paragraph","text":"Related reading: How to Flatten Nested JSON; JSON Pointer Explained With Examples. For sensitive data, confirm how any tool handles input before use."},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"How to Flatten Nested JSON"},
{"type":"paragraph","text":"JSON Pointer Explained With Examples"},
{"type":"paragraph","text":"Technical reference: RFC 8259 (The JavaScript Object Notation (JSON) Data Interchange Format)."}
],
65:[
{"type":"paragraph","text":"JSONPath is a query syntax for selecting values from a JSON document. It is useful when you need to find or extract specific fields from nested data."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"$.items[*].name"},
{"type":"paragraph","text":"Against {\"items\":[{\"name\":\"Pen\"},{\"name\":\"Book\"}]}, this query selects `Pen` and `Book`."},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"JSONPath implementations can vary. If portability matters, check whether the implementation follows RFC 9535 and test the exact query syntax you plan to use."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Test queries on a small sample with missing fields, empty arrays, and nested objects. Confirm you get the expected paths/values, not just “no error.”"},
{"type":"paragraph","text":"Related reading: JSON Pointer Explained With Examples; How to Search for a Key in Nested JSON. For sensitive data, confirm how any tool handles input before use."},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"JSON Pointer Explained With Examples"},
{"type":"paragraph","text":"How to Search for a Key in Nested JSON"},
{"type":"paragraph","text":"Technical reference: RFC 9535 (JSONPath)."}
],
66:[
{"type":"paragraph","text":"JSON Pointer is a syntax for identifying one specific location in a JSON document. It uses slash-separated tokens like `/items/0/name`."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":" /items/0/name"},
{"type":"paragraph","text":"Against {\"items\":[{\"name\":\"Pen\"}]}, this pointer identifies the value `Pen`."},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"JSON Pointer tokens have escape rules: `~0` means `~`, and `~1` means `/`. Also remember array indexes are zero-based in most implementations."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Test the pointer against a known document and confirm it resolves to the exact value you expect. Try a case with a missing path to see how your tool behaves."},
{"type":"paragraph","text":"Related reading: How to Extract Values With JSONPath; How to Read Nested JSON. For sensitive data, confirm how any tool handles input before use."},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"How to Extract Values With JSONPath"},
{"type":"paragraph","text":"How to Read Nested JSON"},
{"type":"paragraph","text":"Technical reference: RFC 6901 (JSON Pointer)."}
],
67:[
{"type":"paragraph","text":"Searching for a key in nested JSON means walking through objects and arrays until you find matching member names. It is useful when the same key appears in different places."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"{\"id\":1,\"child\":{\"id\":2}}"},
{"type":"paragraph","text":"A search for `id` finds two matches: one at the root and one inside `child`."},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"A key match is different from a value match. Also decide whether the search should be case-sensitive and whether it should return paths, values, or both."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Test with nested objects, arrays, duplicate key names at different paths, and keys that do not exist. Confirm the reported paths are correct."},
{"type":"paragraph","text":"Related reading: JSON Pointer Explained With Examples; How to Read Nested JSON. For sensitive data, confirm how any tool handles input before use."},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"JSON Pointer Explained With Examples"},
{"type":"paragraph","text":"How to Read Nested JSON"},
{"type":"paragraph","text":"Technical reference: RFC 8259 (The JavaScript Object Notation (JSON) Data Interchange Format)."}
],
68:[
{"type":"paragraph","text":"Filtering a JSON array means keeping only the items that match a condition. The original data shape stays the same, but the result contains fewer items."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"[{\"name\":\"Ava\",\"active\":true},{\"name\":\"Bo\",\"active\":false}]"},
{"type":"paragraph","text":"Filtering for `active === true` returns only Ava's record."},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"Check the input is actually an array before filtering. Also be clear about missing fields and type mismatches (for example, `true` vs `\"true\"`)."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Test with an empty array, no matches, all matches, and items missing the filtered field. Confirm the result includes only the expected records."},
{"type":"paragraph","text":"Related reading: How to Remove a Field From JSON; How to Read Nested JSON. For sensitive data, confirm how any tool handles input before use."},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"How to Remove a Field From JSON"},
{"type":"paragraph","text":"How to Read Nested JSON"},
{"type":"paragraph","text":"Technical reference: RFC 8259 (The JavaScript Object Notation (JSON) Data Interchange Format)."}
],
69:[
{"type":"paragraph","text":"Removing a field from JSON means deleting a key/value pair from an object. This is common when cleaning data or removing sensitive values before sharing."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"{\"name\":\"Ada\",\"token\":\"example-token\"}"},
{"type":"paragraph","text":"After removing `token`, the result is: {\"name\":\"Ada\"}."},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"The field may appear in nested objects or inside arrays. Removing it in one place does not remove it everywhere unless you handle all matching paths."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Search the final JSON for the removed key and review nested objects/arrays. Keep a copy of the original data in case you need to restore a field."},
{"type":"paragraph","text":"Related reading: How to Rename JSON Keys Safely; How to Search for a Key in Nested JSON. For sensitive data, confirm how any tool handles input before use."},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"How to Rename JSON Keys Safely"},
{"type":"paragraph","text":"How to Search for a Key in Nested JSON"},
{"type":"paragraph","text":"Technical reference: RFC 8259 (The JavaScript Object Notation (JSON) Data Interchange Format)."}
],
70:[
{"type":"paragraph","text":"Renaming a JSON key changes the field name but should keep the value the same. It sounds simple, but it can break consumers if they still expect the old name."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"{\"first_name\":\"Ada\"}"},
{"type":"paragraph","text":"Renaming `first_name` to `firstName` gives: {\"firstName\":\"Ada\"}."},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"Check for name collisions and nested occurrences. If the JSON is part of a public API or stored contract, update consumers and versioning plans before renaming."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Test the rename on a sample with nested objects and arrays. Confirm the value is unchanged, the old key is gone where intended, and no existing key was overwritten by accident."},
{"type":"paragraph","text":"Related reading: How to Remove a Field From JSON; How to Compare Two JSON Files. For sensitive data, confirm how any tool handles input before use."},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"How to Remove a Field From JSON"},
{"type":"paragraph","text":"How to Compare Two JSON Files"},
{"type":"paragraph","text":"Technical reference: RFC 8259 (The JavaScript Object Notation (JSON) Data Interchange Format)."}
],
}
for i in ids:
    d=by_id[i]; d['status']='reviewed-draft'; d['blocks']=repls[i]
path.write_text(json.dumps(drafts, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print('updated', len(ids))
