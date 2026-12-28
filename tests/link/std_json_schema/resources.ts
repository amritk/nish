// The loop that loads what a schema refers to: what `missing()` lists, what
// `addResource()` and `setBaseUri()` take, and how a schema of several
// documents is read, validated and explained. A schema without a `$schema` is
// draft-07 here, where a `$ref` hides the keywords beside it: hence the `allOf`s.
import { SCHEMA_DRAFT_04, SCHEMA_DRAFT_2020_12, SchemaCompiler } from "nish/json-schema";
import { Suite } from "nish/testing";
import { JsuText, jsuAnswer, jsuShow, jsuTimes } from "./ask";

/** Compile `schema`, and write what is missing, or that it compiles, or why it does not. */
const loads = (compiler: SchemaCompiler, schema: string): string => {
  const text = new JsuText(schema);
  const compiled = compiler.compile(text.doc, text.root);
  const missing: string[] = compiler.missing();
  if (missing.length > 0) {
    return `missing ${missing.join(" ")}`;
  }
  return compiled.isErr() ? compiled.error : "compiles";
};

/** `value` validated against `schema` by `compiler`, on one line. */
const says = (compiler: SchemaCompiler, schema: string, value: string): string => {
  const text = new JsuText(schema);
  return jsuAnswer(compiler.compile(text.doc, text.root), value);
};

/** Give `compiler` the document `text` as `uri`. */
const gives = (compiler: SchemaCompiler, uri: string, text: string): boolean => {
  const held = new JsuText(text);
  return compiler.addResource(uri, held.doc, held.root);
};

/** A compiler that holds `text` as `uri`, and on which nothing else was set. */
const holding = (uri: string, text: string): SchemaCompiler => {
  const compiler = new SchemaCompiler();
  gives(compiler, uri, text);
  return compiler;
};

/** What `missing()` lists after each compile. */
const asks = (t: Suite): void => {
  const compiler = new SchemaCompiler();
  t.eqI32("nothing is missing before a compile", toI32(compiler.missing().length), toI32(0));
  t.eqStr("each missing resource once, in the schema's order, without a fragment", loads(compiler, '{"$id":"http://a/s","allOf":[{"$ref":"y"},{"$ref":"x#/k"},{"$ref":"y#a"},{"$ref":"#/allOf/0"}]}'), "missing http://a/y http://a/x");
  t.eqStr("a compile that needs nothing empties the list", loads(compiler, "{}"), "compiles");
  loads(compiler, '{"$ref":"http://a/x"}');
  t.eqStr("and so does one that fails otherwise", loads(compiler, '{"$ref":"#/a"}'), '#/$ref: "#/a" leads nowhere in this document');
  loads(compiler, '{"$ref":"http://a/x"}');
  const text = new JsuText("{}");
  t.ok("a handle of no value does not compile", compiler.compile(text.doc, toI32(-1)).isErr());
  t.eqI32("and leaves nothing missing", toI32(compiler.missing().length), toI32(0));
  t.eqStr("what is missing is asked for before a reference that leads nowhere is reported", loads(compiler, '{"allOf":[{"$ref":"#/a"},{"$ref":"http://a/x"}]}'), "missing http://a/x");
};

/** Documents added one after another, and the compiler used again. */
const takes = (t: Suite): void => {
  const compiler = new SchemaCompiler();
  const schema = '{"$ref":"http://a/one"}';
  t.eqStr("the first of a chain", loads(compiler, schema), "missing http://a/one");
  t.ok("is added", gives(compiler, "http://a/one", '{"properties":{"k":{"$ref":"two#/$defs/n"}}}'));
  t.eqStr("it names the second, by its own base", loads(compiler, schema), "missing http://a/two");
  t.ok("an empty fragment is dropped", gives(compiler, "http://a/two#", '{"$defs":{"n":{"type":"integer"}}}'));
  t.eqStr("the chain compiles", says(compiler, schema, '{"k":1}'), "valid");
  t.eqStr("an error's schema path starts with its document", says(compiler, schema, '{"k":"s"}'), 'type "/k" http://a/two#/$defs/n/type {"type":"integer"}');
  t.eqStr("what was added stays for the next schema", says(compiler, '{"$ref":"http://a/two#/$defs/n"}', "1"), "valid");
  gives(compiler, "http://a/two", '{"$defs":{"n":{"type":"string"}}}');
  t.eqStr("the same URI again replaces the document", says(compiler, schema, '{"k":"s"}'), "valid");
  const inner = new JsuText('[{},{"$defs":{"n":{"const":2}}}]');
  compiler.addResource("http://a/two", inner.doc, inner.doc.at(inner.root, 1));
  t.eqStr("and the value in it that is the schema", says(compiler, schema, '{"k":2}'), "valid");
  const moves = new SchemaCompiler();
  gives(moves, "http://a/one", '{"$id":"http://b/moved","type":"integer"}');
  t.eqStr("a name known by a fragment alone goes to the document whose $id it is", says(moves, '{"definitions":{"a":{"$id":"http://b/moved#f"}},"allOf":[{"$ref":"http://a/one"},{"$ref":"http://b/moved"}]}', '"s"'), 'type "" http://a/one#/type {"type":"integer"}');
  t.ok("a document that is no schema is taken", gives(compiler, "http://a/bad", '{"type":3}'));
  t.eqStr("what a schema does not reach is not read", says(compiler, "{}", "1"), "valid");

  const text = new JsuText("{}");
  t.eqBool("a URI with a fragment is not taken", compiler.addResource("http://a/x#b", text.doc, text.root), false);
  t.eqBool("nor what is no URI", compiler.addResource("http://[a", text.doc, text.root), false);
  t.eqBool("nor a handle of no value", compiler.addResource("http://a/x", text.doc, toI32(-1)), false);
  t.eqStr("and nothing was added", loads(compiler, '{"$ref":"http://a/x"}'), "missing http://a/x");
};

