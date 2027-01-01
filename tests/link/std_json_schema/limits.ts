// The bounds of `nish/json-schema`: every cap of `compile`, the depth cap, and
// each check that is charged by its own size. The charge cases ask one schema
// about a small value and a large one under one budget, so a charge that went
// missing would answer the large one too.
import { JSON_SCHEMA_MAX_NAME_BYTES, JSON_SCHEMA_MAX_WORK, SCHEMA_UNUSABLE, SCHEMA_VALID, SchemaCompiler } from "nish/json-schema";
import { JSON_TOK_ERR_DEPTH, JsonLimits } from "nish/json-tokenizer";
import { JsonDocument } from "nish/json-value";
import { Suite } from "nish/testing";
import { jsuAsk, jsuCompile, jsuCompiler, JsuText, jsuRefusal, jsuShow, jsuTimes } from "./ask";

/** `0` to `n - 1`, each between `before` and `after`, with commas between them. */
const jsuEach = (n: i32, before: string, after: string): string => {
  const parts: string[] = [];
  for (let i: i32 = 0; i < n; i++) {
    parts.push(`${before}${i}${after}`);
  }
  return parts.join(",");
};

/** `got` held to `want`. */
const jsuSame = (t: Suite, name: string, got: string, want: string): void => {
  if (got === want) {
    t.pass(name);
  } else {
    t.fail(name, got.length > 300 ? `${got.substring(0, 300)}...` : got);
  }
};

/** A schema of `n` references, each found only through the one before. */
const jsuRounds = (n: i32): string => {
  const parts: string[] = ['{"$ref":"#/r0"'];
  for (let i: i32 = 1; i < n; i++) {
    parts.push(`,"r${i - 1}":{"$ref":"#/r${i}"}`);
  }
  parts.push(`,"r${n - 1}":true}`);
  return parts.join("");
};

/** What `compile` says of a chain of references through `n` added documents. */
const jsuResourceRounds = (n: i32): string => {
  const compiler: SchemaCompiler = new SchemaCompiler();
  for (let i: i32 = 1; i <= n; i++) {
    const held: JsuText = new JsuText(i === n ? "true" : `{"$ref":"http://a/${i + 1}"}`);
    compiler.addResource(`http://a/${i}`, held.doc, held.root);
  }
  const text: JsuText = new JsuText('{"$ref":"http://a/1"}');
  const compiled = compiler.compile(text.doc, text.root);
  return compiled.isErr() ? compiled.error : "compiles";
};

/**
 * Which pattern of an `allOf` `compile` says makes the patterns too large
 * together, -1 when the schema compiles and -2 for any other answer. A number,
 * so that what the schema took is given back before the next one.
 */
const jsuTooLargeAt = (schema: string, most: i32): i32 => {
  const got: string = jsuRefusal(schema);
  if (got === "compiles") {
    return -1;
  }
  for (let i: i32 = 0; i < most; i++) {
    if (got === `#/allOf/${i}/pattern: the schema's patterns are too large together`) {
      return i;
    }
  }
  return -2;
};

