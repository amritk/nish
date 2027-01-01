# WP17: `Result` across the ABI

**Status: complete** (#8, with the private per-arm ABI of §4 following under
WP15, and the wide all-scalar arms under #2776).
[wp16-results.md](wp16-results.md) §2 shipped `Result<T, E>` as a pointer to an
arena struct and left three things: return small `Result`s by value; let a
`Result` cross the host boundary (`--emit-header`, `--emit-dts`,
`--emit-napi`); and describe its fields in DWARF. The last two needed no ABI
decision; the first did, and this note records it. The normative rules are in
[LANGUAGE.md](LANGUAGE.md#result-and-error-handling) and the IR in
[IR_COOKBOOK.md](IR_COOKBOOK.md).

Tests: `tests/cases/res_by_value`, `res_by_value_propagate`,
`res_by_value_payloads`, `res_by_value_param`, `res_export`, `dbg_result`,
`reject_result_by_value_unchecked`, the "WP17: a `Result` across the host
boundary" block in `tests/run.js`, and `bench/result`.

## 1. The decision

**A `Result` whose two payloads are each a scalar of at most four bytes
travels by value, packed into a single `i64`** — returned and passed. Every
other `Result` keeps WP16's pointer. The word is the host's contract; between
Nish functions the same `Result` now passes as its arms (§4). Eight bytes is not a tuning knob: it is
the largest value the six supported targets agree about (§2).

```
bits  0..31   the discriminant: 1 for Ok, 0 for Err
bits 32..63   the live arm's payload, zero-extended (f32 through a bitcast)
```

The dead arm is not represented, which is what makes `Result<i32, i32>` —
twelve bytes as a struct — fit. The tag gets 32 bits rather than one byte so
the payload's offset does not depend on its alignment: one shift amount in the
emitter and one union offset in the header. Every supported data layout is
little-endian, so bit 0 of the word is byte 0 of the struct.

`TypeTable.resultByValue` in `src/checker/types.ts` is the one place that decides. The
payloads that qualify are `void`, `boolean`, `u8`, `u16`, `i32`, `u32` and
`f32`; `i64`, `u64` and `f64` are too wide for the word (they pass as wider arms
instead, §4), and a string, array, class, nullable or nested `Result` is a
pointer that would need the whole word.

## 2. Why not the other two

### (b) A real by-value aggregate

LLVM does not lower an aggregate to a platform's calling convention; the
frontend does, per target. `struct R { bool ok; int32_t value; int32_t error; }`
returned from `clang --target=<triple> -O2 -S -emit-llvm`:

| triple | what clang returns |
| --- | --- |
| `x86_64-unknown-linux-gnu`, `x86_64-apple-darwin` | `define { i64, i32 } @agg_12(i32)` |
| `aarch64-unknown-linux-gnu`, `aarch64-apple-darwin` | `define [2 x i64] @agg_12(i32)` |
| `wasm32-unknown-unknown`, `wasm32-wasi` | `define void @agg_12(ptr sret(%struct.R), i32)` |

Three signatures for one C type, and the same split in argument position. The
compiler emits target-neutral IR by default so one `.ll` links against a host
built for any target; (b) would have meant by-value returns only under
`--target`, and a `.ll` no longer portable between hosts.

### (c) `sret`

Uniform, because every target falls back to it, but the value goes through
memory on every call that is not inlined: the caller reserves a slot, the
callee stores, the caller loads. It also costs an argument register and makes
the return type `void`. §4 measures it at about half the win of (a).

### And why not a wider scalar

`i128` would have admitted 16-byte `Result`s, but x86-64 returns it as
`{ i64, i64 }` while aarch64 and wasm32 return `i128`. `i64` is the only width
where all six agree, which is where the four-byte payload rule comes from.

## 3. Why the C header can still describe it

`--emit-header` writes the encoding as a C type:

```c
typedef struct nish_result_i32_i32_word {
  int32_t ok;                                   /* 1 = value, 0 = error */
  union { int32_t value; int32_t error; } as;   /* the arm `ok` selects */
} nish_result_i32_i32_word;
NISH_RESULT_ASSERT(sizeof(nish_result_i32_i32_word) == 8, "...");
```

and clang, told to return that type, produces the declaration the module
already defines, on every native target:

```
x86_64-unknown-linux-gnu    declare i64 @half(i32 noundef)
aarch64-unknown-linux-gnu   declare i64 @half(i32 noundef)
x86_64-apple-darwin         declare i64 @half(i32 noundef)
aarch64-apple-darwin        declare i64 @half(i32 noundef)
```

So the header is not a description of the ABI that must be kept true; it is
the same declaration, in both directions. The WP17 block of `tests/run.js`
compiles a `-Wall -Wextra -Werror -pedantic` C driver against the header for
`tests/cases/res_export.ts` and calls `half` and `checkPort` (by value),
`describe` (a by-value parameter) and `openFile` (an arena pointer, because its
error arm is a struct). `NISH_RESULT_ASSERT` is `_Static_assert` where the host
has it, so a compiler that disagreed fails the build rather than misreading a
register.

wasm32 is the exception — an eight-byte C struct goes through `sret` there —
and it costs nothing in practice, because the wasm boundary the compiler
generates is JavaScript: `--emit-dts` declares
`{ ok: true; value } | { ok: false; error }` and the loader unpacks the bigint.
`--emit-napi` hands a native addon's caller the same object.

## 4. What it is worth, measured

Performance is the tiebreaker, measured
([wp14-selfhost.md](wp14-selfhost.md) §5). The program:

```ts
function half(n: i32): Result<i32, i32> {
  if (n % 2 !== 0) { return Err(n); }
  return Ok(n / 2);
}
function use(n: i32): i32 {
  const r = half(n);
  if (r.isErr()) { return 0; }
  return r.value;
}
```

**The assembly**, with `half` inlined into `use` (`--profile speed`): on
x86-64 the arena pointer cost 47 instructions, 8 blocks and 3 calls (the arena
scope, the bump, the cold grow); the packed word is 14 instructions in one
block with no calls and no memory. aarch64 went from 50 instructions to 10.
SROA sees through the entry-block object the caller unpacks into, which is
why the rest of WP16's lowering could stay as it was.

**The clock**, `use(i)` over 2 × 10^8 iterations on x86-64: 0.50 s as an arena
pointer, **0.14 s** packed — **3.5× faster**, same checksum.

**Against `sret`**, with `half` `noinline` so the call boundary is real
(hand-written `.ll` mimicking each lowering, since the compiler implements
only one): arena pointer about 1,030 ms, `sret` about 720 ms (1.43×), packed
`i64` about 480 ms (**2.09×**). The win survives a real call, and `sret` gets
about half of it.

### Where the packing still costs something

`bench/result` against C and Rust twins, when WP17 landed:

| the same program, written four ways | time |
| --- | --- |
| Rust `Result<i32, i32>` (two SSA values throughout) | 251 ms |
| C, an eight-byte struct clang coerces at the boundary | 444 ms |
| C, the word assembled by hand with `<< 32` and `\|` | 653 ms |
| **Nish** (packed word) | **650 ms** |

C written the way `nish` emits matched Nish exactly, so this was the shape and
not the code generation. What separates the fast rows from the slow ones is
whether the ok arm and the error arm are ever separate SSA values. Respelling
the pack the way clang does (through a two-word alloca) gave byte-identical
assembly, so the shorter `shl`/`or` IR stayed (`src/codegen/result.ts`).

### That step has since been taken (WP15), in two halves

A non-exported function takes and answers a by-value `Result` in a private
shape, on exactly the condition that gives it `internal` linkage: `privateAbi`
in `src/codegen/result.ts` is `strictExports && !exported`, so
`--no-strict-exports` turns it off with the linkage, and the interop
generators, which see exported functions only, are untouched. A cross-module
call was then always packed; since #3293 only an `ABI_HOST` boundary (a
header, napi, a wasm module export, a foreign function, `--no-strict-exports`)
packs, and a `std/` or Nish-only export takes the arms too
([below](#the-module-abi-takes-the-arms-too-3293)).

- **Half one: the tag leaves the word**, `{ i1, i32 }` (rustc's `ScalarPair`).
  `bench/result` went from 650 ms to **464 ms**, level with C's 444, and no
  further.
- **Half two: one slot per arm**, `{ i1, i32, i32 }` (#39). With one payload
  slot, `half`'s two returns meet in a `phi(n, n >> 1)` that instcombine folds
  into a *variable* shift the enclosing `select` cannot undo; patching that one
  instruction to a constant shift took the loop from 472 ms to 256 ms. With a
  slot per arm the dead slot is `undef`, the `phi` disappears and the shift is
  constant. `bench/result` went from 1.84× behind Rust `-O3` to **1.00×**, and
  left the WP9 gap table. `armsForArm`, `armsForObject` and `unpackArms` build
  that shape; `packArm`, `packObject` and `unpackResult` still serve every
  packed boundary.

Current figures are in [BENCHMARKS.md](BENCHMARKS.md).

### Wide all-scalar `Result`s: the arms without the word (#2776)

§1's word stops at four-byte payloads, and until #2776 everything past it was
the arena pointer, between Nish functions too. A loop that called
`Cursor.nextRowid()` (`Result<i64, i32>`) kept one 24-byte arena struct per
call in its caller's arena until that caller returned: 231,024 kB peak RSS over
10M calls, against 2,728 kB for the same walk written `next()` plus `rowid()`.

A `Result` whose payloads are both scalars (`void`, `boolean`, any integer,
`f32`, `f64`, an enum) that the word cannot hold now crosses every boundary
between Nish functions as its arms, `{ i1, i64, i64 }` (an `f32`/`f64` arm
through a bitcast): the callee builds the aggregate where it
would have allocated, and the caller unpacks it into the entry-block `alloca`
the rest of the lowering already reads. `TypeTable.passesResultByValue` and
`travelsAsArms` in `src/checker/types.ts` decide, from the type and the function's
`resultAbi`:

| ABI (`FunctionSig.resultAbi`) | who | word-sized `Result` | wide all-scalar `Result` |
| --- | --- | --- | --- |
| `ABI_PRIVATE` | not exported, `--strict-exports` | `{ i1, i32, i32 }` | `{ i1, i64, i64 }` |
| `ABI_MODULE` | exported and seen only by Nish callers: every export of a plain native build, and every `std/` or dependency export in any build | `{ i1, i32, i32 }` (the packed `i64` until #3293) | `{ i1, i64, i64 }` |
| `ABI_HOST` | a root-package export the build describes to a host (`--emit-header`, `--emit-napi`, a wasm module build); every function under `--no-strict-exports`; a foreign function | packed `i64` | the arena pointer, as before |

`FunctionSig.described` marks the functions a host is handed: the root
package's own non-foreign definitions outside a host source
(`markHostDescribed` in `src/driver/compilation.ts`). It runs once every generic
instantiation is drained, so it covers every function `--emit-header` lists,
a generic function's and a generic class method's instances included
(`res_wide_gen` in the `interop` block of `tests/run.js` checks both under
`--emit-header` and `--profile wasi`). A `std/`
method is never described, so `Cursor.nextRowid` passes the arms under a wasi,
`--emit-header` or `--emit-napi` build too; the `sqlite-link` block of
`tests/run.js` pins all three (`under --profile wasi, std's nextRowid returns
{ i1, i64, i64 } …`).

A plain native build describes nothing to a host, so its exported wide
`Result` is now the aggregate too: only the listing `--emit-header` writes
(or `--no-strict-exports`, under which every function keeps the pointer) is
the C contract for it.

So the C header, the N-API shim, the `.d.ts` and `--no-strict-exports` keep the
ABI they had: `halfWide` in the WP17 block of `tests/run.js` returns
`struct nish_result_i64_i32 *` to a C driver while the private functions it
calls pass the arms. Where a call joins two ABIs — a `nish/threads` task whose
entry is an export under `--emit-header` — the spawn converts the operand on
the spawning thread (`entryOperands` in `src/features/parallel/emit.ts`).

Measured on Linux x64, `--profile speed`, 10M calls (`leak6` / `ctl6`):

| | peak RSS | instructions per step |
| --- | --- | --- |
| `nextRowid` before | 231,024 kB | 152.80 |
| `nextRowid` after | 2,664 kB | 138.69 |
| `next()` + `rowid()` | 2,728 kB | 141.30 |

### One pointer arm: the arms, with the pointer still a pointer (#4629)

Until #4629 a `Result` with a string, array, class, nullable or nested
`Result` in either arm stayed the arena pointer everywhere. `tryGetU64LE`
answers `Result<u64, string>`, so a loop that read a buffer through it kept one
struct per read in its caller's arena, on the path where nothing failed.

A `Result` with **exactly one** pointer arm now crosses every boundary between
Nish functions as `{ i1, i64, i8* }` or `{ i1, i8*, i64 }`
(`TypeTable.resultOnePointer`, `resultArmsType`). The scalar arm is widened as
the wide arms are. The pointer arm is a `bitcast` to `i8*`, never a `ptrtoint`,
so the optimiser keeps what it knows about where the pointer came from. An
`ABI_HOST` boundary keeps the arena pointer, so the C header, the N-API shim, a
wasm module's exports and `--no-strict-exports` are what they were.

What differs from an all-scalar `Result` is lifetime. Three registers are the
whole of a `Result<i64, i32>`; here the pointer arm refers to memory that must
outlive the crossing. The escape analysis (`src/analysis/escape.ts`) follows
it, and where it cannot prove an answer it keeps the memory:

| question | answer |
| --- | --- |
| may the callee rewind its arena? | not when the pointer arm it returns may be memory it allocated: the `return` counts as returning that allocation, although no `Result` object was allocated |
| is the caller's copy of the `Result` the callee's memory? | no, they are two: the caller's object is a stack slot, and what the pointer arm refers to is judged apart from it |
| `r.value` or `r.error` outlives the caller's object | the slot may still be a stack one, and the memory behind the arm is kept |
| a by-value parameter with a pointer arm is stored or returned | the argument's arm is kept, as a stored or returned pointer is |
| `return r` or `r.orReturn()` inside `using a = arena()` | refused (NL2423) when the pointer arm may be the block's, as before |

Every `Result` still on the arena pointer, and so still allocated by the
function that builds it:

- one whose arms are **both** pointers (`Result<string, string>`,
  `Result<User, HttpError>`);
- any wide or pointer-armed one at a host boundary;
- one stored in a field, an array element or a nullable (§5).

What an arm refers to is allocated as it always was: an
`` Err(`offset ${n}`) `` still builds its string.

### The module ABI takes the arms too (#3293)

Until #3293 a word-sized `Result` crossing an `ABI_MODULE` boundary was the
packed `i64` (the table above, before), although every caller of such a
function is Nish: every `std/` export and method, and every export of a plain
native build. `Cursor.next()` built the word from its arms, and the caller,
in the program's module, shifted and masked it back into them. It now travels
as `{ i1, i32, i32 }`, as it does for `ABI_PRIVATE`: `llvmAbiType` and
`travelsAsArms` in `src/checker/types.ts` give the word only to `ABI_HOST`. Every site
that packs or unpacks asks those two (call, return, fnref and closure thunks,
async frames, thread entries), so none changed but the answer; `entryOperands`
in `src/features/parallel/emit.ts` already converts by the operand's LLVM type.

`ABI_HOST` is unchanged byte for byte: the 28 `tests/cases` programs with an
export that both compilers build under `--emit-header` and
`--target wasm32-unknown-unknown` emit identical `.ll` files before and
after, as do `res_export` under `--emit-napi` and `--no-strict-exports`. The
WP17 block of `tests/run.js` pins it ("an export under --emit-header still
returns a word-sized Result as the packed i64"), and
`tests/cases/res_module_arms` is the golden of the arms at an export, a method,
a fnref thunk and a private relay.

Instructions per call, cachegrind (`(Ir@21,000 − Ir@1,000) / 20,000`) over a
100,000-row table, `--cpu x86-64-v3`, Intel Xeon, before = e0a77ddd's
compiler, after = #3293's, both against the same `std/` and runtime.
`bench/sqlite/run.mjs --instructions` does not make these rows: the driver is
the program below, which opens a database, starts a read, opens a cursor on
`posts` and makes one call `n` times in the mode its second argument names
(`seek-same` seeks rowid 7 each time, `seek-back` seeks `90000 - i`, so
every seek moves back one row; `record` reads a record and steps). The table
is `posts(id integer primary key, user_id int, body text, created_at int)`
with rows 1 to 100,000 of `(i, i % 1000, 'post body ' || i, 1700000000 + i)`,
written by Python's `sqlite3`. Running each mode at 1,000 and at 21,000 calls
and dividing the difference by 20,000 cancels start-up and the open.

```ts
import { OPEN_READWRITE, OPEN_URI, Cursor, openDatabase } from "nish/sqlite"

const run = (c: Cursor, mode: string, n: i32): i64 => {
  let sum: i64 = 0
  const buf: u8[] = new Array<u8>(4096)
  if (mode === "next" || mode === "previous" || mode === "record" || mode === "nextRowid") {
    const start = mode === "previous" ? c.last() : c.first()
    if (start.isErr()) {
      return -1
    }
  }
  let i: i32 = 0
  while (i < n) {
    if (mode === "next") {
      const r = c.next()
      if (r.isOk() && r.value) {
        sum += 1
      }
    } else if (mode === "previous") {
      const r = c.previous()
      if (r.isOk() && r.value) {
        sum += 1
      }
    } else if (mode === "seek-same") {
      const r = c.seekRowid(7)
      if (r.isOk() && r.value) {
        sum += 1
      }
    } else if (mode === "seek-back") {
      const r = c.seekRowid(toI64(90000 - i))
      if (r.isOk() && r.value) {
        sum += 1
      }
    } else if (mode === "record") {
      const r = c.record(buf)
      if (r.isOk()) {
        sum += toI64(r.value)
      }
      const s = c.next()
      if (s.isErr()) {
        return -2
      }
    } else if (mode === "nextRowid") {
      const r = c.nextRowid()
      if (r.isOk()) {
        sum += r.value
      }
    }
    i += 1
  }
  return sum
}

export const main = (): i32 => {
  const opened = openDatabase(process.argv[1], OPEN_READWRITE | OPEN_URI)
  if (opened.isErr()) {
    console.log("open failed")
    return 1
  }
  const db = opened.value
  if (db.beginRead().isErr()) {
    return 1
  }
  const c = db.openCursor("posts", "id,user_id,body,created_at")
  if (c.isErr()) {
    console.log("cursor failed")
    return 1
  }
  console.log(`${run(c.value, process.argv[2], toI32(parseInt(process.argv[3])))}`)
  return 0
}
```

```bash
nish cg.ts -o cg.ir/ --link cg --cpu x86-64-v3 --allow-panics   # once with each compiler
valgrind --tool=cachegrind --cache-sim=no --cachegrind-out-file=/dev/null \
  ./cg t.db <mode> <n>    # read "I refs"; n = 1000 and n = 21000
```

The raw counts each row comes from:

| mode | before Ir@1,000 | before Ir@21,000 | after Ir@1,000 | after Ir@21,000 |
| --- | ---: | ---: | ---: | ---: |
| `next` | 677,558 | 2,178,828 | 671,569 | 2,052,811 |
| `previous` | 660,987 | 1,824,005 | 654,998 | 1,697,988 |
| `seek-same` | 666,086 | 1,886,119 | 660,069 | 1,760,116 |
| `seek-back` | 753,381 | 3,755,751 | 747,365 | 3,629,749 |
| `record` | 793,865 | 4,658,206 | 791,864 | 4,616,205 |
| `nextRowid` | 732,903 | 3,377,273 | 732,889 | 3,377,273 |

Per call:

| call | before | after | change |
| --- | --- | --- | --- |
| `Cursor.next` | 75.06 | 69.06 | −6.00 |
| `Cursor.previous` | 58.15 | 52.15 | −6.00 |
| `Cursor.seekRowid`, same row | 61.00 | 55.00 | −6.00 |
| `Cursor.seekRowid`, moving back | 150.12 | 144.12 | −6.00 |
| `Cursor.record` + `next` | 193.22 | 191.22 | −2.00 |
| `Cursor.nextRowid` (wide arms, control) | 132.22 | 132.22 | 0 |

`node bench/sqlite/run.mjs --base e0a77ddd --cpu x86-64-v3 --no-rust --rounds 12`,
pinned to one core with `taskset`, same Intel Xeon. `--base` builds both sides
with the one compiler it is given, so `--compiler` was a two-line wrapper that
runs e0a77ddd's compiler when called as the base tree's `build/nish` and this
change's otherwise; `std/`, `runtime/` and `scripts/build.sh` are identical
between the two commits, so the sides differ only by the compiler. The change
column is the run's own `nish base - nish` median line, negated; the band is
the build against its byte-identical copy (median, % of the median):

| workload | before (e0a77ddd) median | after median, IQR | after − before | copy band |
| --- | ---: | ---: | ---: | ---: |
| lookup | 4637 ns | 4588 ns, 159 | -49 ns (-1.1%) | 0.3% |
| lookup-cached | 3060 ns | 2925 ns, 562 | -134 ns (-4.6%) | 2.6% |
| feed | 15469 ns | 15430 ns, 139 | -39 ns (-0.3%) | 0.9% |
| feed-cursor-walk | 8517 ns | 8455 ns, 141 | -62 ns (-0.7%) | 0.3% |
| walk-seek-random | 4791 ns | 4759 ns, 140 | -33 ns (-0.7%) | 0.2% |
| seek-near | 3088 ns | 3086 ns, 33 | -2 ns (-0.1%) | 0.0% |
| count-near | 2401 ns | 2399 ns, 31 | -2 ns (-0.1%) | 0.1% |
| count-random | 20451 ns | 20597 ns, 760 | +146 ns (+0.7%) | 0.4% |
| feed-cursor-count | 5710 ns | 5708 ns, 48 | -2 ns (-0.0%) | 0.0% |
| feed-cursor-record | 3746 ns | 3711 ns, 13 | -35 ns (-0.9%) | 0.1% |
| feed-cursor-row | 8763 ns | 8687 ns, 45 | -77 ns (-0.9%) | 0.1% |
| feed-cursor | 10241 ns | 10147 ns, 84 | -93 ns (-0.9%) | 0.1% |
| open-close-read | 3003 ns | 2998 ns, 201 | -5 ns (-0.2%) | 1.4% |
| open-close | 81 ns | 81 ns, 5 | +0 ns (+0.3%) | 1.4% |
| walk-next | 2181 ns | 2171 ns, 222 | -10 ns (-0.5%) | 1.8% |
| walk-next-rowid | 2029 ns | 1990 ns, 132 | -39 ns (-1.9%) | 0.8% |
| walk-previous | 1999 ns | 2029 ns, 201 | +30 ns (+1.5%) | 0.7% |
| walk-previous-rowid | 1967 ns | 1953 ns, 234 | -13 ns (-0.7%) | 2.0% |
| walk-seek-up | 2009 ns | 2013 ns, 199 | +5 ns (+0.2%) | 0.1% |
| walk-seek-down | 1984 ns | 1950 ns, 264 | -35 ns (-1.8%) | 1.4% |
| walk-next-wide | 237952 ns | 239680 ns, 21233 | +1728 ns (+0.7%) | 2.3% |
| walk-next-rowid-wide | 233856 ns | 230601 ns, 13554 | -3255 ns (-1.4%) | 0.1% |
| walk-previous-wide | 236989 ns | 230505 ns, 15167 | -6483 ns (-2.8%) | 0.1% |
| walk-previous-rowid-wide | 227019 ns | 220897 ns, 15775 | -6121 ns (-2.8%) | 0.5% |
| walk-seek-up-wide | 239165 ns | 231392 ns, 23679 | -7773 ns (-3.4%) | 2.1% |
| walk-seek-down-wide | 229068 ns | 229339 ns, 14318 | +272 ns (+0.1%) | 1.8% |
| notes-small | 3927 ns | 3821 ns, 234 | -106 ns (-2.8%) | 0.5% |
| notes-kb | 15525 ns | 15096 ns, 1819 | -429 ns (-2.8%) | 3.3% |
| notes-overflow | 41368 ns | 39376 ns, 4481 | -1992 ns (-5.1%) | 2.3% |
| notes-small-view | 3772 ns | 3723 ns, 127 | -48 ns (-1.3%) | 0.0% |
| notes-kb-view | 15052 ns | 14750 ns, 1564 | -302 ns (-2.0%) | 0.6% |
| notes-overflow-view | 39563 ns | 39309 ns, 4678 | -254 ns (-0.6%) | 0.3% |
| insert | 11820 ns | 11676 ns, 842 | -144 ns (-1.2%) | 0.1% |
| insert-txn | 3683 ns | 3687 ns, 140 | +4 ns (+0.1%) | 0.1% |

Of the 34 workloads, 27 are faster and 7 slower. Three slow-downs are wider
than their copy band: `count-random` (+0.7% against 0.4%), `walk-previous`
(+1.5% against 0.7%) and `walk-seek-up` (+0.2% against 0.1%). No call in the
cachegrind table rose (`previous`, which `walk-previous` makes, fell by 6), so
the instruction counts do not explain them; they are recorded here, not
claimed. Twenty gains are wider than their band, among them `lookup`, four of the five
`feed-cursor*` rows, four of the six `walk-*-wide` rows and five of the six
`notes-*` rows.

Not taken: threading the tag through the `{ i1, i32, i32 }` phi LLVM builds
when it merges a callee's two returns (seen in the prototype as a further −4
in `next`). The phi is the optimizer's, not a pack or unpack site, so it is a
separate change.

## 5. What is *not* by value

- **A `Result` with a pointer payload in both arms** (a string, array, class,
  nullable or nested `Result`). It stays the arena pointer. One with a single
  pointer arm, and a wide all-scalar one, stay the pointer only at a host
  boundary (§4), where `--emit-header` declares the in-memory struct and a
  pointer to it.
- **A `Result` in a field or an array element**, which has to outlive the
  frame. That is why a by-value *parameter* is not trivial: the callee unpacks
  the word into an object, and if any use stores that pointer somewhere
  longer-lived the object must be an arena bump rather than an `alloca`.
  `EscapeResult.stackParams` makes that decision with the same `localOutcome`
  walk WP6 uses for a local holding an allocation (`res_by_value_param`).
- **The in-memory layout.** `%struct.nish_result.<T>.<E>` is unchanged. The
  word exists only at the boundary: the callee packs where it would have
  allocated, and the caller unpacks into the entry-block object the rest of the
  lowering already understands.

The audit #2776 ran over `std/` for `Result`s a hot loop could pile into an
arena:

| function | `Result` | verdict |
| --- | --- | --- |
| `Cursor.nextRowid`, `previousRowid` (`steppedRowid`) | `Result<i64, i32>` | was the arena pointer; now the wide arms (§4) in every build: 231,024 kB → 2,664 kB over 10M calls |
| the other `Database`, `Statement` and `Cursor` methods | `Result<void \| boolean \| i32, i32>` | no allocation; the packed word until #3293, now the arms (§4, "The module ABI takes the arms too") |
| `Cursor.withRecord<R>` | `Result<R, i32>` | by value for every `R`: the arms, with a pointer slot for `R` when it is not a scalar (#4629) |
| `tryGetU32LE`, `tryGetU64LE`, `tryGetI32LE`, `tryGetI64LE` (`std/bytes.ts`) | `Result<…, string>` | the arena pointer until #4629 (10M calls each of `tryGetU64LE` and `tryGetI64LE` in one frame peaked at 705,072 kB); now the arms, with a pointer slot for the string (§4) |
| any `Result<f64, …>` or `Result<f32, …>` in `std/` | — | none exists |

A loop over `tryGetU64LE` now allocates nothing while the offsets are in range.
Each offset out of range builds its message, which the caller's frame keeps.

## 6. Both compilers

WP17 landed in stage0 and `src/` together, as WP16 had, and the IR oracle held
them byte-identical (274 of 274 programs) before the bootstrap was allowed to
reach its fixed point. stage0 is gone now
([wp19-stage0-retirement.md](wp19-stage0-retirement.md)); the DWARF for a
`Result` (`src/codegen/debug.ts`, [§`-g` on both sides](wp14-selfhost.md#-g-on-both-sides))
and the C shapes above (`src/interop/*.ts`, [wp14-selfhost.md](wp14-selfhost.md)
§7) are `src/`'s like everything else.

**Nish-0 did not grow.** Rule 5 of [wp14-selfhost.md](wp14-selfhost.md) §6 did
not fire: the packing is shifts, `zext`, `trunc`, `select` and one `bitcast`,
all of which `src/` could already express, and no construct entered the
language. WP17 is a lowering of a type that already existed, so it ships no
new syntax, and its `reject_*` case pins that WP16's rules hold on the new
shape.
