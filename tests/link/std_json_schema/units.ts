// What the suite does not say: the fields and parameters of every keyword's
// error, the order and number of them, the schemas `compile` refuses, and what
// `validate` cannot answer.
import { SCHEMA_INVALID, SCHEMA_UNUSABLE, SCHEMA_VALID, SchemaCompiler, SchemaResult } from "nish/json-schema";
import { Suite } from "nish/testing";
import { jsuAsk, jsuCompile, jsuCompiler, JsuText, jsuRefusal, jsuShow, jsuTimes } from "./ask";

/** `jsuAsk` held to `want`, stopping at the first failure. */
const jsuFirst = (t: Suite, schema: string, value: string, want: string): void => {
  const got: string = jsuAsk(jsuCompiler(), schema, value);
  t.eqStr(`first: ${schema} on ${value}`, got, want);
};

/** `jsuAsk` held to `want`, collecting every error. */
const jsuAll = (t: Suite, schema: string, value: string, want: string): void => {
  const compiler = jsuCompiler();
  compiler.setAllErrors(true);
  const got: string = jsuAsk(compiler, schema, value);
  t.eqStr(`all: ${schema} on ${value}`, got, want);
};

/** `schema` is refused with `want`. */
const jsuRefused = (t: Suite, schema: string, want: string): void => {
  const got: string = jsuRefusal(schema);
  t.eqStr(`refused: ${schema}`, got, want);
};

