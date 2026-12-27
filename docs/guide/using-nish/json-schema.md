# Validating with a JSON Schema

`nish/json-schema` checks JSON against a JSON Schema that is only known when
the program runs: one read from a file, sent by a client or stored beside the
data. It compiles a schema held in a `JsonDocument`, and then checks any value
of any `JsonDocument` against it, under draft 2020-12.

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
answers are wrong.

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

## Reading the errors

Each `SchemaError` has the fields that [ajv](https://ajv.js.org/) gives its
errors:

| Field | What it holds | Example |
| --- | --- | --- |
| `keyword` | the keyword that failed | `required` |
| `instancePath` | the JSON Pointer of the value, `""` for the value you passed | `/items/0` |
| `schemaPath` | `#` and the JSON Pointer of the keyword in the schema | `#/$defs/item/required` |
| `params` | the keyword's details, as a JSON object's text | `{"missingProperty":"id"}` |
| `value` | the handle of the value that failed, in its document | |

There is no message. `describe()` writes one line from the fields, which does
for a log; for a text a person reads, switch on `keyword` and write your own.

Where a subschema is `false`, the keyword reported depends on its place, as it
does in ajv. `"additionalProperties": false`, `"unevaluatedProperties": false`,
`"unevaluatedItems": false` and an `"items": false` that stands beside
`prefixItems` report their own keyword. Anywhere else, such as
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
| `dependentRequired` | `{"property":"a","missingProperty":"b","depsCount":2,"deps":"b, c"}` |
| `additionalProperties`, `unevaluatedProperties` | `{"additionalProperty":"x"}`, `{"unevaluatedProperty":"x"}` |
| `propertyNames` | `{"propertyName":"x"}` |
| `items` after `prefixItems`, `unevaluatedItems` | `{"limit":1}`, how many items are allowed |
| `contains` | `{"minContains":1}`, with `"maxContains"` when the schema has it |
| `uniqueItems` | `{"i":2,"j":0}`, the two equal items, the later first |
| `oneOf` | `{"passingSchemas":[0,2]}`, or `null` when none passed |
| `if` | `{"failingKeyword":"then"}` |

### Differences from ajv

These are the differences found by running both on the same schemas, against ajv
8.18's build for draft 2020-12. There may be others.

In `schemaPath`:

- ajv percent-encodes a name, as in `#/patternProperties/%5Ea/type`. Here it is
  `#/patternProperties/^a/type`.
- After a `$ref`, `schemaPath` here is always the place in the document that the
  reference leads to, such as `#/$defs/x/type`. ajv writes the reference's own
  text when it names an `$anchor` or an `$id` (`#foo/type`), and can start again
  at `#` when the place it leads to is recursive or holds a `$ref` itself
  (`#/maxProperties`).

In the errors given:

- `uniqueItems` names a different pair of equal items when there are several. On
  `[1,2,1,2]` the pair here is `{"i":2,"j":0}`, and in ajv `{"i":3,"j":1}`.
- When `items` names a type, ajv leaves items of another type out of
  `uniqueItems`. Here every item is compared.
- When stopping at the first failure, ajv can add an `if` error after a `then`
  that is a `$ref`, and goes on through the other properties of a
  `patternProperties` inside an `anyOf` or `oneOf`. Here neither happens.
- When stopping at the first failure, a branch of `anyOf` that is a `$ref` to
  another `$ref` can report one error more here than in ajv.
- `dependencies` beside `type` moves the `type` error in ajv's order, and not
  here.

In whether the value is valid:

- With `contains` beside or inside a schema that has `unevaluatedItems`, ajv
  takes every item as evaluated. Here only the items that match `contains` are,
  as the draft says, so `{"contains":{"type":"string"},"unevaluatedItems":false}`
  refuses `["a",1]`.
- When stopping at the first failure, ajv accepts `[]` for a `contains` that
  stands beside `prefixItems`. Here it is invalid.
- ajv compares numbers as doubles. Here they are compared by their digits.
- ajv still applies the older keyword `dependencies`. Here it is ignored.
- ajv can count a member or an item that a failed branch of `anyOf` or `oneOf`
  looked at as evaluated, for `unevaluatedProperties` and `unevaluatedItems`.
  Here a failed branch evaluates nothing, as the draft says, so
  `{"unevaluatedProperties":false,"anyOf":[{"patternProperties":{"b":false}},true]}`
  refuses `{"b":[]}`.

## What a schema may use

Every keyword of draft 2020-12 that checks a value is supported, `unevaluatedItems`,
`unevaluatedProperties` and `$dynamicRef` among them. Numbers are compared by
their digits, so `0.3` is a multiple of `0.1` and an integer of 30 digits is
compared exactly. A few points to know:

**References stay in the document.** `$ref` and `$dynamicRef` find a JSON
Pointer, an `$anchor` or an `$id` in the schema's own document. A reference to
anything else is an error of `compile`: nothing here opens a file or a
connection.

**`$schema` is not read.** A schema written for an older draft is taken as
2020-12. The older drafts' own keywords, such as `dependencies`, are ignored
like any unknown keyword.

**`format` is an annotation**, as the draft says, so it fails nothing until you
call `setAssertFormats(true)`. Then it checks the formats of
[`nish/json-format`](standard-library.md#nishjson-format) and `json-pointer`
and `relative-json-pointer`, and passes a format it does not know. `idn-email`
and `idn-hostname` are two it does not know, so any string passes them.
`hostname`, and the domain of an `email`, refuse `ab--cd` but do not decode an
`xn--` label, so they pass some names that IDNA refuses.

**`pattern` is [`nish/regex`](standard-library.md#nishregex)'s dialect**, which
has no lookaround and no backreference. A schema that uses one does not
compile.

**A keyword that cannot be used does not compile.** `{"type": "text"}` or
`{"minItems": -1}` is refused with its place, as in
`#/properties/a/type: …`, rather than ignored. This is not a full check of the
schema: a repeated name in `required`, say, or a `title` that is not a string
is let through.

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
  than 4,096 `$id`s (the whole schema counts as one), one with more than 128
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
