# Security record: JSON — the tokenizer and the typed layer

The record of `nish/json-tokenizer`
(`std/json-tokenizer.ts`), the validating tokenizer a server runs over a body
it took from a peer. It says what the tokenizer refuses and with which code,
what it caps and where the cap is set, what it allocates, and the test that
pins each property. It is written with the code rather than after an audit, so
that the audit of the JSON layer starts from evidence. The typed layer that
decodes into a class (#573) has its own section, [The typed layer](#the-typed-layer),
with its own scope, anchors and findings, and so do [the dynamic tree](#the-dynamic-tree),
[the recovering reader](#the-recovering-reader), which reads a text the
others refuse, and [the schema validator](#the-schema-validator).

**Anchors.** Every `file:line` below is at `4411ea9`, the module's head in this
change, on top of `main` at `ce9d394`, except where a paragraph names another
commit: the bulk scans and `numberU64` (#597's tokenizer-scan stage) are
anchored at `2d9a369f`. The typed layer's section states its own anchors.

**Result.** Every one of JSONTestSuite's 95 `y_` files is accepted with the
token stream `JSON.parse` gives it, numbers bit for bit, and every one of its
188 `n_` files is refused. Nothing an input can hold panics, and no byte
outside the window is read: 20,000 seeded mutants of the corpus each end with
one verdict, alone, after a `reset` and inside a window padded with bytes that
would change the verdict if a read strayed.

Every limit has its own code, and each is checked before the work it bounds. A
reused tokenizer keeps the arena flat. One finding is open, one is accepted,
and JSON-3 is fixed by the typed layer, all Low; the typed layer's own findings
follow in its section, where JSON-13 (Medium) is fixed.

## Scope

| File | Functions |
| --- | --- |
| `std/json-tokenizer.ts` | `JsonLimits`; `JsonTokenizer`: `reset`, `next`, `skipValue`, `stringInto`, `stringLength`, `keyEquals`, `isInteger`, `numberI64`, `isU64`, `numberU64`, `isIntegral`, `numberF64`, and the scanners behind `next` (`value`, `key`, `open`, `close`, `literal`, `number`, `string`, `escapeCodePoint`, `integerScan`, `unsignedScan`, `numberSlow`); the helpers `jsonTokByteAt`, `jsonTokSkipBlank`, `jsonTokSkipDigits`, `jsonTokSkipPlain`, `jsonTokIsPlain`, `jsonTokHex4`, `jsonTokUtf8End`, `jsonTokUtf8Width`, `jsonTokUtf8Byte`, `jsonTokSigned`, `jsonTokPowerOfTen`, `jsonTokW64`, `jsonTokLeadingZeros`, `jsonTokEiselLemire`, `jsonTokPowerOfFive`, `jsonTokDigitsExceed` |
| `std/json-lines.ts` | `jsonLineSpans`, which finds each NDJSON record with `indexOfByte` and reads no byte outside the array (it compiles under `--deny-panics`, as a `jsonLinesCheck` caller does: `tests/link/std_json_lines_deny_panics`); `jsonLinesCheck`, which tokenizes each record inside its span with the default `JsonLimits`, so a record past 128 levels or 256 number bytes answers its limit's code: "Each record is held to the default JsonLimits" in `tests/link/par_json_lines` (`[0,-9,0,-11]`, which a raised `maxDepth` and `maxNumberBytes` turn to `[0,0,0,0]`), and a span outside the array answers `JSON_TOK_ERR_WINDOW` (`[-13]`) |
| `std/atoms/hex.ts` | `hexValue`, `hexCodeValue`: the hex digits of a `\u` escape, shared with the other parsers; not for secrets, because the table is indexed by the byte: code that decodes a key, a token or a signature keeps its own arithmetic |

Out of scope: `std/json.ts`'s `jsonField` and `jsonFields`, which read the
compiler's own `--json` lines and validate nothing by design, and its writer
(#571); `parseFloat` itself, which is the runtime's `strtod`. The typed layer
has its own scope, in [The typed layer](#the-typed-layer).

## Threat model

The attacker writes the body: every byte is theirs, and they choose its length
up to the caller's total limit. A win is a panic, a read outside the window,
memory or time the tokenizer spends beyond what the limits allow, a token
stream that differs from what another conforming parser reads (so that a
check made on one reading is bypassed on the other), or bytes handed to the
caller that are not valid UTF-8. The program driving the tokenizer is trusted:
it chooses the limits and the buffers, and a window outside its array is
answered with `JSON_TOK_ERR_WINDOW` rather than a panic.

## Findings

| Id | Severity | Where | Description | Disposition |
| --- | --- | --- | --- | --- |
| JSON-1 | Low | `std/json-tokenizer.ts:1529` (`keyEquals`), `:1395` (`stringInto`) | Neither is constant time: `keyEquals` stops at the first byte that differs, so its timing says how long a prefix of the name matched. A key is a field name the program wrote, not a secret, and a value read with `stringInto` is copied in full whatever it holds. | **Accepted.** A program that compares a secret it received in JSON (a token, a password) copies it out with `stringInto` and compares it with `timingSafeEqual` from `nish/crypto/ct`, as it would any secret. |
| JSON-2 | Low | `std/json-tokenizer.ts:367` (`JsonTokEnd`), `:827` (`reset`) | A window that ends within 64 bytes of 2^31 − 1 (past `JsonTokEnd`'s top) is refused with `JSON_TOK_ERR_WINDOW`, so that no offset the scanners add up (at most twelve past a position below the end) can overflow and panic. The guard's other arm, that `off + len` is summed in an `i64`, where it cannot overflow, before it is checked against `src.length`, is pinned by "WINDOW: an offset and a length of 2^31 - 1, refused without overflow" and "WINDOW: a length of 2^31 - 1 from 0": with a naive `off + len > src.length` the first panics with `attempt to add with overflow`. The ceiling arm itself is not reached by any test: a window passes the first test only inside its array, so ending past 2,147,483,583 takes an array of at least that many bytes. The language allows such a `u8[]` (`NISH_ARRAY_MAX` in `runtime/runtime.c` is 2^31 − 1 elements), but it is 2 GiB of memory on the host that runs the suite, which is the reason, not a limit of the language. | **Open.** The ceiling is one compare in `reset`; a test of it would allocate 2 GiB. |
| JSON-3 | Low | `std/json-tokenizer.ts:888` (`next`) | Duplicate keys are two keys. `{"a":1,"a":2}` tokenizes as both members, and which one a reader keeps decides what it sees: `JSON.parse` keeps the last, a reader that stops at the first match keeps the first, and two components that disagree are a check bypassed (the shape of request smuggling). | **Fixed for `jsonDecode` callers** (#573). The tokenizer itself is unchanged: it still reports what is there, and a program reading tokens itself still decides, as its module header says. `jsonDecode` refuses a duplicate of a field with `JSON_DECODE_DUPLICATE` before the second value is read, at every depth (`std/json-typed.ts`, `duplicateField`; [The typed layer](#the-typed-layer); "a duplicate key: code" and "nested: a duplicate key in an element" in `tests/link/std_json_typed`). The one exception is a key `ignoreUnknown` steps over, whose duplicates are not refused: that is JSON-4. |

## Fuzzing

Fuzzed by `tests/fuzz/targets/json-tokenizer.ts`, `tests/fuzz/targets/json-typed.ts`, `tests/fuzz/targets/json-value.ts` and `tests/fuzz/targets/json-recover.ts`.

| Target | What it drives | Executions |
| --- | --- | ---: |
| `json-tokenizer` | `JsonTokenizer` to its end over the window `[1, n)`, under default and tight `JsonLimits`, stepping into or `skipValue`-ing each container; every string read into a buffer of exactly `stringLength()` bytes and every number as an integer, an unsigned and an `f64` | 171,654,465 |
| `json-typed` | `jsonDecode` into three shapes (nested arrays of a class, optional and `\| null` fields with renamed keys, maps of maps), with and without `ignoreUnknown` and tight limits; a decoded value is encoded strict, decoded into a fresh value and encoded again to the same text | 84,899,689 |
| `json-value` | `JsonDocument.parse` with first- or last-wins duplicate keys and a 16-value cap, every reader of every value (a number's readers checked against each other), and the `stringify` round trip | 75,600,550 |
| `json-recover` | `JsonRecoverReader.read` with comments refused or accepted, and with `maxErrors` 4, `maxDepth` 3, a 16-value cap and a 32-byte `maxTotalBytes` each on or off; every error's name, range and order, every value's range inside its container's, every object's keys different, the same answer from a second read by the same reader and document, the strict parser's own tree and no error for a text it accepts, and an error for an ASCII text it refuses, half a surrogate pair, vertical tabs and form feeds aside | 1,600,117 |

The first three targets each ran for 30 minutes (`-max_total_time=1800`, one libFuzzer process on its own GitHub-hosted runner) in the scheduled `fuzz.yml` run of 2026-11-14 on commit `55fbb2d2`, starting from its seed corpus in `tests/fuzz/corpus/<target>/`, built with `-fsanitize=fuzzer,address,undefined` and run with libFuzzer's `-timeout=1 -rss_limit_mb=2048`; every panic, sanitizer report, timeout and OOM counts as a finding. **None found**: no crash, timeout or OOM (a target's own contract check fails by panicking, so it counts too). Their jobs in the three earlier `fuzz.yml` runs, on 2026-10-30 (started by hand), 10-31 and 11-07, also ended without a finding; each of those runs failed at the workflow level only because its `regex` job failed.

`json-recover` is newer than that run. It ran for three minutes, 60 seconds from each of the seeds 1, 2 and 3 in one development container, starting from its twelve seed inputs, with the same sanitizers and limits. No crash, timeout or OOM. The scheduled run takes it up with the others.

**The one regression input.** `tests/fuzz/regressions/json-typed/f64-infinity-decode` (99 bytes) is mode 1, the `Account` shape, whose `home.w` is `-0.99e91999`: an `f64` that decodes as an infinity. An infinity has no JSON spelling, and the default writer's `null` for it (`std/json.ts`) is not a number the decoder takes back, so the target writes strict and treats `JSON_WRITE_NON_FINITE` as the round trip's one allowed refusal (`roundTrip` in the target). The input is the harness's contract, not a finding in `std/`: decoding it is correct, and "fuzz: json-typed builds and replays its corpus and regressions without a crash" replays it on every PR, so a writer that stopped refusing an infinity, or a target that stopped allowing the refusal, fails there.

## Properties verified

Each property is pinned by a line of `tests/link/std_json_tokenizer`'s
`expected.out` (named below in quotes) unless another check is named, and fails
if it stops holding.

**Conformance** (`tests/json-suite/test-parsing.txt`, JSONTestSuite's
`test_parsing/` at `1ef36fa`): "JSONTestSuite: every y_ file is accepted",
"JSONTestSuite: every n_ file is refused", and "JSONTestSuite: every i_
verdict is the one i-verdicts.txt records", which holds each of the 35
implementation-defined files to the verdict and byte offset
`tests/json-suite/i-verdicts.txt` records, so a change shows up as a diff.

The `i_` files are read strictly: the ten number files are accepted (a huge
exponent is an infinity or zero, an integer past `i64` is read only as a
double); every lone or inverted surrogate escape, invalid UTF-8 sequence,
overlong form and code point past U+10FFFF is refused; UTF-16 input and a
byte-order mark are refused as syntax; and 500 nested arrays pass the default
depth of 128 and are refused at the 129th opener. The Node check holds every
`y_` file's token stream, strings as UTF-8 and numbers as `numberF64`'s bits,
to a walk of `JSON.parse`'s value.

**Depth bombs** (`std/json-tokenizer.ts:1010`, `open`): an opener past
`maxDepth` is refused with `JSON_TOK_ERR_DEPTH` at its byte, before anything is
pushed, and the depth stack is `maxDepth` bytes allocated once in the
constructor, so 100,000 openers cost the same as 129: "DEPTH: a bomb of
100,000 openers is refused at the limit", "DEPTH: 129 levels do not", "DEPTH:
128 levels fit the default". There is no recursion anywhere in the module, and
`skipValue` loops over `next`.

**Huge numbers** (`:1089`, `number`; `:1817`, `numberF64`; `:1618`,
`integerScan`): a number longer than `maxNumberBytes` (256 by default) is
refused with `JSON_TOK_ERR_NUMBER_LIMIT` ("NUMBER_LIMIT: 257 do not"); within
it, an exponent stops being added up at 100,000 and the text goes to
`parseFloat`, so `1e9999999999` is an infinity without overflow ("numberF64 of
an exponent past the cap"). `numberI64` answers only when `isInteger` holds,
whose overflow test accumulates negatively and so reaches −2^63 exactly
("isInteger(9223372036854775808)", "numberI64(-9223372036854775808)").

`numberF64` is correctly rounded: Clinger's fast path for a significand of
at most 2^53 and a decimal exponent within ±22, Eisel–Lemire (`:1414`,
`jsonTokEiselLemire`) for any other of at most 19 significant digits, and
`strtod` past 19 digits or the exponent cap ("numberF64(9007199254740993)
rounds to even", "numberF64(5e-324), the smallest subnormal", "numberF64 of 20
digits goes to parseFloat", "numberF64 just above half the smallest
subnormal", "numberF64(1.7976931348623159e308) rounds up to an infinity", and
the JSONTestSuite check's bitwise comparison).

Eisel–Lemire's run time is bounded per number whatever the text: two reads of
the power-of-five table, at most two 64×64-bit products whose high halves are
the `mulHigh` builtin (WP41: one multiply on x86-64 and AArch64, four 32-bit
limb products on wasm32, branching on neither operand), and a fixed number of
shifts, with no loop and no fallback,
since for 19 digits Mushtak and Lemire prove the extended product always
decides the rounding.

Its table index is `2 × (q + 342)` for a `q` already tested to lie in
[−342, 308], so at most 1301, and `jsonTokPowerOfFive` answers 0 rather than
reading anything past it. The table is generated, not transcribed: "json: the
power-of-five table in std/json-tokenizer.ts is what
scripts/gen-json-pow5.mjs generates" fails on a changed byte. Nothing new is
unbounded: the slow path is the `parseFloat` call it always was.

`numberU64` (at `2d9a369f`: `:1110`, and `:1122`, `unsignedScan`) answers
only when `isU64` holds: digits alone, with no minus sign, `-0` included, and
at most 20 of them. RFC 8259 allows no leading zero, so up to 19 digits is
below 10^19 and always fits; one of 20 fits only when it is a `1` and then 19
digits no greater than 8446744073709551615, which are added up below 10^19
before 10^19 is added, so the sum never wraps ("isU64(18446744073709551615)",
"isU64(18446744073709551616)", "isU64(28446744073709551615)",
"isU64(100000000000000000000)", "isU64(-0)").

**Whole by value** (`isIntegral`, `jsonTokDigitsExceed`): `isIntegral` reads
the token's text and never a double, so it does not round. With F digits
after the point, z of them trailing zeros and an exponent E, a number not all
zeros is whole when E ≥ F − z. F − z is below the number's length, which
`maxNumberBytes` holds in an `i32` whatever the limits (`JsonDocument` sets
it to `i32`'s maximum).

E is not added up: `jsonTokDigitsExceed` compares its
digits with that one bound, stopping as soon as the sum passes the bound and
before it would leave an `i32`, so an exponent of any length is answered
exactly, without overflow under Node or natively, and without the 100,000 cap
`numberF64` uses ("isIntegral(1e99999999999)", "isIntegral(1e-99999999999)",
"isIntegral(0e-99999999999)", "isIntegral(1.5e21474836500)", and the 39- and
40-digit exponents, "isIntegral(1.25e000000000000000000000000000000000000002)"
among them). A token that is not a number is not whole ("isIntegral is false on a
string token").

**Long strings** (at `2d9a369f`: `:818`, `string`; `:320`,
`jsonTokSkipPlain`): the limit counts raw bytes between the quotes. A run of
plain bytes is stepped over by `jsonTokSkipPlain`, which stops at the limit,
and every other byte is checked against it before it is read, so an over-long
string is refused where it crosses `maxStringBytes`, not where it ends
("STRING_LIMIT: the fourth byte is refused where it stands", "scan: a run
stops at the string limit", "scan: ...and is refused at its last byte by a
limit of 999"), and a multi-byte step that jumps past the limit is caught
after the loop ("STRING_LIMIT: a multi-byte character that steps past the
limit").

The limit is clamped to the window before it is added
to an offset, so `maxStringBytes` of 2^31 − 1 cannot overflow.

**Whole bodies** (`:527`, `reset`, at `03a2bee`): a window longer than
`maxTotalBytes` (16 MiB by default) is refused with `JSON_TOK_ERR_TOTAL_LIMIT`
before a byte of it is read, at the offset where the limit ends, so a body is
bounded before it is scanned at all ("TOTAL_LIMIT: three bytes fit a total of
3", "TOTAL_LIMIT: four are refused before anything is read", "TOTAL_LIMIT:
even a malformed window is refused for its size").

**Invalid UTF-8** (`:543`, `jsonTokUtf8End`): RFC 3629 §4's table row by
row, the second byte's range set by the lead, which refuses overlong forms,
surrogates, code points past U+10FFFF and stray or missing continuation bytes
("UTF8: C0, an overlong lead" through "UTF8: an invalid byte in a key", and
each row's edges accepted). A sequence that is well formed as far as the
window goes is cut short, not invalid: "TRUNCATED: a four-byte form the window
cuts short". A byte of 0x80 or above outside a
string is a syntax error. So `stringInto` only ever hands the caller valid
UTF-8.

**Lone surrogates** (`:1323`, `escapeCodePoint`): a `\u` escape of a high
surrogate must be followed at once by a `\u` escape of a low one, and a low
surrogate may not stand alone; anything else is `JSON_TOK_ERR_SURROGATE`
("SURROGATE: a lone high surrogate" and eight more). RFC 8259 §8.2 allows them,
and `JSON.parse` accepts them into a UTF-16 string, but they name no character
and decode to no valid UTF-8: a reader that substitutes U+FFFD and one that
refuses would see different strings, which is the disagreement this record's
threat model counts as a win. Refusing is the stricter reading, and it is what
lets `stringInto` promise UTF-8.

**Trailing garbage** (`:881`, `next`): after the top-level value only the four
RFC 8259 blanks may follow; anything else, a second document or a NUL
included, is `JSON_TOK_ERR_TRAILING` at its byte ("TRAILING: a second
document", "TRAILING: a NUL after the value").

**Nothing outside the window, nothing that panics** (at `2d9a369f`: `:269`,
`jsonTokByteAt`; `:294`, `jsonTokSkipBlank`; `:307`, `jsonTokSkipDigits`;
`:320`, `jsonTokSkipPlain`; `:818`, `string`): a single byte is read through one function that answers −1
outside `[off, end)` or outside the array, and a window outside the array is
refused in `reset`. A run — a string's plain bytes, the blanks between
tokens, a number's digits — is read by a loop whose every pass tests the
index against the window's end and the array's length, from a floor checked
once before it, so the run stops at the byte where `jsonTokByteAt` would have
answered −1.

A string's run is bounded by its limit, which is never past the
window's end, so the byte it stops at is judged exactly as before. The
readers of a token already scanned (`numberF64`, `integerScan`,
`unsignedScan`, `stringInto`'s copy of a string with no escape) are bounded
the same way, and `numberSlow` hands `String.fromBytes` the token's own
range only after checking it lies in the array.

`reset` already keeps the window inside the array, so the array bound matters
only when the caller shortens `src` after `next()` read it; "shrunk: ..." pins
that case, with a `pop` that leaves the old bytes in the array's capacity,
where a read past the length would find them: "shrunk: a blank run stops at the
array's end", "shrunk: a digit run stops at the array's end", "shrunk: a string
run stops at the array's end", "shrunk: isU64 is false once the token is past
the array", "shrunk: isInteger is false", "shrunk: numberF64 is 0, through
numberSlow" and "shrunk: stringInto copies only the bytes left".

"scan: ..." in `expected.out` ends each run on the window's edge with a byte
past it that would change the answer if it were read: a quote ("scan: a run of
plain bytes the window cuts short is truncated, not closed by the quote past
it"), blanks and a closer ("scan: blanks that run on past the window are
truncated at its end"), a digit ("scan: an integer that ends on the window's
last byte", "scan: parseFloat reads the token alone, not the digit past the
window"), and the string limit ("scan: a run stops at the string limit").

The fuzz pins it: "fuzz: 20,000 mutants were tokenized, none panicked", "fuzz: every run
stopped within one call per byte", and "fuzz: alone, after a reset and inside a
padded window, every mutant has one verdict", with the seed's totals pinned
("fuzz: the seed's mutants, accepted", "fuzz: the checksum of every verdict
and where it stopped"). Errors are sticky, and an error leaves the token
before it readable ("an error in the string after a string token").

**No allocation per body** (`:735`, `reset`; at `2d9a369f`, `:1250`,
`numberSlow`): "alloc: Arena.used() is flat across every one, parseFloat's
numbers included" measures 10,000 bodies through one reused tokenizer, each
call measured as `tests/link/net_loopback/common.ts`'s `LbMeter` measures a
server's wake; the one path that allocates, the copy `parseFloat` reads (one
`String.fromBytes` of the token), is made in a function that answers a
number, whose own arena scope releases it on return (not a `using` block,
which Node 22 cannot parse). "alloc: the meter sees a call that
keeps a string" is the control.

## Tests

The checks in `tests/run.js` that hold the above:

- `link/${name}: exits with ${wantCode} and stdout matches expected.out`, for
  `std_json_tokenizer`: every line quoted in this record.
- `link/std_json_tokenizer: the token stream of each of the ${files.size} y_ files of JSONTestSuite is JSON.parse's value, numbers bit for bit`
- `performance gate: ${source} compiles with no performance warning (--number-mode ${mode})`,
  for `std/json-tokenizer.ts` in both number modes: every index the
  scanners read is proven, with no check left in the hot loops.
- `link/std_json_tokenizer: nish/json-tokenizer loads under the Node prelude and tokenizes as it does natively`
  and `link/std_json_tokenizer: the same node.ts, built natively, prints the line the Node run is held to`:
  the module runs under `runtime/nish.mjs`, through `numberF64`'s three paths, `numberI64`, `numberU64` and `isIntegral`.
- `json: the power-of-five table in std/json-tokenizer.ts is what scripts/gen-json-pow5.mjs generates`.
- `third-party-licence: ${noticesDoc} lists ${rows.length} files, and each exists and carries the notice of its licence`,
  for the vendored corpus.

## The typed layer

`nish/json-typed` (#573): `jsonDecode(d, out)` and `jsonEncode(w, value)`,
whose code the compiler writes at each call from the class's fields, over the
tokenizer above and `JsonWriter`.

**Anchors.** Every `file:line` in this section is at `7bfa0973` on
`feature/json-parity/typed-kinds` (#622), with `main` at `b515c1b9` merged into it.
The rows and paragraphs first written at `d6373ec1` (#573) are re-anchored there.

**Result.** Every key of every object the code reads is matched against the
fields of its class: an unknown key, a key given twice and a field not given
are each refused with their own sticky code, at every depth, and no value is
taken as a type it is not. The recursion is the data's, so the tokenizer's
depth limit bounds it, and an encoding of an object that holds itself stops at
the writer's depth limit. Nothing an input holds panics.

Eighteen findings are accepted, all Low, JSON-17, JSON-23 (a class's `unknown` option), JSON-24 (the in-place reset of an optional field's default), JSON-26 (a `uniqueItems` set), JSON-27 (a `coerce` class), JSON-49 (the words of a table) and JSON-50 (its second run for a repeated map key) among them, and JSON-13 (Medium), the map keys a body
can make collide, is fixed by a keyed string hash, with the limit on the keys
of one decoding kept. JSON-25 (a `constraints` pattern compiled per value) and
JSON-28 (the steps `multipleOf` takes over one body), both Low, are fixed by
#3558; the half of JSON-25 left accepted, a body's own pattern compiled for
`format: "regex"`, is part of that row and not a nineteenth. JSON-15 (Medium), the same flood through integer keys, is
fixed by a keyed integer hash; JSON-16 (Low), float keys, is open. JSON-17,
a tagged union's read-ahead to a tag that is not the first key, is accepted
with its bound pinned by the exact counts `JsonTokenizer.unionReread` gives for
three bodies (below).

### Scope

| File | What |
| --- | --- |
| `std/json-typed.ts` | `JsonDecoder`: `take`, `beginObject`, `nextField`, `keyIs`, `keyLength`, `keyByte`, `key`, `text`, `mapRoom`, `unknownField`, `duplicateField`, `missingField`, `finish`, `takeNull`, `beginArray`, `nextElement`, `integer` and the scalar readers, `string`, `number`, the array readers; the encoding helpers; `JsonNumber` |
| `src/features/json/typed.ts` | `jsonFieldOf`, `jsonClasses`, `jsonRefusal`: which classes a call reaches and what it refuses; `checkJsonOptions`: what a class's `static readonly json` may say |
| `src/features/json/emit.ts` | the code written per class: `emitJsonDecodeBody` and the key dispatch (`emitJsonDispatch`), `emitJsonDecodeArrayBody`, `emitJsonEnumCheck`, `emitJsonDecodeMapBody`, `emitJsonEncodeMapBody`, `emitJsonStopIfFailed` |
| `std/collections.ts`, `src/features/collections/emit.ts` | the global `Map` and `Set` a decoded value, or a program keying by what it decoded, lands in: `hashKey` and `homeBucket`, and their lowering per key type, `hashOf`, `emitStringHash`, `seedHashKey`, `spreadIntKey`, `loadIntKey`, `multiplyAddShift`, `foldedMultiply`, `fmix64` and `floatBits` (JSON-13, JSON-15, JSON-16; anchored at `65b8165a` on `feature/ts-port-language/map-keys`) |
| `std/json-constraints.ts` | the `constraints` checks (#1880), linked only into a program whose class declares `constraints`: `jsonCheckLength`, `jsonCheckPattern` and its `JsonPatternCache` (#3558), `jsonCheckFormat`, `jsonCheckNumber`, `jsonCheckMultipleOf`, `jsonCheckCount`, `jsonUniqueI32`, `jsonUniqueU32`, `jsonUniqueI64`, `jsonUniqueU64`, `jsonUniqueBoolean`, `jsonUniqueString` |
| `src/analysis/attributes.ts`, `src/analysis/inline-arrays.ts` | `markJsonRoute`, the facts every call is given; `spoilJsonRoutes`, which keeps the arrays the code reaches out of the inline layout |
| `std/json-typed.ts`, `std/json-tokenizer.ts` | tagged unions (JSON-17; anchored on `feature/json-tagged-unions/json-tagged-unions`, #1389): `JsonDecoder.unionTag`, `unknownTag`, `enterUnion`, `tagValue`, `unionReread`; `JsonTokenizer.rewindObject`, `unionReread` |
| `src/features/json/typed.ts`, `src/features/json/emit.ts` | tagged unions, same anchor: `jsonVariantsOf`, `jsonUnionRefusal`, `jsonTagField`, `jsonWireTag`, `jsonReadTag`; `emitJsonDecodeUnionBody`, `emitJsonDecodeUnionArrayBody`, `emitJsonDecodeUnionInto`, `emitJsonEncodeUnionBody` |
| `std/json-typed.ts`, `src/features/json/emit.ts` | string enums (anchored at `936ba0b1`, after #1627): `JsonDecoder.enumString`; `emitJsonEnumRead`, `emitJsonEncodeEnum` |
| `std/json-typed.ts`, `src/features/json/typed.ts`, `src/features/json/emit.ts` | unions picked by JSON kind and any-value fields (#3170): `JsonDecoder.unionKind` and `raw`, `JsonRaw` (`text`, `setBytes`), `jsonEncodeRaw`; `jsonUnwrapKind`, `jsonKindUnionRefusal`; the unwrapped and kind-picked bodies `src/features/json/emit.ts` writes |
| `std/json-typed.ts`, `src/features/json/typed.ts`, `src/features/json/emit.ts` | `coerce` (#1896, JSON-27; the state moved off `JsonDecoder` in #3511): `JsonCoerceDecoder` and `jsonDecodeCoerce`, `JsonCoerceDecoder.coerceBegin`, `coerceFinish`, `coerceMark`, `coerceRecover`, `coerceDuplicate`, `coerceMissing`, `repair` and the log readers, the converting readers, `jsonPointerAt`; the option's checks in `checkJsonOptions` (NL2901 to NL2903) and the route `src/features/json/emit.ts` writes for a `coerce` class |
| `std/json-typed.ts`, `src/features/json/table.ts` | `jsonDecodeTable` and `jsonDecodeTableCoerce` (#3695): `JsonTable`, `JsonTableWriter`, its span readers (`stringSpan`, `textSpan`, `rawSpan`, `numberSpan`) and the two of `JsonCoerceDecoder`; `emitJsonDecodeTable` and the record, list, map and union bodies the compiler writes, `jsonTableHasRow`, `hashClass` |

### Threat model

The tokenizer's: the attacker writes the body. A win here is a value stored
into a field of the wrong type, a field left holding something its type cannot
hold, two components reading one body differently (duplicate keys), a key the
program never declared changing what it decodes, or a panic, an unbounded
recursion or an allocation the limits do not bound. The program is trusted: it
chooses the class, the limits and `ignoreUnknown`.

### Findings

| Id | Severity | Where | Description | Disposition |
| --- | --- | --- | --- | --- |
| JSON-4 | Low | `std/json-typed.ts:1537` (`unknownField`) | With `ignoreUnknown` set, a key that names no field is stepped over without being remembered, so a duplicate of such a key is not refused. Its value is checked by the tokenizer and never read, so no reading of it can differ between two components of this program. | **Accepted.** Remembering every unknown key would cost an allocation per key; a program that forwards the raw body to another parser leaves `ignoreUnknown` off. |
| JSON-5 | Low | `src/features/json/emit.ts:1818` (`emitJsonDecodeArrayBody`) | A nested object is decoded into the object its field already holds, and an array's elements into the objects it has, so two fields that hold one object are decoded into it twice and the second wins. | **Accepted.** It is what reuse costs, and it is in the rule (docs/LANGUAGE.md, "Typed JSON"); a program that shares an object between fields owns the sharing. |
| JSON-6 | Low | `std/json-typed.ts:2078` (`string`) | A string that changes is a new arena string on every decode, so a server decoding a stream of distinct bodies into one object grows the arena by the strings it keeps, bounded by the bodies' size under `maxTotalBytes`. The bytes a string is decoded through are reclaimed at the call. | **Accepted.** Strings are immutable; a server that wants the arena flat releases per request what it decoded. |
| JSON-17 | Low | `std/json-typed.ts:1583` (`unionTag`), `:1639` (`enterUnion`); `std/json-tokenizer.ts:1962` (`rewindObject`) | A tagged union's tag may be any key of its object. When it is not the first, `unionTag` steps over the values before it with `skipValue` to find the variant, and `enterUnion` rewinds to the object's first key, so those bytes are read twice; a union nested in what was stepped over reads ahead again when it is decoded. A body that puts every tag last makes each byte be read once per union object enclosing it, so a decode reads at most `maxDepth` + 1 times its input: 129 times at the default, never more. | **Accepted.** The bytes read twice are counted by `JsonTokenizer.unionReread` and pinned exactly ("deep reread 3248 of 384 true", below); the depth limit the read-ahead checks is tested ("deep 16 -9"). The bound is linear in the input for a fixed `maxDepth`, which the program sets; `skipValue` is iterative and recurses into nothing, so the read-ahead takes no native frames and allocates nothing. Tag-first input, what `jsonEncode` writes, reads every byte once. A program decoding untrusted input under a raised `maxDepth` keeps it low or rejects bodies whose tag is not first. |
| JSON-22 | Low | `std/json-typed.ts` (`JsonDecoder.raw`), #3170 | A `JsonRaw` field keeps its value's text as the body gave it, so an object inside it may repeat a key: `{"a":1,"a":2}` is kept whole, and a program that later parses it decides which `a` it sees, as JSON-3 describes for the tokenizer. Every other limit applies inside it: the text is checked by `skipValue`, so the caller's `maxDepth`, `maxStringBytes` and malformed input fail the decode as they do elsewhere. | **Accepted.** Verbatim text is what the field is for (a schema's `default` or `example` is forwarded, not read); a program that reads inside one parses it with `JsonDocument`, whose duplicate-key rule it chooses. "raw dup" in `tests/link/json_kind_union` pins that the text is kept. |
| JSON-7 | Low | `src/features/json/emit.ts:1100` (`emitJsonDecodeBody`), `:2348` (`emitJsonStopIfFailed`) | Decoding recurses one native frame per level of nesting, bounded only by the caller's `JsonLimits.maxDepth` (128 by default): a caller that raises it into the hundreds of thousands can overflow the stack on a deep enough body. And the writer refuses past 64 levels, so a value decoded at 65 to 128 levels does not encode back (`JSON_WRITE_TOO_DEEP`). | **Accepted.** The default is safe and the limit is the program's; docs/LANGUAGE.md ("Typed JSON") and the guide say to keep it to a few thousand, and name the 64-level writer limit. |
| JSON-12 | Low | `src/features/json/emit.ts:2241` (`emitJsonDecodeMapBody`) | A `Map` field is emptied and filled anew on every decode, so its keys are new strings and its values new objects, arrays or maps each time: a server decoding a stream of bodies into one object grows the arena by the entries it keeps, bounded by the bodies' size under `maxTotalBytes`, as JSON-6's strings are. | **Accepted.** Reusing an entry would need its key found before the entry is kept or dropped, and would keep the old order where the input gives a new one; docs/LANGUAGE.md ("Typed JSON") says a map's entries are made anew. |
| JSON-13 | Medium | `src/features/json/emit.ts:2241` (`emitJsonDecodeMapBody`), `std/json-typed.ts:1469` (`mapRoom`); the hash in `src/features/collections/emit.ts:176` (`emitStringHash`), `src/features/collections/emit.ts:320` (`seedHashKey`) and `std/collections.ts:71` (`hashKey`) | A `Map<string, V>` field takes its keys from the body, and the global `Map` hashes a string with unseeded FNV-1a and probes linearly, so a body can choose keys that all land on one probe chain and make each insert walk every key before it. Measured in review at `a336c929`, before any limit: a 278 KB body of 20,000 colliding keys decoded in 657 ms, against 2.4 ms for 20,000 ordinary keys (274x). | **Fixed** (#900). Every `Map` and `Set` hashes a string with SipHash-1-3 under a 128-bit key the process draws from `getentropy` before `main`, so which keys share a bucket is not something a body can work out: the 4,096 keys of `tests/cases/map_hash_collide.ts`, which share one FNV-1a hash, took 8,386,560 key compares to insert under FNV-1a and take none now ("map_hash_collide: 4096 keys with one FNV-1a hash insert with under 16 key compares (8,386,560 unkeyed)", "map_hash_collide: the hash key is filled before main, and differently in two runs"), and under the key 00..0f the emitted hash and its 32-bit fold agree with a reference SipHash-1-3 checked against SipHash-2-4's published vector ("map_hash_kat: the string hash is SipHash-1-3 folded to 32 bits, as the reference computes it under key 00..0f"). Each module that hashes a string registers a constructor that fills `nish_hash_key` unless another already has, and panics before `main` when the entropy source fails rather than run unkeyed. The limit stays: `maxMapKeys` still bounds one decoding's keys, now as a bound on memory and not the only bound on time. What the key cannot reach: a freestanding wasm32 module, a page's, asks its host for the bytes (`nish.entropy`, [wasm-host.md](wasm-host.md), "A map's hash key comes from the host, or the module does not run"). Under WASI the bytes are whatever the host answers `random_get` with, and the constructor runs from `_start` or, in a reactor module, from `_initialize`, so an embedder that supplies predictable bytes, or calls an export without `_initialize`, leaves the hash keyed with what it supplied, or with zero. A reactor export that runs before `_initialize` and builds a table hashes it under the zero key, and once `_initialize` fills the key, lookups in that table miss. |
| JSON-15 | Medium | at `65b8165a`: `src/features/collections/emit.ts:133` (`hashOf`), `:397` (`multiplyAddShift`), `:413` (`foldedMultiply`), `:358` (`spreadIntKey`); `std/collections.ts:82` (`homeBucket`) | Up to 0.28 a `Map` or `Set` keyed by an integer, a `boolean` or an enum hashed the key with MurmurHash3's `fmix32` (an `i64` with `fmix64`, folded), unkeyed. Both are bijections anyone can invert, so a peer that chooses the integers a program keys by (an id from a body, a port, a row number) can pick keys whose hashes share their low 16 bits after the fold into the home bucket, and make each insert walk every key before it. Measured at `65b8165a` with the 0.28 compiler: the 8,192 keys of `tests/cases/map_key_int_collide.ts` insert and are found about 210 to 220 times slower than as many ordinary keys. | **Fixed.** A key of 32 bits or fewer, a `boolean` and an enum hash by Dietzfelbinger's multiply-add-shift, `(a * x + b) >> 32`, and an `i64` or `u64` by a folded 128-bit multiply, both under the two words of `@nish_int_hash_key`, which `seedHashKey` fills from `getentropy` before `main` as it fills the string key, spread with splitmix64 so that a structured entropy source still gives a usable `a`. The same flood now runs within a few percent of the ordinary keys (1.04 to 1.09x in review), and the case prints `true` where the 0.28 compiler's build prints `false` ("map_key_int_collide: native output matches .out"). What the key cannot reach: the `i64` hash is keyed but not provably universal (two words of key are too few for a universal family on 64-bit keys, docs/wp32-map.md §5.2), so its resistance is heuristic, as foldhash's is; and on wasm32 the key is what the host answers `random_get` or `nish.entropy` with, as in JSON-13, except that before `_initialize` a WASI reactor's integer key is zero, and multiply-add-shift under the zero key sends every key of 32 bits or fewer to bucket 0: a table built by an export that runs before `_initialize` is one probe chain. |
| JSON-16 | Low | at `65b8165a`: `src/features/collections/emit.ts:138` (`hashOf`, `T_F64`), `:428` (`fmix64`), `:445` (`floatBits`) | A `Map` or `Set` keyed by an `f64` or `f32` still hashes the key's bits with `fmix64`, unkeyed, after folding `-0` into `+0` and every NaN into one, so a peer that chooses the floats a program keys by can make them collide as JSON-15's integers could. Reaching it takes a program that keys a table by a float the peer chose: a `jsonDecode` map field is keyed by strings only (`src/features/json/typed.ts:66`), and under the default `--number-mode i32` a decoded `number` is an `i32`, so the reach is a program built with `--number-mode f64`, or one that declares an `f64` key, keying by values from the input. A class instance key hashes its address the same way, but no input chooses an address. | **Open.** Keying the float hash is the integer change again on the canonical bits (`foldedMultiply` would serve), left out of #1107 to keep it to the keys the review measured; until then a program keying by peer floats converts them to a string or a scaled integer key. |
| JSON-14 | Low | `std/json-typed.ts` (`jsonEncodeNumber`), at `18f35868` | A `JsonNumber` is written with `w.raw`, its bytes as they are. What decoding and `setText` put there is one JSON number, checked by the tokenizer, but `bytes` and `count` are fields a program can assign, and bytes it assigns are written unchecked, as anything handed to `w.raw` is. A `count` past `bytes.length` is no overread: `text()` panics on the range, as `String.fromBytes` does, and `jsonEncode` stops with the writer's `JSON_WRITE_BAD_WINDOW` (-7). | **Accepted.** The program is trusted, and the input cannot reach those fields except through `number` and `setText`; docs/LANGUAGE.md ("Typed JSON") names the two ways to set one. |
| JSON-23 | Low | `src/features/json/typed.ts` (`jsonUnknownPolicy`), `src/features/json/emit.ts` (`emitJsonDecodeBody`), `std/json-typed.ts` (`unknownFieldAs`) | A class's `unknown` option decides an unknown key in that class's objects whatever the decoder's `ignoreUnknown` says. So a program that leaves `ignoreUnknown` off to refuse every key it did not declare still has a key stepped over in an object of a class that says `unknown: "ignore"`, and JSON-4's duplicate of such a key goes unrefused there. The value of a skipped key is checked by the tokenizer and never stored: no field of the decoded value holds it. | **Accepted.** The class states it where its fields are declared, and it reaches no further: a class nested in it keeps its own policy ("ignore: a nested class keeps its own policy" in `tests/link/json_optional_default`, which decodes `{"inner":{"z":1}}` into a `Loose` whose `Strict` field refuses `z`), a nested class without the option follows the decoder, not the class around it ("ignore: a nested class without the option follows the decoder", "error: a nested class without the option follows the decoder"), and `unknown: "error"` refuses a key the decoder would skip ("error: an unknown key is an error when the decoder ignores them"). A class with `rest` takes neither value (NL2885, `tests/link/json_reject_unknown_rest`). |
| JSON-24 | Low | `src/features/json/emit.ts` (`emitJsonReset`), `std/json-typed.ts` (`resetNumber`) | An optional field whose default its constructor assigns (`[]`, `new Map()`, `new C()`, `new JsonNumber()`) is reset in place when its key is missing: the array's length goes to 0, the map is cleared, the object's fields are set to what a new one holds, and the number to `0`. A reference the program kept to that array, map or object sees it emptied, and an object two fields share, of one value or two, is reset through both, as JSON-5's reuse decodes into it twice. | **Accepted.** The reset is what makes a decoder reused across inputs answer for each input alone: a missing key leaves no value an earlier input gave ("again: the array is empty", "again: the map is empty", "again: the nested object holds a new one's literals", "again: the number holds 0" in `tests/link/json_optional_default`), and the kept reference is pinned ("again: the reset is in place, so a kept reference sees it"), as is an object another value's field shares ("shared: a reset reaches the other value's field"). A default the reset cannot reach in full is refused at compile time: a constructor that assigns the field anything else, more than once or under a condition, or a constructor that does more than assign defaults (NL2883, `tests/link/json_reject_default_value`, `tests/link/json_reject_default_twice`, `tests/link/json_reject_default_conditional`, `tests/link/json_reject_default_ctor_extra`), or a nested class whose constructor takes arguments or does more than assign defaults (NL2884, `tests/link/json_reject_default_ctor_args`, `tests/link/json_reject_default_nested_extra`). docs/LANGUAGE.md ("Typed JSON") states the reset. |
| JSON-25 | Low | `std/json-constraints.ts` (`jsonCheckPattern`, `JsonPatternCache`), `std/json-typed.ts` (`heldPatterns`, `holdPatterns`), `src/features/json/emit.ts` (`emitJsonCheckPattern`), #1880, #3558 | A class's `constraints` `pattern` is the program's, and the string it is matched against is the body's. Up to #3558 `jsonCheckPattern` compiled the pattern each time a value met it, so the body chose how many compiles ran, one per string it put under a `pattern` field; what was compiled is the constant the emitter writes. `format: "regex"` is the other way round: it compiles the body's string as a pattern (`isRegex`, `std/json-format.ts`), each time a value meets it. | **Fixed** for `pattern`: a decoder compiles each pattern the first time it checks it and keeps it, over `reset`, so the compiles are at most the patterns the program wrote, whatever the body holds. "the first row compiles: true" and "500 rows after it: 0" in `tests/link/json_check_state` read the arena bytes a decode takes, and the second fails when the cache is removed. The cache is as old as the decoder, so memory given back around a decode by an older decoder would free it, and nothing gives it back there: the compiler refuses that decode in a `using a = arena()` block, written there or behind a function (`json_reject_arena_block`, `json_reject_arena_wrapper` in `tests/cases`), in `regionWith` and in `enterWith` (`json_reject_region_with`, `json_reject_region_enter`), and "a loop's passes share the pattern: 3 3 12000" decodes six rows over three passes of a loop with one decoder, writing new memory in between, and each pass still matches as the first did. On wasm32 the memory a root keeps is moved by tracing it, and `JsonHeldPatterns` tells the trace nothing of what it holds, so a decoder kept at a root would lose its patterns there; no program with a `pattern` links for wasm32 today (`nish_regex_scan` is not in its runtime), so that is read from the code and untested. The cache is one decoder's and nothing is shared between decoders or threads, so there is no lock to get wrong: `tests/link/json_check_threads` decodes the same class on four threads at once. The match is one `Regex.test`, linear in the string whatever the pattern (regex.md): "pattern in linear time" in `tests/link/json_constraints` decodes 20,000 `a`s and a `b` against `^(a\|a)*$`. The compiler refuses a pattern `nish/regex` cannot compile (NL2898, `tests/link/json_reject_constraint_pattern`). **Accepted** for `format: "regex"`: that compile is bounded by `nish/regex`'s limits, refused at 100,000 instructions (`REGEX_MAX_INSTRUCTIONS`) or a 4 MiB slot table, but it runs once per value. That is read from the code: no check here decodes such a pattern near those limits, or counts the compiles or what they leave allocated. |
| JSON-26 | Low | `std/json-constraints.ts` (`jsonUnique*`, `jsonOrderStrings`), `src/features/json/emit.ts` (`emitJsonDecodeField`), #1880 | A `uniqueItems` constraint sorts a copy of the body's array to find a repeat, so the body chooses every element the sort compares, one sort per array it decodes. | **Accepted.** No hash is involved: the copy is sorted by `std/sort`'s merge sort, `O(n log n)` comparisons whatever the order, and a string comparison stops at the first differing unit (`jsonOrderStrings`, shorter first), so the work grows with the array the decoder has already read into memory and the copy is one array of its length. A `boolean[]` is refused past two elements with no copy. A repeat is refused once the sort brings it next to its twin: "uniqueItems strings", "uniqueItems i32", "uniqueItems boolean" and "uniqueItems u64" in `tests/link/json_constraints` print `-27` and keyword 14. No check times a sort of a hostile `uniqueItems` array. |
| JSON-27 | Low | `std/json-typed.ts` (`coerceBegin`, `coerceDuplicate`, `coerceMissing`, `repair`), `src/features/json/emit.ts` (the `coerce` route), #1896 | A class that says `coerce: true` answers `JSON_DECODE_OK` for any body, a broken one included: reading stops where the text breaks, the fields not yet read keep their initializers, and only `d.stopped` (with `reason` and `errorAt`) says so ("stop: still OK" in `tests/link/json_coerce`). Within a body the tokenizer can read, a value that cannot convert losslessly, a missing key and a value that fails a `constraints` keyword each take the field's initializer (a `\| null` field whose initializer is not a literal, such as a `new` or a call, takes `null` instead, so a nullable field's default is never built by a call the body triggers), an unknown key is skipped, and a repeated key keeps its first value and steps over the rest. So the body chooses which fields hold their defaults, and a program that forwards the raw body to a parser that keeps the last of a repeated key reads it differently, as JSON-3 describes. | **Accepted.** The class states it, and every repair is logged with its offset, code and action: "default: the log" in `tests/link/json_coerce` pins a repeated `id` as `DUPLICATE`/`DROPPED` and "default: a non-integral float defaults" that the first value stands (it reads 3, the repeat, when the first is not kept); "constraint: the field takes its default" and "constraint: logged as a constraint" pin a bound past its `maximum`; "strict: a string for an i32 is a type error" and "strict: an unknown key is an error" pin that a class without the option still refuses. The log keeps `maxRepairs` entries (16 by default) and counts the rest: "cap: every repair counted, the three missing keys too" and "cap: past the log answers -1" in the same case. The hard cap `JSON_REPAIR_LOG_CAP` (65,536 entries) on a raised `maxRepairs` is checked in `repair` alone: "log cap: every repair counted" and "log cap: the entry past the cap is not kept" in `tests/link/json_coerce_stops` decode 65,546 repairs with `maxRepairs` raised to match, and the second fails when the cap is removed. An `f64` past the double range (`1e999`) takes its initializer with `RANGE` rather than holding an infinity no JSON text can carry, so what a `coerce` class answers re-encodes to a body strict decoding accepts: "fuzz: every body answers OK and re-encodes to a body strict accepts" and "differential: every body strict accepts decodes the same under coerce" in `tests/link/json_coerce_differential` (3,000 seeded bodies) both fail when that default is removed. A program that must refuse what it cannot read leaves the option off. |
| JSON-28 | Low | `std/json-constraints.ts` (`jsonCheckMultipleOf`), `std/json-number.ts` (`jsonNumberDivideSteps`), `std/json-typed.ts` (`takeMultipleOfSteps`), #3558 | A `multipleOf` on an `f64` or a `JsonNumber` field divides the number's text in decimal, one step per digit of the dividend (times all the divisor's digits when it has more than 18), and an exponent writes digits the body never sent: `1e1000000` is nine bytes and 1,000,001 steps. `JSON_NUMBER_MAX_STEPS` (2^20) bounds one value and nothing bounded the values, so an array of `1e1000000` cost about 100,000 steps for each byte of body, up to `maxTotalBytes` of them. | **Fixed.** `JsonLimits.maxMultipleOfSteps` (16,777,216) bounds the steps one input may take. `jsonNumberDivideSteps` counts a value's steps first (that it does so without dividing is read from the code); a value that would pass what is left fails its `multipleOf` (`JSON_DECODE_CONSTRAINT`) and spends nothing, `reset` starts the next input with the whole budget, and under `coerce` the value takes its default like any other broken constraint. In `tests/link/json_check_state`, "16 of 1e1000000" decodes, "1000 of 1e1000000" is refused, which stops when the budget is removed, and "16 again after a reset", "coerced past the budget" and "a refused value spends nothing: 7 10" pin the other three: the last refuses a value of eleven steps and then reads one that needs what was left. A number `coerce` reads out of a string is divided without its quotes ("coerced from strings: 2.5 7 -3"). The check reads the number where it stands in the body and copies nothing ("kept by 500 divisions: 0"). A program that calls `jsonNumberMultipleOf` itself has the per-value bound alone (the "gap:" checks of `tests/link/std_json_number`). An integer field's `multipleOf` is one inline `srem` or `urem` and calls neither function (`tests/link/json_constraints/main.ll`). |
| JSON-48 | Low | `std/json-typed.ts` (`JsonTable`, `JsonTableWriter.hash`, `index`), #3695 | A table's map carries its own hash index, and a body can choose the keys. An index hashed without a secret could be filled with keys that all land on one probe chain, as JSON-13's `Map` could, in the decoder that builds it and again in every reader that looks a key up. | **Fixed before it shipped.** Each `JsonTable` derives a 128-bit key from the process's map key, which the system's random source seeds, and hashes with it. The key is in the table's header, so a reader can find an entry; every table of one process has the same key, so a table sent to the peer that wrote the body lets that peer choose keys that collide in the tables after it. `docs/json-views.md` ("A map's hash index") warns of that, and `maxMapKeys` bounds what such a body costs. Check: "json-views: two runs index one map's keys at different places", which "that check fails with a constant map key" shows would miss no fixed key. |
| JSON-49 | Low | `std/json-typed.ts` (`JsonTableWriter.room`, `alloc`), #3695 | A table takes memory the body chooses: a list of `{}` costs two or more words for each three bytes, and a class of many fields costs a whole record for each `{}`. | **Accepted, bounded by the caller.** `JsonTable.maxWords` is the most words a table may take, and the lists and maps still open may take as many again. The set of keys a second decoding keeps (JSON-50) is stopped by the same number, at no more than eight times it. Past it the answer is `JSON_DECODE_TABLE_LIMIT` with a header that holds the layout hash, the map key and what the decoder stopped with and has no root row, and no write is made outside the words. Past the limit no keyword is checked either: a list's row is then 0, and a `uniqueItems` check that read its count there took a number from the body for it, which cost 14 seconds or all the memory. The words a table starts with come from the input's length, so an input the decoder will not read gets none: a window `reset` refused, one over `maxTotalBytes`, or a decoder that failed before. **Fixed before it shipped**: a refused window at offset -2^31 took 1 GiB before it was refused. Without a `maxWords` of its own a table stops at 2^28 words (1 GiB). Check: the lines "limit 0", "limit 14", "limit 64", "limit lowered", "past the limit", "a list past the limit" and "a counted list past the limit" of `tests/link/json_table`, and those of `failedFirst` in its `bounds.ts`, which print the words each refused input took. |
| JSON-50 | Low | `std/json-typed.ts` (`JsonTableWriter.twice`, `again`, `againCoerce`, `index`), #3695 | A key given twice in a map is found when the map closes, so the body is then decoded once more with every key looked up as it is read. A map past the key limit is decoded twice too, since a repeat comes before the limit in what `jsonDecode` reports. So a body costs up to two decodings, and the index of a map that gives one key many times would walk every earlier one for each. | **Accepted.** There is never a third: the second run is marked `exact`, which makes it look up every key, so it stops at the repeated one, and `twice` refuses to run again after it. The second run `reset`s the decoder, which would clear a failure or a key count it arrived with, so one that had failed, read a token or counted a key is `exact` from the start. Which problem is reported is then the one `jsonDecode` reports. The index stops at the first repeat it meets. Check: "one key 30000 times" of `tests/link/json_table` runs past its time without that, and its "rest key repeated at the key limit" answers `-25` without the second run; the lines "duplicate key" and "duplicate key, then worse" of `tests/link/json_table`, which do not end when the mark is taken out, `failedFirst` in its `bounds.ts`, whose cases at the key limit answer as no object decode does without that, and "json-views: the random check fails with no second run for a repeated map key". |

The layer closes the tokenizer's JSON-3: a duplicate of a field is
`JSON_DECODE_DUPLICATE` at `std/json-typed.ts:1709` (`duplicateField`), before the second value is
read, and so is a duplicate key of a `Map` field, compared once decoded, so an
escape does not hide one (`src/features/json/emit.ts:2252`, `emitJsonDecodeMapBody`).

### Properties verified

Each is pinned by a line of `tests/link/std_json_typed`'s `expected.out`
(quoted) unless another check is named.

**Duplicate keys** are refused for a field at the top, in an array's element
and with `ignoreUnknown` on: "a duplicate key: code", "nested: a duplicate key
in an element", "ignoreUnknown: a duplicate field is still refused". The
code written per class keeps one flag per field (`src/features/json/emit.ts:1108`, `emitJsonDecodeBody`).

**Unknown fields** are refused by default at the key's byte ("an unknown key:
code", "an unknown key: errorAt", "nested: an unknown key in an element"),
and with `ignoreUnknown` stepped over whole, nested containers included, and
still checked ("ignoreUnknown: unknown keys and their values are stepped
over", "ignoreUnknown: what is stepped over is still checked"), inside an
array's element and a `| null` field's object too, with every key after a
skipped one still read ("ignoreUnknown: keys stepped over in an element and in
a | null object", "ignoreUnknown: every key after a skipped one is still
read").

**Missing fields** are refused at the object's closing brace, at every depth
("a missing key: errorAt", "an empty object: code", "nested: a missing key in
an element", "nested: a missing key in a | null object").

**A table is checked as the object is.** `jsonDecodeTable` reads through the
same `JsonDecoder` readers as `jsonDecode`, so every refusal in this section
holds for it. `tests/link/json_table` decodes 6,000 random documents both ways,
strict and under `coerce`, and compares the code, the place, the repairs and
every value; two mutants of the decoder in `tests/suite/json-views.js` show
that it notices. A failed strict table has root row 0, so a reader that
forgets to look at the code finds the empty row and no half-written value. An
offset in a string slot is a place in the input the decoder read: a program
that changes those bytes after decoding changes what the table says.

**Type confusion.** Each value is read by the reader of its field's type,
which refuses every other token (`std/json-typed.ts:1338`, `take`): a string
for an integer, an array for a scalar or a class, an object for an array, a
number for a string, `null` for a field that is not `| null`, and a top-level
value that is not an object ("a string for an i32: code" through "null at the
top: code", "nested: an element that is not an object", "nested: an object
where the array is", "nested: null for an array that is not | null").

An integer field takes only an integer written without a fraction or an
exponent, in its range (`std/json-typed.ts:1816`, `integer`): "a fraction for an i32", "an
exponent for an i32", "2^31 for an i32", "-2^31 - 1 for an i32", "-1 for a
u32", "2^32 for a u32", "2^63 for an i64", "-2^63 - 1 for an i64".

`null` inside an array is a type error too ("null in an array of i32: code",
"null in an array of objects: code", "null in an array of strings: code").
Which field types may be read at all is the compiler's rule, held at the call
over every class the call reaches (`src/features/json/typed.ts:2674`, `jsonRefusal`), with a negative
case per way in: `tests/cases/json_reject_field_type`,
`json_reject_nested_field`, `json_reject_nullable_field`,
`json_reject_nested_array`, `json_reject_generic_field`,
`json_reject_enum_nested_array`, `json_reject_map_key`,
`json_reject_map_key_enum`, `json_reject_map_value`,
`json_reject_map_value_nested`, `json_reject_map_value_class`,
`json_reject_map_array`, `json_reject_set_field`, `json_reject_readonly_array`,
`json_reject_readonly_enum_array`, `json_reject_map_value_readonly_array`,
`json_reject_nullable_elements`, `json_reject_interface`,
`json_reject_not_class` and `json_reject_through_generic`.

A `readonly` field is refused for decoding (`json_reject_readonly`), and so is
a class the decoder makes whose constructor takes parameters
(`json_reject_constructor`, `json_reject_constructor_nullable`), a class a
`Map` holds included (`json_reject_map_value_readonly`,
`json_reject_map_value_constructor`). An enum the language refuses never
reaches the rule: one that mixes numbers and strings (`json_reject_enum_mixed`)
and a `const enum` (`json_reject_const_enum`). Neither does `Level | null`,
which the checker refuses as a field and as a map's value (NL2010,
`json_reject_enum_nullable`, `json_reject_map_value_enum_nullable`). A string
enum is read, by the path below.

**The kinds after the first.** A `u64` is read through
the tokenizer's `numberU64`, so it is exact to 2^64 - 1 and every number past
it, below 0 (`-0` included) or with a fraction or an exponent is
`JSON_DECODE_RANGE` ("u64: 2^64: code" through "u64: an exponent: code"); it
is written as its digits from an array the call's own arena scope gives back
("u64: Arena.used() is flat over 1,000 encodes past 2^63").

An enum's number is stored only when it is a member's value, so no enum field
or element holds a value its type cannot ("enum: 1 names no member: code",
"enum: and the field keeps the member it held", "enum array: the members before
it are kept").

**A string enum is read without allocating** (anchored at `936ba0b1`, after
#1627). `JsonDecoder.enumString` (`std/json-typed.ts:1321`) takes one token
and answers `true` only at a string; any other value is `JSON_DECODE_TYPE`.
The code the compiler writes then matches the string's decoded bytes against
the members' strings with the key dispatch a class's keys use
(`emitJsonEnumRead`, `src/features/json/emit.ts:1280`, through `emitJsonDispatch`):
by length, then by a byte, then with `keyIs`. Nothing is copied, an escaped
string matches as its unescaped bytes, and a string that is no member's,
a prefix of one or one byte longer, is `JSON_DECODE_TYPE` with the field,
element or map value keeping what it held. The member's string is written
back from the constant table `String(r)` reads (`emitJsonEncodeEnum`,
`:1243`), escaped by `w.string`. `tests/link/json_enum_string` pins it for a
field, an array, a `| null` array, a `Map` value and a union tag: a
non-member, a prefix (`"admi"`), a longer string (`"admins"`), a number,
another case (`"Admin"`) and a non-member element each answer `-20` at the
byte the value starts, and the field, the array or the map keeps what it held; a member whose string
needs escaping, `"a\"b\\c\n\u0001"`, is written escaped and read back as
itself; and one document holding a field, an array, a `| null` array and a
union tag at once decodes and encodes to the same bytes ("link/json_enum_string:
exits with 0 and stdout matches expected.out").

A `Map`'s duplicate key is refused raw and through an escape ("map: a duplicate
key: code", "map: a duplicate key through an escape: code", "map: é and \u00e9
are one key"), and its non-ASCII keys of two, three and four bytes are one key
each way ("map: escaped non-ASCII keys decode"). `tests/run.js` holds
`round-trip-kinds.txt`, decoded and encoded natively, to
`JSON.stringify(JSON.parse(line))` with each integer past 2^53 kept exact
(`check("link/std_json_typed: each of the ${kindsLines.length} lines of u64,
enums and maps decoded and encoded natively is
JSON.stringify(JSON.parse(line)), u64 exact")`).

**A decoding's map keys are bounded** (JSON-13): a key past `maxMapKeys`,
counted over every map of the decoding, is `JSON_DECODE_MAP_LIMIT` at its own
byte ("map limit: one key past it: code", "map limit: one key past it:
errorAt", "map limit: a map of maps counts every key of every map", "map
limit: and one fewer refuses it", "map limit: 819 small maps, 4,095 keys,
decode", "map limit: 820 small maps, 4,100 keys, are refused", "map limit:
reset clears the count", "map limit: 4,096 keys by default", "map limit: and
not 4,097"); at `0` and below a map takes no key and `{}` still decodes ("map
limit: 0 refuses a map's first key", "map limit: -1 still takes {}"); and
`mapRoom` answers the same under Node (`check("link/std_json_typed: JsonDecoder's readers run under Node and print the expected lines")`).

**A map's string hash is keyed** (JSON-13): 4,096 keys sharing one FNV-1a
hash insert with no key compare, against 8,386,560 under FNV-1a, and two runs
draw two keys ("map_hash_collide: 4096 keys with one FNV-1a hash insert with
under 16 key compares (8,386,560 unkeyed)", "map_hash_collide: the hash key is
filled before main, and differently in two runs"); and the hash is SipHash-1-3
bit for bit ("map_hash_kat: the string hash is SipHash-1-3 folded to 32 bits,
as the reference computes it under key 00..0f").

**A map's integer hash is keyed** (JSON-15): 8,192 `i32` keys whose `fmix32`
share their low 16 bits after the fold insert and are found within 8 times of
as many ordinary keys, where a build by the 0.28 compiler is about 215 times
slower and prints `false` ("map_key_int_collide: native output matches .out").

An enum read that fails stores and pushes nothing, so a failed `5.5`, `2^31`
or `"x"` does not leave the member `0` behind ("enum: and the field keeps
High, not Low, after 5.5", "enum array: nothing is pushed for 5.5"), and a
map value whose read fails is not set ("map: and the map holds only the entry
read before it", "map: and nothing is set for it").

**Key dispatch.** A key is sent to a field by its decoded length, then by one
raw byte where names of that length differ, and `keyIs` compares the whole key
before a field is read, so a key that shares a field's length and bytes but
not its name is still unknown ("names: a key of a name's length and first
bytes: code", "wide: a key of a field's length and first byte").

A key with an escape answers `-1` for its byte and is compared with every name
of its length (`keyByte` in `std/json-typed.ts`), so an escape cannot route a
key past its field or into another ("wide: every key escaped", "names: escaped
field names decode", "names: a duplicate through an escape: code").

**The options and `JsonNumber`** (at `18f35868`). A class's
`static readonly json` is read where the class is declared
(`checkJsonOptions` in `src/features/json/typed.ts`), and the only thing it changes in
the written code is which key a field is dispatched and written under and
whether its missing key stores the initializer: a key still reaches one field
or none, because two fields with one key are refused at compile time, a rename
to another field's own name included (NL2497,
`tests/cases/json_reject_options_wire_collides`), and a renamed field's own
name is then an unknown key ("rename: the field's own name is unknown: code").

A wire name is dispatched by its decoded bytes like a field name, so an escape
neither hides it nor routes a key past it ("rename: escaped wire names
decode", "rename: a wire name twice, once escaped: code").

An optional key that is given is read once and by its field's reader
("optional: given twice: code", "optional: of the wrong type: code"), every
other missing key is still `JSON_DECODE_MISSING` ("optional: a required field
missing: code"), and a missing one sets its field to its initializer, so an
object decoded into again does not keep a value an earlier body gave it
("optional: sets the missing fields back to their initializers").

A `JsonNumber` takes only a number token (`number` in `std/json-typed.ts`): a
string, `null` and an object are `JSON_DECODE_TYPE` ("number: a string: code",
"number: null for a JsonNumber that is not | null", "number: an object"), its
length is the tokenizer's `maxNumberBytes` ("number: past maxNumberBytes is the
tokenizer's error"), and its bytes are reused, so the arena is flat over 1,000
decodes ("number: Arena.used() is flat over them"). It is written back raw
(JSON-14).

Every misuse of the options has its own negative case, and each way the literal
can be reached is pinned: a module constant (`json_reject_options_alias`,
`json_reject_options_alias_whole`), a spread and a computed key, which Phase 0
refuses (`reject_json_options_spread`, `json_reject_options_computed`), a
subclass (`json_reject_options_subclass`) and a generic class
(`json_reject_options_generic`).

**Depth.** The decoding recurses only into a container the tokenizer has
opened, so `maxDepth` bounds it: "limits: depth", and "limits: a depth bomb"
over 1,000 nested objects. An encoding stops at the writer's first failure
(`src/features/json/emit.ts:2348`, `emitJsonStopIfFailed`), so an object that holds itself ends at the writer's
depth limit instead of the stack: "encode: an object that holds itself ends at
the writer's depth", "encode: and through an array".

**The other limits** reach the decoder as the tokenizer's codes: "limits: a
string's bytes", "limits: a number's bytes", "limits: the whole input",
"limits: invalid UTF-8".

**Errors are sticky and nothing panics**: "sticky: a second decode answers the
same code", "sticky: at the same byte", "sticky: reset clears it". After an
error every field still holds a value of its type, because a reader that fails
answers the value the field held or its type's zero.

**What the code may do is what its callers are told.** A decoding is given
facts that say it writes through both arguments, keeps them, allocates and
lets the allocation escape (`markJsonRoute`, `src/analysis/attributes.ts`), so no
caller's arena scope, loop pass, region or `using a = arena()` block reclaims
what a decode stored (`json_reject_arena_block` and `json_reject_arena_wrapper`,
NL2424, `json_reject_region_with` and `json_reject_region_enter` in
`tests/cases`, and "a loop's passes share the pattern" in
`tests/link/json_check_state`).

An encoding hands the writer to the writer's methods and the helpers, whose own
facts the fixpoint carries, and reads `value` only, which is what lets one run
inside such a block ("encode: inside a using arena() block, every pass writes
the same text"). No array a route reaches is laid out inline
(`src/analysis/inline-arrays.ts:752`), and a constructor the decoder calls in another
module is made callable there rather than linked `internal`
(`src/checker/generics.ts:1642`).

**A tagged union's tag is checked** (`tests/link/json_tagged_union`'s
`expected.out`, by label): a tag that names no variant ("unknown", "member"
nested in an array), is missing ("missing") or is not a string ("number") is
`JSON_DECODE_TAG` at the tag's value, or the object's `{` when missing, and the
union keeps `prev`; a variant decoded alone with another's tag is
`JSON_DECODE_TAG` ("alone -26"), and a tag given twice is
`JSON_DECODE_DUPLICATE` ("event -23"). The key `kind` under a union renamed to
`type` is a missing tag ("event -26 0"), not the tag.

**The read-ahead is bounded** (JSON-17): a chain of 15 unions under
`maxDepth` 16, every tag last so every level reads ahead over all of what it
holds, decodes whole ("deep 15 0 -1 15"), and one level more is the
tokenizer's depth error, raised while reading ahead before anything is decoded
("deep 16 -9"). The depth limit is checked by the read-ahead's `skipValue` as
by any read, so no body is read ahead past `maxDepth` levels.
`JsonTokenizer.unionReread` counts the bytes read twice, read through
`JsonDecoder.unionReread()`: the chain re-reads 3,248 bytes of 384 ("deep
reread 3248 of 384 true"), an `Add` of 20 numbers whose tags all come last
1,014 of 545 ("wide reread 1014 of 545 true"), and a tree written tag first,
as `jsonEncode` writes it, none ("tree reread 0 of 153 true"). What pins the
bound is those exact counts: a read-ahead that re-scans more changes them. The
`true` after each, the count checked against `maxDepth` times the input's
length, cannot fail on its own, because the depth limit caps a quadratic
re-scan as well. The counter lives in the tokenizer, not the decoder, as the
decision on #1406 keeps union state out of `JsonDecoder`: `rewindObject`, whose
only caller is `enterUnion`, adds the span it goes back over, from a union's
`{` to the end of its tag, and `reset` clears it. It takes the slot of a field
nothing read, so `JsonTokenizer` stays 120 bytes and a tokenizer that never
rewinds stores no more than before. The keys `unionTag` steps over and then
fails on (an unknown tag, a tag that is not a string) are not counted, and are
read once more at most before the decode stops. It stops at `i32`'s largest
value, which only a `maxDepth` above 128 or an input past about 16.8 MiB at
depth 128 could reach, so no input overflows it.

**A `JsonRaw` value is checked as any value is** (#3170): `raw` steps over
the value with the tokenizer's `skipValue` before it copies a byte, and a
failure there fails the decode at its byte: past `maxDepth` is
`JSON_TOK_ERR_DEPTH` ("raw deep"), past `maxStringBytes`
`JSON_TOK_ERR_STRING_LIMIT` ("raw long"), malformed text
`JSON_TOK_ERR_SYNTAX` ("raw bad"), all in `tests/link/json_kind_union`. With
the failure branch in `raw` removed the decode still reports the code, but
the field is left holding a partial copy and the "raw deep" and "raw bad"
lines print an encode that is not JSON, so the lines fail. A `JsonRaw`'s
buffer is reused across decodes, grown only by `push` past its length.

**A union picked by JSON kind reads one token ahead and never backtracks**
(#3170): `unionKind` takes the next token, answers its kind if a variant takes
it and holds the token back for that variant's reader, so no byte is read
twice (unlike JSON-17's tag search). A kind no variant takes is
`JSON_DECODE_TYPE` at the value's byte ("type number", "type object", "extra
string"), and `null` into a `| null` field is null ("type null"). Two variants
of one kind, a mix of unwrapped and tagged variants, and an unwrapped field of
no one kind are refused at compile time (`json_reject_unwrap_same_kind`,
`json_reject_unwrap_same_kind_nested`, `json_reject_unwrap_mixed`,
`json_reject_unwrap_no_kind`), so the pick is never ambiguous.

**A `$ref` is followed only through the table it is given.** With a class's
`ref: true` option, decoding keeps `$ref` as text in the field `ref` and reads
nothing it names; `jsonResolveRef` (`std/json-typed.ts`) then reads only the
`Map` the caller passes, and answers that map's own object. Each line below is
from `tests/link/json_ref`'s `expected.out`, and the mutants run in review
(each guard removed in turn) failed at least one of them. A ref that does not
start with `#` is `JSON_DECODE_REF_EXTERNAL` and is never opened ("external: a
URL is refused, never fetched", "external: a file is refused, never read",
"external: an empty ref"). A `#` ref that is not the table's prefix, a `/` and
one name is `JSON_DECODE_REF_POINTER` ("pointer: two levels below the table",
"pointer: elsewhere in the document", "pointer: the table's name run into an
entry's", "pointer: a `~` that is not `~0` or `~1`"). The fragment is
percent-decoded before the `~` is unescaped, and the decoded name is looked up
byte for byte ("percent: `%20` reads as a space", "percent: `%7E1` reads as
`~1`, so as `/`", "percent: a lower-case `%7e0` reads as `~0`, so as `~`",
"percent: `%25` is a `%` in the name, decoded once"). A `%` that is not
followed by two hex digits, and a NUL, raw or `%00`, are
`JSON_DECODE_REF_POINTER` ("percent: a `%` before a byte that is not hex",
"percent: a `%` whose second byte is not hex", "percent: a `%` and one hex
digit at the end", "percent: a `%` at the end", "percent: `%00` is refused",
"percent: a raw NUL is refused"). A `%2F` is a `/` between names, so it never
smuggles a separator into a name ("percent: `%2F` is a `/` between tokens, one
level too deep"). A `%23` is not taken as the fragment's `#` ("percent: `%23`
is not a fragment's `#`"). A ref with a `%` allocates one `u8[]` and one
string, each no longer than the ref; a ref without one allocates nothing more
than before. A chain that names an entry twice is `JSON_DECODE_REF_CYCLE` ("cycle:
two schemas that name each other", "cycle: a schema that names itself", "cycle:
a loop one shorter than the cap is a loop"), and one that has not ended after
`JSON_REF_MAX_HOPS` (32) hops is `JSON_DECODE_REF_DEPTH` ("depth: a chain of
JSON_REF_MAX_HOPS refs is followed", "depth: one more ref is refused", "depth: a
loop longer than the cap ends at the cap"), so one call does at most 32 table
lookups and keeps at most 32 names. A class without the option refuses `$ref`
as an unknown key, as before ("off: a class without the option refuses `$ref`
as unknown").

**The arena** is flat over 1,000 decodes of one body into one object ("reuse:
Arena.used() is flat over 1,000 decodes into one object"), and 100 decodes of
changed strings keep the strings and nothing else ("reuse: 100 changed
strings keep only the strings").

### Tests

- `link/${name}: exits with ${wantCode} and stdout matches expected.out`, for
  `std_json_typed`: every line quoted in this section.
- `link/${name}: exits with ${wantCode} and stdout matches expected.out`, for
  `json_tagged_union`: the tagged-union lines quoted above (JSON-17).
- `link/${name}: exits with ${wantCode} and stdout matches expected.out`, for
  `json_kind_union`: the `JsonRaw` and kind-picked union lines quoted above
  (JSON-22).
- `link/${name}: exits with ${wantCode} and stdout matches expected.out`, for
  `json_ref`: the `$ref` lines quoted above.
- `link/std_json_typed: each of the ${lines.length} lines decoded and encoded natively is JSON.stringify(JSON.parse(line))`
- `link/std_json_typed: each of the ${optionsLines.length} lines of JsonNumber fields decoded and encoded natively keeps every number's source text`
- `link/std_json_typed: each of the ${kindsLines.length} lines of u64, enums and maps decoded and encoded natively is JSON.stringify(JSON.parse(line)), u64 exact`
- `link/std_json_typed: under Node, jsonDecode panics naming the erased types (class C)`
- `link/std_json_typed: JsonDecoder's readers run under Node and print the expected lines`
  and `link/std_json_typed: readers.ts built natively prints the same lines`:
  each integer reader at both ends of its range, under Node too, where an
  `i64` is a BigInt, and `JsonNumber`'s readers, `setText` and
  `jsonEncodeNumber`.
- `${name}: rejected with ${needles.map((n) => `"${n}"`).join(", ")}`, for
  each `tests/cases/json_reject_*` case named above.
- `link/${name}: exits with ${wantCode} and stdout matches expected.out`, for
  `json_check_state`: the JSON-25 and JSON-28 lines quoted above.
- `json_check_threads`: one patterned class decoded on four threads at once.
- `link/${name}: exits with ${wantCode} and stdout matches expected.out`, for
  `json_optional_default`: the JSON-23 and JSON-24 lines quoted above.
- `link/${name}: rejected with "${needle}"`, for `json_reject_default_value`,
  `json_reject_default_twice`, `json_reject_default_conditional`,
  `json_reject_default_ctor_extra`, `json_reject_default_ctor_args`,
  `json_reject_default_nested_extra` and `json_reject_unknown_rest`
  (JSON-23, JSON-24).
- `performance gate: ${source} compiles with no performance warning (--number-mode ${mode})`,
  for `std/json-typed.ts` in both number modes.
- `${name}: native output matches .out`, for `map_key_int_collide`
  (JSON-15), and the `map_hash_collide` and `map_hash_kat` lines quoted above
  (JSON-13).

## The dynamic tree

`nish/json-value` (#617, for #597): `JsonDocument`, which parses any JSON text into a
tree of `JsonValue` handles over the tokenizer above, and writes one back
through `JsonWriter`'s `stringBytes` and `keyBytes`.

**Anchors.** Every `file:line` in this section is at `1000734d` on
`feature/json-parity/json-value`, except JSON-18 to JSON-21, which anchor at
the change that made them (#2453).

**Result.** 93 of JSONTestSuite's 95 `y_` files parse under the default and
are written back as `JSON.stringify` lays out `JSON.parse`'s value, with each
number as it was written, minified and indented. The other two
(`y_object_duplicated_key.json`, `y_object_duplicated_key_and_value.json`)
are refused by the default for their repeated key, and parse to `JSON.parse`'s
value under `JSON_VALUE_DUPLICATE_LAST`. Every other file gets the tokenizer's
own verdict at the same byte, with the depth limit held to the writer's 64. A
repeated key is refused by default, which closes JSON-3 for `JsonDocument`
callers.

The parse keeps its own stack, the duplicate check costs n log n
comparisons per object whatever the keys are, a tree built through `push` and
`set` cannot hold itself, a handle from an earlier document reads as nothing,
the document's memory is at most `maxValues` × 46 bytes of arrays plus the
decoded text of what it holds, which is O(input) and bounded by
`maxTotalBytes`, and a reused document keeps
the arena flat across parse, read and write. Nothing an input holds panics.
JSON-10 and JSON-18 to JSON-20 are fixed; JSON-21 is decided; JSON-8, JSON-9
and JSON-11 are accepted, all Low.

### Scope

| File | What |
| --- | --- |
| `std/json-value.ts` | `JsonDocument`: `parse`, `parseRanged`, `parseText`, `parseTextRanged`, `close`, `closeRanged`, `duplicateKeys`, `duplicateKeysRanged`, `repeat`, `sortPending`, `sortPendingRanged`, `index`, `handle`, `newNode`, the readers (`kind` to `f64`, `isFinite`, `unsigned`, `readNumber`, `nonFiniteAt`, `nonFiniteF64`), the ranges (`start`, `end`, `keyStart`, `keyEnd`, `hasValueRange`, `hasKeyRange`, `rangeArrays`, `ownRanges`, `keySlot`, `setRange`, `setKeyRange`), the builders (`new*`, `push`, `set`, `adoptable`, `append`, `moveSlots`, `moveKeyRanges`), `write`, `stringify`; the helpers `jsonValueGet`, `jsonValuePut`, `jsonValueRoom`, `jsonValueRoomI32`, `jsonValueCompareBytes` |
| `std/json-equal.ts` | `jsonEqual` and its pair stack (`jsonEqualPair`, `jsonEqualLeft`, `jsonEqualRight`), `jsonEqualSortedMembers` (JSON-20 and JSON-21 only) |
| `std/json.ts` | `JsonWriter.key`, `keyQuoted` and `string`, with `writeQuotedKeySlow`, `fillQuotedKey`, `jsonWriterPutString`, `putPlain`, `putEscaped`, `longEscapes`, `longAt`, `wordEscapes`, `wordAt`, `byteAt` and `copyText`; `JsonWriter.i32`, `u32` and `i64`, with `putI32`; `JsonWriter.keyBytes` and `stringBytes`, `jsonWriterPutBytes`, `jsonWriterBreakBeforeKey`; `JsonWriter.f64`'s `jsonWriterPutF64` and `jsonPutF64Walk`, which a native build replaces with the runtime's `nish_json_put_f64` (its bounds are [`runtime.md`](runtime.md)'s); `jsonPutString` and `jsonPutStringWalk`, which a native build replaces with `nish_json_put_string` (the same) |
| `std/molecules/json-escape.ts` | `putJsonBytes`, with `putJsonRuns` and `spanEnd`, which `jsonWriterPutBytes` calls; their `shortEscape`, `lowerHexDigit` and `isPlainByte`; `putJsonEscape`, which `jsonPutStringWalk` calls too; not for secrets, because its time depends on the bytes |

### Threat model

The tokenizer's: the attacker writes the body. A win here is a member read
differently from another parser's reading of the same text (duplicate keys, a
number rounded where the text was exact), a handle that reads another value's
memory, a panic, a recursion or an allocation the limits do not bound, or a
write that never ends. The program is trusted: it chooses the limits, the
duplicate policy, and what it builds.

### Findings

| Id | Severity | Where | Description | Disposition |
| --- | --- | --- | --- | --- |
| JSON-8 | Low | `std/json-value.ts:1357` (`findKey`) | `get` and `set` find a key by scanning the object's members, so a program that calls `get` once per member of an object the peer sized does work quadratic in that size. The parse itself never scans: its duplicate check sorts. | **Accepted.** It is in the module header and the guide, which say to walk a large object once with `keyAt` and `at`; an index per object would cost every parse an allocation the reuse rule is there to avoid. |
| JSON-10 | Low | `std/json-value.ts:1142` (`newNode`) | A document keeps, for its life, 17 bytes of arrays per value (`kinds` 1, `first`, `count`, `room` and `parent` 4 each), 28 per member of a container (three slot arrays and four pending arrays, 4 bytes each), and the decoded bytes of every string, key and number. `[0,0,…]` is 2 bytes of input per element and 17 + 28 + 1 = 46 bytes of document, 23 times its size; the arrays grow by doubling, so their capacity is up to twice what is used and the copies they outgrew stay in the arena, about four times 46 bytes per value at worst. A document parsed with `parseRanged` keeps 20 bytes more per value (`valueStart` and `valueEnd` 4 each, `slotKeyStart` and `slotKeyEnd` 4 each per member, and `pendingKeyEnd` 4 per pending member), 66 in all; a document only ever parsed with `parse` never makes the range arrays and the figure is 46, while one that kept ranges before keeps those arrays at the size they grew to. A peer that sends the 16 MiB default `maxTotalBytes` of it could hold some 1.5 GB of a long-lived server's arena. | **Fixed.** `maxValues` caps the values one document holds, `JSON_VALUE_DEFAULT_MAX_VALUES` (262,144: about 12 MB of arrays in use, 48 MB at worst) unless the program sets it, at most `JSON_VALUE_MAX_VALUES` (4,194,304, about 193 MB in use), and one more is `JSON_VALUE_ERR_VALUES` at the byte of the value that does not fit ("values: a fourth is JSON_VALUE_ERR_VALUES at its first byte", "values: a builder past the cap"). The cap bounds the per-value arrays only: a document holds at most `maxValues` × 46 bytes of them (× 66 through `parseRanged`: about 17 MB at the default cap, 69 MB at worst, 277 MB at `JSON_VALUE_MAX_VALUES`), plus the decoded text of its strings, keys and numbers, which is O(input) and bounded by `JsonLimits.maxTotalBytes`, with the same doubling slack. The clamp to `JSON_VALUE_MAX_VALUES` is pinned without building four million values: the check sets the count in use to 2^22 − 1 by hand and holds the next value to `JSON_VALUE_ERR_VALUES` with `maxValues` at 2^31 − 1 ("values: the value at index 2^22 - 1 is made, the one at 2^22 is JSON_VALUE_ERR_VALUES whatever maxValues says"), which fails when the clamp is removed. |
| JSON-11 | Low | `std/json-value.ts:1198` (`index`) | A handle carries a 9-bit generation that moves on at every `parse` and `clear`, so a handle kept across documents names nothing in the next one. The generation has 511 values and moves by one at a `clear`, one at a parse and two at a parse that fails ("stale: a clear bumps the generation by one, a parse by one, a failed parse by two"), so a handle kept across exactly a multiple of 511 of those steps names a value of the current document again. | **Accepted.** Keeping a handle across documents is a program error the module header and the guide forbid; the generation catches it in all but one case of 511, and more generation bits would cap a document at fewer values. "stale: 511 generations later it names the new root, as documented" pins where the check stops. |
| JSON-9 | Low | `std/json-value.ts:2016` (`append`) | A built container that outgrows its slots moves them to the end of the slot arrays and leaves the old ones unused until `clear` or the next `parse`, so building alternately into many containers holds up to about twice the slots it uses. Parsing does not do this: each container's members are placed once, at its close. | **Accepted.** What a program builds is the program's; the waste is bounded by a constant factor and released by `clear`. |
| JSON-18 | Low | `std/json-value.ts:2100` (`storeSpan`), `:2145` (`copySpan`) | Both copies stored each byte with `uncheckedSet` from `nish:unsafe`, so that a store outside `buf` was ruled out only by the comment that the one test of the span's end against the buffer bounds every store. A `--deny-panics` program reached them as unchecked sites, which nothing checks. | **Fixed.** Each byte is stored as `buf[k] = …`, an index the prover discharges from the loop's `k < end` and the test of `end` against `buf.length` before it; a slip in either is now a compile refused under `--deny-panics`, not a write outside `buf`. Pinned by `tests/link/std_json_proven_stores`, built with `--deny-panics`, whose `expected.panics` lists every index and overflow site of `storeSpan` and `copySpan` as proven ("link/std_json_proven_stores: --emit-panics matches expected.panics" fails on an `uncheckedSet` site, which the file would list as `unchecked`), and by its lines "storeSpan: 4 bytes, \"hi\"", "storeSpan: a line break refuses, -1", "storeSpan: the stop byte refuses, -1", "copySpan: 5 bytes, there" and "copySpan: a span past the text, -1". |
| JSON-19 | Low | `std/json-value.ts:1142` (`newNode`) | `newNode` wrote a value's kind at `v` when `kinds` held it and otherwise pushed one, and the four columns did the same through `jsonValuePut`. Were a column ever two or more short of `v`, the push would land at its length, not at `v`, and the handle would name a slot nobody wrote: a made-up value read back as a real one. `top` grows by one per value, so the columns are never more than one short, and no input reaches it. | **Fixed.** `newNode` tests all five columns' lengths before it writes. When every column is exactly `v` long it pushes onto each, and when every column holds `v` it stores at `v` in each. Any other case, a negative `v` included, answers `JSON_VALUE_ERR_VALUES`, the error it already gives a document at its value limit, so the handle never names a slot nobody wrote. The pushes need no index test, so the parse path runs fewer instructions than `jsonValuePut`'s per-column test did (cachegrind in one container, against `main` built in the same container: `std-json-value-parse` 341,809,883 to 338,449,983, −0.98%; `std-json-value-reuse` 323,029,049 to 319,549,084, −1.08%; `std-yaml-json-load` 265,232,415 to 264,140,269, −0.41%). No input reaches the new error, since `top` grows by one per value; `tests/link/std_json_value` reaches it by setting `top` past the columns by hand ("values: a value past what the columns hold is JSON_VALUE_ERR_VALUES, not a slot nobody wrote", which fails when the length test is removed and the push lands short of `v`). Also pinned: every index and overflow site of `newNode` is proven ("link/std_json_proven_stores: --emit-panics matches expected.panics"), a parse of 1,000 values reads back its last value ("newNode: 1000 values, the last 999"), and the clamp to `JSON_VALUE_MAX_VALUES` still refuses value 2^22 after 2^22 are built ("values: the value at index 2^22 - 1 is made, the one at 2^22 is JSON_VALUE_ERR_VALUES whatever maxValues says"). |
| JSON-20 | Low | `std/json-equal.ts:174` (`jsonEqual`) | The comparison kept its pending values on two stacks pushed in step, and answered `false` when the right one was empty while the left was not: an answer made up for a state the pushes never produce, kept only because the prover needed the right stack's length for its index and its pop. | **Fixed.** The two handles of a pending pair are one `i64` on one stack (`jsonEqualPair`, high half `x`, low half `y`), pushed and popped together, so there is no second length to disagree and the invented `false` is gone; the only `false` answers left are a handle that names no value, or a kind, a boolean, a number, a string, a length or a key that differs. What pins the single-stack form is that `tests/link/std_json_proven_stores`'s `expected.panics` records every index, pop and overflow site of `jsonEqual` as proven, with one stack and no invented answer. The answers are checked by "jsonEqual: members in another order, true" and "jsonEqual: one leaf differs, false" there, which pass on the old form too, and by the checks of `tests/link/std_json_equal` (among them "depth: 100000 levels compare without recursion" and "depth: and differ by one level"). |
| JSON-21 | None (a property, recorded) | `std/json-equal.ts:113`–`:116`, `:141`–`:142` (`jsonEqualSortedMembers`) | The merge sort of an object's keys computes `lo + width`, `mid + width` and `width * 2` in `u32` and clamps each to `n`. | **Decided: kept.** `lo`, `mid`, `width` and `n` are each `0..n`, and `n` is the member count of one object, at most `JSON_VALUE_MAX_VALUES` (2^22), so no sum or double nears 2^32 and the `u32` widening never wraps; it is there so the prover sees no `i32` overflow. The clamp to `n` is what the merge needs at a run's ragged end, and it is reached by any object whose member count is not a power of two: "canonical: an odd member count keeps its last member" in `tests/link/std_json_equal` (three members, member 0 sorting first) fails when the clamp on `hi` is removed, because the unclamped run reads past `n`, where `jsonEqualAt` answers member 0. The clamps on `mid` and on the doubled width are not separately checked. The widening's wrap is reached by no input and is untested. |

The tree closes JSON-3 for its callers: a repeated key is
`JSON_VALUE_ERR_DUPLICATE` at `std/json-value.ts:869` (`:906` in `duplicateKeysRanged`), with `errorAt` at
the first key that repeats an earlier one, unless the program sets
`duplicates` to `JSON_VALUE_DUPLICATE_LAST`, which is `JSON.parse`'s reading.

**Untested guards.** These `JSON_VALUE_ERR_VALUES` returns on the parse path are
read from the code only, since no input reaches them: `storeString`,
`storeSource` and `storeSourceRanged` answer `-1` when the store's end would pass
2^31 − 1 (`std/json-value.ts:1066`, `:1086`, `:1118`; `parse` and `parseRanged`
fail on it at `:512`, `:516`, `:632` and `:636`). A parse decodes no more bytes
than it reads, so that end stays under the text's `i32` length. `close` and
`closeRanged` fail when a run of slots or pending members would pass 2^31 − 1
(`:753` and `:770`; `:803` and `:822` in `closeRanged`), and a document never
uses that many: a container's slots, the ones its moves leave behind included
(JSON-9), come to at most four per member plus four, so the 2^22 values a
document holds use at most 2^25 slots. The same holds for `append`'s count guard
(`after < 0`, `:2027`): a container's count rises past 2^31 − 1 only if it
holds more values than a document can. The builders' guards on the same limits
are tested: see "The builders' limits" below.

### Properties verified

Each is pinned by a line of `tests/link/std_json_value`'s `expected.out`
(quoted) unless another check is named.

**One reading of a text.** Every `y_` file parsed and written back is the
tokenizer's canonical form of it ("JSONTestSuite: every y_ file parsed and
written is the tokenizer's canonical form of it"), and under Node, `JSON.parse`'s
value with each number as written, minified and indented (`tests/run.js`,
below). Every `n_` and `i_` file gets the tokenizer's code at the tokenizer's
byte ("JSONTestSuite: every n_ and i_ file gets the tokenizer's verdict, code
and offset"), and so does each limit ("errors: the depth limit is the
tokenizer's" and the two after it).

**Duplicate keys** are refused at every depth and through an escape that
decodes to the same key ("duplicates: a repeated key is refused at the
repeat" through "duplicates: an escape that decodes to the same key is a
repeat"), on the sorted path past eight members as on the pairwise one
("duplicates: a repeat of the first key at the end of forty", "duplicates: a
repeat in the middle of forty is named before a later one").

Under `JSON_VALUE_DUPLICATE_LAST` the answer is `JSON.parse`'s on both paths
("duplicates: LAST keeps the first place and the last value", "duplicates: LAST
past eight members keeps each first place and each last value", and the two
`y_` files, "JSONTestSuite: and merged as JSON.parse merges them under LAST");
the policy is read at each parse ("duplicates: switching back refuses again on
the next parse").

**Numbers are kept.** A number's text is what is written back
("numbers: every one written back as its text, byte for byte"), and each reader
answers only for text that fits it: `i64` and `u64` at both edges and one past
each ("numbers: i64 max" through "numbers: u64 max + 1 is neither, and keeps
its text"), with `u64` read without wrapping under Node too. `isIntegral` is
the tokenizer's, and false on any other kind and on a handle from an earlier
parse ("numbers: isIntegral is false on a string, a literal, an array and an
object", "numbers: isIntegral is false on a handle from an earlier parse").

**Handles.** A handle from before a `parse` or a `clear`, failed parses
included, reads as no value in every reader and is refused by every builder,
even when the document was refilled with one of the same shape
(`std/json-value.ts:1198`, `index`, which every public method goes through;
"stale: the old root names nothing after a same-size refill" through "stale:
and after a larger refill", and "stale: a clear bumps the generation by one, a
parse by one, a failed parse by two"; under Node too, in
`link/std_json_value: every public method of JsonDocument runs under the Node
prelude and prints the expected lines`).

So do a negative handle and one past the last value ("readers: kind of -1 is
NONE", "clear: every handle names nothing", "errors: a failed parse leaves no
value"). Where the generation wraps is JSON-11.

**The builders' limits.** Every builder that stores bytes (`newString`,
`newNumber` and `newI64`, plus `set` of a new key) answers
`JSON_VALUE_ERR_VALUES` when the byte store's end would pass 2^31 − 1, and so
does every builder that appends a slot (`push` and `set`), with nothing
kept. The check sets `byteTop` and `slotTop` near the limit by hand. The
checks are "full: newString past 2^31 - 1 stored bytes" through "full: set
of a new key past 2^31 - 1 stored bytes", "full: push past 2^31 - 1 slots",
"full: set past 2^31 - 1 slots", and the two "full: and nothing is kept"
lines. Each fails with its guard removed: `storeText`'s end check
(`std/json-value.ts:2264`) for the byte checks, and `grownTop < 0` in
`append` (`:2036`) for the slot checks.
`keys` answers an object's keys in member order and none for any other
value or no value ("keys: in member order, decoded" through "keys: a new key
comes last, a replaced one keeps its place"). "keys: an array has none" and
"keys: a string has none" fail without its kind check (`keys`, `:1316`).

**Depth and termination.** The parse keeps its own stack of open containers,
so the tokenizer's depth limit bounds the work and nothing recurses
(`std/json-value.ts:413`, the constructor's cap, read by `parse` (`:461`) and `parseRanged` (`:572`)), and that limit is held to the writer's 64, so a
document the parse accepts always writes back ("depth: 64 nested arrays parse
and write back whole", "depth: 65 is the tokenizer's DEPTH at the 65th
bracket", "depth: 128, the tokenizer's own default, is refused at the same
bracket").

A value is in at most one container, and adding
one already in a container, a container to itself, or a container to anything
inside it is `JSON_VALUE_ERR_ATTACHED` (`std/json-value.ts:1986`, `adoptable`;
"builders: push of an array into itself", "builders: push of the root into its
own grandchild", "builders: set of an object on itself"), so a tree is finite.

`write` recurses one level per container and stops at the writer's first
failure, so a parsed tree deeper than the writer allows ends at
`JSON_WRITE_TOO_DEEP` only for a built tree ("depth: a built tree 65 deep
writes JSON_WRITE_TOO_DEEP"). This holds through `push` and `set`: the
"Internal" `append` skips the check, and Nish has no private members, so the
guarantee is the public methods'.

**Node.** Under `runtime/nish.mjs` a string is UTF-16, and `parseText` and the
builders take one byte per code unit, so non-ASCII text is stored differently
there than natively; `parse` over a `u8[]` reads the same bytes both ways, and
the Node check is ASCII for that reason.

**A number goes out in place.** `JsonWriter.f64` writes a finite double
through `jsonWriterPutF64`, which a native build lowers to one call of
`nish_json_put_f64` on the writer's buffer, its length and its cursor: the
digits are formatted on the runtime's stack and copied only when all of them
fit, so the write makes no string and a write that does not fit is the
writer's `JSON_WRITE_FULL` with the cursor and the buffer as they were, as for
every other write.

NaN and the infinities never reach it: `f64` writes `null`
for them, or fails strict. The bytes are `JSON.stringify`'s (`-0` is `0`;
`link/std_json_writer` against Node, and "json_f64_seam: seam.ts built
natively writes through the kernel and prints seam.out", which holds the
exact fit and the one byte short), and the recognition is the standard
library's only: a root-package `std/json.ts` calls its walk ("json_f64_seam:
std/json.ts compiled as a root is an ordinary module, so JsonWriter.f64 calls
its walk and not the kernel").

**A string goes out in place too.** `jsonPutString` checks its source
window against the source array (`-1` when it lies outside), and a native
build lowers its walk to one call of `nish_json_put_string` on the
destination's data, its length and the cursor: the plain bytes go sixteen at
a time, each escape is written only when all of it fits, and a string that
does not fit answers `-1` with the bytes from the cursor on written as far as
they went. The bytes are `JsonWriter.stringBytes`'s, held by
`tests/link/std_json_writer/put-string.ts` on every byte value at every
offset of strings up to 40 bytes and on 2,000 pseudo-random strings, natively
and under Node, each also into a destination one byte short ("json_string_seam:
put-string.ts built natively writes through the kernel and prints
put-string.out"); the cursor and room bounds are `tests/runtime-test.c`'s.
The recognition is the standard library's only, as for `f64`
("json_string_seam: std/json.ts compiled as a root is an ordinary module, so
jsonPutString calls its walk and not the kernel").

**The sort is n log n.** An object of more than eight members is checked by a
bottom-up merge sort of its keys (`std/json-value.ts:936`, `sortPending`, and `:993`, `sortPendingRanged`), so no choice of
keys makes the check quadratic, as a hash table's collisions could.

**The arena.** Values read back whole after `churn()` has reused whatever a
wrongly released array would have freed ("reuse: a parsed tree reads back
whole after churn" and the four after it), and 10,000 parses, reads and
writes into one reused document and buffer leave `Arena.used()` where they
found it ("alloc: Arena.used() is flat across every one, parseFloat's numbers
and the write included").

The write allocates nothing because strings and keys
go out through `keyBytes` and `stringBytes`, which escape a window of the
document's bytes exactly as `key` and `string` escape a string of them
("JSONTestSuite: every key and string of every y_ file is written by keyBytes
and stringBytes as key and string write it"; `tests/link/std_json_writer`,
"bytes: every byte value, minified, as string and key write it" and the lines
after it). A window outside its array is `JSON_WRITE_BAD_WINDOW` before
anything is written (`std/json.ts:1730`, `jsonWriterWindowOk`, which `keyBytes` (`:1338`) and `stringBytes` (`:1381`) call; "bytes: a
negative offset" through "bytes: keyBytes refuses a negative offset").

`key` and `string` test and copy a string's bytes eight at a time past the
first four (`longEscapes` in `putPlain`, `std/json.ts`), and four at a time at
its two ends and in a string that has an escape (`wordEscapes`, `putPlain` and
`putEscaped`). Either test may answer that a plain byte needs an escape, which
only sends the string, or its word, to the step that takes a byte at a time. It must never pass a quote, a backslash or a control byte,
which would end the string early or make the text invalid.
`tests/link/std_json_writer_plain` puts each of 44 byte kinds at every
position of every length from 0 to 36 as `string` and `key`, with exact room and
with 1 to 8 bytes too few, and compares a hash of the text with one of
`JSON.stringify`'s. `keyQuoted`, which copies what its caller has escaped, is
held there on plain names of those lengths only. The compiler calls it in two
places: for a class's field names in `jsonEncode`, and for a `key` whose
argument is a string literal (`quotedKeyOf`,
`src/features/json/literal-key.ts`). Both pass only constants that `jsonQuote`
escaped at compile time, and a key that is not a literal is scanned by `key`.

`keyQuoted` is a public method, and nothing enforces its `@internal`. Its bytes
go in raw, on every path: the indented and the nearly full ones too, which
went through `key` and were escaped while `keyQuoted` still took the plain name
beside the quoted one. A program that calls it
itself must pass only a name that is quoted and escaped already. Nothing checks
that, at compile time or at run time, so an untrusted string given to it can
end the key early and add fields of its own.

`tests/link/json_writer_literal_keys` writes 25 keys, with quotes, backslashes,
control bytes, a NUL, DEL, non-ASCII, U+2028, U+2029 and unpaired surrogates,
as a literal and as a variable, in seven states of the writer, minified and
indented, into every buffer of 0 to 80 bytes, and counts a write whose
error, cursor or buffer differs, in the bytes past the cursor too.

### Tests

- `link/${name}: exits with ${wantCode} and stdout matches expected.out`, for
  `std_json_value` and `std_json_writer`: every line quoted in this section.
- `link/std_json_value: each of the ${files.size} y_ files of JSONTestSuite parsed and written natively, minified and indented by 2, is its text laid out as JSON.stringify lays it out, numbers as written`
- `link/std_json_value: every public method of JsonDocument runs under the Node prelude and prints the expected lines`
  and `link/std_json_value: the same node.ts, built natively, prints the same lines`.
- `performance gate: ${source} compiles with no performance warning (--number-mode ${mode})`,
  for `std/json-value.ts` and `std/json.ts` in both number modes.
- `link/std_json_proven_stores: exits with 0 and stdout matches expected.out` and
  `link/std_json_proven_stores: --emit-panics matches expected.panics`, built
  with `--deny-panics` (JSON-18 to JSON-20).
- `link/std_json_writer_plain: exits with 0 and stdout matches expected.out` and
  `link/std_json_writer_plain: main.ts under Node prints expected.out`, the
  four-byte and eight-byte escape tests; `link/std_json_writer_arena: exits with 0 and stdout
  matches expected.out`, the HTTP Arena `/json` body in a
  buffer of every size up to one byte more than it needs. The first also pins
  the cursor a refused write leaves, for a value, a key and a quoted string.
- `link/std_json_writer_plain: a code unit past 255 is written as 255 under Node`,
  the word loops clamping as the byte loops do.
- `link/std_json_equal: exits with 0 and stdout matches expected.out` (JSON-20,
  JSON-21).

## The recovering reader

`nish/json-recover` (#2041): `JsonRecoverReader`, which reads a JSON text the
parsers above refuse, reports each syntax error and repeated key with its
range, and builds what tree is left in a `JsonDocument`. A linter runs it on a
document `parseRanged` has refused; the strict paths above do not call it.

**Anchors.** Every `file:line` in this section is at `9d814f42a` on
`feature/wp70-linter-surface/s2-json-recovery`.

**Result.** The reader answers any text up to the document's `maxTotalBytes`
with a tree, or with a negative code. Nesting uses no stack, repeated keys are
found by sorting, and the errors kept, the keys and the values each have a
limit, and a reader and a document used again keep no memory from one read to
the next. JSON-29 and JSON-31 are fixed; JSON-30 is accepted; all three are
Low.

### Scope

| File | What |
| --- | --- |
| `std/json-recover.ts` | `jsonRecoverErrorName`; `JsonRecoverReader`: `read`, `errorCount`, `errorCode`, `errorStart`, `errorEnd`; the recovery (`tree`, `closer`, `open`, `member`, `skip`, `addKey`, `hold`, `scalar`, `store`, `finish`, `close`, `closeArray`, `closeObject`), the repeated keys (`settleOpen`, `settleRepeats`, `sortKeys`, `mergeKeys`, `compareKeys`), the errors (`report`, `listErrors`, `list`, `side`), the scanner (`next`, `scan`, `scanWord`, `word`, `digitsEnd`, `scanNumber`, `scanComment`, `scanString`, `scanEscape`, `scanHex`, `putUnit`, `putByte`), and the helpers after the class |

The document it fills is [the dynamic tree](#the-dynamic-tree)'s.

### Threat model

The attacker writes the text, and it is broken on purpose. A win is a panic, a
read that does not end, memory or time the limits do not bound, or a range
outside the text, which a program would use to underline the error. The
program is trusted: it chooses the limits, and it calls this reader only where
a guess at a broken text is wanted.

A tree read from a broken text is such a guess. Another parser that recovers
may guess differently, so a program must not decide what a peer may do from
it: it takes the strict parser's refusal for that.

### Findings

| Id | Severity | Where | Description | Disposition |
| --- | --- | --- | --- | --- |
| JSON-29 | Low | `std/json-recover.ts:624` (`member`) | A key costs the reader 40 bytes of arrays and its decoded text, whether or not a value follows it. A key with no value adds none to the document, so the document's `maxValues` never counted it: `{"a","a",…}` is 4 bytes of text for each such key, held only by `maxTotalBytes`. | **Fixed.** The keys of a text, whatever object each is in, are held to the document's `maxValues` too, and one more ends the read with `JSON_VALUE_ERR_VALUES`. Before, "limits: one more key" and "limits: whatever object it is in" got a handle where they expect the code. |
| JSON-30 | Low | `std/json-recover.ts:1074` (`scanString`), `:1162` (`putUnit`) | A string in the tree need not be valid UTF-8. Half a surrogate pair written as an escape is kept as its own three bytes, and bytes in the text that are not UTF-8 are copied as they are; neither is an error. The strict parsers refuse both. | **Accepted.** An editor's text is shown as it is, and jsonc-parser reports neither. The module header says that strings are not checked. Pinned by "strings: half a pair is its own three bytes" and "strings: bytes that are not UTF-8 stay", each beside the strict parser's refusal of the same text. |
| JSON-31 | Low | `std/json-recover.ts:722` (`store`) | Each decoded string and key was made a string of its own before the document copied it. That string stays in the arena, so a program that keeps one reader and one document for many texts, as a linter or an editor's server does, grew by every text's strings with no limit. A 182,001-byte text of 7,000 members took a process to 13,008 KB of resident memory at one read, 37,480 KB at 100 and 332,908 KB at 1,000. | **Fixed.** A string with no escape is copied from the text into the document, and a decoded one from the reader's own bytes, which the next read uses again. The same reads peak at 13,020, 13,164 and 13,292 KB. Before, the four `memory:` lines quoted below failed. |

**Untested guards.** These are read from the code only, since no input reaches
them. `scalar` answers `JSON_TOK_ERR_TOTAL_LIMIT` when the document cannot
store a string or a number (`:684`), which takes 2^31 − 1 stored bytes;
`maxTotalBytes`, an `i32` checked first, keeps the text shorter than that. The
helpers `intAt`, `putInt`, `lessOf`, `plusOf` and `stepOf` (`:1200` to
`:1218`) answer a fixed value for an index or a sum out of range, where the
code never takes them. `limit` never exceeds 64, so `open*` never hold more
than 64 entries.

### Properties verified

Each is pinned by a line of `tests/link/std_json_recover`'s `expected.out`
(quoted) unless another check is named.

**Nesting is bounded and uses no stack.** The open containers are entries of
arrays (`:530`, `tree`), not calls. `open` (`:578`) refuses the container past
`maxDepth` with `JSON_RECOVER_ERR_DEPTH`, at that container, and ends the read
("depth: 64 containers are read", "depth: 65 are not", "depth: the error is at
the container too deep"). `maxDepth` is read as at most 64 whatever the
program sets ("depth: a higher maxDepth is still 64") and as 0 below 0
("depth: below 0 no container is read"). With the check in `open` removed,
ten of the `depth:` lines fail.

**Every read ends.** This is read from the code, and fuzzed; no test fails for
it alone. A turn of `tree` reads a token past, closes a container, or skips to
the next comma or closing mark, which the next turn reads, and `skip` (`:640`)
stops at the end of the text. `scan` moves past at least one byte of any text
that is left. The fuzz target runs under `-timeout=1`, which reports a read
that does not end as a crash.

**Errors do not grow without limit.** A text can hold more errors than bytes.
The reader keeps the first `maxErrors` of them (65,536 unless the program sets
another), at 16 bytes each, and counts the rest in `dropped`, with the same
tree ("limits: fewer kept, the same tree", "limits: the first ones", "limits:
the rest are counted", "limits: none kept, the same tree", "limits: below 0 is
none"). With `dropped` not counted in `report`, "limits: all of them counted",
"limits: below 0 is none" and a `depth:` line fail.

**The text and the values are held to two of the document's limits**,
`maxTotalBytes` and `maxValues`. Its limits on nesting and on the length of a
string or a number are not used: the reader has its own `maxDepth`, and a long
string or number is bounded by the text. A text longer
than `maxTotalBytes` is refused before it is read ("limits: a text as long as
maxTotalBytes", "limits: one byte more", "limits: which reads nothing"), and a
value past `maxValues` ends the read ("limits: as many values as the document
holds", "limits: one more"). That value is the end of the read: what follows it
is not scanned, so no error is reported after it ("limits: a value too many
before an unknown word", "limits: is the end, and the word is not read"). A
read that failed leaves the reader usable
("limits: and the reader still reads", "limits: with failed reset").

**A read takes no memory a read before it left free.** Reading the same text
again with the same reader and document leaves `Arena.used()` where it was
("memory: reads of plain strings and keys take none", "memory: nor of escaped
ones", "memory: nor of numbers, words and bad tokens", "memory: nor of
repeated keys"). What the two hold grows only for a text that needs more than
any before it did.

**Repeated keys cost n log n.** `sortKeys` (`:854`) is a merge sort, so no
choice of keys makes the check quadratic. One object of 100,000 different
keys and one of 100,000 repeats are each read inside five seconds ("wide:
inside five seconds", "wide: inside five seconds too"); both lines fail when
the check scans the object's keys for each member. The tree keeps the last
value at the first place, and each repeat is an error ("repeats: the last
value, at the first place", "repeats: an error at each repeat"). A read that
ends early reports the repeats before its end as well: `settleOpen` (`:455`)
settles the objects still open, at most `maxDepth` of them, and without it
"depth: the repeats in the objects left open are errors too" and "limits:
leaves the repeat an error" fail.

**Comments hide nothing past the text's end.** A comment is skipped, as one
error unless `comments` is `true` ("comments: skipped by default", "comments:
each one an error", "comments: skipped when accepted"). One that is never
closed runs to the end of the text and is an error either way, and its range
ends with the text, where jsonc-parser's ends one past it ("differences: an
unclosed comment ends with the text").

**The recovery is jsonc-parser's.** On the 940 documents of
`tests/json-recover`, with comments refused and accepted, every error's code
and range and every value and its range is what jsonc-parser 2.2.1 answers, as
`@stoplight/json` 3.21.7 drives it, natively, under Node and in the
`--emit-ts` output, where each byte of a lone surrogate is U+FFFD. The places
where the two differ on purpose are the `differences:` and `depth:` lines.

### Tests

- `link/${name}: exits with ${wantCode} and stdout matches expected.out`, for
  `std_json_recover`: every line quoted in this section.
- `link/std_json_recover: every error and value read from tests/json-recover, ${mode === "strict" ? "comments refused" : "comments accepted"}, is jsonc-parser's, ${where}`
- `link/std_json_recover: the comparison with jsonc-parser reports a moved, missing, extra or other error or value, a refused document and an empty or unreadable fixture`
- `fuzz: ${target} builds and replays its corpus and regressions without a crash`,
  for `json-recover`.
- `performance gate: ${source} compiles with no performance warning (--number-mode ${mode})`,
  for `std/json-recover.ts` in both number modes.

## The schema validator

`nish/json-schema` (#2023): `SchemaCompiler`, which compiles a JSON Schema of
draft-04, draft-06, draft-07, 2019-09 or 2020-12 held in a `JsonDocument`, and `Schema.validate`, which checks a
value of any `JsonDocument` against it. A server runs it on a body, and it may
take the schema from a peer too. `nish/json-schema-file` (#2029):
`SchemaFileLoader`, which compiles a schema from a file and reads the files its
references name.

**Anchors.** Every `file:line` in this section is at `e294b1dd5` on
`feature/wp69-json-schema-runtime/s3-refs-file`.

**Result.** A schema and a value end in an answer: valid, invalid with its
errors, or unusable with a reason. Depth, steps, the length of a name under
`propertyNames`, subschemas, resources, patterns and the search for references
each have a limit, and each limit has a case that fails without it. Three findings
are open: JSON-32 (Medium), the memory a call takes and does not give back,
JSON-43 (Low), a link swapped between the check of a schema file's path and its
opening, and JSON-47 (Low), the list of missing documents made anew in each round.
JSON-33, JSON-35, JSON-36, JSON-39, JSON-40, JSON-41, JSON-44 and JSON-46
(Medium) and JSON-34, JSON-37, JSON-38, JSON-42 and JSON-45 (Low) are fixed.

### Scope

| File | What |
| --- | --- |
| `std/json-schema.ts` | `SchemaCompiler`: `setAllErrors`, `setAssertFormats`, `setMaxWork`, `setDialect`, `setPatternSource`, `setBaseUri`, `addResource`, `missing`, `compile`; `Schema.validate`; `SchemaResult`; `SchemaError.describe`; the compiler behind them (`JsonSchemaTables`, `JsonSchemaBuilder`), the walk (`JsonSchemaRun`), and the helpers before the classes |
| `std/json-schema-file.ts` | `SchemaFileLoader`: `setRoot`, `maxBytes`, `maxFiles`, `compileFile`, `compile`; the mapping of a path to a `file:` URI and back, the choice of JSON or YAML, and the messages |

Both documents are [the dynamic tree](#the-dynamic-tree)'s, whose limits hold
before anything here reads them. What it calls is recorded elsewhere or has no
record of its own: `nish/regex`, `nish/net/url`, `nish/json-equal`,
`nish/json-format`, `nish/json-number` and `nish/json-pointer`. The loader
also calls `nish:fs`, and `nish/yaml`, `nish/yaml-json` and `nish/yaml-lines`
([yaml.md](yaml.md)). A program that uses it reports the capabilities `fs.read`
and `unsafe`, the second from `nish/yaml`'s own imports; a program that only
uses `nish/json-schema` reports none.

### Threat model

The attacker writes the value, the schema, or both. A win is a panic, a call
that does not end, time or memory the limits do not bound, or `SCHEMA_VALID`
for a value that was not checked. The program is trusted: it sets the options,
and it does two things this module cannot check for it.

- It tests for `SCHEMA_VALID`. A test for `SCHEMA_INVALID` alone lets the
  third answer, `SCHEMA_UNUSABLE`, through.
- It leaves the schema's document, and every document it gave to `addResource`,
  as it was compiled. `validate` notices a
  document that was cleared or parsed again and no longer has the schema's
  handle; it does not notice a member changed with `set`, or a new text whose
  values reuse the handle.

The function a program gives to `setPatternSource` is trusted too. It is called
once for each distinct pattern of a schema, on text the schema's author wrote,
and no limit here counts the time or the memory it takes itself.

`nish/json-schema` opens no file and no connection. It lists the absolute URIs
a schema needs in `missing`, and they are the attacker's text when the schema
is: a program that loads them itself must decide which it will load.

`nish/json-schema-file` loads them, and only from `file:` URIs. A win against it
is a file read outside the root the program set, or a call that reads without a
bound or waits on a pipe. Without `setRoot` there is no fence: a schema may name
any file the process can read, and the error tells its author whether that file
exists and where it stops being JSON or YAML. The error can quote the file too,
such as a key a map has twice or the value of a `$schema`. The root's
own directories are trusted: see JSON-43. The loader keeps no other process
from changing a file while it is read; what it read is what is compiled.

### Findings

| Id | Severity | Where | Description | Disposition |
| --- | --- | --- | --- | --- |
| JSON-32 | Medium | `std/json-schema.ts:2978` (`unique`), `:2770` (`equals`), `:3058` (`propertyNames`), `:2642` (`matches`) | `validate` takes memory that stays until the program or an enclosing scope ends, and the compiler refuses a call of it inside a `using` arena block. On an array of 10,000 numbers (59 KB of text), one call leaves 1.7 MB behind under `uniqueItems`, 3 MB when two items are equal, and 390 KB under a `const` of such an array, all taken in `nish/json-equal`; 10,000 member names leave 860 KB under `propertyNames`. A small value leaves memory too: `{"uniqueItems":true}` on `[{"a":1,"b":2},{"b":2,"a":1}]` leaves about 3.4 KB a call. Each `pattern` that fails leaves a copy of the pattern in its error: a pattern of 7,600 `\S` on `"ab"` leaves about 130 KB a call. The search tables of JSON-39 grow besides. The step limit bounds one call, not a server's sum of them. A long string takes far more, under common keywords. `minLength`, `maxLength`, `pattern` and `format` copy the string they check, and `additionalProperties`, `patternProperties` and `propertyNames` copy each member name, on every call. A thousand calls on one string or name of 100,000 units peak at 101 to 105 MB of resident memory, and at 202 MB under `propertyNames`; the same calls under `type`, `const`, `properties` or `required` peak at 13 MB, as under the schema `{}`. One call reaches 101 MB through an `allOf` of 1,000 `{"minLength":1}`. `compile` keeps what it took as well, also when it refuses the schema, and the compiler refuses it in an arena block too: one refused schema of 36 large patterns took a process to 403 MB, and three calls to 1,163 MB. | **Open.** The walk's own lists are kept in the `Schema` and used again (`:2344`), so what is left is what the modules it calls take. Closing it needs `jsonEqual`, its duplicate search and `Regex.test` to take their working memory from the caller, and `JsonDocument` to read a string or a name without copying it. The guide page names the keywords, gives the figures for a long string and for the small value, and tells a program that compiles strangers' schemas to have a memory limit for its process. |
| JSON-33 | Medium | `std/json-schema.ts`: `type`, `equals`, `compare`, `divide`, `required`, `propertyNames`, `matches`, `format`, `unevaluated` | An error's details were built before anything asked if the error would be kept, and were not charged. Under `not` or `if`, where every error is dropped, each item of a value still cost the keyword's text or the member name it failed on. A `type`, `const` or `enum` error was worse: `JsonDocument.stringify` makes a buffer for the whole document, so each one took the size of the schema. With 4,004 units of unrelated text in the schema, one failing item left 4,512 bytes under `type`, 4,584 under `const` and 4,632 under `enum`; with a member name of 4,000 units, one item under `not` left 12,136 bytes by `required` and 28,600 by `dependentRequired`. A small value with many such items could take memory far past both documents. | **Fixed.** Under `not` and `if`, and in a branch of `anyOf` after one that passed, no details are built (`unseen`). Elsewhere they are built in a buffer the size of the value they quote, which `schemaText` charges before it builds and `report` after. An error in a branch of `anyOf` or `oneOf` or an item of `contains` is built and charged, then dropped when the keyword passes, since only the later branches tell: a valid value can still take memory for it, within the step budget (`setMaxWork`) and counted under JSON-32. The same items leave 392, 464, 504, 56 and 56 bytes. The checks named "unseen: …" and "text: …" failed before. |
| JSON-34 | Low | `std/json-schema.ts`: `format`, the compiler's `pattern` and `constant` | Two costs were charged less than they take. A `\p{…}` in a regular expression is a table of hundreds of ranges, and was charged by its few characters, both in a schema's `pattern` and in a value under `format: "regex"`. A `const` or `enum` value was measured without a charge, and measured again by every `const` inside it that a reference leads to, so nested ones cost the depth times the size. | **Fixed.** A property class is charged to the compile budget (`propertyWork`; 1,024 steps then, 16,384 since JSON-40), and each measured value is charged to the compile budget. "charge: format regex by its property escapes", "compile work: 1030 property classes" (written then for 16,500) and "compile work: 60 consts, each in the last, around a long string" failed before. |
| JSON-35 | Medium | `std/json-schema.ts:1488` (the compiler's `pattern`) | A compiled pattern has a table with a row for each instruction and a column for each capture slot, and the limit on patterns counted instructions only. A pattern of 1,000 `()` and one repeat took 33 MB, ten took 314 MB and forty took 1,261 MB, from a schema of about 80 KB. | **Fixed.** A limit of its own held the tables of one schema to about 64 MB. Since JSON-41 they count toward `JSON_SCHEMA_MAX_PATTERN_BYTES`, at 8 bytes a cell, before the pattern is compiled. "compile: patterns of many groups, too large together" failed before. |
| JSON-36 | Medium | `std/json-schema.ts`: `member`, `required`, the dependent keywords, and the compiler's search for a reference | Looking for a name among an object's members was charged by the count of members, not by the text each comparison reads. A schema of 2,114 bytes on an object of 1,000 names of 1,000 units each (1,005,001 bytes) ran for 37.5 s inside the default budget. | **Fixed.** `searchCost` charges each member with the text it can share with the name, and the same call stops at the default budget after about 0.6 s. "charge: required compares the names it looks among", "compile work: 100 $refs among 100 long names" and "compile work: 1200 $refs among 1200 long names" failed before. |
| JSON-37 | Low | `std/json-schema.ts:2744` (`format`) | A value under `format: "regex"` was charged by the instructions of its pattern, not by the table of JSON-35. 400 strings of 1,000 `()` took 5.8 s for 902,001 steps. | **Fixed.** `regexWork` charges the table too. "charge: format regex by its groups" failed before. |
| JSON-38 | Low | `std/json-schema.ts:2770` (`equals`), `:2978` (`unique`) | Two numbers whose exponents are past 10^15 were compared as different even when equal, so `{"not":{"const":1e2000000000000000}}` passed `10e1999999999999999`. `const`, `enum` and `uniqueItems` were wrong the same way. | **Fixed.** `isHuge` finds such a number in either value, and the answer is `SCHEMA_UNUSABLE`. The checks "first: {"not":{"const":1e2000000000000000}} on 10e1999999999999999" and "first: {"uniqueItems":true} on [1e2000000000000000,10e1999999999999999]" failed before. |
| JSON-39 | Medium | `std/json-schema.ts:1488` (the compiler's `pattern`) | `nish/regex` keeps for each compiled pattern a table its searches build as they meet new text, measured at up to 3 MB, and it stays as long as the `Schema`. No limit counted these tables, so they grew with the number of patterns and the values matched: a process reached 197 MB with 300 distinct patterns, 652 MB with 1,000 and 1,148 MB with 3,000, under `pattern` or `patternProperties`. | **Fixed.** A schema has at most 128 distinct patterns (`JSON_SCHEMA_MAX_DISTINCT_PATTERNS`), and a pattern written twice counts once. The search tables of 128 patterns took a process to 374 MB at most in what was tried. Since JSON-41 each pattern's search table counts as 3,000,000 bytes toward `JSON_SCHEMA_MAX_PATTERN_BYTES`. "compile: 129 distinct patterns" and "compile: 129 distinct patterns, one in patternProperties" failed before. |
| JSON-40 | Medium | `std/json-schema.ts`: `propertyWork` | Compiling a `\p{…}` takes about 48 KB, and JSON-34's 1,024 steps let one schema have 16,384 of them. A schema of 160 patterns, each of 100 classes, took a process to between 749 and 765 MB while it compiled. | **Fixed.** A property class is 16,384 steps, so a schema has at most 1,024. 1,000 of them take a process to 50 MB, and to 56 MB inside a `[…]`. "compile work: 1030 property classes" failed before. |
| JSON-41 | Medium | `std/json-schema.ts:1488` (the compiler's `pattern`), `patternBytes` | The limits on patterns counted instructions and capture cells, and a class such as `\S` or `[…]` is one instruction with a table of its own. A schema inside every limit, `{"not":{"anyOf":[…]}}` over 128 patterns of 7,600 `\S`, took a process to 844 MB compiled and 992 MB after a match; 36 patterns of 900 bracket classes, each of many `\S`, took 2.6 GB. | **Fixed.** `patternBytes` estimates a pattern's tables from its text, classes and their members included, and `JSON_SCHEMA_MAX_PATTERN_BYTES` holds one schema's patterns to 475,000,000 bytes by that estimate, search tables included. The three schemas tried from the report are refused, at a peak of 132 to 403 MB. The limit is on the estimate, not on the process, which can take more: an accepted schema of 87 patterns, each a run of 8,100 `a` and a short alternative, took one to 519 MB after 3,000 short values, and review measured one of 87 patterns at about 538 MB, 13% over 475,000,000 bytes. The estimate comes from measured rates, is no proof, and counts nothing but patterns. "compile: patterns of many class escapes, too large together", "compile: patterns of classes with many members, too large together" and "compile: patterns of many small classes, too large together" failed before. |
| JSON-42 | Low | `std/json-schema.ts:2744` (`format`), `regexWork` | A value under `format: "regex"` is compiled inside `validate`, outside the budget of JSON-41, and was charged by its instructions, not by the memory its classes take. One text of 0.75 MB of `\S` took a process to 215 MB inside the default budget. The memory is given back when the check ends. | **Fixed.** `regexWork` charges a step for each 8 bytes `patternBytes` estimates, so the default budget allows about 134 MB by the estimate, and that text now ends the call as `SCHEMA_UNUSABLE`. The most measured for one that still passes is 118 MB, for 215 classes of 900 `\S` each. "charge: format regex by the memory its classes take" failed before. |
| JSON-43 | Low | `std/json-schema-file.ts:353` (`readFile`) | The root is checked against the path `realpathSync` answers (`:357` to `:359` of that file), and the file is then opened by that path (`:363`). Somebody who can write under the root can replace a directory or the file with a symbolic link between the two, and the open follows it out of the root. | **Open.** It needs write access under the root while a schema loads, and what is read has to parse as JSON or YAML to be used. `nish:fs` has no open relative to a directory that refuses links. `--sandbox --allow fs.read=<root>` holds the open itself to the root where the kernel has Landlock (STATIC-4 in [static.md](static.md)). The same window as STATIC-10. |
| JSON-44 | Medium | `std/json-schema-file.ts:309` (`complete`) | The loader compiled the whole schema again for each file it added, and each compile kept its memory, so every limit of one compile held for a round and not for the call. A chain of files, each with one heavy pattern and each found only through the one before, took a process to 470 MB with 5 files, 1,719 MB with 10 and 3,249 MB with 20. A chain of 256 small files, inside the default `maxFiles`, took 2,632 MB and 2.18 s. | **Fixed.** The loader keeps one compile and goes on with it (`start` and `advance`, `std/json-schema.ts:3580` and `:3616`). The same files take 157, 314 and 407 MB, and the chain of 256 takes 38 MB and 0.03 s. "a chain of files keeps one compile, not one for every file" failed before. |
| JSON-45 | Low | `std/json-schema-file.ts:208` (`schemaFilePrefix`) | A root whose resolved path does not start with `/`, as every path on a Windows drive, was kept without the `/` after it. A directory whose name starts with the root's, `C:/schemas-private` beside `C:/schemas`, would have passed the comparison. Read from the code; no Windows machine ran it. | **Fixed.** Such a path is no root, so `setRoot` answers `false` and nothing is read. "a path with a drive is no root" and "nor is the root of a drive" failed before. |
| JSON-46 | Medium | `std/json-schema.ts:2141` (`resolve`), `:1993` (`lead`) | A reference that waits for a document was read again, its URI resolved and its pointer cut into names, each time a document was added, and each reading kept its memory. A chain of 128 files with 20 references each to a name the first file does not have took a process to 590 MB. With 256 files, or with 4,000 such references in the root file and a chain of 255, it took about 2 GB before the limit on work ended the compile. | **Fixed.** What a reference names is worked out once for each document and text and then kept (`leadOf`), and the list of those that wait is shortened in place. The same files take 13 MB, and the charge for work is unchanged. "is read once, not once for every document" failed before, and fails without `leadOf`. No case fails when only the shortening is undone, nor when only the check in `load` that skips a resource already held is. |
| JSON-47 | Low | `std/json-schema.ts:2109` (`load`) | Each round of a compile lists every URI it does not hold in a new `missing` and a new `asked`, and both stay until the compile's memory is given back, so the memory grows with the absent URIs times the documents opened one after another. A schema with 4,097 references to absent documents and a chain of 999 added ones took a process to 235 MB, and one with 2,000 to 124 MB. A `compileFile` that finds a chain of 254 files its loader read before, with 4,097 absent references beside it, took 86 MB. | **Open.** The limit on work ends a larger one: of the shapes tried, up to 30,000 absent references and 1,023 documents, none took more than 235 MB. It takes a program that has added hundreds of documents which lead to each other in a chain. |

**Untested guards.** These are read from the code only, since no input reaches
them. The helpers `cell`, `textAt`, `putCell`, `popCell` and `unitAt` (`:269`
to `:352`) answer a fixed value for an index out of range, and `addSizes`,
`timesSizes` and `reachLabel` for a sum or product past `i32`. `propertyNames`
(`:3058`) also stops when `newString` refuses the name, which it does for no name
within the longest length. In `restart`, emptying `todo` and setting `reach`
change no answer.

These are reached, but no case fails without them, because the call has given
up by then and its answer stays `SCHEMA_UNUSABLE`:

- the returns once a reason is set in `divide` (`:2698`), `comparable`
  (`:2766`) and `collect` (`:3154`), and the loop in `additional` (`:3135`);
- the cap `this.left()` on each `measure` (`:2542`, `:2783`, `:2984`), which
  ends one pass over a value early.

The highest budget `setMaxWork` keeps (`:3500`) has no case either: no call
can spend it.

### Properties verified

Each is pinned by a line of `tests/link/std_json_schema`'s `expected.out`
(quoted), and those about files by `tests/link/std_json_schema_file`'s. A line said to fail was seen to fail with that check removed.

**Nesting uses no stack, and is capped.** The walk keeps its frames in an
array. `enter` (`:2426`) gives up at 4,096 open subschemas with
`SCHEMA_UNUSABLE` ("depth: well below the cap", "depth: past the cap"). With
the check removed, "depth: a $dynamicRef to itself" and "depth: past the cap"
fail.

**A reference loop that reaches no smaller value is refused by `compile`.**
`cycle` (`:2224`) looks at every keyword that applies a subschema to the
same value ("cycle: $ref to itself", "cycle: through allOf", and one line each
for `anyOf`, `oneOf`, `not`, `if`, `then`, `else` and `dependentSchemas`); with
the refusal in `build` (`:2270`) removed, these fail. A loop through a
member or an item is accepted, because the value gets smaller ("cycle: into a
member is no cycle", "cycle: into an item is no cycle").

Where a `$dynamicRef` leads is known only while validating, so a loop through
one is stopped by the depth cap ("depth: a $dynamicRef to itself") or by the
budget ("work: a $dynamicRef to itself, on a smaller budget").

**One `validate` spends a bounded number of steps.** Every operation and every
subschema entered is a step, and `charge` (`:2361`) gives up past
`setMaxWork`'s limit, 16,777,216 unless the program sets another ("work: a
schema that doubles", "work: the default budget", "work: a budget below zero is
zero"). Work that grows with a size is charged by that size before it is done,
except an error's text, which is charged as soon as it is built. Each such
charge has a line that fails without it:

- a `pattern` by the text times the pattern (`matches`, `:2642`):
  "charge: pattern by the text and the pattern";
- a member looked for by name, by the count of members and the text each can
  share with it (`searchCost`): "charge: required compares the names it looks
  among";
- `multipleOf` by the steps of the division (`divide`, `:2685`):
  "charge: multipleOf divides";
- `uniqueItems` by all it reads (`unique`, `:2978`): "charge:
  uniqueItems reads the items", "charge: uniqueItems reads inside the items";
- `const` and `enum` by both values (`equals`, `:2770`): "charge: enum
  reads a string it compares", "charge: enum reads a value it compares";
- `format` by the text, or for `regex` by the program it compiles, its groups
  and the memory its classes take (`format`, `:2744`): "charge: format reads a string",
  "charge: format regex by the pattern it names", "charge: format regex by its
  property escapes", "charge: format regex by its groups", "charge: format regex
  by the memory its classes take";
- an error by its text (`report`, `:2575`): "charge: an error by the
  text it holds", so a list of errors is bounded by the budget too. An error
  under `not` or `if` has no text; one that `anyOf`, `oneOf` or `contains`
  drops later is charged like one it keeps (JSON-33).

**A member's name has a longest length under `propertyNames`.** The keyword
copies each name into a document of its own to check it, and gives up with
`SCHEMA_UNUSABLE` ("a member's name is too long to check") on one of more than
1,048,576 bytes (`JSON_SCHEMA_MAX_NAME_BYTES`, "name: at the cap", "name: past
the cap"). That is `JsonLimits.maxStringBytes`'s default ("name: the longest"),
so `JsonDocument`'s parse methods refuse such a name first under the default
limits; `JsonRecoverReader`, the YAML loader and `set` do not. With the check
removed, "name: past the cap" fails.

**`compile` is bounded.** It refuses more than 100,000 subschemas (`node`,
`:1156`; "compile: 100001 subschemas"), 4,096 resources over all
its documents (`identify`, `:1334`; "compile: 4097 resources"; `open`, `:1203`;
"and one more in another"), 128 distinct patterns and patterns too
large together (`pattern`, `:1488`; "compile: 129 distinct patterns", "compile:
patterns too large together", and the lines of JSON-35 and JSON-41) and 1,024
rounds of the search for references (`resolve`, `:2141`;
"compile: 1025 references in a chain"). Each of those lines fails without its
check.

The bases, references, member searches, `const` and `enum` values and
property classes are charged to a budget of their own (`:1134`; "compile: more
references than the work allows", "compile work: 4000 $ids on a long base",
"compile work: 4000 $refs on a long base", and those of JSON-34 and JSON-40).

**The limits on patterns measure what is compiled.** Under `setPatternSource`
the text the function returns is what `pattern` (`:1488`) sizes and hands to
`regexCompile`, so a short pattern that becomes a huge one is refused like a huge
one ("pattern: the limits measure the translation").

**A pattern `nish/regex` refuses leaves no schema to use.** `compile` answers an
`Err` that holds the pattern's pointer and the regex error, whether the pattern
is as the schema wrote it or as the function returned it ("pattern: lookahead is
refused", "pattern: a backreference is refused", "pattern: a refused key",
"pattern: a refused translation is shown", "pattern: a refused translation of a
key").

**A dialect that is not known is refused.** A keyword can assert in one draft and
be ignored in another, so to guess a dialect could let a value through unchecked.
When the program names none, a `$schema` that is no draft's own URI makes
`compile` refuse the schema ("says: 0 {"$schema":"http://example.com/mine"} on 1",
"says: 0 {"$schema":""} on 1", "says: 0 {"$schema":7} on 1"), and so does a number
that is no dialect in `setDialect` ("says: 5 true on 1"). A schema with no
`$schema` is read as draft-07, which ignores the keywords later drafts added
(`unevaluatedProperties`, `dependentRequired`, `prefixItems`) and every keyword
beside a `$ref`: a program that takes schemas from a peer and wants those read
names the dialect.

**What was not decided is not a pass.** A limit reached, a number too large to
compare or divide, a handle that names nothing and a document of the schema,
an added one included, that `validate` notices was cleared or parsed again each give `SCHEMA_UNUSABLE`, with no errors ("results: a number
too large to compare", "results: a number too large to divide", "results: a
handle that names nothing", "results: the schema's document parsed again",
"is unusable once one is cleared",
"results: which is neither a pass nor a fail").

**One call does not change the next.** The kept walk is put back to its
beginning by `restart` (`:2344`) however the last call ended. Fourteen
values, each after each, get the answer, errors, handles and steps a newly
compiled schema gives ("reuse: a kept schema answers as a new one, the first
error" and "…, every error"); some of the calls stop part way ("reuse: some of
those stop part way, the first error"). With the reset of any of `errors`,
`reason`, `work`, `saved`, `marks`, `nameOf` or `start` removed, these fail.

**A reference to what was not given is refused.** `{"$ref":"other.json"}` does
not compile ("refused: {"$ref":"other.json"}"), and `missing` lists its absolute
URI ("each missing resource once, in the schema's order, without a fragment").
A resource that was added and is not reached is not read ("what a schema does
not reach is not read"), and one whose document was cleared since does not
compile ("and does not compile again").

**A root holds every file the loader reads.** Each guard below was removed in a
copy of the tree, and the lines it is quoted with failed.

- What is compared is the resolved path, with a `/` after the root
  (`std/json-schema-file.ts:357` to `:359`): "../ out of the root", "a file link
  out of the root", "a directory link out of the root" and "a directory whose
  name starts with the root's".
- The file `compileFile` is given is held to it too ("the first file is held to
  the root").
- A root that is no directory leaves nothing readable, rather than everything
  (`std/json-schema-file.ts:250`, `setRoot`): "a file is no root", "a missing
  directory is no root", "after a root that failed, nothing is read".
- A path that does not start with `/` once resolved, such as one on a Windows
  drive, is no root (`schemaFilePrefix`, `std/json-schema-file.ts:208`): "a path
  with a drive is no root", "nor is the root of a drive".
- A file outside and one that does not exist get one error ("a missing file
  outside gets the same answer", "and so does one inside"). A `..` kept from
  the URI's own rules by an escaped slash is refused before anything is opened
  (`schemaFilePath`, `:141`): otherwise a path out of the root and back would
  load only when the directory it passes through exists ("a way back through a
  directory outside").

It does not promise three things. One is the window of JSON-43. The second is
that a schema's author learns nothing about what is outside: a path that leaves
the root and comes back in through a link outside, such as
`/proc/<pid>/root/srv/schemas/x.json`, is read, so it tells whether that link
is there. The third is what the compiler already holds: a document that was
added, or a file that was read before `setRoot`, stays in reach ("a file
outside, read before there was a root", "stays in the compiler after it").

**Only a local file is named.** A reference with another scheme, another host,
a port, a user, a password or a query is an error (`schemaFilePath`,
`std/json-schema-file.ts:122`; "another scheme", "another host", "a port", "a
user", "a password", "a query"), and so is a path with a NUL ("an escaped NUL") or one
that is not UTF-8 ("a path that is not UTF-8").

**What the loader reads is bounded.** One call reads at most `maxBytes` bytes
over all its files, 16,777,216 by default ("a file of maxBytes is read", "a file
of one byte more is not", "the limit is over all the files", "a limit below 0
reads nothing"). `fileOpen` opens a regular file only, so a directory or a pipe
is an error and nothing waits. Only the directory has a case ("a directory").

One call reads at most `maxFiles` files, 256 by default ("maxFiles files are
read", "one more is not"). The compiler's own limits, on patterns, subschemas,
resources and work, hold over all of a call's files together, because the loader
goes on with one compile when a file has been added.

The memory of a compile is kept once and not once for every file ("a chain of files keeps one
compile, not one for every file", JSON-44), and so is the text of a reference that
waits while the files it needs are read ("is read once, not once for every
document", JSON-46). The list of the documents that are missing is not: each
round makes a new one (JSON-47, open). A chain of 256 small files takes a process to 38 MB in
0.03 s, and the most seen with a heavy pattern in every file is 407 MB, where the
limit on patterns refuses the schema.

A program that loads schemas itself, with `missing` and `addResource`, calls
`compile` again for each round. Each call starts over and keeps the memory of the
one that failed (JSON-32), so such a program must bound the rounds and the bytes
it loads.

**The answers are JSON-Schema-Test-Suite's.** The files of all five drafts run
from the packs in `tests/json-schema-suite`, required and optional, and each
verdict is the suite's ("suite: the tests that agree" for 2020-12, and the same
line under `draft4`, `draft6`, `draft7` and `draft2019-09`) except in the tests
that are listed: 7,903 of 8,095 agree. Of the other 192:

- 6 are the tests of one group in 2019-09 and in 2020-12 whose metaschema turns
  the assertions off by `$vocabulary`, which is not read. One answer in each is
  not the suite's: a valid value is refused;
- 6 ask `format: "regex"` for a backreference or a lookbehind, which `nish/regex`
  does not have;
- 4 are draft-07's `contentEncoding` and `contentMediaType`, which that draft
  lets a validator leave alone, so the invalid content is let through;
- 176 are the 88 below, run again in draft-07 and in 2019-09.

**88 more `format` answers are not the suite's, and each is an invalid string
let through.** The 884 tests of the suite's other `optional/format` files, all but
`ecmascript-regex`, run from the pack in `tests/json-schema-suite-format`, packed
at the same commit. The same 88 are in the draft-07 and 2019-09 packs, and they are
listed once, by name, with the reason, in `tests/link/std_json_format/disagree.ts`: 58
of `idn-hostname` and 8 of `idn-email`, which are formats this module does not
know and so passes, and 22 of `hostname`, which take a Punycode decoder or
IDNA's tables to refuse.

A test that disagrees and is not listed fails the run,
and so does a listed one that has come to agree ("formats: every case agrees
with upstream or is listed", "formats: the listed cases"). A program that acts
on an internationalised name must not take `format` as proof that IDNA allows it.

**On the OpenAPI and AsyncAPI schemas the answers are ajv's, but for one keyword.**
1,167 cases, made from 77 published documents and most of them with one thing
broken, are checked against the published schemas of OpenAPI 2.0, 3.0 and 3.1 and
AsyncAPI 2.0 to 2.6 and 3.0. The verdict is that of ajv 8.21.0, set up as Spectral
sets it up, and so are the errors: their order, and the keyword, the
`instancePath` and the place in the schema of each. Its `params`, and how ajv
spells `schemaPath`, are not compared.

In 105 cases of OpenAPI 3.1 ajv takes a
`$dynamicRef` to the wrong schema, and the draft's answer is held instead
([`tests/json-schema-ajv`](https://github.com/amritk/nish/blob/main/tests/json-schema-ajv/README.md)). ajv's answers are
committed, and `tests/json-schema-ajv/pack.js --check` fails when a schema or a
document has changed since they were given.

### Tests

- `link/${name}: exits with ${wantCode} and stdout matches expected.out`, for
  `std_json_schema`, `std_json_schema_ajv` and `std_json_schema_file`: every line
  quoted in this section. The first and the last have a twin under
  `--number-mode f64`, `std_json_schema_f64` and `std_json_schema_file_f64`, and
  `std_json_schema_caps` and `std_json_schema_file_caps` pin the capabilities.
- `performance gate: ${source} compiles with no performance warning (--number-mode ${mode})`,
  for `std/json-schema.ts` and `std/json-schema-file.ts` in both number modes.