/** The error of each keyword on its own. */
const jsuKeywords = (t: Suite): void => {
  jsuFirst(t, "false", "1", 'false schema "" #/false schema {}');
  jsuFirst(t, '{"type":"string"}', "1", 'type "" #/type {"type":"string"}');
  jsuFirst(t, '{"type":["string","null"]}', "1", 'type "" #/type {"type":["string","null"]}');
  jsuFirst(t, '{"maximum":5}', "6", 'maximum "" #/maximum {"comparison":"<=","limit":5}');
  jsuFirst(t, '{"minimum":5}', "4", 'minimum "" #/minimum {"comparison":">=","limit":5}');
  jsuFirst(t, '{"exclusiveMaximum":5}', "5", 'exclusiveMaximum "" #/exclusiveMaximum {"comparison":"<","limit":5}');
  jsuFirst(t, '{"exclusiveMinimum":5}', "5", 'exclusiveMinimum "" #/exclusiveMinimum {"comparison":">","limit":5}');
  jsuFirst(t, '{"multipleOf":0.1}', "0.25", 'multipleOf "" #/multipleOf {"multipleOf":0.1}');
  jsuFirst(t, '{"maxLength":1}', '"ab"', 'maxLength "" #/maxLength {"limit":1}');
  jsuFirst(t, '{"minLength":2}', '"\\ud83d\\ude00"', 'minLength "" #/minLength {"limit":2}');
  jsuFirst(t, '{"pattern":"^a"}', '"b"', 'pattern "" #/pattern {"pattern":"^a"}');
  jsuFirst(t, '{"$ref":"#/$defs/a","$defs":{"a":{"type":"null"}}}', "1", 'type "" #/$defs/a/type {"type":"null"}');
  jsuFirst(t, '{"$dynamicRef":"#a","$defs":{"a":{"$dynamicAnchor":"a","type":"null"}}}', "1", 'type "" #/$defs/a/type {"type":"null"}');
  // Only a fragment can be dynamic: "x" is the resource itself, "#x" the outermost anchor.
  const dynamic: (ref: string) => string = (ref: string): string =>
    `{"$id":"http://a/r","$dynamicAnchor":"x","properties":{"k":{"$ref":"x"}},"not":{"type":"string"},"$defs":{"x":{"$id":"x","$dynamicAnchor":"x","type":["string","array"],"items":{"$dynamicRef":"${ref}"}}}}`;
  jsuFirst(t, dynamic("x"), '{"k":["s"]}', "valid");
  jsuFirst(t, dynamic("#x"), '{"k":["s"]}', 'not "/k/0" #/not {}');
  jsuFirst(t, '{"const":{"a":1}}', "1", 'const "" #/const {"allowedValue":{"a":1}}');
  jsuFirst(t, '{"enum":[1,"a"]}', "2", 'enum "" #/enum {"allowedValues":[1,"a"]}');
  jsuFirst(t, '{"not":{"type":"number"}}', "1", 'not "" #/not {}');
  jsuFirst(t, '{"oneOf":[{"type":"number"},{"type":"null"},{"minimum":0}]}', "1", 'type "" #/oneOf/1/type {"type":"null"}; oneOf "" #/oneOf {"passingSchemas":[0,2]}');
  jsuFirst(t, '{"oneOf":[{"type":"null"},false]}', "1", 'type "" #/oneOf/0/type {"type":"null"}; false schema "" #/oneOf/1/false schema {}; oneOf "" #/oneOf {"passingSchemas":null}');
  jsuFirst(t, '{"anyOf":[{"type":"null"},false]}', "1", 'type "" #/anyOf/0/type {"type":"null"}; false schema "" #/anyOf/1/false schema {}; anyOf "" #/anyOf {}');
  jsuFirst(t, '{"allOf":[true,{"type":"null"}]}', "1", 'type "" #/allOf/1/type {"type":"null"}');
  jsuFirst(t, '{"if":{"minimum":0},"then":{"maximum":5},"else":{"maximum":-5}}', "6", 'maximum "" #/then/maximum {"comparison":"<=","limit":5}');
  jsuFirst(t, '{"if":{"minimum":0},"then":{"maximum":5},"else":{"maximum":-5}}', "-1", 'maximum "" #/else/maximum {"comparison":"<=","limit":-5}');
  jsuFirst(t, '{"maxItems":1}', "[1,2]", 'maxItems "" #/maxItems {"limit":1}');
  jsuFirst(t, '{"minItems":1}', "[]", 'minItems "" #/minItems {"limit":1}');
  jsuFirst(t, '{"prefixItems":[{"type":"null"}]}', "[1]", 'type "/0" #/prefixItems/0/type {"type":"null"}');
  jsuFirst(t, '{"items":{"type":"null"}}', "[null,1]", 'type "/1" #/items/type {"type":"null"}');
  jsuFirst(t, '{"items":false}', "[1]", 'false schema "/0" #/items/false schema {}');
  jsuFirst(t, '{"prefixItems":[true],"items":false}', "[1,2,3]", 'items "" #/items {"limit":1}');
  jsuFirst(t, '{"contains":{"type":"null"}}', "[]", 'contains "" #/contains {"minContains":1}');
  jsuFirst(t, '{"contains":true,"minContains":2,"maxContains":3}', "[1]", 'contains "" #/contains {"minContains":2,"maxContains":3}');
  jsuFirst(t, '{"uniqueItems":true}', "[1,2,1.0]", 'uniqueItems "" #/uniqueItems {"i":2,"j":0}');
  jsuFirst(t, '{"prefixItems":[true],"unevaluatedItems":false}', "[1,2,3]", 'unevaluatedItems "" #/unevaluatedItems {"limit":1}');
  jsuFirst(t, '{"unevaluatedItems":{"type":"null"}}', "[1]", 'type "/0" #/unevaluatedItems/type {"type":"null"}');
  jsuFirst(t, '{"maxProperties":0}', '{"a":1}', 'maxProperties "" #/maxProperties {"limit":0}');
  jsuFirst(t, '{"minProperties":1}', "{}", 'minProperties "" #/minProperties {"limit":1}');
  jsuFirst(t, '{"required":["a","b"]}', '{"a":1}', 'required "" #/required {"missingProperty":"b"}');
  jsuFirst(t, '{"propertyNames":{"maxLength":1}}', '{"ab":1}', 'maxLength "" #/propertyNames/maxLength {"limit":1}; propertyNames "" #/propertyNames {"propertyName":"ab"}');
  jsuFirst(t, '{"properties":{"a":true},"additionalProperties":false}', '{"a":1,"b":2}', 'additionalProperties "" #/additionalProperties {"additionalProperty":"b"}');
  jsuFirst(t, '{"additionalProperties":{"type":"null"}}', '{"b":2}', 'type "/b" #/additionalProperties/type {"type":"null"}');
  jsuFirst(t, '{"properties":{"a":{"type":"null"}}}', '{"a":1}', 'type "/a" #/properties/a/type {"type":"null"}');
  jsuFirst(t, '{"patternProperties":{"^a":{"type":"null"}}}', '{"ab":1}', 'type "/ab" #/patternProperties/^a/type {"type":"null"}');
  jsuFirst(t, '{"dependentRequired":{"a":["b","c"]}}', '{"a":1,"b":1}', 'dependentRequired "" #/dependentRequired {"property":"a","missingProperty":"c","depsCount":2,"deps":"b, c"}');
  jsuFirst(t, '{"dependentSchemas":{"a":{"maxProperties":1}}}', '{"a":1,"b":1}', 'maxProperties "" #/dependentSchemas/a/maxProperties {"limit":1}');
  jsuFirst(t, '{"properties":{"a":true},"unevaluatedProperties":false}', '{"a":1,"b":2}', 'unevaluatedProperties "" #/unevaluatedProperties {"unevaluatedProperty":"b"}');
  jsuFirst(t, '{"unevaluatedProperties":{"type":"null"}}', '{"b":2}', 'type "/b" #/unevaluatedProperties/type {"type":"null"}');
};

