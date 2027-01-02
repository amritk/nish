# Security record: the wasm-host boundary — module storage, windows, panics and `nish/page`

The record of the boundary between a module built with `--profile wasm-host`
and the page that loads it. It covers the panic import, the generated loader's guard around
every export, the buffer windows a host import is lent, the ring the page and
the program share in module storage, and the page-side handle table. It says
what each side may hand the other, what is refused, and the test that pins
each property. It is written against `924c5779` in PR #1273, and its lines are
cited there; the later commits of that PR, the merge of `main` included, change
none of the cited lines.

**Result.** The module reads nothing the page names outside the memory it
owns, and a page that calls back into a module mid-call or after a panic is
refused before the module runs.

Stage 4 (`docs/wp50-wasm-host.md` §7) adds strings to the boundary: a host
import's string argument and an export's string result cross as UTF-8 bytes
the loader decodes, and text the page writes reaches the module through a
`u8[]` of module storage (`nish/host/text`). It adds WH-9: the decode is of
a pair the module makes, which the loader reads inside memory or not at all,
and the module's reader holds every count against its buffer (see "A string
crosses as bytes inside memory" below).

An export may also answer `string | null` or `Result<string, E>`. The second
is an object in the arena with an arm nothing wrote, so what may leave memory
0 is the arm that is live and nothing beside it (see "Only the live arm of a
`Result` reaches the page" below). No finding came of it.

WP55 (`docs/wp55-persistent-root.md`) adds root storage: after each export
call the loader hands the arena to `nish_root_keep`, which traces the object
graph the roots reach from compiler-written descriptors, slides it down and
rewrites every pointer to it. It adds WH-10: the trace followed whatever the
slots held, and the page can write any byte of memory; the trace now holds
every pointer and length to the arena before it reads it (see "A forged
kept graph is refused" below). Those bounds do not cover the trace's
descriptors, which the page can write too: WH-12, a forged descriptor slot
offset that has the compaction write outside the arena, is open.

WP59 (`docs/wp59-wasm-arena-memory.md`) puts the program's memory out of the
page's reach. `--profile wasm-host` links two memories unless the build is a
one-memory build, defined below: the program's data, stack, roots, descriptors
and arena stay in memory 0, which is not exported, and `memory` is memory 1,
which holds a mirror of the exported module storage, an exchange area the
crossings copy through, and a reserve for a panic's text. That closes what WH-10 left standing for a page
that has `memory` and the loader's API. WP59 adds WH-13: the module's raw
exports still take memory-0 addresses.

WP97 S10 ([wp97-web-frameworks.md](https://github.com/amritk/nish/blob/main/docs/wp97-web-frameworks.md)) lets an export
take a `string`: the loader's `stringIn` encodes the page's string into the
module's arena, and over two memories `nish_string_from` copies it there from
the exchange area. It adds WH-14: the room is counted from the string's length
and the count written back is bounded before a byte is copied (see "A string
argument is checked, then encoded into room that cannot be too small" below).

WP97 S12 (the same note) lets a page hold a store: an exported class of signals
whose instances the module keeps in a table, and which the loader names by
number. It adds WH-15: the number carries the slot's generation, so a handle
reaches its own store or nothing (see "A store's handle reaches that store or
nothing" below).

**A one-memory build**, in this record, is a `--profile wasm-host` module
whose one memory, arena included, is its exported `memory`. `scripts/build.sh`
links one in four cases:

- `--memories 1`;
- `NISH_WASM_MEMORIES=1`, with no `--memories`;
- `--threads`, whose shared memory is imported and exported again, and which
  refuses two memories;
- neither the flag nor the variable, and IR that was compiled for one memory,
  such as a host `--emit-dts` compile's.

Everything WH-10 and WH-12 say about the page's reach holds in a one-memory
build that has root storage. A `--threads` build never does: `build.sh`
refuses to link root storage with it, so it has no kept graph and no trace,
and what applies to it is that a window's view covers the arena (see "A window
is lent with the exported memory around it" below).

#3693 adds a second import from `nish`: `nish.entropy`, which a module that
hashes a string, integer, `boolean` or enum key of a `Map` or `Set` asks for
its hash keys. It adds no finding; what holds is "A map's hash key comes from
the host, or the module does not run" below.

There are thirteen findings. Nine are fixed by the stage that found them,
WH-10 by a later change, and WH-8, WH-12 and WH-13 are recorded open:

- **WH-1 (High):** a window's `at + n`, added in 32 bits, wraps, so a host
  call is lent memory past the end of the array.
- **WH-2 (Medium):** ring counts written out of protocol index outside the
  ring's slots.
- **WH-3 (Medium):** a call into the module from inside an import, or from
  the panic reporter, runs on state the outer call is still changing.
- **WH-4 (Medium):** `HostTable`'s handle check searched the free list, so a
  page holding many taken slots spent quadratic time.
- **WH-5 (Low):** a panic message the module places outside memory.
- **WH-6 (Low):** handle 0, a taken slot or a forged number answered
  `undefined`.
- **WH-7 (Low):** an argument of the wrong shape threw from inside the
  guard, so a page's mistake killed the module.
- **WH-8 (Low, open):** storage holds what the page wrote, so an enum,
  ranged or `boolean` storage element can hold a value outside its type.
- **WH-9 (Low):** a string's `(p, n)` or `{ i64 len }` header the module
  places outside memory.
- **WH-10 (Low):** a pointer or length the page forges into the kept
  graph was believed by the next compaction: a forged array `len` walked up
  to 2^64 elements, and a forged pointer had the compactor read, and rewrite
  the slot of, any byte of linear memory.
- **WH-12 (Low, open, untested):** a descriptor slot offset (`at[i]`) the
  page forges has the next compaction rewrite a word outside the arena. Over
  two memories the page cannot forge one through `memory`.
- **WH-13 (Low, open, untested):** over two memories, a page that calls the
  module's raw exports itself, past the loader, can still hand them memory-0
  addresses and scramble the kept graph. Any export with a parameter that
  lowers to a pointer into memory 0 follows it unchecked, whatever the
  parameter's type, and whether or not the loader offers the export.
- **WH-14 (Low):** a string argument that is not a string, needs more room
  than was asked for, or comes with a block or a count outside the exchange
  area.
- **WH-15 (Medium):** a store's handle used after `dispose()`, or a number the
  page made up, could reach the store that took the slot, or index past the
  table of stores.

## Scope

| File | Functions |
| --- | --- |
| `runtime/page.mjs`, `runtime/page.d.ts` | `HostTable` (`add`, `get`, `take`, `#check`), `ringOver`, `byteRingOver`, `reportPanic` |
| `std/host/ring.ts` | `ringSlots`, `ringCapacity`, `ringCount`, `ringWaiting`, `ringSize`, `ringFree`, `ringPush`, `ringShift`, `ringClear`, `byteRingSlots`, `byteRingCount`, `byteRingSetCount`, `byteRingAdvance`, `byteRingSum`, `byteRingCopy`, `byteRingRecord`, `byteRingWaiting`, `byteRingSlot`, `byteRingNext`, `byteRingFree`, `byteRingPush`, `byteRingPeekLength`, `byteRingShift` |
| `runtime/runtime-wasm.c` | the `nish.panic` import (`nish_host_panic`, `NISH_DIE`) under `NISH_WASM_HOST` |
| `src/interop/wasm.ts` | the generated loader: `panicText`, `panicOf`, `guardLoader` (`guarded`, `refuse`, `typedIn`, `stringOut`), `payloadIn`, `resultIn`, `arrayIn`, `hostImportsOf` (`hostFn`, `win`, `text`), `pushHostEntry`, and `layoutLoader` (`layout`, `views()`) |
| `src/interop/wasm.ts` | `wasmTypedIn`, `wasmPayloadWriter` and `refused`: where the generated wrapper checks each argument |
| `src/features/collections/emit.ts` | `seedFromHost`: the constructor that fills a hash key from the `nish.entropy` import |
| `src/interop/wasm.ts` | `seedsHashKeys`, `entropyLoader` and `guardedNamespace`: which loaders answer `nish.entropy`, and with what |
| `scripts/build.sh` | `wasm_exports`: the `--profile wasm` link of a program that names `@nish_entropy`, which leaves `wasm-ld` to run it before each export |
| `src/codegen/strings.ts` | `emitHostWindow`: a window's bound in the module |
| `src/analysis/attributes.ts` | `hostWindowProven`: when a window's bound is proven and the check is left out |
| `src/interop/wasm.ts` | the generated loader's string decode: `text` (a host import's argument) and `stringOut` (an export's result), with `nullableOut` and `armsOut` (`wasmTextHelpers`) for a `string \| null` and a `Result<string, E>` |
| `src/codegen/emit.ts` | `lendResult` and `lendArms`: what an export names to the runtime at each `ret`, `orReturn()`'s in `src/codegen/result.ts` included |
| `src/interop/wasm.ts` | the generated loader's string encode: `stringIn` (an export's `string` argument) |
| `src/codegen/strings.ts` | `emitHostString`: a string argument as its data pointer and byte count |
| `src/features/module-storage/storage.ts` | lending a `u8[]` storage array to a function's `u8[]` parameter |
| `std/host/text.ts` | `textRead`, `textWrite`, `textWriteInt`, `textWriteF64` |
| `runtime/runtime-wasm.c` | root storage's keep, compiled only under `NISH_WASM_ROOTS` (WP55; `scripts/build.sh` sets it for IR that calls the keep): `nish_runtime_root_keep`, `nish_root_compact` and the trace it runs (`nish_slot`, `nish_visit`, `nish_block`, `nish_moved`), its scratch (`nish_scratch`, `nish_words_push`, `nish_seen_add`), and `nish_runtime_root_reset`, whose `nish_roots_clear` empties every root before the module's own `nish_reset_arena` and `nish_free_arena` release the arena |
| `src/features/module-storage/root.ts` | the trace descriptors, the root table and `nish_root_keep` the compiler writes |
| `runtime/runtime-wasm.c`, `runtime/wasm-memories.mjs` | the second memory, compiled and linked only for two memories, the default of `--profile wasm-host` (WP59): the page copies and their bound (`nish_page_span`, `nish_page_copy_in`, `nish_page_copy_out`, `nish_page_fill`, `nish_page_grow`, `nish_memory_bytes`), the refused mark (`nish_mark_at`), the exchange area (`nish_exchange`, `nish_exchange_reset`), the crossings (`nish_alloc_array_from`, `nish_string_from`, `nish_lend_result`, `nish_export_out`, `nish_string_out`, `nish_lend_arms`, `nish_arms_out`), the storage mirror (`nish_mirror`, `nish_mirror_in`, `nish_touch`), the host-import wrappers' helpers (`nish_import_begin`, `nish_import_text`, `nish_import_lend`, `nish_import_place`, `nish_import_block`, `nish_import_end`), a panic's text (`nish_die_page`), and the rewrite that appends memory 1 and exports it as `memory` (`addMemory`, `pagesFor`, `dataEnd`) |
| `src/interop/wasm.ts` | `guardLoader`'s keep: `raw.nish_root_keep(mark)` in place of `raw.nish_arena_release(mark)` in a program with root storage, and `layoutLoader`'s leaving root storage out of `layout` |
| `src/interop/store-class.ts` | the generated bridge of a store class (WP97 S12): `slotText`, `classText`, `watchText`, `methodText`, `signalText` and `itemFieldText`, which bound and check every handle and index the page sends, and `StoreRecogniser`, which refuses a member that cannot cross |
| `src/interop/store-loader.ts` | the loader's half: `storeOf`, `listOf` and the drain of the dirty list, which hold handles and signal numbers and never a pointer |

Out of scope:

- The page and the program, which are trusted (see the threat model).
- `--profile wasm`, which links no panic import: each panic there is the bare
  trap it was before this stage.
- A program with neither module storage nor a host module, under any
  profile: it gets the unguarded loader it had before this stage, with no
  panic import, no re-entry guard and no dead-module state (WH-3), because
  with no import there is nothing to call back through, and a trap leaves
  only the arena, which the loader's `scoped` releases.
- The `--emit-ts` reading's `nish-storage.ts`, which runs as JavaScript on
  typed arrays: an index outside a scalar storage reads `undefined` and
  writes nothing, one outside a record storage finds no row and throws a
  `TypeError`, and there is no linear memory to leave.

## Threat model

The attacker supplies data the page passes on: arguments to the module's
exports, words the page pushes into a ring, and handles the program hands
back to the page's host functions. The program may compute a window's `at`
and `n` from that data.

A win is any of:

- a host function lent bytes outside the array the program named;
- a ring read or write outside its slots;
- a module run while it is already running, or after it panicked;
- the loader reading a panic message outside the module's memory;
- a host object reached through a handle no `add` answered;
- time the page spends without a bound the input sets linearly;
- a table whose keys are hashed under a secret the attacker knows, which every
  copy of a module would share if the key were fixed.

The page's code, the program and the compiler are trusted. A host function
is handed a view of the whole exported memory (`win()`), so a page that
indexes past the window it was lent reaches the rest of that memory: over two
memories, the storage mirror, the exchange area and the panic reserve; in a
one-memory build, `--threads` included, the rest of the module. That is the page's own code, and the
guide says to read only `[at, at + n)`.

## Findings

| Id | Severity | Where | Description | Disposition |
| --- | --- | --- | --- | --- |
| WH-1 | High | `src/codegen/strings.ts:632`–`:662` (`emitHostWindow`) | A window is `(array, at, n)`, both `u32`. Checked as a 32-bit `at + n <= len`, `at = 16, n = 0xFFFFFFF8` sums to 8 and passes against any array of 8 or more elements, and the page is told it may write about 4 billion elements from element 16: the rest of the module's memory, corrupted from attacker-chosen `n`. | **Fixed.** `at` and `n` are zero-extended and added in `i64`, then held against `len` with `icmp ule`; a failure panics as `ffi-length` before the import runs. A proven `0, len` lending skips the check ("host-import-window: `at + n` is added in i64 and held against the length, so a sum that wraps in 32 bits still panics", "host-import-window: a window past the end panics before the page runs, and one whose `at + n` wraps does too", "host-import-window: lending `0, toU32(xs.length)` is proven, so the call has no window check"). |
| WH-2 | Medium | `std/host/ring.ts:56`–`:217`; `runtime/page.mjs:76`–`:137` (`ringOver`) | The head and tail live in module storage, which the page writes. A count of -7 or 2³¹-1 used as `count % capacity` indexes a negative or out-of-ring slot, and a size past the capacity lets `push` overwrite unread words. | **Fixed.** Both halves reduce every count into `[0, 2 * capacity)` before using it and cap a size at the capacity, so a full-looking ring refuses `push` and `shift` stays in the slots ("link/std_host_ring: exits with 0 and stdout matches expected.out", whose `forged:` lines write out-of-protocol counts; "WH-2: ringOver reads forged counts (-7, 2^31 - 1, a size past the capacity) without a word outside the ring", the page half's before/after: guard words on both sides of the ring keep their bytes and `size` stays in `[0, capacity]`; "page: ringOver reads and writes the module's rings both ways through memory and layout"). |
| WH-3 | Medium | `src/interop/wasm.ts:904`–`:920` (`panicOf`), `:938`–`:985` (`guardLoader`) | A host import can call an export while the module's call is still on the stack, and the inner call runs on half-changed state. The `onPanic` reporter can too, and its call runs on the state the panic interrupted. | **Fixed.** Every export of a program with module storage or a host module runs in `guarded`, which refuses a busy module with `NishReentry` and a dead one with `NishPanic`, both before the module is touched (a program with neither has no import to call back through and keeps the unguarded loader, §6 of docs/wp50-wasm-host.md); `panicOf` marks the module dead before it calls the reporter, so a reporter that calls back in gets `NishPanic`; a trap, a re-entry or an exception escaping a call kills it, tagged `trap`, `reentry` or `exception` ("panic: an import that calls back into an export throws NishReentry, and the inner call never ran", "panic: panic(message) carries the program's words, and a reporter that calls back in gets NishPanic", "panic: a dead module answers every later call with NishPanic, before it runs", "panic: an exception escaping a host import kills the module"). |
| WH-4 | Medium | `runtime/page.mjs:20`–`:65` (`HostTable#check`) | The check refused a taken slot with `this.#free.includes(handle)`, O(free) per call: 200,000 gets beside 200,000 taken slots is 4·10¹⁰ comparisons, enough to stall a page that frees what an attacker had it allocate. | **Fixed.** A taken slot holds a private `EMPTY` symbol and the check reads the slot ("page: HostTable's check reads the slot, not the free list: 202,000 gets beside 200,000 taken slots take under a second"). |
| WH-5 | Low | `src/interop/wasm.ts:878`–`:899` (`panicText`) | `panic(message)` hands the loader `(msg, len)`. Read as `new Uint8Array(buffer, msg, len)`, a pair outside memory throws a `RangeError` from inside the panic path, and one whose sum wraps is read from the wrong place. Only the module calls the import, so this is hardening. | **Fixed.** Both are read as `u32` and held against the buffer's size without adding them; a message outside memory reads as "panic (its message is outside memory)" ("panic: a panic message the module places past the end of memory, or wrapping it, is not read"). |
| WH-6 | Low | `runtime/page.mjs:20`–`:65` (`HostTable`) | A handle the program forged, 0, a fraction or a taken slot read as `undefined`, which a host function would pass on. | **Fixed.** `#check` throws a `RangeError` for each, which inside an import kills the module (WH-3), and slot 0 is never handed out ("page: HostTable hands out 1 and up, never 0, reuses a taken slot, and throws on a taken, zero, forged or fractional handle"). A stale handle kept after `take` names the newer object once its slot is reused: the program is trusted (threat model), so that is its bug, not a win, and the table carries no generation count. |
| WH-7 | Low | `src/interop/wasm.ts:750`–`:756` (`payloadIn`), `:757`–`:775` (`resultIn`), `:1088`–`:1114` (`arrayIn`) | Only a number of the wrong type was refused before the module ran. A malformed `Result`, a payload of the wrong JavaScript type, or a Proxy or re-prototyped `DataView` passed as a typed array threw from inside `guarded`, which then marked the module dead: one bad call from the page ended it for good. | **Fixed.** Every argument is checked before the call: a `Result` must be an object whose `ok` is a boolean and whose payload has its arm's JavaScript type, read once through a `try` so a throwing getter is the caller's error; an array must pass the `%TypedArray%` brand getter and is measured with the `length` getter, neither of which runs caller code. A typed array over a detached buffer is not refused: `length` reads 0, so it is copied in as an empty array and the call runs (pinned: the check expects `ok 0`). Each refusal is a `TypeError` tagged so `guarded` lets it through and the module stays alive ("panic: an argument of the wrong JavaScript type is a TypeError before the module runs, which stays alive", whose lines include a BigInt given to an `i32`; "panic: a Result payload or an array of the wrong shape is a TypeError before the module runs, which stays alive"). |
| WH-8 | Low | module storage, as the module reads it | The page can write any bits into storage, so an enum, ranged or `boolean` storage element may hold a value outside its type, and the module reads it as written. | **Open.** The page is trusted (threat model), so a value it forged is its own bug; a program that reads storage the page writes checks the value where it matters, as `std/host/ring` does (WH-2). See "Storage holds what the module wrote" below. |
| WH-10 | Low | `runtime/runtime-wasm.c`, `nish_slot` and `nish_visit` under `nish_root_compact` | The trace believed the graph: a root slot, an object's pointer field, an array's `len`, `cap` or `data`, a string's length. The page holds all of memory, so it can write any of them, and the next compaction followed a forged pointer, read a forged length and rewrote the slot holding a pointer into the region: a forged root slot or pointer field had the compactor rewrite a word of a fake object outside the arena, and a forged array `len` walked the elements until a bare `memory access out of bounds` trap. | **Fixed** for the graph's pointers and lengths; the descriptors are WH-12, open. Before the trace reads a block it holds the pointer to the arena below `off`, or, for a string, to the static data too (`nish_area_end`); an array's `len` must not pass its `cap`, its `cap` elements must fit before `off`, and a string's length must fit its area. Anything else is a `panic` NishPanic, "root storage: a pointer in the kept graph names memory outside the arena" or "... a length in the kept graph runs past its block", thrown during the trace, before any slot is rewritten or block moved. "persist: forge refuses a forged root slot, pointer field, array len and len with cap with a NishPanic, reading and writing nothing outside the arena (WH-10)" forges each and checks the fake's bytes; against the runtime before the fix it fails, with the fake's field rewritten and the bare trap. That check forges root slots, pointer fields and lengths, never a descriptor's `size`, `count`, `at` or `to`, so it covers the graph and not the descriptors (WH-12). What stayed was the page's own reach: over one memory, a forged pointer *inside* the arena is still followed as its descriptor's type. **Closed** by [WP59](https://github.com/amritk/nish/issues/1861) for the exported memory: `--profile wasm-host` now links two memories unless it is a one-memory build (defined above), and over two the arena, the root slots and the descriptors are in memory 0, and the module exports only memory 1. Before: the forge check above runs over `--memories 1`, where the page finds and forges the kept graph. After: "persist: forge exports one memory of the two it declares, and a page that writes random bits over all of it between every pair of calls changes no answer and finds no cell to forge (WH-10)" runs the same program over two memories. The bounds stay in both builds. What stays now: a one-memory build with root storage keeps the in-arena forgery (`--threads` cannot link root storage, so it has none), and a page that calls the module's raw exports itself can still reach memory 0 (WH-13, open). Cost of the bounds: none measurable (graph drive, 9,999 compactions, 1.00×, noise ±5%); the cost of the second memory is in `docs/wp59-wasm-arena-memory.md` §5.8. |
| WH-9 | Low | `src/interop/wasm.ts:1144`–`:1153` (`guardLoader`'s `stringOut`), `:1355`–`:1365` (`hostImportsOf`'s `text`), lines at `cc201043` | A string crosses as a pair the module makes: `(p, n)` for a host import's argument, a `{ i64 len, data }` header for an export's result. A pair past the end of memory, or one whose address wraps, would read the wrong bytes or none, and bytes that are not UTF-8 would reach the page as whatever a decoder makes of them. Only the module makes these pairs, so this is hardening, the shape of WH-5. | **Fixed** (stage 4, by construction): each pair is read as `u32` into `new Uint8Array(buffer, p, n)` or a `DataView`, which throw a `RangeError` for any view past the end, so nothing outside memory is read; inside an export that error kills the module (WH-3); `TextDecoder` reads bytes that are not UTF-8 as U+FFFD ("host-import-text: WH-9: a forged string pair or header past the end of memory is a RangeError, and bytes that are not UTF-8 read as U+FFFD", which forges both through the adapter and through a string export). |
| WH-11 | Low | `src/features/fnrefs/fnrefs.ts` (`refuseHostReferences`); the dispatchers of `src/features/fnrefs/emit.ts` | Since WP93 S3 an `--emit-dts` or `--emit-napi` build compiles a function-typed field of a class no exported signature reaches, as a plain wasm build did already; until then NL2733 refused it in every class of a sidecar build. A page holding the module's memory can still find such a field and write any `i32` into it. A function reference is a tag the program's dispatcher reads, not an address, so the question is what a tag no member holds reaches. `--emit-header` follows the same rule (`tests/link/fnref_sidecar_emit_header`); what a C host can write there is `runtime.md`'s RT-63. | **Holds**, not counted: a host-written tag reaches only a member of the set, and a class a host-visible signature reaches stays refused. A `switch` dispatcher (eight members or fewer) sends every tag no `case` names to its `default`, its last member ("fnref_debug_check: a tag outside a switch dispatcher's set reaches its default, the last member, in the speed build"); a table dispatcher masks the tag into a table whose every slot holds a member ("fnref_wide_table: a tag 2^30 past the table reaches its member under the mask"). NL2733 still refuses the field of a class a parameter, result or field of a host-visible signature reaches, through another class included (`tests/link/fnref_host_field_emit_dts`, whose `rejected with` check fails if the field compiles). A forged tag picks a member the program did not store there, the way a forged storage value is read as written (WH-8): the page is trusted, so that is its bug, and no memory outside the program's own functions is reached. `--profile debug` panics on a tag outside the place's set instead ("fnref_debug_check: a forged tag outside the place's set panics under --profile debug"). |
| WH-12 | Low | `runtime/runtime-wasm.c`, `nish_fields` (`:741`) under `nish_root_compact` | The trace reads each block's slots at `p + d->at[i]`, from a descriptor in the static data, and the page can write the static data. `nish_slot` bounds the pointer a slot holds (WH-10), never the slot's own address, so a forged `at[i]` reads a word anywhere in memory; when that word names a block in the kept region, the slot is recorded and the compaction rewrites it, a write outside the arena (the shadow stack, the static data, the scratch). A forged `to[i]` makes the trace read a descriptor from any address and a forged `count` walks `at` and `to` past their arrays; neither writes outside the arena by itself. | **Open**, found by reading the code, untested: no check forges a descriptor, and "persist: forge refuses a forged root slot, pointer field, array len and len with cap with a NishPanic, reading and writing nothing outside the arena (WH-10)" forges the graph, not the descriptors, so it does not reach it. The page gains no byte outside its own module (threat model), but it can make the runtime overwrite its own stack or data. The fix is to hold `p + at[i] + 4` inside the block `nish_visit` checked before the slot is read. It is open for a one-memory build with root storage, so not for `--threads`. Over two memories the descriptors are in memory 0, which the page cannot name through `memory`, and the page copies refuse static data ("wasm-memories crossings: a string or array header the program does not hold, a window past the exchange area, and a page copy into or out of the program's static data, are refused, and the next call answers"); the raw exports still reach them (WH-13). |
| WH-13 | Low | `runtime/runtime-wasm.c`, `nish_mark_at` (`:469`) under `nish_arena_release`; every program export with a parameter that lowers to a pointer into memory 0, a method's `this` included, those the loader leaves out too | Over two memories the module still exports the functions its loader calls, and the program's own, and some take a memory-0 address. The loader keeps `instance.exports` to itself, but a page that instantiates the bytes itself holds them all. `nish_mark_at` refuses a mark past the arena's top or below its base and accepts any other, 0 included, so `nish_arena_release(0n)` while a graph is kept empties the arena under it, and the next lent array is written over it. The rule for the program's own exports is the lowered signature, not the source type: an export with any parameter that lowers to a pointer into memory 0 follows whatever address it is given, unchecked, so what it does with that parameter it does to memory 0 for the page. Arrays, strings, class instances, interfaces, `Map`, `Set`, a `Result` passed by pointer and `T \| null` of any of these are examples, not the list. An array or a `Result` needs a forged header; a class instance or an interface needs no forgery, since the address given is the object, and a string's length is read at the address given. The loader leaves most of these out, but that does not take one out of the module: every function exported by a root-package file the build names is a wasm export but the entry `main`, a handle's `_free` and a function specialised to a callback; unless the build has `--no-strict-exports`, which exports every function of the root package, no function of a root-package file the build does not name is one, and none of a dependency package or of `std/` ever is (`handedToHost` in `src/checker/visibility.ts`), except that `--profile wasm` shows those too ("`--profile wasm` shows such an export too" below). That includes the constructor and every method of an exported class, private ones too; those of a class that is not exported are internal, unless the build has `--no-strict-exports`. | **Open**, untested by the suite. Shown by hand on a two-memory build of `tests/module-storage/persist/forge.ts` with two exports added, one that stores to and one that reads an `i32[]`: after the release and a lent array, `names()` ended in "index out of range" where it had answered 42; and through forged headers the page read memory 0, found the kept cell and rewrote a trace descriptor's `at` (WH-12's forgery). With exports over a class instance and a string added instead, all of them absent from the loader's API, one that returns a field read static data and found the kept cell, one that sets a field and a bare method each changed what `names()` answers, and one that returns a string's length read a word of static data. On a second two-memory build, again with none of them in the loader's API, an export over an interface incremented the word at an address the page chose, one over a `Result<i32[], i32>` wrote a word the page chose through a forged `Result`, and one specialised to an arrow that captures an `i32[]`, no longer an export, did the same through a forged header. The page gains no byte outside its own module, and the page's code is trusted (threat model). A fix would hold a mark at or above the kept region's end, stop exporting what the loader leaves out, and have every export that stays refuse any memory-0 pointer, whatever type it stands for, that the loader did not make. |
| WH-14 | Low | `src/interop/wasm.ts` (`stringInLoader`'s `stringIn`); `runtime/runtime-wasm.c`, `nish_string_from` | A `string` argument is a length the page's string sets, room asked of the module, a count `encodeInto` answers and, over two memories, a block and a count handed to a raw export. A value that is not a string has no such length; room short of the encoding would truncate the text; a view made before the memory grew writes to a detached buffer; and a block or a count outside the exchange area would copy the page's other bytes, or trap on a bare address. | **Fixed** (WP97 S10, by construction), each with a check that fails without its guard, in the section `wasm-string-param`. The type: "a value that is not a string is a TypeError naming the argument, before the module is asked for room" and, guarded, "... is a TypeError and leaves the module alive". The room: "1 MiB of three-byte text crosses as its UTF-8 bytes and comes back equal". The view: "memory grows while the room is made, and the text lands in the grown memory". The block and the count: "nish_string_from refuses a block below the exchange area, one above its mark, and a length past the mark" and "a text of 2^31 bytes, one past what a string may hold, is a NishPanic for memory". The area's mark: "two string arguments share one block of the exchange area" and "a block handed back unaligned leaves the area aligned". Shared memory: "every text crosses into a --threads module's shared memory without encodeInto on it". `nish_string_from` is a raw export, so what it answers is a memory-0 address like any other (WH-13). |
| WH-15 | Medium | `src/interop/store-class.ts` (the generated `Nb0at`, `Nb0new`, `Nb0free` and `Nb0watch`); `src/interop/store-loader.ts` (`storeOf`) | A page holds a store by a number, and the module keeps the instance in a table whose slots are reused. Without a check, a call kept after `dispose()` would read or write the store that took the slot, and a number the page made up would index outside the table. | **Fixed** (WP97 S12, by construction). A handle carries its slot's generation above the slot number; each generated export looks the handle up through one function that bounds the slot and compares the generation, and answers an empty value when either fails. All classes take their slots from one set of numbers, so a handle of one class finds nothing in another's table. A slot whose generation would wrap is retired. The signal number (`Nb0watch`) is bounded by the class's signal count, and an item index by the list's length. Pinned by "store_class: the page drives kinds.ts through its loader …", which gives the raw exports forged and stale handles: "same slot true same handle false", "stale adds 0 reads 0" and "next reads 3" fail when a reused slot keeps its generation, "40000 in turn, wrong 0, slots 2" fails when a full slot is not retired, and "crossed adds 0 reads 0" and "both live 9 5" fail when each class numbers its own slots. The code is the golden `todos.store.ll`. |

## Properties verified

Each property below is pinned by a test that fails if it stops holding,
except where it says otherwise.

**A store's handle reaches that store or nothing, until the arena is reset.** (WH-15.) The bridge is a
Nish module the checker, the panic prover and the root rules hold to what they
hold any module to, so an index it cannot prove is a compile error and not a
trap. Three of the numbers the page sends choose what is read. A handle is read
in `Nb0at`, a signal number in `Nb0watch`, and an item index by the item
functions, through the list's own bounded `at(i)`. The others are values: the
`on` flag of `Nb0watch`, and a method's arguments, which the class checks as any
export does.

A page that instantiates the bytes itself and calls the raw exports gets the
same answers, and a handle of one class given to another class's export gets the
empty one.
The loader never keeps a pointer between calls, which a root compaction would
leave dangling.

`nish_reset_arena` drops every store and starts the generations again. The
loader counts its resets, so a store made before one throws and its listeners
are forgotten. Pinned by the lines "after a reset" to "fresh reads" of
`tests/link/store_class/kinds.expected.out`. A page that calls the raw exports
has no such count: a handle it kept across a reset can name a store made after
it, the wrong store of the same class and never memory outside one.

**What a store keeps `private` is named nowhere the page reads.** The loader
and the `.d.ts` carry only public members. Pinned by "store_class: the .d.ts
types the signals, the items and the methods under tsc --strict, and has no
private member". It is an interface, not a secret: the page can read the
module's exported memory.

**A window is inside its array before the page sees it.** `at + n` is added
in 64 bits and held against the length unless the compiler proved it; the
loader turns the data pointer into an index into a view of the whole exported
memory, of the element type, and adds `at` (WH-1). Pinned by the `host-import-window:` checks
above and "host-import-window: the loader's adapter passes a whole-memory view, the pointer as an index plus `at`, and `n`".

**A ring never leaves its slots.** Whatever the counts hold, `ringSize` is in
`[0, capacity]` and `push` and `shift` index `2 + (count mod capacity)` (WH-2).
A ring uses at most 2³⁰ - 1 slots, so twice its capacity fits an `i32`; the
`--emit-panics` report proves every index and count in `std/host/ring.ts`
("std-panics: no std/ module gains its first panic site", once
`tests/std-panics.json` has no `ring` row).
Pinned by the `forged:` lines of `tests/link/std_host_ring/main.ts` (the
Nish half) and "WH-2: ringOver reads forged counts (-7, 2^31 - 1, a size past the
capacity) without a word outside the ring" (the page half).

**A byte ring never leaves its slots.** A byte ring is one `u8[]` of module
storage: a head and a tail of four bytes each, then records of a four-byte
length and that many bytes (`byteRingPush`, `byteRingShift`,
`byteRingPeekLength` and `byteRingFree` in `std/host/ring.ts`; `byteRingOver`
in `runtime/page.mjs`). The page writes all of it, so each half treats the
counts and the record length as the other side's words:

- Both halves reduce a count into `[0, 2 * capacity)` before using it and cap
  what waits at the capacity. The Nish half: the `forged tail:` and
  `forged head:` lines of `tests/link/std_host_byte_ring/main.ts`
  ("link/std_host_byte_ring: exits with 0 and stdout matches expected.out")
  and "byte-ring: the module reads input counts the page forged without a
  trap, and the ring works after"; with the reduction removed the module
  panics on the count's range. The page half: "byte-ring: byteRingOver reads
  forged counts (-7, 2^31 - 1, a size past the capacity) without a byte
  outside the ring", whose guard bytes on both sides of the ring keep their
  values, and "byte-ring: the page reads output counts the module forged, and
  the ring works after".
- A record length that is negative or past what waits answers -3 and copies
  nothing; `shift` then sets the head to the tail and `peekLength` changes
  nothing. The Nish half: the `corrupt size:`, `corrupt length:`,
  `corrupt size past the slots:` and `corrupt top byte:` lines of the same
  link case, and "byte-ring: the module answers -3 for a record length the
  page wrote past what waits, and empties the ring". The page half:
  "byte-ring: byteRingOver answers -3 for a record length past what waits;
  peekLength changes nothing and shift empties the ring".
- `push` refuses a record that does not fit in the free bytes less its length
  ("byte-ring: byteRingOver takes a record that exactly fills the ring, then
  refuses even an empty one until it is shifted", and the `fit:` and `full:`
  lines of the link case), and `shift` answers -2 for a destination too short
  and leaves the record queued ("byte-ring: byteRingOver answers -2 for a
  destination too short from `at` and leaves the record queued and the
  destination as it was", and the link case's `short dst:` lines).
- The Nish half has no panic site: every index and sum is proved or guarded
  ("byte-ring: a module with two byte rings in module storage compiles for
  wasm32 with no panic site", and "std-panics: no std/ module gains its first
  panic site", `tests/std-panics.json` having no `ring` row).

Each guard above was removed once, on its own, and the check named beside it
failed. Not tested: a ring at the 2³⁰ - 1 slot cap, which no test allocates.

**One call at a time, and none after a panic.** (WH-3.) Pinned by the
`panic:` checks above.

**A panic ends the module, whatever the reporter does.** The reporter's
exception is swallowed and the `NishPanic` is thrown; the module is dead
before the reporter runs. Pinned by "panic: panic(message) carries the program's words, and a reporter that calls back in gets NishPanic" and "page: reportPanic writes `nish: <message>` to console.error".

**The panic import exists only under `--profile wasm-host`.** Under
`--profile wasm`, `NISH_DIE` is `__builtin_trap()` and the module imports
no `nish.panic`. Pinned by "panic: the wasm-host link imports nish.panic beside the host functions"; the `--profile wasm` side is verified by the wasm-size section's byte counts.

**A map's hash key comes from the host, or the module does not run.** A
freestanding module has no `getentropy`, so its two hash keys (JSON-13 and
JSON-15 in [json.md](json.md)) are filled by a constructor that calls
`nish.entropy` four times for each, once per instance. The import takes no
pointer and answers 32 bits, so it opens no way into the module's memory. No
path of the generated loader falls back to a fixed key, under either profile and
with one memory or two:

- the generated loader answers from `crypto.getRandomValues`, and a source that
  throws ends the call, or the load of a module that links C, before any word
  is stored;
- a host that leaves the import out gets a `LinkError` from
  `WebAssembly.Instance`, or a `TypeError` where it has no `nish` at all;
- every link runs the constructor before the program's code: `wasm-ld` calls it
  from each export, or, with C linked, the loader calls `_initialize`. Under
  `--profile wasm`, `--export-all` would export `__wasm_call_ctors` and leave
  the key all zeros, so a program that names the import, as IR, bitcode or an
  object, links `--export-dynamic` there. `_initialize` counts as run only once
  the constructors have returned, so a source that throws once does not leave
  the zero key to a host that calls it again;
- under `--threads` a worker's loader answers no import, so a worker that
  arrives before the page has filled the key throws, and one that arrives later
  reads the page's.

Pinned by the "wasm-hash-seed:" checks, which run each link in Node in two
processes: "both keys are filled, and differ between two processes", "runs
under no fixed key when the source throws or the host withholds it", "a loader
that answers a constant gives two processes one key, which the check above
refuses" and "--threads: a worker makes no key of its own, and reads the page's
once it is filled".

What the key cannot reach is the host: one that answers `nish.entropy` with
predictable words leaves the hash keyed with them, and one that loads a page
with C linked without the generated loader, and skips `_initialize`, runs under
the zero key. The page's code is trusted (threat model). In a one-memory build the page
can also read the key in `memory`.

**Handles are checked in constant time.** (WH-4, WH-6.)

**A bad argument is the caller's error, not the module's.** (WH-7.) A
`TypeError` before the module runs, and the next call works. Pinned by the
`badarg` and `badshape` checks.

**A string crosses as bytes inside memory.** The loader decodes a string the
module passes, `(p, n)`, and one it returns, `{ i64 len, data }`, as
`new Uint8Array(memory.buffer, p, n)`. The constructor refuses a view past the end of the
buffer with a `RangeError`, so a pair the module got wrong can never read
outside its memory. Inside an import or an export call, that error kills the
module (WH-3). Bytes that are not UTF-8 decode as U+FFFD. Only the module
makes these pairs, from a string's header, so this holds by construction; WH-9
pins it with forged ones.
`textRead` and `textWrite` hold every count and offset against the buffer's
length before they touch it, so a count the page forged (negative, or past
the storage) answers `null` or -1 and writes nothing. Pinned by
"host-import-text: an echo that overflows its storage answers -1 and leaves
the bytes untouched" and by the `readBack` line of "host-import-text: text
the page writes with encodeInto, non-ASCII included, is read by the module
and echoed back".

**Only the live arm of a `Result` reaches the page.** A `Result<string, E>`
is `{ ok, value, error }` in the arena, and only the arm `ok` selects was
written: the other, and the padding beside a narrow error, hold what the arena
held before. The loader reads the tag and then the live arm alone.

- Over two memories the page never names that object to be read. As the export
  returns, `nish_lend_arms` copies the tag and the live arm, at the error's
  own width, into a record whose other bytes are zero, and lends the string or
  array that arm points to; `nish_arms_out` copies out the record. Pinned by
  "wasm-fallible: the arm that is not live, and the padding beside a narrow
  error, reach the page as zero, never as the bytes the arena held before",
  which fails when the whole object is copied instead.
- `nish_arms_out` refuses a pointer other than the last one lent, and a second
  copy of it, and the object goes out neither as a string nor as an array:
  "wasm-fallible: nish_arms_out refuses a pointer the call did not return and a
  second copy, and the Result itself goes out neither as a string nor as an
  array of any element size".
- The string or array the arm names is lent as a bare result is, so it is
  refused once the arena is released: "wasm-fallible: once the call's arena is
  released, the string an answer named is refused".

The record outlives the call: `nish_exchange_reset` does not clear it. A page
that calls the raw exports itself (WH-13) and knows the pointer can take the
last answer's tag, error and pointer once more after the call, that of an
export the program itself called included. It reads that copy and never memory
0. This is read from the code and not tested.

Over one memory the page can already read the object, dead arm and all, as it
can the rest of the arena.

**A string argument is checked, then encoded into room that cannot be too
small.** (WH-14.) `stringIn` refuses a value that is not a JS string with a
`TypeError` before it asks the module for anything. It asks for `3 * length`
bytes, and a UTF-16 unit is at most three bytes of UTF-8, so `encodeInto` never
stops early; engines cap `length` below 2^32, so the product is exact as a
JavaScript number, and it crosses as an `i64`. The view is made after the room
is, because either memory may grow for it, which detaches the old buffer.
`encodeInto` writes U+FFFD for a lone surrogate, so what arrives is valid UTF-8
("a lone surrogate arrives as U+FFFD").

Over two memories `nish_string_from` holds the block and the count to the
exchange area, and the count to a string's cap, before it allocates or copies.
Each of these is pinned by the checks WH-14 names. One line is untested: the
NUL `nish_string_from` writes after the bytes, which lies in memory 0, where no
check reads it. The NUL the one-memory loader writes is pinned by "the string
ends in the NUL every string of the module has".

**Hardening recorded, not fixed.** Each of these is the page's own mistake
reaching a module it loaded, and none lets the page read or write outside the
module's memory; they are left as they are and not counted:

- `copyBack` (`src/interop/wasm.ts:1121`) reads the page's array's
  `constructor` and `length` after the call, inside `guarded`, so a getter
  the page put there that throws marks a healthy module dead.
- `arrayIn` asks `nish_alloc_array` for the page's length; past 2³¹ - 1
  elements, or past the arena, the runtime panics (`memory`) and the module is
  dead, where a `TypeError` before the call would keep it alive.
- A `u8` or `u16` `Result` payload is checked to be an integer and masked to
  32 bits, not 8 or 16, so an out-of-range number is not refused.
- `nish_reset_arena` and `nish_free_arena` (`:1143`) are the module's raw
  exports, outside `guarded`: a host import that calls one mid-call releases
  the arena the running call is using, and nothing refuses it.
- `refused`, the set of errors `guarded` lets through, belongs to the loader
  module, not to one load: a refusal from one instance that a host import
  of another rethrows passes as a refusal there and does not kill it.

**Storage holds what the module wrote, not what its type says.** (WH-8.) The page
can write any bits into storage. An enum, ranged or `boolean` storage element
may then hold a value outside its type, and the module reads it as written,
the way it reads a forged ring count (WH-2). This is recorded open: the page
is trusted, so a value it forged is its own bug. A program that reads storage
the page writes checks the value where it matters, as `std/host/ring` does.

Tests:

- `` host-import-window: `at + n` is added in i64 and held against the length, so a sum that wraps in 32 bits still panics ``
- `` host-import-window: a window past the end panics before the page runs, and one whose `at + n` wraps does too ``
- `` host-import-window: lending `0, toU32(xs.length)` is proven, so the call has no window check ``
- `` host-import-window: the loader's adapter passes a whole-memory view, the pointer as an index plus `at`, and `n` ``
- `link/std_host_ring: exits with 0 and stdout matches expected.out`
- `page: ringOver reads and writes the module's rings both ways through memory and layout`
- `link/std_host_byte_ring: exits with 0 and stdout matches expected.out`
- `byte-ring: byteRingOver reads forged counts (-7, 2^31 - 1, a size past the capacity) without a byte outside the ring`
- `byte-ring: byteRingOver answers -3 for a record length past what waits; peekLength changes nothing and shift empties the ring`
- `byte-ring: byteRingOver takes a record that exactly fills the ring, then refuses even an empty one until it is shifted`
- `` byte-ring: byteRingOver answers -2 for a destination too short from `at` and leaves the record queued and the destination as it was ``
- `byte-ring: a module with two byte rings in module storage compiles for wasm32 with no panic site`
- `byte-ring: the module reads input counts the page forged without a trap, and the ring works after`
- `byte-ring: the module answers -3 for a record length the page wrote past what waits, and empties the ring`
- `byte-ring: the page reads output counts the module forged, and the ring works after`
- `page: HostTable hands out 1 and up, never 0, reuses a taken slot, and throws on a taken, zero, forged or fractional handle`
- `page: HostTable's check reads the slot, not the free list: 202,000 gets beside 200,000 taken slots take under a second`
- `` page: reportPanic writes `nish: <message>` to console.error ``
- `panic: an import that calls back into an export throws NishReentry, and the inner call never ran`
- `panic: panic(message) carries the program's words, and a reporter that calls back in gets NishPanic`
- `panic: a dead module answers every later call with NishPanic, before it runs`
- `panic: an exception escaping a host import kills the module`
- `panic: a panic message the module places past the end of memory, or wrapping it, is not read`
- `panic: an argument of the wrong JavaScript type is a TypeError before the module runs, which stays alive`
- `panic: a Result payload or an array of the wrong shape is a TypeError before the module runs, which stays alive`
- `panic: the wasm-host link imports nish.panic beside the host functions`
- `host-import-text: text the page writes with encodeInto, non-ASCII included, is read by the module and echoed back`
- `host-import-text: an echo that overflows its storage answers -1 and leaves the bytes untouched`
- `wasm-fallible: nish_arms_out refuses a pointer the call did not return and a second copy, and the Result itself goes out neither as a string nor as an array of any element size`
- `wasm-fallible: the arm that is not live, and the padding beside a narrow error, reach the page as zero, never as the bytes the arena held before`
- `wasm-fallible: once the call's arena is released, the string an answer named is refused`

All of them are in `tests/run.js`.

**The kept graph is the compiler's.** Root storage is module storage whose
element is `C | null`; the checker refuses one whose class reaches a type the
trace has no descriptor for (NL2766), one that is exported (NL2767), and one
in a program whose threads or regions allocate from arenas of their own
(NL2768), so every pointer the trace meets has a descriptor the compiler
wrote. What it reaches stays put and answers right for 100,000 calls, with
linear memory and the kept region flat after warm-up ("persist: world answers
right for 100,000 steps with memory and the kept heap flat", "persist:
director answers right for 100,000 steps with memory and the kept heap flat,
the first 40,000 frame for frame as a run that never compacts"). Cycles, one
object two slots and two root storages share, arrays of arrays and empty
arrays and strings keep every identity through a compaction at least every
third call, 6,667 or more in 20,000 steps ("persist: graph keeps cycles,
shared objects and nested and empty arrays exact through a compaction at least
every third step"); a compactor that skipped one slot rewrite in five failed
it on the first step.

**A deep graph does not exhaust the stack.** The trace keeps its work list,
the blocks it reached and the slots to rewrite in scratch above `off`, and
sorts with a heapsort, so nothing in it recurses: "persist: chain keeps a
200,000-node list through every compaction, packed to 8 bytes a node, memory
under 10x live" traces one list 200,000 nodes
long. The scratch is linear in the number of blocks and pointer slots, at
worst about 220 bytes an object and 32 bytes a slot, and a vector that grows
hands its old copy back for reuse: that list, 1.6 MB of live nodes (a
2,213,360-byte kept heap with the static data and the nodes pushed since the
last compaction), peaks memory at 14,090,240 bytes, 8.8× live, which the
next call's allocations reuse; the test fails past 10× live or the worst-case
bound. A module that cannot grow memory for it panics `memory`, as an
allocation would, and the loader records that kind, not `trap`.

**A forged kept graph is refused.** (WH-10.) In a one-memory build the page
can write every byte the trace reads, so the trace trusts no pointer or length
it finds, in either build. An
object, an array's header and its elements must lie in the arena below
`off`, a string there or in the static data; an array's `len` must not pass
its `cap`, and `cap` elements, or a string's length, must fit before the end
of that area. Anything else panics `panic` while the trace is still
reading, so no slot is rewritten and no block moved. "persist: forge refuses
a forged root slot, pointer field, array len and len with cap with a
NishPanic, reading and writing nothing outside the arena (WH-10)" points a
root slot and a pointer field at a fake cell past the arena and sets an
array's `len`, then its `len` and `cap`, to 2^40; each compaction throws and
the fake's bytes stay as written. The checks cost nothing measurable: the
graph drive's 9,999 compactions ran 1.00× the time before them, inside a ±5%
band two identical builds showed. In a one-memory build a forged pointer into
the arena is still followed, as the type its slot names, which scrambles the
page's own kept graph. What the bounds do not cover is the descriptor (WH-12,
open): `nish_fields` (`runtime/runtime-wasm.c`) rewrites the word at
`p + at[i]`, and a page that forges a descriptor's `at[i]` has the compaction
rewrite a word outside the arena. The check above forges no descriptor, and
none reaches this until the slot address is bounded to its block.

**Over two memories, the page has no kept graph to forge.** (WH-10.) The
module declares two memories and exports one, memory 1, which holds no word of
the arena, the root slots or the descriptors. "persist: forge exports one
memory of the two it declares, and a page that writes random bits over all of
it between every pair of calls changes no answer and finds no cell to forge
(WH-10)" searches it for the kept cell, then fills all of it before every
call, through eight compactions; the same program over `--memories 1` is the
forgery check above. The two page copies trap on any memory-0 range below the
highest top the arena has had: "wasm-memories crossings: a string or array
header the program does not hold, a window past the exchange area, and a page
copy into or out of the program's static data, are refused, and the next call
answers", "wasm-memories crossings: a page copy out of arena bytes a call
released is refused: the span starts at the arena's highest top" and
"wasm-memories crossings: a page copy out of arena bytes a loop pass rewound
is refused: the pass's rewind keeps the arena's highest top". This holds for
the exported memory and those two copies, not for the raw exports (WH-13,
open).

**A sync shows the page a storage's own bytes and no neighbour's.** The four
arrays of `nish/gfx/pass` that have a hull are copied out by it: only the
bytes the call touched (`docs/wp59-wasm-arena-memory.md` §4.1). `nish_touch`
rounds a hull's edges outward to 4 KiB, and each of these arrays is a whole
number of 4 KiB, so a copy to memory 1 stays inside a region the page may
read. Every other storage is copied whole.
Compiled code calls `nish_touch`, and the linked module does not export it. It
is called with the whole storage at a function's entry, or, for the two arrays
touched by element, with that element after its bounds check.

The checks are "wasm-memories crossings: every storage with a hull is a whole
number of 4 KiB, so a hull rounded outward stays inside it" and
"wasm-memories crossings: a call copies only what it touches of a storage with a
hull, and lazy.ts answers alike over one memory and two for each rule of a
hull".

**A keep that fails after the call returned kills the module and replaces
the result.** `guardLoader` runs `nish_root_keep` in `finally`, after the
export's result was read. If the keep panics or traps, the module is marked
dead with the kind the panic import recorded (`memory` for scratch that
cannot grow; `trap` only for a bare trap), and the error is thrown from that
call in place of its result: the caller learns the module is dead from the
call that killed it, not from the next one. The result is lost, which is
right: whatever it described was computed by a module that is now dead.
Pinned only as the loader's text ("persist: world's loader keeps the panic
kind a failed keep recorded and only marks a bare trap"): making the keep
fail at run time needs memory that grew for the call but cannot grow by the
scratch's size, which no fixed `--memory` gives reliably.

**An emptied arena empties the roots.** `nish_reset_arena` and
`nish_free_arena` clear every root slot first, so no root is left pointing at
memory the next call hands out again.

**Over two memories, the page's `memory` is not memory 0.** The rewrite
appends memory 1, exports it as `memory` and exports memory 0 under no name,
so the module's one memory export is memory 1. Pinned
by "wasm-memories: each two-memory module validates, imports nothing, exports
one memory, `memory`, and no __data_end" and, on a fixture, "wasm-memories:
`memory` is memory 1: 17 pages, zeroed where memory 0 holds the data, and the
fixed one refuses to grow". A copy between
the two that runs past `memory`'s end traps and writes nothing: "wasm-memories:
nish_page_copy_in and nish_page_copy_out move bytes between `memory` and memory
0, and a copy past `memory`'s end traps writing nothing". A copy past memory
0's end should trap in `nish_page_span`, before the copy; that is read from
the code, untested, and open until a check reaches it.

## Divergences from the native build

- **A panic.** A native panic prints and ends the process. Under
  `--profile wasm-host` the loader throws `NishPanic` and refuses every later
  call; the module's memory survives, as it is, for a page that reads it.
- **A hash key's source failing.** A native program panics before `main` with
  `Map: the system's entropy source failed`. A module has no such panic: the
  exception the host's source threw comes out of the call that wanted the key, or
  out of the load of a module that links C.
- **Re-entry.** A native program has no caller that can call back in. A
  module refuses one with `NishReentry` (WH-3).
- **A window is lent with the exported memory around it.** A native `declare
  function` gets a pointer and a length, and C could read past either, into
  the whole process. The page gets a view of all of `memory` and an index, and
  can read past the window too, but only into memory 1: a window over exported
  module storage is lent in place in the storage mirror, and any other as a
  copy in the exchange area, copied back when the import returns. A write past
  the window can change exported storage, or the elements of another array
  lent to the same import, which are copied back too. Memory 0 is not in the
  view. In a one-memory build the view is of the program's one memory, arena
  included, and so a write past the window can change any object the program
  holds; that is so for a `--threads` build too. Either way it is the trusted side's code.
- **An export the build does not offer.** Without `--no-strict-exports`, an
  export of a root-package file the command line does not name is in no loader,
  `.d.ts` or `wasm-host` export list; with it, every function of the root
  package is exported.
- **`--profile wasm` shows such an export too.** It links with
  `--export-all`, which shows `hidden` symbols too, so a loader written by hand
  can call one by its `$` name (`twice$`), as it can a dependency's function. NL2733 does not look at such a
  function, so one that takes a function reference takes whatever tag the page
  passes, and reaches a member of the set as in WH-11. A guard in one is proven
  from the calls the program makes (`--emit-panics`, `noPanic`), which a
  hand-written loader's call is not among. Use `wasm-host` where
  the page's reach matters.
- **Root storage.** A native program never hands its arena back between calls,
  so its root storage is ordinary module storage and nothing is traced or
  moved; only a page module compacts what the roots reach, and refuses a
  forged pointer or length in what they reach (WH-10). Over two memories the
  page has no kept graph to forge through `memory` (the property above); the
  module's raw exports still reach it (WH-13).
- **A one-memory build.** The four cases the top of this record lists, among
  them the `--memories 1` fallback for an engine without multiple memories and
  every `--threads` build, link the module as it was before WP59: `memory` is
  the program's memory, arena, roots, stack and descriptors included. What the
  page can still forge in a kept graph is in "A forged kept graph is refused"
  above and in WH-12 (open); a `--threads` build has no kept graph, since it
  cannot link root storage.
