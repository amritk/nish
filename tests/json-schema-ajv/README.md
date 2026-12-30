# ajv's answers over the OpenAPI and AsyncAPI meta-schemas

What [ajv](https://github.com/ajv-validator/ajv) 8 answers over the meta-schemas
OpenAPI and AsyncAPI publish, set up as Spectral sets it up, so that
`std/json-schema.ts` can be held to it.
[`tests/link/std_json_schema_ajv`](../link/std_json_schema_ajv/main.ts) asks every
case with `nish/json-schema` and compares the verdicts and each error's
`keyword`, `instancePath` and `schemaPath`, in order.

ajv is no dependency of this repository. [`pack.js`](pack.js) ran it once, by
hand, and the answers are committed. The `ajvAnswers` section of the
suite runs `pack.js --check`, which runs no ajv, and CI runs that section for a
change to any file of this folder.

## The pin

| Pack | From | At | Records |
| --- | --- | --- | --- |
| [`metaschemas-openapi.txt`](metaschemas-openapi.txt) | [OpenAPI-Specification](https://github.com/OAI/OpenAPI-Specification) `schemas/` | `69d8b795` (3.1.1) | the schemas of 2.0, 3.0 (2021-09-28) and 3.1 (2022-10-07: `schema`, `schema-base`, the dialect and its vocabulary) |
| [`metaschemas-asyncapi.txt`](metaschemas-asyncapi.txt) | [spec-json-schemas](https://github.com/asyncapi/spec-json-schemas) `schemas/` | `e609fc23` | the schemas of 2.0.0 to 2.6.0 and of 3.0.0 |
| [`documents-openapi.txt`](documents-openapi.txt) | OpenAPI-Specification `examples/` and `tests/v3.1/` | `69d8b795` (3.1.1) | 32 documents |
| [`documents-asyncapi.txt`](documents-asyncapi.txt) | [asyncapi/spec](https://github.com/asyncapi/spec) `examples/` | `b21cf1d8` (2.0.0), `1824379b` (2.6.0), `d78dcea7` (3.0.0) | 45 documents |

`pack.js` has the full commits, and each pack names its own. All of it is under
the Apache License 2.0: [`LICENSE-openapi`](LICENSE-openapi),
[`LICENSE-asyncapi`](LICENSE-asyncapi) and, for the documents of 2.0.0,
[`LICENSE-asyncapi-2-0-0`](LICENSE-asyncapi-2-0-0), with the upstream notices
[`NOTICE-asyncapi`](NOTICE-asyncapi) and
[`NOTICE-asyncapi-spec`](NOTICE-asyncapi-spec). `THIRD_PARTY_NOTICES.md` lists the
files.

A pack is one record per line, `<URI> <JSON>` for a meta-schema and
`<name> <JSON>` for a document. YAML is written as JSON, the whitespace between
tokens is dropped and what is not ASCII is escaped. Nothing else changes.

The answers are those of ajv 8.21.0, ajv-draft-04 1.0.0 and ajv-formats 2.1.1,
with the options of `packages/functions/src/schema/ajv.ts` of
[Spectral](https://github.com/stoplightio/spectral) at `16aae2b6f444`:
`strict: false`, `allowUnionTypes: true`, `unicodeRegExp: false` and every
format of ajv-formats. As Spectral does, `pack.js` takes the copies of draft-04
and draft-07 out of the AsyncAPI schemas before ajv sees them, because ajv has
those drafts itself. Spectral also adds `ajv-errors` when it asks for all errors;
`pack.js` does not, and none of these schemas uses its `errorMessage` keyword.
`nish/json-schema` compiles the schemas as published.

## The cases

A case is a document with one place changed, or as it is. The changes are made
by `editsOf`: a value of another type or an empty string, a member or an item
taken out, a member renamed, a member added. Those that raise an error at a
place in the schema that no case before them raised one at are kept, so what is
left is one case for each way to fail that the changes reach. An AsyncAPI document
is changed only for the version it is written in, and none here is written in 2.1.0
to 2.5.0. The schemas of those five versions have 16 cases each, every one a
document as it is but for its version number, and those of 2.5.0 raise no error.
All the schemas together have 1,167 cases, and the answers
`nish/json-schema` is held to have 7,862 errors.

[`cases.txt`](cases.txt) starts with comment lines: the versions, the sha256 of
each pack it was made from and the sha256 of the cases. Then, with a tab between
fields:

```
case <schema> <document> <offset> <length> <text> <first> <all>
<keyword> <instancePath> <place> [<schemaPath>]
draft <first> <all>
```

- `case`: `text` goes in place of `length` characters of the document at
  `offset`. `first` is the verdict that stops at the first error and `all` the
  one with `allErrors`, each `valid` or `invalid`.
- One line for each error follows, in ajv's order. `place` is where the keyword
  stands in the schema's document, after the document's URI when that is another
  one than the schema validated against. ajv's own `schemaPath` comes after it
  when it is spelled otherwise.
- `draft`, where there is one, starts the answer the draft gives instead, with
  its own error lines. See [Where ajv is wrong](#where-ajv-is-wrong).

## Where ajv is wrong

ajv takes the `$dynamicRef` of the OpenAPI 3.1 schemas for a reference to the
schema that is being compiled around it, when the schema that holds the
`$dynamicAnchor` has not been entered. So it reads the Schema Object of a media
type as another media type. 105 cases have a `draft` answer for it: 43 of
`schema/2022-10-07` and 62 of `schema-base/2022-10-07`.

The [JSON-Schema-Test-Suite](../json-schema-suite/README.md) decides them. ajv
8.21.0 answers `false` to a test upstream calls valid in each of these groups of
its `dynamicRef.json`, and `tests/link/std_json_schema` runs them all:

| Group | Test |
| --- | --- |
| A $dynamicRef to a $dynamicAnchor in the same schema resource behaves like a normal $ref to an $anchor | An array of strings is valid |
| A $dynamicRef resolves to the first $dynamicAnchor still in scope that is encountered when the schema is evaluated | An array of strings is valid |

The first is the case of `schema/2022-10-07`. The second is that of
`schema-base/2022-10-07`, whose own `$dynamicAnchor` is the outermost. The
`draft` answer is ajv's too: `pack.js` asks it again with each `$dynamicRef`
written as the `$ref` the draft makes of it there.

## What is spelled otherwise

`schemaPath` in `nish/json-schema` is always `place`: through every `$ref`
followed, to where the keyword stands. ajv starts the path again at `#` in a
referenced schema it compiles to a function of its own, and percent-encodes
names. That is one difference, not one for each case, so the test compares
`place`. `pack.js` stops unless ajv's own spelling is a tail of it. That says little
of a path with no `#`, as ajv can write after a `$ref`: there only the
keyword at its end is compared.

ajv gives the errors for an object's members in the order JavaScript has them,
which puts names that are array indexes first (`200` before `default`).
`nish/json-schema` goes through them as the document has them. No case shows it.

## Repacking and checking

```bash
npm install --prefix <modules> ajv@8.21.0 ajv-draft-04@1.0.0 ajv-formats@2.1.1 yaml@2.9.1
node tests/json-schema-ajv/pack.js <modules>  # fetches the sources, rewrites the packs and the answers
node tests/json-schema-ajv/pack.js --check    # verifies them; needs no network and no ajv
```

`<modules>` is a directory outside the repository. `--check` exits 1 when a pack
is not the one the answers were made from, or when the answers were edited. So
a schema or document that is added goes in `PACKS`, and its answers are
committed in the same change.

It does not notice a change to the options `pack.js` gives ajv, to `SETS` or to
`editsOf`: nothing in `cases.txt` names those. After such a change, run
`pack.js <modules>` and commit what it writes.
