// The runtime ABI as seen from LLVM IR, for stage1
// (stage0's `src/codegen/runtime.ts`, docs/wp14-selfhost.md milestone S4).
//
// `runtime/runtime.c` implements these symbols. Everything here is a
// *contract*: the struct layouts and signatures must match the C side exactly,
// and the order of `RuntimeTable.functions` is the order the prelude declares
// them in, so it is the order stage0's `src/codegen/runtime.ts` lists them in and not a
// convenient one.
//
// The arena bump allocation fast path is not a call into C at all: it is
// emitted as an `alwaysinline` IR function that bumps `@nish_arena` directly,
// so after inlining an allocation is a load, an add, a compare and a store.
// Only the overflow path calls `@nish_arena_grow` in runtime.c.
//
// That is also why threads are a codegen question rather than a runtime one
// (wp20-threads.md §3.1): two threads bumping one arena race in the emitted IR,
// not in `runtime.c`. `--threads` answers it by declaring `@nish_arena`
// thread-local (`ARENA_GLOBAL_TLS`); the allocator body does not change.
//
// stage0's `src/` keeps the table as an array of object literals and a `Map` beside it.
// Here it is a class built once per compilation: the same array, with a
// `StringMap` from symbol to index so the attribute fixpoint can ask about a
// callee by name.

import { StringMap } from "../support/map"

/** Global arena state; must match `struct nish_arena` in runtime.c. */
export const ARENA_TYPE: string = "%struct.nish_arena = type { i8*, i64, i64, i8* }"
/** Array header (WP4); must match `struct nish_array` in runtime.c: { len, cap, data }. */
export const ARRAY_TYPE: string = "%struct.nish_array = type { i64, i64, i8* }"

export const ARENA_GLOBAL: string = "@nish_arena = external global %struct.nish_arena, align 8"
/**
 * The same global under `--threads` (WP20 T0): one arena per thread rather than
 * one per process. Only the storage class moves — `inlineAllocator` GEPs
 * whichever declaration the prelude wrote, and LLVM turns each field access
 * into a thread-pointer-relative one — so a thread-local module differs from an
 * ordinary one by exactly this line.
 *
 * `initialexec` rather than the default general-dynamic model is what keeps the
 * fast path fast: general dynamic lowers an access to a `__tls_get_addr` call
 * in any `-fPIC` build, which would be a call inside the inlined bump
 * allocator, where initial-exec is one load of the offset and then
 * thread-pointer-relative addressing.
 */
export const ARENA_GLOBAL_TLS: string =
  "@nish_arena = external thread_local(initialexec) global %struct.nish_arena, align 8"
/** WP56: the thread's builder stack, `struct nish_builders` in runtime/nish.h: the newest cell, and how many. */
export const BUILDERS_TYPE: string = "%struct.nish_builders = type { i8*, i32 }"
export const BUILDERS_GLOBAL: string = "@nish_builders = external global %struct.nish_builders, align 8"
/** One stack per thread under `--threads`, as the arena is, and for the same reason. */
export const BUILDERS_GLOBAL_TLS: string =
  "@nish_builders = external thread_local(initialexec) global %struct.nish_builders, align 8"
/**
 * `process.argv` (WP7): the `string[]` the entry wrapper builds once with
 * `nish_argv_init(argc, argv)`; every module that reads it loads this global.
 */
export const ARGV_GLOBAL: string = "@nish_argv = external global %struct.nish_array*, align 8"
/**
 * WP27 S5 (`docs/wp27-ffi.md` §10): `int32_t nish_errno_slot` in runtime.c,
 * where a program naming `cErrno` saves errno right after every foreign call.
 * Per thread under `--threads`, as the arena is, and for the same reason.
 */
export const ERRNO_SLOT_GLOBAL: string = "@nish_errno_slot = external global i32, align 4"
export const ERRNO_SLOT_GLOBAL_TLS: string =
  "@nish_errno_slot = external thread_local(initialexec) global i32, align 4"
/**
 * The 128-bit key every `Map` and `Set` string hash reads (JSON-13):
 * `uint64_t nish_hash_key[2]` in runtime.c, filled before `main` by the
 * constructor `src/features/collections/emit.ts` registers beside the first string hash.
 */
export const HASH_KEY_GLOBAL: string = "@nish_hash_key = external global [2 x i64], align 8"

/** A `Builder`'s header as a runtime function takes it: read and written through, never kept. */
const BUILDER_REF: string = "i8* noundef nonnull align 8 nocapture"

/** What calling a function does to memory; the rank is the order they merge in. */
export const EFFECT_NONE: i32 = 0
export const EFFECT_READ: i32 = 1
export const EFFECT_WRITE: i32 = 2

/** The more impure of two effects, which is how a caller inherits its callees'. */
export const maxEffect = (a: i32, b: i32): i32 => (a >= b ? a : b)

// WP29 P1: what a runtime symbol writes, for `FunctionFacts.sharedWrite`.
// `effect` answers what LLVM may reorder a call across; this answers whether a
// caller could observe the write, which is a narrower question with more of
// the `EFFECT_WRITE` entries on the harmless side of it.

/** Writes nothing a program can observe: every `EFFECT_NONE` and `EFFECT_READ` entry, and a few more. */
const WRITES_NOTHING: i32 = 0
/** Writes memory or external state a caller could observe. The default for `EFFECT_WRITE`. */
const WRITES_SHARED: i32 = 1
/** Prints to fd 2 and `_exit`s: no user memory is written, and no caller runs again to look. */
const WRITES_PANIC: i32 = 2
/** Writes only the arena and the fresh block it answers, or a header its caller already counted. */
const WRITES_ALLOC: i32 = 3

export class RuntimeFunction {
  name: string
  /** The full `declare` line, minus the trailing attribute group. */
  signature: string
  /** Function attributes for the attribute group. */
  attrs: string[]
  effect: i32
  /**
   * An LLVM intrinsic (`llvm.*`) rather than a symbol from runtime.c. Declared
   * only when a module uses it, even under `--runtime-decls`, because the
   * prelude documents the C ABI and intrinsics are not part of it.
   */
  intrinsic: boolean
  /** Never returns to the caller (`nish_exit`); callers lose `willreturn`. */
  noreturn: boolean
  /** One of the `WRITES_*` classes. Whatever writes is `WRITES_SHARED` until its entry says why not. */
  writes: i32

  constructor(name: string, signature: string, attrs: string[], effect: i32) {
    this.name = name
    this.signature = signature
    this.attrs = attrs
    this.effect = effect
    this.intrinsic = false
    this.noreturn = false
    this.writes = effect === EFFECT_WRITE ? WRITES_SHARED : WRITES_NOTHING
  }

  sharedWrite(): boolean {
    return this.writes === WRITES_SHARED
  }
}

const STR_NOCAP: string = "i8* noundef nonnull readonly align 8 nocapture"

/** A `u8[]` header a `nish:net` call reads `len` and `data` from and keeps nothing of. */
const NET_BUFFER: string = "%struct.nish_array* noundef nonnull align 8 nocapture"

/** An array header an AES kernel reads or writes the elements of and keeps nothing of: `NET_BUFFER`'s shape. */
const AES_ARRAY: string = "%struct.nish_array* noundef nonnull align 8 nocapture"

const attrs1 = (a: string): string[] => {
  const out: string[] = []
  out.push(a)
  return out
}

const attrs2 = (a: string, b: string): string[] => {
  const out: string[] = []
  out.push(a)
  out.push(b)
  return out
}

const attrs3 = (a: string, b: string, c: string): string[] => {
  const out = attrs2(a, b)
  out.push(c)
  return out
}

/**
 * A pure math intrinsic (WP7). Every one is a total function of its operands
 * with no memory access, so `readnone willreturn` is a fact rather than a
 * hope, and `EFFECT_NONE` keeps callers `readnone` through the fixpoint.
 */
const intrinsic = (name: string, ret: string, params: string): RuntimeFunction => {
  const fn = new RuntimeFunction(
    name,
    `declare ${ret} @${name}(${params})`,
    attrs3("nounwind", "willreturn", "readnone"),
    EFFECT_NONE
  )
  fn.intrinsic = true
  return fn
}

/** `nounwind willreturn`, which is what almost every runtime symbol carries. */
const plain = (name: string, signature: string, effect: i32): RuntimeFunction =>
  new RuntimeFunction(name, signature, attrs2("nounwind", "willreturn"), effect)

/**
 * `nounwind` alone, for a call that may never come back on what the program
 * was handed: it `_exit(1)`s on a missing or unwritable file or a length past
 * 2^31 - 1, or `open()` blocks on a FIFO nobody opens the other end of.
 * `willreturn` would let LLVM assume the call returns, and every caller would
 * inherit it through the fixpoint (docs/security/codegen.md, CG-8). Nothing
 * else is dropped: the call still writes what its effect says and unwinds
 * nothing.
 */
const mayNotReturn = (name: string, signature: string, effect: i32): RuntimeFunction =>
  new RuntimeFunction(name, signature, attrs1("nounwind"), effect)

/** A `void` runtime function that writes the builder it takes first and may grow it; `rest` is its other parameters. */
const growsBuilder = (name: string, rest: string): RuntimeFunction =>
  mayNotReturn(name, `declare void @${name}(${BUILDER_REF}${rest})`, EFFECT_WRITE)

/**
 * The runtime ABI as one ordered table, with a name index beside it.
 *
 * Built once per compilation rather than being a module constant, because a
 * module constant is a scalar or a string; the cost is one pass over
 * seventy entries at start-up, which does not appear in a profile.
 */
export class RuntimeTable {
  functions: RuntimeFunction[]
  index: StringMap

  constructor() {
    this.functions = []
    this.index = new StringMap()
    this.build()
  }

  add(fn: RuntimeFunction): void {
    this.index.set(fn.name, this.functions.length)
    this.functions.push(fn)
  }

  /** `add`, with the `WRITES_*` class narrowed from the default; the line above the call says why. */
  addWrites(writes: i32, fn: RuntimeFunction): void {
    fn.writes = writes
    this.add(fn)
  }

  /** The entry for `name`, or `null` when it is not a runtime symbol. */
  lookup(name: string): RuntimeFunction | null {
    const at = this.index.get(name, -1)
    return at < 0 ? null : this.functions[at]
  }

  /** One `llvm.<op>.<type>` family member per type, in the order stage0's `src/` builds them. */
  addIntrinsic(name: string, ret: string, params: string): void {
    this.add(intrinsic(name, ret, params))
  }

