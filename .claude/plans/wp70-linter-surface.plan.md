---
name: WP70 — the surface a Spectral-compatible linter asks for
overview: A JSON/YAML linter written in Nish takes Spectral's inputs and reports what Spectral reports, vacuum's behaviour an option where cheap. The language needs nothing new; std needs JSON ranges checked against jsonc-parser, jsonc-parser's recovery, YAML loaded as Spectral loads it, UTF-16 columns, Unicode collation, and globs in fast-glob's and minimatch's dialects. nish/regex stays as it is; the linter rewrites and reports instead.
spec: docs/wp70-linter-surface.md
priority: 100
labels: [ready]
issue: 2039
stages:
  - id: s1-json-ranges
    title: WP70 S1 — JSON ranges checked against jsonc-parser
    goal: Every value and key range JsonDocument.parseRanged records equals the offset and length jsonc-parser 2.2 gives the same node, driven as @stoplight/json drives it, in UTF-16 units; a difference is fixed or recorded with its reason.
    verification: node tests/run.js json && npm run check && npm run lint && node scripts/gen-reference.mjs --check
    issue: 2040
    todos:
      - id: s1-reference
        content: Add the scripts/ generator that runs jsonc-parser 2.2 in a scratch directory and commits its ranges as fixtures — see WP70 S1
        status: completed
      - id: s1-differential
        content: Add the range differential over valid documents (every value kind, nesting, whitespace, escapes, non-ASCII and astral text) — see WP70 S1
        status: completed
      - id: s1-fixes
        content: Fix each differing range in std/json-value.ts parseRanged or record why no finding lands there; regenerate pinned std/json-value.ts LINE:COL references — see WP70 S1
        status: completed
  - id: s2-json-recovery
    title: WP70 S2 — jsonc-parser's recovery, as @stoplight/json drives it
    goal: nish/json-recover, run only on a document parseRanged refuses, answers jsonc-parser 2.2's errors at the same offsets and lengths and @stoplight/json's partial tree, accepts comments as an option, reports duplicate keys at the repeated key with the last value at the first position, and stops at a caller-set depth of at most 64 with an error.
    verification: node tests/run.js json && node tests/run.js std-panics && node tests/run.js instruction-coverage && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && npm run check && npm run lint && node scripts/gen-reference.mjs --check && node scripts/security-scope.mjs
    issue: 2041
    after: [s1-json-ranges]
    todos:
      - id: s2-reader
        content: Add std/json-recover.ts building a JsonDocument with ranges, one error code per jsonc ParseErrorCode, depth default and maximum 64 — see WP70 S2
        status: pending
      - id: s2-differential
        content: Add the broken-document corpus and the differential against jsonc-parser 2.2 fixtures driven as @stoplight/json drives it — see WP70 S2
        status: pending
      - id: s2-module
        content: Register the module in src/checker/std-modules.ts, add its counted bench and its fuzz target with seeds, and regenerate the goldens — see How the stages share files
        status: pending
      - id: s2-docs
        content: Add the std/README row, doc comments, the reference page and route, and the guide section — see WP70 S2
        status: pending
      - id: s2-security
        content: Add the reader to docs/security/json.md's scope with its findings, and update its docs/security/README.md row — see WP70 S2
        status: pending
  - id: s3-yaml
    title: WP70 S3 — YAML as Spectral loads it
    goal: Two YamlJsonLoader options, non-finite numbers that load with JavaScript's comparisons and equality, and non-string keys spelled as String() of their resolved value, both off by default, the source-text spelling staying the default.
    verification: node tests/run.js yaml && node tests/run.js json && node tests/run.js std-panics && node tests/run.js instruction-coverage && node scripts/security-scope.mjs && npm run check && npm run lint && node scripts/gen-reference.mjs --check
    issue: 2042
    after: [s1-json-ranges]
    todos:
      - id: s3-nonfinite
        content: Add the non-finite option and what isI64, isIntegral, jsonEqual, jsonNumberCompare, JsonWriter and YamlWriter answer for it — see WP70 S3
        status: pending
      - id: s3-keys
        content: Add the resolved-key option, big integers exact — see WP70 S3
        status: pending
      - id: s3-docs
        content: Update the guide's Loading YAML into a JsonDocument section, std/README rows and the regenerated reference pages; regenerate pinned std/yaml-json.ts and std/json-*.ts LINE:COL references; add the two option paths to docs/security/yaml.md's scope and move its anchors — see WP70 S3
        status: pending
  - id: s4-columns
    title: WP70 S4 — zero-based lines and UTF-16 columns
    goal: YamlLineIndex answers line0, utf16Column and utf16Column0, each no costlier than column, the same natively and under Node, refusing offsets outside the text as column does.
    verification: node tests/run.js yaml && node tests/run.js std_text && npm run check && npm run lint && node scripts/gen-reference.mjs --check
    issue: 2043
    todos:
      - id: s4-index
        content: Add line0, utf16Column and utf16Column0 to std/yaml-lines.ts with tests for astral characters, CR LF, lone CR, offsets past the end and inside a UTF-8 sequence — see WP70 S4
        status: completed
      - id: s4-docs
        content: Regenerate docs/reference/yaml-lines.md and update the guide's nish/yaml section — see WP70 S4
        status: completed
  - id: s5-collate
    title: WP70 S5 — std/collate.ts, Unicode collation
    goal: A nish/collate module with one function, collateCompare, equal to Node's localeCompare(b, "en") under the ci.yml Node, invalid UTF-8 read as U+FFFD, its tables generated by a pinned script.
    verification: node tests/run.js collate && node tests/run.js std-panics && node tests/run.js instruction-coverage && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && npm run check && npm run lint && node scripts/gen-reference.mjs --check
    issue: 2044
    todos:
      - id: s5-tables
        content: Add the table generator with a pinned CLDR release and hash, the ASCII fast path, the allocation rule the decision settles, and pin the size a program that calls collateCompare carries — see WP70 S5
        status: completed
      - id: s5-tests
        content: Pass CollationTest_CLDR_NON_IGNORABLE, add the Node differential as fixtures generated under the ci.yml Node, and the invalid UTF-8 tests (U+FFFD order, no panic) — see WP70 S5
        status: completed
      - id: s5-module
        content: Register the module in src/checker/std-modules.ts, add its counted bench and its fuzz target with seeds, and regenerate the goldens — see How the stages share files
        status: completed
      - id: s5-docs
        content: Add the std/README row, reference page, guide section, a pointer from the strings guide, and the CLDR licence in THIRD_PARTY_NOTICES.md — see WP70 S5
        status: completed
  - id: s6-glob
    title: WP70 S6 — std/glob.ts, fast-glob's and minimatch's dialects
    goal: A nish/glob module that compiles a pattern once in fast-glob 3.2's or minimatch 3's dialect, matches in time linear in the path, and expands under fs.read only in readdirSync walk order without looping on a symlink cycle.
    verification: node tests/run.js glob && node tests/run.js std-panics && node tests/run.js instruction-coverage && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && npm run check && npm run lint && node scripts/gen-reference.mjs --check
    issue: 2045
    todos:
      - id: s6-matcher
        content: Add the matcher in both dialects, braces as alternation, ranges as numeric tests, and the compile-size cap with its test — see WP70 S6
        status: pending
      - id: s6-differential
        content: Add the pattern corpus and generated tree, and the differentials against fast-glob 3.2.12 and minimatch 3.1 fixtures — see WP70 S6
        status: pending
      - id: s6-expand
        content: Add expansion in walk order with the literal-file shortcut, and its capability test — see WP70 S6
        status: pending
      - id: s6-module
        content: Register the module in src/checker/std-modules.ts, add its counted bench and its fuzz target with seeds, and regenerate the goldens — see How the stages share files
        status: pending
      - id: s6-docs
        content: Add the std/README row, reference page, guide section, and docs/security/glob.md with its index row — see WP70 S6
        status: pending