/** What `compile` refuses for its size, with the largest schema it takes beside each. */
const jsuCompileCaps = (t: Suite): void => {
  const nodes: string = "#: more than 100000 subschemas";
  jsuSame(t, "compile: 100000 subschemas", jsuRefusal(`{"allOf":[${jsuTimes(99999, "true", ",")}]}`), "compiles");
  jsuSame(t, "compile: 100001 subschemas", jsuRefusal(`{"allOf":[${jsuTimes(100000, "true", ",")}]}`), nodes);
  const resources: string = "#/allOf/4095/$id: more than 4096 schema resources";
  jsuSame(t, "compile: 4096 resources", jsuRefusal(`{"allOf":[${jsuEach(4095, '{"$id":"r', '"}')}]}`), "compiles");
  jsuSame(t, "compile: 4097 resources", jsuRefusal(`{"allOf":[${jsuEach(4096, '{"$id":"r', '"}')}]}`), resources);
  const rounds: string = "#: more than 1024 references each found only through the one before";
  jsuSame(t, "compile: 1024 references in a chain", jsuRefusal(jsuRounds(1024)), "compiles");
  jsuSame(t, "compile: 1025 references in a chain", jsuRefusal(jsuRounds(1025)), rounds);
  jsuSame(t, "compile: a chain through 1023 added documents", jsuResourceRounds(1023), "compiles");
  jsuSame(t, "compile: a chain through 1024 added documents", jsuResourceRounds(1024), rounds);
  // A pattern written twice is compiled once, and counts once.
  const few: string = jsuEach(128, '{"pattern":"^k', '"}');
  const distinct: string = "more than 128 distinct patterns";
  jsuSame(t, "compile: 128 distinct patterns, each twice", jsuRefusal(`{"allOf":[${few},${few}]}`), "compiles");
  jsuSame(t, "compile: 129 distinct patterns", jsuRefusal(`{"allOf":[${few},{"pattern":"b"}]}`), `#/allOf/128/pattern: ${distinct}`);
  jsuSame(
    t,
    "compile: 129 distinct patterns, one in patternProperties",
    jsuRefusal(`{"allOf":[${few},{"patternProperties":{"b":true}}]}`),
    `#/allOf/128/patternProperties: ${distinct}`,
  );
  const one: string = `{"pattern":"${jsuTimes(5, "a{900}", "")}`;
  jsuSame(t, "compile: patterns of a fair size", `${jsuTooLargeAt(`{"allOf":[${jsuEach(80, one, '"}')}]}`, 80)}`, "-1");
  jsuSame(
    t,
    "compile: patterns too large together",
    `${jsuTooLargeAt(`{"allOf":[${jsuEach(128, one, '"}')}]}`, 128)}`,
    "83",
  );
  // A pattern's tables have a row for each instruction and a column for each capture slot.
  const groups: string = `{"pattern":"${jsuTimes(500, "()", "")}a{`;
  jsuSame(t, "compile: patterns of many groups", `${jsuTooLargeAt(`{"allOf":[${jsuEach(3, groups, '}"}')}]}`, 3)}`, "-1");
  jsuSame(
    t,
    "compile: patterns of many groups, too large together",
    `${jsuTooLargeAt(`{"allOf":[${jsuEach(64, groups, '}"}')}]}`, 64)}`,
    "40",
  );
  // Each class escape and each bracket class gets a table of its own, and a class keeps what it lists.
  const escapes: string = `{"pattern":"${jsuTimes(7000, "\\\\S", "")}`;
  jsuSame(t, "compile: patterns of many class escapes", `${jsuTooLargeAt(`{"allOf":[${jsuEach(30, escapes, '"}')}]}`, 30)}`, "-1");
  jsuSame(
    t,
    "compile: patterns of many class escapes, too large together",
    `${jsuTooLargeAt(`{"allOf":[${jsuEach(128, escapes, '"}')}]}`, 128)}`,
    "39",
  );
  const members: string = `{"pattern":"${jsuTimes(100, `[${jsuTimes(900, "\\\\S", "")}]`, "")}`;
  jsuSame(t, "compile: patterns of classes with many members", `${jsuTooLargeAt(`{"allOf":[${jsuEach(6, members, '"}')}]}`, 6)}`, "-1");
  jsuSame(
    t,
    "compile: patterns of classes with many members, too large together",
    `${jsuTooLargeAt(`{"allOf":[${jsuEach(12, members, '"}')}]}`, 12)}`,
    "7",
  );
  const brackets: string = `{"pattern":"${jsuTimes(3000, "[a]", "")}`;
  jsuSame(
    t,
    "compile: patterns of many small classes, too large together",
    `${jsuTooLargeAt(`{"allOf":[${jsuEach(128, brackets, '"}')}]}`, 128)}`,
    "89",
  );
  const places: string = jsuEach(20000, '"d', '":true');
  const work: string = "#: the schema takes too much work to compile";
  jsuSame(
    t,
    "compile: references among many members",
    jsuRefusal(`{"$defs":{${places}},"allOf":[${jsuEach(1000, '{"$ref":"#/$defs/d', '"}')}]}`),
    "compiles",
  );
  jsuSame(
    t,
    "compile: more references than the work allows",
    jsuRefusal(`{"$defs":{${places}},"allOf":[${jsuEach(8000, '{"$ref":"#/$defs/d', '"}')}]}`),
    work,
  );
};