/** Paths: both kinds of escape, a name's own place, and a `$ref`'s target. */
const jsuPaths = (t: Suite): void => {
  jsuFirst(t, '{"properties":{"a/b":{"items":{"properties":{"c~d":false}}}}}', '{"a/b":[{},{"c~d":1}]}', 'false schema "/a~1b/1/c~0d" #/properties/a~1b/items/properties/c~0d/false schema {}');
  jsuFirst(t, '{"$defs":{"a":{"items":{"$ref":"#/$defs/b"}},"b":{"type":"null"}},"$ref":"#/$defs/a"}', "[null,1]", 'type "/1" #/$defs/b/type {"type":"null"}');
};

/** Every error, in ajv's order, and the errors a passing branch takes back. */
const jsuOrder = (t: Suite): void => {
  jsuAll(
    t,
    '{"required":["z"],"maxProperties":0,"enum":[1],"properties":{"b":{"type":"null"},"a":{"type":"null"}},"additionalProperties":false}',
    '{"a":1,"b":2,"c":3,"d":4}',
    'enum "" #/enum {"allowedValues":[1]}; maxProperties "" #/maxProperties {"limit":0}; required "" #/required {"missingProperty":"z"}; additionalProperties "" #/additionalProperties {"additionalProperty":"c"}; additionalProperties "" #/additionalProperties {"additionalProperty":"d"}; type "/b" #/properties/b/type {"type":"null"}; type "/a" #/properties/a/type {"type":"null"}',
  );
  jsuAll(t, '{"type":"number","minimum":5,"maximum":3}', "4", 'maximum "" #/maximum {"comparison":"<=","limit":3}; minimum "" #/minimum {"comparison":">=","limit":5}');
  jsuAll(t, '{"type":"number","minimum":5}', '"a"', 'type "" #/type {"type":"number"}');
  jsuAll(t, '{"type":["number"],"enum":[1]}', '"a"', 'type "" #/type {"type":["number"]}; enum "" #/enum {"allowedValues":[1]}');
  jsuAll(t, '{"type":"object","required":["a","b"]}', "{}", 'required "" #/required {"missingProperty":"a"}; required "" #/required {"missingProperty":"b"}');
  jsuAll(t, '{"anyOf":[{"type":"null"},{"minimum":5}]}', "1", 'type "" #/anyOf/0/type {"type":"null"}; minimum "" #/anyOf/1/minimum {"comparison":">=","limit":5}; anyOf "" #/anyOf {}');
  jsuAll(t, '{"anyOf":[{"type":"null"},{"minimum":0}],"maximum":0}', "1", 'maximum "" #/maximum {"comparison":"<=","limit":0}');
  jsuAll(t, '{"oneOf":[{"type":"null"},true],"const":2}', "1", 'const "" #/const {"allowedValue":2}');
  jsuAll(t, '{"not":{"not":{"type":"null"}}}', "1", 'not "" #/not {}');
  jsuAll(t, '{"contains":{"type":"null"}}', "[1,2]", 'type "/0" #/contains/type {"type":"null"}; type "/1" #/contains/type {"type":"null"}; contains "" #/contains {"minContains":1}');
  jsuAll(t, '{"contains":{"type":"null"},"maxItems":1}', "[1,null]", 'maxItems "" #/maxItems {"limit":1}');
  jsuAll(t, '{"if":{"type":"null"},"else":{"minimum":5,"maximum":0}}', "1", 'maximum "" #/else/maximum {"comparison":"<=","limit":0}; minimum "" #/else/minimum {"comparison":">=","limit":5}; if "" #/if {"failingKeyword":"else"}');
  jsuAll(t, '{"items":{"type":"null"}}', "[1,null,2]", 'type "/0" #/items/type {"type":"null"}; type "/2" #/items/type {"type":"null"}');
  jsuAll(t, '{"allOf":[{"type":"null"},{"const":2}]}', "1", 'type "" #/allOf/0/type {"type":"null"}; const "" #/allOf/1/const {"allowedValue":2}');
  jsuAll(t, '{"propertyNames":{"maxLength":1,"pattern":"^x"}}', '{"ab":1,"xy":1,"x":1}', 'maxLength "" #/propertyNames/maxLength {"limit":1}; pattern "" #/propertyNames/pattern {"pattern":"^x"}; propertyNames "" #/propertyNames {"propertyName":"ab"}; maxLength "" #/propertyNames/maxLength {"limit":1}; propertyNames "" #/propertyNames {"propertyName":"xy"}');
  jsuAll(t, '{"dependentRequired":{"a":["b","c"]},"unevaluatedProperties":false}', '{"a":1}', 'dependentRequired "" #/dependentRequired {"property":"a","missingProperty":"b","depsCount":2,"deps":"b, c"}; dependentRequired "" #/dependentRequired {"property":"a","missingProperty":"c","depsCount":2,"deps":"b, c"}; unevaluatedProperties "" #/unevaluatedProperties {"unevaluatedProperty":"a"}');
  jsuAll(
    t,
    '{"dependentSchemas":{"a":{"properties":{"a":{"type":"null"}}}},"unevaluatedProperties":false}',
    '{"a":1,"b":1}',
    'type "/a" #/dependentSchemas/a/properties/a/type {"type":"null"}; unevaluatedProperties "" #/unevaluatedProperties {"unevaluatedProperty":"b"}',
  );
};

