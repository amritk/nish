# WP108: A language server in Nish

Status: Proposed, design only. The probe is built
([`bench/wp108-language-server`](../bench/wp108-language-server/README.md));
the stages are in
[the plan](../.claude/plans/wp108-language-server-memory.plan.md).

**A language server is practical in Nish today.** The probe holds 200 files and
serves 40,000 edits with its memory level at 54 MB, an edit taking under a
millisecond at the median. It needs no garbage collector and no new kind of
memory. It does need two things a reader would not guess: a region for each
*lifetime* rather than for each file, and a detour around a compiler bug that an
ordinary handler hits.

This note builds on [WP46](wp46-long-running-memory.md) (regions),
[WP93](wp93-closures.md) (stored closures) and
[WP106](../.claude/plans/wp106-let-capture.plan.md) (call-site arrows that read
or assign a `let`), and proposes nothing they settled.

## 1. The probe

Three servers share one parser, one resolver and one edit loop, and print one
checksum:

- **arena** keeps everything in the thread's arena and frees nothing.
- **one-region** gives each file one region, which holds its text, tree and
  symbols, and what its names mean.
- **region** gives each file two: `units`, replaced when the file's text
  changes, and `links`, replaced when an import changes too.

An edit replaces one file and re-resolves about 14 (571,130 over 40,000 edits).

| server | edit, µs, median (least to most) | resident after 1,000 edits, MB | later |
| --- | ---: | ---: | --- |
| arena | 896 (768 to 1247) | 674.7 | 2,830 MB at 4,000 edits, +0.73 MB an edit |
| one-region | 1120 (744 to 1143) | 460.4 | 1,388 MB at 8,000 |
| region | 781 (626 to 1024) | 37.8 | 50.5 MB at 8,000, 53.8 MB at 20,000 |

Intel(R) Xeon(R) Processor @ 2.30GHz, `taskset` CPU 2, 5 interleaved rounds,
compiler `a1421c30`, bench code of the commit that added this note; A-vs-A band
3.9% on the arena and 3.0% on regions. The last column is one run each. The host's
speed drifts by more than the band between rounds, so the claim is that **regions
are no slower**, not that they are faster. The
[README](../bench/wp108-language-server/README.md) has the full tables, and why
`one-region`'s median is not evidence that it is slow.

**Does it level off?** Yes. A separate 40,000-edit run read 51.1, 53.1, 53.7 and
53.9 MB at each 10,000, and the arena's mark never moved. The slow rise is
`malloc` fragmentation, which WP46 §2 looked for and did not see in its session
server: with every chunk of 4 KiB or more given its own mapping
(`glibc.malloc.mmap_threshold=4096`), the same server reads 30.3, 30.8, 30.8 and
30.8 MB at each 5,000 edits. The program holds about 30 MB; the rest is the
allocator's, and bounded.

**one-region levels off too**, at about 30 times as much: 1,114, 1,388, 1,648 and
1,678 MB at each 4,000 edits. Each re-resolve adds to the importer's region, and
only an edit of that same file, one in 200, frees it.

## 2. The gaps, ranked

| | Gap | Measured | Recommendation |
| --- | --- | --- | --- |
| 1 | One region a file is the natural design, and it is wrong | 1,388 MB against 50.5 MB at 8,000 edits | documented pattern, and a soak test (S1) |
| 2 | Closures crossing modules hit compiler bugs | a valid program does not build: exit 3 or 70 | fix the bugs; no language change (S2) |
| 3 | The ordinary string copies do not count as copies (NL2610) | the byte loop that replaces `slice` is 0.84 M of an edit's 4.28 M instructions, 20% | small checker change (S4, `needs-decision`) |
| 4 | Two diagnostics mislead | code only | fix the text (S3, S4) |
| 5 | The rest of §4 | code only, or nothing | leave alone, or a line in the guide |

### 2.1 Lifetimes, not files

