# The schema corpus

One directory per family of validation keywords. Each holds a JSON Schema, the
module `nish schema` writes for it, and documents that module's class accepts
or refuses. `node tests/run.js schema` runs [`corpus.js`](corpus.js):

```
node tests/schema-corpus/corpus.js --nish build/nish             # run it
node tests/schema-corpus/corpus.js --nish build/nish --update    # rewrite every schema.ts.expected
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

A family needs at least one of each, each keyword needs an invalid instance in
some family, and `FAMILIES` in `corpus.js` names every directory.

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
