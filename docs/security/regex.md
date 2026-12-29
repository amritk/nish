# Security record: `nish/regex` — parsing, compiling and matching regular expressions

The record of `nish/regex` (#858): the parser of JavaScript's `u`-flag syntax,
the compiler to a Pike VM program and its reverse, the lazy DFA, the
prefilters, and the byte-window scan `nish_regex_scan` that starts a search.
It says what the module refuses and with what, what it caps and where the cap
is set, what it allocates, and the test that pins each property. It is written
with the code, against `main` at `804120e`, and cites functions rather than
lines.

**Result.** One search (`test`, `exec`, `find`) costs at most a fixed number
of steps per compiled instruction and character of the subject, whatever the
pattern, where a step that carries bounds or groups also copies their slots.
The DFA's memory is bounded, and the C kernel reads nothing outside
its buffers. No pattern or subject panicked under fuzzing. A counted repeat
compiles to that many copies, so the instructions are the pattern's size with
its repeats written out, up to 100,000, not its length in bytes.
Iterating every match (`findAll`, `count`, `replaceAll`, `split`) is
quadratic in the subject when a preferred alternative reads far ahead before
a short one wins (REGEX-4, accepted, and now documented where linear time was
promised).

For a pattern the attacker writes, the audit found compile time
unbounded for nested exact repeats of an empty body (REGEX-1), parse time
quadratic in a class's ranges (REGEX-2) and in named groups (REGEX-3), and
compile memory of about 424 MiB for a 10 KB pattern (REGEX-5); each is fixed
with a cap or a cut, and a row of `tests/link/std_regex` pins it. Eight
findings are fixed (one Medium, seven Low, REGEX-7, REGEX-8 and REGEX-10
below), one is accepted (Medium), and one is open (Medium): the `regex` fuzz
target has timed out repeatedly, on inputs whose time goes to iterating every
match (REGEX-9).

Property escapes (`\p{…}`, `\P{…}`) and Unicode case folding under `i` came
later (#1048). They grow a pattern's classes from tables rather than from its
bytes, so they get their own cap: at most `REGEX_MAX_PROPERTY_RANGES`
(100,000) ranges per pattern, counted across every escape and every folded
class (REGEX-7). Sorting those ranges is O(r log r) above 64 of them, so the
cap bounds the work as well as the memory.

## Scope

| File | Functions |
| --- | --- |
| `std/regex.ts` | `RegexParser` (`parseAlt`, `parseGroup`, `parseBraces`, `parseClass`, `parseClassAtom`, `addRange`, `finishClass`, `fail`; the property escapes `addProperty`, `countPropertyRanges`, `tableNumber`, `regexPropertyEntry`; the case folding `charNode`, `foldSeek`, `foldStepOf`, `foldRanges`, `rangesHave`, `regexFoldTarget`, `regexFixedAt`, `regexSpanAt`, `regexFoldsIn`; the word helpers under `i` `regexFoldWordBefore`, `regexFoldWordAt`, `regexContextMask`, `assertHolds`, `dAssert`; `storeRanges`, `mergeSort`); the compiler (`emit`, `compileNode`, `compileIteration`, `compileEmptyCheckedRepeat`, `compileMarked`); `regexSortPoints`, `regexScanFrom`, `stopAt`; `Regex` (`build`, `findPrefilters`, `findInner`, `findScan`, `scanTo`, `dSkipTo`, `ctxBefore`, `ctxAt`, `dfaForward`, `dfaReverse`, `dfaInner`, `run`, `vm`, `newGeneration`, `addThread`, `test`, `exec`, `find`, `findAll`, `count`, `replace`, `replaceAll`, `replaceMatches`, `slotText`, `expand`, `split`); `regexCompile`, `regexEscape` |
| `std/atoms/hex.ts` | `hexValue`, `hexCodeValue`: the hex digits of a `\x` or `\u` escape, shared with the other parsers; not for secrets, because the table is indexed by the byte: code that decodes a key, a token or a signature keeps its own arithmetic |
| `runtime/runtime-simd.c` | `nish_regex_scan`, `nish_scan_pick` (scalar, AVX2, NEON and WASM SIMD paths) |
| `runtime/nish.h` | the `nish_regex_scan` contract |
| `src/features/simd/kernels.ts` | the lowering of `regexScanFrom` to `nish_regex_scan` |
| `scripts/gen-regex-unicode.mjs` | the generator of the property and folding tables in `std/regex.ts` from the pinned (sha256) Unicode 16.0.0 data files, and of the Node oracle `tests/link/std_regex_unicode/oracle.ts` |

Out of scope: lookaround and backreferences, which are refused at compile
time; the Unicode data itself, which the generator takes as published once its
hash matches; and the callers' use of matches. Folding never crosses into
ASCII (K does not match U+212A KELVIN SIGN, s does not match U+017F) — a
documented difference from JavaScript, not a gap; under `i` the two are word
characters to `\w`, `\W`, `\b` and `\B`, as JavaScript's `iu` has them, and
`tests/link/std_regex_unicode` pins that view of `\w`, `\W`, `\b` and `\B` against Node; nish's own answers elsewhere are pinned in `tests/link/std_regex`.

A caller in this tree matches attacker bytes without the program choosing
when: a typed-JSON class's `constraints` `pattern` (#1880), which
`JsonDecoder.matches` in `std/json-typed.ts` compiles once per decoder and
runs with `test` on each decoded string. That is this record's first case,
the pattern the program's and the subject the attacker's, so one search per
value is linear; the caching is recorded as JSON-25 in [json.md](json.md). A class's `format: "regex"` is the other case: it compiles the body's string as a pattern (`isRegex` in `std/json-format.ts`) and runs nothing against it, so the attacker chooses a pattern this record's compile limits bound (`REGEX_MAX_INSTRUCTIONS`, the 4 MiB slot table).

## Threat model

The attacker writes the subject: every byte, in any length, including invalid
UTF-8. In a separate case the attacker also writes the pattern, for a program
that compiles user-supplied patterns, and the flags.

A win is any of:

- time superlinear in the subject;
- a compile whose time or memory the pattern's length does not bound;
- memory without a bound the program set;
- a panic;
- a read outside the subject or the mask array in `nish_regex_scan`.

The program calling the module is trusted. Its choice of pattern, in the
first case, is its own.

## Findings

| Id | Severity | Where | Finding | Disposition |
| --- | --- | --- | --- | --- |
| REGEX-1 | Medium | `compileNode` (repeat case), `compileEmptyCheckedRepeat`, `emit` | An exact repeat of a body that emits no instruction (`(?:)`, `a{0}`) still compiles the body `min` times. The instruction cap is only checked in `emit`, so nesting them is 1000^L work for a 10·L-byte pattern: 7.4 s at L = 3, beyond 30 s at L = 4. | Fixed: both `min` loops stop once an iteration emitted nothing, since every later copy emits nothing too. Tests: the rows "an empty body repeated 1000^4 times compiles" and "a{0} repeated 1000^3 times compiles" (the first did not finish in 30 s before) |
| REGEX-2 | Low | `parseClass`, `finishClass` | A class's non-ASCII ranges are insertion-sorted, Θ(r²) for a descending list, and nothing caps r: 2.5 s for an 80,000-range, 720 KB class. | Fixed: a class of more than `REGEX_MAX_CLASS_RANGES` (10,000) ranges is refused, "a class has more than 10000 ranges". Tests: the rows "a class of 10001 ranges" and "a class of 10000 ranges compiles" |
| REGEX-3 | Low | `parseGroup`, `build` | The duplicate-name check scans every earlier name, and the group count is only refused in `build`, after parsing: 1.25 s for 40,000 named groups. | Fixed: `parseGroup` refuses a capturing group past `REGEX_MAX_GROUPS` (1,024), "too many groups", so the name scan is at most 1,024² comparisons. Tests: the rows "1025 groups" and "500 groups compile" |
| REGEX-4 | Medium | `findAll`, `count`, `replaceMatches`, `split` | Leftmost-first iteration runs one search per match. When a preferred branch reads to the end before a short branch wins (`.*X\|a`, `<[^>]*>\|<`), the iteration is O(n²) in the subject: 1.5 s at 40,000 bytes, 9.2 s at 100,000. One search stays linear. The module header, the guide and `std/README.md` promised linear time "whatever the pattern". | Accepted: inherent to leftmost-first iteration, the same bound RE2 and Rust's `regex` document. The module header, `std/README.md` and the guide's regular-expressions section now say one search is linear and iterating can be quadratic, and how to bound the long branch. |
| REGEX-5 | Low | `build`, `compileIteration` | Groups under `{0}` emit nothing, yet every enclosing iteration's CLEAR clears their slots. `build` sizes the VM stack at one frame per cleared slot times 2^levels: 424 MiB for a 10 KB pattern, held for the `Regex`'s life. It is bounded (about 8 × 4194304 frames) but far above the documented 1 MiB. | Fixed: `build` refuses a pattern whose stack frames would pass `REGEX_MAX_SLOT_TABLE`, "too many groups for the pattern's size", before it allocates them. Never-set groups still go into CLEAR; the cap is what bounds the memory. Test: the row "a backtrack stack past the slot table" |
| REGEX-6 | Low | `src/features/simd/kernels.ts` (the `regexScanFrom` comment) | The comment states a mask array of 32 bytes per position. The contract in `runtime/nish.h`, and the kernel, need 288 bytes per position. No caller is affected. | Fixed: the comment states 288 bytes a position |
| REGEX-7 | Low | `addProperty`, `foldRanges`, `finishClass` | Found while adding them: a property escape adds up to about 700 ranges from 9 pattern bytes (`\p{L}`), and a class under `i` adds its folded orbits, so the class cap of 10,000 bounds neither a pattern of many escapes outside classes nor the ranges folding adds after it. | Fixed: `countPropertyRanges` refuses a pattern whose escapes and folding add more than `REGEX_MAX_PROPERTY_RANGES` (100,000) ranges, "property escapes and case folding add more than 100000 ranges"; a class's own ranges stay under `REGEX_MAX_CLASS_RANGES` before folding; `storeRanges` merge-sorts more than `REGEX_INSERTION_SORT` (64) ranges, so the sort is O(r log r). Nothing is decoded ahead of time: a compile reads the folding table in place, `REGEX_FOLD_INDEX` (every sixteenth folding code point) bounding each lookup to one block of at most sixteen entries, with the table's size fixed by the generator, and only for a pattern that folds a code point in `REGEX_FOLD_SPANS`. Tests: the rows "property escapes past 100000 ranges", "case folding past 100000 ranges" and "property escapes just under 100000 ranges compile" (147 `\p{L}`, one escape short of the cap) |
| REGEX-8 | Low | `std/regex.ts` throughout: the parser, the compiler, the DFA (`dfaForward`, `dfaReverse`, `dStep`, `dStartAt`, `dWideClass`), the VM, `count`, `pastEmpty` and `expand` | 131 sums, differences and products of positions, lengths, offsets and table values were computed as `toI32(toU32(a) + toU32(b))`, so a value past `i32` wrapped silently instead of being refused or proven in range. | **Fixed** in WP91 S2: the file has 0 such casts, down from 131. Of the 131 sites, 12 are plain operations the prover discharges (two of them now a bitwise or, `off \| c`, of a row start and a class below the row width), 114 are plain sums behind a guard the prover reads (a range test, a mask or a length cap), 4 run in `u32` all the way through (`dStartAt`'s slot and `dWideClass`'s search), and 1 is gone (a flagged DFA entry is now stored as `~(next << 4 \| flags)`). Pinned by: `scripts/wrap-casts.mjs`, in `npm run lint`, which fails on any cast wrap in the file, and three `tests/run.js` checks: `std-panics: scripts/wrap-casts.mjs passes the tree, with no cast wrap in std/, src/ or examples/`, which fails on any such cast in the file; `std-panics: scripts/wrap-casts.mjs --root fails on a cast wrap planted in std/compress/deflate.ts, src/ or examples/, and passes the unplanted copy`, which fails when the scan stops covering `std/`; and `std-panics: scripts/wrap-casts.mjs refuses the count-lowering flag it dropped, and no count file sits beside it`, which fails when a per-file allowance of casts comes back. What the guards answer for a subject past `i32` is under "Properties verified", untested. |
| REGEX-9 | Medium | `Regex.addThread`, `Regex.vm`, as the fuzz target reaches them | In eight of the nine `fuzz.yml` runs from 2026-10-30 to 2026-12-19 the `regex` job stopped on libFuzzer's `timeout after 1 seconds`: one input of at most 4,096 bytes ran for over a second in the sanitizer build. The innermost Nish frame was `Regex.addThread` in six (10-30, 10-31, 11-14, 11-21, 12-05, 12-19) and `Regex.vm` in two (11-07, 11-28). An input is a pattern and a subject put through every call listed under [Fuzzing](#fuzzing), and the limit covers them together. | **Open, with its cause known.** The eight timeout inputs, replayed from the runs' artifacts and timed call by call, spend their time in `findAll`, `count`, `replaceAll` and `split`: REGEX-4's one search per match, multiplied by the VM where the DFA gives up or the pattern has no reverse program, and by the program's size. On every one of them a single `test`, `exec`, `find` or `replace` takes at most 34 ms in the sanitizer build. Two of the eight were also slowed by REGEX-10, and its fix takes them from 8.4 s and 3.3 s to 0.7 s and 0.3 s; the other six still take over a second. What would close it: a target that bounds the subject it iterates over, or a limit that allows for REGEX-4. No timeout input is in `tests/fuzz/regressions/`, because the fuzz runs mutate that directory's inputs too and would stop on their variants. |
| REGEX-10 | Low | `Regex.run`, `Regex.vm` | When the DFA had already found where a match starts and ends, the VM run that fills in the groups still followed every longer alternative past that end, to the end of the subject if one stayed alive. It applies to a pattern with a capture group: in `exec` and `find`, in `split`, and in `replace` and `replaceAll` when the replacement names a group. `split` and `replaceAll` paid it once per match. `test`, `findAll` and `count` never make that run. | Fixed: `run` passes the match's end to `vm`, which stops there. A search that starts inside a multi-byte character still reads on, because there the two engines can place the end differently. Tests: the row "a group costs what the match is long, not what the search read", in `steps.ts`, which counts the instructions the VM visits: the same number at 1,000 and at 100,000 characters, where before it grew with the text |

## Fuzzing

Fuzzed by `tests/fuzz/targets/regex.ts`.

| Target | What it drives | Executions |
| --- | --- | ---: |
| `regex` | `regexCompile` on a pattern under any of the `i`, `m` and `s` flags, then `test`, `exec`, `find`, `findAll`, `count`, `replace`, `replaceAll` and `split` on a subject, the answers checked against each other; and `regexEscape` of a pattern that is UTF-8, which must compile and match it | 4,132,334 |

The target ran for 30 minutes (`-max_total_time=1800`, one libFuzzer process on its own GitHub-hosted runner) in the scheduled `fuzz.yml` run of 2026-12-12 ([48924976867](https://github.com/amritk/nish/actions/runs/48924976867)) on commit `bb38e84b`, starting from its seed corpus in `tests/fuzz/corpus/regex/`, built with `-fsanitize=fuzzer,address,undefined` and run with libFuzzer's `-timeout=1 -rss_limit_mb=2048`. That job ended with no crash, timeout or OOM. The eight other runs REGEX-9 counts stopped on a timeout, the latest a week after this one.

## Properties verified

**One search costs at most a fixed number of steps per instruction and character, whatever the pattern, and a step that carries slots copies them.**

- The DFA and the Pike VM follow every alternative at once.
- `addThread` visits an instruction at most once per closure for `test`, and at most eight times when bounds or groups are wanted of a pattern that repeats something which can match empty: once for each set of the three nesting levels its marks are told apart by. A position starts at most two closures, the live threads' and a fresh start's, so the most is 2 visits a character for `test` and 16 otherwise. Pinned by: the rows of `steps.ts`, which count the visits in `Regex.visits` on patterns the VM runs: "counted repeat: test visits an instruction at most twice a character", "nested counted repeats: test visits an instruction at most twice a character", "counted repeat: exec visits an instruction at most 16 times a character" and "three marked levels: exec visits an instruction at most 16 times a character". All four fail when each live thread starts a closure of its own; the two `test` rows also fail when only a search without groups does.
- When bounds or groups are wanted, each thread also copies its slots. The instructions times the slots of one thread are at most 4,194,304 (`REGEX_MAX_SLOT_TABLE`), and a pattern past that is refused.
- Counted repeats are written out, so nesting them multiplies the instructions and the cost of each character with them. How soon every copy is live depends on the pattern: after one character for `(?:a?){800}`, and only near the number of characters the repeats can take for others. Until then the number of live copies can grow with the subject and the time can look quadratic; from there it is linear: `test` of `(?:a{0,1000}){0,49}c` (98,151 instructions) visits 24,747 instructions per character at 500 characters, 73,686 at 2,000 and 92,031 at 8,000.
- `(a+)+$`, `(a|a)*c` and `(\b\w+\b\s*)+$` on 4 MB run in about 15 ms.
- When the DFA gives up (`[ab]*a[ab]{20}` on random text), the VM fallback is linear: 634 ms at 1.6 MB, with memory flat.
- `dfaInner` abandons an inner literal whose waste passes twice its gain plus `DFA_INNER_SLACK`, so the inner-literal search stays linear.
- Pinned by: the suite's linear-time rows in `tests/link/std_regex`, bounded only by the test's timeout, and the rows of its `cost.ts`, which compare the time of two searches of equal work: "nested counted repeats: test costs in proportion to the text", "nested counted repeats: exec costs in proportion to the text" and "nested counted repeats: exec costs in proportion to the copies". All three run the VM.

**The DFA's memory is bounded.** It holds at most 2,048 states and 262,144 transitions, and its pool is at most max(2 × total, 16,384). On a flush or a give-up it falls back to the VM. Pinned by: none. What would: a row counting matches of a state-explosive pattern over 1 MB.

**A subject longer than 2,146,435,071 bytes never matches.** That is 2^31 − 2^20 − 1, so that a position one character (at most 4 bytes) or one literal prefix (`run` refuses one over 1,048,576 bytes) further on fits an `i32`. For such a subject `run` and `vm` return false, `dfaForward` gives up, `count` returns 0, and `pastEmpty` returns 2147483647, past every subject (REGEX-8). Pinned by: none; read from the guards in `std/regex.ts`. What would: a row that lowers the cap through a test seam and checks each of those answers, since no check can build a 2 GiB subject.

**Pattern errors are refused, not panicked on.**

- A repeat count over 1000 is refused, as are nesting deeper than 250 and more than 100,000 instructions.
- Malformed syntax gets a refusal naming its byte: an unclosed class or group, a lone quantifier, a bad escape, a bad range, a bad or duplicate name, an unknown property name or value (`\p`, `\p{Foo}`, `\p{gc=Foo}`), and a property escape as a range end (`[\p{L}-z]`).
- More than 1,024 groups, a class of more than 10,000 ranges, and property escapes and folding adding more than 100,000 ranges are refused, and so is a backtrack stack past the slot table ("too many groups for the pattern's size", in `build`).
- A repeat whose body compiles to nothing ends its loop rather than repeating it (REGEX-2).
- Fuzzing found no panic and no disagreement between `test`, `exec`, `count` and `findAll`:
  - 2,000 + 8 × 40,000 token patterns with every flag combination;
  - 4 × 100,000 raw-byte patterns including 0x80, 0xE2 and 0xFF;
  - subjects with invalid UTF-8, U+2028 and truncated sequences;
  - `exec` from every offset;
  - malformed replacement templates.
- Pinned by: the error rows in `tests/link/std_regex` (for example `regex: a repeat count is over 1000 at byte 1`), and the compile-bound rows: "a class of 10001 ranges", "1025 groups", "a backtrack stack past the slot table" and "an empty body repeated 1000^4 times compiles". The 250-depth and instruction caps have no row. The fuzz target `tests/fuzz/targets/regex.ts` drives the same calls; what its runs show is under [Fuzzing](#fuzzing).

**Iteration terminates.** After an empty match, `findAll`, `count`, `replaceAll` and `split` step one character (`regexWidthAt`), which is at least one byte. Pinned by: the suite's empty-match rows.

**Templates are bounded.** `expand` reads `$<` without `>` and `$NN` past the group count literally, and `slotText` bounds its index. Pinned by: the suite's replacement rows.

**`nish_regex_scan` reads only inside the subject and the masks.**

- Each path loads only behind a guard:
  - the scalar loop, behind `i + d ≤ n`;
  - the AVX2 loop, behind `i + 31 + o + w ≤ n`, with width 4 run by the width-3 copy;
  - the NEON and WASM loops, behind `i + 15 + o + w ≤ n`.
- `nish_scan_pick` refuses `c + d > n`.
- Table reads stay under 288 × depth bytes.
- An empty subject loads nothing.
- `findScan` and `scanTo` keep the contract: depth 1..8, width at most 3, offset + width ≤ depth, `from` ≤ length.
- Pinned by: the `simd` regex-scan checks, which compare each vector path with the scalar one. None places a match against an unmapped page.

## Tests

- `link/${name}: exits with ${wantCode} and stdout matches expected.out` — `tests/link/std_regex` (JavaScript-generated rows, error rows, the compile-bound rows, prefilter rows, the linear-time rows, the property-escape and folding rows, the rows of `inside.ts`, which search from inside a character, the counted rows of `steps.ts`, and the timed rows of `cost.ts`) and `tests/link/std_regex_f64` (the same suite, without the rows of those three files, under `--number-mode f64`); `tests/link/std_regex_unicode` (every property escape, every folded code point and a set of classes under `i`, against Node's `RegExp` with `u` and `iu` over a sample of every code point)
- `simd: ${label}: ${said}`, where `said` is the agreement driver's report line (its `regex-scan: ` prefix removed), with `label` one of:
  - `regex-scan native ${process.arch}`
  - `regex-scan wasm32-wasi, the scalar base path`
  - `regex-scan wasm32-wasi -msimd128`
  - `regex-scan aarch64 through binfmt, the NEON path`

  The driver is `tests/simd/regex-scan.c`.
- `simd: ${label} names ${paths} as the paths it ran` — the cross-compiled labels
- `wasm-symbols: scan.ts links into every page module with no runtime but runtime-wasm.c named, and answers in Node as it does natively` — 3,000 searches over nine patterns by the freestanding build of the scan, which calls the base path with no resolver, scalar and under `--cpu simd128`

## WP67 S5: compile errors stay sentences

`regexCompile`'s refusals (the parser's position and reason, and the
program-size limit) are built from the parser's state, not from a lower
error, so they stay `Result<Regex, string>` origin messages: there is no
cause to keep, and the string type is what `std/json-format.ts`, the fuzz
target and `tests/link/std_regex` read.
