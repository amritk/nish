// What tells the drafts apart, how a dialect is chosen, and the caller's
// translation of patterns.
import { JSON_SCHEMA_MAX_WORK, PatternSource, SCHEMA_DIALECT_AUTO, SCHEMA_DRAFT_04, SCHEMA_DRAFT_06, SCHEMA_DRAFT_07, SCHEMA_DRAFT_2019_09, SCHEMA_DRAFT_2020_12, SchemaCompiler } from "nish/json-schema";
import { Suite } from "nish/testing";
import { jsuAnswer, jsuAsk, JsuOptions, jsuRefusal, JsuText, jsuShow, jsuTimes } from "./ask";

const JSU_DIALECTS: readonly i32[] = [SCHEMA_DRAFT_04, SCHEMA_DRAFT_06, SCHEMA_DRAFT_07, SCHEMA_DRAFT_2019_09, SCHEMA_DRAFT_2020_12];

/** The `$schema` that names each of them, in the same order. */
const jsuNames = (): string[] => [
  "http://json-schema.org/draft-04/schema#",
  "http://json-schema.org/draft-06/schema#",
  "http://json-schema.org/draft-07/schema#",
  "https://json-schema.org/draft/2019-09/schema",
  "https://json-schema.org/draft/2020-12/schema",
];

/** `v` where `value` is valid, `i` where it is not, `r` where the schema does not compile. */
const jsuLetter = (dialect: i32, schema: string, value: string): string => {
  const answer: string = jsuAsk(new JsuOptions(dialect), schema, value);
  return answer === "valid" ? "v" : answer.startsWith("refused: ") ? "r" : answer.startsWith("unusable") ? "u" : "i";
};

/**
 * The schema of `members` asked about `value` in every dialect, draft-04
 * first: once as the caller's choice, once by its `$schema`, and once with
 * neither, which is draft-07.
 */
const jsuAcross = (t: Suite, members: string, value: string, want: string): void => {
  const names: string[] = jsuNames();
  const named: string[] = [];
  const read: string[] = [];
  for (let i: i32 = 0; i < toI32(JSU_DIALECTS.length); i++) {
    named.push(jsuLetter(JSU_DIALECTS[i], `{${members}}`, value));
    read.push(jsuLetter(SCHEMA_DIALECT_AUTO, `{"$schema":"${names[i]}",${members}}`, value));
  }
  const neither: string = jsuLetter(SCHEMA_DIALECT_AUTO, `{${members}}`, value);
  t.eqStr(`across: ${members} on ${value}`, `${named.join("")} ${read.join("")} ${neither}`, `${want} ${want} ${want.slice(2, 3)}`);
};