  build(): void {
    const grow = new RuntimeFunction(
      "nish_arena_grow",
      "declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef)",
      ["nounwind", "willreturn", "cold", "noinline", "allocsize(0)"],
      EFFECT_WRITE
    )
    // The slow path of the inline allocator: it moves the arena to a new chunk
    // and answers a block nobody else holds, which is an allocation and nothing
    // more (`writesShared` in attributes.ts gives `nish_alloc_struct` the same answer).
    this.addWrites(WRITES_ALLOC, grow)
    this.add(plain("nish_reset_arena", "declare void @nish_reset_arena()", EFFECT_WRITE))
    this.add(plain("nish_free_arena", "declare void @nish_free_arena()", EFFECT_WRITE))
    // WP37: the sandbox the `--sandbox` wrapper installs (runtime/runtime-sandbox.c).
    this.add(plain("nish_sandbox", "declare void @nish_sandbox(i32, i32, i8*, i8*, i8*, i32)", EFFECT_WRITE))
    this.add(plain("nish_sandbox_check", "declare void @nish_sandbox_check()", EFFECT_WRITE))
    // WP6, arena scopes. A mark is the absolute bump address (`buf + off`), 0 while the arena is empty.
    // `EFFECT_WRITE` so nothing is reordered across it, but it only reads the bump position.
    this.addWrites(
      WRITES_NOTHING,
      plain("nish_arena_mark", "declare noundef i64 @nish_arena_mark()", EFFECT_WRITE)
    )
    // Rewinds to a mark: same chunk -> reset the offset; an older chunk -> free the newer ones first.
    this.add(plain("nish_arena_release", "declare void @nish_arena_release(i64 noundef)", EFFECT_WRITE))
    // WP55: keeps what the root tables reach and releases the rest of the call (runtime/runtime-wasm.c).
    this.add(
      plain(
        "nish_runtime_root_keep",
        "declare void @nish_runtime_root_keep(i64 noundef, i8* noundef, i32 noundef)",
        EFFECT_WRITE
      )
    )
    // WP55: empties every root, then the arena; root storage's nish_reset_arena and nish_free_arena.
    this.add(
      plain(
        "nish_runtime_root_reset",
        "declare void @nish_runtime_root_reset(i8* noundef, i32 noundef)",
        EFFECT_WRITE
      )
    )
    // WP46: `nish:region`'s calls (runtime/runtime-region.c), each written
    // by the body of one of `std/region.ts`'s intrinsics (`src/features/region/emit.ts`).
    // `enter` and `leave` swap the thread's arena, so every one is a write.
    this.add(plain("nish_region_new", "declare noundef i64 @nish_region_new()", EFFECT_WRITE))
    this.add(plain("nish_region_child_new", "declare noundef i64 @nish_region_child_new()", EFFECT_WRITE))
    this.add(plain("nish_region_enter", "declare i8* @nish_region_enter(i64 noundef)", EFFECT_WRITE))
    this.add(plain("nish_region_leave", "declare void @nish_region_leave(i64 noundef, i8*)", EFFECT_WRITE))
    this.add(plain("nish_region_free", "declare void @nish_region_free(i64 noundef)", EFFECT_WRITE))
    this.add(plain("nish_region_adopt", "declare void @nish_region_adopt(i64 noundef)", EFFECT_WRITE))
    this.add(plain("nish_region_lane", "declare noundef i64 @nish_region_lane(i8* noundef)", EFFECT_WRITE))
    // WP56: `nish:string`'s builder (the end of runtime/runtime-text.c). The
    // runtime keeps neither the header nor the bytes, and one that grows the
    // block exits 1 when the memory runs out, so it is not `willreturn`.
    this.add(growsBuilder("nish_builder_open", ""))
    this.add(growsBuilder("nish_builder_reserve", ", i32 noundef"))
    this.add(growsBuilder("nish_builder_append", ", i8* noundef readonly nocapture, i64 noundef"))
    this.add(growsBuilder("nish_builder_append_i64", ", i64 noundef"))
    this.add(growsBuilder("nish_builder_append_u64", ", i64 noundef"))
    this.add(growsBuilder("nish_builder_append_f64", ", double noundef"))
    this.add(growsBuilder("nish_builder_append_builder", `, ${BUILDER_REF}`))
    const toStringDecl = `declare noalias noundef nonnull align 8 i8* @nish_builder_to_string(${BUILDER_REF})`
    this.addWrites(WRITES_ALLOC, mayNotReturn("nish_builder_to_string", toStringDecl, EFFECT_WRITE))
    this.add(plain("nish_builders_release", "declare void @nish_builders_release(i32 noundef)", EFFECT_WRITE))
    // WP49 stage 5: the executor (runtime/runtime-async.c), linked only for IR
    // that declares one of these (scripts/build.sh's `async_wanted`). Every
    // one touches the executor's state, and `spawn` and the waits panic when
    // memory or the poller runs out, so none is `willreturn`.
    this.add(
      mayNotReturn(
        "nish_async_spawn",
        "declare nonnull i8* @nish_async_spawn(i32 noundef, i64 noundef)",
        EFFECT_WRITE
      )
    )
    this.add(mayNotReturn("nish_async_enter", "declare i8* @nish_async_enter(i8* nonnull)", EFFECT_WRITE))
    this.add(
      mayNotReturn("nish_async_leave", "declare void @nish_async_leave(i8* nonnull, i8*)", EFFECT_WRITE)
    )
    this.add(mayNotReturn("nish_async_done", "declare void @nish_async_done(i8* nonnull)", EFFECT_WRITE))
    this.add(
      mayNotReturn(
        "nish_async_start",
        "declare nonnull i8* @nish_async_start(i32 noundef, i64 noundef, i8** nonnull)",
        EFFECT_WRITE
      )
    )
    this.add(
      mayNotReturn(
        "nish_async_settle",
        "declare void @nish_async_settle(i8* nonnull, i8*, i32 noundef)",
        EFFECT_WRITE
      )
    )
    this.add(mayNotReturn("nish_async_next", "declare i8* @nish_async_next()", EFFECT_WRITE))
    this.add(
      mayNotReturn("nish_async_sleep", "declare noundef i64 @nish_async_sleep(i32 noundef)", EFFECT_WRITE)
    )
    this.add(
      mayNotReturn(
        "nish_async_wait_fd",
        "declare noundef i64 @nish_async_wait_fd(i32 noundef, i32 noundef)",
        EFFECT_WRITE
      )
    )
    this.add(
      mayNotReturn("nish_async_poll", "declare noundef i32 @nish_async_poll(i64 noundef)", EFFECT_WRITE)
    )
    // A bounded wait's poll: how the wait ended, where the one above says only whether it was ready.
    this.add(
      mayNotReturn(
        "nish_async_poll_outcome",
        "declare noundef i32 @nish_async_poll_outcome(i64 noundef)",
        EFFECT_WRITE
      )
    )
    // Part 7: the bounded descriptor wait and the cancellation calls.
    this.add(
      mayNotReturn(
        "nish_async_wait_fd_within",
        "declare noundef i64 @nish_async_wait_fd_within(i32 noundef, i32 noundef, i32 noundef)",
        EFFECT_WRITE
      )
    )
    this.add(mayNotReturn("nish_async_task_id", "declare noundef i64 @nish_async_task_id()", EFFECT_WRITE))
    this.add(
      mayNotReturn("nish_async_cancel", "declare noundef i32 @nish_async_cancel(i64 noundef)", EFFECT_WRITE)
    )
    this.add(
      mayNotReturn("nish_async_cancelled", "declare noundef i32 @nish_async_cancelled()", EFFECT_WRITE)
    )
    // WP103: the lanes of an `awaitAll` of `Result`s.
    this.add(
      mayNotReturn("nish_async_lane_enter", "declare void @nish_async_lane_enter(i8* nonnull)", EFFECT_WRITE)
    )
    this.add(
      mayNotReturn("nish_async_lane_leave", "declare void @nish_async_lane_leave(i8* nonnull)", EFFECT_WRITE)
    )
    this.add(
      mayNotReturn(
        "nish_async_lane_cancel",
        "declare void @nish_async_lane_cancel(i8* nonnull)",
        EFFECT_WRITE
      )
    )
    this.add(
      mayNotReturn(
        "nish_async_cancel_after",
        "declare noundef i32 @nish_async_cancel_after(i64 noundef, i32 noundef)",
        EFFECT_WRITE
      )
    )
    this.add(
      mayNotReturn(
        "nish_async_copy_str",
        "declare nonnull i8* @nish_async_copy_str(i8* nonnull)",
        EFFECT_WRITE
      )
    )
    // `SharedRegion.lend` and `giveBack` (runtime/runtime-shm.c), each the body of
    // one of `std/sync/shm.ts`'s intrinsics (`src/features/shm-window/emit.ts`). A bad
    // handle or range panics, so neither is `willreturn`; `lend` answers a
    // header the runtime owns, `reuse` itself when one is given.
    this.add(
      mayNotReturn(
        "nishshm_lend",
        "declare nonnull %struct.nish_array* @nishshm_lend(i32 noundef, i32 noundef, i32 noundef, %struct.nish_array*)",
        EFFECT_WRITE
      )
    )
    this.add(
      mayNotReturn(
        "nishshm_give_back",
        "declare noundef i32 @nishshm_give_back(i32 noundef, %struct.nish_array* nonnull)",
        EFFECT_WRITE
      )
    )
    // `Cursor.withRecord`'s lend and give-back (runtime/sqlite/nish-sqlite.c),
    // each the body of one of `std/sqlite.ts`'s intrinsics. `lend` answers the
    // thread's one window header, or null on a refusal. Neither panics, but
    // an overflow record's read is file I/O, so neither is `willreturn`, as
    // the shm pair is not; the lend holds the connection's mutex until the
    // give-back.
    this.add(
      mayNotReturn(
        "nishsqlite_cursor_lend",
        "declare %struct.nish_array* @nishsqlite_cursor_lend(i32 noundef)",
        EFFECT_WRITE
      )
    )
    this.add(
      mayNotReturn(
        "nishsqlite_cursor_give_back",
        "declare noundef i32 @nishsqlite_cursor_give_back(%struct.nish_array* nonnull)",
        EFFECT_WRITE
      )
    )
    // WP27 S5: `&errno`, this thread's; the caller stores 0 through it before
    // a foreign call and reads it after (`Emitter.zeroErrno`).
    this.add(plain("nish_errno_ptr", "declare nonnull i32* @nish_errno_ptr()", EFFECT_NONE))
    // Reads the offset, and writes nothing, as `nish_arena_mark` does.
    this.addWrites(
      WRITES_NOTHING,
      plain("nish_arena_used", "declare noundef i64 @nish_arena_used()", EFFECT_WRITE)
    )
    // WP9 call-site reclaim: rewinds to a mark while keeping the newest block,
    // which it moves down to the mark and answers at its new address. Neither
    // `noalias` nor `nocapture` is claimed: the guards in runtime.c answer the
    // argument itself whenever the move cannot be proved safe, and a returned
    // pointer is a captured one. The chunk walk is over a finite acyclic list,
    // so `willreturn` holds.
    this.add(
      plain(
        "nish_arena_keep",
        "declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8)",
        EFFECT_WRITE
      )
    )
    // A fresh arena string, written before anyone holds it: an allocation. The
    // same holds for `nish_str_concat` and the `nish_str_from_*` formatters.
    // `nish_str_concat` is not `willreturn`: a result past 2^31 - 1 bytes, a
    // length the program's input decides, exits as an allocation failure does
    // (RT-2). Running out of memory is not counted: the allocator keeps it.
    this.addWrites(
      WRITES_ALLOC,
      plain(
        "nish_str_new",
        "declare noalias noundef nonnull align 8 i8* @nish_str_new(i8* noundef readonly nocapture, i64 noundef)",
        EFFECT_WRITE
      )
    )
    this.addWrites(
      WRITES_ALLOC,
      mayNotReturn(
        "nish_str_concat",
        `declare noalias noundef nonnull align 8 i8* @nish_str_concat(${STR_NOCAP}, ${STR_NOCAP})`,
        EFFECT_WRITE
      )
    )
    this.add(
      new RuntimeFunction(
        "nish_str_eq",
        `declare zeroext i1 @nish_str_eq(${STR_NOCAP}, ${STR_NOCAP})`,
        attrs3("nounwind", "willreturn", "memory(argmem: read)"),
        EFFECT_READ
      )
    )
    this.add(
      new RuntimeFunction(
        "nish_str_at",
        `declare zeroext i1 @nish_str_at(${STR_NOCAP}, i64 noundef, ${STR_NOCAP})`,
        attrs3("nounwind", "willreturn", "memory(argmem: read)"),
        EFFECT_READ
      )
    )
    this.add(
      new RuntimeFunction(
        "nish_str_index_of",
        `declare i64 @nish_str_index_of(${STR_NOCAP}, ${STR_NOCAP})`,
        attrs3("nounwind", "willreturn", "memory(argmem: read)"),
        EFFECT_READ
      )
    )
    // WP38 S1: `indexOfAny`'s kernel in runtime-simd.c (`src/features/simd/kernels.ts`). It
    // reads its two strings; the one store it makes is the first call's
    // choice of path, into a static of its own unit that no Nish code can
    // name, which is what `inaccessiblemem` says. That choice is the same on
    // every call, so to a caller it is a read, and `EFFECT_READ` is its effect.
    this.add(
      new RuntimeFunction(
        "nish_str_index_of_any",
        `declare i64 @nish_str_index_of_any(${STR_NOCAP}, ${STR_NOCAP}, i64 noundef)`,
        attrs3("nounwind", "willreturn", "memory(argmem: read, inaccessiblemem: readwrite)"),
        EFFECT_READ
      )
    )
    // WP38 S6a: `nish/bytes`'s byte-class runs, in runtime-bytes.c, with
    // `indexOfAny`'s effect, for its reason. The data is an array's, which is
    // null while the array is empty, so it is not `nonnull`.
    for (const name of [
      "nish_bytes_skip_blank",
      "nish_bytes_skip_digits",
      "nish_bytes_skip_json_text",
      "nish_bytes_skip_json_plain",
    ]) {
      this.add(
        new RuntimeFunction(
          name,
          `declare i64 @${name}(i8* noundef readonly nocapture, i64 noundef, i64 noundef)`,
          attrs3("nounwind", "willreturn", "memory(argmem: read, inaccessiblemem: readwrite)"),
          EFFECT_READ
        )
      )
    }
    // `nish/regex`'s scan, beside it in runtime-simd.c: the same path store,
    // but the masks are an array, whose elements sit behind a pointer the
    // kernel loads, so `argmem` would understate its reads.
    this.add(
      new RuntimeFunction(
        "nish_regex_scan",
        `declare i64 @nish_regex_scan(${STR_NOCAP}, ${AES_ARRAY}, i64 noundef, i64 noundef, i64 noundef, i64 noundef)`,
        attrs3("nounwind", "willreturn", "memory(read, inaccessiblemem: readwrite)"),
        EFFECT_READ
      )
    )
    // `nish/json`'s f64 writer, in runtime.c (`src/features/simd/kernels.ts`): the digits
    // go into the array's data at the cursor and nowhere else, and nothing of
    // the pointer is kept. The data is null while the array is empty, so it is
    // not `nonnull`. No `memory(...)`: the formatter's tables are static, and
    // the call's one effect, the store, must never make it look droppable.
    this.add(
      new RuntimeFunction(
        "nish_json_put_f64",
        "declare i32 @nish_json_put_f64(i8* noundef nocapture writeonly, i32 noundef, i32 noundef, double noundef)",
        attrs2("nounwind", "willreturn"),
        EFFECT_WRITE
      )
    )
    // `nish/json`'s string writer, in runtime-bytes.c (`src/features/simd/kernels.ts`): the
    // text goes into the first array's data from the cursor, read from the
    // second's window, and nothing of either pointer is kept. Either data is
    // null while its array is empty, so neither is `nonnull`, and the store
    // keeps it from looking droppable, as `nish_json_put_f64`'s does.
    this.add(
      new RuntimeFunction(
        "nish_json_put_string",
        "declare i32 @nish_json_put_string(i8* noundef nocapture writeonly, i32 noundef, i32 noundef, i8* noundef nocapture readonly, i64 noundef, i64 noundef)",
        attrs2("nounwind", "willreturn"),
        EFFECT_WRITE
      )
    )
    // #943: `Math.floor`, `ceil` and `trunc` on x86-64, beside them in
    // runtime-simd.c (`roundingCallee` in src/codegen/builtins.ts). Each answers
    // what the `llvm.*.f64` it stands in for answers, for every operand: the
    // flag it tests picks only which instruction computes that, and is written
    // once, by `nish_round_init` before `main`. So the result depends on no
    // memory a program can see, and `readnone` and `EFFECT_NONE` are the
    // intrinsic's, which keeps every caller's attributes where they were.
    for (const name of ["nish_floor", "nish_ceil", "nish_trunc"]) {
      this.add(
        new RuntimeFunction(
          name,
          `declare double @${name}(double)`,
          attrs3("nounwind", "willreturn", "readnone"),
          EFFECT_NONE
        )
      )
    }
    // Their setup, which only the module's constructor calls: it asks the CPU
    // and keeps the libm routines it is passed when the answer is no.
    this.add(
      plain(
        "nish_round_init",
        "declare void @nish_round_init(double (double)*, double (double)*, double (double)*)",
        EFFECT_WRITE
      )
    )
    this.add(
      new RuntimeFunction(
        "nish_str_index_of_from",
        `declare i64 @nish_str_index_of_from(${STR_NOCAP}, ${STR_NOCAP}, i64 noundef)`,
        attrs3("nounwind", "willreturn", "memory(argmem: read)"),
        EFFECT_READ
      )
    )
    this.add(
      new RuntimeFunction(
        "nish_str_len",
        `declare i64 @nish_str_len(${STR_NOCAP})`,
        attrs3("nounwind", "willreturn", "memory(argmem: read)"),
        EFFECT_READ
      )
    )
    this.add(
      plain(
        "nish_write",
        `declare void @nish_write(${STR_NOCAP}, i32 noundef, i1 noundef zeroext)`,
        EFFECT_WRITE
      )
    )
    this.add(plain("nish_print", `declare void @nish_print(${STR_NOCAP})`, EFFECT_WRITE))
    this.addWrites(
      WRITES_ALLOC,
      plain(
        "nish_str_from_i32",
        "declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef)",
        EFFECT_WRITE
      )
    )
    this.addWrites(
      WRITES_ALLOC,
      plain(
        "nish_str_from_f64",
        "declare noalias noundef nonnull align 8 i8* @nish_str_from_f64(double noundef)",
        EFFECT_WRITE
      )
    )
    // WP7: i64 strings, Math.random, process, files.
    this.addWrites(
      WRITES_ALLOC,
      plain(
        "nish_str_from_i64",
        "declare noalias noundef nonnull align 8 i8* @nish_str_from_i64(i64 noundef)",
        EFFECT_WRITE
      )
    )
    // WP15: the one unsigned formatter. `u8`/`u16`/`u32` are `zext`ed to i64 at
    // the call site rather than getting three more symbols of their own, which
    // is what keeps `runtime.c` inside its `.text` budget.
    this.addWrites(
      WRITES_ALLOC,
      plain(
        "nish_str_from_u64",
        "declare noalias noundef nonnull align 8 i8* @nish_str_from_u64(i64 noundef)",
        EFFECT_WRITE
      )
    )
    // xorshift64* over a global state word: reads and writes memory.
    this.add(plain("nish_random", "declare noundef double @nish_random()", EFFECT_WRITE))
    const exit = new RuntimeFunction(
      "nish_exit",
      "declare void @nish_exit(i32 noundef)",
      attrs2("noreturn", "nounwind"),
      EFFECT_WRITE
    )
    exit.noreturn = true
    this.add(exit)
    // The file calls answer 0 or a positive errno, which the builtin makes its
    // `Result`, `nish_read_file` its string through the out-pointer. None is
    // `willreturn`: every one of them blocks in `open()` on a FIFO until
    // something opens its other end.
    this.add(
      mayNotReturn(
        "nish_read_file",
        `declare noundef i32 @nish_read_file(${STR_NOCAP}, i8** noundef nonnull nocapture writeonly)`,
        EFFECT_WRITE
      )
    )
    this.add(
      mayNotReturn(
        "nish_write_file",
        `declare noundef i32 @nish_write_file(${STR_NOCAP}, ${STR_NOCAP})`,
        EFFECT_WRITE
      )
    )
    this.add(
      mayNotReturn(
        "nish_append_file",
        `declare noundef i32 @nish_append_file(${STR_NOCAP}, ${STR_NOCAP})`,
        EFFECT_WRITE
      )
    )
    this.add(
      mayNotReturn(
        "nish_write_file_builder",
        `declare noundef i32 @nish_write_file_builder(${STR_NOCAP}, ${BUILDER_REF} readonly)`,
        EFFECT_WRITE
      )
    )
    this.add(
      mayNotReturn(
        "nish_append_file_builder",
        `declare noundef i32 @nish_append_file_builder(${STR_NOCAP}, ${BUILDER_REF} readonly)`,
        EFFECT_WRITE
      )
    )
    // `fileCreate` and its `FileWriter`'s writes (WP56), for the same reasons.
    this.add(
      mayNotReturn("nish_file_create", `declare noundef i32 @nish_file_create(${STR_NOCAP})`, EFFECT_WRITE)
    )
    this.add(
      mayNotReturn(
        "nish_file_write",
        "declare noundef i32 @nish_file_write(i32 noundef, i8* nocapture noundef readonly, i64 noundef)",
        EFFECT_WRITE
      )
    )
    this.add(
      mayNotReturn(
        "nish_file_write_builder",
        `declare noundef i32 @nish_file_write_builder(i32 noundef, ${BUILDER_REF} readonly)`,
        EFFECT_WRITE
      )
    )
    // `renameSync`, `unlinkSync`, `writeFileSync`'s bytes form and `writeBytes`
    // (runtime-os.c): an errno for an answer rather than an exit,
    // but not `willreturn` for the reason above (an `open` or a `write` to a
    // FIFO or a full pipe waits). Each only reads its array.
    this.add(
      mayNotReturn(
        "nish_rename",
        `declare noundef i32 @nish_rename(${STR_NOCAP}, ${STR_NOCAP})`,
        EFFECT_WRITE
      )
    )
    this.add(mayNotReturn("nish_unlink", `declare noundef i32 @nish_unlink(${STR_NOCAP})`, EFFECT_WRITE))
    this.add(
      mayNotReturn(
        "nish_write_file_bytes",
        `declare noundef i32 @nish_write_file_bytes(${STR_NOCAP}, ${NET_BUFFER} readonly)`,
        EFFECT_WRITE
      )
    )
    // `writeFileSync`'s mode form, `createFileSync` and `mkdirSyncMode`: an
    // errno for an answer as above, the mode a plain `i32`.
    this.add(
      mayNotReturn(
        "nish_write_file_mode",
        `declare noundef i32 @nish_write_file_mode(${STR_NOCAP}, ${STR_NOCAP}, i32 noundef)`,
        EFFECT_WRITE
      )
    )
    this.add(
      mayNotReturn(
        "nish_create_file_exclusive",
        `declare noundef i32 @nish_create_file_exclusive(${STR_NOCAP}, ${STR_NOCAP}, i32 noundef)`,
        EFFECT_WRITE
      )
    )
    this.add(
      mayNotReturn(
        "nish_mkdir_mode",
        `declare noundef i32 @nish_mkdir_mode(${STR_NOCAP}, i32 noundef)`,
        EFFECT_WRITE
      )
    )
    this.add(
      mayNotReturn(
        "nish_write_bytes",
        `declare noundef i32 @nish_write_bytes(${NET_BUFFER} readonly, i64 noundef, i64 noundef)`,
        EFFECT_WRITE
      )
    )
    // WP7: process.argv and string-to-number parsing.
    // Called once by the entry wrapper: mallocs the array and copies every argument.
    this.add(
      plain(
        "nish_argv_init",
        "declare void @nish_argv_init(i32 noundef, i8** noundef nocapture readonly)",
        EFFECT_WRITE
      )
    )
    // mode 0 parseFloat, 1 Number, 2 parseInt (as a double; the caller saturates it).
    // The string is only read and never retained (`readonly nocapture`), but the
    // function itself is not `readonly`: strtod/strtoll may store errno on overflow.
    // That one store is per thread, and no program in the language can read it,
    // so it writes nothing a caller could observe.
    this.addWrites(
      WRITES_NOTHING,
      plain(
        "nish_parse_number",
        `declare noundef double @nish_parse_number(${STR_NOCAP}, i32 noundef)`,
        EFFECT_WRITE
      )
    )
    // WP14 D4: the directory and subprocess calls a self-hosted driver needs
    // to link its own output, and the WP14 §7a `stat` beside them. Each
    // answers a value rather than exiting.
    // `mkdir`, then `nish_is_dir` when it failed: it changes the file system,
    // so `write`, and the path is only read and never retained (`STR_NOCAP`).
    this.add(plain("nish_mkdir", `declare zeroext i1 @nish_mkdir(${STR_NOCAP})`, EFFECT_WRITE))
    // `mkdirSync`: `nish_mkdir`'s two calls with the errno kept.
    this.add(plain("nish_mkdir_status", `declare noundef i32 @nish_mkdir_status(${STR_NOCAP})`, EFFECT_WRITE))
    // WP14 §7a. One `stat`, answering only "is there a directory here?", which
    // is the question `-o <dir>` asks. `EFFECT_WRITE` rather than read for the
    // reason `nish_parse_number` is not readonly: a failed `stat` stores
    // `errno`, and the file system is not memory LLVM may reason about, so a
    // caller must not be hoisted across anything that could change it.
    this.add(plain("nish_is_dir", `declare zeroext i1 @nish_is_dir(${STR_NOCAP})`, EFFECT_WRITE))
    // Runs an arbitrary program, so the honest answer to every question is the
    // conservative one:
    //   - no `memory(...)` and `EFFECT_WRITE`: the child reads and writes
    //     files, the terminal and anything else it likes, and the caller must
    //     not be hoisted across that;
    //   - no `nocapture` on the vector: the runtime copies each element's bytes
    //     pointer into an arena block that outlives the call, which is a
    //     capture (`classifyUse` in attributes.ts says the same on the checker
    //     side, so a parameter handed to `spawnSync` never gets `nocapture`);
    //   - no `willreturn`: the child may never exit, and `waitpid` waits.
    // `nounwind` is still a fact: the language has no exceptions and neither
    // does the C that implements this.
    this.add(
      new RuntimeFunction(
        "nish_spawn",
        "declare noundef i32 @nish_spawn(%struct.nish_array* noundef nonnull align 8)",
        attrs1("nounwind"),
        EFFECT_WRITE
      )
    )
    // `nish_spawn` with one or both of the child's streams pointed at a file,
    // and therefore the same conservative answers: the child still runs
    // arbitrary code, the vector is still captured, and `waitpid` still waits.
    // The two paths are read and never retained (`STR_NOCAP`); an empty one
    // means "inherit that stream", which is a value and not a null, so both
    // stay `nonnull`.
    this.add(
      new RuntimeFunction(
        "nish_spawn_to",
        `declare noundef i32 @nish_spawn_to(%struct.nish_array* noundef nonnull align 8, ${STR_NOCAP}, ${STR_NOCAP})`,
        attrs1("nounwind"),
        EFFECT_WRITE
      )
    )
    // WP34 N12. `nish_spawn` without its wait: the child runs arbitrary code
    // beside this one (`EFFECT_WRITE`) and the vector is captured, as above,
    // but nothing waits, so `willreturn` holds here where it does not there.
    this.add(
      plain(
        "nish_spawn_child",
        "declare noundef i32 @nish_spawn_child(%struct.nish_array* noundef nonnull align 8)",
        EFFECT_WRITE
      )
    )
    // `nish_spawn` with the three streams on pipes, and its conservative
    // answers: the vector is captured, the child runs anything, and `waitpid`
    // waits. `stdin` is only read. The two output headers are written as
    // `nish_array_grow` writes a pushed array's, into a fresh arena block, and
    // neither is retained, so both are `nocapture` as that call's is.
    this.add(
      new RuntimeFunction(
        "nish_spawn_piped",
        `declare noundef i32 @nish_spawn_piped(%struct.nish_array* noundef nonnull align 8, ${NET_BUFFER} readonly, ${NET_BUFFER}, ${NET_BUFFER})`,
        attrs1("nounwind"),
        EFFECT_WRITE
      )
    )
    // The same run with a deadline in milliseconds, a negative one none: the
    // same answers for the same reasons, and `nish_spawn_piped` is this with -1.
    this.add(
      new RuntimeFunction(
        "nish_spawn_piped_within",
        `declare noundef i32 @nish_spawn_piped_within(%struct.nish_array* noundef nonnull align 8, ${NET_BUFFER} readonly, ${NET_BUFFER}, ${NET_BUFFER}, i32 noundef)`,
        attrs1("nounwind"),
        EFFECT_WRITE
      )
    )
    // `nish_spawn_child` with descriptors handed to the child. The vector is
    // captured as there; the descriptor array is only read and kept by nothing.
    this.add(
      plain(
        "nish_spawn_with_fds",
        `declare noundef i32 @nish_spawn_with_fds(%struct.nish_array* noundef nonnull align 8, ${NET_BUFFER} readonly)`,
        EFFECT_WRITE
      )
    )
    // One `kill(2)`. A signal is external state, so the call writes, and two
    // of them never fold into one; a program that signals itself with 9 or 15
    // never sees the call return, so no `willreturn`.
    this.add(
      mayNotReturn("nish_kill", "declare noundef i32 @nish_kill(i32 noundef, i32 noundef)", EFFECT_WRITE)
    )
    // A fresh two-element `i32[]` per call, so `noalias` and `nonnull`. Without
    // `WNOHANG` the call waits for a child that may never exit, so no
    // `willreturn`; it reaps the child, which no later call can undo.
    this.add(
      mayNotReturn(
        "nish_wait_pid",
        "declare noalias noundef nonnull align 8 %struct.nish_array* @nish_wait_pid(i32 noundef, i32 noundef)",
        EFFECT_WRITE
      )
    )
    // A fresh `string[]` per call, so `noalias`, and null when the directory
    // cannot be read, so no `nonnull`. `EFFECT_WRITE` because it allocates (the
    // arena moves) and because the directory is not memory LLVM tracks: two
    // listings either side of a `mkdirSync` must not fold into one.
    // `willreturn` is a fact rather than a hope: the loop runs once per entry
    // and a directory has finitely many. The path is read and never retained.
    this.add(
      plain(
        "nish_readdir",
        `declare noalias align 8 %struct.nish_array* @nish_readdir(${STR_NOCAP})`,
        EFFECT_WRITE
      )
    )
    // `readdirSync`: the same listing through an out-pointer, the
    // `opendir` errno answered beside it.
    this.add(
      plain(
        "nish_readdir_list",
        `declare noundef i32 @nish_readdir_list(${STR_NOCAP}, %struct.nish_array** noundef nonnull nocapture writeonly)`,
        EFFECT_WRITE
      )
    )
    // The clock is not memory either, and that is the whole reason this is not
    // `readnone`: two reads with work between them are two different answers,
    // and a `readnone` pair would fold into one and measure zero. `willreturn`
    // holds — one `clock_gettime` and some arithmetic — and there is nothing to
    // capture, so the only argument-free entry here needs no parameter facts.
    this.add(plain("nish_monotonic_nanos", "declare i64 @nish_monotonic_nanos()", EFFECT_WRITE))
    // `wallClockNanos`, the same call on `CLOCK_REALTIME`, for the same reasons.
    this.add(plain("nish_wall_clock_nanos", "declare i64 @nish_wall_clock_nanos()", EFFECT_WRITE))
    // WP19 R1: the environment, so a self-hosted driver can honour `CC` before
    // it spawns `scripts/build.sh` the way stage0's preflight does.
    // `EFFECT_WRITE` and no `readnone`, for two reasons that each suffice: the
    // call allocates, so it moves the arena, and `environ` is not memory LLVM
    // is tracking, so two reads either side of a `spawnSync` must not fold
    // into one. `noalias` is a fact here where it is not on `nish_platform`:
    // every call answers a fresh arena string rather than the same constant.
    // The name is read and never retained (`STR_NOCAP`), and the result may be
    // null, so no `nonnull`.
    this.add(
      plain("nish_getenv", `declare noalias noundef align 8 i8* @nish_getenv(${STR_NOCAP})`, EFFECT_WRITE)
    )
    // WP19 §5a item 4: `realpathSync`. The same shape as `nish_getenv` above
    // and for the same reasons — it allocates, so it moves the arena;
    // `noalias` because every call answers a fresh arena string; the path is
    // read and never retained; the answer may be null, so no `nonnull`. The
    // filesystem it reads is not memory LLVM tracks either, so `EFFECT_WRITE`
    // is what stops a resolution folding across a `mkdirSync` that could
    // create the component being resolved.
    this.add(
      plain("nish_realpath", `declare noalias noundef align 8 i8* @nish_realpath(${STR_NOCAP})`, EFFECT_WRITE)
    )
    // `realpathSync`: the same resolution through an out-pointer, the
    // `realpath` errno answered beside it.
    this.add(
      plain(
        "nish_realpath_into",
        `declare noundef i32 @nish_realpath_into(${STR_NOCAP}, i8** noundef nonnull nocapture writeonly)`,
        EFFECT_WRITE
      )
    )
    // `readBytesSync`: `nish_read_file`'s shape, the fresh header through
    // the out-pointer, null with an errno. Not `willreturn`, for the FIFO
    // `nish_read_file` can block on.
    this.add(
      mayNotReturn(
        "nish_read_bytes",
        `declare noundef i32 @nish_read_bytes(${STR_NOCAP}, %struct.nish_array** noundef nonnull nocapture writeonly)`,
        EFFECT_WRITE
      )
    )
    // WP44, runtime/runtime-os.c: a regular file a window at a time. Each is a
    // write, as every file builtin is: the descriptor table and the file are
    // kernel state, so two `fileReadAt`s never fold into one. None is
    // `willreturn`, for `nish_read_bytes`'s reason: a file on a network or
    // FUSE file system can block as long as it likes, and so can its `close`.
    // The window is `nocapture`, written and never kept; nothing allocates.
    this.add(
      mayNotReturn("nish_file_open", `declare noundef i32 @nish_file_open(${STR_NOCAP})`, EFFECT_WRITE)
    )
    this.add(
      mayNotReturn(
        "nish_file_read_at",
        `declare noundef i32 @nish_file_read_at(i32 noundef, ${NET_BUFFER}, i64 noundef, i64 noundef, i64 noundef)`,
        EFFECT_WRITE
      )
    )
    this.add(mayNotReturn("nish_file_size", "declare noundef i64 @nish_file_size(i32 noundef)", EFFECT_WRITE))
    this.add(
      mayNotReturn(
        "nish_file_open_no_links",
        `declare noundef i32 @nish_file_open_no_links(${STR_NOCAP})`,
        EFFECT_WRITE
      )
    )
    this.add(
      mayNotReturn(
        "nish_file_mtime",
        "declare noundef i32 @nish_file_mtime(i32 noundef, double* noundef nonnull nocapture writeonly)",
        EFFECT_WRITE
      )
    )
    this.add(
      mayNotReturn("nish_file_close", "declare noundef i32 @nish_file_close(i32 noundef)", EFFECT_WRITE)
    )
    // WP34 N3, runtime/runtime-host.c. The wall clock is `nish_monotonic_nanos`'s
    // case exactly: not memory, so not `readnone`, or two reads around a
    // piece of work would fold into one; and `willreturn`, one `clock_gettime`.
    this.add(plain("nish_date_now", "declare double @nish_date_now()", EFFECT_WRITE))
    // Writes every byte of the array it is handed and keeps nothing of it, so
    // `nocapture` without `readonly`, and answers 0 or a positive errno, which
    // the builtin makes its `Result`. Not `willreturn`: `getrandom` blocks
    // until the kernel's pool is first seeded.
    this.add(
      new RuntimeFunction(
        "nish_random_fill",
        "declare i32 @nish_random_fill(%struct.nish_array* noundef nonnull align 8 nocapture)",
        attrs1("nounwind"),
        EFFECT_WRITE
      )
    )
    // #385, runtime.c. `nish_random_fill`'s shape: writes every byte of the
    // array and keeps nothing of it, so `nocapture` without `readonly`; and
    // `willreturn`, unlike it, because the loop is bounded by `len` and makes
    // no system call. Its stores are `volatile`, and nothing here may let LLVM
    // treat the call as one it can drop: no `memory(argmem: write)`, which
    // would make it a dead store wherever the array is not read again, and
    // that is every call. A call that may write memory is never deleted,
    // `willreturn` or not.
    this.add(
      plain(
        "nish_wipe",
        "declare void @nish_wipe(%struct.nish_array* noundef nonnull align 8 nocapture)",
        EFFECT_WRITE
      )
    )
    // One `stat`, `nish_is_dir`'s shape and for its reasons: the file system is
    // not memory LLVM tracks, so two reads either side of a `writeFileSync`
    // must not fold, and a failed `stat` stores `errno`.
    this.add(plain("nish_stat_mtime", `declare double @nish_stat_mtime(${STR_NOCAP})`, EFFECT_WRITE))
    // `statMtimeSync`: the same `stat` through an out-pointer, its errno
    // answered beside it.
    this.add(
      plain(
        "nish_stat_mtime_into",
        `declare noundef i32 @nish_stat_mtime_into(${STR_NOCAP}, double* noundef nonnull nocapture writeonly)`,
        EFFECT_WRITE
      )
    )
    // #386, runtime-host.c (RT-9): `nish_stat_mtime`'s shape and for its
    // reasons. `lstat` and `access` read the file system, which is not memory
    // LLVM tracks, and a failure stores `errno`, so neither may fold across a
    // `writeFileSync`. `geteuid` cannot fail, but it is a system call whose
    // answer a caller compares with the file system's, and it costs nothing to
    // order it with them.
    this.add(plain("nish_lstat_owner_mode", `declare i64 @nish_lstat_owner_mode(${STR_NOCAP})`, EFFECT_WRITE))
    // `lstatOwnerModeSync`: the same `lstat` through an out-pointer, its
    // errno answered beside it.
    this.add(
      plain(
        "nish_lstat_owner_mode_into",
        `declare noundef i32 @nish_lstat_owner_mode_into(${STR_NOCAP}, i64* noundef nonnull nocapture writeonly)`,
        EFFECT_WRITE
      )
    )
    this.add(plain("nish_euid", "declare i64 @nish_euid()", EFFECT_WRITE))
    this.add(
      plain("nish_is_executable", `declare zeroext i1 @nish_is_executable(${STR_NOCAP})`, EFFECT_WRITE)
    )
    // Changes the process's signal mask and dispositions once, and answers
    // the same descriptor after: a write, and `willreturn`.
    this.add(plain("nish_signal_fd", "declare noundef i32 @nish_signal_fd()", EFFECT_WRITE))
    // Blocks until a signal arrives, which may be never: no `willreturn`.
    this.add(
      new RuntimeFunction(
        "nish_read_signal",
        "declare noundef i32 @nish_read_signal(i32 noundef)",
        attrs1("nounwind"),
        EFFECT_WRITE
      )
    )
    // `nish:term`, runtime/runtime-term.c. Each is a write: stdin's queue and
    // the terminal's mode are kernel state, so no two calls fold into one.
    // `waitStdin` may wait forever, `setRawMode(true)` waits for the
    // terminal's output to drain (`TCSAFLUSH`), and `readStdin`'s `read`
    // follows a readiness check that a second reader of the same terminal can
    // race, so those three get `nounwind` alone, and so does
    // `setTerminalRestore`, which spins on the lock a Ctrl-Z handler holds
    // through the stop. `isTerminal` is one `isatty` and `terminalSize` at
    // most two `ioctl`s and a fresh two-element `i32[]` (the shape `waitPid`
    // answers), so both return.
    this.add(
      mayNotReturn(
        "nish_read_stdin",
        `declare noundef i32 @nish_read_stdin(${NET_BUFFER}, i64 noundef, i64 noundef)`,
        EFFECT_WRITE
      )
    )
    this.add(
      mayNotReturn("nish_wait_stdin", "declare zeroext i1 @nish_wait_stdin(i32 noundef)", EFFECT_WRITE)
    )
    this.add(plain("nish_is_terminal", "declare zeroext i1 @nish_is_terminal(i32 noundef)", EFFECT_WRITE))
    this.add(
      plain(
        "nish_terminal_size",
        "declare noalias noundef nonnull align 8 %struct.nish_array* @nish_terminal_size()",
        EFFECT_WRITE
      )
    )
    this.add(
      mayNotReturn(
        "nish_set_raw_mode",
        "declare noundef i32 @nish_set_raw_mode(i1 noundef zeroext)",
        EFFECT_WRITE
      )
    )
    this.add(
      mayNotReturn(
        "nish_set_terminal_restore",
        `declare noundef i32 @nish_set_terminal_restore(${STR_NOCAP})`,
        EFFECT_WRITE
      )
    )
    // WP34 N5, runtime/runtime-net.c, `nish:net`. Every one is a write: each
    // changes the kernel's state of a socket, which is not memory LLVM
    // tracks, so two calls must never fold into one, and the ones handed a
    // `u8[]` write or read its bytes. Each keeps nothing of an argument, so
    // every pointer is `nocapture`. `willreturn` goes only where no call can
    // wait: `netAddress` makes no system call, and `getsockname`, `socket`,
    // `bind`, `listen` and `shutdown` never block. `accept`, `recv` and
    // `send` block on a blocking socket, which a descriptor the program
    // inherited can be, and `close` can linger on one, so those four get
    // `nounwind` alone. A written array loses `readonly`; `netWrite`'s keeps it.
    this.add(
      plain(
        "nish_net_address",
        `declare noundef i32 @nish_net_address(${NET_BUFFER}, ${STR_NOCAP}, i32 noundef)`,
        EFFECT_WRITE
      )
    )
    this.add(
      plain("nish_net_local_port", "declare noundef i32 @nish_net_local_port(i32 noundef)", EFFECT_WRITE)
    )
    this.add(
      plain(
        "nish_tcp_listen",
        `declare noundef i32 @nish_tcp_listen(${STR_NOCAP}, i32 noundef, i32 noundef)`,
        EFFECT_WRITE
      )
    )
    this.add(
      plain(
        "nish_tcp_listen_flags",
        `declare noundef i32 @nish_tcp_listen_flags(${STR_NOCAP}, i32 noundef, i32 noundef, i32 noundef)`,
        EFFECT_WRITE
      )
    )
    this.add(
      new RuntimeFunction(
        "nish_tcp_accept",
        `declare noundef i32 @nish_tcp_accept(i32 noundef, ${NET_BUFFER})`,
        attrs1("nounwind"),
        EFFECT_WRITE
      )
    )
    this.add(
      new RuntimeFunction(
        "nish_net_read",
        `declare noundef i32 @nish_net_read(i32 noundef, ${NET_BUFFER}, i64 noundef, i64 noundef)`,
        attrs1("nounwind"),
        EFFECT_WRITE
      )
    )
    this.add(
      new RuntimeFunction(
        "nish_net_write",
        `declare noundef i32 @nish_net_write(i32 noundef, ${NET_BUFFER} readonly, i64 noundef, i64 noundef)`,
        attrs1("nounwind"),
        EFFECT_WRITE
      )
    )
    // `netWrite2`: both buffers in one `sendmsg`, each range checked by the call.
    this.add(
      new RuntimeFunction(
        "nish_net_write2",
        `declare noundef i32 @nish_net_write2(i32 noundef, ${NET_BUFFER} readonly, i64 noundef, i64 noundef, ${NET_BUFFER} readonly, i64 noundef, i64 noundef)`,
        attrs1("nounwind"),
        EFFECT_WRITE
      )
    )
    this.add(
      plain(
        "nish_net_shutdown",
        "declare noundef i32 @nish_net_shutdown(i32 noundef, i32 noundef)",
        EFFECT_WRITE
      )
    )
    // `netSetOption`: one `setsockopt`, which never waits.
    this.add(
      plain(
        "nish_net_set_option",
        "declare noundef i32 @nish_net_set_option(i32 noundef, i32 noundef, i32 noundef)",
        EFFECT_WRITE
      )
    )
    // `netMss`: a `getpeername` and up to two `getsockopt`s, none of which
    // waits. A write, as `netLocalPort` is, because the kernel changes the
    // answer between two calls.
    this.add(plain("nish_net_mss", "declare noundef i32 @nish_net_mss(i32 noundef)", EFFECT_WRITE))
    this.add(
      new RuntimeFunction(
        "nish_net_close",
        "declare noundef i32 @nish_net_close(i32 noundef)",
        attrs1("nounwind"),
        EFFECT_WRITE
      )
    )
    // The client half. `tcpConnect` makes a non-blocking socket and starts a
    // `connect`, which on such a socket never waits, and `connectResult` is
    // one `getsockopt`: both are `willreturn` as `tcpListen` is. The address
    // is only read, so it keeps `readonly`.
    this.add(
      plain("nish_tcp_connect", `declare noundef i32 @nish_tcp_connect(${NET_BUFFER} readonly)`, EFFECT_WRITE)
    )
    this.add(
      plain("nish_connect_result", "declare noundef i32 @nish_connect_result(i32 noundef)", EFFECT_WRITE)
    )
    // UDP. `udpBind` makes a socket, sets options and binds, none of which
    // waits, so it is `willreturn` as `tcpListen` is. `sendmsg` and `recvmsg`
    // wait on a blocking socket, as `send` and `recv` do, so the other two are
    // `nounwind` alone. `udpSendTo` only reads its buffer and its address;
    // `udpRecvFrom` writes its buffer, `from` and `meta`.
    this.add(
      plain(
        "nish_udp_bind",
        `declare noundef i32 @nish_udp_bind(${STR_NOCAP}, i32 noundef, i32 noundef)`,
        EFFECT_WRITE
      )
    )
    this.add(
      new RuntimeFunction(
        "nish_udp_send_to",
        `declare noundef i32 @nish_udp_send_to(i32 noundef, ${NET_BUFFER} readonly, i64 noundef, i64 noundef, ${NET_BUFFER} readonly, i32 noundef, i32 noundef)`,
        attrs1("nounwind"),
        EFFECT_WRITE
      )
    )
    this.add(
      new RuntimeFunction(
        "nish_udp_recv_from",
        `declare noundef i32 @nish_udp_recv_from(i32 noundef, ${NET_BUFFER}, i64 noundef, i64 noundef, ${NET_BUFFER}, ${NET_BUFFER})`,
        attrs1("nounwind"),
        EFFECT_WRITE
      )
    )
    // The batch calls: `sendmmsg` / `recvmmsg` on Linux, one `sendmsg` /
    // `recvmsg` a message on Darwin. Their `i32` is a count or a negative
    // errno, which the call site makes a `Result`.
    this.add(
      new RuntimeFunction(
        "nish_udp_send_batch",
        `declare noundef i32 @nish_udp_send_batch(i32 noundef, ${NET_BUFFER} readonly, ${NET_BUFFER} readonly, ${NET_BUFFER} readonly, ${NET_BUFFER} readonly, ${NET_BUFFER} readonly, ${NET_BUFFER} readonly, ${NET_BUFFER} readonly, i32 noundef)`,
        attrs1("nounwind"),
        EFFECT_WRITE
      )
    )
    this.add(
      new RuntimeFunction(
        "nish_udp_recv_batch",
        `declare noundef i32 @nish_udp_recv_batch(i32 noundef, ${NET_BUFFER}, i32 noundef, i32 noundef, ${NET_BUFFER}, ${NET_BUFFER})`,
        attrs1("nounwind"),
        EFFECT_WRITE
      )
    )
    // The readiness loop. `epoll_create1` / `kqueue` and `epoll_ctl` /
    // `kevent` with no events to wait for never block, so the four that make
    // a loop or change what it watches are `willreturn` as `tcpListen` is.
    // `pollWait` waits for as long as its timeout says, forever for a
    // negative one, so it is `nounwind` alone; it writes `ready`, which
    // therefore loses `readonly`.
    this.add(plain("nish_poll_create", "declare noundef i32 @nish_poll_create()", EFFECT_WRITE))
    // `netRingState` reads what the first ring listen decided, which a later
    // `tcpListenFlags` changes, so it is a write as `netLocalPort` is: never
    // hoisted or merged across a listen.
    this.add(plain("nish_net_ring_state", "declare noundef i32 @nish_net_ring_state()", EFFECT_WRITE))
    this.add(
      plain(
        "nish_poll_add",
        "declare noundef i32 @nish_poll_add(i32 noundef, i32 noundef, i32 noundef, i32 noundef)",
        EFFECT_WRITE
      )
    )
    this.add(
      plain(
        "nish_poll_modify",
        "declare noundef i32 @nish_poll_modify(i32 noundef, i32 noundef, i32 noundef, i32 noundef)",
        EFFECT_WRITE
      )
    )
    this.add(
      plain(
        "nish_poll_remove",
        "declare noundef i32 @nish_poll_remove(i32 noundef, i32 noundef)",
        EFFECT_WRITE
      )
    )
    this.add(
      new RuntimeFunction(
        "nish_poll_wait",
        `declare noundef i32 @nish_poll_wait(i32 noundef, ${NET_BUFFER}, i32 noundef)`,
        attrs1("nounwind"),
        EFFECT_WRITE
      )
    )
    // `pollWaitBatch` waits as `pollWait` does, and then up to `maxWaitMs`
    // more for a batch, so it is `nounwind` alone and writes `ready` too.
    this.add(
      new RuntimeFunction(
        "nish_poll_wait_batch",
        `declare noundef i32 @nish_poll_wait_batch(i32 noundef, ${NET_BUFFER}, i32 noundef, i32 noundef, i32 noundef)`,
        attrs1("nounwind"),
        EFFECT_WRITE
      )
    )
    // `pollWaitBatchUs` is the same wait with its window in microseconds.
    this.add(
      new RuntimeFunction(
        "nish_poll_wait_batch_us",
        `declare noundef i32 @nish_poll_wait_batch_us(i32 noundef, ${NET_BUFFER}, i32 noundef, i32 noundef, i32 noundef)`,
        attrs1("nounwind"),
        EFFECT_WRITE
      )
    )
    // The Unix-domain calls. Listening, connecting and the pair never wait
    // (the connect is non-blocking, as `tcpConnect`'s is); the accept is
    // `nounwind` alone, as `tcpAccept` is.
    this.add(
      plain(
        "nish_unix_listen",
        `declare noundef i32 @nish_unix_listen(${STR_NOCAP}, i32 noundef, i32 noundef)`,
        EFFECT_WRITE
      )
    )
    this.add(
      plain(
        "nish_unix_listen_mode",
        `declare noundef i32 @nish_unix_listen_mode(${STR_NOCAP}, i32 noundef, i32 noundef, i32 noundef)`,
        EFFECT_WRITE
      )
    )
    this.add(plain("nish_unix_connect", `declare noundef i32 @nish_unix_connect(${STR_NOCAP})`, EFFECT_WRITE))
    this.add(
      new RuntimeFunction(
        "nish_unix_accept",
        "declare noundef i32 @nish_unix_accept(i32 noundef)",
        attrs1("nounwind"),
        EFFECT_WRITE
      )
    )
    this.add(
      plain(
        "nish_unix_socket_pair",
        `declare noundef i32 @nish_unix_socket_pair(i32 noundef, ${NET_BUFFER})`,
        EFFECT_WRITE
      )
    )
    // A descriptor passed over a Unix socket and the peer it came from. Both
    // transfers may block on the peer, as `nish_net_read` does, so neither is
    // `willreturn`; the credentials are one `getsockopt` and never wait.
    this.add(
      new RuntimeFunction(
        "nish_send_fd",
        `declare noundef i32 @nish_send_fd(i32 noundef, i32 noundef, ${NET_BUFFER} readonly, i64 noundef, i64 noundef)`,
        attrs1("nounwind"),
        EFFECT_WRITE
      )
    )
    this.add(
      new RuntimeFunction(
        "nish_recv_fd",
        `declare noundef i32 @nish_recv_fd(i32 noundef, ${NET_BUFFER}, i64 noundef, i64 noundef, ${NET_BUFFER})`,
        attrs1("nounwind"),
        EFFECT_WRITE
      )
    )
    this.add(
      plain(
        "nish_peer_credentials",
        `declare noundef i32 @nish_peer_credentials(i32 noundef, ${NET_BUFFER})`,
        EFFECT_WRITE
      )
    )
    // WP14 §7a: what machine this is. `--target host` composes its triple from
    // the two. Each answers the address of a string in the runtime's own
    // constant data, decided when `runtime.c` was compiled — a cross build
    // compiles the runtime for the target — so nothing is allocated and
    // nothing is read, which is what makes `readnone` a fact and lets two
    // reads in one function fold into one. Deliberately *not* `noalias`: every
    // call answers the same pointer, and `noalias` promises the opposite.
    this.add(
      new RuntimeFunction(
        "nish_platform",
        "declare noundef nonnull align 8 i8* @nish_platform()",
        attrs3("nounwind", "willreturn", "readnone"),
        EFFECT_NONE
      )
    )
    this.add(
      new RuntimeFunction(
        "nish_arch",
        "declare noundef nonnull align 8 i8* @nish_arch()",
        attrs3("nounwind", "willreturn", "readnone"),
        EFFECT_NONE
      )
    )
    // WP4: arrays. `nish_array_grow` doubles `cap` (4 when 0) and moves the
    // elements into fresh arena storage; `len` is untouched. It stores to the
    // header it is handed, but its only caller is `push`, and `FactCollector`
    // counts that store at the `push`, where it can tell a shared array from the
    // function's own stack one. What is left is the fresh storage: an allocation.
    this.addWrites(
      WRITES_ALLOC,
      plain(
        "nish_array_grow",
        "declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef)",
        EFFECT_WRITE
      )
    )
    // Host entry (WP8): header + `len` uninitialised elements, `len == cap`. Compiled code
    // never calls it (literals and `new Array` use the inline allocator); the wasm loader and
    // C hosts do, so it is part of the declared ABI and of nish.h. Not
    // `willreturn`: a length past 2^31 - 1, or a block that overflows, both
    // decided by the caller's input, exits as an allocation failure does (RT-7).
    this.addWrites(
      WRITES_ALLOC,
      mayNotReturn(
        "nish_alloc_array",
        "declare noalias noundef nonnull align 8 %struct.nish_array* @nish_alloc_array(i64 noundef, i64 noundef)",
        EFFECT_WRITE
      )
    )
    // `panic(message)`, `r.expect(message)` and a failed range entry: the
    // message and a newline on stderr, then `_exit(1)`. Like every panic it
    // claims the process first, so only the first panicking thread prints.
    const panic = new RuntimeFunction(
      "nish_panic",
      `declare void @nish_panic(${STR_NOCAP})`,
      attrs3("nounwind", "noreturn", "cold"),
      EFFECT_WRITE
    )
    panic.noreturn = true
    this.addWrites(WRITES_PANIC, panic)
    // WP67 S4: `r.expect(message)` on an error with a text or an `Error`:
    // the message, the error and each cause, written in pieces from the
    // stack, then `exit(1)`. The text, the head link and `Failure`'s class
    // tag may each be null.
    const panicChain = new RuntimeFunction(
      "nish_panic_chain",
      `declare void @nish_panic_chain(${STR_NOCAP}, i8* readonly nocapture, i8* readonly nocapture, i8* readonly nocapture)`,
      attrs3("nounwind", "noreturn", "cold"),
      EFFECT_WRITE
    )
    panicChain.noreturn = true
    this.addWrites(WRITES_PANIC, panicChain)
    // Bounds-check failure: prints "index out of range: <idx> >= <len>" and exits 1.
    const panicIndex = new RuntimeFunction(
      "nish_panic_index",
      "declare void @nish_panic_index(i64 noundef, i64 noundef)",
      attrs3("nounwind", "noreturn", "cold"),
      EFFECT_WRITE
    )
    panicIndex.noreturn = true
    this.addWrites(WRITES_PANIC, panicIndex)
    // `slice` range-check failure (WP15 section 4): prints "slice out of range:
    // [<start>, <end>) of length <len>" and exits 1. Its own symbol rather than
    // `nish_panic_index` because a reversed pair is as common a mistake as an
    // end past the string, and "i >= len" describes neither.
    const panicSlice = new RuntimeFunction(
      "nish_panic_slice",
      "declare void @nish_panic_slice(i64 noundef, i64 noundef, i64 noundef)",
      attrs3("nounwind", "noreturn", "cold"),
      EFFECT_WRITE
    )
    panicSlice.noreturn = true
    this.addWrites(WRITES_PANIC, panicSlice)
    // Division failure: "attempt to divide by zero" (true) or "... with overflow" (false), exit 1.
    const panicDiv = new RuntimeFunction(
      "nish_panic_div",
      "declare void @nish_panic_div(i1 noundef zeroext)",
      attrs3("nounwind", "noreturn", "cold"),
      EFFECT_WRITE
    )
    panicDiv.noreturn = true
    this.addWrites(WRITES_PANIC, panicDiv)
    // Checked signed arithmetic: "attempt to add with overflow" (0), subtract
    // (1), multiply (2) or negate (3), exit 1. The same shape and attributes
    // as the division panic, because it is the same kind of failed check.
    //
    // `extern_weak`, unlike every other entry, because signed `+` is in
    // programs that never needed a runtime: `examples/add.ts` links into a
    // freestanding wasm module with nothing beside it. There an undefined weak
    // function is a stub wasm-ld writes that traps, which is what
    // runtime-wasm.c's definition does too; everywhere a runtime is linked its
    // definition is the one called. The `unreachable` after the call keeps the
    // path ending either way.
    const panicOverflow = new RuntimeFunction(
      "nish_panic_overflow",
      "declare extern_weak void @nish_panic_overflow(i32 noundef)",
      attrs3("nounwind", "noreturn", "cold"),
      EFFECT_WRITE
    )
    panicOverflow.noreturn = true
    this.addWrites(WRITES_PANIC, panicOverflow)
    // WP29 P1, runtime/runtime-parallel.c: how a `parallelMapInto` or a
    // `parallelReduce` becomes several threads (`src/features/parallel/emit.ts`). It
    // calls `body(lo, hi, ctx)` once per chunk, so it does whatever the body
    // does: a shared write, which is the chunk loop's own `dst[i]`, and not
    // `willreturn`, because neither `pthread_join` nor an arbitrary body is
    // known to return. `nounwind` holds: nothing in the language unwinds.
    this.add(
      new RuntimeFunction(
        "nish_parallel_range",
        "declare void @nish_parallel_range(void (i64, i64, i8*)* noundef nonnull, i8* noundef, i64 noundef, i64 noundef)",
        attrs1("nounwind"),
        EFFECT_WRITE
      )
    )
    // WP29 P2: a scope's tasks. `nish_scope_spawn` files one — it copies the
    // payload and keeps the task until its scope joins, which is a shared
    // write — and `nish_scope_join` runs every task filed under a scope, each
    // on a thread of its own, joins them, and makes each task's store: so it
    // does whatever the tasks and their stores do, and is not `willreturn`.
    this.add(
      new RuntimeFunction(
        "nish_scope_spawn",
        "declare void @nish_scope_spawn(i8* noundef nonnull, void (i8*)* noundef nonnull, void (i8*)* noundef nonnull, i8* noundef nonnull, i64 noundef)",
        attrs1("nounwind"),
        EFFECT_WRITE
      )
    )
    this.add(
      new RuntimeFunction(
        "nish_scope_join",
        "declare void @nish_scope_join(i8* noundef nonnull)",
        attrs1("nounwind"),
        EFFECT_WRITE
      )
    )
    // A sized scope's own `join()` (std/threads.ts): the same join, answering
    // 0 or the positive errno of a thread it could not start, in which case no
    // task ran and none was stored.
    this.add(
      new RuntimeFunction(
        "nish_scope_try_join",
        "declare i32 @nish_scope_try_join(i8* noundef nonnull)",
        attrs1("nounwind"),
        EFFECT_WRITE
      )
    )
    // WP29 P3: a lock's contended path (runtime/runtime-parallel.c). The lock
    // word is taken inline and this runs only when it was held: it waits, so it
    // is not `willreturn`, and it takes the word itself, a write LLVM must not
    // move a guarded access across. The word is the one shared write the
    // language admits in a task, and only through `lock()` (`src/features/parallel/parallel.ts`,
    // R6), so it is not a shared write a task's rules would refuse.
    this.addWrites(
      WRITES_NOTHING,
      new RuntimeFunction(
        "nish_mutex_wait",
        "declare void @nish_mutex_wait(i32* noundef nonnull)",
        attrs1("nounwind"),
        EFFECT_WRITE
      )
    )
    // WP29 P3: a channel of scalars (runtime/runtime-parallel.c). Each takes
    // the address of the channel's `state` word, which it may set, and keeps
    // a buffer outside every arena behind it. A send or a receive is the
    // shared write the language admits in a task beside a guarded store
    // (R6), so none is a shared write a task's rules would refuse. The
    // receive waits, and the send and the count take the channel's lock, so
    // none is `willreturn`.
    this.addWrites(
      WRITES_NOTHING,
      new RuntimeFunction(
        "nish_channel_send",
        "declare void @nish_channel_send(i64* noundef nonnull, i64 noundef)",
        attrs1("nounwind"),
        EFFECT_WRITE
      )
    )
    this.addWrites(
      WRITES_NOTHING,
      new RuntimeFunction(
        "nish_channel_count",
        "declare void @nish_channel_count(i64* noundef nonnull, i64 noundef)",
        attrs1("nounwind"),
        EFFECT_WRITE
      )
    )
    this.addWrites(
      WRITES_NOTHING,
      new RuntimeFunction(
        "nish_channel_receive",
        "declare noundef i32 @nish_channel_receive(i64* noundef nonnull, i64* noundef nonnull)",
        attrs1("nounwind"),
        EFFECT_WRITE
      )
    )
    // Copy at join (runtime/runtime-cross.c): a string or a scalar array a
    // task or a chunk answers, or a channel carries, leaves the arena that made
    // it through `nish_cross_out` and enters the taker's through
    // `nish_cross_in`, which copies or adopts the block between; a region's
    // chunks pack theirs into transfer blocks as they keep them, under the
    // state `nish_cross_begin` pushes and `nish_cross_end` pops, and
    // `nish_cross_adopt` links the blocks into the caller's arena, or copies
    // the few elements they hold into it and repoints the region's array. Each
    // allocates, or frees, or moves the arena, or the thread's transfer state,
    // so LLVM must not move them; but only the compiler calls them, on
    // the value a task, a chunk, a channel or a guard is already moving, so none
    // is a shared write a task's rules would refuse. None waits; the guard's
    // store takes a lock of its own for the moment it holds it.
    this.addWrites(
      WRITES_NOTHING,
      new RuntimeFunction(
        "nish_cross_out",
        "declare i8* @nish_cross_out(i8* noundef, i64 noundef, i64 noundef)",
        attrs1("nounwind"),
        EFFECT_WRITE
      )
    )
    this.addWrites(
      WRITES_NOTHING,
      new RuntimeFunction(
        "nish_cross_send",
        "declare noundef nonnull i8* @nish_cross_send(i8* noundef nonnull)",
        attrs1("nounwind"),
        EFFECT_WRITE
      )
    )
    this.addWrites(
      WRITES_NOTHING,
      new RuntimeFunction(
        "nish_cross_in",
        "declare i8* @nish_cross_in(i8* noundef, i64 noundef)",
        attrs1("nounwind"),
        EFFECT_WRITE
      )
    )
    this.addWrites(
      WRITES_NOTHING,
      new RuntimeFunction(
        "nish_cross_keep",
        "declare i8* @nish_cross_keep(i8* noundef, i64 noundef, i64 noundef)",
        attrs1("nounwind"),
        EFFECT_WRITE
      )
    )
    this.addWrites(
      WRITES_NOTHING,
      new RuntimeFunction(
        "nish_cross_begin",
        "declare void @nish_cross_begin(i8* noundef nonnull, i8** noundef)",
        attrs1("nounwind"),
        EFFECT_WRITE
      )
    )
    this.addWrites(
      WRITES_NOTHING,
      new RuntimeFunction(
        "nish_cross_end",
        "declare void @nish_cross_end(i8* noundef nonnull)",
        attrs1("nounwind"),
        EFFECT_WRITE
      )
    )
    this.addWrites(
      WRITES_NOTHING,
      new RuntimeFunction(
        "nish_cross_adopt",
        "declare void @nish_cross_adopt(i8* noundef, i8* noundef nonnull, i64 noundef)",
        attrs1("nounwind"),
        EFFECT_WRITE
      )
    )
    this.addWrites(
      WRITES_NOTHING,
      new RuntimeFunction(
        "nish_guard_keep",
        "declare noundef i8* @nish_guard_keep(i8* noundef, i8* noundef)",
        attrs1("nounwind"),
        EFFECT_WRITE
      )
    )
    // The partitioner's own question, declared because it is part of the ABI
    // nish.h publishes. It caches the answer in a word of its own, which no
    // program can observe.
    this.addWrites(
      WRITES_NOTHING,
      plain("nish_cpu_count", "declare noundef i64 @nish_cpu_count()", EFFECT_WRITE)
    )
    // WP34 N12, runtime-os.c: the reading `nish_cpu_count` caches, made on
    // every call so that `availableParallelism` sees an affinity mask or a
    // cgroup quota changed since, and the bytes of physical memory. Each reads
    // the host and stores nothing a program can observe; `EFFECT_WRITE` keeps
    // two reads apart for `nish_monotonic_nanos`'s reason.
    this.addWrites(
      WRITES_NOTHING,
      plain("nish_cpu_online", "declare noundef i64 @nish_cpu_online()", EFFECT_WRITE)
    )
    this.addWrites(
      WRITES_NOTHING,
      plain("nish_total_memory", "declare noundef i64 @nish_total_memory()", EFFECT_WRITE)
    )
    // `setNice`, `setIdlePriority` and `setCpuAffinity`, runtime-os.c: each
    // changes how the kernel schedules the calling thread, which Linux keeps
    // per thread, so a call from a task would move one worker and not the
    // program. A shared write, then, which a task is refused, and two calls
    // never fold into one.
    this.add(plain("nish_set_nice", "declare noundef i32 @nish_set_nice(i32 noundef)", EFFECT_WRITE))
    this.add(plain("nish_set_idle_priority", "declare noundef i32 @nish_set_idle_priority()", EFFECT_WRITE))
    this.add(
      plain("nish_set_cpu_affinity", "declare noundef i32 @nish_set_cpu_affinity(i32 noundef)", EFFECT_WRITE)
    )
    // WP38 S5: AES-GCM on the CPU's AES instructions, runtime-aes.c
    // (`src/features/simd/kernels.ts`). `nish_aes_hw` is `nish_str_index_of_any`'s resolver
    // on its own: the one store it makes is the first call's answer, into a
    // static of its unit that no Nish code can name, which is what
    // `inaccessiblemem` says, and the answer is the same on every call, so to
    // a caller it is a read.
    this.add(
      new RuntimeFunction(
        "nish_aes_hw",
        "declare i32 @nish_aes_hw()",
        attrs3("nounwind", "willreturn", "memory(inaccessiblemem: readwrite)"),
        EFFECT_READ
      )
    )
    // The four kernels read and write only the arrays they are handed, as
    // their contract in nish.h says, and keep nothing of them: `nocapture`.
    // Not `memory(argmem: ...)`, though that is what the contract means:
    // they read and write the elements, which sit behind each header's
    // `data`, a pointer loaded from the argument rather than based on it, and
    // LLVM's `argmem` covers only memory reached from the argument itself.
    // Told `argmem`, it could keep a `dst` element in a register across the
    // call. `willreturn`: every loop is bounded by `length` or `rounds`, and
    // no kernel makes a system call.
    this.add(
      new RuntimeFunction(
        "nish_aes_schedule",
        `declare void @nish_aes_schedule(${AES_ARRAY}, i32 noundef, ${AES_ARRAY})`,
        attrs2("nounwind", "willreturn"),
        EFFECT_WRITE
      )
    )
    this.add(
      new RuntimeFunction(
        "nish_aes_block",
        `declare void @nish_aes_block(${AES_ARRAY}, i32 noundef, ${AES_ARRAY}, ${AES_ARRAY})`,
        attrs2("nounwind", "willreturn"),
        EFFECT_WRITE
      )
    )
    this.add(
      new RuntimeFunction(
        "nish_aes_ctr",
        `declare void @nish_aes_ctr(${AES_ARRAY}, i32 noundef, ${AES_ARRAY}, ${AES_ARRAY}, ${AES_ARRAY}, i32 noundef)`,
        attrs2("nounwind", "willreturn"),
        EFFECT_WRITE
      )
    )
    this.add(
      new RuntimeFunction(
        "nish_aes_ghash",
        `declare void @nish_aes_ghash(${AES_ARRAY}, i64 noundef, i64 noundef, ${AES_ARRAY}, ${AES_ARRAY}, i32 noundef)`,
        attrs2("nounwind", "willreturn"),
        EFFECT_WRITE
      )
    )
    // SHA-256 on the CPU's SHA instructions, runtime-sha256.c
    // (`src/features/simd/kernels.ts`): a resolver of `nish_aes_hw`'s kind, and a kernel
    // that writes `h`'s elements and only reads the others, with the AES
    // kernels' attributes for their reasons.
    this.add(
      new RuntimeFunction(
        "nish_sha256_hw",
        "declare i32 @nish_sha256_hw()",
        attrs3("nounwind", "willreturn", "memory(inaccessiblemem: readwrite)"),
        EFFECT_READ
      )
    )
    this.add(
      new RuntimeFunction(
        "nish_sha256_compress",
        `declare noundef i32 @nish_sha256_compress(${AES_ARRAY}, ${AES_ARRAY}, ${AES_ARRAY}, i32 noundef)`,
        attrs2("nounwind", "willreturn"),
        EFFECT_WRITE
      )
    )
    // WP38 S10: ChaCha20's keystream on AVX2 or NEON, runtime-chacha20.c
    // (`src/features/simd/kernels.ts`): `nish_sha256_hw`'s kind of resolver, and a kernel
    // that writes `state`'s counter and `dst`'s window and reads `src`'s.
    this.add(
      new RuntimeFunction(
        "nish_chacha20_hw",
        "declare i32 @nish_chacha20_hw()",
        attrs3("nounwind", "willreturn", "memory(inaccessiblemem: readwrite)"),
        EFFECT_READ
      )
    )
    this.add(
      new RuntimeFunction(
        "nish_chacha20_xor",
        `declare noundef i32 @nish_chacha20_xor(${AES_ARRAY}, ${AES_ARRAY}, i32 noundef, i32 noundef, ${AES_ARRAY}, i32 noundef)`,
        attrs2("nounwind", "willreturn"),
        EFFECT_WRITE
      )
    )
    // PSTATE.DIT around `std/crypto`'s secret-handling functions,
    // runtime-chacha20.c. They touch no memory a program can name, and carry
    // no `memory(...)` attribute on purpose: told they touch none, LLVM could
    // drop the pair, or move a load or a store of memory a call can reach out
    // of it. The bit is the thread's own, so the write is not a shared one.
    this.addWrites(
      WRITES_NOTHING,
      new RuntimeFunction(
        "nish_dit_enter",
        "declare i32 @nish_dit_enter()",
        attrs2("nounwind", "willreturn"),
        EFFECT_WRITE
      )
    )
    this.addWrites(
      WRITES_NOTHING,
      new RuntimeFunction(
        "nish_dit_leave",
        "declare void @nish_dit_leave(i32 noundef)",
        attrs2("nounwind", "willreturn"),
        EFFECT_WRITE
      )
    )
    // WP38 CRC: CRC-32 on PCLMULQDQ or the ARMv8 CRC32 instructions,
    // runtime-checksum.c (`src/features/simd/kernels.ts`). `nish_crc32_hw` is
    // `nish_aes_hw`'s kind of resolver, and the kernel only reads the one
    // array it is handed, behind its header as for the AES kernels, and keeps
    // nothing of it.
    this.add(
      new RuntimeFunction(
        "nish_crc32_hw",
        "declare i32 @nish_crc32_hw()",
        attrs3("nounwind", "willreturn", "memory(inaccessiblemem: readwrite)"),
        EFFECT_READ
      )
    )
    this.add(
      new RuntimeFunction(
        "nish_crc32_update",
        `declare i32 @nish_crc32_update(i32 noundef, ${AES_ARRAY} readonly, i32 noundef, i32 noundef)`,
        attrs2("nounwind", "willreturn"),
        EFFECT_READ
      )
    )
    // WP38 S8: Adler-32 on SSSE3 or NEON, the same unit and the same shapes.
    this.add(
      new RuntimeFunction(
        "nish_adler32_hw",
        "declare i32 @nish_adler32_hw()",
        attrs3("nounwind", "willreturn", "memory(inaccessiblemem: readwrite)"),
        EFFECT_READ
      )
    )
    this.add(
      new RuntimeFunction(
        "nish_adler32_update",
        `declare i32 @nish_adler32_update(i32 noundef, ${AES_ARRAY} readonly, i32 noundef, i32 noundef)`,
        attrs2("nounwind", "willreturn"),
        EFFECT_READ
      )
    )
    this.buildIntrinsics()
  }