/**
 * The order ajv reads the keywords in, whatever order the schema writes them
 * in: those for any value, then the groups for numbers, strings, arrays and
 * objects. `type` leads, except that one name waits for a group it has keywords
 * in.
 */
const jsuGroups = (t: Suite): void => {
  jsuAll(t, '{"maximum":1,"not":{}}', '2', 'not "" #/not {}; maximum "" #/maximum {"comparison":"<=","limit":1}');
  jsuAll(t, '{"type":"number","maximum":1,"enum":[0]}', '"s"', 'enum "" #/enum {"allowedValues":[0]}; type "" #/type {"type":"number"}');
  jsuAll(t, '{"type":"number","format":"date","const":1}', '"s"', 'const "" #/const {"allowedValue":1}; type "" #/type {"type":"number"}');
  jsuAll(t, '{"type":["number"],"format":"int32","not":{}}', '"s"', 'not "" #/not {}; type "" #/type {"type":["number"]}');
  jsuAll(t, '{"type":"integer","format":"int32","const":1}', '"s"', 'type "" #/type {"type":"integer"}; const "" #/const {"allowedValue":1}');
  jsuAll(t, '{"type":"object","maximum":1,"enum":[0]}', '"s"', 'type "" #/type {"type":"object"}; enum "" #/enum {"allowedValues":[0]}');
  jsuAll(t, '{"multipleOf":2,"exclusiveMinimum":9,"exclusiveMaximum":1,"minimum":9,"maximum":1}', '5', 'maximum "" #/maximum {"comparison":"<=","limit":1}; minimum "" #/minimum {"comparison":">=","limit":9}; exclusiveMaximum "" #/exclusiveMaximum {"comparison":"<","limit":1}; exclusiveMinimum "" #/exclusiveMinimum {"comparison":">","limit":9}; multipleOf "" #/multipleOf {"multipleOf":2}');
  jsuAll(t, '{"pattern":"^b","minLength":9,"maxLength":0}', '"a"', 'maxLength "" #/maxLength {"limit":0}; minLength "" #/minLength {"limit":9}; pattern "" #/pattern {"pattern":"^b"}');
  jsuAll(t, '{"if":true,"then":false,"allOf":[false],"oneOf":[false],"anyOf":[false],"not":{},"enum":[0],"const":0,"$ref":"#/$defs/x","$defs":{"x":false}}', '1', 'false schema "" #/$defs/x/false schema {}; const "" #/const {"allowedValue":0}; enum "" #/enum {"allowedValues":[0]}; not "" #/not {}; false schema "" #/anyOf/0/false schema {}; anyOf "" #/anyOf {}; false schema "" #/oneOf/0/false schema {}; oneOf "" #/oneOf {"passingSchemas":null}; false schema "" #/allOf/0/false schema {}; false schema "" #/then/false schema {}; if "" #/if {"failingKeyword":"then"}');
  jsuAll(t, '{"unevaluatedItems":false,"uniqueItems":true,"contains":{"type":"null"},"items":{"maximum":0},"prefixItems":[{"type":"null"}],"minItems":9,"maxItems":0}', '[1,1]', 'maxItems "" #/maxItems {"limit":0}; minItems "" #/minItems {"limit":9}; type "/0" #/prefixItems/0/type {"type":"null"}; maximum "/1" #/items/maximum {"comparison":"<=","limit":0}; type "/0" #/contains/type {"type":"null"}; type "/1" #/contains/type {"type":"null"}; contains "" #/contains {"minContains":1}; uniqueItems "" #/uniqueItems {"i":1,"j":0}');
  jsuAll(t, '{"unevaluatedItems":false,"uniqueItems":true,"minItems":9}', '[1,1]', 'minItems "" #/minItems {"limit":9}; uniqueItems "" #/uniqueItems {"i":1,"j":0}; unevaluatedItems "" #/unevaluatedItems {"limit":0}');
  jsuAll(t, '{"unevaluatedProperties":false,"dependentSchemas":{"a":false},"dependentRequired":{"a":["z"]},"patternProperties":{"a":{"type":"null"}},"properties":{"b":{"type":"null"}},"additionalProperties":false,"propertyNames":{"maxLength":0},"required":["q"],"minProperties":9,"maxProperties":0}', '{"a":1,"b":1,"c":1}', 'maxProperties "" #/maxProperties {"limit":0}; minProperties "" #/minProperties {"limit":9}; required "" #/required {"missingProperty":"q"}; maxLength "" #/propertyNames/maxLength {"limit":0}; propertyNames "" #/propertyNames {"propertyName":"a"}; maxLength "" #/propertyNames/maxLength {"limit":0}; propertyNames "" #/propertyNames {"propertyName":"b"}; maxLength "" #/propertyNames/maxLength {"limit":0}; propertyNames "" #/propertyNames {"propertyName":"c"}; additionalProperties "" #/additionalProperties {"additionalProperty":"c"}; type "/b" #/properties/b/type {"type":"null"}; type "/a" #/patternProperties/a/type {"type":"null"}; dependentRequired "" #/dependentRequired {"property":"a","missingProperty":"z","depsCount":1,"deps":"z"}; false schema "" #/dependentSchemas/a/false schema {}');
  jsuAll(t, '{"properties":{"a":true},"unevaluatedProperties":false,"dependentRequired":{"x":["y"]}}', '{"x":1}', 'dependentRequired "" #/dependentRequired {"property":"x","missingProperty":"y","depsCount":1,"deps":"y"}; unevaluatedProperties "" #/unevaluatedProperties {"unevaluatedProperty":"x"}');
  jsuAll(t, '{"not":{"properties":{"a":true}},"unevaluatedProperties":false}', '{"a":1}', 'not "" #/not {}; unevaluatedProperties "" #/unevaluatedProperties {"unevaluatedProperty":"a"}');
};

