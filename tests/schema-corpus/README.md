# The schema corpus

One directory per family of validation keywords. Each holds a JSON Schema, the
module `nish schema` writes for it, and documents that module's class accepts
or refuses. [`documents/`](#a-document) holds whole schemas from this
repository and from elsewhere. `node tests/run.js schema` runs
[`corpus.js`](corpus.js):

```
node tests/schema-corpus/corpus.js --nish build/nish             # run it
node tests/schema-corpus/corpus.js --nish build/nish --update    # rewrite every golden
```

## A family

| File | What it holds |
| --- | --- |
| `schema.json` | the schema; its `title` is the root class's name, and no two families share one |
| `args` | optional: flags for `nish schema`, separated by white space |
| `schema.ts.expected` | the generated module, rewritten by `--update` and never by hand |
| `instances.txt` | the documents, one per line |

A line of `instances.txt` is one of:

```
valid <json>
valid <json> => <encoded json>
<keyword> <offset> <json>
# a comment
```

- `valid`: the document decodes, and encodes back to an equal one, or to the
  one after `=>` when the two differ (an absent optional key is written with
  its initial value).
- `<keyword> <offset>`: the decode fails with `JSON_DECODE_CONSTRAINT`,
  `failedKeyword` names `<keyword>`, and `errorAt` is the byte `<offset>` of the
  document.

Each module is also turned back into a schema with `nish schema --emit-schema`,
and generated again: the second module is the first below its header, and its
classes give every instance the same verdict.

A family needs at least one of each, each keyword needs an invalid instance in
some family, and `FAMILIES` in `corpus.js` names every directory.

## A document

A directory of `documents/` is one real schema, listed in `DOCUMENTS` in
[`documents.js`](documents.js):

| File | What it holds |
| --- | --- |
| `schema.json`, `LICENSE` | a vendored schema, its upstream notice in the root's `$comment`, and its licence; this repository's own schemas are read from `schemas/` |
| `args` | flags for `nish schema`, with an `--omit` for each keyword that is refused |
| `schema.ts.expected`, `schema.warn` | an accepted document's module and warnings |
| `schema.err` | a refused document's diagnostic |
| `instances.txt` | an accepted document's instances |

Its `instances.txt` has three more words for a decode that fails for no
keyword, and a line that says which class reads the lines after it:

```
type <offset> <json>
missing <offset> <json>
tag <offset> <json>
class <name>
```

- `type`, `missing` and `tag`: the decode fails with `JSON_DECODE_TYPE`,
  `JSON_DECODE_MISSING` or `JSON_DECODE_TAG`.

A run counts the keywords of each document that are typed, checked, kept and
refused, and prints a row for each. The table below must hold the same rows. A
vendored schema's `--omit` list must be exactly what is refused, and the
document's own `examples` must decode with what is left.

### The counts

| Document | Typed | Checked | Kept | Refused | Examples |
| --- | --- | --- | --- | --- | --- |
| `package` | 37 | 0 | 25 | 43 | 9 of 13 |
| `capabilities-lock` | 10 | 1 | 8 | 2 | 2 of 2 |
| `metadata-types` | 17 | 0 | 0 | 6 | 0 of 0 |
| `changesets` | 30 | 1 | 11 | 81 | 0 of 2 |

- *Typed*, *checked* and *kept* are the outcomes of §4 of
  [the design note](../../docs/wp62-json-schema-classes.md): the keyword shapes the
  class, is checked in the decode, or is carried as a comment or a tag.
- *Refused* is each keyword the generator refuses and every keyword under it,
  found by taking the refused one out and running again until the rest is
  accepted. Refusing a property therefore counts its `description` too.
- *Examples* is the `examples` entries decoded, of those the document holds.

## What a run checks

1. The module is `schema.ts.expected`, and a second run writes the same bytes.
2. Every family's module compiles in one program, and each document gives its
   line's result.
3. A new instance of the root class encodes to a document the class decodes.
   A module that says a required field's initial value is "not valid against
   the schema" must fail that decode instead.
4. The module `--coerce` writes for the schema decodes every document of the
   family, valid or not, and `{}`, and the strict class accepts what it encodes
   again; a valid document comes back as it does from the strict class. A
   property with no initial value of its own is given the first valid
   document's as its `default`. A family no coerce class can be written for is
   listed in `NO_COERCE` in `corpus.js`, with the property that stops it.

[`decode.js`](decode.js) builds the one program that decodes the documents;
[the suite's driver](../json-schema-suite/README.md) uses it too.