  /** WP7 and WP15: the LLVM intrinsics behind `Math.*` and the numeric conversions. */
  buildIntrinsics(): void {
    const unary: string[] = ["sqrt", "floor", "ceil", "trunc", "sin", "cos", "exp", "log", "fabs"]
    for (const f of unary) {
      this.addIntrinsic(`llvm.${f}.f64`, "double", "double")
    }
    const binary: string[] = ["pow", "minimum", "maximum", "copysign"]
    for (const f of binary) {
      this.addIntrinsic(`llvm.${f}.f64`, "double", "double, double")
    }
    const signed: string[] = ["i8", "i16", "i32", "i64"]
    for (const t of signed) {
      this.addIntrinsic(`llvm.abs.${t}`, t, `${t}, i1`)
      this.addIntrinsic(`llvm.smin.${t}`, t, `${t}, ${t}`)
      this.addIntrinsic(`llvm.smax.${t}`, t, `${t}, ${t}`)
      this.addIntrinsic(`llvm.fptosi.sat.${t}.f64`, t, "double")
    }
    // Checked signed arithmetic: the sum, difference or product beside a flag
    // that says it did not fit, which is what `nish_panic_overflow` is
    // branched to on (`emitIntBinary` in src/codegen/ops.ts).
    for (const t of signed) {
      this.addIntrinsic(`llvm.sadd.with.overflow.${t}`, `{ ${t}, i1 }`, `${t}, ${t}`)
      this.addIntrinsic(`llvm.ssub.with.overflow.${t}`, `{ ${t}, i1 }`, `${t}, ${t}`)
      this.addIntrinsic(`llvm.smul.with.overflow.${t}`, `{ ${t}, i1 }`, `${t}, ${t}`)
    }
    // WP15: the unsigned halves of the same intrinsics. `u8`/`u16` lower to
    // `i8`/`i16`, so the narrow widths appear here and nowhere else.
    const widths: string[] = ["i8", "i16", "i32", "i64"]
    for (const t of widths) {
      this.addIntrinsic(`llvm.umin.${t}`, t, `${t}, ${t}`)
      this.addIntrinsic(`llvm.umax.${t}`, t, `${t}, ${t}`)
      this.addIntrinsic(`llvm.fptoui.sat.${t}.f64`, t, "double")
      // The f32 saturating conversions; the `.f32` suffix is the *source* type.
      this.addIntrinsic(`llvm.fptosi.sat.${t}.f32`, t, "float")
      this.addIntrinsic(`llvm.fptoui.sat.${t}.f32`, t, "float")
    }
    // WP15: `Math.abs`/`min`/`max` on an `f32`. The f64-only Math functions
    // (sqrt, pow, ...) stay f64-only, so there is no `llvm.sqrt.f32` here.
    this.addIntrinsic("llvm.fabs.f32", "float", "float")
    this.addIntrinsic("llvm.minimum.f32", "float", "float, float")
    this.addIntrinsic("llvm.maximum.f32", "float", "float, float")
    this.addIntrinsic("llvm.copysign.f32", "float", "float, float")
    // The `Math` bit counts. `ctlz` and `cttz` are called with `i1 false` so
    // that a zero answers the width (32 for `Math.clz32`, as JavaScript's
    // does), rather than poison.
    this.addIntrinsic("llvm.ctlz.i32", "i32", "i32, i1")
    this.addIntrinsic("llvm.cttz.i32", "i32", "i32, i1")
    this.addIntrinsic("llvm.ctpop.i32", "i32", "i32")
    this.addIntrinsic("llvm.ctlz.i64", "i64", "i64, i1")
    this.addIntrinsic("llvm.cttz.i64", "i64", "i64, i1")
    this.addIntrinsic("llvm.ctpop.i64", "i64", "i64")
    this.buildVectorIntrinsics()
  }