/** `depth` `const`s, each the value of the one before it and each led to by a reference, around a string of `units`. */
const jsuNested = (depth: i32, units: i32): string => {
  const refs: string[] = [];
  let path: string = "#";
  for (let i: i32 = 0; i < depth; i++) {
    path = `${path}/const`;
    refs.push(`{"$ref":"${path}"}`);
  }
  const open: string = jsuTimes(depth, '{"const":', "");
  return `{"allOf":[${refs.join(",")}],"const":${open}"${jsuTimes(units, "a", "")}"${jsuTimes(depth, "}", "")}}`;
};

/** What `$id`s, references, `const` values and property classes cost `compile`: many small ones are taken, and as many large ones pass the limit. */
const jsuCompileWork = (t: Suite): void => {
  const work: string = "#: the schema takes too much work to compile";
  const long: string = `"$id":"http://a.example/${jsuTimes(50000, "b", "")}/"`;
  const ids: string = `"allOf":[${jsuEach(4000, '{"$id":"r', '"}')}]`;
  jsuSame(t, "compile work: 4000 $ids on a short base", jsuRefusal(`{"$id":"http://a.example/",${ids}}`), "compiles");
  jsuSame(t, "compile work: 4000 $ids on a long base", jsuRefusal(`{${long},${ids}}`), work);
  const refs: string = `"$defs":{${jsuEach(4000, '"d', '":true')}},"allOf":[${jsuEach(4000, '{"$ref":"#/$defs/d', '"}')}]`;
  jsuSame(t, "compile work: 4000 $refs on a short base", jsuRefusal(`{"$id":"http://a.example/",${refs}}`), "compiles");
  jsuSame(t, "compile work: 4000 $refs on a long base", jsuRefusal(`{${long},${refs}}`), work);
  jsuSame(t, "compile work: 60 consts, each in the last, around a short string", jsuRefusal(jsuNested(60, 100)), "compiles");
  jsuSame(t, "compile work: 60 consts, each in the last, around a long string", jsuRefusal(jsuNested(60, 300000)), work);
  const name: string = jsuTimes(1000, "k", "");
  const far = (n: i32): string => `{"$defs":{${jsuEach(n, `"${name}`, '":true')}},"allOf":[${jsuEach(n, `{"$ref":"#/$defs/${name}`, '"}')}]}`;
  jsuSame(t, "compile work: 100 $refs among 100 long names", jsuRefusal(far(100)), "compiles");
  jsuSame(t, "compile work: 1200 $refs among 1200 long names", jsuRefusal(far(1200)), work);
  // A regular expression's property class is charged 16384 steps, so the limit is 1024 of them.
  const classes: string = jsuTimes(10, "\\\\p{L}", "");
  const patterns = (n: i32): string => `{"allOf":[${jsuEach(n, `{"pattern":"${classes}`, '"}')}]}`;
  jsuSame(t, "compile work: 1000 property classes", jsuRefusal(patterns(100)), "compiles");
  jsuSame(t, "compile work: 1030 property classes", jsuRefusal(patterns(103)), work);
};

