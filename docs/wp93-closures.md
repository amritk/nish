# WP93: Stored callbacks for signals — design note

**Status: done.** Every stage is merged: S1 #3287, S2 #3288, S3 #3451, S4 #3459,
S5 #3493, S6 #3492. Plan: `.claude/plans/wp93-closures.plan.md`
(issue [#2409](https://github.com/amritk/nish/issues/2409)). S1 writes this
note; S2 and S3 each add only their own `## S2 …` / `## S3 …` section, and
later stages record their figures here.

## 1. Why

std/ui (WP92, planned) is signals-based: a reactive node keeps a derivation or
handler and calls it later. Strict Nish today has two blockers to a good API:

- **No factory can store its function.** A parameter whose function type is
  written inline is a compile-time template (NL2334), and only one typed
  through a type alias is a reference that may be stored
  ([WP51 §6](wp51-function-references.md#6-what-leaned-on-no-function-values),
  the NL2334 row). An alias could not be generic (NL1054), so the stored type
  could not mention the factory's type parameters, and a
  `computed(ctx, fn)` that keeps `fn` could not be written.
- **No inline derivation.** A capturing arrow in value position is refused
  (NL2731), so `computed(() => count.get() * 2)` cannot be written.

## 2. The two forms

Both forms are WP51 references: an `i32` tag dispatched by a direct call of
a per-place dispatcher over the set of functions that can flow into that
place ([LANGUAGE.md → Function references](LANGUAGE.md#function-references)).
Neither allocates per closure, and neither loses an escape proof.

| | Context form (S1) | Inline closure (S4) |
| --- | --- | --- |
| Written as | `computed(rt, t, rowLabel)` | `computed(rt, () => t.done.get())` |
| Stored as | `i32` tag | `i32` tag + up to four 8-byte captured values |
| Allocation | none | none |
| Escape facts | joined over the set for declared arguments; S1 lifts the join for arguments already on the heap | captures go per arm; only declared arguments are joined |
| New lifetime rule | none | none: storing a closure is storing its captures |

**Why inline, not a region-allocated environment.** A signals runtime's node
arrays sit outside any scope's region, so an environment allocated in a region
and stored there is NL2609 (`src/features/region/rules.ts`), and a computed in a child
scope reading a parent's signal hits NL2609 or NL2610 whichever way the edge
points. Inline slots need no new lifetime rule.

**Strict, not WP28 compat.** Both forms are checked whole-program and erase to
plain TypeScript, where a stored function over `const` values behaves the
same. WP28's C2b ([wp28-compatibility-mode.md](wp28-compatibility-mode.md))
shrinks to what strict still refuses (S6).

## 3. S1 — generic function-type aliases

### 3.1 The rule

```ts
type Derive<C, T> = (ctx: C) => T;

class Computed<C, T> {
  fn: Derive<C, T> | null = null;
  ctx: C;
  constructor(ctx: C) { this.ctx = ctx; }
}

const computed = <C, T>(ctx: C, fn: Derive<C, T>): Computed<C, T> => {
  const c = new Computed<C, T>(ctx);
  c.fn = fn;
  return c;
};
```

- **A generic alias is admitted only when its body is a function type**
  (parentheses around it allowed). `type Derive<C, T> = (ctx: C) => T` is a
  family of reference types. Every other generic alias, an array, a union, a
  nullable, a `Result`, a class instantiation, keeps NL1054
  (`tests/cases/reject_type_alias_generic`): such an alias would only rename a
  type the program can already spell, and admitting it is not needed for a
  stored callback.
- **Each use is instantiated where it is written**, like a generic class's
  field type: `Derive<Todo, string>` is the reference type
  `(ctx: Todo) => string`, and two uses with the same arguments are the same
  type. Since an alias is never a type of its own, nothing is emitted for it;
  the program with every use written out emits the same IR.
- **The body is resolved in the module that wrote the alias**, with its type
  parameters bound to the use's arguments, as a non-generic alias's body
  already is.
- **A use names every type argument.** `Derive<Todo>` or a bare `Derive` is
  refused with the count the alias declares.
- **A parameter typed through it is a reference parameter**, which may be
  stored. That is WP51's existing rule for a parameter typed through a
  non-generic alias. A parameter whose function type is written inline stays a
  compile-time template, so an inline arrow passed to such a parameter keeps
  being inlined ([LANGUAGE.md → Function parameters](LANGUAGE.md#function-parameters)).

### 3.2 Inference

At `computed(t, rowLabel)` the call infers `C` from `t` and `T` from
`rowLabel`'s return type. A reference argument unifies its function type with
the parameter's alias instance, parameter by parameter and then the return,
the way a generic class argument unifies with `Computed<C, T>`. Where
inference cannot settle a type argument, the call is the existing
`` Cannot infer `T` `` refusal. The plan's explicit form,
`computed<Todo, string>(…)`, cannot be offered: Nish writes no type arguments
at a call site ([LANGUAGE.md → Generic functions](LANGUAGE.md#generic-functions),
`reject_generic_call_type_args`). In practice only a type parameter the
alias's function type never uses is left unbound, and the refusal says so:
`` `T` appears nowhere in the function type of the alias `Tagged<C, T>`; give
it a place there or drop the parameter `` (`reject_fnref_generic_alias_infer`).
Annotating the argument through the alias, `const f: Tagged<Todo, i32> = size`,
does not bind it, because the alias only renames its function type. A
reference declared with an instance, `const f: Derive<Todo, string> = rowLabel`,
passes like the function itself.

### 3.3 The escape join for arguments already on the heap

NL2736 refuses a call through a reference when one member of its set keeps a
pointer argument and another does not, because the dispatcher carries only the
attributes its members share, so the argument would have to be allocated in
the arena at every call, also when the member actually reached would have left
it alone (`src/driver/compilation.ts`, the escape-join loop).

- **When the argument is a field or an element read, the call decides no
  allocation**: the value already lives wherever its holder put it. A signals
  node passing its stored context, `this.fn(this.ctx)`, is exactly this case,
  so the refusal is skipped for it.
- **A fresh `new`, or a local escape analysis would keep on the stack, is
  still joined and still refused**: there the call decides where it lives.
- A `tests/run.js` check proves the skip changes no allocation: the call
  through the reference allocates the argument exactly as the direct call does
  (the same IR for the argument).

### 3.4 What S1 does not change

- **Representation.** A reference is still an `i32` tag. A set's tags are
  numbered per signature, and each instantiation of `Derive<C, T>` is the
  signature it names, so `Derive<Todo, string>` and `Derive<Todo, i32>` have
  separate dispatchers.
- **The host boundary.** A generic alias instance is a reference type, and
  NL2733 refuses it in a host-visible signature as it refuses any reference.

## 4. The measurement gate (S2)

WP51's own measurements set the details of S2's gate. Every figure below is
recomputed from [WP51 §3](wp51-function-references.md#3-the-measurements)'s
tables (best of seven, interleaved, `build/nish` at `350bad84`, Xeon
2.30 GHz, bands ±3% and ±6%).

| Stream (WP51 table) | `indirect / switch` | Source rows |
| --- | --- | --- |
| periodic mixed, `K` = 2, 4, 8 (§3.2 serial, §3.3 array) | 3.1x to 4.7x | serial 4.71x, 3.89x, 3.30x; array 4.09x, 3.67x, 3.10x |
| aperiodic, `K = 2` (§3.4) | 1.28x | 2,519 / 1,968 ms |
| aperiodic, `K = 4` (§3.4) | 1.21x | 3,504 / 2,889 ms |
| aperiodic, `K = 8` (§3.4) | 1.07x, at the ±6% band's edge: read neither way | 3,976 / 3,732 ms |

- `llc` lowers a `switch` to a jump table from five members (four cases and a
  `default`); only eight was measured (§3.5).
- The 4.6x at `K = 16` and 12.4x at `K = 32` (switch against **direct**) are
  in WP51's §1 summary only. No §3 table measures `K` above 8, for the switch
  or for the indirect call, so whether a table of function pointers beats the
  switch there is **unmeasured**.
- WP28 §7.4's 1.26x to 1.40x is one opaque callee against a direct call
  (serial 616 / 489 ms, array 760 / 543 ms), and names no commit.

So S2's gate is: at every `K` and stream measured, the chosen lowering costs no
more than an indirect call on the same stream, within that run's band; a set of
one stays within ±3% of a direct call; and §7.4's programs are re-run at the
same commit, so the comparison has a pinned baseline.

## 5. Figures checked

Every figure this note cites was recomputed from its source: the nine
`indirect / switch` ratios (six periodic, three aperiodic) and the six millisecond values of §4's table from
WP51 §3.2–§3.4, the 4.6x and 12.4x from WP51 §1, and the 1.26x and 1.40x
with their four millisecond values from WP28 §7.4: 23 figures.

## S2: dispatch for sets wider than eight, measured

A call through a function reference whose set has more than eight members
(the `NL9017` warning) used to lower, like every set, to a `switch` over the
reference's tag with a direct call per member. S2 measures that against a
table and an indirect call and ships the table
(`lowerWideDispatcher`, `src/features/fnrefs/emit.ts`, called from `src/codegen/emit.ts`).

### The table

- **Indexed by the tag it already has.** WP51 numbers each function in a
  signature's set from 1, and the dispatcher `$ref.N.frK…` takes that tag as
  `%$t`. The table is indexed by it directly, so no new numbering is made and
  the stored reference does not change.
- **Sized to a power of two above the largest tag.** The size is the least
  power of two greater than the set's largest tag, the `default` member's
  included (its tag is in no `case`). A set tagged 1 to 16 gets a table of 32.
- **Slot 0 and every gap hold the last member.** Tags start at 1, so slot 0
  is never a member's own; it and every slot past the largest tag hold the
  member the `switch` sent to `default`, the last one. A tag that reaches a
  gap calls what the `switch` would have called.
- **Masked, never bounds-checked.** The index is `and i32 %$t, size-1`, so
  every 32-bit tag, a forged one included, loads a slot inside the table and
  calls a member of the set. In `tests/run.js`, "fnref_wide_table: a tag
  2^30 past the table reaches its member under the mask" runs the case with
  one call's tag forged to `2^30 + slot`; it fails when the mask is removed.
  "fnref_wide_table: the i32 and void sets index a table under a mask; the
  string set keeps its switch" pins the IR's shape.
- **The table is a constant.** `@<dispatcher>.tab` is `internal unnamed_addr
  constant`, so LTO sees every target, and on x86-64 the call is
  `and $0x1f,%ecx; call *(%r13,%rcx,8)`.
- **Only a forwarding `switch` becomes a table.** Every arm must forward the
  dispatcher's arguments, unchanged, to one member with the same call head.
  A set whose arms do more keeps its `switch`: a `string` result, whose arms
  mark and keep the arena around the call, is one
  (`tests/cases/fnref_wide_table`: its `i32` and `void` sets are tables, its
  `string` set is a `switch`).
- **The debug profile still traps.** Its tag check runs before the table load
  and panics on a tag outside the set, as it did before the `switch`.
- **wasm32 gets the same table.** The IR has the same `[16 x …]` constant
  and `and i32 %$t, 15`, and the dispatcher's body is an `i32.and`, a load
  from the table and one `call_indirect`. "fnref_wide_table: on wasm32 the
  i32 set masks its tag and makes one call_indirect through its table" pins
  both, compiling the case with `--target wasm32` and its IR with clang at
  `-O0` for `wasm32-wasi`; at `-O2` clang inlines the case's dispatchers into
  callers whose tags are constants, so no `call_indirect` is left to see.

The escape facts the checker joins over a set are computed before emit and
read nothing the lowering changes.

Open: `docs/cookbook/fnref-wide-table.ts` is the snippet for an IR cookbook
entry, but `docs/IR_COOKBOOK.md` has no `fnref-wide-table` marker yet, so
`docs/cookbook/regen.sh` skips it with a warning. Adding the marker is a hand
edit of a file outside this stage's, left for a follow-up.

### The bench

`bench/wp93-dispatch/` builds each set four ways from one generated program
(`gen.mjs`) and times them interleaved (`run.mjs`):

- `ship`: this compiler's code, the table past eight members;
- `base`: a base compiler's code (`--base`, the seed by default), a `switch`
  at every K;
- `ind`: ship's IR with the table moved to a mutable global that a C
  constructor fills at start-up, so nothing can see the targets: the indirect
  call a WP28 compat closure makes. At K=8, where ship keeps its `switch`, the
  bench writes the table itself;
- `shipat`: ship's IR linked with a constructor shaped like ind's, so its
  loop lands at ind's addresses. `placement` is `|ship/shipat − 1|`, the move
  code placement alone makes in the same IR.

`base`, `ship` and `shipat` call the dispatcher their compiler emitted. Three
pieces are the bench's own, not a compiler's: `ind`'s mutable table and its
constructor, the K=8 table (`tabled()` in `run.mjs`), and §7.4's indirect
call site (`s74Indirect()`). The driving loop over the stream is the bench's
own on every side. Streams: one member (mono), a 1,024-draw periodic pattern, a
2^20-draw aperiodic one, and a signals graph's propagation order. The A-vs-A
band is a byte-identical copy of one side against it (`base16copy`, and
`directcopy` for the set-of-one rows).

### The recorded run

Intel Xeon @ 2.30GHz, 4 threads. Best and median of 7 interleaved rounds,
10^8 calls a run. The bench code is this stage's squash commit, `4b2bf01a`. The base is nish 0.68.0 (tag `v0.68.0`, commit
`f98deddadc88`), the seed when the run was made. The tables give best
ns/call, ratios of bests, and each side's median ms. `max spread` is the
largest `(max − min) / min` over the rounds of that row's four sides; the
bench at this commit does not print each side's own spread, and the run was
not repeated to add it.

A re-run on `main` at `e07b6500` against nish 0.70.0, with the same bench
code, is in [`docs/BENCHMARKS.md`](BENCHMARKS.md#re-run-on-e07b6500); the
three cells below stay recorded as unmet there.

#### mono (A-vs-A 0.6%)

| K | base | ship | shipat | ind | base/ind | ship/ind | shipat/ind | base/ship | placement | base median ms | ship median ms | shipat median ms | ind median ms | max spread |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 8 | 1.121 | 1.115 | 1.476 | 1.136 | 0.987 | 0.982 | 1.300 | 1.005 | 24.5% | 115.0 | 112.9 | 152.5 | 127.9 | 55.1% |
| 16 | 1.121 | 1.113 | 1.169 | 1.463 | 0.766 | 0.761 | 0.799 | 1.008 | 4.8% | 134.0 | 111.9 | 122.5 | 153.1 | 78.3% |
| 32 | 1.113 | 1.109 | 1.121 | 1.463 | 0.761 | 0.758 | 0.766 | 1.004 | 1.1% | 113.9 | 114.8 | 121.1 | 149.3 | 95.3% |
| 64 | 1.113 | 1.137 | 1.127 | 1.159 | 0.960 | 0.981 | 0.973 | 0.979 | 0.9% | 113.1 | 118.6 | 117.6 | 121.7 | 64.7% |

#### periodic (A-vs-A 29.1%)

| K | base | ship | shipat | ind | base/ind | ship/ind | shipat/ind | base/ship | placement | base median ms | ship median ms | shipat median ms | ind median ms | max spread |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 8 | 2.967 | 2.785 | 1.819 | 5.243 | 0.566 | 0.531 | 0.347 | 1.066 | 53.0% | 321.5 | 323.9 | 208.2 | 535.4 | 31.9% |
| 16 | 2.820 | 5.720 | 5.174 | 4.956 | 0.569 | 1.154 | 1.044 | 0.493 | 10.6% | 365.9 | 620.5 | 546.9 | 533.1 | 43.9% |
| 32 | 1.628 | 5.403 | 4.845 | 5.463 | 0.298 | 0.989 | 0.887 | 0.301 | 11.5% | 181.6 | 596.5 | 604.6 | 606.7 | 35.1% |
| 64 | 2.022 | 6.314 | 4.637 | 4.537 | 0.446 | 1.392 | 1.022 | 0.320 | 36.2% | 248.4 | 647.0 | 683.5 | 664.9 | 67.8% |

#### aperiodic (A-vs-A 0.7%)

| K | base | ship | shipat | ind | base/ind | ship/ind | shipat/ind | base/ship | placement | base median ms | ship median ms | shipat median ms | ind median ms | max spread |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 8 | 9.744 | 9.683 | 9.750 | 9.487 | 1.027 | 1.021 | 1.028 | 1.006 | 0.7% | 986.7 | 982.2 | 993.3 | 971.6 | 11.2% |
| 16 | 10.667 | 10.160 | 10.118 | 10.054 | 1.061 | 1.011 | 1.006 | 1.050 | 0.4% | 1105.2 | 1036.5 | 1026.8 | 1039.0 | 13.0% |
| 32 | 11.382 | 10.352 | 10.343 | 10.401 | 1.094 | 0.995 | 0.994 | 1.099 | 0.1% | 1155.6 | 1063.4 | 1044.9 | 1064.2 | 10.9% |
| 64 | 11.681 | 10.555 | 10.780 | 10.890 | 1.073 | 0.969 | 0.990 | 1.107 | 2.1% | 1185.9 | 1074.2 | 1119.2 | 1105.0 | 15.3% |

#### signals (A-vs-A 2.8%)

| K | base | ship | shipat | ind | base/ind | ship/ind | shipat/ind | base/ship | placement | base median ms | ship median ms | shipat median ms | ind median ms | max spread |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 8 | 7.637 | 7.588 | 7.638 | 8.285 | 0.922 | 0.916 | 0.922 | 1.006 | 0.7% | 773.7 | 797.0 | 779.1 | 854.1 | 12.9% |
| 16 | 8.330 | 8.756 | 8.593 | 8.510 | 0.979 | 1.029 | 1.010 | 0.951 | 1.9% | 843.3 | 893.5 | 880.2 | 869.2 | 16.5% |
| 32 | 9.068 | 8.643 | 8.736 | 8.740 | 1.037 | 0.989 | 1.000 | 1.049 | 1.1% | 945.6 | 880.6 | 896.8 | 883.5 | 17.0% |
| 64 | 9.416 | 8.828 | 9.036 | 8.996 | 1.047 | 0.981 | 1.004 | 1.067 | 2.3% | 948.3 | 886.9 | 916.7 | 929.7 | 14.6% |

#### A set of one, and WP28 §7.4

| stream | set of one ns/call | direct ns/call | k1/direct |
| --- | ---: | ---: | ---: |
| mono | 1.044 | 1.102 | 0.948 |
| periodic | 1.049 | 1.097 | 0.956 |
| aperiodic | 1.083 | 1.163 | 0.931 |
| signals | 1.088 | 1.138 | 0.957 |

| §7.4 shape | known best ms | known median | indirect best ms | indirect median | ratio | A-vs-A |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| serial | 418.3 | 423.3 | 427.6 | 439.6 | 1.022 | 0.1% |
| array | 450.1 | 452.0 | 443.1 | 452.8 | 0.984 | 0.0% |

### What the run says

- **The gate is not met for the shipped code in three cells.** The goal is a
  call that never costs more than the indirect call on the same stream. At
  K = 16, 32 and 64, ship/ind is past 1 + the stream's band in three cells:
  periodic K=64 at 1.392, aperiodic K=16 at 1.011 and signals K=16 at 1.029.
  Each splits as ship/shipat × shipat/ind: 1.362 × 1.022 = 1.392,
  1.004 × 1.006 ≈ 1.011 and 1.019 × 1.010 ≈ 1.029. The placement factor is
  the larger part of the periodic and signals misses; on aperiodic the two
  factors, 0.4% and 0.6%, are each inside the stream's 0.7% band. Every
  shipat/ind at K ≥ 16 is within 1 + its stream's band (the largest are 1.044 on periodic, 1.006 on aperiodic and
  1.010 on signals), so the evidence points at where the linker put the
  code, not at what it does: ship16 and ind16 run byte-identical loops at
  different addresses. That is a reason, not a pass. The three cells are
  recorded as unmet.
- **The periodic stream cannot settle the gate.** Its A-vs-A band is 29.1%,
  a byte-identical copy of base16 against base16, and its base column is
  not monotone in K (2.820, 1.628, 2.022 ns/call at K = 16, 32, 64). A ratio
  on it within 29.1% of 1 does not separate two sides.
- **The `switch` is faster on a periodic stream and slower on a random one.**
  base/ship is 0.30 to 0.49 on periodic at K ≥ 16: the branch predictor
  learns a 1,024-draw pattern over direct branches better than over one
  indirect call. On aperiodic, base/ind is 1.061 to 1.094 at K ≥ 16, past
  its 0.7% band, so the `switch` costs more than the indirect call there. On
  signals at K = 32 and 64 it costs 4 to 5% more.
- **Shipping the table departs from the plan's rule.** The plan says that if
  no K crosses on every stream, the `switch` stays. No K does: the `switch`
  wins on periodic. The table ships anyway because the stage's goal is the
  bound "never more than the indirect call", and the `switch` breaks it on
  aperiodic at every K ≥ 16 by 6.1 to 9.4%, nine to thirteen times that
  stream's band, while the table's own misses on aperiodic and signals are
  1.1% and 2.9%. The cost is periodic's gain, given up.
- **A set of one does not meet the ±3% gate.** k1/direct is 0.931 to 0.957:
  4 to 7% faster than a direct call, outside ±3% on the fast side. It costs
  no more than the direct call on every stream. Why it is faster was not
  established.
- **§7.4.** The indirect call against the known one is 1.022 on the serial
  shape and 0.984 on the array shape, against A-vs-A bands of 0.1% and 0.0%:
  2.2% more on one, 1.6% less on the other.

Reproduce, from `main`, with nish 0.68.0 as the base:

```sh
npm run build
bash scripts/fetch-seed.sh 0.68.0
node bench/wp93-dispatch/run.mjs --rounds 7 --base build/seed/bin/nish
```

`fetch-seed.sh 0.68.0` is a no-op when the seed is already 0.68.0; once a
later release is the seed, it fetches 0.68.0 again. Any other `--base`
compares against that compiler instead.

## S4: inline-environment closures

**Status: done** (issue [#2413](https://github.com/amritk/nish/issues/2413), PR [#3459](https://github.com/amritk/nish/pull/3459)).

An arrow in a value position that reads only `const` locals and parameters of
the function it is written in is a *closure*: a reference whose value carries
the values it read next to its tag. NL2731 now refuses only an arrow with
nowhere to keep its captures: at module level, in a generic function or a
method of a generic class (`reject_closure_generic_method`), and an arrow that
is itself `async`. An arrow in an `async` function's body is a closure
(`tests/cases/closure_async_body`). What a closure may not capture has its own
codes: a `let` (NL2889), a write to a capture (NL2890), `this` (NL2891), more
than four captures (NL2886), a capture no 8-byte slot holds (NL2888), and a
scope, lock, guard or channel (NL2892).

The plan's todo refused handing a closure to a generic function's parameter.
S4 drops that refusal: a generic callee is instantiated for the reference
type it is handed, and its call goes through that type's dispatcher, which
passes the slots like any other call (`tests/cases/closure_generic_callee`).
Only an arrow written in a generic body is refused, since that body has no
one set of capture types.

### The layout

A reference type whose program stores no closure stays an `i32` tag, so a
program with no closure compiles to the IR it did before S4. A reference
type that some closure of the program has (its *width* `N` is the most
captures any of them reads, at most four) is `{ i32, [N x i64] }`: the tag,
then one 8-byte slot per capture, each value widened or cast into its slot.
A member with fewer captures leaves the rest zero, and null is the zero
value, so tag 0 still means null.

The width is per reference type, not per place: a value moves between a
local, a field, an element and a `Map` value of one type with no repacking,
and the per-place sets still decide which arms each dispatcher has.

### What a closure may not reach

A closure's captures ride in its reference, so every rule that follows a
pointer into a place must see through a closure to them, and every place
whose reader cannot follow them refuses a closure type:

| Place | Code | Case |
| --- | --- | --- |
| compared with `===` / `!==` | NL2887 | `tests/link/closure_reject_compare` |
| printed or interpolated | NL2737 | `tests/link/closure_reject_print` |
| a `Map` key | NL2353 | `tests/link/closure_reject_map_key` |
| sent on a `Channel` | NL2475 | `tests/link/closure_reject_channel` |
| a C ABI signature | NL2881 | `tests/link/closure_reject_c_abi` |
| reachable by a wasm32 host | NL2733 | `tests/link/closure_reject_host` |
| a `spawn` task's argument | NL2893 | `tests/link/closure_reject_spawn` |
| reached from a task's argument through a field, an element or a `Map` value | NL2893 | `tests/link/closure_reject_spawn_field`, `_array`, `_nested`, `_map`, `_generic` |
| called inside a `spawn` task or a `parallel*` body | NL2471, NL2345 | `tests/link/closure_reject_spawn_call`, `tests/link/closure_reject_parallel_call` |
| called by a helper a `spawn` task or a `parallel*` body hands it to | NL2471, NL2345 | `tests/link/closure_reject_spawn_helper`, `tests/link/closure_reject_parallel_helper` |

A call through a closure is a call to its reference set's dispatcher, and the
facts walk cannot see the lifted arrow's captures, which may be memory the
caller holds. So `src/analysis/attributes.ts` counts such a call as a shared write,
which a task or a parallel body may not make. This is conservative: a closure
that only reads is refused there too. A task whose argument already holds a
closure gets NL2893 alone, not NL2471 beside it.

### Lifetimes

A captured value is copied into the reference, and the reference may be
stored or returned anywhere, so a captured local escapes its frame
(`src/analysis/escape.ts`: `tests/cases/closure_escape`, which reads a stack slot
after `smash` reuses it when the escape is dropped). The facts walk marks a
captured parameter as escaping (`src/analysis/attributes.ts`), so a caller's `using
arena()` block refuses a value it hands to a function that returns a closure
over it (`tests/cases/reject_closure_arena_outer_local`). The region rule
needed no new branch: a closure's origin is unknown, and a function
reference is not a scalar, so storing one into memory outside the region is
already refused (`tests/cases/reject_closure_region_keep` pins it).

### TypeScript output

`--emit-ts` needs no new lowering: a stored closure is written as the arrow
it was, and JavaScript's own closure carries the captures.
`node tests/differential/emit-ts.js --only closure_` reports
`closure_basic` and `closure_escape` agreeing with their native builds.

## S5: a signals graph in both forms, and its cost

**Status: done** (issue [#2414](https://github.com/amritk/nish/issues/2414), PR [#3493](https://github.com/amritk/nish/pull/3493)).

### The program

`tests/cases/closure_signals` (context form: `Derive<C, T>` references, S1)
and `tests/cases/closure_signals_inline` (closure form: capturing arrows, S4)
are one small graph: a counter signal, a computed `doubled`, a computed
filtered list and an effect that prints them, run through four writes. Each
runs natively against its `.out`, and `tests/run.js` links each with
`--profile wasi` and runs it under Node's WASI:

- "closure_signals: the context and closure forms expect the same stdout"
  fails if the two `.out` files differ;
- "closure_signals: the \`--profile wasi\` build (sysroot …) prints its native
  .out under Node's WASI", and the same for `closure_signals_inline`, fail
  if a wasm32 run prints anything else.

### No allocation to make a closure

In `closure_signals_inline`'s `main`, the three closures handed to
`computed` and `effect` capture one, two and three object references and are
built as `{ i32, [1 x i64] }`, `{ i32, [2 x i64] }` and `{ i32, [3 x i64] }`
values. The check "closure_signals_inline: main builds its 1-, 2- and
3-capture closures and calls no allocator to make them" fails if any
`@nish_alloc*` call appears in `@nish_main` from the first closure built to
the `effect` call. Its mutant, "closure_signals_inline: a copy whose effect
captures a boxed environment calls an allocator in that window", shows the
window finds an allocation where there is one. The graph's own objects
(`Computed`, the effects list and each recomputed list) are outside the
window and do allocate; the check does not cover them.

### The cost

`node bench/wp93-dispatch/run.mjs --signals` times 100,000 propagations
through 1,000 derivations over eight members, written three ways. In context
form a node holds its input and a `Derive<C, T>` reference. In closure form
it holds an arrow over its input and output. In the floor, a hand-written
`switch` calls the same members by name. Every form is timed against a byte
copy of itself for the A-vs-A band, and WP28 §7.4's programs are re-run in
the same rounds.

The run: Intel(R) Xeon(R) Processor @ 2.10GHz, 4 threads, pinned with
`taskset -c 2`. 7 interleaved rounds. `ns/derivation` is the best round over
10^8 derivations. `spread` is `(max − min) / min` over the rounds. The bench
code is `79ffae0a`, S5's squash commit on `main`; the run was at a pre-squash
branch commit whose bench code the squash carries unchanged. The time A-vs-A band is 1.1%;
the peak-resident band is 0.0%.

| form | ns/derivation | median ms | spread | vs switch | vs §7.4 known call | vs §7.4 opaque call | peak resident KiB (median) | arena bytes a propagation | arena bytes building |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| context | 1.778 | 180.6 | 4.3% | 1.144 | 1.270 | 1.217 | 1572 | 0 | 64776 |
| closure | 1.809 | 182.5 | 5.1% | 1.163 | 1.291 | 1.237 | 1572 | 0 | 64776 |
| switch | 1.555 | 156.4 | 15.0% | 1.000 | 1.110 | 1.064 | 1572 | 0 | 64776 |

`vs switch` and the two §7.4 columns are ratios of best rounds, computed from
the unrounded best times: context is 1.144× the floor, where the medians would
give 180.6 / 156.4 = 1.155.

WP28 §7.4 in the same rounds: the serial known call is 1.401 ns (best
560.3 ms, median 563.9 ms over 4×10^8 calls). The opaque call is 1.462 ns
(584.7 ms, 589.1 ms). Their ratio is 1.044, with a 0.2% band. The array
program's ratio is 0.983 (known 607.2 ms, indirect 597.0 ms best), with a
0.6% band. Both ratios are indirect best over known best; the array
program's medians would give 605.1 / 610.7 = 0.991.

All three forms reach the same peak resident set and take the same 64,776
bytes to build the graph. One propagation after the timed rounds moved
`Arena.used()` by 0 bytes in each form, as `--signals` prints; no check pins
it. `Arena.used()` is the bump offset in the arena's current chunk. In a copy
of each program that also read `Arena.mark() - Arena.used()`, the chunk's base
did not move from the first `Cell` to after that propagation, so the 64,776
and the 0 are the arena's whole movement. The 0 would not show an allocation
an automatic arena scope released before `propagate` returned, or memory the
runtime takes with `malloc` outside the arena. In the same copies' IR,
`propagate` calls only the dispatcher (context and closure form) or the eight
members (the floor), and none of those, nor the closure form's eight arrows,
calls an allocator. The closure check in the section above pins building
closures in the test program, not this propagation.
A derivation is a load of its input, one of eight members and a store, so it
costs more than §7.4's bare call. The closure form is 1.237× the opaque call
per derivation, against the context form's 1.217×.

**Why the context and closure rows are past the band.** They are 1.144× and
1.163× the floor, against a 1.1% band. The cause was measured with
`valgrind --tool=cachegrind --branch-sim=yes`, taking the difference between
3,000 and 1,000 propagations (2×10^6 derivations):

- Context and closure each run 22.517 instructions a derivation, the floor
  21.517.
- All three run 0.836 indirect branches a derivation.
- The modelled mispredicts are the same in all three: about 85.3% of
  indirect and 9.8% of conditional branches.

A floor written with the compiler's own tags (kinds 1 to 8, `case`s 1 to 7
plus `default`) compiles to a `propagate` loop that matches the context
form's instruction for instruction, register names aside, jump table
included. Cachegrind counts it at 22.517 instructions a derivation, and it
still times like the floor: 151 to 170 ms, against the context form's 180 to
194 ms in the same interleaved runs on CPU 2.

Linking the context form with a C pad of 0, 16, 32, 48, 64 or 96 bytes
ahead of it does not recover the floor's time (177 to 192 ms). So the gap is
neither in the loop's instructions nor in its modelled branches. It is placed
outside the loop's code, in where code or data lands, and is not pinned
further here.

### Findings

- **Nine zero-parameter functions at one call site crash the compiler.** A
  call through a function type with no parameters that can reach nine or
  more functions stops the compiler with `slice out of range`, after the
  "can reach 9 functions" note. Capturing is not needed: nine named
  functions or nine non-capturing arrows crash as nine capturing closures
  do. Eight compile, and nine of a one- or two-parameter type compile, which
  is why a `(x: i32) => i32` reproducer passes. This program crashes
  `build/nish` built from `main` at `6c66afac` (the branch has no `src/`
  change) and the 0.72.0 seed alike, with `nish min.ts --allow-panics -o
  out/` exiting 1 on `slice out of range: [9, 7) of length 7`:

  ```ts
  type Fn = () => i32;
  const a = (): i32 => 1;
  const b = (): i32 => 2;
  const c = (): i32 => 3;
  const d = (): i32 => 4;
  const e = (): i32 => 5;
  const f = (): i32 => 6;
  const g = (): i32 => 7;
  const h = (): i32 => 8;
  const i = (): i32 => 9;
  export function main(): i32 {
    const fs: Fn[] = [a, b, c, d, e, f, g, h, i];
    let acc: i32 = 0;
    for (const fn of fs) {
      acc = acc + fn();
    }
    console.log(`${acc}`);
    return 0;
  }
  ```

  Dropping `i` compiles; so does `type Fn = (y: i32) => i32` with each arrow
  taking `y` and the call `fn(0)`. The bench's closure form, which calls a
  `() => i32` thunk, reaches the same crash at nine members (the bounds
  printed are `[26, 24) of length 24` there), so it keeps eight. The crash
  is in `src/`, outside this stage, and is open.
- **The floor's shape moves it 4×.** A hand-written `switch` with eight
  `case`s and an empty `default` ran 598 to 615 ms, against 156 to 162 ms for
  the same members with the last one as `default`, the form the compiler's
  dispatcher writes. Both printed the same answers. The bench's floor uses
  the second.
