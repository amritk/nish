# WP32: the global `Map` and `Set`

**Status: shipped.** The design note and layout
prototypes (S1, [#227](https://github.com/amritk/nish/pull/227)), the global
`Map` and `Set` on `std/collections.ts` (S2,
[#229](https://github.com/amritk/nish/pull/229)), `get` typed
`V | undefined` (S3, [#232](https://github.com/amritk/nish/pull/232)),
iteration (S4, [#237](https://github.com/amritk/nish/pull/237)) and
`StringMap` on the same slot (S6,
[#228](https://github.com/amritk/nish/pull/228)) shipped in 0.11.0; fusion and
`nish/map` (S5, [#239](https://github.com/amritk/nish/pull/239)), the −0 key
([#247](https://github.com/amritk/nish/pull/247)) and the measurement (S7,
[#244](https://github.com/amritk/nish/pull/244)) in 0.12.0; a `Map` read
inside a parallel body (§9.3) after 0.38.0. The rules are normative in
[LANGUAGE.md → `Map` and `Set`](LANGUAGE.md#map-and-set); the lowering is in
[IR_COOKBOOK.md](IR_COOKBOOK.md); the timings are in
[BENCHMARKS.md](BENCHMARKS.md#map-and-set-wp32). This note keeps the decisions,
the evidence behind each, and the trigger that would reopen §10.

## 1. The decisions

| # | Question | Decision | § | Rejected |
| --- | --- | --- | --- | --- |
| 1 | Layout | Insertion-ordered. A `u32` bucket holds the entry index plus one in the bits the table's mask covers and the hash's bits above them as a fingerprint; entries sit in parallel arrays with each entry's full 32-bit hash stored. No entry cap (§2.4). | 2 | an `i64` slot; the old `StringMap` shape; an unordered table |
| 2 | Load factor | At most 3/4 of buckets taken, dead entries counted until a rebuild. | 2.4 | 7/8 |
| 3 | `get`'s type | `V \| undefined`, narrowed by `!== undefined` / `=== undefined` or collapsed by `??`; bound only to a `const`; never crosses a call; lowered to two SSA values. | 3 | `has` + `get(k)!`; `get(k, default)` |
| 4 | Output | `std/collections.ts` writes no `.ll`; every instance and helper is emitted `internal` into each module that uses it. | 4.1 | a separate module |
| 5 | Names | `class Map<K, V>`, `class Set<T>`, mangled like any template; a module with its own `Map` gets no implicit import; one program with both is refused. | 4.2 | a reserved IR prefix |
| 6 | Keys | Strings, every integer width, `number`, `f64`, `f32`, `boolean`, enums, class instances by identity. Not interfaces, arrays, `T \| null` or `Result`. | 5 | records by value |
| 7 | Values | Anything but an `interface` (stored inline, so copied) and `void`. | 5.1 | copying records in |
| 8 | Hashing | Under one per-process random key: SipHash-1-3 for strings (JSON-13), multiply-add-shift for ≤ 32-bit integers, booleans and enums, a folded multiply for 64-bit integers; `fmix64` for pointers and floats; floats normalised, equality SameValueZero; a hash of 0 moved to 1. | 5.2 | an unkeyed string or integer hash; raw float bits |
| 9 | `delete` | A tombstone and a stored hash of 0; at the load bound, compact in place when more than half are dead, double otherwise; never shrink. | 6.1 | backward-shift deletion |
| 10 | Mutation during iteration | Exact JavaScript semantics; a live-walk counter defers compaction. | 6.2 | weaker semantics, or a refusal |
| 11 | `Set` | The same table with no values. | 6.3 | — |
| 12 | Small choices | `size` read-only `number`; `set`/`add` return `this`; constructor arguments refused; type arguments required on `new` except from an annotation. | 7 | `size()`; a `void` `set` |
| 13 | Interop | Opaque struct in `--emit-header`; unbridged, named, in `--emit-dts` and `--emit-napi`. | 8 | exposing the layout |
| 14 | Fusion | Three patterns, each one probe; nothing between probe and write may call, assign or allocate. | 9.1 | fusion through a call proven pure |
| 15 | Threads | `get`, `has` and `size` in a parallel body; a table reaches `dst` only through its keys and values. | 9.3 | iteration in a body |

**The hard requirement is the layout.** Each bucket carries a fingerprint
beside the entry index, and each entry stores its full hash, so a probe reads
the entry list only on a fingerprint match, growth and compaction re-file from
the stored hashes without hashing a key again, and `probe` answers either the
entry it found or the empty bucket it stopped at — which is what lets fusion
and `getOrInsert` write through one probe.

## 2. The layout

Four hand-written prototypes (`bench/map-proto-ordered.ts`,
`map-proto-ordered-fp.ts`, `map-proto-ordered-fp32.ts`,
`map-proto-unordered.ts`) implement `string → i32` and `i32 → i32` tables in
each candidate layout, against `bench/map-node.mjs` on Node's `Map`, over five
workloads (insert, hit, miss, word count, churn) whose checksums
`node bench/run.mjs --only maps --validate` requires to agree. They stay in the
instruction gate (`bench/instructions.json`), where they are the only
hash-table code: a regression in a probe loop moves their counts and nothing
else's.

Comparison (a), on a shared four-core VM (clang 18, Node 22.22.2,
`--profile speed`): the chosen `u32`-fingerprint layout was ahead of Node's
`Map` on every workload, 1.7x to 4.9x at 2^20 keys and 1.8x to 6.2x at 65,536,
and within 10% of the unordered layout on every workload in cache and eight of
ten out of it, ahead on insert and churn. Cells moved by up to a quarter between
sessions, so decisions rest only on differences that held in every session and
on instruction counts and peak RSS, which do not move.

Two language findings shaped `std/collections.ts`: `new Array<string>(n)` is
refused, so an unordered layout would need a different bucket type per kind of
`K` while the ordered one only ever `push`es a key; and a module constant cannot
be a `u32` or an `i64[]`, so sentinels are literals at their use.

### 2.3 What the fingerprint buys, counted

Entry-list reads per probe at 65,536 keys, over the string workloads:

| Layout | per hit | per miss |
| --- | ---: | ---: |
| ordered (old `StringMap`) | 1.49 | 1.47 |
| ordered + `i64` fp | 1.00001 | 0 |
| ordered + `u32` fp | 1.0017 | 0.0059 |
| unordered | 1.00001 | 0 |

The `u32` slot's false-match rate is the 1-in-256 its eight bits predict, and
the stored full hash, compared before the key, turns each one away, so the key
compare stays at one per hit. That is why string miss and string insert are
where fingerprints pay (1.7x and 2.1x over the `StringMap` shape at 2^20); on an
integer key a key compare costs what a fingerprint compare does, and the
fingerprints buy only growth without rehashing.

### 2.4 The decisions

- **A packed `u32` slot.** Never slower than the `i64` slot beyond the noise,
  faster on string insert and integer churn at 2^20, and half the bucket memory
  (168 MB of peak RSS at 2^20), for 7.6% more instructions in cache.
- **No entry cap, so no insert panics.** The index field was first a fixed
  24 bits, which capped a table one entry short of Node's 2^24 and panicked
  past it. It is now as wide as the table's mask: a table holds at most three
  entries per four buckets, so every index plus one fits below the
  fingerprint, and a tombstone is the mask plus one (fingerprint 1, index 0).
  A table grows until its bucket array would pass the largest array, past
  2^29 entries, and that allocation stops the program as out of memory, as
  any does. This is what lets a module held to no panic use `Map` and `Set`.
- **The fingerprint is the hash's bits above the mask; the bucket is
  `(h ^ (h >>> 16)) & mask`**, so neighbouring buckets keep independent
  fingerprints. (It was the top eight bits while the index field was a fixed
  24.)
- **The full hash lives in the entry** (`hashes: u32[]`); a stored 0 marks a
  deleted entry, which is why a computed 0 becomes 1.
- **Load factor 3/4.** At 7/8, churn was 10–20% slower in both fingerprinted
  layouts: linear probing's expected miss length is 8.5 buckets at 3/4 against
  32.5 at 7/8, and the memory saved is only in the bucket array, under 1.5 bytes
  an entry beside at least 12 in the entry arrays.

## 3. `get`'s type

### 3.1 What `tsc` accepts

`tsc --strict` 5.9.3, with `const m = new Map<string, number>()`:

| # | Spelling | `tsc --strict` |
| --- | --- | --- |
| A | `const a = m.get(k); if (a !== undefined) { use(a); }` | accepted |
| B | `const b: number = m.get(k) ?? 0;` | accepted |
| C | `if (m.has(k)) { use(m.get(k)); }` | **TS2345** — `has` does not narrow `get` |
| D | `if (m.has(k)) { use(m.get(k)!); }` | accepted |
| E | `m.set(k, m.get(k) + 1);` | **TS2532** |
| F | `m.set(k, (m.get(k) ?? 0) + 1);` | accepted |
| G | `const g: number \| undefined = m.get(k);` | accepted |
| H | `maybe(m.get(k))` into `(x: number \| undefined)` | accepted |
| I | `let i = m.get(k); if (i !== undefined) { i = i + 1; }` | accepted |
| J | `const j: number = m.get(k);` | **TS2322** |

A program that type-checks reads a map one of three ways: narrow a binding (A),
default it (B, F), or assert after `has` (D).

### 3.2 The decision: `V | undefined`, admitted narrowly

`m.get(k)` is a *maybe*, admitted only as a `const` initialiser (unannotated or
annotated `V | undefined`), the left operand of `??`, or an operand of
`=== undefined` / `!== undefined`. A `let` (I), an argument (H), a return, a
store, a template hole and an arithmetic operand (E) are refused with a
diagnostic suggesting `??` or a `const` and a test; every refused spelling
fails under `tsc` too (E, J) or is one v1 chose not to need (H, I). `nish --fix`
now rewrites the `let`, argument and arithmetic cases to `m.get(k) ?? 0` (or
`0.0`, `""`, `false`) where `V` allows one.

- **Narrowing reuses the nullable *rules*, not the representation.** `T | null`
  exists only for pointer types, because `null` is a spare pointer value; a
  maybe covers every `V`, scalars included, so it is a found bit and a payload.
  A `const` cannot be reassigned, which is why `let` — the case that needs
  "narrowing ends at an assignment" — is refused.
- **`??` parses with TypeScript's precedence** and does not mix with `||` or
  `&&` unparenthesised (TS5076, a syntax error here too). Any other `??` keeps
  its refusal. For a nullable `V`, `??` also replaces `null`, as JavaScript's
  does.
- **It lowers to two SSA values**, the probe's found bit and the value loaded
  only when found. It never crosses a call and never reaches memory, so it
  needs no struct type: `get` is one probe, and `m.get(k) ?? d` that probe and a
  `select`.

**Why not `has` + `get(k)!`.** Under Node the `!` is erased and an absent key's
`undefined` flows on, while natively it would have to panic, so the runtimes
would disagree on exactly the wrong programs — and it is two probes. **Why not
`get(k, missing)`**: it is TS2554. **Why a maybe does not cross a call**:
`V | undefined` as a parameter type opens `undefined` in type positions and
needs a memory and ABI shape; relaxing that later turns a refusal into an
acceptance, so it can come in a minor.

## 4. Where the code lives

### 4.1 Output: instances go into the module that uses them

An imported generic's instances are normally defined by the declaring module,
which would make every program that names `Map` two modules and break
`-o x.ll`. So `std/collections.ts` is compiled and checked once but writes no
output; each instance, and every helper it reaches, is emitted into each module
that uses it with `internal` linkage. That keeps one-file goldens in
`tests/cases/` (cross-module programs are `tests/link/map_*`), and `internal` is
what gives a function this compiler's private calling convention — `linkonce_odr`
would merge copies and lose it, the wrong trade on a hot path. Two modules
passing one `Map<string, i32>` call their own copies, which agree because the
struct is laid out by name program-wide. A module that never names `Map` or
`Set` loads nothing, so every earlier program's IR is byte-identical.

### 4.2 The names, and a user's own `Map`

`%struct.Map$str$i32` and `@Map$str$i32.get` are ordinary template names, and
no reserved prefix is needed because **a user's own `Map` wins in its own
module**: a module that declares or imports a `Map` or `Set` gets no implicit
import. Class names are program-wide (NL3028), so one module declaring `Map`
while another names the global is refused, naming the declaring module — the
deviation from TypeScript every class name already has. Only the JavaScript
members of §7 resolve; `m.probe(...)` and the table's fields are refused as if
they did not exist, which under `tsc` they do not.

## 5. Keys, values and hashing

### 5.1 What may be a key, and what may be a value

| Kind | Key | Value | Why |
| --- | --- | --- | --- |
| `string` | yes | yes | compared by content; keys are immutable, so the pointer is stored |
| every integer width, `number` | yes | yes | by value |
| `f64`, `f32` | yes, SameValueZero | yes | −0 is +0 and NaN is NaN |
| `boolean`, enums | yes | yes | by value |
| a class | yes, by identity | yes | a class value is a pointer |
| an `interface` | **no** | **no** | stored inline, so `m.set(k, p); p.x = 1` would not change what `get` reads |
| `T[]` | **no** | yes | identity semantics surprise more than they help |
| `T \| null` | **no** | yes | waits for a program that wants a null key |
| `Result<T, E>` | **no** | yes | no identity, no useful equality |
| `void` | — | **no** | nothing to store |

### 5.2 Hash and equality per key type

`hashKey<K>`, `sameKey<K>` and `storedKey<K>` are intrinsics lowered per `K` in
`src/features/collections/emit.ts` as inline IR, with no runtime call (the runtime's `.text`
budget has no room), and because `fmix64`'s constants, above 2^53, were once
past what a Nish body literal could spell.

| `K` | `hashKey` | `sameKey` |
| --- | --- | --- |
| `string` | SipHash-1-3 of the UTF-8 bytes under `nish_hash_key`, halves XORed | `nish_str_eq` |
| ≤ 32-bit integer, `boolean`, enum | multiply-add-shift of the zero-extended value under `nish_int_hash_key` | `icmp eq` |
| `i64`, `u64` | a folded 128-bit multiply under `nish_int_hash_key`, halves XORed | `icmp eq` |
| `f64` | normalise, then `fmix64` of its bits, halves XORed | `fcmp oeq`, or both NaN |
| `f32` | normalise, `fpext`, then as `f64` | as `f64` |
| a class | `fmix64` of the pointer, halves XORed | pointer `icmp eq` |

Normalising makes −0 into +0 and every NaN the canonical one, so keys
SameValueZero calls equal hash equal; `storedKey` stores a −0 key as +0, as
JavaScript does (`map_key_negzero`). The string hash is keyed against hash
flooding (JSON-13 in `docs/security/json.md`): `@nish_hash_key` is filled from
`getentropy` before `main`, so whoever chooses the keys cannot choose their
buckets (`map_hash_collide`), and `map_hash_kat` pins the hash to reference
SipHash-1-3. Insertion order decides iteration order, so the key never reaches
a program's output. A freestanding wasm32 module has no `getentropy`, so it
fills both keys from its host through the import `nish.entropy`
(`seedFromHost` in `src/features/collections/emit.ts`;
`docs/security/wasm-host.md`, "A map's hash key comes from the host").

**Integer keys are keyed too.** A program that counts by user id, port or
packet field takes integer keys from whoever sends them, and an unkeyed integer
hash is a bijection anyone can invert: murmur3's `fmix32`, which these keys
used through 0.28, maps a chosen set of keys to one home bucket as easily as an
unkeyed string hash did, and a probe then walks all of them. A key below 2^32
(every integer of 32 bits or fewer, a `boolean`, an enum) now hashes by
Dietzfelbinger's multiply-add-shift, `((a·x + b) mod 2^64) >> 32`, with `a` and
`b` the two words of `@nish_int_hash_key`. For random `a` and `b` that family is
strongly universal onto 32 bits (Thorup, "High Speed Hashing for Integers and
Strings", 2015): any two distinct keys get independent, uniform hashes. The
home bucket is a bijection of the hash (`h ^ (h >>> 16)`) masked to its low
bits, so two keys chosen by an attacker who never sees the key share a home
bucket with chance 1/m in a table of m buckets, which is what a random function
would give. Word 0's low bit is forced to 1 (`seedHashKey`), which leaves bits
32 to 63 of `a·(x − y)` uniform for any `x ≠ y` below 2^32, so the bound holds.

A 64-bit key has no provable family in two words of key: a strongly universal
one onto 32 bits needs three (vector multiply-shift, or Thorup's
pair-multiply-shift), and `@nish_int_hash_key` is two words.
`i64` and `u64` keys therefore take foldhash's mixer, the 128-bit product of
`x ^ a` and `b` with its halves XORed: keyed, so which keys share a bucket is
not known in advance and `fmix64`'s precomputed collisions are gone, but with
no proof against an adaptive attacker who can time probes. Growing the key to
three words would make the 64-bit hash provable at the cost of one more load.
Floats and class instances stay on unkeyed `fmix64`: a float key is rarely
attacker-chosen, and an address is not chosen by the program's input at all.

The integer hashes cost what `fmix32` did (`bench/map-keys`, 9 rounds against
0.28.0, with a byte-identical copy of one binary as the noise band): on
`insert`, `hit` and `miss` for `i32`, packed-`i64` and enum keys, at L1, L2
and past-L3 table sizes, one run put them at 0.83 to 1.09 of 0.28.0 with a
band of 0.86 to 1.09, and a later run on this change's head inside a band of
0.78 to 1.33. The string rows did not move. Rust's `FxHashMap` is up to 8
times faster on most integer rows. Most of that gap is the table: this layout
keeps insertion order, so a hit reads a bucket, the entry's stored hash, its
key and its value from four arrays through a probe call, where SwissTable
reads one slot. An Fx-style multiply in place of the keyed hash took something
like a fifth off, measured once inside a wide band. And the unkeyed multiply
has a cliff of its own: its low bits depend only on the key's low bits, so
packed `i64` keys sharing 1,024 low words fill 1,024 buckets, and Fx ran 34 to
131 times slower than Nish past L3. The table is in
[bench/map-keys/README.md](../bench/map-keys/README.md#result).

**The integer key is not the string key.** Multiply-add-shift is linear in its
key: an attacker who can time probes of an integer-keyed table learns which of
their keys collide, and each collision is a linear relation on `a` and `b`. A
key shared with SipHash would let that leak become colliding *strings*, undoing
JSON-13 for every string-keyed table in the process. So the integer hashes read
`@nish_int_hash_key`, 16 bytes of their own from a second `getentropy` call in
a second constructor (`@nish.int.hash.seed`), and what they reveal says nothing
about `@nish_hash_key`. It is a `linkonce_odr` global each module that hashes
an integer defines, so the linker keeps one copy and a table built in one module
is probed in another under the same key; like `nish_hash_key` it is written once
before any thread exists, and is not thread-local. Every program with an
integer-keyed map now calls `getentropy` before `main`, as a program with a
string-keyed one already did.

The constructor does not use those bytes as they come: it passes each word
through splitmix64's finalizer before setting bit 0. A bijection leaves a
uniform word uniform, so nothing above changes for a real entropy source, but a
source whose bytes have structure no longer hands the multiply a structured
`a`. The instruction-count gate's `bench/fixed-key.c` answers with sixteen
`0x5a` bytes, and taken raw they left 9 home buckets for `map-presize`'s 65536
keys `i * 2654435761`, a run 263 times its baseline; spread, the same keys fill
57914.

Two limits carry over from the string key. A WASI reactor whose host calls an
export before `_initialize` runs the constructors probes under an all-zero key,
which is JSON-13's open caveat in `docs/security/json.md`, now reaching integer
keys too. And the 64-bit hash's 128-bit multiply is one instruction pair on
x86-64 and AArch64 but a call to compiler-rt's `__multi3` on wasm32, which
`bench/map-keys` has not measured there. `tests/cases/map_key_int_collide`
pins the flood itself: 8,192 keys built to share one bucket under 0.28's
`fmix32` must run within 8 times as long as ordinary keys, which the keyed hash
does and 0.28 does not. A collision count depends on the random key, so the
bound for every key, beyond that one flood, rests on the proof above, and
`tests/cases/map_key_*` pin the hash's IR and every key width's behaviour.

## 6. Deletion, iteration and `Set`

### 6.1 `delete`, compaction and `clear`

`delete(k)` is one probe that writes the tombstone and zeroes the entry's
stored hash; a probe walks past a tombstone and an insert does not reuse it, so
taken buckets always equal entries live or dead and the load bound is one
compare. At the bound a rebuild **compacts at the same size** when more than
half the entries are dead and **doubles** otherwise, sliding live entries down
in order and re-filing from `hashes` with no key hashed or compared.
Compaction **reuses the bucket array**: with no collector, a fresh array per
compaction is unbounded garbage on churn, and reusing it took the `i64`
prototype's integer churn from 1,673 ms to 917 ms. Doubling still abandons the
old array, but those sum to less than the final one. The table never shrinks,
as an array keeps its capacity after `pop`. `clear()` truncates in place unless
a walk is live, in which case it marks every entry dead and keeps the count, so
the walk sees what is inserted afterwards, as JavaScript's does.

### 6.2 Iteration, and mutation during it

`for (const k of m.keys())` and `m.values()` walk the entries in index order,
skip dead ones, and **re-read the entry count every pass**, so the semantics
are JavaScript's exactly, because an entry never moves while a loop is walking
the table:

| During the walk | JavaScript | Here |
| --- | --- | --- |
| `set` of a new key | visited later | appended past the cursor, so it is visited |
| `set` of an existing key | the new value is seen if not yet visited | the value is written in place |
| `delete` of a key not yet visited | skipped | its entry is dead, so it is skipped |
| `delete`, then `set` of the same key | visited again, at the end | a new entry is appended |
| `clear` | nothing more, then anything added after | every entry is dead and the count is kept (§6.1) |
| growth | invisible | the buckets move and the entries do not |

**Compaction is the one operation that moves entries**, so the table counts its
live walks: incremented where a loop is entered, decremented on the
fall-through, `break` and every `return` out of an enclosing walk (`panic` and
`process.exit` need nothing). A rebuild with walks live doubles instead, and the
next one compacts. Iterators are not values, so every walk is a lexical loop and
the count is exact, nested walks and walks in a callee included, at two stores
a loop. `keys()` and `values()` are allowed only as a `for...of` iterable; there
is no `entries()`, and `for...of` over a `Map` itself is refused. A walk that
stops early walks `keys()` and calls `get`. `m.forEach((value, key) => ...)` is
the key/value walk: the
checker rewrites it to a template of `std/collections.ts` (`forEachEntry`)
whose body is this same loop, with the callback inlined (`docs/LANGUAGE.md`,
"`forEach` is the `for...of` walk with the callback inlined"). The NL2338
reason this note first gave for leaving `forEach` out no longer holds.

### 6.3 `Set`

`Set<T>` is the same table without values, sharing the probe. `add` returns
`this`; `for (const x of s)`, `s.keys()` and `s.values()` are one insertion-order
walk, as in JavaScript. §5's key rules apply to `T`.

## 7. The small choices

- **`size`** is a read-only `number` property (`m.size = 3` is TS2540).
- **`set` and `add` return `this`**, so calls chain as under `tsc`.
- **`new Map(entries)` and `new Set(array)` are refused**, naming the loop
  that replaces them: a Nish class has one constructor and no optional
  parameter, so `std/` cannot declare them.
- **Type arguments are required on `new`**, except from an annotated
  declaration (`const m: Map<string, i32> = new Map()`); unannotated, `tsc`
  makes `Map<any, any>` with no error, and Nish asks for them.
- **Visible members** are the ES2022 declarations less `entries` and
  `[Symbol.iterator]`.

## 8. Interop

`--emit-header` declares an instance as an opaque struct
(`typedef struct nish_gen_Map_str_i32 nish_gen_Map_str_i32;`), so a C host can
hold a map and hand it back; laying it out would make `std/collections.ts`'s
private fields an ABI. `--emit-dts` and `--emit-napi` leave the function
unbridged with the existing reason comment, the rule a class parameter already
gets. None refuses the compile.

## 9. Fusion, `nish/map`, and threads

### 9.1 The fusion patterns

`src/features/collections/fusion.ts` turns three patterns into one `probe` and a write through its
packed answer — `setValueAt` where the key was found, `insertAt` with the
probe's hash where it was not:

1. **Update**: `m.set(k, E)` where `E` holds exactly one `m.get(k)` or
   `m.has(k)` — word count's `counts.set(w, (counts.get(w) ?? 0) + 1)`.
2. **Guarded write**: `if (m.has(k)) { m.set(k, E); … }`, or with `!`, the
   `set` first in the branch.
3. **Set insert-if-absent**: `if (!s.has(x)) { s.add(x); … }`.

Receiver and key must be spelled the same and be identifiers or `this.<field>`
paths (the key may be a literal). Between probe and write there may be **no
call, no allocation and no assignment** of any kind, because a call could grow,
delete from or clear `m` and make the probe's bucket wrong, and the facts do
not yet say "does not touch this map". Anything outside the patterns is not an
error; it compiles as separate calls.

### 9.2 `nish/map`

`std/map.ts` exports `reserve(m, n)` and `getOrInsert(m, k, v)`, whose bodies
are the Node meaning (`reserve` does nothing; `getOrInsert` is
`get`/`set`). Natively the compiler lowers `reserve` to the table's
`reserveSlots` and `getOrInsert` to one probe and a write through its answer.

### 9.3 A `Map` read inside a parallel body

**Built.** A `nish/threads` body may write nothing its caller can see, and
could reach a map only through its element or a capture. For `get`, `has` and
`size` to be legal there, `probe` must write nothing, the `dst` reachability
rule must see through the table's private arrays to `K` and `V` only, and
iterating stays refused (the walk counter is a store). Checked with 0.15.0, a
body that read `x.index.get("a")` was refused on both counts. By 0.38.0 the
effect half already held: the effect analysis credits `probe` with writing
nothing, so `get`, `has` and `size` compiled in `parallelMap`, in a scope's
tasks and through a capture, while `set`, `delete`, `clear` and `values()` were
refused as writes. What was left was the reachability rule: `parallelMapInto`
with `dst: i32[]` and an element holding a `Map<string, i32>` was refused as
reaching "a `i32[]` through `x.index.entryValues`".

The rule now asks, of a struct that is an instance of `std/collections.ts`'s
own `Map` or `Set` (`isCollectionStruct`, never the name), only whether its key
or value type reaches `dst`'s, with a path that names it, `x.index.keys()[i]`
or `x.index.get(k)`. `slots`, `entryHashes`, `entryKeys` and `entryValues` are
private to the table, so no program holds one and none can be `dst`. A
`Map<string, i32[]>` with `dst: i32[]` is still refused, through
`x.index.get(k)`, and a program's own class named `Map` is still walked field by
field. The capture form, `captureReachesDstMessage`, walks the same way, so a
captured `Map` parameter beside a `dst` parameter compiles too. Pinned by
`tests/link/par_map_read_into`, `par_map_read_into_keys` and
`par_map_read_capture`, and refused by the `tests/cases/reject_par_map_*`
cases.

## 10. Is an unordered map ever needed? (S7)

**No, not for v1.** Measured by `bench/map-wordcount.ts` (b),
`bench/map-presize.ts` (c) and `bench/map-vs-stringmap.ts` (d), each with a
Node twin; see [bench/README.md](../bench/README.md#the-global-map-measured)
and [BENCHMARKS.md](BENCHMARKS.md#map-and-set-wp32). Wall time on the shared
VM is noisy — a cell is worth about ±25%, and an independent pass disagreed on
two cells by more than that — so claims rest on instruction counts where they
can.

- **Against Node**, the ordered `Map` is 1.47x to 4.5x ahead on all ten
  workloads at both sizes.
- **Against `StringMap`** it is level (0.91x to 1.28x) on the string workloads:
  same layout, and genericity costs nothing above the noise.
- **Against the unordered layout**, it trails only on integer lookups, 1.13x to
  1.14x on hit and 1.25x to 1.35x on count, the second dependent load (bucket,
  then entry) the layout predicted; insert, churn and integer miss are level or
  ahead. In instructions over all ten workloads it runs 1.22x the unordered
  prototype's, about a third of which is generic code over the hand-written
  twin (1.06x).
- **Fusion** runs word count in 1.82x fewer instructions than the double lookup
  (about 1.2x to 1.7x in wall time).
- **`reserve`** runs insert in 1.41x fewer instructions and 13% less peak
  memory, since a presized table abandons no bucket arrays; its wall-time gain
  is reliable in cache and inside the noise at 2^20.

JavaScript fixes iteration order, so an unordered table could never be the
global `Map`, only a second type a program chooses by hand, and fusion and
`reserve` are each worth more than its lead.

**What would reopen it**: a program whose time goes to lookups of integer keys
in a table larger than the cache — more than about 2^20 keys, read far more than
written, never iterated — where neither fusion nor `reserve` applies. Repeat
(d)'s `hit int` and `count int` rows at 2^20 (and 2^22) on a quiet machine; the
trigger is a gap above 1.3x that holds across passes, and the cheaper thing to
try first is the 1.06x of generic code. It would be an opt-in `nish/` type
beside `Map`, never a replacement.