/** A reference that comes back with the same value is refused, and one that goes into the value is not. */
const jsuCycles = (t: Suite): void => {
  const why: string = "the schema refers back to itself without reaching a smaller value";
  jsuSame(t, "cycle: $ref to itself", jsuRefusal('{"$ref":"#"}'), `#: ${why}`);
  jsuSame(t, "cycle: through allOf", jsuRefusal('{"allOf":[{"$ref":"#"}]}'), `#: ${why}`);
  jsuSame(t, "cycle: through anyOf", jsuRefusal('{"anyOf":[true,{"$ref":"#"}]}'), `#: ${why}`);
  jsuSame(t, "cycle: through oneOf", jsuRefusal('{"oneOf":[true,{"$ref":"#"}]}'), `#: ${why}`);
  jsuSame(t, "cycle: through not", jsuRefusal('{"not":{"$ref":"#"}}'), `#: ${why}`);
  jsuSame(t, "cycle: through if", jsuRefusal('{"if":{"$ref":"#"},"then":true}'), `#: ${why}`);
  jsuSame(t, "cycle: through then", jsuRefusal('{"if":true,"then":{"$ref":"#"}}'), `#: ${why}`);
  jsuSame(t, "cycle: through else", jsuRefusal('{"if":true,"else":{"$ref":"#"}}'), `#: ${why}`);
  jsuSame(t, "cycle: through dependentSchemas", jsuRefusal('{"dependentSchemas":{"a":{"$ref":"#"}}}'), `#: ${why}`);
  jsuSame(t, "cycle: a $dynamicRef with no $dynamicAnchor", jsuRefusal('{"$anchor":"a","$dynamicRef":"#a"}'), `#: ${why}`);
  jsuSame(
    t,
    "cycle: two definitions",
    jsuRefusal('{"$defs":{"a":{"$ref":"#/$defs/b"},"b":{"$ref":"#/$defs/a"}}}'),
    `#/$defs/a: ${why}`,
  );
  const list: string = '{"properties":{"next":{"$ref":"#"}},"required":["v"]}';
  const compiler = jsuCompiler();
  jsuSame(t, "cycle: into a member is no cycle", jsuAsk(compiler, list, '{"v":1,"next":{"v":2}}'), "valid");
  jsuSame(
    t,
    "cycle: and it is followed",
    jsuAsk(compiler, list, '{"v":1,"next":{"v":2,"next":{}}}'),
    'required "/next/next" #/required {"missingProperty":"v"}',
  );
  jsuSame(t, "cycle: into an item is no cycle", jsuAsk(compiler, '{"items":{"$ref":"#"},"type":"array"}', "[[],[[]]]"), "valid");
};

/** A schema `n` subschemas deep on one value: `$ref`s between runs of nested `allOf`. */
const jsuDeep = (n: i32): string => {
  const parts: string[] = [];
  let left: i32 = n;
  let at: i32 = 0;
  while (left > 0) {
    // The place itself is one, and each `allOf` in it one more.
    const nested: i32 = left > 20 ? 19 : left - 1;
    left -= nested + 1;
    const end: string = left > 0 ? `{"$ref":"#/$defs/d${at + 1}"}` : "true";
    const inner: string = nested === 0 ? end : `${jsuTimes(nested - 1, '{"allOf":[', "")}{"allOf":[${end}]}${jsuTimes(nested - 1, "]}", "")}`;
    parts.push(`"d${at}":${nested === 0 ? `{"allOf":[${end}]}` : inner}`);
    at += 1;
  }
  return `{"$ref":"#/$defs/d0","$defs":{${parts.join(",")}}}`;
};

/** What stops a validation: the depth of the schema, and the steps. */
const jsuRunCaps = (t: Suite): void => {
  const deeper: string = "unusable: the schema nests deeper than 4096 subschemas on this value";
  const compiler = jsuCompiler();
  jsuSame(t, "depth: a $dynamicRef to itself", jsuAsk(compiler, '{"$dynamicAnchor":"a","$dynamicRef":"#a"}', "1"), deeper);
  jsuSame(t, "depth: well below the cap", jsuAsk(compiler, jsuDeep(3000), "1"), "valid");
  jsuSame(t, "depth: past the cap", jsuAsk(compiler, jsuDeep(5000), "1"), deeper);
  // The value's own depth is stopped where it is parsed, so the schema never follows it down.
  const nested = new JsuText(`${jsuTimes(100000, "[", "")}${jsuTimes(100000, "]", "")}`);
  const followed = jsuCompile(compiler, '{"items":{"$ref":"#"}}');
  jsuSame(
    t,
    "depth: a value nested 100,000 deep",
    `${nested.doc.failed === JSON_TOK_ERR_DEPTH}, ${followed.isErr() ? followed.error : jsuShow(followed.value.validate(nested.doc, nested.root))}`,
    "true, unusable: the handle names no value in this document",
  );
  // Each definition asks the next one twice, so the steps double at each.
  const twice: string[] = ['"d40":true'];
  for (let i: i32 = 0; i < 40; i++) {
    const to: string = `{"$ref":"#/$defs/d${i + 1}"}`;
    twice.push(`"d${i}":{"allOf":[${to},${to}]}`);
  }
  const doubling: string = `{"$ref":"#/$defs/d0","$defs":{${twice.join(",")}}}`;
  jsuSame(t, "work: a schema that doubles", jsuAsk(compiler, doubling, "1"), "unusable: the work passes the limit of 16777216 steps");
  const branching: string = '{"$dynamicAnchor":"a","anyOf":[{"$dynamicRef":"#a"},{"$dynamicRef":"#a"}]}';
  compiler.setMaxWork(1000);
  jsuSame(t, "work: a $dynamicRef to itself, on a smaller budget", jsuAsk(compiler, branching, "1"), "unusable: the work passes the limit of 1000 steps");
  compiler.setMaxWork(-5);
  jsuSame(t, "work: a budget below zero is zero", jsuAsk(compiler, '{"type":"integer"}', "1"), "unusable: the work passes the limit of 0 steps");
  // A class is charged by the ranges it may hold, not by each character of its text.
  const prose: string = '{"items":{"pattern":"^[A-Za-z0-9 _.,;:!?()-]{0,1000}$"}}';
  const lines: string = jsuTimes(40, `"${jsuTimes(200, "a", "")}"`, ",");
  jsuSame(t, "work: 40 strings against a long class", jsuAsk(jsuCompiler(), prose, `[${lines}]`), "valid");
  t.ok("work: the default budget", JSON_SCHEMA_MAX_WORK === 16777216);
};