---

# WP70 — the surface a Spectral-compatible linter asks for (plan)

## Context

A JSON/YAML style-guide linter is being written in Nish with Spectral's inputs and Spectral's output; where vacuum differs, vacuum's behaviour is an option where it costs little. The language needs nothing new; `std/` does. The [design note](../../docs/wp70-linter-surface.md) records each gap, what the reference tools do at pinned commits, and what to build. JSON Schema at run time is [WP69](../../docs/wp69-json-schema-runtime.md); regex is not planned ([§7](../../docs/wp70-linter-surface.md#7-regex-lookaround-backreferences-and-annex-b-not-planned)). S1 comes before S2 and S3, which both follow it into `std/json-value.ts`; S4, S5 and S6 depend on nothing here, and none waits on WP69. Each stage lands in its own PR, which closes its issue.

## How the stages share files

S1 (#3631), S4 (#3630) and S5 (#3652) have merged. The second run builds the other three at once: S2, S3 and S6, which takes over PR #3670. S6 merges when it is ready; S3 merges after S2, because both add to `docs/security/json.md`'s anchors and the guide. PR #3763 (WP68) also edits a few lines of `std/json.ts` and `std/yaml-json.ts`; S3 merges `main` if it lands first.

**Shared (append-only):** `tests/run.js`, `tests/nish-cmp.js`, `bench/run.mjs`, `scripts/old-idioms.txt`, `scripts/rfc-unspecified.txt`, `THIRD_PARTY_NOTICES.md`, `docs/BENCHMARKS.md`

**Shared by section:** a stage may edit these files, but only the part named; a conflict keeps both sides.

- `std/README.md`, `bench/README.md`: the row of the module it adds or changes. `bench/instructions.json`: the rows it adds or moves, as CLAUDE.md allows.
- `docs/guide/using-nish/standard-library.md`: the section and module-table row of the module it adds or changes.
- `src/checker/std-modules.ts`: its own module's name in the one list of `std/` modules.
- `docs/wp70-linter-surface.md`: its own numbered section, and anchors to lines it moved.
- `docs/security/json.md` (S1, S2, S3), `docs/security/yaml.md` (S3, S4): its own findings and scope rows, and anchors to lines it moved. `docs/security/README.md`: the row of each record it changes.

**Generated**, rewritten by their scripts and never merged by hand: `docs/reference/**`, `scalar.config.json`, `tests/self/goldens/checked/**`, `docs/wp48-layout-survey.txt`, `docs/IR_COOKBOOK.md`, `docs/site/break/**`, `examples/break-web/help.ts`.

**A new module (S2, S5, S6) lands with a counted bench.** `tests/run.js`'s `instruction-coverage` check fails on a `std/` module no `node bench/run.mjs --instructions` program reaches, and `EXEMPT_LINES` is never raised: add `bench/std-<module>.ts`, its row in `bench/run.mjs` and `bench/instructions.json`, and its line in `bench/README.md`. It also adds its name to `src/checker/std-modules.ts`, which is a change to `src/`: rebuild, regenerate the goldens, and run `node tests/run.js performance`, `WASI_SYSROOT=/usr node tests/run.js wasi`, `node tests/run.js std-panics` and `node tests/run.js instruction-coverage` before pushing. A new fuzz target needs at least one committed seed in `tests/fuzz/corpus/<target>/`, or its check fails.

## WP70 S1 — JSON ranges checked against jsonc-parser

Spec: [§1](../../docs/wp70-linter-surface.md#1-json-with-source-ranges-s1), table row 2.

**Owns:** `std/json-value.ts`, `scripts/gen-json-ranges*` (new), `tests/json-ranges/**` (new), `tests/link/std_json_value/**`, `tests/link/std_json_value_ranges*/**`, `tests/link/json_s3_no_panic/expected.panics`, `tests/link/std_json_proven_stores/expected.panics`, `docs/wp62-json-schema-classes.md` (its `std/json-value.ts:LINE` anchors only)

**Order:** starts at once.

**What exists.** `JsonDocument.parseRanged` and `parseTextRanged` (`std/json-value.ts`) record each value's byte range and each member key's, quotes included, in the same pass as `parse`; their cost is in `docs/BENCHMARKS.md` (4.1% to 10.4% more instructions). Offsets are UTF-8 bytes natively and UTF-16 units under Node. `tests/link/std_json_value_ranges` checks each range against the bytes it covers. Nothing checks them against jsonc-parser, whose visitor builds the tree a Spectral finding lands on (`@stoplight/json` `src/parseWithPointers.ts:89` to `:218`).

**Build** a differential: every value's and key's range from `parseRanged` against the offset and length jsonc-parser 2.2 gives the same node, driven through `visit` as `@stoplight/json` drives it, over valid documents with every value kind, nesting, whitespace, escapes, and non-ASCII and astral text, compared in UTF-16 units. A range that differs is fixed in `parseRanged`, or recorded in the test's list of known differences with the reason when no finding is placed at that node; an entry on that list that no longer differs fails the check too, so the list only holds live differences.

**Done:** the differential passes in `node tests/run.js json`, and fails when `parseRanged` is mutated to leave the opening quote out of `keyStart` (run once with that mutant before citing it). A fixture with no ranges fails the check, so an empty generator run cannot pass.

**Duties.** No new module. A fix that moves lines in `std/json-value.ts` regenerates every pinned `std/json-value.ts:LINE:COL` (`tests/link/*/expected.caps.json`, `tests/wordings/*.err`, `docs/reference/diagnostics/`) and `docs/reference/json-value.md`. The guide's `nish/json-value` section in `docs/guide/using-nish/standard-library.md` changes only if a range a user sees changes. Security: `parseRanged` is already in `docs/security/json.md`'s scope (JSON-10); a code change updates that record's anchors, and no new record is needed.

### Decided

**The reference tools enter the tests as generated fixtures** (shared with S2 and S6). A script under `scripts/` installs the pinned versions (jsonc-parser 2.2 here; fast-glob 3.2.12 and minimatch 3.1 for S6) in a scratch directory, runs them over the corpus and commits the expected outputs; `tests/run.js` reads the fixtures, so CI and every install carry no new dependency. A version bump is a rerun of the script. Not chosen: pinned devDependencies run live.

## WP70 S2 — jsonc-parser's recovery, as @stoplight/json drives it

Spec: [§2](../../docs/wp70-linter-surface.md#2-json-error-recovery-as-spectral-sees-it-s2), table row 3. Needs S1's ranges checked first.

**Owns:** `std/json-recover.ts` (new), `scripts/gen-json-recover*` (new), `tests/json-recover/**` (new), `tests/link/std_json_recover*/**` (new), `tests/fuzz/targets/json-recover*` (new), `tests/fuzz/corpus/json-recover*/**` (new), `tests/fuzz/regressions/json-recover*/**` (new), `bench/std-json-recover*` (new)

**Order:** starts when S1 has merged.

**What Spectral does.** It parses JSON with `@stoplight/json`'s `parseWithPointers` and `{ ignoreDuplicateKeys: false, preserveKeyOrder: true }` over jsonc-parser 2.2. Every syntax error is a diagnostic with jsonc's `ParseErrorCode` and name, and the rules run over the recovered tree. Comments are accepted silently; a trailing comma is still an error. A duplicate key is `DuplicateKey`, code 20, at the repeated key's range. A member whose value could not be read is left out of the data. Under `preserveKeyOrder` a repeated key moves to the end of the key order (`swapKey`). `JsonTokenizer` is strict, its first error is sticky, and it has no comments.

**Build** `std/json-recover.ts` (`nish/json-recover`), a recovering reader that builds a `JsonDocument` with `setRange` and `setKeyRange`, leaving the audited strict `JsonTokenizer` and parse loops untouched. Valid JSON stays on the strict path: the linter calls `parseRanged` first and runs the recovering reader only on a document it refuses, as mjst's linter takes `JSON.parse` first and builds a jsonc-parser tree only for a rejected document (`packages/lint/src/parsers/json.ts`), so a valid document pays nothing for recovery. The reader answers:
- the list of errors jsonc-parser 2.2 reports for the same text, at the same offsets and lengths, with codes of its own, one per jsonc `ParseErrorCode`, so the linter maps each to jsonc's name;
- the same partial tree `@stoplight/json` builds, members without a value left out;
- comments accepted and skipped, as an option the caller turns on;
- duplicate keys reported at the repeated key's range, the last value kept at the key's first position, as `parseRanged` keeps it under `JSON_VALUE_DUPLICATE_LAST`, so both paths give one tree;
- a nesting-depth limit the caller sets, default and maximum 64 (`JSON_WRITER_MAX_DEPTH`), reported as an error, never a stack overflow.

**How it stores members.** The public `set` scans the object's slots for the key on every call (`findKey`, `std/json-value.ts`), so an object of n members built through it costs n² on text an attacker writes. The reader stores members as `std/yaml-json.ts` does, through the `@internal` `storeText` and `append`, and does its own duplicate check with a hashed or sorted pass, never a scan per member. `append` skips the check that keeps a tree finite, so the reader appends only a value it has just built and not yet attached. The document's own duplicate pass (`repeat`, `private`) belongs to its parse loop; the reader does not call it.

**Done:** a differential against jsonc-parser 2.2, driven as `@stoplight/json` drives it, over valid and broken documents (truncations, stray and trailing commas, comments, bad escapes, lone surrogates, deep nesting, duplicate keys), errors and tree both compared. It fails when the recovery is mutated to stop at the first error, and a depth test fails when the depth check is removed (the reader then overflows the stack or passes the limit). A broken document holding one object of 100,000 distinct keys, and one of 100,000 repeats of a key, each read inside a stated time bound; the check fails when the duplicate check scans per member. The fuzz target replays a committed seed corpus.

**Duties.** The module lands with no panic site: it gets no row in `tests/std-panics.json`, whose `std-panics` section fails a new module on its first site. Its doc comment cites no RFC it does not implement: if it names RFC 8259, `scripts/rfc-unspecified.txt` gets a `std/json-recover.ts RFC8259 cites: <reason>` line (the reader takes jsonc-parser's dialect, not RFC 8259's), or `node scripts/rfc-specs.mjs` in `npm run lint` fails. A `std/README.md` row; a doc comment with `@param` and `@returns` on every public declaration; `docs/reference/json-recover.md` and its route, written by `node scripts/gen-reference.mjs`; a `## nish/json-recover` section in `docs/guide/using-nish/standard-library.md` and its row in the module table there. Security: **yes**. It is a new scanner over untrusted text: it lands in `docs/security/json.md`'s scope with its findings (depth, recovery loops that must terminate, comment and surrogate handling), each fixed with a before/after test or recorded open, and the record's row in `docs/security/README.md` moves with its counts. `scripts/security-scope.mjs` does not enforce this for `std/json-*`; the record does.

### Decided

- **A new module, `nish/json-recover`,** not a mode in `JsonTokenizer` or `JsonDocument`, so no strict caller's audited path gains recovery branches.
- **Depth: caller-set, default and maximum 64,** the writer's cap. A document deeper than 64 is a reported error that Spectral does not give (and mjst's linter allows to 1,000, `packages/lint/src/parsers/depth.ts`); the module's docs and its test record the divergence. Not chosen: raising the writer's cap, which re-audits its recursion.
- **A repeated key stays at its first position** with the last value, as `JSON.parse`, mjst's linter and `JSON_VALUE_DUPLICATE_LAST` keep it, chosen for one tree on both paths: the strict parse already moves the last value to the first member and marks the repeat gone (`std/json-value.ts`, `repeat`), and in the reader's own duplicate pass keeping the first position costs the same as keeping the last. Spectral's `preserveKeyOrder` moves the key to the end (`swapKey`); a rule that walks keys in order can differ from Spectral's on such a document, and the module's docs record it.
- **jsonc-parser 2.2 enters the tests as generated fixtures,** as S1 settles.

## WP70 S3 — YAML as Spectral loads it

Spec: [§3](../../docs/wp70-linter-surface.md#3-yaml-as-spectral-loads-it-s3), table row 4.

**Owns:** `std/yaml-json.ts`, `std/yaml-write.ts`, `std/json-value.ts`, `std/json-equal.ts`, `std/json-number.ts`, `std/json.ts`, `tests/link/std_yaml_json*/**`, `tests/link/std_yaml_write*/**`, `tests/link/std_json_value*/**`, `tests/link/std_json_number*/**`, `tests/link/std_json_equal*/**`, `tests/link/std_json_writer*/**`, `tests/link/json_s3_no_panic/expected.panics`, `tests/link/std_json_proven_stores/expected.panics`, `bench/std-yaml-json*`, and the `LINE` anchors of the files above in `docs/wp61-json-typed-checks.md`, `docs/wp62-json-schema-classes.md` and `docs/wp68-shared-libraries.md`

**Order:** starts at once, S1 and S4 having merged; merges after S2, whose record cites lines it moves.

**What differs.** Spectral loads `.inf`, `-.inf` and `.nan` as the numbers `Infinity`, `-Infinity` and `NaN`; `YamlJsonLoader` fails the whole document with `YAML_JSON_ERR_NOT_FINITE`. Spectral spells a non-string key as `String()` of its resolved value (`0x10:` is `"16"`, `1.0:` is `"1"`, `~:` is `"null"`); the loader keeps the source text, as vacuum does (go-yaml's `node.Value`), so both spellings have a user.

**Build** two `YamlJsonLoader` options, each off by default:
- **Non-finite numbers load.** A non-finite scalar becomes a number value whose `f64` read is ±Infinity or NaN, with an `isFinite` query on the document. `isI64` and `isIntegral` are false; `-Infinity` sorts below every number and `Infinity` above; NaN fails every comparison, so neither `minimum` nor `maximum` passes for it; NaN equals nothing, itself included, for `const`, `enum` and `uniqueItems`, and `Infinity` equals `Infinity`. `JsonWriter` and `stringify` write `null`, as `JSON.stringify` does. `YamlWriter` writes `numberText` as it stands today (`std/yaml-write.ts`), so for these values it writes `.inf`, `-.inf` and `.nan`, which the option loads back. A value copied through an alias or a `<<` merge keeps its anchor's range.
- **Keys spelled as resolved.** A non-string scalar key is spelled as JavaScript's `String()` of the value the core schema resolves it to; a big integer exactly, as `@stoplight/yaml` keeps it as a `bigint`.

Spectral's parse diagnostics (`YAMLIncompatibleValue`, `duplicate key`) stay in the linter, read from `YamlStream`'s scalar types and `uniqueKeys` diagnostics, which exist.

**Done:** tests in `node tests/run.js yaml` and `json` for each answer above, natively and under Node, and every existing caller unchanged with both options off. Each answer's test fails under its mutant: `isI64` true for `Infinity`, NaN equal to itself in `jsonEqual`, `JsonWriter` writing `Infinity`, `YamlWriter` writing `Infinity`, and a resolved key spelled from its source text (`0x10:` read as `"0x10"`).

**Duties.** No new module. Regenerate `docs/reference/yaml-json.md` and the reference pages of the number helpers whose doc comments change; update the guide's "Loading YAML into a JsonDocument" section in `docs/guide/using-nish/standard-library.md` and the `std/README.md` rows; regenerate every pinned `std/yaml-json.ts:LINE:COL` and `std/json-*.ts:LINE:COL`. Security: no new record, but `docs/security/yaml.md` exists and scopes `std/yaml-json.ts` (`buildScalar`, `storeKey`, `storeJsonNumber` among others), so the stage adds the two option paths to that record's scope with any finding (a big-integer key's spelled length against the loader's text limits), moves its `std/yaml-json.ts:LINE` anchors, and updates its row in `docs/security/README.md` if a count changes. The YAML parser (`std/yaml.ts`) is unchanged.

### Decided

**The default key spelling stays the source text,** vacuum's and today's, so every existing caller is unchanged; Spectral's resolved spelling is the option the linter turns on (mjst's linter spells keys resolved, `String(v)`, in `packages/yaml/src/parse-document.ts`). Not chosen: flipping the default.

## WP70 S4 — zero-based lines and UTF-16 columns

Spec: [§4](../../docs/wp70-linter-surface.md#4-zero-based-lines-and-utf-16-columns-s4), table row 5.

**Owns:** `std/yaml-lines.ts`, `std/text.ts`, `tests/link/std_yaml/**`, `tests/link/std_yaml_lines*/**` (new), `tests/link/std_text*/**`, and the pins of `std/text.ts` lines in `docs/reference/diagnostics/nl2xxx.md`, `docs/security/release.md`, `tests/link/caps_package_named_nish/expected.caps.json`, `tests/link/no_panic_default/expected.json` and `tests/wordings/nl2458_deny_panics_call.err`

**Order:** starts at once.

**What differs.** Spectral's ranges are zero-based lines and characters, a character being a UTF-16 code unit (jsonc-parser's `startCharacter`; `@stoplight/yaml`'s line map over a JavaScript string). `YamlLineIndex` (`std/yaml-lines.ts`) answers a 1-based `line` and a 1-based `column` that counts every byte that is not a UTF-8 continuation byte, or `byteColumn`. They differ on a line with a character outside the Basic Multilingual Plane: one character, two UTF-16 units.

**Build** `line0(offset)`, `utf16Column(offset)` (1-based, beside `column`) and `utf16Column0(offset)` on `YamlLineIndex`, each no costlier than `column`, answering the same natively (counting from UTF-8 bytes) and under Node (where offsets are already UTF-16 units). The index keeps its module and name; it serves `parseRanged`'s ranges too.

`utf16Column` and `utf16Column0` answer `Result<i32, string>` with `Err` outside `[0, length]`, as `column` and `byteColumn` do; `line0` clamps as `line` does. The host test is the one `std/text.ts` already makes (`textUnitsAreBytes`, exported or moved for this, never a second copy): under Node the answer is `offset - lineStart` (plus one for the 1-based form), natively it counts the bytes that are not continuation bytes and adds one for each 4-byte lead (`>= 0xF0`).

**Done:** tests with astral characters, CR LF, a lone CR, an offset past the end (`Err`, and `line0` clamped) and an offset inside a UTF-8 sequence, natively and under Node. The astral test fails when the native path counts a 4-byte character as one unit, and the Node test fails when the Node path skips units `0x80` to `0xBF` as `column` does.

**Duties.** No new module. WP105 S3 (#3155) also edits a doc comment in `std/text.ts`: whichever lands second regenerates the `std/text.ts:LINE:COL` pins from the compiler's output. Doc comments with `@param` and `@returns`, `docs/reference/yaml-lines.md` regenerated, and the guide's `nish/yaml` section updated where it names `line` and `column`. Security: no record; the accessors read only the index's own text, bounded by the offset's line, and refuse offsets outside it (`line0` clamps, as `line` does). The plan's "no costlier than `column`" is a code-shape claim (one line search, one scan of the line's prefix); no check measures it.

### Decided

**The names are `line0`, `utf16Column` and `utf16Column0`,** the design note's sketch, beside the existing `line` and `column`. A caller that needs both a line and its column, as mjst's `positionAt` answers them in one call (`packages/lint/src/parsers/lines.ts`), reads `line0` once and counts from `lineStart`, so one position costs one line search. Not chosen: one call answering a `{ line, character }` object, which allocates per position.

## WP70 S5 — std/collate.ts, Unicode collation

Spec: [§5](../../docs/wp70-linter-surface.md#5-string-order-collation-s5), table row 6.

**Owns:** `std/collate*` (new), `scripts/gen-collate*` (new), `tests/collate/**` (new), `tests/link/std_collate*/**` (new), `tests/fuzz/targets/collate*` (new), `tests/fuzz/corpus/collate*/**` (new), `tests/fuzz/regressions/collate*/**` (new), `bench/std-collate*` (new), `docs/guide/language/types.md`, `docs/guide/language/arrays-and-strings.md`

**Order:** starts at once.

**What differs.** Spectral's `alphabetical` compares with `a.localeCompare(b)` in the machine's locale; vacuum compares Go strings (byte order, every capital before every lowercase letter), and in `OpenLintV1Draft` mode uses `collate.New(language.English)`. Nish has no string order: `<` refuses strings, and a `charCodeAt` loop reads bytes natively and UTF-16 units under Node.

**Build** `std/collate.ts` (`nish/collate`) with one function, `collateCompare(a, b)`: the Unicode Collation Algorithm with CLDR's root collation, tertiary strength, non-ignorable, which Node with full ICU answers for `a.localeCompare(b, "en")`; the locale is pinned, so output never depends on the machine. Invalid UTF-8 reads as U+FFFD per maximal subpart, as `TextDecoder` does, in the same pass that decodes, so a native string sorts as its Node decoding does.

The tables come from a script with a pinned CLDR release and hash, as `scripts/gen-regex-unicode.mjs` does; the release is the one in the ICU of the Node `.github/workflows/ci.yml` pins, so a Node bump there regenerates the tables. All-ASCII strings take a fast path. A program that never calls `collateCompare` carries no table; the stage records how much one that does carries, and a `tests/run.js` check whose name contains `collate` pins that size as a ceiling, so a growth fails it. What a comparison may allocate is under Decided.

**Done:** CLDR's `CollationTest_CLDR_NON_IGNORABLE.txt` passes; a differential against Node's `localeCompare(b, "en")` over generated strings agrees, as generated fixtures (S1): the generator runs under the Node `.github/workflows/ci.yml` pins and refuses when `process.versions.cldr` differs from the tables' pinned release, so the check never reads the test machine's ICU. A development container's Node may be another version (22 in the cloud image, against 26.13.1 in `ci.yml`): fetch the pinned one to generate, never repoint the pin. Invalid UTF-8 sorts as its U+FFFD decoding and neither panics nor recurses. The fixtures include mixed-case ASCII pairs (`"a"` against `"B"`), so a fast path that compares ASCII bytes fails the differential. Every check's name contains `collate`, so `node tests/run.js collate` selects them; a run that selects none is not the evidence.

**Duties.** New module: a `std/README.md` row; doc comments with `@param` and `@returns`; `docs/reference/collate.md` and its route via `node scripts/gen-reference.mjs`; a `## nish/collate` section and module-table row in `docs/guide/using-nish/standard-library.md`; a pointer from `docs/guide/language/types.md` where it says strings compare by content with `===`, and from the sort comparator in `docs/guide/language/arrays-and-strings.md` (no guide page says `<` refuses strings). No row in `tests/std-panics.json`: the module lands with no panic site, or that section fails it. The CLDR data's licence (Unicode License v3) goes in `THIRD_PARTY_NOTICES.md` per `.claude/licensing.md`. Security: no record. It reads no network, terminal or other process, and is outside `scripts/security-scope.mjs`'s surface; the invalid-UTF-8 tests pin that hostile strings never panic.

### Decided

- **Only `collateCompare` ships;** there is no `compareCodePoints`. vacuum's default byte order is not offered, and its `OpenLintV1Draft` English collation is served by `collateCompare`, exact up to the CLDR version difference between Go's `x/text` and Node's ICU, which the docs record. mjst's linter likewise compares with bare `localeCompare` after its numeric check (`packages/lint/src/functions/alphabetical.ts`); the numeric check stays the linter's.
- **Invalid UTF-8 reads as U+FFFD** per maximal subpart, as `TextDecoder` does: one decoding pass, and the Node differential can test it. Not chosen: raw bytes ordered after valid text, which no Node answer pins.
- **The common path allocates nothing** (the owner, 2026-12-21, on #2044). `collateCompare` walks both strings' collation elements in step with no allocation on the ASCII path and on any string that needs no reordering and holds no contraction; only reordering or a contraction may allocate, and the doc comment names those cases. A `tests/run.js` check whose name contains `collate` fails when an allocation comes back on either path. One function's `.ll` cannot show which of its branches a string takes, so the ASCII loop and the common-path walk are functions of their own, the reordering and contraction path is a third, and the check reads the bodies of the first two, and of every function they call other than the third, for an allocation call. Not chosen: a sort key built for each side on every call, two allocations per compare in a sort that compares O(n log n) times.

## WP70 S6 — std/glob.ts, fast-glob's and minimatch's dialects

Spec: [§6](../../docs/wp70-linter-surface.md#6-globs-in-two-dialects-s6), table row 7.

**Owns:** `std/glob*` (new), `scripts/gen-glob*` (new), `tests/glob/**` (new), `tests/link/std_glob*/**` (new), `tests/fuzz/targets/glob*` (new), `tests/fuzz/corpus/glob*/**` (new), `tests/fuzz/regressions/glob*/**` (new), `bench/std-glob*` (new), `docs/security/glob.md` (new)

**Order:** starts at once, from PR #3670's branch, not from scratch.

**What is left on #3670.** (1) Merge `main` in and regenerate the generated files. (2) A review of the fix commit `8122138b3`, which answers round 1's two blocking findings: the `!./` inversion in `globCompile`, and a check that fails without the words cap inside `[...]`. (3) Measure why shard 1/9 was cancelled at the job's 25-minute limit: start with `scripts/old-idioms.mjs`, which is quadratic in the longest string literal of a file and was the cause on #3652; a slow check this PR adds is made faster, never skipped, and the job's limit is not raised. (4) Merge when review and CI pass.

**What Spectral does.** Document arguments are expanded by fast-glob 3.2.12 with `{ absolute: true, dot: true }`; an argument that names an existing file is taken literally; the list is deduplicated and sorted with `localeCompare`, so fast-glob's own order never reaches the output (`packages/cli/src/services/linter/utils/listFiles.ts:6` to `:9`, `:25`, `:37`, `:40`, `:81`). `overrides[].files` are matched by minimatch 3 with `matchBase: true`, so a pattern with no slash matches a base name in any directory; a trailing `#` and JSON Pointer is the linter's to split off. Nish has `readdirSync` and no glob.

**Build** `std/glob.ts` (`nish/glob`): a pattern compiled once and matched against paths in either dialect — `*`, `**`, `?`, `[...]` and `[!...]`, nested `{a,b}`, `{1..3}` where the dialect takes it, the extglobs `!(…)`, `?(…)`, `+(…)`, `*(…)` and `@(…)`, a leading `!`, backslash escapes, dotfiles as Spectral's options leave them (fast-glob's `dot: true`, minimatch's default) and minimatch's `matchBase`. Matching is linear in the path. Brace groups compile to alternation inside the matcher, never to a cartesian expansion (mjst's `packages/lint/src/core/glob.ts` records `'{a,b}'.repeat(22)` taking 40 s as an expansion). `{1..3}` compiles to a numeric range test, never to an alternation of its members. The compiled state sets are allocated once at compile, and a match allocates nothing, as `std/regex.ts` does with a reused `RegexMatch`. A pattern whose automaton passes a stated cap is refused at compile, as `REGEX_MAX_SLOT_TABLE` refuses one in `std/regex.ts` (REGEX-5); `!(…)` negation and nested braces are the cases that grow it, and the cap's test uses them. Expansion walks from the pattern's static prefix with `readdirSync`, never loops on a symlink cycle, and reaches only `fs.read`. It answers paths in walk order, deduplicated and never re-sorted: `readdirSync` already answers each directory sorted by bytes (`docs/LANGUAGE.md`), so the order is reproducible on every file system at no extra cost. An argument with no glob syntax that names an existing file is taken as it is without a walk, as Spectral (`listFiles.ts:25`) and mjst (`packages/cli/src/lint/run.ts`) do. A caller that wants Spectral's `localeCompare` order sorts with `collateCompare` (S5).

**Done:** differentials against fast-glob 3.2.12 and minimatch 3.1 over a generated directory tree and a pattern corpus, as generated fixtures (S1), and a capability test showing expansion needs only `fs.read`. Each limit has a check that fails without it: `'{a,b}'.repeat(22)` compiles and matches inside a stated time bound (fails if braces are expanded), a pattern past the cap is refused (fails if the cap is removed), a walk over a symlink cycle ends with a bounded wait (fails, by name, if the cycle guard is removed), and a pattern pair that reaches one file twice answers it once (fails if the dedupe is removed). Every check's name contains `glob`, so `node tests/run.js glob` selects them.

**Duties.** New module: a `std/README.md` row; doc comments with `@param` and `@returns`; `docs/reference/glob.md` and its route via `node scripts/gen-reference.mjs`; a `## nish/glob` section and module-table row in `docs/guide/using-nish/standard-library.md` that names the `fs.read` capability; a `tests/link` case with `expected.caps.json`; no row in `tests/std-panics.json` (the module lands with no panic site). Security: **yes**, a new `docs/security/glob.md` and its row in `docs/security/README.md`. Patterns come from rulesets a user did not write, so the record states the linear-time claim as `docs/security/regex.md` does, with the pattern-size and brace-expansion limits, and the walk's handling of symlink cycles and paths outside the root. `scripts/security-scope.mjs` does not require it; the record is this plan's duty.

### Decided

- **fast-glob 3.2.12 and minimatch 3.1 enter the tests as generated fixtures,** as S1 settles.
- **Listed differences are accepted** (owner, 2026-12-22): each one is listed with its reason, and a check fails on any difference not on the list.
- **#3670 is taken over by the second run** (owner, 2026-12-22).
- **Expansion answers walk order,** the order `readdirSync` gives each directory (bytes), with no sort of its own, as mjst's CLI passes fast-glob's order through unsorted; the linter re-sorts with `collateCompare` where it matches Spectral. Not chosen: a code point sort inside `nish/glob`, or `collateCompare` inside it, which would couple S6 to S5 and carry the collation tables into every program that globs.

## Acceptance criteria

Checked on `main` once every stage has merged. The first run settled 1 and 4 (met) and 5 (partial, accepted by the owner); the second run checks 2, 3, 6, 7 and 8. Criterion 8 failed on #3630's undeclared `text.ll` change, which #3756 declares in its own PR.

1. A Nish program that parses a valid JSON document with ranges reports, for every value and key, the offset and length jsonc-parser 2.2 reports in UTF-16 units; the committed differential covers every value kind and astral text, and any difference left is listed with its reason.
2. Given a broken JSON document (a missing comma, a missing value, an unclosed object, a comment, a trailing comma), `nish/json-recover` answers a tree plus every error with jsonc-parser's code, offset and length, where the strict parser answers one error; nesting past 64 is an error, not a crash.
3. With its two options on, `YamlJsonLoader` gives `.inf`, `-.inf` and `.nan` as numbers and spells the key `0x10:` as `"16"`; with them off, output is what it was before this plan. Writing a non-finite number gives `null`.
4. `YamlLineIndex` answers zero-based lines and UTF-16 columns that agree natively and under Node, on text with astral characters, CR LF and a lone CR.
5. `collateCompare` orders strings as Node 26.13.1's `localeCompare(b, "en")` does, passes CLDR's non-ignorable conformance file, never panics on invalid UTF-8, and allocates nothing on the ASCII and common paths.
6. `nish/glob` agrees with fast-glob 3.2.12 and minimatch 3.1 on the committed corpora, answers `'{a,b}'.repeat(22)` without expanding it, refuses a pattern past its cap, and finishes a walk over a symlink cycle, needing `fs.read` only.
7. Each new module and option is in the user guide and the reference with a working example, and `docs/security/` has a record of the two that read untrusted input (`nish/json-recover`, `nish/glob`).
8. A program that uses none of this compiles to the same IR as before, except where a stage's `tests/nish-cmp.js` entry declares the change.

## Out of scope

Regex lookaround, backreferences and Annex B ([§7](../../docs/wp70-linter-surface.md#7-regex-lookaround-backreferences-and-annex-b-not-planned)); what the design note's [§9](../../docs/wp70-linter-surface.md#9-not-planned) lists; the linter itself; JSON Schema at run time (WP69).