/**
 * What the first error brings with it: under a choice (`anyOf`, `oneOf`,
 * `propertyNames`) an `if` and a `contains` add their own error to the one that
 * caused it, and a failed `type` still reads the keywords for any value.
 */
const jsuChoices = (t: Suite): void => {
  jsuFirst(t, '{"contains":{"type":"null"}}', '[1]', 'contains "" #/contains {"minContains":1}');
  jsuFirst(t, '{"anyOf":[{"contains":{"type":"null"}}]}', '[1]', 'type "/0" #/anyOf/0/contains/type {"type":"null"}; contains "" #/anyOf/0/contains {"minContains":1}; anyOf "" #/anyOf {}');
  jsuFirst(t, '{"if":true,"then":{"type":"null"}}', '1', 'type "" #/then/type {"type":"null"}');
  jsuFirst(t, '{"anyOf":[{"if":true,"then":{"type":"null"}}]}', '1', 'type "" #/anyOf/0/then/type {"type":"null"}; if "" #/anyOf/0/if {"failingKeyword":"then"}; anyOf "" #/anyOf {}');
  jsuFirst(t, '{"oneOf":[{"if":true,"then":{"type":"null"}}]}', '1', 'type "" #/oneOf/0/then/type {"type":"null"}; if "" #/oneOf/0/if {"failingKeyword":"then"}; oneOf "" #/oneOf {"passingSchemas":null}');
  jsuFirst(t, '{"anyOf":[{"type":"string","const":0,"maximum":0}]}', '1', 'type "" #/anyOf/0/type {"type":"string"}; const "" #/anyOf/0/const {"allowedValue":0}; anyOf "" #/anyOf {}');
  jsuFirst(t, '{"anyOf":[{"type":"string","maxLength":0,"const":0}]}', '1', 'const "" #/anyOf/0/const {"allowedValue":0}; anyOf "" #/anyOf {}');
  jsuFirst(t, '{"anyOf":[{"contains":{"type":"null"},"minContains":2,"maxContains":1}]}', '[1]', 'contains "" #/anyOf/0/contains {"minContains":2,"maxContains":1}; anyOf "" #/anyOf {}');
  jsuFirst(t, '{"anyOf":[{"allOf":[{"type":"null"},{"const":0}]}]}', '1', 'type "" #/anyOf/0/allOf/0/type {"type":"null"}; anyOf "" #/anyOf {}');
  jsuFirst(t, '{"propertyNames":{"if":true,"then":{"maxLength":0}}}', '{"a":1}', 'maxLength "" #/propertyNames/then/maxLength {"limit":0}; if "" #/propertyNames/if {"failingKeyword":"then"}; propertyNames "" #/propertyNames {"propertyName":"a"}');
};