/** A row for each keyword that a dialect lacks or reads in its own way. */
const jsuDifferences = (t: Suite): void => {
  jsuAcross(t, '"$ref":"#/definitions/a","type":"string","definitions":{"a":{}}', "1", "vvvii");
  jsuAcross(t, '"items":[{"type":"null"}]', "[1]", "iiiir");
  jsuAcross(t, '"items":[true],"additionalItems":false', "[1,2]", "iiiir");
  jsuAcross(t, '"items":[],"additionalItems":false', "[1]", "iiiir");
  jsuAcross(t, '"items":true,"additionalItems":false', "[1,2]", "vvvvv");
  jsuAcross(t, '"prefixItems":[true],"additionalItems":false', "[1,2]", "vvvvv");
  jsuAcross(t, '"prefixItems":[{"type":"null"}]', "[1]", "vvvvi");
  jsuAcross(t, '"maximum":1,"exclusiveMaximum":true', "1", "irrrr");
  jsuAcross(t, '"maximum":1,"exclusiveMaximum":false', "1", "vrrrr");
  jsuAcross(t, '"minimum":1,"exclusiveMinimum":true', "1", "irrrr");
  jsuAcross(t, '"exclusiveMaximum":1', "1", "riiii");
  jsuAcross(t, '"exclusiveMinimum":1', "1", "riiii");
  jsuAcross(t, '"type":"integer"', "1.0", "ivvvv");
  jsuAcross(t, '"type":"integer"', "1e0", "ivvvv");
  jsuAcross(t, '"type":"integer"', "1E0", "ivvvv");
  jsuAcross(t, '"id":"http://a/b","definitions":{"x":{"id":"c","type":"null"}},"properties":{"k":{"$ref":"http://a/c"}}', '{"k":1}', "irrrr");
  jsuAcross(t, '"$id":"http://a/b","definitions":{"x":{"$id":"c","type":"null"}},"properties":{"k":{"$ref":"http://a/c"}}', '{"k":1}', "riiii");
  jsuAcross(t, '"definitions":{"x":{"id":"#x","type":"null"}},"properties":{"k":{"$ref":"#x"}}', '{"k":1}', "irrrr");
  jsuAcross(t, '"definitions":{"x":{"$id":"#x","type":"null"}},"properties":{"k":{"$ref":"#x"}}', '{"k":1}', "riirr");
  jsuAcross(t, '"$id":"http://a/r","definitions":{"x":{"$id":"http://a/r#x","type":"null"}},"properties":{"k":{"$ref":"#x"}}', '{"k":1}', "riirr");
  // An `$id` with a fragment names a node inside its resource, not the root,
  // whichever of the two comes first.
  const inside: string = '"a":{"$id":"http://a/x#foo","type":"null"}';
  const whole: string = '"b":{"$id":"http://a/x","type":"string"}';
  jsuAcross(t, `"definitions":{${inside},${whole}},"allOf":[{"$ref":"http://a/x"}]`, '"s"', "rvvrr");
  jsuAcross(t, `"definitions":{${whole},${inside}},"allOf":[{"$ref":"http://a/x"}]`, '"s"', "rvvrr");
  jsuAcross(t, `"definitions":{${inside},${whole}},"allOf":[{"$ref":"http://a/x#foo"}]`, '"s"', "riirr");
  jsuAcross(t, `"definitions":{${inside}},"allOf":[{"$ref":"http://a/x#foo"}]`, '"s"', "riirr");
  jsuAcross(t, '"const":1', "2", "viiii");
  jsuAcross(t, '"contains":true', "[]", "viiii");
  jsuAcross(t, '"propertyNames":false', '{"a":1}', "viiii");
  jsuAcross(t, '"if":true,"then":false', "1", "vviii");
  jsuAcross(t, '"if":false,"else":false', "1", "vviii");
  // A keyword the dialect lacks is not read, whatever it holds.
  jsuAcross(t, '"if":5', "1", "vvrrr");
  jsuAcross(t, '"then":5', "1", "vvrrr");
  jsuAcross(t, '"else":5', "1", "vvrrr");
  jsuAcross(t, '"id":5', "1", "rvvvv");
  jsuAcross(t, '"$id":5', "1", "vrrrr");
  jsuAcross(t, '"additionalItems":5', "1", "rrrrv");
  jsuAcross(t, '"$recursiveAnchor":5', "1", "vvvrv");
  jsuAcross(t, '"$recursiveRef":5', "1", "vvvrv");
  jsuAcross(t, '"dependencies":{"a":["b"]}', '{"a":1}', "iiiii");
  jsuAcross(t, '"dependencies":{"a":false}', '{"a":1}', "iiiii");
  jsuAcross(t, '"dependentRequired":{"a":["b"]}', '{"a":1}', "vvvii");
  jsuAcross(t, '"dependentSchemas":{"a":false}', '{"a":1}', "vvvii");
  jsuAcross(t, '"unevaluatedItems":false', "[1]", "vvvii");
  jsuAcross(t, '"unevaluatedProperties":false', '{"a":1}', "vvvii");
  jsuAcross(t, '"contains":{"type":"number"},"unevaluatedItems":false', "[1]", "vvviv");
  jsuAcross(t, '"contains":true,"minContains":2', "[1]", "vvvii");
  jsuAcross(t, '"contains":true,"maxContains":1', "[1,2]", "vvvii");
  jsuAcross(t, '"contentSchema":5', "1", "vvvrr");
  jsuAcross(t, '"$defs":{"a":5}', "1", "vvvrr");
  jsuAcross(t, '"definitions":{"a":5}', "1", "rrrrr");
  jsuAcross(t, '"allOf":[{"$ref":"#a"}],"not":{"$anchor":"a","type":"null"}', "1", "rrrii");
  jsuAcross(t, '"allOf":[{"$ref":"#a:b"}],"not":{"$anchor":"a:b","type":"null"}', "1", "rrrir");
  jsuAcross(t, '"allOf":[{"$ref":"#a"}],"not":{"$dynamicAnchor":"a","type":"null"}', "1", "rrrri");
  jsuAcross(t, '"allOf":[{"$dynamicRef":"#a"}],"not":{"$dynamicAnchor":"a","type":"null"}', "1", "vvvvi");
  jsuAcross(t, '"type":"object","properties":{"a":{"$recursiveRef":"#"}}', '{"a":1}', "vvviv");
  jsuAcross(t, '"properties":{"a":{"$recursiveRef":"#/x"}}', "1", "vvvrv");
  // The outermost `$recursiveAnchor` is the root, which takes no string.
  const outer: string = '"$id":"http://a/r","$recursiveAnchor":true,"not":{"type":"string"},"properties":{"k":{"$ref":"x"}}';
  const inner: string = '"type":["string","array"],"items":{"$recursiveRef":"#"}';
  jsuAcross(t, `${outer},"definitions":{"x":{"$id":"x","$recursiveAnchor":true,${inner}}}`, '{"k":["s"]}', "rvviv");
  // Only a resource's root has one: the ones in "y" change nothing.
  const nested: string = '"definitions":{"y":{"$recursiveAnchor":true}}';
  jsuAcross(t, `${outer},"definitions":{"x":{"$id":"x","$recursiveAnchor":true,${inner},${nested}}}`, '{"k":["s"]}', "rvviv");
  jsuAcross(t, '"$recursiveRef":"#"', "1", "vvvrv");
  jsuAcross(t, `${outer},"definitions":{"x":{"$id":"x",${inner}}}`, '{"k":["s"]}', "rvvvv");
};