What a file's names mean depends on other files, so it dies more often than the
file's tree. In one region the dead meanings stay until the tree goes. The first
idea, a child region for them, is refused as soon as a helper fills it (NL2615,
[`refused/child-fill.ts`](../bench/wp108-language-server/refused/child-fill.ts)).
A second, separate region works
([`accepted/two-regions.ts`](../bench/wp108-language-server/accepted/two-regions.ts)):
enter the tree's region, enter the links region inside it, and keep only numbers
from the tree. It costs little code: `server-arena.ts` is 83 lines without
comments, `server-one-region.ts` 104 and `server-region.ts` 113.

Nothing in the language is missing, and the compiler cannot tell which design is
meant. The guide says "a region holds things that live and die together" and
shows one object a region; it needs the two-lifetime example.

### 2.2 Closures across modules

[`refused/capture-module`](../bench/wp108-language-server/refused/capture-module/main.ts)
is a handler that captures an object and is called from another module. That is
how a route table is written. It compiles, and `clang` then refuses the IR:
`use of undefined type named 'struct.Server'`, exit 3. The module that calls the
closure names the captured class without declaring it. Importing the class there
fixes it, which makes a router import every handler's state. Numbers and arrays
as captures are fine.

This matters more than its size. NL2886 answers a fifth capture with "capture an
object that holds the values instead", and that advice leads into the bug.

[`refused/unimported-class`](../bench/wp108-language-server/refused/unimported-class/main.ts)
is its neighbour: an arrow whose parameter is a class its module does not import
stops the compiler with ``emitter: unknown struct `Found` ``, exit 70. An
annotation or an import fixes it.

