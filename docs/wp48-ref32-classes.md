# WP48: 32-bit references for linked classes — designed and measured

**Status: landed on 2026-12-18.** Accepted on 2026-11-17 (§7); every stage
of §8 has shipped. Stage 1 put the arena on a reserved range when a program has
a compact class (#1707, re-measured on `main` in §5.4 by #3338). Stage 2 laid
an `implements Compact` class's links out as 32-bit offsets (#1744), gave them
their own TBAA node, debug type and gdb and lldb printers (#1782), and made a
compact class cross `--emit-header` as an opaque handle (#1781). Stage 3 turned
on the rule of §3.1, which `--explain-layout` reports (#1736, #1756), with
`implements Wide` and `--compact off` (#1786, gated in §5.5). Stage 4 said what
the rule picks in the tree benches and the guide's memory page (#1844, §5.6).
Stage 5 found that the rule picks none of the compiler's or `std/`'s own
classes and that no measurement disagrees, so it added no marker (#3359, §5.7).
Stage 6 laid a class pointer field out in 4 bytes on wasm32 (#1740, and #1757
for a `Result`'s payload). nish-cmp compares the compact corpus programs
without sidecars, and a macOS CI job walks the based decode in lldb (#3343).
This note reopens
WP48, whose first note
([`docs/wp48-compressed-references.md`](https://github.com/amritk/nish/blob/d38a94b00543bd87481a6fa811ecc5802ba36d92/docs/wp48-compressed-references.md),
accepted 2026-11-11, removed in `b252107a`) declined a whole-program 32-bit
mode (its "Design A"). Its §4.4 said when to come back and in what order:
when a port written with lean layouts runs out of memory, put the arena on a
reserved range first, then measure the decode cost on
`bench/wp48-refs/sibling.ts` before any emitter work. This note does those two
steps and proposes a design narrower than Design A.
[LANGUAGE.md](LANGUAGE.md) stays normative.

**Where the measurements were taken.** The figures were taken on the
branch that added `bench/goose/` and made arrays grow in place, both now on
`main`. §2's `pool` and `records` figures need
the in-place growth.

## 1. Why reopen it

`bench/goose/` ports Goose's benchmarks, and two of them are a pointer tree
already in the lean layout the first note recommends: a node holds its value
and two links, with no array per node. Goose stores a link as a 32-bit index,
and Nish stores it as an 8-byte pointer:

| program | node, Nish | node, Goose | Nish RSS | Goose RSS | Goose/Nish time |
| --- | ---: | ---: | ---: | ---: | ---: |
| `tree.ts`, n = 24 (33.5M nodes) | 24 B | 12 B | 788 MB | 395 MB | 0.55 |
| `bintrees.ts`, n = 19 | 16 B | 8 B | 34 MB | 26.5 MB | 0.75 |

(`bench/goose/README.md`, measured on the same machine.) There is no layout
left to change in this source: an `i32` value and two links is the whole
node. The only way to close the gap is a narrower link. Rewriting the
benchmark into columns of `i32` indices would close it too, but that is the
"rewrite the bench to dodge the problem" this note is asked not to do. A user
porting an AST or an index tree hits the same wall.

## 2. The first note's bench, re-measured

`node bench/wp48-refs/run.mjs`, 9 rounds, at `8036aff1` (after arrays grow in
place, `4ce39a88`). At 4M nodes:

| layout | peak RSS | bytes/node | build ms | visit ms | climb ms | total vs class |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| class | 239.7 MB | 62.8 | 149.9 | 184.4 | 310.0 | 1.00x |
| class-copy | 239.7 MB | 62.8 | 145.9 | 182.1 | 304.2 | 0.97x |
| sibling | 123.5 MB | 32.4 | 80.6 | 131.6 | 210.0 | 0.66x |
| pool | 93.3 MB | 24.5 | 69.5 | 97.6 | 268.5 | 0.67x |
| records | 77.9 MB | 20.4 | 61.2 | 124.7 | 291.6 | 0.74x |
| columns | 77.8 MB | 20.4 | 66.3 | 90.5 | 173.4 | 0.51x |

Noise band (class against class-copy): total 2.0%, build 4.0%, visit 1.7%,
climb 3.9%. At 400k nodes sibling is 0.78x and columns 0.76x (band 9.4%); at
20k, sibling is 0.87x (band 4.4%).

What moved since the first note: `records` fell from 157.8 MB to 77.9 MB,
because in-place growth removed the growth garbage the first note blamed on
the missing presized record array. The order of the other layouts is
unchanged, and `sibling` is still the layout a port should write. Its 32 bytes
a node are three 8-byte links and two `i32`s, and the links are the part this
note narrows.

## 3. The design

### 3.1 Which classes are compact

The compiler picks them. A program says nothing, and a class is compact when
the compiler can see that narrowing it pays and nothing it can see forbids
it. What the compiler cannot see is how many instances a run will make, and
that is what decides whether a compact class is a win (a graph larger than
cache, §5) or a small loss (a graph in cache). The rule therefore asks for
the shape that the measured wins share: a small node that links to nodes,
made over and over.

A class `R` is compact when all of these hold:

1. **The output is a native executable** (`--link`, or `nish run`). A
   wasm32 build already has 4-byte pointers, so there is nothing to do. A
   build whose classes Node can see (`--emit-napi`, `--emit-napi-async`, also
   beside `--emit-header`) or a C library another process loads is left
   alone, because the range would be reserved inside a host process Nish
   does not own. An `implements Compact` class is refused there (NL4021, and
   NL4020 at an export's signature). Since stage 2c a `--emit-header` build
   whose C host is the process is not refused: the header keeps every class
   holding a link opaque (§4), the host holds an instance as a `struct X *`
   handle, the runtime is the range runtime (`-DNISH_ARENA_RANGE`), and a
   runtime built without it lacks `nish_arena_range_abi`, so a program fails
   to link as soon as a module whose links are offsets allocates: both
   inline bumps name the symbol there, so an 8-aligned compact class does
   too. A module that allocates nothing names nothing. A busy range address
   is the start-up panic every range build has. The automatic rule
   (`src/analysis/compact-rule.ts`, test 1) still leaves a header build alone.
2. **Something links to `R`**: some class, `R` itself included, has a field
   typed exactly `R` or `R | null`.
3. **Narrowing saves memory on every instance**: `R` is at least 24 bytes,
   and `computeLayout` run both ways takes at least a quarter off its own
   size after rounding. A 16-byte cell already packs four to a cache line;
   narrowed to 8 it measured slower in both programs that make one in
   bulk (`bench/awfy` List, `bench/goose/bintrees`, §5.5), so it is left
   alone. A class
   with one link among wide fields that rounding gives back is left alone,
   because it would pay the decode for nothing, and so is a smaller saving:
   it pays the decode on every link read for a few percent of one class.
   Three rules are named in this note. **#1736's rule** (the
   `--explain-layout` report that prepared this stage) passed test 3 on
   any saving after rounding, in `R` or in any class holding a link to it,
   with no floor on `R`'s size. On the corpus it picked seven `std/`
   classes only through a holder (`Deflater`, whose `ZlibCompressor` holder
   goes 8 → 4 bytes; `JsonTokenizer`, `JsonDocument` 248 → 240;
   `HttpServerRequest`, `P256ProjectivePoint`, `QuicKeysSlot`,
   `FetchResponse`, `PgConnection`), 19 of the compiler's 307 classes on
   this branch's merged tree (17 of them holder-only; #1736 counted 18 on
   its own tree, and the 19th, `SourceFile`, joins because `CheckContext`
   has since grown to 448 bytes and narrowing its `SourceFile` link now
   saves 448 → 440 after rounding), and the 16-byte cells of `awfy` List and `bintrees`
   (§5.5). Two drafts of this stage came between it and the final rule:
   a quarter off `R` or off a holder made in a loop, then a quarter off
   `R` alone. Neither was gated on a run of its own; §5.5 times #1736's
   rule and **the final rule**, which is the test as written above. A
   holder-only saving is 4 to 8 bytes in one holder per stream, document or
   request, which measured as noise and cost memory where the narrowed
   class stopped being a stack value (§5.5), so only `R`'s own size counts.
   The refusal still names the holder that would have saved.
4. **`R` is made in a loop or in a recursive function**: some `new R(...)`
   is lexically inside a loop, or inside a function that can reach itself in
   the call graph. A class made once or a few times per run is left alone.
   Layout is fixed when classes are collected, before bodies are checked
   (`src/checker/structs.ts:1070`), so this is a scan of the parsed bodies: a direct
   call by name is an edge, a call through a value is not, and a class whose
   only `new` sits behind one is left alone. A miss costs memory, not
   correctness.
5. **Nothing forbids it**: `R` is not, and is not a field of, a `declare
   class`; `R` does not hold a `Secret`; `R` is not exported in a C or N-API
   surface. This test is the automatic rule's: an `implements Compact` class
   may cross `--emit-header` as an opaque handle (rule 1).

Two controls override the rule, both erased under Node and `tsc`:

```ts
import { Compact, Wide } from "nish:compact"

class TNode implements Compact { /* compact even if the rule says no */ }
class Big implements Wide { /* never compact */ }
```

and `--compact off` turns the whole mechanism off for one build, classes
marked `implements Compact` included, which is what to try first when a
program hits the range's limit (§3.3) or runs slower. `implements Compact` on
a class that rule 1 or 5 refuses is a compile error naming the reason, and a
class may not write both markers (NL2819). `nish --explain-layout` prints one
line per class: `compact` with its size before and after, `off` under
`--compact off`, or the first test that refused it, numbered as above
(`5 forbidden: implements Wide` for the marker), so the decision can be seen
and checked. Stage 3 ships both controls and the flag (§5.5).

Against the measured programs: `tree.ts`'s `TNode` is made in a recursive
build and shrinks from 24 to 12 bytes, and `sibling.ts`'s node is made in the
build loop and shrinks from 32 to 20. The rule picks both with no source
change. `bintrees.ts`'s 16-byte `TNode` would shrink to 8, but test 3 refuses
it for being under 24 bytes (§5.5).

The rule lands after the mechanism (§8): stage 2 builds compact classes with
`implements Compact` as the only way in, and stage 3 turns the rule on, gated
on the corpus showing no program slower beyond its noise band (§5.5).

**Why not every class.** The compiler could narrow every class's links, and
that is the first note's Design A, measured and declined. Three costs stay
with any class narrowed: the decode on every link load (up to a quarter more
time on a pointer-chasing loop in cache, §5.1), the range's 15 GiB cap on
the chunks of 2 MiB or less everything beside the class takes (§3.3), and a fixed address a host
process may already hold. Each rule above drops a class that pays those for
no saving: one with no link, one rounding gives the bytes back, one made a
handful of times, one C or a `Secret` must see whole. What no rule can see is
the instance count, which only a run knows; that is why `Wide` and
`--compact off` exist. `class.ts`'s node also qualifies,
but its `kids: Node[]` is an array, which stage 2 does not narrow (§7).

### 3.2 What the compiler does with it

For a compact class `R`:

- **A field whose declared type is exactly `R` or `R | null`, in any class, is
  an `i32` in memory**: the address of the instance, in 4-byte units, as an
  offset into one reserved range. `null` is 0. That holds for `R`'s own links
  and for another class's field that points at an `R`. Nothing else is
  narrowed. Locals, parameters, returns, array elements (`R[]`), `Map` keys and
  values, union members other than `null`, and a generic's `T` stay full
  pointers.
- **A load decodes and a store encodes**, in `loadField` and `storeField`
  (`src/codegen/classes.ts:82`, `:89`), the two helpers nearly every field access
  already goes through (§6 lists the ones that do not).
- **`R`'s instances are 4-byte aligned**, so a node of an `i32` and two links
  is 12 bytes, not 16. An instance is still allocated in the arena, by the
  same mark and release.
- **A program with no compact class is unchanged**, down to the byte: no IR
  moves, the runtime does not reserve a range, and no golden changes. The
  range and the alignment rule are switched on only by a compact class. A
  program the rule picks a class in does change, so the stage that turns the
  rule on carries `DECLARED` nish-cmp entries and regenerated goldens for
  the programs it moves.

The decode has two shapes, measured in §5:

| shape | decode | encode | range |
| --- | --- | --- | --- |
| zero-based | `inttoptr(zext(o) << 2)` (null maps to null with no test) | `ptrtoint(p) >> 2` | fixed at [1 GiB, 16 GiB), reserved with `MAP_FIXED_NOREPLACE` |
| based | `o == 0 ? null : base + 4 * o`, `base` loaded from `@nish_ref_base` under `!invariant.load` | `p == null ? 0 : (p - base) >> 2` | anywhere the OS puts it |

The zero-based shape is faster (§5) and needs a fixed address. If that address
is taken, the program stops with a diagnostic. The based shape runs anywhere.
§7 takes zero-based where the platform allows it (Linux, Windows), and
based where it does not (macOS, whose `__PAGEZERO` takes the low 4 GiB).

### 3.3 The arena on a reserved range

When a program has a compact class, it reserves the range at startup
(`mmap(PROT_READ|PROT_WRITE, MAP_NORESERVE)`; pages are only committed when
they are touched). Every arena chunk of 2 MiB or less is carved from the range
instead of coming from `malloc`. That means the 64 KB floor chunks, a WP46
region's doubling chunks up to 1 MiB, and a worker's chunks. Carving uses
power-of-two size classes (4 KB to 2 MiB) with a free list per class, so a
released chunk is reused and the range does not creep. An exact chunk larger
than 2 MiB (a big array, a long string) stays on `malloc`. No instance can be
in one, because an exact chunk holds one allocation and nothing is bumped
into it after.

Marks are still addresses, release still walks chunks, and `keep`, regions
and `nish_cross_adopt` link chunks just as they do today. What changes is
where a chunk comes from (`nish_arena_grow`) and where it goes back
(`nish_free_until`, and the drop in runtime-region.c's `nish_region_adopt`);
the as-built list below gives the rest: the reservation, the five realigns,
the RT-58 guard in `nish_array_grow_here` and the `--debug-arena` changes.

An instance must be 4-aligned and is rounded to 4. Every other allocation
must stay 8-aligned. Today every bump assumes `off` is 8-aligned and rounds
to 8, so in a compact program each ordinary bump first aligns `off` up to 8
(one add and one and). The bump sites are the inline `@nish_alloc_struct`
(`src/codegen/runtime.ts:1752`), runtime.c's `nish_alloc_struct`,
runtime-text.c:73's `nish_text_alloc`, runtime.c:610's in-place array
growth, runtime-cross.c:221 and :240, and runtime-wasm.c. A compact instance
gets its own inline bump (`@nish_alloc_ref`) that rounds to 4.

The range is 15 GiB of arena: all threads, all regions, every chunk but one
past 2 MiB, which stays on `malloc`. Running out is a panic that names the limit. The limit is why
the rule asks for a class made over and over and not every class.

**As built in stage 1** (`-DNISH_ARENA_RANGE`, runtime.c's "The compact-class
range"; the record is `docs/security/runtime.md`, "The compact-class range"):

- `scripts/build.sh --arena-range` adds the define. It has no user CLI flag:
  the compiler passes it when `hasCompactClass` (src/compile.ts) is true,
  which no program is until stage 2, and the run cache keys the variant. The
  wasm, wasi and napi profiles refuse it. The runtime defines
  `nish_arena_range_abi`, so IR that needs the range fails to link against a
  runtime without it.
- On Linux the range is `mmap(0x40000000, 15 GiB, MAP_FIXED_NOREPLACE |
  MAP_NORESERVE)`, once, from a constructor. `EEXIST`, or a kernel that
  maps elsewhere because it treats the address as a hint (that mapping is
  unmapped), is the panic "cannot reserve its 15 GiB range at 0x40000000
  (1 GiB to 16 GiB): the address is in use"; any other error (`ENOMEM`: an
  address-space or mapping limit) is the same panic ending "the system
  refused the mapping (an address-space or mapping limit)". Both come before
  `main`. `MAP_FIXED` is
  never used. Elsewhere (macOS) the system places it. `nish_ref_base` holds
  the base wherever the range is reserved; under `NISH_ASAN` nothing is
  reserved and it stays null. The first 64 bytes are never handed out.
- A chunk's class is its `cap` rounded up to a power of two from 4 KiB to
  2 MiB, with the 16-byte header in front of it. A take pops the class's free
  list, or bumps the high-water mark. A drop (`nish_free_until`, and
  runtime-region.c's adopt) pushes a range chunk onto its list and frees any
  other chunk with `free`, told apart by address. One spin lock covers the
  lists and the mark. The panic on exhaustion is "nish: the compact-class
  arena's 15 GiB range is used up".
- The realign is in runtime.c's `nish_alloc_struct` and `nish_arena_keep`,
  runtime-text.c's `nish_text_alloc`, runtime-cross.c's `nish_cross_in` and
  the carve in runtime-region.c's `nish_region_adopt`: these place a new
  block at an offset compiled code may have left 4 past an 8-byte boundary,
  and each rounds it up to 8 first. The other sites that set an offset start
  a chunk (`nish_arena_grow`, `nish_cross_link`), rewind to a chunk's start
  or a mark (`nish_reset_arena`, `nish_arena_release`), or swap a whole
  arena (`nish_region_swap`); a block the runtime places after any of them
  comes from one of the five, which realign.
  `nish_cross_keep` bumps only its own transfer blocks, in 8-byte multiples,
  and needs none. The in-place array growth of PR #1697
  (`nish_array_grow_here`), now on main, hands out no new block: its bump
  lengthens the array that ends at the offset by an 8-byte multiple, and its
  `realloc` never touches a chunk the range owns (RT-58). runtime-wasm.c is unchanged and never gets the
  define. The inline bump in `src/codegen/runtime.ts` is unchanged: stage 2 adds
  `@nish_alloc_ref` and the realign together.
- `--debug-arena` with the range makes the debug reservation the range
  itself (`PROT_NONE`, opened page by page), so its never-reuse rule holds
  and a stale reference still faults. Its exhaustion message names the
  15 GiB limit. `NISH_ASAN` wins over both: it reserves nothing,
  `nish_ref_base` stays null, and the ABI symbol is still defined.
- The 4 KiB class floor costs memory where many regions each hold one small
  first chunk. `region_sessions_soak` (1000 live regions) holds about
  4.6 MB of anonymous memory with the range, against about 762 KB (761,856 bytes) without it,
  and prints the same output. A program with a compact class makes that class
  over and over, so its chunks are not that small. The cost grows with live
  regions, though: each region's first chunk, and each recycled async task's
  (runtime-async.c sets `nish_region_chunk = 8`), takes a whole 4 KiB class
  where it was a `malloc` of about the request, so 100,000 small live
  regions would commit hundreds of MB. Not measured; stage 2, which first
  selects the range, weighs it.

## 4. The invariants, one by one

The first note listed what Design A breaks. This is what the narrower design
does with each.

| invariant | Design A | this design |
| --- | --- | --- |
| **Arena shape** | every chunk from one 32 GiB range, every program | only programs with a compact class; chunks ≤ 2 MiB from a 15 GiB range, exact chunks stay on `malloc`. Prototyped in §5: `ptr-range` (unchanged IR on the range runtime) measures the same as `ptr`, within the band. |
| **Thread sharing** | threads share the range | the same. A worker carves its chunks from the shared range under the size-class lock (a chunk grab, not a bump, so the lock is cold). `nish_cross_adopt` links range chunks unchanged. A compact instance riding in a parallel task payload (`src/features/parallel/emit.ts:421-512`) stays a full pointer, because a payload slot is not a class field. |
| **Escape analysis** | a stack instance has no offset | a compact class is never promoted to the stack. `holdsNoPointerSlot` (`src/analysis/escape.ts:1893`) and the promotion site (`src/codegen/classes.ts:105`) refuse it. That costs the promotion for that one class, which for a linked node rarely applied anyway (a node is stored, so it escapes). A test pins it. |
| **Alignment and attributes** | — | a compact instance is `align 4 dereferenceable(size)`, not `align 8`. `src/analysis/attributes.ts:1951` and `:7053-7073` read the class's alignment instead of assuming 8, and `src/analysis/attributes.ts:2465` and `src/codegen/emit.ts:~2334` stop assuming 8-byte rounding. A decoded link is `nonnull` only once it is tested. With the zero-based decode, `o != 0` and `p != null` are the same test, and LLVM folds it (§5's assembly). `nocapture` counts an encoding store as a capture, as it counts a pointer store today. |
| **TBAA** | a compressed field may-aliases every `i32` | a compressed field gets a scalar node of its own, `ref32`, under the root, beside `i32`. A store of a link then does not alias a store of an `i32` field. The struct-path nodes carry the new offsets. Landed in stage 2b (`ref32Node` and `fieldScalar` in `src/codegen/tbaa.ts`); two tags that both name a class are told apart by the class path whatever their scalars, so the node decides only once LLVM merges link stores through two classes into one store tagged with the bare scalar. `tests/cases/compact_tbaa.ts` pins that case: after `simplifycfg` sinks the two stores, `gvn` forwards an `i32` field and a pointer field across the merged store, and renaming the node to `i32` or `ptr` keeps the matching reload (`tests/run.js`, "compact tbaa"). `--plain` reloads both. |
| **C ABI and headers** | every struct holding a reference changes for C | a class holding a compressed field is **opaque** in `--emit-header` output, the same way a `Map` or a `Secret` already is (`holdsLink` in `src/interop/header.ts`): the compact class itself, any class with a field narrowed to `i32`, and an instantiation such as `Box<Cell>`. C holds it as a handle. A compact instance passed to or returned from C is a full `struct X *`, so FFI signatures do not change. Done in stage 2c, with a C host round trip in `tests/run.js` ("compact header"). N-API stays refused (NL4020, NL4021), also beside `--emit-header`: an addon runs in Node's process. Out of scope: a header build linked into a shared library another process loads. A `declare class` (a C layout) may not hold a compact field: that is a checker refusal. |
| **wasm32** | no-op | no-op. A wasm32 pointer is already 4 bytes, so a compact class compiles to exactly today's IR there: no range, no decode. Found on the way: `computeLayout` gave a class's pointer field 8 bytes on wasm32 where LLVM's `p:32:32` lays out 4 (only a `declare class` was special-cased), so `info.size` over-allocated on wasm32. Stage 6 fixed that separately: `computeLayout` now takes a pointer field's width from `pointerBytes` in `src/checker/structs.ts`, 4 bytes on wasm32, so a class's size, alignment and field offsets there are LLVM's own. `resultLayout` (`src/checker/result.ts`) took the same width later (#1749), so a `Result`'s pointer payload sits at LLVM's offset on wasm32 too. |
| **Debug info** | a member gdb cannot follow | the same, but only for compact classes: the member is a `DW_TAG_typedef` named for what it is (`ref32 TNode`) over `unsigned int` (a typedef, not a renamed base type, because lldb shows a base type by its encoding and drops the name), and a debugger pretty-printer in `tools/` decodes it: `tools/gdb/ref32.py` (a printer and `$ref32(link)`) and `tools/lldb/ref32.py` (a summary and a synthetic child provider). Each picks the zero-based or based decode from the inferior's OS ABI or triple, as `zeroBasedLinks` does, with an override. Decoded locals are ordinary pointers, so stepping through code that holds them shows them as today. Landed in stage 2b (`linkType` in `src/codegen/debug.ts`); `tests/run.js` walks a list to `null` in both debuggers on Linux (the zero-based decode), and CI's `ref32-macos` job walks it in lldb on macOS (the based decode, #3343). |
| **Pointer hashing** | must hash the decoded pointer | a `Map` key or a `Set` element is never a compressed field (§3.2), so every `ptrtoint` in `src/features/collections/emit.ts` and `src/features/parallel/emit.ts` already sees a full pointer. Nothing to change. A test pins a compact class as a `Map` key. |
| **Size limit** | 32 GiB, whole program | 15 GiB of arena for chunks of 2 MiB or less, only in programs the compiler gives a compact class (§7, decision 2). |
| **AddressSanitizer** | — | the ASAN runtime (`-DNISH_ASAN`) mallocs every block, which a range cannot hold. Compression is a layout change with the same behaviour, so the ASAN build compiles compact classes uncompressed. The differential ASAN run tests the program's behaviour, not its layout. |
| **Persistent roots (WP55)** | — | WP55's root slots exist on wasm32 only, where nothing is compressed. On a native target a root slot is a full pointer, not a class field. |
| **JSON, `structuredClone`, copies** | — | the JSON encoders and decoders go through `loadField`/`storeField`. A whole-struct copy (`emitStructCopy`, `src/codegen/arrays.ts:1050`'s record memcpy) copies the encoded bytes, which stay valid because the offset is absolute within the range, not relative to the object. |

`null` is all-zero bits in both shapes, so zero-filled fields stay valid. The
range's first 64 bytes are never handed out, which keeps offset 0 free for
`null`.

## 5. Measurements

A prototype on the generated IR, not in the compiler: a throwaway script (not committed) takes the
`.ll` that `build/nish` emits for a program and rewrites one class's link
fields to `i32` with the decode and encode at each load and store. It also
sets `align 4` and the new `dereferenceable`, adds the `ref32` TBAA node, and
replaces the class's allocation with a 4-rounding inline bump. The runtime is
patched with the range allocator of §3.3. Each binary links with
`scripts/build.sh … --profile speed`, which for the unmodified IR is
byte-identical to `build/nish --link`. Every variant prints the same output as
the stock binary. Two layouts per decode shape separate the decode's cost
from the memory it saves:

- **compact**: the class is all `i32`, so `tree.ts`'s node is 12 bytes.
- **padded**: the links are `i32`, but the node keeps its old size and
  offsets. Only the decode differs from `ptr`, not the bytes.

`ptr` is the stock binary, `ptr-copy` a copy of it (the noise band), and
`ptr-range` the stock IR on the range runtime (the cost of §3.3 alone).
9 rounds per size, the variants shuffled in every round, each run in a fresh
process under `bench/rss.c`. One virtual 4-core machine.

### 5.1 `bench/wp48-refs/sibling.ts`

At 4,000,000 nodes, 4 walks of each kind:

| variant | peak RSS | build ms | visit ms | climb ms | wall vs ptr |
| --- | ---: | ---: | ---: | ---: | ---: |
| ptr | 123.5 MB | 81.0 | 133.4 | 208.3 | 1.00x |
| ptr-copy | 123.5 MB | 75.6 | 129.0 | 202.9 | 0.97x |
| ptr-range | 123.7 MB | 79.4 | 132.0 | 199.0 | 0.96x |
| zero-padded | 123.7 MB | 78.0 | 133.0 | 255.2 | 1.10x |
| based-padded | 123.7 MB | 84.3 | 131.6 | 257.9 | 1.13x |
| **zero-compact** | **77.9 MB** | 58.8 | 103.9 | 227.1 | **0.91x** |
| based-compact | 77.9 MB | 60.0 | 106.3 | 218.0 | 0.88x |

Noise band: wall 3.5%, build 6.6%, visit 3.3%, climb 2.6%.

At 400,000 nodes, 25 walks:

| variant | peak RSS | build ms | visit ms | climb ms | wall vs ptr |
| --- | ---: | ---: | ---: | ---: | ---: |
| ptr | 13.7 MB | 8.1 | 61.8 | 109.2 | 1.00x |
| ptr-copy | 13.7 MB | 8.4 | 55.7 | 98.0 | 0.90x |
| ptr-range | 13.8 MB | 7.6 | 57.3 | 98.3 | 0.89x |
| zero-padded | 13.8 MB | 7.4 | 62.0 | 130.4 | 1.11x |
| based-padded | 13.8 MB | 7.9 | 63.7 | 135.6 | 1.15x |
| **zero-compact** | **9.2 MB** | 5.6 | 54.7 | 125.4 | **1.02x** |
| based-compact | 9.2 MB | 7.3 | 57.3 | 135.9 | 1.11x |

Noise band: wall 10.2%, visit 10.0%, climb 10.3%. This machine's band is
wide at this size. An earlier run of the same binaries, contaminated by a
second run on another core and so not tabled, gave the same order: zero-padded
climb +27%, zero-compact wall 1.10x.

### 5.2 `bench/goose/tree.ts` and `bintrees.ts`

`tree.ts` at n = 24 (33.5M nodes, the README's size), 9 rounds, one run per
variant per round:

| variant | peak RSS | wall ms | wall vs ptr |
| --- | ---: | ---: | ---: |
| ptr | 769.8 MB | 2147.5 | 1.00x |
| ptr-copy | 769.8 MB | 2140.7 | 1.00x |
| ptr-range | 769.6 MB | 2137.3 | 1.00x |
| zero-padded | 769.6 MB | 2180.6 | 1.02x |
| based-padded | 769.6 MB | 2175.4 | 1.01x |
| **zero-compact** | **385.5 MB** | **1304.0** | **0.61x** |
| based-compact | 385.5 MB | 1532.9 | 0.71x |

Noise band: wall 0.3%. (`bench/rss.c` reads 769.8 MB where the Goose README's
`/usr/bin/time` reads 788 MB. The README's Goose figures are 395 MB and
1437 ms. Goose was not rebuilt for this note, so those two figures are not
from the same rounds.)

`bintrees.ts` at n = 19, 9 rounds:

| variant | peak RSS | wall ms | wall vs ptr |
| --- | ---: | ---: | ---: |
| ptr | 33.2 MB | 556.8 | 1.00x |
| ptr-copy | 33.2 MB | 586.0 | 1.05x |
| ptr-range | 33.5 MB | 565.1 | 1.02x |
| zero-padded | 33.5 MB | 573.4 | 1.03x |
| based-padded | 33.5 MB | 562.0 | 1.01x |
| **zero-compact** | **17.5 MB** | 523.1 | 0.94x |
| based-compact | 17.5 MB | 548.3 | 0.98x |

Noise band: wall 5.3%. Its trees are small and short-lived, so the time is
allocation and release, and the decode is lost in the band.

Stage 2b's `ref32` TBAA node, measured on `tree.ts` (compact) at n = 24:
the IR linked with the node and with it renamed to `i32` (so a link
may-aliases an `i32` again) builds byte-identical binaries, peak RSS
394652 KB each: the node changes nothing LLVM does to `tree.ts`, so its time
and memory cannot move. `tests/cases/compact_tbaa.ts` is a case the node does
fold.

### 5.3 What the numbers say

- **The range's cost is inside the band.** `ptr-range` is within the band of
  `ptr` at every size, which bounds its cost at the band, not at zero; §5.4's
  `sibling.ts` runs on main as merged (ee070151) put it at +0.4% and −0.1%,
  inside both the widest and the median band, and the `tree.ts` run at stage
  1's head at +2.5%. Step one of §4.4 costs nothing this run can tell apart
  from noise.
- **Memory is the win, and it is the whole of the arithmetic.** Sibling's node
  drops from 32 to 20 bytes: 0.63x RSS. `tree.ts`'s node drops from 24 to
  12 bytes: 0.50x RSS, 385.5 MB, which is under Goose's 395 MB in the README.
  `bintrees.ts` drops from 16 to 8 bytes: 0.53x RSS.
- **The decode has a cost, and it is on dependent loads.** On `sibling.ts`
  the padded variants move no bytes and are 10 to 15% slower overall. Almost all of that
  is `climb`, a parent-chasing loop where each load's address is the last
  load's result. In the zero-based shape the hop is `movl 8(%rdi), %eax;
  leaq (,%rax,4), %rdi` where `ptr` has `movq 8(%rdi), %rdi`: one extra
  address-generation step on every link of the chain, about +25% on that loop.
  `visit` reads a link and then a few fields through it, and its decode cost
  is in the band. The based shape adds a test and an add, and is slower than
  zero-based wherever the two differ by more than the band.
- **Out of cache the memory wins, in cache the decode wins.** At 4M nodes the
  compact layout's smaller working set outweighs the decode: 0.88x to 0.91x
  wall. `tree.ts` is the far end of that: 33.5M nodes touched once each, and
  the padded variants are level with `ptr`, so zero-compact's 0.61x is all
  bytes not moved: 1304 ms from 2147 ms, against the README's 1437 ms for
  Goose (not run in these rounds). At 400k the tree fits in the last-level cache, and zero-compact is
  level with `ptr` (1.02x, band 10%) while based-compact is slower. The win
  this design buys is memory, plus time on graphs larger than cache. It does
  not make a small graph faster, which is why the rule asks for repeated
allocation and `Wide` can refuse it.

### 5.4 Stage 1's runtime, measured

The runtime of §3.3 as built, not the prototype's patch:
[`bench/wp48-refs/range.mjs`](../bench/wp48-refs/range.mjs) compiles
`sibling.ts` once with the seed in `build/seed` and links that one module
three ways at `--profile speed`: `ptr` on the default runtime, `ptr-copy` a
copy of it, and `ptr-range` with `scripts/build.sh --arena-range`. All three
print the same checksum. The variants run shuffled in every round, each in a
fresh process under `bench/rss.c`, on one virtual 4-core machine.

The protocol was fixed before the run: 21 rounds at both sizes; "wall" is
build + visit + climb, the program's own timers, not the process's lifetime;
a figure is the median over the rounds. Two bands come from the same runs:
the widest per-round wall gap between `ptr` and `ptr-copy`, the same binary,
over all 21 rounds, and the median of those per-round gaps. Each verdict is
whether `ptr-range`'s median wall lies within that band of `ptr`'s. In the
tables, "wall vs ptr" is the median of a variant's per-round totals over
`ptr`'s; each component column is a median of its own, so the components need
not sum to it.

`sibling.ts` was run on main at ee070151, after the stage's merge (abbdca8f),
#1697's in-place array growth and RT-58's realloc guard, with the seed at
nish 0.70.0, on a virtual 4-core Intel Xeon, 2026-12-17. The command, from the repository root:

```sh
NISH=build/seed/bin/nish node bench/wp48-refs/range.mjs --rounds 21 --sizes 400000,4000000
```

At 400,000 nodes, 25 walks of each kind (checksum −1953826931):

| variant | peak RSS | build ms | visit ms | climb ms | wall vs ptr |
| --- | ---: | ---: | ---: | ---: | ---: |
| ptr | 13.7 MB | 5.8 | 48.9 | 87.0 | 1.00x |
| ptr-copy | 13.7 MB | 5.6 | 49.5 | 87.4 | 1.00x |
| ptr-range | 13.7 MB | 6.0 | 49.3 | 86.9 | 1.00x |

Widest band: build 26.6%, visit 15.0%, climb 6.9%, wall 7.6%; median
per-round wall gap 2.1%. Verdict: `ptr-range` wall +0.4% against `ptr`,
within the widest band (7.6%) and within the median band (2.1%).

At 4,000,000 nodes, 4 walks of each kind (checksum −1199647466):

| variant | peak RSS | build ms | visit ms | climb ms | wall vs ptr |
| --- | ---: | ---: | ---: | ---: | ---: |
| ptr | 123.6 MB | 56.6 | 92.8 | 163.6 | 1.00x |
| ptr-copy | 123.6 MB | 56.4 | 95.9 | 162.2 | 1.01x |
| ptr-range | 123.6 MB | 58.5 | 93.8 | 158.1 | 1.00x |

Widest band: build 11.3%, visit 14.2%, climb 19.4%, wall 13.2%; median
per-round wall gap 6.0%. Verdict: `ptr-range` wall −0.1% against `ptr`,
within the widest band (13.2%) and within the median band (6.0%).

The gate passes at both sizes under both bands: the range's cost is not told
apart from the noise of running one binary twice, and peak RSS is the same
to the printed 0.1 MB. The widest band (one virtual machine, a round's worst
gap) bounds the cost only at 7.6% and 13.2%; the median band bounds it at
2.1% and 6.0%. These runs replace the pre-merge ones this section recorded
before (39064a03, nish 0.41.0: −2.8% against a 24.8% widest band at 400k,
+1.0% against 15.1% at 4M, with no median band), which predated #1697 and
RT-58's guard.

`bench/goose/tree.ts`, after #1697 merged and with RT-58's guard, at stage
1's head with the seed at nish 0.41.0, under the same protocol: 21 rounds at depth 24 (33,554,431
nodes), the program built at that depth from its `bench:n` line. It has no
timers, so "wall" is the process's lifetime under `bench/rss.c`. The same run
gives the median of the per-round gaps beside their widest:

```sh
NISH=build/seed/bin/nish node bench/wp48-refs/range.mjs --program tree --rounds 21 --sizes 24
```

| variant | peak RSS | wall ms | wall vs ptr |
| --- | ---: | ---: | ---: |
| ptr | 769.8 MB | 2123.6 | 1.00x |
| ptr-copy | 769.8 MB | 2131.8 | 1.00x |
| ptr-range | 769.7 MB | 2175.7 | 1.02x |

All three print 33554431 and 134079322148. Band: widest per-round gap 16.8%,
median per-round gap 3.5%. Verdict: `ptr-range` wall +2.5% against `ptr`,
within the widest band and within the median band. Peak RSS moves by 0.1 MB.

### 5.5 Stage 3: the rule's picks and its gate

The rule (§3.1) run with `--explain-layout` over the nish-cmp corpus, every
`tests/link` program, `bench/goose` and `bench/wp48-refs`, as `--link`
builds. Before stage 3 no class was compact without `implements Compact`.

| program | class | #1736's rule (any saving, `R` or a holder) | final rule |
| --- | --- | --- | --- |
| `bench/goose/tree.ts` | `TNode` | 24 → 12 | 24 → 12 |
| `bench/treesum.ts` | `TreeNode` | 24 → 12 | 24 → 12 |
| `bench/wp48-refs/sibling.ts` | `Node` | 32 → 20 | 32 → 20 |
| `bench/goose/bintrees.ts` | `TNode` | 16 → 8 | refused, under 24 bytes |
| `bench/awfy` `list.ts` | `Element` | 16 → 8 | refused, under 24 bytes |
| `bench/awfy` `towers.ts` | `TowersDisk` | 16 → 8 | refused, under 24 bytes |
| `tests/link/alias_export_nullable` | `Node` | 16 → 8 | refused, under 24 bytes |
| `tests/link/std_json_typed` `keys.ts` | `Link` | 8 → 4 | refused, under 24 bytes |
| `tests/link/std_compress*` | `Deflater` (held by `ZlibCompressor`) | holder 8 → 4 | refused, not `R` itself |
| `tests/link/std_json_value` | `JsonTokenizer` (held by `JsonDocument`) | holder 248 → 240 | refused, not `R` itself |
| `tests/link/net_http_server*` | `HttpServerRequest` (held by `Taken`) | holder 24 → 16 | refused, not `R` itself |
| `tests/link/net_http_server*` | `P256ProjectivePoint`, `QuicKeysSlot` (held by `P256PointScratch`, `QuicListener`) | holders only | refused, not `R` itself |
| `tests/link/net_fetch_async_https` | `FetchResponse` (held by the test's `Outcome`) | holder 24 → 16 | refused, not `R` itself |
| `tests/link/net_serve_pg` | `PgConnection` (held by `PgPoolSlot`) | holder 64 → 56 | refused, not `R` itself |
| the compiler (`src/compile.ts`) | the 19 below | 19 of 307 (#1736 counted 18; `SourceFile`, via `CheckContext` 448 → 440, is the 19th), all holder-only but `FunctionSig` 224 → 216 and `PanicSite` 56 → 48 | 0 of 307 |

The compiler's 19 under #1736's rule, from `--explain-layout` on
`src/compile.ts` at 568e1ef5 with test 3 set back to #1736's (a scratch
build, not committed). Each line sizes its holders as if that class alone
were compact, so a holder's figure differs between lines (`CheckContext` 448 →
432 for `Node`'s two links, 448 → 440 for one). The final rule refuses all 19
at test 3: only `FunctionSig` and `PanicSite` save anything of their own, and
neither saves a quarter.

| class | own size | holders that shrink, before → after |
| --- | --- | --- |
| `Node` (`nodes.ts`) | 40 → 40 | `LoopScope` 40 → 32, `PrivateArray` 24 → 16, `FunctionFacts` 440 → 432, `FunctionSig` 224 → 216, `FieldInfo` 104 → 96, `StructInfo` 184 → 176, `ConstInfo` 112 → 104, `ImportBinding` 88 → 80, `CheckedProgram` 928 → 920, `CheckContext` 448 → 432, `MinusLiteral` 16 → 8, `ElementRef` 56 → 48, `CollectionNames` 16 → 8, `Site` 24 → 16, `FlowTarget` 24 → 16, `AppendRange` 56 → 40, `GuardedAdd` 16 → 8, `ScopeSite` 32 → 24, `StatementSite` 16 → 8, `LateUse` 16 → 8, `Trail` 80 → 72, `Around` 40 → 32 |
| `StringBuilder` (`strings.ts`) | 8 → 8 | `Lexer` 72 → 64 |
| `AnalysisUnit` (`attributes.ts`) | 16 → 16 | `DropOrigin` 48 → 40 |
| `FunctionSig` (`program.ts`) | **224 → 216** | `ParamUse` 24 → 12, `RangeSite` 32 → 24, `CaptureSlot` 16 → 8, `CaptureTarget` 16 → 8, `HandleClose` 24 → 16, `StoreScan` 88 → 80 |
| `FunctionBindings` (`program.ts`) | 16 → 16 | `Instantiation` 192 → 184 |
| `StructInstantiation` (`program.ts`) | 40 → 40 | `CheckContext` 448 → 440, `StructExpansion` 16 → 8 |
| `Instantiation` (`program.ts`) | 192 → 192 | `FunctionSig` 224 → 216, `Expansion` 16 → 8 |
| `FieldInfo` (`program.ts`) | 104 → 104 | `ArrayBase` 48 → 40 |
| `StructInfo` (`program.ts`) | 184 → 184 | `FunctionSig` 224 → 216, `FieldInfo` 104 → 96, `JsonField` 64 → 56, `JsonPart` 56 → 48 |
| `SourceFile` (`diagnostics.ts`) | 48 → 48 | `CheckContext` 448 → 440 |
| `StringMap` (`map.ts`) | 48 → 48 | `StructInfo` 184 → 176, `StructRegistry` 24 → 16, `CheckedProgram` 928 → 920, `CheckContext` 448 → 440, `DiagnosticSink` 48 → 40, `StringSet` 8 → 4, `TypeTable` 168 → 160, `IRFunction` 184 → 176, `Demoter` 136 → 120, `Compilation` 232 → 224, `CallNode` 64 → 56, `InlineWalk` 80 → 72, `CalleeDrops` 80 → 72, `Importer` 248 → 232 |
| `StringSet` (`map.ts`) | 8 → 8 | `FunctionFacts` 440 → 424, `Emitter` 424 → 416, `CheckedProgram` 928 → 912, `CheckContext` 448 → 440, `Assigned` 16 → 8, `ExternalFunction` 32 → 24, `Walk` 264 → 248, `Importer` 248 → 240 |
| `Local` (`symbols.ts`) | 64 → 64 | `CheckContext` 448 → 440, `Fact` 32 → 16, `Offset` 16 → 8, `FlowTarget` 24 → 16, `SiblingSpawn` 32 → 24, `Declared` 24 → 16 |
| `PanicSite` (`panics.ts`) | **56 → 48** | none |
| `EntryFacts` (`bounds.ts`) | 56 → 56 | `RangeSite` 32 → 24, `RangeBody` 120 → 112 |
| `IRBlock` (`ir.ts`) | 16 → 16 | `LoopTarget` 48 → 40, `IRFunction` 184 → 176 |
| `RefModule` (`fnref-places.ts`) | 40 → 40 | `Builder` 8 → 4 |
| `DropOrigin` (`arena-report.ts`) | 48 → 48 | `ArenaSite` 64 → 56 |
| `ManifestList` (`manifest.ts`) | 24 → 24 | `ManifestCompat` 16 → 8, `LinkRequest` 16 → 8, `CapabilityManifest` 72 → 64 |

No `std/` class is picked, `std/crypto` included (ECC-9 in
`docs/security/crypto-ecc.md`), so the compiler and every program that picks
nothing build the same IR with `--compact on` and `--compact off`;
`explain_layout` pins that byte for byte. Each program in the table prints
the same stdout both ways.

**The gate.** Each picked program built both ways by the same compiler,
`--compact on` against `--compact off`, run interleaved off then on in each
round, timed as process wall under one 4-core cloud container. "Gap" is the
per-round on/off ratio; its median and range are the noise band.

| program (args) | rounds | off s | on s | median gap | gap range | peak RSS off → on |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `goose/tree` (depth 20) | 11 | 0.1838 | 0.1017 | −43.2% | −56.2 .. −25.6% | 50.5 → 25.9 MB |
| `treesum` | 11 | 0.5181 | 0.3974 | −23.8% | −31.4 .. −6.7% | 25.8 → 13.6 MB |
| `wp48-refs/sibling` (1M, 4) | 11 | 0.0934 | 0.1003 | +5.6% | −18.0 .. +31.2% | 32.7 → 20.9 MB |
| `wp48-refs/sibling` (4M, 4) | 9 | 0.4132 | 0.4132 | +0.4% | −10.4 .. +9.4% | 126.6 → 79.7 MB |
| `awfy` List (20 × 1500), #1736's rule | 11 + 9 | 0.4447 | 0.5507 | +26.9% | +5.5 .. +48.8% | 1.5 → 1.5 MB |
| `goose/bintrees` (depth 17), #1736's rule | 11 | 0.1175 | 0.1396 | +18.3% | −14.5 .. +64.1% | 9.4 → 5.4 MB |
| `goose/bintrees` (depth 19), #1736's rule | 9 | 0.5727 | 0.6446 | +18.8% | +1.8 .. +25.5% | 34.0 → 17.7 MB |
| `awfy` Towers (20 × 600), #1736's rule | 11 | 0.2912 | 0.2958 | +1.5% | −14.3 .. +56.5% | 1.6 → 1.5 MB |
| self-build (`src/compile.ts -o dir/`), #1736's rule | 9 | 2.660 | 2.574 | −2.7% | −10.3 .. +4.5% | 2026.9 → 2025.5 MB |
| `compact-bench/json-doc` (700000), #1736's rule | 9 | 0.977 | 0.987 | +0.4% | −8.2 .. +3.9% | 86.7 → 172.4 MB |
| `compact-bench/zlib-each` (2500), #1736's rule | 9 | 0.571 | 0.576 | +1.0% | −13.8 .. +8.2% | 865.2 → 856.6 MB |
| `compact-bench/request-slot` (80000000), #1736's rule | 9 | 0.938 | 0.950 | +1.3% | −7.8 .. +26.2% | 1222.6 → 1222.4 MB |

#1736's rule failed the gate: the `awfy` List cells ran slower in every
round, and `bintrees` at depth 19 in every round. Both are 16-byte cells,
four to a cache line already: List's lists are short enough to stay in L1,
so the widening on each hop is all cost, and `bintrees` frees each tree
before the next, so halving its nodes saves little traffic. Every 24- and
32-byte node held within its noise band or gained. Test 3 therefore asks that `R` be at least
24 bytes; the programs it refuses now build the same IR as `--compact off`,
and of the three it keeps, `sibling`'s 1M run sits inside its band (which
crosses zero) and its 4M run is even, while `treesum` gains 24% and `tree`
43%, and both halve their peak RSS. A holder-only saving is not counted
(§3.1), and the self-build and `compact-bench` rows are why.
They time #1736's rule (any saving, `R`'s own or a holder's) against
`--compact off`, in nine rounds that alternate which side runs first, on the
head compiler with test 3 set back to #1736's. No `bench/` program makes one of
the seven `std/` classes that rule picks only through a holder, so the three
`tests/layout/compact-bench/` programs are minimal benches written for this
measurement, for three of the seven: `json-doc` makes a `JsonTokenizer` each round and parses into one
reused `JsonDocument`, `zlib-each` makes a `Deflater` each round beside one
reused `ZlibCompressor`, and `request-slot` keeps a ring of 64 slots of its own
(`Taken`'s shape) over `HttpServerRequest`s. Each prints the same checksum both
ways, and the self-build writes the same 141 modules byte for byte. The other
four (`FetchResponse`, `PgConnection`, `P256ProjectivePoint`, `QuicKeysSlot`)
were not benched here; the final rule refuses them at test 3 with the rest,
and stage 5 measures `std/`'s own classes. Every gap's
range crosses zero: the self-build's −2.7% (19 classes picked, two of them
shrinking themselves by 4% and 14%) and the three benches' +0.4% to +1.3% are
noise. The memory goes the wrong way: `JsonTokenizer` in the build under #1736's rule is
heap-allocated (`nish_alloc_struct(i64 128)` in `json-doc`'s loop), where with
`--compact off` the same `new` is an `alloca`, so `json-doc` keeps 128 more
bytes a round and its peak RSS doubles. `ZlibCompressor`'s 4 bytes and
`JsonDocument`'s 8 are one object each; the compiler's peak RSS moves by
1.4 MB of 2 GB. The figures support the tightened test 3 (`R`'s own saving,
at least 24 bytes, at least a quarter) as it stands.

### 5.6 Stage 4: `tree.ts` at the README's size

§5.5's gate ran `tree.ts` at its own depth, 20. Stage 4 restates the Goose
README's loss at the README's size, depth 24 (33,554,431 nodes): `build/nish`
at 568e1ef5, the program built at depth 24 from its `bench:n` line with
`--link --profile speed`, once with `--compact on` (the default) and once with
`--compact off`. 11 rounds, alternating which ran first, each run a fresh
process under `bench/rss.c`, process wall, one 4-core cloud container. Both
print 33554431 and 134079322148.

| build | median wall ms | peak RSS | binary bytes |
| --- | ---: | ---: | ---: |
| `--compact off` | 2805.6 | 788,320 KB | 7,832 |
| `--compact on` | 1888.2 | 394,720 KB | 9,360 |

Median per-round gap −33.5%, range −37.6% to −30.0%: every round gained.
The binary grows by the range allocator (1,528 bytes). §5.2's prototype gave
0.61x at this size; this is 0.67x, in another session whose `--compact off`
runs were 31% slower than §5.2's `ptr`, so the two ratios are not one
measurement. Goose was not rebuilt; its README figure, 395,320 KB, is now
level with Nish's peak RSS, and its time is from another session, so no
time ratio against Goose is claimed.

### 5.7 Stage 5: inside Nish

Stage 5 asks which of the compiler's and `std/`'s own classes the rule
picks, and whether a measurement disagrees with it. Everything here is
`build/nish` at ccc55687, on one 4-core cloud container (`Intel(R) Xeon(R)
Processor`, as `/proc/cpuinfo` names it), with the two scripts
[`bench/wp48-refs/README.md`](../bench/wp48-refs/README.md#the-classes-inside-nish-surveymjs-and-selfmjs)
describes.

**The compiler.** `node bench/wp48-refs/survey.mjs` builds `src/compile.ts`
with `--link --profile speed --allow-panics --explain-layout` and prints
`explain-layout: 0 of 336 classes compact`. The 336 include the `std/`
classes the compiler imports.

| verdict | classes |
| --- | ---: |
| 2 no link | 218 |
| 3 no saving | 79 |
| 3 no saving that pays | 39 |

Of the 39 that fail test 3's floor, the survey prints that 37 save only a
holder's bytes and 2 some of their own under the floor. In the 37 only a
holder's links would shrink (`Local` compact makes `Fact` 40 → 20 bytes,
`EntryFacts` makes `ExitFacts` 24 → 12). The other two save under a
quarter of their own size: `FunctionSig` 336 → 320 and `PanicSite`
56 → 48. Under this rule the compiler picks nothing, and its `--compact off`
build is byte-identical to the default one: `self.mjs` throws if it is not.

**The misses, forced.** `node bench/wp48-refs/self.mjs --rounds 9` builds a
`forced` compiler with `implements Compact` on the seven classes whose
compact form saves the most: `StringSet` (24 bytes off a `FunctionFacts`),
`Local`, `FunctionSig`, `PanicSite`, `ParamStance`, `EntryFacts` and
`ScalarReader`. Its explain line reads `7 of 336 classes compact`. All
three variants write the same IR for `src/compile.ts`. Each round then runs
each variant once compiling `src/compile.ts` to IR, in a seeded shuffled
order, each a fresh process under `bench/rss.c`, process wall, every
child bounded by a timeout.

| variant | median wall ms | spread ms | vs `rule` | median peak RSS MB | spread MB |
| --- | ---: | ---: | ---: | ---: | ---: |
| `rule` | 3769 | 1066 | 0.0% | 2822.7 | 0.5 |
| `rule-copy` | 3645 | 655 | −3.3% | 2822.8 | 0.2 |
| `forced` | 3648 | 1069 | −3.2% | 2820.4 | 0.3 |

The A-vs-A band, the widest per-round gap between `rule` and its
byte-identical copy, is 12.6%. `forced`'s per-round gaps from `rule` run
from −13.1% to +4.0%, median −3.1%, and cross zero: its time is noise, and
the script prints `forced vs rule: within the band`. Its median peak RSS is
2.3 MB lower out of 2,823 MB, 0.08%. The script prints each of these figures:
the explain lines (`rule` and `--compact off` read `0 of 336`), the table,
the band and the per-round range and median.

**`std/` in user programs.** `survey.mjs` built 2,561 of the corpus's
3,089 programs with `--link`. 513 are modules with no
`main` to link, and 15 did not build in this container
(three need the gfx headers, five stop at `ld.lld` on an undefined symbol, two need a cross target's sysroot or macOS, three are parser cases the checker refuses, `bench/temporal.ts` is refused on a string `Constant` table, and `dump_ast.ts` exits 2). The programs that built reach 357 distinct
`std/` classes by file and name, 957 verdict lines in all (a generic class gets a
line per instantiation, and a class can get different verdicts in
different programs). `survey.mjs` prints the class count, the line
tally below, the count of lines picked, refused by test 5 and past test 3,
and test 3's lines split by whose bytes they save. These tallies are
`survey.mjs --from` over the `--json` file of the run above, at the same
commit.

| verdict | `std/` class lines |
| --- | ---: |
| 1 native (a wasm32 build) | 235 |
| 2 no link | 365 |
| 3 no saving | 197 |
| 3 no saving that pays | 160 |

No program picks a `std/` class, and no `std/` line gets past test 3, so
test 5 never runs on one. Of the 357 test-3 lines (197 + 160; that this
equals the class count is a coincidence), the survey prints that 197 save
no bytes, 160 save only a holder's and 0 save some of their own under the
floor: no `std/` class that reaches test 3 saves any of its own bytes. A
class's own saving is not printed for the "2 no link" and "1 native"
lines, so this says nothing of those. The "1 native" lines are wasm32 builds, where
the rule does not run. With nothing picked, the `std/` benches run the same
code with and without the rule, so stage 5 has nothing of its own to time
there; §5.5 already timed the `std/` candidates #1736's rule picked
(`JsonTokenizer`, `Deflater` and `ZlibCompressor`, `HttpServerRequest`)
forced compact, and found noise in time and a loss in memory.

**Decision.** No measurement disagrees with the rule, so stage 5 adds no
`implements Compact` and no `implements Wide`. The compiler's seven largest
misses forced compact move its time by less than its noise band and its
memory by 0.08%, and `std/` has no class whose own saving reaches the floor.

## 6. Where the emitter changes

From a survey of `src/` at `8036aff1`.

**Covered by the shared helpers**, once `loadField`, `storeField` and
`fieldLLVMType` (`src/codegen/classes.ts:82`, `:89`, `:614`) learn the encoding:
`src/codegen/classes.ts` 187, 250, 270, 374, 478 and 482; the JSON emitters in
`src/features/json/emit.ts`; `src/features/parallel/emit.ts` 724, 762 and 886.

**Spell field access themselves**, so each needs a look:

- `src/codegen/classes.ts:487-507`, compound `op=` (numeric fields only, so a
  link cannot reach it; this needs a test, not code)
- `src/features/parallel/emit.ts:1038`, `senderStateIn`, which loads a `Channel` class
  pointer (not compact, so a test)
- `src/features/secret/emit.ts:91-95`, the wipe's payload load (a `Secret` is never
  compact, so a refusal and a test)
- `src/codegen/arrays.ts:1050`, the record memcpy; `arenaObject`,
  `emitStructCopy`, `emitNew` (they read `info.size` and `info.align`, which
  `computeLayout` sets)
- `src/features/module-storage/root.ts:203-217`, `writeTrace` (wasm32 only, nothing compressed)
- `src/codegen/tbaa.ts` and `src/codegen/debug.ts` (done in stage 2b: `fieldScalar` and `linkType`)
- `src/analysis/attributes.ts:1951`, `:2465`, `:7053-7073`, and `src/codegen/emit.ts:~2334`
- `src/interop/header.ts:200-216`, `src/interop/abi.ts:627` at `8036aff1`;
  since stage 2c the header's handling is `holdsLink` and the opaque branch
  of `structDefinitions` (`src/interop/header.ts:199-245`), and the refusals
  are `refuseCompactSidecars` (`src/interop/abi.ts:1340`)

**Layout is computed in one place**: `computeLayout` (`src/checker/structs.ts`),
called from `src/checker/structs.ts:1070`, `:1186` and `src/analysis/inline-arrays.ts:895`. A
compressed field is 4 wide and 4 aligned there, and the struct body built in
`structTypeDeclarations` (`src/codegen/classes.ts:526`) spells it `i32`.

The decoded pointer's type stays `%struct.R*` everywhere past the load, so the
expression emitter, the checker's flow typing and every caller of a method
see the same types as today.

## 7. Decisions

The owner decided all six on 2026-11-17:

1. **Accept or decline: accepted.** It buys 0.5x memory on a 3-field node (12
   against 24 bytes) and 0.63x on sibling, for a decode that costs up to a
   quarter more time on a pointer-chasing loop while the graph is in cache.
2. **Who decides: the compiler.** It picks compact classes by the rule of
   §3.1. `implements Compact` and `implements Wide` from `nish:compact` force
   or refuse it at the class. `--compact off` per build stays proposed, for
   stage 3. The spellings are legal TypeScript, erased by Node, visible at
   the class.
3. **The decode shape: zero-based on Linux and Windows, based on macOS.**
   Nish has no Windows target today; Windows takes the zero-based shape when
   it has one.
4. **What is narrowed: fields only.** No locals and no arrays. `R[]` elements
   would halve a children array too, but an array of compact references is a
   new element type for every array builtin.
5. **The range's size: 4-byte units, a 15 GiB range at [1 GiB, 16 GiB).**
   With 8-byte units the range could be 32 GiB, but a 12-byte node would
   round to 16 bytes and the `tree.ts` win would be gone.
6. **A busy fixed address: a panic before `main`**, naming the address and
   the limit. There is no fallback to the based shape (0.71x against 0.61x on
   `tree.ts`, §5.2), because compiled code treats the base as a constant.

## 8. Stages

1. **The arena on a reserved range**, behind a runtime switch the compiler
   sets when a compact class exists. No IR change for any program yet. Covers
   size-class carving, regions, workers, `keep`, the 8-byte realign at every
   bump site, the exhaustion panic, and the runtime unit test under ASan and
   UBSan. `ptr-range` is the gate: it must stay within the band of `ptr`.
2. **The emitter**: `implements Compact` in the checker, `computeLayout` and the struct
   body, `loadField`/`storeField`, `@nish_alloc_ref`, attributes, TBAA, the
   refusals (`declare class`, `Secret`, stack promotion), the opaque header,
   debug info, and the ASAN build uncompressed. Ships with the construct
   checklist: golden `.ll`, `llvm-as`, a native round trip, negative tests,
   the `docs/LANGUAGE.md` rule, a cookbook entry, a guide page.
   Gate: `tree.ts` at n = 24 within 5% of the prototype's RSS and time.
3. **The rule**: §3.1's five tests, `implements Wide`, `--compact off` and
   `--explain-layout`. Gate: the nish-cmp corpus and `bench/goose` built
   both ways, no program slower beyond its noise band and every picked class
   smaller; the programs it moves carry `DECLARED` entries and regenerated
   goldens.
4. **Ports**: the `bench/goose` tree programs, `bench/wp48-refs/sibling.ts`
   and the guide's memory page say what the rule picks and when to override
   it.
5. **Inside Nish**: where the compiler and `std/` gain from compact
   classes. The compiler is a native executable built by the seed, so once a
   release ships the rule, its own linked classes (AST and type nodes,
   scopes, the call graph) are picked with no source change. `std/` classes
   compile into user programs and are picked by the same rule there. The
   stage is a survey of both: `nish --explain-layout` over `src/` and over
   the nish-cmp corpus's `std/` imports, the classes picked and the ones
   left wide, and for each its measured effect (the compiler's peak RSS and
   time on a self-build, and the `std/` benches). A class the rule misses
   that measures faster compact gets `implements Compact`, and one it picks
   that measures slower gets `implements Wide`. Under the rolling freeze,
   `src/` can write either marker only after the release that ships it.
   `std/net` and `std/crypto` classes stay wide where C sees them or they
   hold a `Secret`, which rule 5 already refuses. Measured in §5.7: the rule
   picks nothing in either, and no measurement disagrees, so no marker is
   added.
6. **wasm32 layout**: `computeLayout`'s 8-byte class pointer slot on wasm32
   becomes 4 (a separate fix this survey found, independent of 1 to 5).