/** `schema` on `value` in `dialect`, every error of it. */
const jsuSays = (t: Suite, dialect: i32, schema: string, value: string, want: string): void => {
  const options = new JsuOptions(dialect);
  options.setAllErrors(true);
  t.eqStr(`says: ${dialect} ${schema} on ${value}`, jsuAsk(options, schema, value), want);
};

/** The errors of the older drafts' own keywords. */
const jsuOldErrors = (t: Suite): void => {
  jsuSays(t, SCHEMA_DRAFT_04, '{"maximum":1,"exclusiveMaximum":true}', "1", 'maximum "" #/maximum {"comparison":"<","limit":1}');
  jsuSays(t, SCHEMA_DRAFT_04, '{"minimum":1,"exclusiveMinimum":true}', "1", 'minimum "" #/minimum {"comparison":">","limit":1}');
  jsuSays(t, SCHEMA_DRAFT_07, '{"items":[{"type":"null"}],"additionalItems":false}', "[1,2,3]", 'additionalItems "" #/additionalItems {"limit":1}; type "/0" #/items/0/type {"type":"null"}');
  jsuSays(t, SCHEMA_DRAFT_07, '{"items":[true],"additionalItems":{"type":"null"}}', "[1,2]", 'type "/1" #/additionalItems/type {"type":"null"}');
  jsuSays(t, SCHEMA_DRAFT_07, '{"items":[],"additionalItems":false}', "[1]", 'additionalItems "" #/additionalItems {"limit":0}');
  jsuSays(
    t,
    SCHEMA_DRAFT_07,
    '{"dependencies":{"a":["b"],"c":{"maxProperties":1}}}',
    '{"a":1,"c":2}',
    'dependencies "" #/dependencies {"property":"a","missingProperty":"b","depsCount":1,"deps":"b"}; maxProperties "" #/dependencies/c/maxProperties {"limit":1}',
  );
  jsuSays(t, SCHEMA_DRAFT_2019_09, '{"type":"object","properties":{"a":{"$recursiveRef":"#"}}}', '{"a":1}', 'type "/a" #/type {"type":"object"}');
  // A `$recursiveRef` that fails keeps what it evaluated, as a `$ref` does.
  jsuSays(t, SCHEMA_DRAFT_2019_09, '{"type":"object","properties":{"a":{"$recursiveRef":"#","unevaluatedProperties":false}}}', '{"a":{"a":5}}', 'type "/a/a" #/type {"type":"object"}');
  jsuSays(t, SCHEMA_DRAFT_04, '{"exclusiveMaximum":1}', "1", "refused: #/exclusiveMaximum: must be true or false");
  jsuSays(t, SCHEMA_DRAFT_06, '{"exclusiveMaximum":true}', "1", "refused: #/exclusiveMaximum: must be a number");
  jsuSays(t, SCHEMA_DRAFT_2019_09, '{"$recursiveAnchor":1}', "1", "refused: #/$recursiveAnchor: must be true or false");
  jsuSays(t, SCHEMA_DRAFT_2019_09, '{"$recursiveRef":"#"}', "1", "refused: #: the schema refers back to itself without reaching a smaller value");
  jsuSays(t, SCHEMA_DRAFT_2019_09, '{"$recursiveRef":"#/a"}', "1", 'refused: #/$recursiveRef: must be "#"');
  jsuSays(t, SCHEMA_DRAFT_2019_09, '{"$id":"http://a/b#c"}', "1", "refused: #/$id: must not have a fragment");
  jsuSays(t, SCHEMA_DRAFT_07, '{"$id":"#/c"}', "1", "refused: #/$id: must be a letter or _, then letters, digits, -, _, : and .");
  // A resource whose root is not in the document has nothing a pointer could start from.
  jsuSays(t, SCHEMA_DRAFT_07, '{"definitions":{"a":{"$id":"http://a/x#a"}},"$ref":"http://a/x"}', "1", 'refused: #/$ref: "http://a/x" names http://a/x, which is not loaded');
  jsuSays(
    t,
    SCHEMA_DRAFT_07,
    '{"definitions":{"a":{"$id":"http://a/x#a","definitions":{"t":{}}},"b":{"$id":"http://a/x#b","not":{"$ref":"#/definitions/t"}}}}',
    "1",
    'refused: #/definitions/b/not/$ref: "#/definitions/t" names http://a/x, which is not loaded',
  );
  jsuSays(
    t,
    SCHEMA_DRAFT_07,
    '{"definitions":{"a":{"$id":"http://a/x#a"},"b":{"$id":"http://a/x"},"c":{"$id":"http://a/x"}}}',
    "1",
    'refused: #/definitions/c/$id: "http://a/x" is already the $id of #/definitions/b',
  );
  jsuSays(t, SCHEMA_DRAFT_07, '{"dependencies":{"a":1}}', "1", "refused: #/dependencies/a: a schema must be an object, true or false");
  jsuSays(t, SCHEMA_DRAFT_07, '{"dependencies":5}', "1", "refused: #/dependencies: must be an object");
};