/** The schemas that are not schemas, and where `compile` says so. */
const jsuMalformed = (t: Suite): void => {
  jsuRefused(t, "1", "#: a schema must be an object, true or false");
  jsuRefused(t, '{"properties":{"a":[]}}', "#/properties/a: a schema must be an object, true or false");
  jsuRefused(t, '{"$ref":1}', "#/$ref: must be a string");
  jsuRefused(t, '{"$anchor":"1a"}', "#/$anchor: must be a letter or _, then letters, digits, -, _ and .");
  jsuRefused(t, '{"$anchor":"a b"}', "#/$anchor: must be a letter or _, then letters, digits, -, _ and .");
  jsuRefused(t, '{"$anchor":""}', "#/$anchor: must be a letter or _, then letters, digits, -, _ and .");
  jsuRefused(t, '{"$defs":{"x":{"$anchor":"a"},"y":{"$dynamicAnchor":"a"}}}', '#/$defs/y/$dynamicAnchor: "a" is already an anchor of this schema');
  jsuRefused(t, '{"$id":"http://a.example/#b"}', "#/$id: must not have a fragment");
  jsuRefused(t, '{"$id":"http://[a"}', "#/$id: must be a URI reference");
  jsuRefused(t, '{"$id":"http://a.example/","$defs":{"b":{"$id":"/"}}}', '#/$defs/b/$id: "/" is already the $id of #');
  jsuRefused(t, '{"allOf":[]}', "#/allOf: must be an array of at least one schema");
  jsuRefused(t, '{"anyOf":{}}', "#/anyOf: must be an array of at least one schema");
  jsuRefused(t, '{"properties":[]}', "#/properties: must be an object");
  jsuRefused(t, '{"$defs":[]}', "#/$defs: must be an object");
  jsuRefused(t, '{"$defs":{"a":1}}', "#/$defs/a: a schema must be an object, true or false");
  jsuRefused(t, '{"prefixItems":{}}', "#/prefixItems: must be an array of at least one schema");
  jsuRefused(t, '{"prefixItems":[]}', "#/prefixItems: must be an array of at least one schema");
  jsuRefused(t, '{"dependentSchemas":[]}', "#/dependentSchemas: must be an object");
  jsuRefused(t, '{"dependentRequired":[]}', "#/dependentRequired: must be an object");
  jsuRefused(t, '{"pattern":"("}', '#/pattern: "(": regex: missing ) at byte 0');
  jsuRefused(t, '{"pattern":"a(?=b)"}', '#/pattern: "a(?=b)": regex: lookahead is not supported at byte 1');
  jsuRefused(t, '{"patternProperties":{"[":true}}', '#/patternProperties/[: "[": regex: missing ] at byte 0');
  jsuRefused(t, '{"maxLength":-1}', "#/maxLength: must be a non-negative integer");
  jsuRefused(t, '{"minItems":1.5}', "#/minItems: must be a non-negative integer");
  jsuRefused(t, '{"contains":true,"minContains":-1}', "#/minContains: must be a non-negative integer");
  jsuRefused(t, '{"maximum":"1"}', "#/maximum: must be a number");
  jsuRefused(t, '{"maximum":1e9999999999999999}', "#/maximum: is a number too large to compare");
  jsuRefused(t, '{"multipleOf":0}', "#/multipleOf: must be greater than 0");
  jsuRefused(t, '{"multipleOf":-1}', "#/multipleOf: must be greater than 0");
  jsuRefused(t, '{"type":"text"}', "#/type: must be the name of a type, or an array of them");
  jsuRefused(t, '{"type":1}', "#/type: must be the name of a type, or an array of them");
  jsuRefused(t, '{"type":[]}', "#/type: must name at least one type");
  jsuRefused(t, '{"type":["null",1]}', "#/type: must be the name of a type, or an array of them");
  jsuRefused(t, '{"required":"a"}', "#/required: must be an array of names");
  jsuRefused(t, '{"required":[1]}', "#/required: must be an array of names");
  jsuRefused(t, '{"dependentRequired":{"a":"b"}}', "#/dependentRequired: must be an array of names");
  jsuRefused(t, '{"enum":1}', "#/enum: must be an array");
  jsuRefused(t, '{"uniqueItems":1}', "#/uniqueItems: must be true or false");
  jsuRefused(t, '{"format":1}', "#/format: must be a string");
  jsuRefused(t, '{"$ref":"#/a"}', '#/$ref: "#/a" leads nowhere in this document');
  jsuRefused(t, '{"$ref":"#a"}', '#/$ref: "#a" leads nowhere in this document');
  jsuRefused(t, '{"$ref":"other.json"}', '#/$ref: "other.json" names json-schema:///other.json, which is not loaded');
  jsuRefused(t, '{"$ref":"http://[a"}', '#/$ref: "http://[a" leads nowhere in this document');
  jsuRefused(t, '{"$ref":"#/minimum","minimum":1}', "#/minimum: a schema must be an object, true or false");
  jsuRefused(t, '{"maxLength":2.0,"maxItems":1e1}', "compiles");
  jsuRefused(t, '{"unknown":{"type":1},"enum":[],"required":[]}', "compiles");
};

