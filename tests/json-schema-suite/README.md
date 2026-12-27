# JSON-Schema-Test-Suite, packed

The tests of five drafts from the
[JSON-Schema-Test-Suite](https://github.com/json-schema-org/JSON-Schema-Test-Suite),
one pack for each. [`cases.txt`](cases.txt) holds sixty-two files of draft
2020-12, for the validator `std/json-schema.ts`, for the keyword helpers `std/json-equal.ts`,
`std/json-number.ts` and `std/json-pointer.ts`, and for the classes
`nish schema` writes. The packs of the four older drafts are for
`std/json-schema.ts` alone. Upstream is MIT (Copyright (c) 2012 Julian Berman); the licence text is
[`LICENSE-json-schema-test-suite`](LICENSE-json-schema-test-suite), and
`THIRD_PARTY_NOTICES.md` lists the files.

## The pin

`pack.js` pins upstream commit `89e83a74014617ffbe79a56d83d14d054cd11417` and
a sha256 for all it packs. The files of `cases.txt`, each with its own, are under
`tests/draft2020-12/`:

| File | Groups | Tests | Read by |
| --- | --- | --- | --- |
| `const.json` | 17 | 54 | `tests/link/std_json_equal`, `drive.js`, `tests/link/std_json_schema` |
| `enum.json` | 16 | 53 | `tests/link/std_json_equal`, `drive.js`, `tests/link/std_json_schema` |
| `uniqueItems.json` | 6 | 69 | `tests/link/std_json_equal`, `drive.js`, `tests/link/std_json_schema` |
| `multipleOf.json` | 5 | 11 | `tests/link/std_json_number`, `drive.js`, `tests/link/std_json_schema` |
| `minimum.json` | 2 | 11 | `tests/link/std_json_number`, `drive.js`, `tests/link/std_json_schema` |
| `maximum.json` | 2 | 8 | `tests/link/std_json_number`, `drive.js`, `tests/link/std_json_schema` |
| `exclusiveMinimum.json` | 1 | 4 | `tests/link/std_json_number`, `drive.js`, `tests/link/std_json_schema` |
| `exclusiveMaximum.json` | 1 | 4 | `tests/link/std_json_number`, `drive.js`, `tests/link/std_json_schema` |
| `minLength.json` | 2 | 7 | `drive.js`, `tests/link/std_json_schema` |
| `maxLength.json` | 2 | 7 | `drive.js`, `tests/link/std_json_schema` |
| `pattern.json` | 3 | 12 | `drive.js`, `tests/link/std_json_schema` |
| `minItems.json` | 2 | 6 | `drive.js`, `tests/link/std_json_schema` |
| `maxItems.json` | 2 | 6 | `drive.js`, `tests/link/std_json_schema` |
| `minProperties.json` | 2 | 10 | `drive.js`, `tests/link/std_json_schema` |
| `maxProperties.json` | 3 | 10 | `drive.js`, `tests/link/std_json_schema` |
| `optional/bignum.json` | 7 | 9 | `tests/link/std_json_number`, `drive.js`, `tests/link/std_json_schema` |
| `optional/float-overflow.json` | 1 | 1 | `tests/link/std_json_number`, `drive.js`, `tests/link/std_json_schema` |
| `optional/format/json-pointer.json` | 1 | 40 | `tests/link/std_json_pointer`, `tests/link/std_json_schema` |
| `optional/format/relative-json-pointer.json` | 1 | 26 | `tests/link/std_json_pointer`, `tests/link/std_json_schema` |
| `additionalProperties.json` | 9 | 21 | `tests/link/std_json_schema` |
| `allOf.json` | 12 | 30 | `tests/link/std_json_schema` |
| `anchor.json` | 4 | 8 | `tests/link/std_json_schema` |
| `anyOf.json` | 8 | 18 | `tests/link/std_json_schema` |
| `boolean_schema.json` | 2 | 18 | `tests/link/std_json_schema` |
| `contains.json` | 7 | 21 | `tests/link/std_json_schema` |
| `content.json` | 4 | 18 | `tests/link/std_json_schema` |
| `default.json` | 3 | 7 | `tests/link/std_json_schema` |
| `defs.json` | 1 | 2 | `tests/link/std_json_schema` |
| `dependentRequired.json` | 4 | 20 | `tests/link/std_json_schema` |
| `dependentSchemas.json` | 4 | 20 | `tests/link/std_json_schema` |
| `dynamicRef.json` | 21 | 44 | `tests/link/std_json_schema` |
| `format.json` | 19 | 133 | `tests/link/std_json_schema` |
| `if-then-else.json` | 12 | 30 | `tests/link/std_json_schema` |
| `infinite-loop-detection.json` | 1 | 2 | `tests/link/std_json_schema` |
| `items.json` | 10 | 29 | `tests/link/std_json_schema` |
| `maxContains.json` | 5 | 14 | `tests/link/std_json_schema` |
| `minContains.json` | 8 | 28 | `tests/link/std_json_schema` |
| `not.json` | 9 | 40 | `tests/link/std_json_schema` |
| `oneOf.json` | 11 | 27 | `tests/link/std_json_schema` |
| `patternProperties.json` | 6 | 26 | `tests/link/std_json_schema` |
| `prefixItems.json` | 4 | 11 | `tests/link/std_json_schema` |
| `properties.json` | 6 | 28 | `tests/link/std_json_schema` |
| `propertyNames.json` | 6 | 22 | `tests/link/std_json_schema` |
| `ref.json` | 36 | 79 | `tests/link/std_json_schema` |
| `refRemote.json` | 15 | 31 | `tests/link/std_json_schema` |
| `required.json` | 5 | 18 | `tests/link/std_json_schema` |
| `type.json` | 11 | 80 | `tests/link/std_json_schema` |
| `unevaluatedItems.json` | 29 | 71 | `tests/link/std_json_schema` |
| `unevaluatedProperties.json` | 44 | 129 | `tests/link/std_json_schema` |
| `vocabulary.json` | 2 | 5 | `tests/link/std_json_schema` |
| `optional/anchor.json` | 1 | 4 | `tests/link/std_json_schema` |
| `optional/cross-draft.json` | 1 | 1 | `tests/link/std_json_schema` |
| `optional/dependencies-compatibility.json` | 7 | 36 | `tests/link/std_json_schema` |
| `optional/dynamicRef.json` | 1 | 2 | `tests/link/std_json_schema` |
| `optional/ecmascript-regex.json` | 20 | 74 | `tests/link/std_json_schema` |
| `optional/format-assertion.json` | 2 | 4 | `tests/link/std_json_schema` |
| `optional/id.json` | 1 | 3 | `tests/link/std_json_schema` |
| `optional/no-schema.json` | 1 | 3 | `tests/link/std_json_schema` |
| `optional/non-bmp-regex.json` | 2 | 12 | `tests/link/std_json_schema` |
| `optional/refOfUnknownKeyword.json` | 5 | 10 | `tests/link/std_json_schema` |
| `optional/unknownKeyword.json` | 1 | 3 | `tests/link/std_json_schema` |
| `optional/format/ecmascript-regex.json` | 6 | 12 | `tests/link/std_json_schema` |

That is 442 groups and 1,542 tests: every file of the draft but its
`optional/format/` ones, which are three here and otherwise in
[`tests/json-schema-suite-format/`](../json-schema-suite-format/). That pack is
from the commit pinned here, so one commit answers for both. The link tests run
every test of the files they read, except for the groups and tests
[the validator does not answer yet](#what-the-validator-does-not-answer-yet).

The older drafts are packed whole: every file under `tests/<draft>/`, those of
`optional/format` included. One sha256 of the packed lines pins each.
`tests/link/std_json_schema` alone reads them.

| Pack | Upstream | Files | Groups | Tests |
| --- | --- | --- | --- | --- |
| [`cases-draft4.txt`](cases-draft4.txt) | `tests/draft4/` | 43 | 199 | 1,012 |
| [`cases-draft6.txt`](cases-draft6.txt) | `tests/draft6/` | 52 | 277 | 1,364 |
| [`cases-draft7.txt`](cases-draft7.txt) | `tests/draft7/` | 64 | 322 | 1,862 |
| [`cases-draft2019-09.txt`](cases-draft2019-09.txt) | `tests/draft2019-09/` | 78 | 449 | 2,315 |

## The format

UTF-8 text, one record per line, `\n` line ends. The first five lines start
with `#` and are the header: the notice, the source pin, the group count and a
sha256 of the record lines, and two lines describing this format. Every other
line is one test group:

```
<file> <group>
```

- `file` is the file's path under its draft's directory without `.json`
  (`const`, `optional/format/json-pointer`).
- `group` is the group's JSON object, `{"description", "schema", "tests"}`,
  exactly as upstream writes it but for the whitespace between tokens, which
  is dropped. Nothing else changes: a number keeps its spelling (`1.0`,
  `1e308`, `-0.0`), which a `JSON.parse` round trip would lose and which these
  tests are about.

Groups are in the table's file order, then upstream's.

## The validator's runner

[`tests/link/std_json_schema/suite.ts`](../link/std_json_schema/suite.ts)
compiles each group's schema with `nish/json-schema` under the dialect of its
pack, which it names with `setDialect`, and validates each test's `data`, which
must be valid exactly when upstream says so. Formats are asserted for the files
under `optional/format` and for `optional/format-assertion`, and are annotations
for the rest, as the drafts have it. The runner picks those files by name: the
validator does not read the `$vocabulary` that asks for the assertion in
`optional/format-assertion`. It makes one check per file of each pack, which
holds the number of tests that ran and the number that wait.

### What the validator does not answer yet

[`waiting.ts`](../link/std_json_schema/waiting.ts) lists, for each pack, the
groups and tests the validator does not answer as upstream does. A listed one
must still fail the way it is listed, so one that starts to agree fails the run
until it is taken off the list, and one that is not in the pack fails it too.

| Pack | Agree | Need a document | A vocabulary | The format corpus | One by one |
| --- | --- | --- | --- | --- | --- |
| draft-04 | 990 | 21 | 0 | 0 | 1 |
| draft-06 | 1,336 | 27 | 0 | 0 | 1 |
| draft-07 | 1,739 | 29 | 0 | 88 | 6 |
| 2019-09 | 2,184 | 38 | 3 | 88 | 2 |
| 2020-12 | 1,488 | 49 | 3 | 0 | 2 |

**A document the schema does not hold.** The schema refers to another document:
a file the suite expects at `http://localhost:1234/`, or a draft's metaschema.
`compile` opens nothing, so it refuses each with "leads nowhere in this
document". They wait for the stage that lets a program hand other documents to
the compiler (stage S3 of #3908).

| File | Group | Packs |
| --- | --- | --- |
| `definitions` | validate definition against metaschema | draft-04 to draft-07 |
| `defs` | validate definition against metaschema | 2019-09, 2020-12 |
| `dynamicRef` | strict-tree schema, guards against misspelled properties | 2020-12 |
| `dynamicRef` | tests for implementation dynamic anchor and reference link | 2020-12 |
| `dynamicRef` | $ref and $dynamicAnchor are independent of order - $defs first | 2020-12 |
| `dynamicRef` | $ref and $dynamicAnchor are independent of order - $ref first | 2020-12 |
| `dynamicRef` | $ref to $dynamicRef finds detached $dynamicAnchor | 2020-12 |
| `ref` | remote ref, containing refs itself | all |
| `refRemote` | every group | all |
| `optional/cross-draft` | refs to future drafts are processed as future drafts | draft-07, 2019-09 |
| `optional/cross-draft` | refs to historic drafts are processed as historic drafts | 2019-09, 2020-12 |

**A vocabulary that is not read** (one group of `vocabulary`, 3 tests, in 2019-09
and in 2020-12: schema that uses custom metaschema with with no validation
vocabulary). Its `$schema` names a metaschema of the suite's own, whose
`$vocabulary` turns the assertions off. The caller names the dialect here, so
the schema compiles, but one of the three answers is not upstream's. The
validator does not read `$vocabulary`: a program that names no dialect gets
such a schema refused, as one in a dialect that is not known.

**The format corpus's list** (88 tests of `hostname`, `idn-email` and
`idn-hostname`, in draft-07 and in 2019-09). They are the tests of
[the 2020-12 formats](../json-schema-suite-format/README.md) that
`tests/link/std_json_format/disagree.ts` lists, with the reason for each. The
runner takes them from that list, so they are not listed twice.

**A regular expression `nish/regex` does not have** (2 tests of
`optional/format/ecmascript-regex`, in draft-07, 2019-09 and 2020-12). ECMA-262
has backreferences and lookbehind. `nish/regex` matches in linear time and
refuses both, so `format: "regex"`, which asks it, answers invalid where upstream
says valid. No stage changes that.

| Group | Test | Instance |
| --- | --- | --- |
| ECMA 262 named groups and backreferences are valid | an ECMA 262 named backreference `\k<name>` | `(?<n>a)\k<n>` |
| ECMA 262 lookbehind is valid, including variable width | a variable-width lookbehind (ES2018) | `(?<=a+)b` |

**A host name with two hyphens** (1 test of `optional/format/hostname`, in
draft-04 and in draft-06: hostname with consecutive hyphens (RFC1123)). Those
drafts name RFC 1034, section 3.1, and no Punycode rule, so `--` may be the third
and fourth characters of a label. `nish/json-format` reads host names as the
later drafts do, which add RFC 5891 and so reserve that place for `xn--`.

**Encoded content** (4 tests of `optional/content`, in draft-07). Draft-07 lets a
validator check `contentEncoding` and `contentMediaType`, and lets it leave them.
This one leaves them, as 2019-09 and 2020-12 say to.

## The helpers' driver

The helpers' driver, [`tests/link/std_json_equal/suite.ts`](../link/std_json_equal/suite.ts),
sits beside the link tests that import it, and is no validator.
`jssRunFile(t, file, tests)` checks
every test of `file`'s groups by calling the helpers directly for the keywords
they answer (`const`, `enum`, `uniqueItems`, `multipleOf`, the four bounds and
the two formats) and reading the few keywords the groups wrap them in (`type`,
`properties`, `required`, `prefixItems`, `items: false`). Any other keyword, or
a helper's refusal, fails the run rather than passing unread. It makes two
checks per file, that every test agrees with upstream's `valid` and that the
file holds the count the caller names.

## The generator's driver

[`drive.js`](drive.js) holds `nish schema` to the 17 keyword files, and
`node tests/run.js schema` runs it. It wraps each group's schema as the one
required field `v` of an object, generates the class, and decodes `{"v":
<instance>}` for each test: a valid instance must decode, and an invalid one
must fail with its expected code, at its own byte, and name the group's
keyword. A schema without a `type` gets each type its
keyword constrains, one class per type. A schema with `"type": "integer"` is
generated with `--exact-numbers`, because upstream's integers have no range.

```
node tests/json-schema-suite/drive.js --nish build/nish             # run it
node tests/json-schema-suite/drive.js --nish build/nish --update    # rewrite left-out.txt
```

[`left-out.txt`](left-out.txt) is the exact list of what the driver does not
match, one line each: `<file>: <group>: <test>: <reason>` for an instance the
field's type cannot hold, and `<file>: <group>: refused, <diagnostic>` for a
schema the generator refuses. A line too many fails the run as one too few
does. The counts per keyword are in
[the design note](../../docs/wp62-json-schema-classes.md), under S4.

## Repacking and checking

```
node tests/json-schema-suite/pack.js            # clone the pin into build/json-schema-suite (or reuse it) and rewrite every pack
node tests/json-schema-suite/pack.js --check    # verify every pack; nothing is fetched or written
```

`--check` checks the header, the group count, each record's shape and the
body against its sha256, and when the cached checkout is at the pinned commit
it also repacks that and compares byte for byte. To move the pin, change `COMMIT` and the
hashes and counts of `FILES` and `PACKS` in `pack.js`, repack, and update the counts in
the table, the link tests, the design note, `docs/security/json.md` and
`THIRD_PARTY_NOTICES.md`, and rewrite `left-out.txt`.