/** Who names the dialect, and the names nobody knows. */
const jsuChoice = (t: Suite): void => {
  // `const` is a keyword from draft-06 on, so `valid` says draft-04 was read.
  jsuSays(t, SCHEMA_DRAFT_04, '{"$schema":"http://json-schema.org/draft-07/schema#","const":1}', "2", "valid");
  jsuSays(t, SCHEMA_DRAFT_04, '{"$schema":"http://example.com/mine","const":1}', "2", "valid");
  jsuSays(t, SCHEMA_DRAFT_04, '{"$schema":5,"const":1}', "2", "valid");
  jsuSays(t, SCHEMA_DIALECT_AUTO, '{"$schema":"https://json-schema.org/draft-04/schema","const":1}', "2", "valid");
  jsuSays(t, SCHEMA_DIALECT_AUTO, '{"$schema":"http://json-schema.org/draft/2020-12/schema#","prefixItems":[false]}', "[1]", 'false schema "/0" #/prefixItems/0/false schema {}');
  jsuSays(t, SCHEMA_DIALECT_AUTO, "true", "1", "valid");
  jsuSays(t, SCHEMA_DIALECT_AUTO, "false", "1", 'false schema "" #/false schema {}');
  // Only the root's `$schema` is read.
  jsuSays(t, SCHEMA_DIALECT_AUTO, '{"allOf":[{"$schema":"http://json-schema.org/draft-04/schema#","const":1}]}', "2", 'const "" #/allOf/0/const {"allowedValue":1}');
  jsuSays(t, SCHEMA_DIALECT_AUTO, '{"$schema":"http://example.com/mine"}', "1", 'refused: #/$schema: "http://example.com/mine" is not a dialect this module knows');
  jsuSays(t, SCHEMA_DIALECT_AUTO, '{"$schema":"http://json-schema.org/schema#"}', "1", 'refused: #/$schema: "http://json-schema.org/schema#" is not a dialect this module knows');
  jsuSays(t, SCHEMA_DIALECT_AUTO, '{"$schema":"http://json-schema.org/draft-07/schema##"}', "1", 'refused: #/$schema: "http://json-schema.org/draft-07/schema##" is not a dialect this module knows');
  jsuSays(t, SCHEMA_DIALECT_AUTO, '{"$schema":""}', "1", 'refused: #/$schema: "" is not a dialect this module knows');
  jsuSays(t, SCHEMA_DIALECT_AUTO, '{"$schema":7}', "1", "refused: #/$schema: must be a string");
  jsuSays(t, 5, "true", "1", "refused: #: 5 is not a dialect this module knows");
  // The root is the value compiled, wherever in its document it is.
  const text = new JsuText('{"$schema":"http://json-schema.org/draft-04/schema#","in":{"const":1}}');
  const inside = new JsuOptions(SCHEMA_DIALECT_AUTO).compile(text.doc, text.doc.get(text.root, "in"));
  const two = new JsuText("2");
  t.eqStr("choice: a schema inside a document does not take the document's $schema", inside.isErr() ? inside.error : jsuShow(inside.value.validate(two.doc, two.root)), 'const "" #/const {"allowedValue":1}');
};

