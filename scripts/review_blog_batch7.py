import json
from pathlib import Path
path = Path('src/content/blog-drafts.json')
drafts = json.loads(path.read_text(encoding='utf-8'))
by_id = {d['id']: d for d in drafts}
ids=list(range(71,81))
note = "For sensitive data, confirm how any tool handles input before use."
repls={
71:[
{"type":"paragraph","text":"JSON Schema is a way to describe what a valid JSON document should look like. It can define required fields, value types, formats, and more."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"{\n  \"type\": \"object\",\n  \"required\": [\"id\"],\n  \"properties\": {\n    \"id\": { \"type\": \"integer\" }\n  }\n}"},
{"type":"paragraph","text":"For this schema, {\"id\":7} matches. {} fails because `id` is required."},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"JSON Schema validation is different from JSON syntax validation. Syntax checks whether JSON is well-formed. Schema checks whether valid JSON matches your rules. Also check which schema dialect/version your validator supports."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Test a passing and a failing example with a schema validator that supports your chosen dialect. Read the reported path and keyword, not just pass/fail."},
{"type":"paragraph","text":"Related reading: How to Validate Required JSON Fields; JSON Validator vs JSON Schema Validator. " + note},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"JSON Validator vs JSON Schema Validator"},
{"type":"paragraph","text":"How to Validate Required JSON Fields"},
{"type":"paragraph","text":"Technical reference: JSON Schema documentation (json-schema.org)."}
],
72:[
{"type":"paragraph","text":"In JSON Schema, `required` lists object property names that must be present. It checks for presence, not for “non-empty” or “non-null.”"},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"{\n  \"type\": \"object\",\n  \"required\": [\"email\"]\n}"},
{"type":"paragraph","text":"{\"email\":null} satisfies `required` because the key exists. It may still fail another rule such as `\"type\":\"string\"`."},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"If a field must exist and be a string, you usually need both `required` and a `type` (or other) constraint."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Test three cases: missing key, key present with null, and key present with a valid value. Confirm each case behaves as intended."},
{"type":"paragraph","text":"Related reading: What Is JSON Schema? A Beginner Guide; JSON Schema Types Explained. " + note},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"What Is JSON Schema? A Beginner Guide"},
{"type":"paragraph","text":"JSON Schema Types Explained"},
{"type":"paragraph","text":"Technical reference: JSON Schema documentation (json-schema.org)."}
],
73:[
{"type":"paragraph","text":"The JSON Schema `type` keyword restricts a value to a specific JSON type, such as `object`, `array`, `string`, `number`, `integer`, `boolean`, or `null`."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"{\n  \"type\": \"array\",\n  \"items\": { \"type\": \"string\" }\n}"},
{"type":"paragraph","text":"[\"a\",\"b\"] passes. [\"a\",2] fails because the second item is not a string."},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"`integer` is a mathematical integer type in JSON Schema. Depending on the validator and dialect, values like `1.0` may be treated as integers. Test with your actual validator."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Use passing and failing samples for each type you rely on, including edge cases like empty arrays, `null`, and numeric values."},
{"type":"paragraph","text":"Related reading: How to Validate JSON Arrays With JSON Schema; How to Use JSON Schema enum and const. " + note},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"How to Validate JSON Arrays With JSON Schema"},
{"type":"paragraph","text":"How to Use JSON Schema enum and const"},
{"type":"paragraph","text":"Technical reference: JSON Schema documentation (json-schema.org)."}
],
74:[
{"type":"paragraph","text":"In JSON Schema, `enum` allows a value from a fixed list. `const` allows exactly one value."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"{ \"enum\": [\"pending\", \"done\"] }"},
{"type":"paragraph","text":"`\"done\"` passes. `\"Done\"` fails because values are compared exactly."},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"`enum` comparisons are exact. Strings, numbers, booleans, and casing differences matter. Use `const` when only one value is acceptable."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Test an allowed value, a wrong-case value, and a wrong type. Confirm your validator supports the keywords for the schema dialect you use."},
{"type":"paragraph","text":"Related reading: JSON Schema Types Explained; JSON Schema additionalProperties Explained. " + note},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"JSON Schema Types Explained"},
{"type":"paragraph","text":"JSON Schema additionalProperties Explained"},
{"type":"paragraph","text":"Technical reference: JSON Schema documentation (json-schema.org)."}
],
75:[
{"type":"paragraph","text":"`additionalProperties` controls what happens when an object contains properties not described by `properties` (or `patternProperties`, depending on schema)."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"{\n  \"type\": \"object\",\n  \"properties\": { \"id\": { \"type\": \"number\" } },\n  \"additionalProperties\": false\n}"},
{"type":"paragraph","text":"{\"id\":1,\"debug\":true} fails because `debug` is not declared."},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"This keyword can be tricky with schema composition (`allOf`, etc.). In newer dialects, `unevaluatedProperties` may be a better fit for some cases."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Test an object with only allowed fields, one with an extra field, and one that uses composed schemas if your real schema does."},
{"type":"paragraph","text":"Related reading: How to Validate Nested Objects With JSON Schema; JSON Schema oneOf vs anyOf vs allOf. " + note},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"How to Validate Nested Objects With JSON Schema"},
{"type":"paragraph","text":"JSON Schema oneOf vs anyOf vs allOf"},
{"type":"paragraph","text":"Technical reference: JSON Schema documentation (json-schema.org)."}
],
76:[
{"type":"paragraph","text":"JSON Schema can validate nested objects by placing schemas inside `properties`. Each level can have its own rules."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"{\n  \"type\": \"object\",\n  \"properties\": {\n    \"user\": {\n      \"type\": \"object\",\n      \"required\": [\"id\"],\n      \"properties\": { \"id\": { \"type\": \"integer\" } }\n    }\n  }\n}"},
{"type":"paragraph","text":"{\"user\":{}} fails because `user.id` is required. The outer object is still valid if `user` is missing unless you also require `user` at the top level."},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"Required rules apply at the level where they are declared. Nested validation does not automatically make the parent property required."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Test missing parent object, missing nested field, wrong nested type, and a fully valid example."},
{"type":"paragraph","text":"Related reading: How to Validate Required JSON Fields; How to Validate JSON Arrays With JSON Schema. " + note},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"How to Validate Required JSON Fields"},
{"type":"paragraph","text":"How to Validate JSON Arrays With JSON Schema"},
{"type":"paragraph","text":"Technical reference: JSON Schema documentation (json-schema.org)."}
],
77:[
{"type":"paragraph","text":"JSON Schema can validate arrays by constraining item types, minimum/maximum length, uniqueness, and more."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"{\n  \"type\": \"array\",\n  \"items\": { \"type\": \"integer\" },\n  \"minItems\": 1\n}"},
{"type":"paragraph","text":"[1,2] passes. [] fails because of `minItems`. [\"1\"] fails because the item is not an integer."},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"For tuple-style validation (different rules by position), use the keywords that match your schema dialect (for example `prefixItems` in newer drafts)."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Test an empty array, a valid array, wrong item types, and boundary lengths."},
{"type":"paragraph","text":"Related reading: JSON Schema Types Explained; JSON Schema oneOf vs anyOf vs allOf. " + note},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"JSON Schema Types Explained"},
{"type":"paragraph","text":"JSON Schema oneOf vs anyOf vs allOf"},
{"type":"paragraph","text":"Technical reference: JSON Schema documentation (json-schema.org)."}
],
78:[
{"type":"paragraph","text":"`oneOf`, `anyOf`, and `allOf` combine schemas. They are powerful, but easy to misuse if the conditions overlap."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"oneOf: value must match exactly one subschema\nanyOf: value must match at least one subschema\nallOf: value must match every subschema"},
{"type":"paragraph","text":"Example: if a number matches two `oneOf` branches, validation fails because it matched more than one."},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"Overlapping `oneOf` branches are a common bug. When debugging, test values that should match only one branch and values near boundaries."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Create samples for each branch, plus an overlap case. Check which keyword fails and why."},
{"type":"paragraph","text":"Related reading: How to Debug JSON Schema Validation Errors; What Is JSON Schema? A Beginner Guide. " + note},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"How to Debug JSON Schema Validation Errors"},
{"type":"paragraph","text":"What Is JSON Schema? A Beginner Guide"},
{"type":"paragraph","text":"Technical reference: JSON Schema documentation (json-schema.org)."}
],
79:[
{"type":"paragraph","text":"You can generate a JSON Schema from a sample JSON document, but the result is only a starting point. A sample cannot show every rule your application needs."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"{\"id\":1,\"tags\":[\"new\"]}"},
{"type":"paragraph","text":"A generated schema might infer `id` is an integer and `tags` is an array of strings. You still need to decide which fields are required, allowed, nullable, or constrained."},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"Do not assume every field seen in one sample is required, or that one sample covers all valid values. Review generated schemas manually."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Run the generated schema against real valid and invalid examples. Tighten it with required fields, enums, limits, and descriptions as needed."},
{"type":"paragraph","text":"Related reading: What Is JSON Schema? A Beginner Guide; How to Debug JSON Schema Validation Errors. " + note},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"What Is JSON Schema? A Beginner Guide"},
{"type":"paragraph","text":"How to Debug JSON Schema Validation Errors"},
{"type":"paragraph","text":"Technical reference: JSON Schema documentation (json-schema.org)."}
],
80:[
{"type":"paragraph","text":"When JSON Schema validation fails, debug by looking at the failing instance path, the schema keyword, and the expected rule. The error is usually about data shape, not JSON syntax."},
{"type":"heading","text":"A worked example"},
{"type":"paragraph","text":"Instance: {\"age\":\"21\"}\nSchema rule: age must be an integer"},
{"type":"paragraph","text":"The path is `/age`. The value is a string, but the schema expects an integer. Fix the data or update the schema only if the contract really allows strings."},
{"type":"heading","text":"What to watch for"},
{"type":"paragraph","text":"Do not silently coerce types unless your application explicitly allows it. Also confirm the schema dialect and the validator's error format."},
{"type":"heading","text":"How to check your result"},
{"type":"paragraph","text":"Reproduce with a minimal sample, fix one issue at a time, and re-run validation until both valid and invalid cases behave as expected."},
{"type":"paragraph","text":"Related reading: JSON Schema Types Explained; JSON Validator vs JSON Schema Validator. " + note},
{"type":"heading","text":"Related guides"},
{"type":"paragraph","text":"JSON Schema Types Explained"},
{"type":"paragraph","text":"JSON Validator vs JSON Schema Validator"},
{"type":"paragraph","text":"Technical reference: JSON Schema documentation (json-schema.org)."}
],
}
for i in ids:
    d=by_id[i]; d['status']='reviewed-draft'; d['blocks']=repls[i]
path.write_text(json.dumps(drafts, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print('updated', len(ids))
