# Validating with a JSON Schema

`nish/json-schema` checks JSON against a JSON Schema that is only known when
the program runs: one read from a file, sent by a client or stored beside the
data. It compiles a schema held in a `JsonDocument`, and then checks any value
of any `JsonDocument` against it. It reads draft-04, draft-06, draft-07, 2019-09
and 2020-12: see [Choosing the draft](#choosing-the-draft).

If you know the shape when you write the program, you do not need it. A class
and [typed JSON](typed-json.md) read and check the same text in one pass, and
`nish schema` writes the class [from a schema](schema-classes.md).

<!-- nish:ok -->
```ts
import { SCHEMA_VALID, SchemaCompiler } from "nish/json-schema";
import { JsonLimits } from "nish/json-tokenizer";
import { JsonDocument } from "nish/json-value";

const SCHEMA: string = `{
  "type": "object",
  "properties": {"port": {"type": "integer", "maximum": 65535}},
  "required": ["port"]
}`;

export const main = (): i32 => {
  const schemaDoc = new JsonDocument(new JsonLimits());
  const compiled = new SchemaCompiler().compile(schemaDoc, schemaDoc.parseText(SCHEMA));
  if (compiled.isErr()) {
    console.log(compiled.error); // the schema itself is wrong, and this says where
    return 1;
  }
  const schema = compiled.value;

  const doc = new JsonDocument(new JsonLimits());
  const good = schema.validate(doc, doc.parseText('{"port": 8080}'));
  console.log(`${good.state === SCHEMA_VALID}`); // true

  const bad = schema.validate(doc, doc.parseText('{"port": 70000}'));
  for (const error of bad.errors) {
    console.log(error.describe());
    // /port fails maximum {"comparison":"<=","limit":65535} (#/properties/port/maximum)
  }
  return 0;
};
```

Compile a schema once and validate as many values as you like with it. The
schema reads its document each time it validates, so keep that document as it
is: parse the values into another one, as above. Do not clear it, parse into it
again or change a member of it. `validate` does not always notice, and then its
answers are wrong. The same goes for each document you add with
[`addResource`](#schemas-in-several-files).

## The three answers

`validate` returns a `SchemaResult`, whose `state` is one of three:

| `state` | Meaning | Also set |
| --- | --- | --- |
| `SCHEMA_VALID` (1) | The value satisfies the schema. | |
| `SCHEMA_INVALID` (0) | It does not. | `errors`, at least one |
| `SCHEMA_UNUSABLE` (-1) | The question was not answered. | `reason`, a sentence |

The third is neither a pass nor a fail. It means that a
[limit](#limits) was reached, that a number has an exponent too large to
compare exactly, or that a handle or the schema's document is no longer good.
So let a value through only when `state` is `SCHEMA_VALID`. A test for
`SCHEMA_INVALID` alone would accept what was never checked.

These are the reasons:

| `reason` | What to do |
| --- | --- |
| `the work passes the limit of <n> steps` | Check a smaller value, or raise the limit with `setMaxWork` |
| `the schema nests deeper than 4096 subschemas on this value` | Check a value that is less deep, or change the schema |
| `a number is too large to compare with <limit>` | Refuse the value: a number in it has an exponent past 1,000,000,000,000,000 |
| `a number is too large to compare` | The same, met by `const`, `enum` or `uniqueItems` |
| `a number is too large to divide by <divisor>` | Refuse the value: `multipleOf` would take too many steps |
| `a member's name is too long to check` | Refuse the value: see [Limits](#limits) |
| `the handle names no value in this document` | Correct the program: this document does not hold the handle, such as one kept across a `parse` or a `clear` |
| `the schema's document has changed since it was compiled` | Correct the program: compile the schema again, or keep its document as it was |

## The options

A new `SchemaCompiler` reads each schema under the draft its `$schema` names,
stops at the first error and does not check `format`. Each of these changes the
schemas you compile after the call:

| Method | What it changes | Without it |
| --- | --- | --- |
| `setAllErrors(true)` | `validate` gives [every error](#reading-the-errors), not only the first | The first one |
| `setAssertFormats(true)` | `format` [is checked](#what-a-schema-may-use) | It fails nothing |
| `setDialect(draft)` | The [draft](#choosing-the-draft) of the schema you compile, whatever its `$schema` says | `$schema`, or draft-07 when there is none |
| `setPatternSource(f)` | [Each pattern](#rewriting-the-patterns) is compiled as `f(pattern)` | As it is written |
| `setMaxWork(steps)` | The most [steps](#limits) one `validate` takes | 16,777,216 |
| `setBaseUri(uri)` | Where a schema's [relative references](#from-anywhere-else) start | `json-schema:///` |
| `addResource(uri, doc, handle)` | Holds a document for [references](#from-anywhere-else) to lead to | Only the schema itself |

## Reading the errors

Each `SchemaError` has the fields that [ajv](https://ajv.js.org/) gives its
errors:

| Field | What it holds | Example |
| --- | --- | --- |
| `keyword` | the keyword that failed | `required` |
| `instancePath` | the JSON Pointer of the value, `""` for the value you passed | `/items/0` |
| `schemaPath` | `#` and the JSON Pointer of the keyword in the schema, after the document's URI when it is an [added one](#schemas-in-several-files) | `#/$defs/item/required` |
| `params` | the keyword's details, as a JSON object's text | `{"missingProperty":"id"}` |
| `value` | the handle of the value that failed, in its document | |

There is no message. `describe()` writes one line from the fields, which does
for a log; for a text a person reads, switch on `keyword` and write your own.

Where a subschema is `false`, the keyword reported depends on its place, as it
does in ajv. `"additionalProperties": false`, `"unevaluatedProperties": false`,
`"unevaluatedItems": false`, an `"items": false` that stands beside
`prefixItems` and an `"additionalItems": false` behind an array `items` report
their own keyword. Anywhere else, such as
`"properties": {"a": false}`, the keyword is `false schema` and `schemaPath`
ends in `/false schema`.

The errors are close to ajv's, not equal to them. See
[Differences from ajv](#differences-from-ajv) before you compare the two.

`validate` stops at the first failure. To get them all, ask the compiler:

<!-- nish:ok -->
```ts
import { SchemaCompiler } from "nish/json-schema";
import { JsonLimits } from "nish/json-tokenizer";
import { JsonDocument } from "nish/json-value";

export const main = (): i32 => {
  const doc = new JsonDocument(new JsonLimits());
  const compiler = new SchemaCompiler();
  compiler.setAllErrors(true);
  const text = '{"required": ["id"], "properties": {"name": {"type": "string", "minLength": 2}}}';
  const compiled = compiler.compile(doc, doc.parseText(text));
  if (compiled.isErr()) {
    return 1;
  }
  const values = new JsonDocument(new JsonLimits());
  for (const error of compiled.value.validate(values, values.parseText('{"name": "x"}')).errors) {
    console.log(`${error.instancePath} ${error.keyword} ${error.params}`);
  }
  //  required {"missingProperty":"id"}
  // /name minLength {"limit":2}
  return 0;
};
```

Even without `setAllErrors`, one failure can leave more than one error:
`anyOf`, `oneOf`, `contains`, `if` and `propertyNames` add their own after
those of the subschemas that caused it.

The details in `params`, by keyword:

| Keyword | `params` |
| --- | --- |
| `type` | `{"type":"string"}`, the schema's own value |
| `maximum`, `minimum` and the exclusive two | `{"comparison":"<=","limit":5}` |
| `multipleOf` | `{"multipleOf":0.1}` |
| the length and count limits | `{"limit":2}` |
| `pattern`, `format` | `{"pattern":"^a"}`, `{"format":"date"}` |
| `const`, `enum` | `{"allowedValue":1}`, `{"allowedValues":[1,2]}` |
| `required` | `{"missingProperty":"id"}` |
| `dependentRequired`, `dependencies` | `{"property":"a","missingProperty":"b","depsCount":2,"deps":"b, c"}` |
| `additionalProperties`, `unevaluatedProperties` | `{"additionalProperty":"x"}`, `{"unevaluatedProperty":"x"}` |
| `propertyNames` | `{"propertyName":"x"}` |
| `items` after `prefixItems`, `additionalItems`, `unevaluatedItems` | `{"limit":1}`, how many items are allowed |
| `contains` | `{"minContains":1}`, with `"maxContains"` when the schema has it |
| `uniqueItems` | `{"i":2,"j":0}`, the two equal items, the later first |
| `oneOf` | `{"passingSchemas":[0,2]}`, or `null` when none passed |
| `if` | `{"failingKeyword":"then"}` |

### Differences from ajv

This was compared with ajv 8.21 over the published schemas of OpenAPI 2.0, 3.0
and 3.1 and AsyncAPI 2.0 to 2.6 and 3.0, in 1,167 cases made from 77 documents.
The verdicts are the ones ajv gives, except in 8 cases of OpenAPI 3.1, where ajv
reads a `$dynamicRef` otherwise than the draft does. With all errors asked for,
so are each error's `keyword` and `instancePath`, except in those 8 and in 96 more
for the same reason, but not always the spelling of its `schemaPath`. `params`
were not compared. Each difference is described below.

The other differences were found by running both on the same small schemas,
against ajv 8.18: its builds for draft-07, 2019-09 and 2020-12, and
`ajv-draft-04`. There may be more.

In `schemaPath`:

- ajv percent-encodes a name, as in `#/patternProperties/%5Ea/type`. Here it is
  `#/patternProperties/^a/type`.
- After a `$ref`, `schemaPath` here is always the place in the document that the
  reference leads to, such as `#/$defs/x/type`. ajv writes the reference's own
  text when it names an `$anchor` or an `$id` (`#foo/type`), and can start again
  at `#` when the place it leads to is recursive or holds a `$ref` itself
  (`#/maxProperties`).

In the errors given:

- The errors for an object's members come in the order the document has them. In
  ajv the names that are whole numbers come first, smallest first, because
  JavaScript keeps them so: for the members `default`, `200` and `100` of an
  OpenAPI `responses` object, `100`, `200` and `default`.
- `uniqueItems` names a different pair of equal items when there are several. On
  `[1,2,1,2]` the pair here is `{"i":2,"j":0}`, and in ajv `{"i":3,"j":1}`.
- When `items` names a type, ajv leaves items of another type out of
  `uniqueItems`. Here every item is compared.
- When stopping at the first failure, ajv can add an `if` error after a `then`
  that is a `$ref`, and goes on through the other properties of a
  `patternProperties` inside an `anyOf` or `oneOf`. Here neither happens.
- When stopping at the first failure, a branch of `anyOf` that is a `$ref` to
  another `$ref` can report one error more here than in ajv.

In whether the value is valid:

- ajv can take a `$dynamicRef` for a reference to the schema it stands in, when
  the subschema with the `$dynamicAnchor` has not been entered yet. Then it lets
  through what the draft refuses, or the other way round. With
  `{"$schema":"https://json-schema.org/draft/2020-12/schema","$ref":"#/$defs/list","$defs":{"list":{"items":{"$dynamicRef":"#item"}},"text":{"$dynamicAnchor":"item","type":"string"}}}`,
  ajv accepts `["a",1]`. Here it is invalid. The Media Type Object of OpenAPI 3.1
  meets this.
- With `contains` beside or inside a schema that has `unevaluatedItems`, ajv
  takes every item as evaluated. Here only the items that match `contains` are,
  as draft 2020-12 says, so
  `{"$schema":"https://json-schema.org/draft/2020-12/schema","contains":{"type":"string"},"unevaluatedItems":false}`
  refuses `["a",1]`.
  Under 2019-09 `contains` evaluates nothing, so it refuses `["a"]` too.
- When stopping at the first failure, ajv accepts `[]` for a `contains` that
  stands beside `prefixItems`. Here it is invalid.
- ajv compares numbers as doubles. Here they are compared by their digits.
- Before 2019-09, a `$ref` hides the keywords beside it, as those drafts say. ajv
  checks them, so `{"$ref":"#/definitions/n","maximum":5}` can refuse a number
  there that passes here.
- ajv can count a member or an item that a failed branch of `anyOf` or `oneOf`
  looked at as evaluated, for `unevaluatedProperties` and `unevaluatedItems`.
  Here a failed branch evaluates nothing, as the draft says, so
  `{"$schema":"https://json-schema.org/draft/2020-12/schema","unevaluatedProperties":false,"anyOf":[{"patternProperties":{"b":false}},true]}`
  refuses `{"b":[]}`.

## What a schema may use

Every keyword of the five drafts that checks a value is supported,
`unevaluatedItems`, `unevaluatedProperties`, `$dynamicRef` and `$recursiveRef`
among them. Numbers are compared by
their digits, so `0.3` is a multiple of `0.1` and an integer of 30 digits is
compared exactly. A few points to know:

**Nothing is loaded for you.** A `$ref` finds a JSON Pointer, an `$anchor` or an
`$id` in the schema's own document, or a document you added. A reference to
anything else is an error of `compile`: `nish/json-schema` opens no file and no
connection. [Schemas in several files](#schemas-in-several-files) shows both ways to
supply the rest.

**`format` is an annotation** in every draft, so it fails nothing until you
call `setAssertFormats(true)`. Then it checks the formats of
[`nish/json-format`](standard-library.md#nishjson-format) and `json-pointer`
and `relative-json-pointer`, and passes a format it does not know. `idn-email`
and `idn-hostname` are two it does not know, so any string passes them.
`hostname`, and the domain of an `email`, do not decode an
`xn--` label, so they pass some names that IDNA refuses. `hostname` refuses a
name whose last label is all digits, such as `1.2.3.4`, which an `email` may have as its
domain.

**`contentEncoding`, `contentMediaType` and `contentSchema` are annotations** in
every draft: a string that is not the base64 or the JSON they promise is valid.

**`pattern` is [`nish/regex`](standard-library.md#nishregex)'s dialect**, which
has no lookaround and no backreference. A schema that uses one does not
compile. [Rewriting the patterns](#rewriting-the-patterns) shows a way round it.

**A keyword that cannot be used does not compile.** `{"type": "text"}` or
`{"minItems": -1}` is refused with its place, as in
`#/properties/a/type: …`, rather than ignored. This is not a full check of the
schema. Some mistakes are let through, such as a repeated name in `required`, a
`title` that is not a string, or `"prefixItems": 7` in draft-07.

## Choosing the draft

A document is read under one draft from its root to its last subschema. It is the
first of these that applies:

1. the one you name with `setDialect`: `SCHEMA_DRAFT_04`, `SCHEMA_DRAFT_06`,
   `SCHEMA_DRAFT_07`, `SCHEMA_DRAFT_2019_09` or `SCHEMA_DRAFT_2020_12`;
2. the one the root's `$schema` names;
3. draft-07.

So a schema that uses a keyword of a later draft, such as `prefixItems`, needs
its `$schema` or a `setDialect`. Without one it is draft-07, where that keyword
is unknown and ignored.

<!-- nish:ok -->
```ts
import { SCHEMA_DRAFT_2020_12, SCHEMA_VALID, SchemaCompiler } from "nish/json-schema";
import { JsonLimits } from "nish/json-tokenizer";
import { JsonDocument } from "nish/json-value";

const check = (compiler: SchemaCompiler): string => {
  const doc = new JsonDocument(new JsonLimits());
  const compiled = compiler.compile(doc, doc.parseText('{"prefixItems": [{"type": "string"}]}'));
  if (compiled.isErr()) {
    return compiled.error;
  }
  const values = new JsonDocument(new JsonLimits());
  return `${compiled.value.validate(values, values.parseText("[1]")).state === SCHEMA_VALID}`;
};

export const main = (): i32 => {
  console.log(check(new SchemaCompiler())); // true: draft-07 has no prefixItems
  const compiler = new SchemaCompiler();
  compiler.setDialect(SCHEMA_DRAFT_2020_12);
  console.log(check(compiler)); // false
  return 0;
};
```

A `$schema` that names anything else, such as a metaschema of your own, is an
error of `compile` unless you call `setDialect`. A `$schema` below the root is
not read, and neither is `$vocabulary`.

A document you [add](#schemas-in-several-files) is read under the draft its own
root `$schema` names, even after `setDialect`. When it has none, it is read
under the draft of the schema that is being compiled.

What changes from one draft to the next:

| | 04 | 06 | 07 | 2019-09 | 2020-12 |
| --- | --- | --- | --- | --- | --- |
| A schema's own name | `id` | `$id` | `$id` | `$id`, `$anchor` | `$id`, `$anchor` |
| Keywords beside a `$ref` | ignored | ignored | ignored | checked | checked |
| `exclusiveMaximum`, `exclusiveMinimum` | `true` or `false` | a number | a number | a number | a number |
| `1.0` is an `integer` | no | yes | yes | yes | yes |
| `const`, `contains`, `propertyNames` | | yes | yes | yes | yes |
| `if`, `then`, `else` | | | yes | yes | yes |
| `items` as an array, and `additionalItems` | yes | yes | yes | yes | |
| `prefixItems` | | | | | yes |
| `dependentRequired`, `dependentSchemas`, `minContains`, `maxContains`, `unevaluatedItems`, `unevaluatedProperties` | | | | yes | yes |
| A reference that depends on the caller | | | | `$recursiveRef` | `$dynamicRef` |

`dependencies` and `definitions` are read in all five, and so is a schema that is
only `true` or `false`.

## Rewriting the patterns

A schema written for another validator can hold a pattern that
[`nish/regex`](standard-library.md#nishregex) refuses. JavaScript without the
`u` flag, for one, takes a `{` that starts no count as a plain brace.
`setPatternSource` takes a function that is given each `pattern` and each key of
`patternProperties` and returns the pattern to compile in its place:

<!-- nish:ok -->
```ts
import { SchemaCompiler } from "nish/json-schema";
import { JsonLimits } from "nish/json-tokenizer";
import { JsonDocument } from "nish/json-value";
import { replaceAll } from "nish/text";

const escapeBraces = (source: string): string => replaceAll(replaceAll(source, "{", "\\{"), "}", "\\}");

const compile = (compiler: SchemaCompiler): string => {
  const doc = new JsonDocument(new JsonLimits());
  const compiled = compiler.compile(doc, doc.parseText('{"properties": {"path": {"pattern": "^/{[a-z]+}$"}}}'));
  return compiled.isErr() ? compiled.error : "compiled";
};

export const main = (): i32 => {
  console.log(compile(new SchemaCompiler()));
  // #/properties/path/pattern: "^/{[a-z]+}$": regex: lone quantifier bracket at byte 2
  const compiler = new SchemaCompiler();
  compiler.setPatternSource(escapeBraces);
  console.log(compile(compiler)); // compiled
  return 0;
};
```

This one is short because it is an example: it would also escape the braces of
`a{2}`. An error's `params` hold the schema's own pattern, not the rewritten one.
When the rewritten pattern is refused too, the error of `compile` shows both.

The function is a top-level one or an arrow, and an arrow may use the `const`s
around it. Two limits of [function references](../language/function-references.md) reach the callers of this module:

- When a program sets more than one such function, either each of them can return
  the string it was given or none of them does.
- A library that is built for a host, rather than linked into a program, cannot
  export a function that takes or returns a `SchemaCompiler`. Export one that
  takes the schema's text, and make the compiler inside it.

## Schemas in several files

A `$ref` can name another document: `"address.json"`, or
`"https://example.com/schemas/address.json#/$defs/street"`.

### From files

`nish/json-schema-file` reads them from the disk:

<!-- nish:ok -->
```ts
import { SchemaCompiler } from "nish/json-schema";
import { SchemaFileLoader } from "nish/json-schema-file";

export const main = (): i32 => {
  const files = new SchemaFileLoader(new SchemaCompiler());
  if (!files.setRoot("schemas")) {
    console.log("no directory schemas");
    return 1;
  }
  const compiled = files.compileFile("schemas/order.yaml");
  if (compiled.isErr()) {
    console.log(compiled.error); // says where and what is wrong
    return 1;
  }
  console.log("compiled");
  return 0;
};
```

It reads `schemas/order.yaml`, then each file that one refers to, and so on. A
relative reference is looked for beside the file it is written in, or where that
file's `$id` says. An absolute `file:` URI works too. This loader fetches
nothing: for a reference with another scheme, such as `https:`,
[add that document](#from-anywhere-else) yourself, by the URI the reference
uses. Do so for a file that has such a URI as its `$id` too.

A file whose name ends in `.json` must hold JSON. Any other file is read as JSON
if it is JSON, and as one YAML document if it is not. A `.json` file is refused
when it has more than 262,144 values or 64 levels, a string over 1,048,576 bytes,
or a number whose text is over 256 bytes.

**Set a root when the schemas are not your own.** Without `setRoot`, a schema
can name any file your program can read. With it, a file is read only if it is
under that directory after its symbolic links are followed. When `setRoot`
answers `false` there is no such directory, and the loader reads nothing until
you give it one that exists. Call it before you compile anything: a document the
compiler already holds stays in reach, from under the root or not.

The loader looks where a path leads and then opens it. Someone who can write
under the root could swap a file for a link between the two. Where that matters,
build the program with [`--sandbox --allow fs.read=<root>`](sandbox.md).

One `compileFile` reads at most 256 files, and at most 16,777,216 bytes over all
of them. Set `files.maxFiles` and `files.maxBytes` to change that. The limits a
compiler has for one schema, such as 128 distinct patterns, hold over all the
files together.

A file that a reference led to stays in the compiler and is not read again, so a
later change to it is not seen. Make a new `SchemaCompiler` and loader to read
it again. The file you give `compileFile` is read at each call.

The loader needs the capability `fs.read`.
[`nish run --capabilities`](cli.md) also shows `unsafe` for a program that uses
it, which the YAML reader brings. Paths use `/` and are UTF-8. A path on a
Windows drive, such as `C:/schemas`, is refused: `setRoot` answers `false`, and
`compileFile` an error.

### From URLs

`nish/json-schema-http` fetches the documents that a schema's `http` and `https`
references name:

<!-- nish:ok -->
```ts
import { SchemaCompiler } from "nish/json-schema";
import { SchemaHttpLoader } from "nish/json-schema-http";
import { JsonLimits } from "nish/json-tokenizer";
import { JsonDocument } from "nish/json-value";

export const main = (): i32 => {
  const web = new SchemaHttpLoader(new SchemaCompiler());
  web.allowedHosts = ["schemas.example.com"];
  const order = new JsonDocument(new JsonLimits());
  const root = order.parseText('{"$ref": "https://schemas.example.com/order.json"}');
  const compiled = web.compile(order, root);
  if (compiled.isErr()) {
    console.log(compiled.error); // names the URL and what is wrong
    return 1;
  }
  console.log("compiled");
  return 0;
};
```

It fetches `order.json`, then each document that one refers to, and so on. A
relative reference is resolved against the URL its document was asked for at,
even if that URL redirected, or against the `$id` in it. For a reference with
another scheme,
[add that document](#from-anywhere-else) yourself.

**The loader is off until you turn it on.** Whoever writes a schema chooses the
URLs in it, so they could make your program call a service beside it. These
fields decide what it may fetch:

- `allowedHosts` turns it on for the hosts in the list. `schemas.example.com` is
  that host, and `.example.com` is `example.com` and every host under it. An
  entry has no port, and a listed host is reached at any port.
- `remote` turns it on for any host when the list is empty. Your program then
  looks up every name a schema holds, so prefer the list for schemas that are
  not your own.
- `allowPrivateHosts` allows an address that is not public, such as `127.0.0.1`
  or one on your own network. Without it such an address is refused, for a
  listed host too. It does not turn the loader on.

A redirect is followed, up to 5 for one document, and each is held to the same
hosts and addresses. One from `https` to `http` is refused. The proxy that
variables such as `HTTP_PROXY` name is not used.

An `http` URL has no protection on its way: anyone on the path can change the
schema. Use `https` where that matters.

The answer must have the status 200. A URL whose path ends in `.json` must hold
JSON. Any other is read as JSON if it is JSON, and as one YAML document if it is
not. The server's `Content-Type` is not looked at. Each document is held to 64
levels, 1,048,576 bytes in a string or a key, and 256 in a number.

One `compile` fetches at most 64 documents and 16,777,216 bytes over all of
them, and fetches nothing once 30 seconds have passed since it began. Set
`web.maxFetches`, `web.maxBytes` and `web.timeoutMs` to change that; at 0 nothing
is fetched. The documents may hold 262,144 values and `web.maxBytes` bytes of
text between them, where each use of a YAML alias counts again. A host that has not been reached after 10 seconds is an error,
whatever `timeoutMs` is. The thread waits while a document is fetched.

A document that was fetched stays in the compiler and is not fetched again, so a
later change to it is not seen. Make a new `SchemaCompiler` and loader to fetch
it again.

**Do not show an error to whoever wrote the schema.** It can name the private
address a host has, or say which of your ports answer. It also holds the whole
URL, so a password or a token in one ends up where you log the error.

The loader needs the capability `net`.
[`nish run --capabilities`](cli.md) also shows `clock`, `entropy`, `env`,
`fs.read` and `unsafe` for a program that uses it, which the HTTP client and the
YAML reader bring.

### From anywhere else

When schemas are in a table or in your program's text, load them yourself.
`compile` fails while something is missing, and `missing()` then lists the
absolute URIs it needs. Give each to `addResource`, and compile again until
nothing is missing:

<!-- nish:ok -->
```ts
import { SCHEMA_VALID, SchemaCompiler } from "nish/json-schema";
import { JsonLimits } from "nish/json-tokenizer";
import { JsonDocument } from "nish/json-value";

const ORDER: string = '{"type": "object", "properties": {"to": {"$ref": "address.json"}}}';

/** Stands for your own way to load a schema: a table, a cache, a request. */
const load = (uri: string): string =>
  uri === "https://example.com/schemas/address.json" ? '{"type": "string", "minLength": 5}' : "";

export const main = (): i32 => {
  const compiler = new SchemaCompiler();
  if (!compiler.setBaseUri("https://example.com/schemas/order.json")) {
    return 1;
  }
  const order = new JsonDocument(new JsonLimits());
  const root = order.parseText(ORDER);
  let compiled = compiler.compile(order, root);
  while (compiled.isErr() && compiler.missing().length > 0) {
    for (const uri of compiler.missing()) {
      const other = new JsonDocument(new JsonLimits());
      if (!compiler.addResource(uri, other, other.parseText(load(uri)))) {
        console.log(`cannot load ${uri}`);
        return 1;
      }
    }
    compiled = compiler.compile(order, root);
  }
  if (compiled.isErr()) {
    console.log(compiled.error);
    return 1;
  }

  const doc = new JsonDocument(new JsonLimits());
  const result = compiled.value.validate(doc, doc.parseText('{"to": "x"}'));
  console.log(`${result.state === SCHEMA_VALID}`); // false
  for (const error of result.errors) {
    console.log(error.schemaPath); // https://example.com/schemas/address.json#/minLength
  }
  return 0;
};
```

`setBaseUri` says where the schema came from, so that a relative reference means
something. A schema whose root has an absolute `$id` does not need it. The base
is `json-schema:///` when you set neither.

`missing()` is empty when `compile` fails for another reason, such as a wrong
keyword, so test it as above to end the loop. The URIs in it are text from the
schema. When you do not trust the schema, decide which of them you are willing to
load.

A document you add stays in the compiler for every later `compile`. It is read
only by a schema that reaches it. Each `compile` starts again from the beginning
and keeps the memory of the one before, so limit how many times you go round, and
how much you load, when you do not trust the schema.

## Limits

You can take both the schema and the value from someone you do not trust.
Their size, nesting and references cannot make a call run without end, as long
as the program has the memory a call takes (see below).

- A `$ref` that leads back to itself without reaching a smaller value is
  refused by `compile`.
- `validate` holds at most 4,096 subschemas open at once
  (`JSON_SCHEMA_MAX_DEPTH`) and spends at most 16,777,216 steps
  (`JSON_SCHEMA_MAX_WORK`). Past either, the answer is `SCHEMA_UNUSABLE`.
- `propertyNames` checks a member name of at most 1,048,576 bytes
  (`JSON_SCHEMA_MAX_NAME_BYTES`). When it meets a longer one, the answer is
  `SCHEMA_UNUSABLE`, and `reason` is "a member's name is too long to check"
  unless the steps ran out first. `JsonLimits.maxStringBytes` is the same
  number by default, and `JsonDocument`'s parse methods refuse a longer name
  there. A document from `JsonRecoverReader`, from YAML or built with `set` is
  not held to it, so it can hold such a name.
- `compile` refuses a schema of more than 100,000 subschemas, one with more
  than 4,096 `$id`s (the whole schema counts as one, and so does each added
  document it reaches), one with more than 128
  different patterns (`JSON_SCHEMA_MAX_DISTINCT_PATTERNS`), one whose patterns
  are too large together, and one that takes too much work to compile, such as
  thousands of `$id`s under a very long one. It also refuses one whose
  references take more than 1,024 rounds to follow, where each round finds
  subschemas only a reference reaches.
- A pattern takes far more memory than its text: a table made by `compile`, and
  another that grows as values are matched. `compile` estimates both from the
  text of the schema's patterns, and refuses the schema when they come to more
  than 475,000,000 bytes (`JSON_SCHEMA_MAX_PATTERN_BYTES`). It is an estimate,
  and it covers the patterns only, not the rest of the schema or the values.
- `compile` keeps the memory it took, also when it refuses the schema, and like
  `validate` it cannot be called inside a `using a = arena()` block. When
  schemas come from strangers, compile them in a process that has a memory limit
  of its own.

A step is a keyword, a member or an item, and a long string, number, pattern or
comparison costs more steps the longer it is. `SchemaResult.work` holds what a
call spent. Measure it on your own largest values, and lower the limit with
`setMaxWork(steps)` when a request should not cost more than that.

With `setAllErrors(true)`, the errors count toward the steps too, so a value
with very many of them ends as `SCHEMA_UNUSABLE` and its errors are dropped.
Leave it off for a value a stranger sent.

The steps do not count memory. Keep one `Schema` and call it for every value:
it uses its working lists again. Each call still takes memory for its answer
and for some keywords, and that memory stays until the program or an enclosing
scope ends. `minLength`, `maxLength`, `pattern` and `format` copy the string
they check. `additionalProperties`, `patternProperties` and `propertyNames` copy
each name. `uniqueItems`, `const` and `enum` take memory for the values they
compare, small ones too: `{"uniqueItems":true}` on
`[{"a":1,"b":2},{"b":2,"a":1}]` takes about 3.4 KB a call. A `pattern` that
fails copies the whole pattern into its error. A thousand calls on one string of
100 KB take about 100 MB. `validate` cannot be called inside a
`using a = arena()` block.