/** `schema` on `value` with `compiler` as it stands. */
const jsuWith = (compiler: SchemaCompiler, schema: string, value: string): string => {
  const text = new JsuText(schema);
  return jsuAnswer(compiler.compile(text.doc, text.root), value);
};

/** A compiler nobody has set anything on, and one that compiles many schemas. */
const jsuPlain = (t: Suite): void => {
  const compiler = new SchemaCompiler();
  t.eqStr("plain: a format is an annotation", jsuWith(compiler, '{"format":"ipv4"}', '"x"'), "valid");
  t.eqStr("plain: the first error is the only one", jsuWith(compiler, '{"type":"null","const":1}', "2"), 'type "" #/type {"type":"null"}');
  // Only draft-07 answers this from `then`: the older drafts have no `if`, and
  // the later ones refuse the `type` beside the `$ref`.
  const draft07: string = '{"allOf":[{"prefixItems":[false]},{"$ref":"#/definitions/a","type":"null"}],"if":true,"then":false,"definitions":{"a":{}}}';
  const read07: string = 'false schema "" #/then/false schema {}';
  t.eqStr("plain: no $schema is draft-07", jsuWith(new SchemaCompiler(), draft07, "[1]"), read07);
  // Each schema's own `$schema` counts, whatever the compiler read before it.
  t.eqStr("plain: a draft-04 schema", jsuWith(compiler, '{"$schema":"http://json-schema.org/draft-04/schema#","const":1}', "2"), "valid");
  t.eqStr("plain: then one with no $schema", jsuWith(compiler, draft07, "[1]"), read07);
  t.eqStr("plain: then a 2020-12 schema", jsuWith(compiler, '{"$schema":"https://json-schema.org/draft/2020-12/schema","prefixItems":[false]}', "[1]"), 'false schema "/0" #/prefixItems/0/false schema {}');
  t.eqStr("plain: then a draft-04 schema again", jsuWith(compiler, '{"$schema":"http://json-schema.org/draft-04/schema#","const":1}', "2"), "valid");
};

/**
 * A brace that `u` patterns have to escape, as a caller with Annex B patterns
 * would. Neither this nor the four below ever returns the string it is given:
 * the functions one field holds have to agree on that, so this program compiles
 * only while the module puts none of its own there.
 */
const jsuBraces = (source: string): string => {
  const at: i32 = toI32(source.indexOf("{}"));
  return at < 0 ? "no braces" : `${source.slice(0, at)}\\{\\}${source.slice(at + 2)}`;
};

/** A translation that `nish/regex` refuses. */
const jsuBroken = (source: string): string => `(${source}`;

/** A translation much larger than what it translates. */
const jsuHuge = (source: string): string => `${source}${jsuTimes(1000, `[${jsuTimes(900, "\\S", "")}]`, "")}`;

/** A translation with ten property classes. */
const jsuClasses = (source: string): string => `${source}${jsuTimes(10, "\\p{L}", "")}`;

/** A translation that is quick to compile and matches what `source` does, in 4,000 bytes more. */
const jsuWide = (source: string): string => `${source}${jsuTimes(2000, "b?", "")}`;

