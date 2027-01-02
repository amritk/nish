# Nish FAQ

Short answers with pointers into the reference. See
[LANGUAGE.md](LANGUAGE.md) for the rules and [ARCHITECTURE.md](ARCHITECTURE.md)
for the machinery.

### Why is there no `any`?

Because every Nish value has exactly one fixed LLVM type and memory
layout, decided at compile time. `any` (and `unknown`, unions other than
`T | null`, `typeof`, `instanceof`, prototypes, `eval`, ...) would need
runtime type tags, boxing, and dynamic dispatch, which is what a JavaScript
engine provides and what Nish deliberately leaves out. The full list,
with the guarantee each construct would break, is in
[LANGUAGE.md: Forbidden constructs](LANGUAGE.md#forbidden-constructs-phase-0-validator).
If it compiles, the layout is known. When the class behind a value is only
known at run time, [`Dyn<I>`](guide/language/dynamic-dispatch.md) dispatches
over the classes the program puts in it, with a tag the compiler picks rather
than a prototype.

### Why is `number` a 32-bit integer by default?

Loop and index code is the common case in the programs Nish targets,
and `i32` is what C and Rust use for it: one machine word, exact, vectorisable,
and the natural type for array indices and exit codes. Treating every
`number` as a double would make `i % 2`, `a[i]`, and `for (let i ...)`
carry conversions and lose exactness above 2^53. Measured on the benchmark
suite, compiling the same program `--number-mode f64` costs 1.36x on `fib`,
1.80x on `sieve` and 3.4x on an array reduction (14x when the array is
cache-resident, where a float accumulator cannot be split into parallel
partial sums), plus about 12 KB of binary for the double formatter that
`console.log` then needs. The cost is that `number`
does not behave like JavaScript's number: signed integer overflow panics
rather than wrapping (see below), and `1.5` is rejected in i32 mode
([LANGUAGE.md: Semantics decisions](LANGUAGE.md#semantics-decisions)). The
explicit types `i32`, `i64`, and `f64` are always available whatever the
mode.

### How do I get JavaScript number semantics?

Compile with `--number-mode f64`: `number` becomes `double`, literals may be
fractional, `x / 0` is `Infinity`, and `Math.sqrt(n)` works directly on a
`number`. Array indices are truncated toward zero, `.length` is a double, and
a `main` that answers the exit code is declared `main(): i32`, not `number`,
because the exit code is an integer
(`tests/cases/f64_mode`, `arr_f64`, `math_intrinsics`). In i32 mode you can
mix: `const x: f64 = 1.5` and `Math.sqrt(toF64(n))`. One thing is still
not JavaScript even in f64 mode: `toI32` saturates instead of wrapping
modulo 2^32 ([LANGUAGE.md: Builtins](LANGUAGE.md#builtins)).

### Why is there no garbage collector?

A collector needs a runtime that knows where every pointer is, and it costs
binary size, memory, and unpredictable pauses; the whole point of compiling
ahead of time is to avoid that. Nish uses one bump-allocated arena
(`runtime/runtime.c`, the core half of the C runtime, about 2.5 KB of machine
code): allocation is a load, an add, a compare and a store inlined into the
caller; nothing is freed individually; the entry wrapper frees everything when
`main` returns, and a C or Node host can call `nish_reset_arena()` between
batches to recycle memory in O(1). Objects, arrays, and strings built at run
time live there; string literals are constant data. On top of that the compiler
places memory statically ([LANGUAGE.md: Memory model](LANGUAGE.md#memory-model),
[the guide's Memory page](guide/language/memory.md)): an object, object literal, or array
literal that provably never leaves its function is an `alloca`, and a
function whose arena temporaries all die with it marks the arena on entry
and releases it before returning, so a hot loop keeps the arena flat.
`using a = arena()` frees a batch explicitly, and `Arena.mark()` /
`Arena.used()` read the arena. State that must outlive an arena release but
not the whole run goes in a region from `nish:region` (below); there is no
reference counting.

### How do I keep memory flat in a long-running loop?

Usually by doing nothing: a temporary `new`, `[...]`, or `{ ... }` that does
not escape is a stack slot reused every iteration, and a helper function
whose strings or dynamic arrays die with it gets an automatic arena scope.
What defeats that is returning or storing the object: the caller now owns
arena memory. If a
batch does accumulate, open a block with `using a = arena()` around it: the
block releases everything allocated after that line on every exit, and the
compiler refuses the block if anything allocated in it could outlive it
([LANGUAGE.md: `using a = arena()`](LANGUAGE.md#using-a--arena)).
`Arena.used()` tells you whether it worked
(`tests/cases/mem_scope_dynamic_array` prints it before and after 100000
calls). `--no-stack-alloc` shows the arena-only IR for comparison. State
that lives longer than one pass but not for the whole run, such as a
connection's or a cache entry's, goes in a region from `nish:region`, which
one `free` gives back
([LANGUAGE.md: Regions](LANGUAGE.md#regions-nishregion),
[guide](guide/language/regions.md)).

### Does a tail-recursive function use constant stack?

Yes, when its arguments are all scalars, and in every build profile —
`--profile debug` included, where no optimiser runs at all. `return f(...)`
as the whole of a `return` is emitted as a `tail call`, which tells LLVM the
callee cannot reach the caller's stack frame, so the frame is reused instead
of stacked. Measured on a recursion with one string temporary, built
`--profile debug`: **1,840 KB of peak RSS at a million levels and 1,836 KB at
a hundred million**, against a segfault at a million without the marker.
`tests/link/tail_call_depth_debug` is the checked-in one: a million levels at
`-O0` in a function with no arena scope at all, which is the shape the
release on its own never reached.

Two things go with it. A function with an automatic arena scope also moves
its `nish_arena_release` ahead of the call — a release between the call and
the `ret` is work after the call, and a call with work after it is not the
last thing the function does
([LANGUAGE.md: Memory model](LANGUAGE.md#memory-model), item 2). And at `-O1`
and above LLVM's own pass rewrites the self-recursion as a loop before the
backend ever sees the marker; the marker is what makes `debug` behave like
the rest.

Two things do not follow. Nothing in the language *guarantees* any of this,
so a program that must iterate a hundred million times should say so with a
loop. And the shape that looks most like it should qualify is refused: a
`string` accumulator is memory the frame owns, so `step(n - 1, acc + piece)`
over strings is a plain call, one frame per level.

### What happens on integer division by zero?

The program panics: `attempt to divide by zero` on stderr and exit status
1, and `INT_MIN / -1` (also `%`) panics with `attempt to divide with
overflow`, exactly as Rust does. JavaScript would give `Infinity | 0`,
that is `0`, and C leaves it undefined. The check is two compares and a
branch to a cold block, and LLVM folds it away for constant divisors
([LANGUAGE.md: Checked integer division](LANGUAGE.md#checked-integer-division)).
`f64` division is IEEE: `x / 0` is `Infinity`, `0 / 0` is `NaN`.

### Do integers overflow?

Not silently. A signed `i32`/`i64` `+`, `-`, `*`, negation, `++`, `--` or
`op=` the compiler cannot prove fits is checked, and an overflow stops the
program with `attempt to add with overflow` (or its siblings) and exit 1, the
rule of a Rust debug build kept in every build. One the bounds walk proves fits
— a loop counter below a length, a value built from two bytes — is a plain
`add nsw` with no check, so the common loops cost nothing.

Code that overflows on purpose — a hash, a linear congruential generator, a
wrap-around counter — must say so:

- **`wrappingAdd`, `wrappingSub` and `wrappingMul` from `nish:unsafe`** wrap
  two's-complement at the one site that means it: `wrappingAdd(2147483647, 1)`
  is `-2147483648`.
- **Write it in an unsigned type.** `u8`, `u16`, `u32` and `u64` are *defined*
  to wrap and are never checked, which is what they are for; an FNV-1a round in
  `u32` needs nothing more.

Earlier versions made signed overflow undefined behaviour, as C does; that is
gone, and no flag brings it back or makes a whole program wrap (`--nsw` and
`--wrapping` are refused)
([LANGUAGE.md: Semantics decisions](LANGUAGE.md#semantics-decisions)).

### How do I know the compiled program behaves like Node?

The compiler's tests compile every whole program in its corpus, run each
binary, run the same program under Node, and compare stdout and exit status
byte for byte. What still differs is deliberate or below the language:

- 1-ulp libm differences in `sin`/`cos`/`log`/`pow`;
- `toI32` of an `f64` saturating instead of wrapping;
- the integer division and overflow panics above, and the bounds checks.

A program built with `--deterministic` avoids the libm differences: `sin`,
`cos`, `exp`, `log`, `pow` and a float `%` are the standard library's own on
every target, and its `--emit-ts` reading calls the same functions, so x86-64,
AArch64, wasm32 and Node print the same bits
([`--deterministic`](LANGUAGE.md#--deterministic)).
[RUN_UNDER_NODE.md](RUN_UNDER_NODE.md) lists every difference you can meet
when you run the source itself under Node.

### How do I call Nish code from Node?

Two ways, both generated from the same signatures as the IR
([Calling Nish from other languages](guide/using-nish/interop.md)):

- **WebAssembly**: `scripts/build.sh a.ll -o a.wasm --profile wasm` builds a
  freestanding module; `WebAssembly.instantiate` loads it and every scalar
  function exported by a file you named on the command (every scalar function of
  your package, under `--no-strict-exports`) is callable directly
  (`examples/node-host.mjs`).
  `--emit-dts a.d.ts` writes the typings and `a.mjs`, a loader that passes
  `Int32Array` / `Float64Array` / `BigInt64Array` arguments by copying them
  into the module's memory (link `runtime/runtime-wasm.c`). An export that
  returns a `string` hands the page a JS string, and a host import can take
  one; an export that *takes* a string is not callable from the page (write
  the text into module storage with `nish/host/text` instead).
- **Native addon**: `--emit-napi a_napi.c` writes an N-API shim,
  `scripts/build.sh a.ll runtime/runtime.c a_napi.c -o a.node --profile napi`
  builds the addon, and `require("./a.node")` loads it
  (`examples/node-addon.mjs`). Numbers, booleans, `i64` (bigint), strings and
  typed arrays are bridged with argument type checks; a typed array is
  borrowed zero-copy, so writes through it are visible in JS.

Design the boundary around batches: one call that processes a whole buffer,
not one call per element. `node bench/ffi.mjs` measures the difference
(about 30 ns per N-API call, 2 ns per wasm call, before any work is done;
0.5 ns per element when a 1M-element `Float64Array` crosses in one call).

### Why not embed a JavaScript engine for npm packages?

Calling npm packages *from* an Nish binary would mean embedding a JS
engine (QuickJS adds about 2 MB, V8 tens of MB), marshalling every value
across the boundary at hundreds of cycles per call, and running a second,
garbage-collected heap next to the arena. That erases the reasons to compile
in the first place, so Nish deliberately has no such bridge. The
supported direction is the reverse: Node does I/O, HTTP, and npm; Nish
does math, parsing, data transforms, and hot loops; they meet once per batch.

### Can Nish render my React, Vue or Svelte components?

No, and it is not planned: no component rendering, server rendering or
hydration in Nish, and no JSX or single-file components. A component is a
program for its framework's own runtime (its reactivity, its hooks, its
hydration format), and that runtime is JavaScript. To render one, Nish would
have to run it, which is the bridge the answer above rules out.

Also not planned: Next.js, webpack, Turbopack or Rspack, streaming request or
response bodies through the route adapter, an HTML-escaping module in `std/`, a
plugin per framework, a CLI flag that builds a Node addon, and LLVM inside the
npm package.

Let the framework render, and import Nish from the component: `nish/vite`
compiles a Nish module to wasm for the page. Answering a framework's server
routes from Nish, and a store that tells a component when a module's state
changed, are designed and not built yet
([WP97](wp97-web-frameworks.md)).

### What does an error look like?

Every rejection is one line `file:line:col: error: message` followed by the
source line and a caret marking the offending node, and the process exits
with status 1:

```
tests/cases/reject_type_mismatch.ts:1:43: error: Operator `+` requires two operands of the same numeric type or two strings, got i32 and boolean
  1 | const f = (a: number): number => { return a + true; };
    |                                           ^~~~~~~~
```

Syntax errors use the same layout with `syntax error:`. The compiler reports
every error it finds, in source order, up to 20 before `...and N more errors`,
and `--json` prints each as one object with a stable `code`. The message texts are catalogued in
[LANGUAGE.md](LANGUAGE.md#forbidden-constructs-phase-0-validator) and the
format in [the CLI guide](guide/using-nish/cli.md#reading-diagnostics).

### Which exit codes does `nish` use?

`0` success; `1` your program was rejected (or an input path is missing);
`2` usage error (unknown flag, no inputs); `3` toolchain error (`--link`
found no `clang`, or `scripts/build.sh` failed; the `.ll` files are still
written and named); `70` internal compiler error. Details in
[INSTALL.md](INSTALL.md#4-exit-codes) and [the CLI guide](guide/using-nish/cli.md#exit-codes).

### How do I report a bug?

- **Exit code 70** means the compiler itself crashed, not that your program
  is wrong. It prints `nish <version>: internal compiler error` and the
  invariant that broke. There is no stack trace behind it (the compiler is
  self-hosted, and `NISH_DEBUG=1` adds nothing), so open a bug report at
  <https://github.com/amritk/nish/issues/new/choose> with the input file,
  the command line, and that output.
- **Wrong IR or wrong native output** for a program that compiles: attach
  the `.ts`, the `.ll` (`-o out.ll`), the flags, and what you expected.
  `--plain` gives the smallest IR to look at. Behaviour that is known to
  disagree with JavaScript or the design notes is listed in
  [LANGUAGE.md: Known inconsistencies](LANGUAGE.md#known-inconsistencies);
  check there first.
- **A rejection you think is wrong**: quote the full three-line diagnostic.
  The reference marks every rule with the test case that fixes it, so a
  report can point at the rule.

### Why does clang warn about "overriding the module target triple"?

Only when you link the `.ll` by hand: the IR is target-neutral unless you pass
`--target`, so clang fills in the host triple and warns. It is harmless
(`--link` silences it), and `--target host` writes the triple and the data
layout, which `opt` also needs to vectorise a loop when you inspect optimised
IR yourself.

### Can I use this on Windows?

Not natively yet: `scripts/build.sh` is bash and the runtime is built with a
POSIX clang. Use WSL with Ubuntu ([INSTALL.md](INSTALL.md#windows)). The
compiler on Linux can build a Windows executable, for programs that use
files, the environment, the terminal, child processes, the network,
`nish:async`, threads and SQLite
([Cross-compiling](guide/using-nish/cross-compiling.md#windows)).