/** What the options change, and what a schema keeps from them. */
const jsuOptions = (t: Suite): void => {
  const schema: string = '{"format":"ipv4"}';
  const compiler = jsuCompiler();
  t.ok("options: a format is an annotation", jsuAsk(compiler, schema, '"x"') === "valid");
  compiler.setAssertFormats(true);
  t.ok(
    "options: a format is asserted when asked",
    jsuAsk(compiler, schema, '"x"') === 'format "" #/format {"format":"ipv4"}',
  );
  t.ok("options: an asserted format passes a number", jsuAsk(compiler, schema, "1") === "valid");
  t.ok("options: an unknown format is ignored", jsuAsk(compiler, '{"format":"nope"}', '"x"') === "valid");
  const both = new JsuText('{"format":"ipv4","minLength":9}');
  const changed = new SchemaCompiler();
  changed.setAssertFormats(true);
  const compiled = changed.compile(both.doc, both.root);
  changed.setAllErrors(true);
  changed.setAssertFormats(false);
  changed.setMaxWork(0);
  const value = new JsuText('"x"');
  t.ok(
    "options: a compiled schema keeps the ones it was compiled with",
    compiled.isOk() && compiled.value.validate(value.doc, value.root).errors.length === 1,
  );
};

/** The result's own fields, `describe`, and the questions with no answer. */
const jsuResults = (t: Suite): void => {
  const schema = new JsuText('{"properties":{"a":{"maximum":5}},"required":["a"]}');
  const compiled = jsuCompiler().compile(schema.doc, schema.root);
  if (compiled.isErr()) {
    t.fail("results: the schema compiles", compiled.error);
    return;
  }
  const value = new JsuText('{"a":6,"b":{"a":1},"c":{}}');
  const { doc, root } = value;
  const bad = compiled.value.validate(doc, root);
  t.eqI32("results: invalid", bad.state, SCHEMA_INVALID);
  t.ok("results: the work is counted", bad.work > 0);
  if (bad.errors.length === 1) {
    t.eqI32("results: the error holds the value that failed", bad.errors[0].value, doc.get(root, "a"));
    t.ok(
      "results: describe names the place",
      bad.errors[0].describe() === '/a fails maximum {"comparison":"<=","limit":5} (#/properties/a/maximum)',
    );
  } else {
    t.fail("results: one error", `${bad.errors.length}`);
  }
  t.eqI32("results: a value inside a document", compiled.value.validate(doc, doc.get(root, "b")).state, SCHEMA_VALID);
  const inner = compiled.value.validate(doc, doc.get(root, "c"));
  t.ok("results: its paths start at it", jsuShow(inner) === 'required "" #/required {"missingProperty":"a"}');
  t.ok("results: describe names the root", inner.errors.length === 1 && inner.errors[0].describe().startsWith("the value fails "));
  t.eqI32("results: the schema's own document can be the value's", compiled.value.validate(schema.doc, schema.root).state, SCHEMA_INVALID);
  t.ok(
    "results: a handle that names nothing",
    jsuShow(compiled.value.validate(doc, -1)) === "unusable: the handle names no value in this document",
  );
  const none = jsuCompiler().compile(schema.doc, -1);
  t.ok("results: a schema handle that names nothing", none.isErr() && none.error === "#: the handle names no value in this document");
  const within = jsuCompiler().compile(schema.doc, schema.doc.get(schema.doc.get(schema.root, "properties"), "a"));
  t.ok("results: a schema inside a document", within.isOk() && jsuShow(within.value.validate(doc, doc.get(root, "a"))) === 'maximum "" #/maximum {"comparison":"<=","limit":5}');
  const again = schema.doc.parseText("{}");
  const stale = compiled.value.validate(doc, root);
  t.ok("results: the schema's document parsed again", again !== 0 && jsuShow(stale) === "unusable: the schema's document has changed since it was compiled");
  t.eqI32("results: which is neither a pass nor a fail", stale.state, SCHEMA_UNUSABLE);
  t.ok("results: a number too large to compare", jsuAsk(jsuCompiler(), '{"maximum":1}', "1e9999999999999999") === "unusable: a number is too large to compare with 1");
  t.ok("results: a number too large to divide", jsuAsk(jsuCompiler(), '{"multipleOf":3}', "1e9999999999999999") === "unusable: a number is too large to divide by 3");
};