A third is known: nine capturing arrows that take no parameter crash the
compiler ([amritk/nish#3507](https://github.com/amritk/nish/issues/3507)).

### 2.3 Copying a string into a region

A region refuses text it does not own, rightly, and says "copy it into memory
the region allocates instead". Every ordinary way to copy is refused with that
same message: `s.slice(0, s.length)`, `s + "x"`, `` `${s}!` ``, `join`, and a
helper that answers any of them
([`refused/copy-slice.ts`](../bench/wp108-language-server/refused/copy-slice.ts),
`copy-template.ts`). So is `String.fromBytes` written in place
(`copy-from-bytes.ts`). What is accepted is a *helper* that answers
`String.fromBytes`
([`accepted/copy.ts`](../bench/wp108-language-server/accepted/copy.ts)), so a
string goes to bytes and back, one byte at a time. Since `a1421c30`, a helper that
answers a [`nish:string` builder](LANGUAGE.md#builders-nishstring)'s text is
accepted too
([`accepted/copy-builder.ts`](../bench/wp108-language-server/accepted/copy-builder.ts)).
It is shorter to write and slower to run: 5.67 M instructions an edit on the
region server, against 4.36 M with the byte loop.

The cost is 0.84 million instructions an edit: callgrind counts 4.28 M for the
arena server and 3.44 M for the same server copying with `slice`. In wall time
the difference is inside the band.

The refusal is not protecting anything. `slice` and `+` always allocate a new
string (`nish_str_new`, `nish_str_concat` in
[`runtime/runtime-text.c`](../runtime/runtime-text.c)), so inside a region the
answer is the region's. The rule does not know it.

## 3. The suspects

| Suspect | Verdict |
| --- | --- |
| The four-capture cap (NL2886) | Not a gap. One captured object costs 0.56 ns a call against 0.58 ns for four captures, inside the spread, and both allocate nothing (0 bytes of arena moved). It becomes one only through §2.2's bug |
| Stored closures that need changing state (NL2889, NL2890) | Not a gap. State goes in a captured object ([`accepted/handler-state.ts`](../bench/wp108-language-server/accepted/handler-state.ts)); a call that writes a count takes 0.96 ns |
| Region arrows that capture nothing (NL2335) | A nuisance. The value goes through `enterWith`, one only, so a second becomes a field of the first (`Request.searching`) and one resolve became two functions. Its `--json` code was wrong when the probe was written; [#3864](https://github.com/amritk/nish/pull/3864) fixed it |
| Strings shared between files (NL2610) | A gap, §2.3. Interning across regions stays refused ([`refused/interner.ts`](../bench/wp108-language-server/refused/interner.ts)), and the probe does not need it: 200 files with their own copies hold 30 MB |
| Results leave a region as numbers only (NL2611) | Not a gap. A position packs into an `i64`, and text is written into a buffer made outside ([`refused/answer-text.ts`](../bench/wp108-language-server/refused/answer-text.ts) is the refusal). An answer cannot grow an outer array (NL2615), so the buffer needs a fixed size |
| References between files freed at different times (NL2609) | Not a gap. A file and a position replace the pointer, and a stale handle stops the program. A lookup through a handle is most of a query, and ten queries take 46 µs |
| Checking files in parallel (NL2351, NL2612, NL2613) | Dropped. Opening all 200 files takes 30.5 ms serially, once a session, and an edit re-resolves about 14 |

## 4. Every refusal met

Each row has its smallest program, checked by
`node bench/wp108-language-server/refusals.mjs`.

| Code | Program in `refused/` | Rewrite | Cost | Do |
| --- | --- | --- | --- | --- |
| NL2610 | `copy-slice`, `copy-template`, `copy-from-bytes` | `accepted/copy.ts` | 0.84 M instructions an edit | S4 |
| exit 3 | `capture-module/` | import the captured class where the closure is called | one import a class | S2 |
| exit 70 | `unimported-class/` | annotate the parameter or import the class | one import | S2 |
| exit 1 (crash) | `nine-commands` | give the handlers a parameter | none | S2, issue 3507 |
| NL2615 | `child-fill` | `accepted/two-regions.ts` | a second handle a file | S1 |
| NL2614 | `builder` | an empty root, then `enterWith` ([`accepted/builder.ts`](../bench/wp108-language-server/accepted/builder.ts)) | one function | S1, a guide line |
| NL2615 | `copy-in-callee` | the callee answers the string | none | S1, a guide line |
| NL2335 | `arrow-local` | `enterWith`'s argument | plumbing | leave alone |
| NL2183 | `void-callback` | answer `0` | 7 `return 0` lines in `server-region.ts` | S3, the message only |
| NL2424 | `scratch` | a region for the scratch | one function | leave alone |
| NL2609 | `cross-file` | a file and a position | a lookup | leave alone |
| NL2611 | `answer-text` | write into an outer buffer | a fixed size | leave alone |
| NL2615 | `answer-grow` | the same | the same | leave alone |
| NL2615 | `interner` | a copy for each file | inside the 30 MB | leave alone |
| NL2886 | `five-captures` | capture an object | none | leave alone |
| NL2889, NL2890 | `handler-state` | a captured object | 0.96 ns a call | leave alone |
| NL2345, NL2351 | `parallel-region`, `parallel-parser` | parse on one thread | 30.5 ms once | leave alone |

**Evidence for WP106 S3.** Its recommended default keeps NL2586, because
`for...of` is the rewrite of a `forEach` that assigns a `let`. A visitor that
walks a tree is recursive and has no such loop. The probe's visitors write
through a `const` object instead, which compiles today and cost nothing
measurable, so the default still holds; that decision should name this case.

## 5. What was not proposed

- **Reference counting, or a collector.** WP46 rejected both, and nothing here
  reopens it: the region server is no slower than the arena that frees nothing.
- **Filling a child region from a helper.** The separate region does the job
  with no new rule.
- **Two arguments to `enterWith`, or an `f` that answers nothing.** Each saves
  lines and nothing measured, and each is a second spelling.
- **A `std/` file-store class.** It would own the handles in one place, but it
  must be generic over what a file keeps, and the second region costs 9 lines
  over the first.

## 6. The guarantees

S4 is the only change to what the language accepts. It adds no collector and
does not touch closures. It moves no IR in a program that compiles today, since
it only turns a refusal into an acceptance. And it cannot make a dangling
pointer: a string allocated while the region is entered is freed with the region
that keeps it. The risk is a form that *sometimes* answers its operand, as the
template `` `${s}` `` does; that stays NL2610 and is the stage's negative test.