/** Bases: the compiler's, and what an `$id` makes of it. */
const bases = (t: Suite): void => {
  const compiler = new SchemaCompiler();
  t.eqStr("the base of a compiler nothing was set on", loads(compiler, '{"$ref":"x"}'), "missing json-schema:///x");
  t.ok("a base with an empty fragment", compiler.setBaseUri("http://a/b/c#"));
  t.eqStr("a reference resolves against the base", loads(compiler, '{"$ref":"x"}'), "missing http://a/b/x");
  t.eqStr("and so does the $id at the root", loads(compiler, '{"$id":"/d/","not":{"$ref":"x"}}'), "missing http://a/d/x");
  t.eqBool("a base with a fragment is not taken", compiler.setBaseUri("http://a/z#f"), false);
  t.eqBool("nor what is no URI", compiler.setBaseUri("http://[a"), false);
  t.eqStr("and the base stays", loads(compiler, '{"$ref":"x"}'), "missing http://a/b/x");
  t.eqStr("the base names the schema itself", says(compiler, '{"properties":{"k":{"$ref":"c"}},"type":"object"}', '{"k":1}'), 'type "/k" #/type {"type":"object"}');
  t.eqStr("and still does when the schema has an $id", says(compiler, '{"$id":"/e","properties":{"k":{"$ref":"/b/c"}},"type":"object"}', '{"k":1}'), 'type "/k" #/type {"type":"object"}');
  const moved = holding("http://a/file", '{"$id":"http://b/named","definitions":{"n":{"$ref":"near"}},"allOf":[{"$ref":"#/definitions/n"}]}');
  t.eqStr("an added document's references resolve against its $id", loads(moved, '{"$ref":"http://a/file"}'), "missing http://b/near");
  gives(moved, "http://b/near", '{"type":"null"}');
  t.eqStr("and it is known by both names", says(moved, '{"allOf":[{"$ref":"http://a/file"},{"$ref":"http://b/named"}]}', "null"), "valid");
  const back = holding("http://a/two", '{"properties":{"up":{"$ref":"one"}}}');
  back.setBaseUri("http://a/one");
  t.eqStr("a circle of documents", says(back, '{"type":"object","allOf":[{"$ref":"two"}]}', '{"up":{"up":1}}'), 'type "/up/up" #/type {"type":"object"}');
};