/** `schema` on `value` with `translate` for its patterns. */
const jsuTranslated = (translate: PatternSource, schema: string, value: string): string => {
  const compiler = new SchemaCompiler();
  compiler.setPatternSource(translate);
  return jsuWith(compiler, schema, value);
};

/** Patterns as written, translated, and refused either way. */
const jsuPatterns = (t: Suite): void => {
  const seen: i32[] = [];
  const noted = (source: string): string => {
    seen.push(toI32(source.length));
    return `(?:${source})`;
  };
  t.eqStr("pattern: a text in two places is one pattern", jsuTranslated(noted, '{"pattern":"a","patternProperties":{"a":true,"bc":true},"not":{"pattern":"a"}}', "1"), 'not "" #/not {}');
  t.eqI32("pattern: each text is translated once", toI32(seen.length), 2);
  const one: string = '{"properties":{"a/b":{"pattern":"^/{}$"}}}';
  const keyed: string = '{"patternProperties":{"^/{}$":{"type":"null"}},"additionalProperties":false}';
  t.eqStr("pattern: refused as written", jsuRefusal(one), '#/properties/a~1b/pattern: "^/{}$": regex: lone quantifier bracket at byte 2');
  t.eqStr("pattern: a refused key", jsuRefusal(keyed), '#/patternProperties/^~1{}$: "^/{}$": regex: lone quantifier bracket at byte 2');
  t.eqStr("pattern: lookahead is refused", jsuRefusal('{"items":{"pattern":"^(?!a)"}}'), '#/items/pattern: "^(?!a)": regex: lookahead is not supported at byte 1');
  t.eqStr("pattern: a backreference is refused", jsuRefusal('{"items":{"pattern":"(a)\\\\1"}}'), '#/items/pattern: "(a)\\\\1": regex: backreferences are not supported at byte 3');
  t.eqStr("pattern: translated, it matches", jsuTranslated(jsuBraces, one, '{"a/b":"/{}"}'), "valid");
  t.eqStr("pattern: an error names it as written", jsuTranslated(jsuBraces, one, '{"a/b":"/"}'), 'pattern "/a~1b" #/properties/a~1b/pattern {"pattern":"^/{}$"}');
  t.eqStr("pattern: a translated key matches", jsuTranslated(jsuBraces, keyed, '{"/{}":null}'), "valid");
  t.eqStr("pattern: a path names the key as written", jsuTranslated(jsuBraces, keyed, '{"/{}":1}'), 'type "/~1{}" #/patternProperties/^~1{}$/type {"type":"null"}');
  t.eqStr("pattern: a translated key counts for additionalProperties", jsuTranslated(jsuBraces, keyed, '{"/":1}'), 'additionalProperties "" #/additionalProperties {"additionalProperty":"/"}');
  t.eqStr("pattern: a refused translation is shown", jsuTranslated(jsuBroken, '{"pattern":"a"}', "1"), 'refused: #/pattern: "a", translated to "(a": regex: missing ) at byte 0');
  t.eqStr("pattern: a refused translation of a key", jsuTranslated(jsuBroken, '{"patternProperties":{"a":true}}', "1"), 'refused: #/patternProperties/a: "a", translated to "(a": regex: missing ) at byte 0');
  t.eqStr("pattern: the limits measure the translation", jsuTranslated(jsuHuge, '{"pattern":"a"}', "1"), "refused: #/pattern: the schema's patterns are too large together");
  const classed: string[] = [];
  for (let i: i32 = 0; i < 103; i++) {
    classed.push(`{"pattern":"a${i}"}`);
  }
  t.eqStr("pattern: compiling is charged for the translation's property classes", jsuTranslated(jsuClasses, `{"allOf":[${classed.join(",")}]}`, "1"), "refused: #: the schema takes too much work to compile");
  t.eqStr("pattern: a match is charged for the size of the translation", jsuTranslated(jsuWide, '{"pattern":"a"}', `"${jsuTimes(40000, "a", "")}"`), `unusable: the work passes the limit of ${JSON_SCHEMA_MAX_WORK} steps`);
};

export const jsuDialects = (t: Suite): void => {
  jsuDifferences(t);
  jsuOldErrors(t);
  jsuChoice(t);
  jsuPlain(t);
  jsuPatterns(t);
};