  /**
   * WP38 S3: the target-independent vector intrinsics behind `nish:simd`'s lane
   * operations (`src/features/simd/simd.ts`). Every one is a generic `llvm.*` name that each
   * backend lowers to its own instructions, so no golden names a target.
   */
  buildVectorIntrinsics(): void {
    // Each type beside its suffix, written out: calling `vectorSuffix` in these
    // loops would leave its scratch strings behind on every pass (NL9011).
    const ints: string[] = ["<16 x i8>", "<8 x i16>", "<4 x i32>"]
    const intSuffixes: string[] = ["v16i8", "v8i16", "v4i32"]
    const minmax: string[] = ["umin", "umax", "smin", "smax"]
    for (let k = 0; k < ints.length && k < intSuffixes.length; k++) {
      const t = ints[k]
      const s = intSuffixes[k]
      for (const f of minmax) {
        this.addIntrinsic(`llvm.${f}.${s}`, t, `${t}, ${t}`)
      }
      // A rotate is a funnel shift of a lane with itself.
      this.addIntrinsic(`llvm.fshl.${s}`, t, `${t}, ${t}, ${t}`)
      this.addIntrinsic(`llvm.fshr.${s}`, t, `${t}, ${t}, ${t}`)
    }
    // `sum` widens a `u8x16` or `u16x8` to `i32` lanes first; `sumWrapping` adds `i32` lanes as they are.
    this.addIntrinsic("llvm.vector.reduce.add.v16i32", "i32", "<16 x i32>")
    this.addIntrinsic("llvm.vector.reduce.add.v8i32", "i32", "<8 x i32>")
    this.addIntrinsic("llvm.vector.reduce.add.v4i32", "i32", "<4 x i32>")
    const floats: string[] = ["<4 x float>", "<2 x double>"]
    const floatSuffixes: string[] = ["v4f32", "v2f64"]
    const floatLanes: string[] = ["float", "double"]
    for (let k = 0; k < floats.length && k < floatSuffixes.length && k < floatLanes.length; k++) {
      const t = floats[k]
      const s = floatSuffixes[k]
      const lane = floatLanes[k]
      this.addIntrinsic(`llvm.fabs.${s}`, t, t)
      this.addIntrinsic(`llvm.sqrt.${s}`, t, t)
      this.addIntrinsic(`llvm.minimum.${s}`, t, `${t}, ${t}`)
      this.addIntrinsic(`llvm.maximum.${s}`, t, `${t}, ${t}`)
      // Without `reassoc` this is the sequential sum, in lane order, from the start value.
      this.addIntrinsic(`llvm.vector.reduce.fadd.${s}`, lane, `${lane}, ${t}`)
    }
    const masks: string[] = ["<16 x i1>", "<8 x i1>", "<4 x i1>", "<2 x i1>"]
    const maskSuffixes: string[] = ["v16i1", "v8i1", "v4i1", "v2i1"]
    for (let k = 0; k < masks.length && k < maskSuffixes.length; k++) {
      const t = masks[k]
      const s = maskSuffixes[k]
      this.addIntrinsic(`llvm.vector.reduce.or.${s}`, "i1", t)
      this.addIntrinsic(`llvm.vector.reduce.and.${s}`, "i1", t)
    }
  }
}