/** Which dialect each document is read in. */
const mixes = (t: Suite): void => {
  const four = '{"$schema":"http://json-schema.org/draft-04/schema#","maximum":5,"exclusiveMaximum":true}';
  const ref = '{"$ref":"http://a/x"}';
  const mixed = holding("http://a/x", four);
  t.eqStr("an added document's own $schema", says(mixed, ref, "5"), 'maximum "" http://a/x#/maximum {"comparison":"<","limit":5}');
  mixed.setDialect(SCHEMA_DRAFT_2020_12);
  t.eqStr("holds after setDialect", says(mixed, ref, "5"), 'maximum "" http://a/x#/maximum {"comparison":"<","limit":5}');
  const bare = holding("http://a/x", '{"maximum":5,"exclusiveMaximum":true}');
  bare.setDialect(SCHEMA_DRAFT_04);
  t.eqStr("without one it is read as the schema is", says(bare, ref, "5"), 'maximum "" http://a/x#/maximum {"comparison":"<","limit":5}');
  const whole = holding("http://a/x", '{"$schema":"http://json-schema.org/draft-04/schema#","type":"integer"}');
  t.eqStr("draft-04's integer in an added document", says(whole, ref, "1.0"), 'type "" http://a/x#/type {"type":"integer"}');
  t.eqStr("and not in the schema", says(whole, '{"type":"integer"}', "1.0"), "valid");
  const counted = holding(
    "http://a/x",
    '{"$schema":"https://json-schema.org/draft/2020-12/schema","contains":{"const":1},"unevaluatedItems":false}'
  );
  t.eqStr("2020-12's contains in an added document marks its items", says(counted, ref, "[1]"), "valid");
  const odd = holding("http://a/x", '{"$schema":"http://a/meta","type":"null"}');
  t.eqStr("a $schema that is not known", says(odd, ref, "1"), 'refused: http://a/x#/$schema: "http://a/meta" is not a dialect this module knows');
  odd.setDialect(SCHEMA_DRAFT_2020_12);
  t.eqStr("is passed over after setDialect", says(odd, ref, "1"), 'type "" http://a/x#/type {"type":"null"}');
  t.eqStr("a $schema that is no string", says(holding("http://a/x", '{"$schema":1}'), ref, "1"), "refused: http://a/x#/$schema: must be a string");
  // Each keyword read by a dialect, in a document whose dialect is not the compiler's.
  t.eqStr("2020-12's $anchor in an added document has no colon", loads(holding("http://a/x", '{"$schema":"https://json-schema.org/draft/2020-12/schema","$anchor":"a:b"}'), ref), "http://a/x#/$anchor: must be a letter or _, then letters, digits, -, _ and .");
  const plain = holding("http://a/x", '{"$schema":"http://json-schema.org/draft-07/schema#","definitions":{"a":{"$id":"#foo"}}}');
  plain.setDialect(SCHEMA_DRAFT_2020_12);
  t.eqStr("draft-07's $id of a fragment in one", says(plain, ref, "1"), "valid");
  const tuple = holding("http://a/x", '{"$schema":"http://json-schema.org/draft-07/schema#","items":[{"type":"string"}]}');
  tuple.setDialect(SCHEMA_DRAFT_2020_12);
  t.eqStr("draft-07's items of an array in one", says(tuple, ref, "[1]"), 'type "/0" http://a/x#/items/0/type {"type":"string"}');
  const beside = holding("http://a/x", '{"$schema":"http://json-schema.org/draft-07/schema#","$ref":"#/definitions/a","definitions":{"a":{}},"type":"string"}');
  beside.setDialect(SCHEMA_DRAFT_2020_12);
  t.eqStr("draft-07's $ref in one hides what is beside it", says(beside, ref, "1"), "valid");
  // Each keyword a later dialect dropped, both ways round.
  const older = holding("http://a/x", '{"$schema":"http://json-schema.org/draft-07/schema#","items":[{}],"additionalItems":false}');
  older.setDialect(SCHEMA_DRAFT_2020_12);
  t.eqStr("draft-07's additionalItems in an added document", says(older, ref, "[1,2]"), 'additionalItems "" http://a/x#/additionalItems {"limit":1}');
  const newer = holding("http://a/x", '{"$schema":"https://json-schema.org/draft/2020-12/schema","additionalItems":1}');
  t.eqStr("which 2020-12 does not have", says(newer, ref, "[1,2]"), "valid");
  const id = holding("http://a/x", '{"$schema":"http://json-schema.org/draft-04/schema#","id":"http://b/","allOf":[{"$ref":"y"}]}');
  t.eqStr("draft-04's id in one is its base", loads(id, ref), "missing http://b/y");
  const recursive = holding("http://a/x", '{"$schema":"https://json-schema.org/draft/2019-09/schema","type":"array","items":{"$recursiveRef":"#"}}');
  recursive.setDialect(SCHEMA_DRAFT_2020_12);
  t.eqStr("2019-09's $recursiveRef in one", says(recursive, ref, "[1]"), 'type "/0" http://a/x#/type {"type":"array"}');
};

/** `http://a/i` with a `g` that has `id`, reached by the reference `by`. */
const named = (id: string, type: string, by: string): string => `{"$id":"http://a/i","definitions":{"g":{${id}"type":"${type}"}},"allOf":[{"$ref":"${by}"}]}`;

/** A schema with one of those, and a document that is another, where only the document is used. */
const copied = (id: string, by: string): string => says(holding("http://a/x", named(id, "string", by)), `{"definitions":{"i":${named(id, "integer", by)}},"allOf":[{"$ref":"http://a/x"}]}`, "1");