/** The handle each error of `result` holds. */
const jsuHeld = (result: SchemaResult): string => {
  const held: string[] = [];
  for (const e of result.errors) {
    held.push(`${e.value}`);
  }
  return held.join(" ");
};

/** Numbers whose exponent is past what `jsonNumberCompare` reads: no keyword that compares them answers. */
const jsuHuge = (t: Suite): void => {
  const large: string = "unusable: a number is too large to compare";
  jsuFirst(t, '{"not":{"const":1e2000000000000000}}', "10e1999999999999999", large);
  jsuFirst(t, '{"enum":[1e2000000000000000]}', "10e1999999999999999", large);
  jsuFirst(t, '{"uniqueItems":true}', "[1e2000000000000000,10e1999999999999999]", large);
  jsuFirst(t, '{"const":[1e2000000000000000]}', "[10e1999999999999999]", large);
  jsuFirst(t, '{"enum":[3]}', "1E+0001000000000000001", large);
  jsuFirst(t, '{"const":1e1000000000000000}', "10e999999999999999", "valid");
  jsuFirst(t, '{"const":0}', "0e2000000000000000", "valid");
  jsuFirst(t, '{"const":"a"}', "1e2000000000000000", 'const "" #/const {"allowedValue":"a"}');
};

/**
 * One schema asked again and again answers as a new one would, whatever the
 * value before left behind: `setMaxWork` or a depth stops it part way through
 * `propertyNames`, a list of unevaluated members and a quiet branch.
 */
const jsuReuse = (t: Suite): void => {
  const schema: string =
    '{"$dynamicAnchor":"n","type":"object","propertyNames":{"maxLength":3},"properties":{"a":{"type":"string"},"n":{"$dynamicRef":"#n"},"q":{"not":{"allOf":[{"type":"array"},{"uniqueItems":true}]}}},"unevaluatedProperties":false}';
  const long: string = jsuTimes(4000, "k", "");
  const middling: string = jsuTimes(400, "k", "");
  const values: string[] = [
    '{"a":"x"}',
    '{"a":1}',
    '{"b":1}',
    '{"long":1}',
    '{"a":"x","b":1,"c":2}',
    '{"q":[1,2]}',
    '{"q":[1,1]}',
    '{"n":{"n":{"a":2}}}',
    '{"n":{"long":1}}',
    `{"${long}":1}`,
    `{"n":{"${long}":1}}`,
    `{"q":["${long}","${long}"]}`,
    `{"b":1,"${middling}":1}`,
    "7",
  ];
  for (const all of [false, true]) {
    const compiler = jsuCompiler();
    compiler.setAllErrors(all);
    compiler.setMaxWork(300);
    const kept = jsuCompile(compiler, schema);
    if (kept.isErr()) {
      t.fail("reuse: the schema compiles", kept.error);
      return;
    }
    const wrong: string[] = [];
    const stops: string[] = [];
    for (const before of values) {
      const first = new JsuText(before);
      for (const after of values) {
        const second = new JsuText(after);
        const old = kept.value.validate(first.doc, first.root);
        const shown = jsuShow(old);
        const fresh = jsuCompile(compiler, schema);
        const now = kept.value.validate(second.doc, second.root);
        const want = fresh.isOk() ? fresh.value.validate(second.doc, second.root) : now;
        if (jsuShow(now) !== jsuShow(want) || jsuHeld(now) !== jsuHeld(want) || now.work !== want.work) {
          wrong.push(`${after.substring(0, 40)} after ${before.substring(0, 40)}: ${jsuShow(now)}`);
        }
        if (jsuShow(old) !== shown) {
          wrong.push(`${before.substring(0, 40)} changed by ${after.substring(0, 40)}`);
        }
        if (now.state === SCHEMA_UNUSABLE) {
          stops.push(after);
        }
      }
    }
    const mode: string = all ? "every error" : "the first error";
    if (wrong.length === 0) {
      t.pass(`reuse: a kept schema answers as a new one, ${mode}`);
    } else {
      t.fail(`reuse: a kept schema answers as a new one, ${mode}`, wrong[0]);
    }
    t.ok(`reuse: some of those stop part way, ${mode}`, stops.length > 0);
  }
};

/** Every check of this file. */
export const jsuUnits = (t: Suite): void => {
  jsuKeywords(t);
  jsuPaths(t);
  jsuOrder(t);
  jsuGroups(t);
  jsuChoices(t);
  jsuHuge(t);
  jsuMalformed(t);
  jsuOptions(t);
  jsuResults(t);
  jsuReuse(t);
};