/** An LLVM vector type's intrinsic suffix: `v4i32` for `<4 x i32>`, `v4f32` for `<4 x float>`. */
export const vectorSuffix = (llvmVector: string): string => {
  const inner = llvmVector.substring(1, llvmVector.length - 1)
  const x = inner.indexOf(" x ")
  const count = inner.substring(0, x)
  const lane = inner.substring(x + 3)
  if (lane === "float") {
    return `v${count}f32`
  }
  return lane === "double" ? `v${count}f64` : `v${count}${lane}`
}

export const inlineAllocatorAttrs = (): string[] => {
  const out: string[] = []
  out.push("alwaysinline")
  out.push("nounwind")
  out.push("willreturn")
  out.push("allocsize(0)")
  return out
}

/**
 * The inline bump allocator. `size` is rounded up to 8 bytes so every object
 * (and therefore every field of every struct) is 8-byte aligned. In a program
 * with compact classes (`realign`, WP48) `@nish_alloc_ref` may have left the
 * offset 4 past an 8-byte boundary, so the block starts at the next one.
 */
export const inlineAllocator = (attrGroup: string, realign: boolean): string =>
  bumpAllocator("nish_alloc_struct", 8, realign, attrGroup)

/**
 * The runtime function `signature` declares, defined in the module as a trap:
 * what a freestanding wasm32 build calls where the runtime has no body for it.
 * No attribute group, because the table's says the call returns.
 */