/** A schema with a part of `http://a/i`, `more` beside it, and a reference to the part. */
const part = (type: string, more: string): string => `{"definitions":{"g":{"$id":"http://a/i#g","type":"${type}"}${more}},"allOf":[{"$ref":"http://a/i#g"}]}`;

/** A schema with one of those, and a document that is another, where only the document is used. */
const parted = (more: string): string => says(holding("http://a/x", part("string", more)), `{"definitions":{"i":${part("integer", more)}},"allOf":[{"$ref":"http://a/x"}]}`, "1");

/** What a document may hold and what may happen to it. */
const reads = (t: Suite): void => {
  const ref = '{"$ref":"http://a/x"}';
  const fixed = holding("http://a/x", '{"properties":{"c":{"const":{"p":[1]}},"e":{"enum":["one",[2]]}}}');
  t.eqStr("const and enum compare with the added document", says(fixed, ref, '{"c":{"p":[1]},"e":[2]}'), "valid");
  t.eqStr("and quote it", says(fixed, ref, '{"c":{"p":[2]}}'), 'const "/c" http://a/x#/properties/c/const {"allowedValue":{"p":[1]}}');
  t.eqStr("a document that is a boolean", says(holding("http://a/x", "false"), ref, "1"), 'false schema "" http://a/x#/false schema {}');
  t.eqStr("a document that is no schema", loads(holding("http://a/x", "3"), ref), "http://a/x#: a schema must be an object, true or false");
  t.eqStr("an error in an added document names it", loads(holding("http://a/x", '{"type":3}'), ref), "http://a/x#/type: must be the name of a type, or an array of them");
  t.eqStr("a reference to a place an added document does not have", loads(holding("http://a/x", "{}"), '{"$ref":"http://a/x#/k"}'), '#/$ref: "http://a/x#/k" leads nowhere in http://a/x');
  t.eqStr("and one inside it", loads(holding("http://a/x", '{"$ref":"#/k"}'), ref), 'http://a/x#/$ref: "#/k" leads nowhere in this document');

  const copies = holding("http://a/x", '{"definitions":{"i":{"$id":"http://a/i","type":"string"}},"allOf":[{"$ref":"#/definitions/i"}]}');
  t.eqStr("two documents that hold one $id: the first met has the name", says(copies, '{"definitions":{"i":{"$id":"http://a/i","type":["string","null"]}},"anyOf":[{"$ref":"http://a/x"},{"$ref":"http://a/i"}]}', "null"), "valid");
  t.eqStr("and each document keeps its own copy for its own pointers", says(copies, '{"definitions":{"n":{"$id":"http://a/i"}},"allOf":[{"$ref":"http://a/x"}]}', "1"), 'type "" http://a/x#/definitions/i/type {"type":"string"}');

  const bundle = (type: string): string => `{"$id":"http://a/i","definitions":{"g":{"$id":"#g","type":"${type}"}},"allOf":[{"$ref":"#g"}]}`;
  const bundled = holding("http://a/x", `{"definitions":{"i":${bundle("string")}},"allOf":[{"$ref":"#/definitions/i"}]}`);
  t.eqStr("an anchor in each copy is its own copy's", says(bundled, `{"definitions":{"i":${bundle("integer")}},"allOf":[{"$ref":"http://a/x"}]}`, "1"), 'type "" http://a/x#/definitions/i/definitions/g/type {"type":"string"}');
  const rooted = holding("http://a/x", bundle("string"));
  t.eqStr("and so is one in a document that is a copy", says(rooted, `{"definitions":{"i":${bundle("integer")}},"allOf":[{"$ref":"http://a/x"}]}`, "1"), 'type "" http://a/x#/definitions/g/type {"type":"string"}');
  const own = 'type "" http://a/x#/definitions/g/type {"type":"string"}';
  t.eqStr("a pointer after a copy's whole URI is the copy's own", copied("", "http://a/i#/definitions/g"), own);
  t.eqStr("and so is an anchor after it", copied('"$id":"#g",', "http://a/i#g"), own);
  t.eqStr("and one after a relative reference", copied('"$id":"#g",', "i#g"), own);
  t.eqStr("a part of a resource in two documents is each one's own", parted(""), own);
  t.eqStr("and so it is with the resource beside it", parted(',"h":{"$id":"http://a/i"}'), own);
  const split = holding("http://a/x", '{"definitions":{"i":{"$id":"http://a/i","type":"string"}}}');
  const piece = (of: string): string => `{"definitions":{"g":{"$id":"http://a/i#g","type":"integer"}},"anyOf":[{"$ref":"${of}"}],"allOf":[{"$ref":"http://a/i#g"},{"$ref":"http://a/i"}]}`;
  t.eqStr("a document with a part of a resource takes the rest from the one that has it", says(split, piece("http://a/x"), "1"), 'type "" http://a/x#/definitions/i/type {"type":"string"}');
  const later = holding("http://a/i", '{"type":"string"}');
  t.eqStr("and from the document of that URI", says(later, piece("#/definitions/g"), "1"), 'type "" http://a/i#/type {"type":"string"}');
  const both = (x: string, y: string): SchemaCompiler => {
    const compiler = holding("http://a/x", x);
    gives(compiler, "http://a/y", y);
    return compiler;
  };
  const three = (then: string): string => `{"allOf":[{"$ref":"http://a/x"},{"$ref":"http://a/y"}${then}]}`;
  const whole = '{"definitions":{"i":{"$id":"http://a/i","definitions":{"g":{"type":"integer"}}}}}';
  t.eqStr("a copy without a place does not get another copy's", loads(both(whole, '{"definitions":{"i":{"$id":"http://a/i"}},"allOf":[{"$ref":"http://a/i#/definitions/g"}]}'), three("")), 'http://a/y#/allOf/0/$ref: "http://a/i#/definitions/g" leads nowhere in http://a/i');
  const holds = (type: string): string => `{"definitions":{"i":{"$id":"http://a/i","type":"${type}"}}}`;
  t.eqStr("a reference from a document with no copy goes to the first met", says(both(holds("string"), holds("integer")), three(',{"$ref":"http://a/i"}'), "1"), 'type "" http://a/x#/definitions/i/type {"type":"string"}');
  const has = (type: string, more: string): string => `{"definitions":{"g":{"$id":"http://a/i#g","type":"${type}"}${more}}}`;
  t.eqStr("and so with parts", says(both(has("string", ""), has("integer", "")), three(',{"$ref":"http://a/i#g"}'), "1"), 'type "" http://a/x#/definitions/g/type {"type":"string"}');
  t.eqStr("but the one with the resource has the name before one with a part", says(both(has("string", ""), has("integer", ',"h":{"$id":"http://a/i","type":"null"}')), three(',{"$ref":"http://a/i"}'), "1"), 'type "" http://a/y#/definitions/h/type {"type":"null"}');
  t.eqStr("and the part stays its own document's", says(both(part("string", ""), whole), three(""), "1"), own);
  const twice = holding("http://a/x", '{"definitions":{"p":{"$id":"http://a/i"},"q":{"$id":"http://a/i"}}}');
  t.eqStr("one $id twice in an added document", loads(twice, ref), 'http://a/x#/definitions/q/$id: "http://a/i" is already the $id of http://a/x#/definitions/p');
  t.eqStr("is an error when the schema has it too", loads(twice, '{"definitions":{"i":{"$id":"http://a/i"}},"allOf":[{"$ref":"http://a/x"}]}'), 'http://a/x#/definitions/q/$id: "http://a/i" is already the $id of http://a/x#/definitions/p');

  const text = new JsuText('{"type":"null"}');
  const stale = new SchemaCompiler();
  stale.addResource("http://a/x", text.doc, text.root);
  const main = new JsuText(ref);
  const compiled = stale.compile(main.doc, main.root);
  t.ok("a schema of two documents", compiled.isOk());
  text.doc.clear();
  if (compiled.isOk()) {
    const value = new JsuText("null");
    t.eqStr("is unusable once one is cleared", jsuShow(compiled.value.validate(value.doc, value.root)).slice(0, 9), "unusable:");
  }
  t.eqStr("and does not compile again", loads(stale, ref), "http://a/x#: the resource's document has changed since it was added");

  const wide = holding("http://a/x", "{}");
  const parts: string[] = [];
  for (let i: i32 = 0; i < 4095; i++) {
    parts.push(`{"$id":"http://a/r${i}"}`);
  }
  t.eqStr("4,096 resources in one document", loads(wide, `{"allOf":[${parts.join(",")}]}`), "compiles");
  t.eqStr("and one more in another", loads(wide, `{"allOf":[${parts.join(",")},{"$ref":"http://a/x"}]}`), "#: more than 4096 schema resources");
  t.eqStr("one resource however often it is named", loads(wide, `{"allOf":[${jsuTimes(40, ref, ",")}]}`), "compiles");
};

export const jsuResources = (t: Suite): void => {
  asks(t);
  takes(t);
  bases(t);
  mixes(t);
  reads(t);
};