/** What `schema` answers for an object whose one member has a name of `n` bytes, parsed under limits that let it in. */
const jsuNamed = (schema: string, n: i32): string => {
  const compiled = jsuCompile(jsuCompiler(), schema);
  if (compiled.isErr()) {
    return `refused: ${compiled.error}`;
  }
  const limits = new JsonLimits();
  limits.maxStringBytes = 2000000;
  const doc = new JsonDocument(limits);
  const root: i32 = doc.parseText(`{"${jsuTimes(n, "a", "")}":1}`);
  return jsuShow(compiled.value.validate(doc, root));
};

/** The longest name `propertyNames` checks, and one byte more. */
const jsuNames = (t: Suite): void => {
  const most: i32 = JSON_SCHEMA_MAX_NAME_BYTES;
  t.ok("name: the longest", most === 1048576 && most === new JsonLimits().maxStringBytes);
  jsuSame(t, "name: at the cap", jsuNamed('{"propertyNames":true}', most), "valid");
  jsuSame(t, "name: past the cap", jsuNamed('{"propertyNames":true}', most + 1), "unusable: a member's name is too long to check");
  jsuSame(t, "name: past the cap, with no propertyNames", jsuNamed('{"additionalProperties":true}', most + 1), "valid");
};

/** Under one budget `schema` answers `small` and gives up on `large`, a check of one value. */
const jsuCharged = (t: Suite, name: string, budget: i64, schema: string, small: string, large: string): void => {
  const compiler = jsuCompiler();
  compiler.setAssertFormats(true);
  compiler.setMaxWork(budget);
  const compiled = jsuCompile(compiler, schema);
  if (compiled.isErr()) {
    t.fail(`charge: ${name}`, compiled.error);
    return;
  }
  const first = new JsuText(small);
  const second = new JsuText(large);
  const some = compiled.value.validate(first.doc, first.root);
  const more = compiled.value.validate(second.doc, second.root);
  if (some.state === SCHEMA_VALID && jsuShow(more) === `unusable: the work passes the limit of ${budget} steps`) {
    t.pass(`charge: ${name}`);
  } else {
    t.fail(`charge: ${name}`, `${jsuShow(some)}, ${some.work} steps; then ${jsuShow(more).substring(0, 200)}, ${more.work} steps`);
  }
};