export const hostlessTrap = (signature: string): string =>
  `define internal ${signature.substring("declare ".length)} {
entry:
  call void @llvm.trap()
  unreachable
}`

/**
 * The inline bump for a compact class (WP48, docs/wp48-ref32-classes.md §3.3):
 * 4-rounded and 4-aligned, so an instance of an `i32` and two links is 12
 * bytes. Every other block stays 8-aligned because `@nish_alloc_struct` and
 * the runtime's bumps realign in such a program.
 */
export const inlineRefAllocator = (attrGroup: string): string =>
  bumpAllocator("nish_alloc_ref", 4, false, attrGroup)

/** One inline bump allocator `@<name>`, rounding to and aligned at `align`. */
const bumpAllocator = (name: string, align: i32, realign: boolean, attrGroup: string): string => {
  const lines: string[] = []
  lines.push(
    `define internal noalias noundef nonnull align ${align} i8* @${name}(i64 noundef %size) ${attrGroup} {`
  )
  lines.push("entry:")
  lines.push(`  %size.p${align - 1} = add i64 %size, ${align - 1}`)
  lines.push(`  %size.aligned = and i64 %size.p${align - 1}, -${align}`)
  lines.push(
    "  %off.ptr = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1"
  )
  if (realign) {
    lines.push("  %off.raw = load i64, i64* %off.ptr, align 8")
    lines.push("  %off.p7 = add i64 %off.raw, 7")
    lines.push("  %off = and i64 %off.p7, -8")
  } else {
    lines.push("  %off = load i64, i64* %off.ptr, align 8")
  }
  lines.push("  %new.off = add i64 %off, %size.aligned")
  lines.push(
    "  %cap.ptr = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 2"
  )
  lines.push("  %cap = load i64, i64* %cap.ptr, align 8")
  lines.push("  %fits = icmp ule i64 %new.off, %cap")
  lines.push("  br i1 %fits, label %fast, label %slow")
  lines.push("")
  lines.push("fast:")
  lines.push("  store i64 %new.off, i64* %off.ptr, align 8")
  lines.push(
    "  %buf.ptr = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0"
  )
  lines.push("  %buf = load i8*, i8** %buf.ptr, align 8")
  lines.push("  %obj = getelementptr inbounds i8, i8* %buf, i64 %off")
  lines.push("  ret i8* %obj")
  lines.push("")
  lines.push("slow:")
  if (name === "nish_alloc_ref" || realign) {
    // Stage 1's ABI symbol, which only the range runtime defines: a module
    // whose links are offsets and that allocates cannot link against the
    // default runtime. Both
    // bumps name it in such a module, because an 8-aligned compact class (a
    // wide field beside its links) comes from `nish_alloc_struct`.
    lines.push("  %abi = load volatile i32, i32* @nish_arena_range_abi, align 4")
  }
  lines.push("  %grown = call i8* @nish_arena_grow(i64 %size.aligned)")
  lines.push("  ret i8* %grown")
  lines.push("}")
  return lines.join("\n")
}
