# JSON-Schema-Test-Suite, packed

Nineteen files of the
[JSON-Schema-Test-Suite](https://github.com/json-schema-org/JSON-Schema-Test-Suite)'s
draft 2020-12 tests, in [`cases.txt`](cases.txt), for the keyword helpers
`std/json-equal.ts`, `std/json-number.ts` and `std/json-pointer.ts`, and for the
classes `nish schema` writes. Upstream
is MIT (Copyright (c) 2012 Julian Berman); the licence text is
[`LICENSE-json-schema-test-suite`](LICENSE-json-schema-test-suite), and
`THIRD_PARTY_NOTICES.md` lists the file.

## The pin

`pack.js` pins upstream commit `89e83a74014617ffbe79a56d83d14d054cd11417` and
the sha256 of each file it packs, all under `tests/draft2020-12/`:

| File | Groups | Tests | Read by |
| --- | --- | --- | --- |
| `const.json` | 17 | 54 | `tests/link/std_json_equal`, `drive.js` |
| `enum.json` | 16 | 53 | `tests/link/std_json_equal`, `drive.js` |
| `uniqueItems.json` | 6 | 69 | `tests/link/std_json_equal`, `drive.js` |
| `multipleOf.json` | 5 | 11 | `tests/link/std_json_number`, `drive.js` |
| `minimum.json` | 2 | 11 | `tests/link/std_json_number`, `drive.js` |
| `maximum.json` | 2 | 8 | `tests/link/std_json_number`, `drive.js` |
| `exclusiveMinimum.json` | 1 | 4 | `tests/link/std_json_number`, `drive.js` |
| `exclusiveMaximum.json` | 1 | 4 | `tests/link/std_json_number`, `drive.js` |
| `minLength.json` | 2 | 7 | `drive.js` |
| `maxLength.json` | 2 | 7 | `drive.js` |
| `pattern.json` | 3 | 12 | `drive.js` |
| `minItems.json` | 2 | 6 | `drive.js` |
| `maxItems.json` | 2 | 6 | `drive.js` |
| `minProperties.json` | 2 | 10 | `drive.js` |
| `maxProperties.json` | 3 | 10 | `drive.js` |
| `optional/bignum.json` | 7 | 9 | `tests/link/std_json_number`, `drive.js` |
| `optional/float-overflow.json` | 1 | 1 | `tests/link/std_json_number`, `drive.js` |
| `optional/format/json-pointer.json` | 1 | 40 | `tests/link/std_json_pointer` |
| `optional/format/relative-json-pointer.json` | 1 | 26 | `tests/link/std_json_pointer` |

That is 76 groups and 348 tests. The table's link tests run every test of the
files they read; `std/` has no helper for the seven files only `drive.js` reads.

## The format

UTF-8 text, one record per line, `\n` line ends. The first five lines start
with `#` and are the header: the notice, the source pin, the group count and a
sha256 of the record lines, and two lines describing this format. Every other
line is one test group:

```
<file> <group>
```

- `file` is the file's path under `tests/draft2020-12/` without `.json`
  (`const`, `optional/format/json-pointer`).
- `group` is the group's JSON object, `{"description", "schema", "tests"}`,
  exactly as upstream writes it but for the whitespace between tokens, which
  is dropped. Nothing else changes: a number keeps its spelling (`1.0`,
  `1e308`, `-0.0`), which a `JSON.parse` round trip would lose and which these
  tests are about.

Groups are in the table's file order, then upstream's.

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
node tests/json-schema-suite/pack.js            # clone the pin into build/json-schema-suite (or reuse it) and rewrite cases.txt
node tests/json-schema-suite/pack.js --check    # verify cases.txt; nothing is fetched or written
```

`--check` checks the header, the group count, each record's shape and the
body against its sha256, and when the cached checkout is at the pinned commit
it also repacks that and compares byte for byte. To move the pin, change `COMMIT`, the
file hashes and `GROUP_COUNT` in `pack.js`, repack, and update the counts in
the table, the link tests, the design note and `THIRD_PARTY_NOTICES.md`, and
rewrite `left-out.txt`.