/** The checks whose time grows with the value, each past a budget that a few subschemas never reach. */
const jsuCharges = (t: Suite): void => {
  const long: string = jsuTimes(20000, "a", "");
  const digits: string = jsuTimes(250, "7", "");
  jsuCharged(t, "exclusiveMinimum reads the number", 20, '{"exclusiveMinimum":1}', "7", digits);
  jsuCharged(t, "multipleOf divides", 500, '{"multipleOf":7}', "14", "7e100000");
  jsuCharged(t, "type reads an integer's digits", 20, '{"type":"integer"}', "7", digits);
  jsuCharged(t, "maxLength counts a string", 500, '{"maxLength":100000}', '"a"', `"${long}"`);
  jsuCharged(t, "pattern by the text and the pattern", 5000, '{"pattern":"^(a|b|c|d)*$"}', '"abcd"', `"${jsuTimes(2000, "a", "")}"`);
  jsuCharged(t, "format reads a string", 500, '{"format":"uri-reference"}', '"a"', `"${long}"`);
  jsuCharged(t, "format regex by the pattern it names", 500, '{"format":"regex"}', '"a{2}"', '"a{900}"');
  jsuCharged(t, "format regex by the memory its classes take", 5000, '{"format":"regex"}', '"\\\\S"', `"${jsuTimes(100, "\\\\S", "")}"`);
  jsuCharged(t, "format regex by its property escapes", 20000, '{"format":"regex"}', '"\\\\p{L}"', '"\\\\p{L}\\\\P{L}"');
  jsuCharged(t, "format regex by the property escapes of a class", 20000, '{"format":"regex"}', '"[\\\\p{L}]"', '"[\\\\p{L}\\\\p{N}]"');
  jsuCharged(t, "uniqueItems reads the items", 500, '{"uniqueItems":true}', "[1,2]", `[${jsuEach(1000, "", "")}]`);
  jsuCharged(t, "uniqueItems reads inside the items", 500, '{"uniqueItems":true}', "[[1],[2]]", `[[${jsuEach(1000, "", "")}],1]`);
  jsuCharged(t, "enum reads a string it compares", 500, `{"enum":["a","${long}"]}`, '"a"', `"${long}"`);
  jsuCharged(t, "enum reads a value it compares", 500, `{"enum":[1,[${jsuEach(1000, "", "")}]]}`, "1", `[${jsuEach(1000, "", "")}]`);
  jsuCharged(t, "propertyNames reads the names", 500, '{"propertyNames":true}', '{"a":1}', `{"${long}":1}`);
  jsuCharged(t, "properties looks among the members", 500, '{"properties":{"d1":true}}', '{"d1":1}', `{${jsuEach(5000, '"d', '":1')}}`);
  jsuCharged(t, "required looks among the members", 500, '{"required":["d1"]}', '{"d1":1}', `{${jsuEach(5000, '"d', '":1')}}`);
  const name: string = jsuTimes(1000, "k", "");
  jsuCharged(t, "required compares the names it looks among", 500, `{"required":["${name}0"]}`, `{"${name}0":1}`, `{${jsuEach(100, `"${name}`, '":1')}}`);
  jsuCharged(t, "format regex by its groups", 5000, '{"format":"regex"}', '"()()"', `"${jsuTimes(300, "()", "")}"`);
  jsuCharged(t, "additionalProperties reads each member", 500, '{"additionalProperties":true}', '{"d1":1}', `{${jsuEach(5000, '"d', '":1')}}`);
  jsuCharged(t, "unevaluatedProperties reads each member", 500, '{"properties":{"x":true},"unevaluatedProperties":true}', '{"d1":1}', `{${jsuEach(5000, '"d', '":1')}}`);
  jsuCharged(t, "items goes to each item", 500, '{"items":true}', "[1]", `[${jsuEach(1000, "", "")}]`);
  jsuCharged(t, "unevaluatedItems goes to each item", 500, '{"unevaluatedItems":true}', "[1]", `[${jsuEach(1000, "", "")}]`);
  // An error is charged for the text it holds, or a deep value would write its path once for each error.
  const compiler = jsuCompiler();
  compiler.setAllErrors(true);
  compiler.setMaxWork(2000);
  const small: string = jsuAsk(compiler, '{"items":{"items":false}}', "[[1]]");
  jsuSame(t, "charge: one error is within the budget", small, 'false schema "/0/0" #/items/items/false schema {}');
  jsuSame(
    t,
    "charge: an error by the text it holds",
    jsuAsk(compiler, '{"patternProperties":{"^a":false}}', `{"${long}":1}`),
    "unusable: the work passes the limit of 2000 steps",
  );
};

/**
 * The memory one validation of `item` against `schema` takes. `Arena.used()`
 * counts the current chunk alone, so a round that starts a new chunk reads
 * low: the most of four rounds is one that did not, for a value whose error is
 * far smaller than a chunk.
 */
const jsuTaken = (schema: string, item: string): i64 => {
  const compiler = jsuCompiler();
  compiler.setAssertFormats(true);
  const compiled = jsuCompile(compiler, schema);
  if (compiled.isErr()) {
    return -1;
  }
  const text = new JsuText(`[${item}]`);
  // The first run grows the arrays the schema keeps for the next.
  compiled.value.validate(text.doc, text.root);
  let most: i64 = -2;
  for (let i: i32 = 0; i < 4; i++) {
    const before = Arena.used();
    const state: i32 = compiled.value.validate(text.doc, text.root).state;
    const taken: i64 = Arena.used() - before;
    most = state === SCHEMA_VALID && taken > most ? taken : most;
  }
  return most;
};

/** The memory a schema of `text` takes against `item` is what a schema of `long` takes, which only the error tells apart. */
const jsuBlind = (t: Suite, name: string, text: string, long: string, item: string): void => {
  const taken: i64 = jsuTaken(`{"items":{"not":${text}}}`, item);
  t.ok(`unseen: ${name}, under not`, taken >= 0 && jsuTaken(`{"items":{"not":${long}}}`, item) === taken);
};

/** Of a name in the value, only the `copies` that reading it takes are made, and none for the error. */
const jsuCopies = (t: Suite, keyword: string, text: string, copies: i64): void => {
  const schema: string = `{"items":{"not":${text}}}`;
  const taken: i64 = jsuTaken(schema, '{"a":1}');
  const long: i64 = jsuTaken(schema, `{"${jsuTimes(4000, "a", "")}":1}`);
  t.ok(`unseen: a long name in ${keyword}, under not`, taken >= 0 && long >= taken && long - taken < copies * 4000 + 100);
};

/** An error nobody will see builds no text: a long value in it takes the memory a short one does. */
const jsuUnseen = (t: Suite): void => {
  const names: string = jsuTimes(1000, '"string"', ",");
  const digits: string = jsuTimes(250, "7", "");
  const long: string = jsuTimes(4000, "a", "");
  jsuBlind(t, "a type of a thousand names", '{"type":["string"]}', `{"type":[${names}]}`, "1");
  jsuBlind(t, "a divisor of 250 digits", '{"multipleOf":7}', `{"multipleOf":${digits}}`, "1");
  jsuBlind(t, "a limit of 250 digits", '{"minimum":7}', `{"minimum":${digits}}`, "1");
  jsuBlind(t, "a long name in required", '{"required":["a"]}', `{"required":["${long}"]}`, "{}");
  jsuBlind(t, "a long name in dependentRequired", '{"dependentRequired":{"b":["a"]}}', `{"dependentRequired":{"b":["${long}"]}}`, '{"b":1}');
  jsuBlind(t, "a long const", '{"const":"a"}', `{"const":"${long}"}`, "1");
  jsuBlind(t, "a long value in enum", '{"enum":["a"]}', `{"enum":["${long}"]}`, "1");
  jsuBlind(t, "a long pattern", '{"pattern":"^a"}', `{"pattern":"^a|${jsuTimes(100, "[a]", "")}"}`, '"b"');
  jsuBlind(t, "a long format name", '{"format":"date"}', '{"format":"date-time"}', '"b"');
  jsuCopies(t, "propertyNames", '{"propertyNames":{"type":"null"}}', 2);
  jsuCopies(t, "additionalProperties", '{"additionalProperties":false}', 1);
  jsuCopies(t, "unevaluatedProperties", '{"unevaluatedProperties":false}', 1);
};

/** The memory `validate` takes on `value` when a budget of `budget` steps stops it, or a negative number if nothing stops it. */
const jsuStoppedIn = (budget: i64, schema: string, value: string): i64 => {
  const compiler = jsuCompiler();
  compiler.setAssertFormats(true);
  compiler.setMaxWork(budget);
  const compiled = jsuCompile(compiler, schema);
  if (compiled.isErr()) {
    return -1;
  }
  const text = new JsuText(value);
  let most: i64 = -2;
  for (let i: i32 = 0; i < 4; i++) {
    const before = Arena.used();
    const state: i32 = compiled.value.validate(text.doc, text.root).state;
    const taken: i64 = Arena.used() - before;
    most = state === SCHEMA_UNUSABLE && taken > most ? taken : most;
  }
  return most;
};

/**
 * A check whose charge passes the budget is not made: its memory is what the
 * string it reads and the reason take. The regex is one `nish/regex` refuses, so
 * compiling it would also build an error.
 */
const jsuStopped = (t: Suite): void => {
  const match: i64 = jsuStoppedIn(100, '{"pattern":"^a{900}b"}', `"${jsuTimes(1000, "a", "")}"`);
  t.ok("stopped: a pattern the budget does not cover is not run", match >= 0 && match < 2800);
  const build: i64 = jsuStoppedIn(100, '{"format":"regex"}', '"(a{1000}){1000}"');
  t.ok("stopped: a regex the budget does not cover is not compiled", build >= 0 && build < 500);
};

/** An error's text is built in a buffer of its own size: what else the schema holds costs it nothing. */
const jsuPadded = (t: Suite, name: string, keyword: string): void => {
  const open: string = `{"items":{"anyOf":[{${keyword}},true]}`;
  const taken: i64 = jsuTaken(`${open}}`, "1");
  t.ok(`text: ${name}, beside a long unused member`, taken >= 0 && jsuTaken(`${open},"x-pad":"${jsuTimes(4000, "a", "")}"}`, "1") === taken);
};

/** `value` against `schema` takes exactly `want` steps, all errors kept. */
const jsuSteps = (t: Suite, name: string, schema: string, value: string, want: i64): void => {
  const compiler = jsuCompiler();
  compiler.setAllErrors(true);
  const compiled = jsuCompile(compiler, schema);
  if (compiled.isErr()) {
    t.fail(`steps: ${name}`, compiled.error);
    return;
  }
  const text = new JsuText(value);
  const got: i64 = compiled.value.validate(text.doc, text.root).work;
  t.eqI64(`steps: ${name}`, got, want);
};

/** The charges too small for a budget to show one at a time: the exact count of a few short validations. */
const jsuCounts = (t: Suite): void => {
  jsuSteps(t, "true", "true", "1", 0);
  jsuSteps(t, "one subschema of allOf", '{"allOf":[true]}', "1", 3);
  jsuSteps(t, "two subschemas of allOf", '{"allOf":[true,true]}', "1", 5);
  jsuSteps(t, "an error", '{"type":"string"}', "1", 47);
  jsuSteps(t, "an error one level down", '{"items":{"type":"string"}}', "[1]", 59);
  jsuSteps(t, "an error of longer params", '{"type":["string","null"]}', "1", 64);
  jsuSteps(t, "multipleOf", '{"multipleOf":2}', "4", 3);
  jsuSteps(t, "multipleOf of a longer number", '{"multipleOf":2}', "4.0000000000000", 4);
  jsuSteps(t, "const that fails", '{"const":1}', "2", 49);
  jsuSteps(t, "const that fails, of a longer value", '{"const":[1,2,3,4]}', "2", 64);
  jsuSteps(t, "uniqueItems", '{"uniqueItems":true}', "[1,2]", 15);
  jsuSteps(t, "uniqueItems that fails", '{"uniqueItems":true}', "[1,1]", 64);
  jsuSteps(t, "$dynamicRef", '{"$dynamicAnchor":"a","properties":{"a":{"$dynamicRef":"#a"}}}', '{"a":1}', 9);
  jsuSteps(t, "$dynamicRef under more schemas", '{"$defs":{"b":{"$id":"b","$dynamicAnchor":"a","properties":{"a":{"$dynamicRef":"#a"}}}},"allOf":[{"$ref":"b"}]}', '{"a":1}', 17);
  jsuSteps(t, "unevaluatedItems of two items", '{"unevaluatedItems":true}', "[1,2]", 7);
  jsuSteps(t, "unevaluatedItems after two marks", '{"prefixItems":[true,true],"unevaluatedItems":true}', "[1,2]", 10);
};

/** Every check of this file. */
export const jsuLimits = (t: Suite): void => {
  jsuCompileCaps(t);
  jsuCompileWork(t);
  jsuCycles(t);
  jsuRunCaps(t);
  jsuNames(t);
  jsuCharges(t);
  jsuUnseen(t);
  jsuStopped(t);
  jsuPadded(t, "type", '"type":"string"');
  jsuPadded(t, "const", '"const":2');
  jsuPadded(t, "enum", '"enum":[2,3]');
  jsuCounts(t);
};
