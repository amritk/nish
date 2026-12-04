// Panic sites: every place a compiled program can stop with exit 1 that its
// author did not write as `process.exit`, with the kind of check behind it and
// whether the checker proved that check away (docs/LANGUAGE.md, "Panic sites").
//
// **The sites mirror the emitter, not the source.** A site exists exactly
// where the emitter writes a check that can fail, or a call into the runtime
// that exits on failure, and it is proven exactly where the emitter leaves the
// check out because a proof table said it could. The candidates are recorded
// by the attribute walk (`FactCollector` in `src/attributes.ts`), beside the
// line that already tells the fixpoint the same construct reaches a
// `noreturn` callee, so the two lists are written from one reading of each
// construct and cannot drift: the walk runs after `proveCallSiteRanges`, so
// every proof it reads is the one the emitter will read.
//
// One departure from the emitter, in the direction of saying more: a call to
// a function that may panic is a site of the caller (`call`), resolved here as
// a fixpoint over the attribute pass's own call graph
// (`FunctionFacts.callees`) rather than a second one.
//
// Out of memory is listed (`oom`, at each arena allocation the escape analysis
// places) but never counts: no source-level guard removes it. Nor does an
// `unchecked` site, a `nish:unsafe` `uncheckedGet` or `uncheckedSet`: it
// cannot panic, and the import its module must write is the visible opt-in to
// the undefined behaviour an index out of range would be. (`readCString` and
// `readStruct` test their pointer for `NULL`, so each is an `ffi-null` site.)
// Nor does a `misuse` site, a `nish:panic` `misuse` call: it panics like
// `panic`, but its import says the author rules it out for any fixed program,
// and `--deny-misuse` counts it again.
// Stack overflow
// is not a site at all: it has no runtime handler and no check in the IR.
// Signed overflow is a site (`overflow`) at every checked `+ - *`, negation and
// step, proven where the bounds walk proved the result fits and the emitter
// writes `nsw` instead of the check; for the `nish:unsafe` `wrapping*` calls
// nothing is checked and nothing is listed.

import { AnalysisUnit, constructorOf, FactsTable, FunctionFacts } from "./attributes"
import { literalValue, unwrapBoundsParens, vectorAccessLanes } from "./bounds"
import { isCallerContract } from "./caller-contract"
import { indexGuardAdvice } from "./checker"
import { DiagnosticSink, SourceFile } from "./diagnostics"
import { intrinsicType } from "./emit-util"
import { StringSet } from "./map"
import { faultProven, isFaultGuard } from "./fault-contract"
import { isNetExport, isTermExport, netRangeBuffer } from "./nish-modules"
import { Node, NodeKind } from "./nodes"
import { ALLOW_PANICS_FLAG, DENY_MISUSE_FLAG } from "./options"
import { ROOT_PACKAGE } from "./packages"
import { CheckedProgram, FunctionSig, isArraySliceInstance } from "./program"
import { isAtomicArrayMethod } from "./parallel"
import { isSimdAccess } from "./simd"
import { addJsonQuoted, StringBuilder } from "./strings"
import { T_I32, T_STRING, TypeTable, isUnsigned } from "./types"
import { isWindowGuard } from "./window-contract"

// The kinds. The number is internal and never reused, so a kind added later
// takes the next one wherever docs/LANGUAGE.md lists it; the name
// `panicKindName` answers is the contract `--emit-panics` writes.
export const PANIC_INDEX: i32 = 0
export const PANIC_POP: i32 = 1
export const PANIC_SLICE: i32 = 2
export const PANIC_DIVIDE: i32 = 3
export const PANIC_RANGE: i32 = 4
export const PANIC_ARRAY_LENGTH: i32 = 5
const PANIC_PANIC: i32 = 6
export const PANIC_EXPECT: i32 = 7
const PANIC_IO_EXIT: i32 = 8
export const PANIC_PARALLEL_LENGTH: i32 = 9
export const PANIC_CALL: i32 = 10
const PANIC_OOM: i32 = 11
/**
 * `uncheckedGet` and `uncheckedSet` from `nish:unsafe`: no check, so nothing
 * panics, but nothing is proven either, and an index out of range is
 * undefined behaviour. (`readCString` and `readStruct` test their pointer for
 * `NULL`, so each is an `ffi-null` site.) Listed so that a reader can find every one, and
 * allowed, as `oom` is: a call is accepted only through a `nish:unsafe`
 * import (`unsafeImportMessage` in `src/builtins.ts`), and that import at the
 * top of its module is the opt-in the no-panic scope asks for.
 */
const PANIC_UNCHECKED: i32 = 12
export const PANIC_OVERFLOW: i32 = 13
/**
 * A string handed to a `declare function` (WP27 S3.1) holds a NUL byte, which
 * C would read as its end. Proven, with no check emitted, for a literal that
 * holds none and for a local a `s.indexOf("\u0000") < 0` guard proved free of
 * one (`foreignStringIsNulFree` in `src/emit-strings.ts`).
 */
export const PANIC_FFI_NUL: i32 = 14
/**
 * WP27 S3.2: a `declare function` declared to return a `string` answered
 * `NULL`, which a `string` cannot hold (`docs/wp27-ffi.md` §8d). Every call
 * holds the site: whether C can answer `NULL` is not something the compiler
 * can see, and `string | null` is the declaration that has none.
 */
export const PANIC_FFI_NULL: i32 = 15
/**
 * WP53 B1.2: a `u8[]` or `readonly u8[]` handed to a `declare function` is
 * counted by the `u64` after its run, and a count larger than the array's
 * length would let C read or write past it. Proven, with no check emitted, for
 * a count spelled `toU64(b.length)` of the buffer itself
 * (`foreignBufferCountProven` in `src/attributes.ts`).
 */
export const PANIC_FFI_LENGTH: i32 = 16
/**
 * WP46: one of `nish:region`'s intrinsics, each a call into
 * `runtime/runtime-region.c` that stops the program on a dead, foreign or
 * already-entered handle, a `free` while entered, or a full slot table. The
 * site is the intrinsic's own declaration, so `region`, `enter` and the rest
 * reach it as a `call`.
 */
export const PANIC_REGION: i32 = 17
/**
 * #2126: a four-argument `s.spawn(entry, arg, dst, at)`, whose task stores
 * into `dst[at]` when its scope joins. `std/threads.ts` checks the slot in
 * `spawn` and again in `storeResult`, by a call to `slotOutOfRange`, and a
 * call into that function is not followed (`FunctionFacts.callerProven`):
 * the check is this site's, at the spawn, proven as `dst[at]` would be there.
 * The destination rules (docs/LANGUAGE.md, "Scoped tasks") keep the array's
 * length from moving before the join, so a slot proven at the spawn holds at
 * the store.
 */
export const PANIC_SPAWN_SLOT: i32 = 18
/**
 * #2296: a call into a window guard, or into a method whose first statement
 * hands its own buffer, offset and count to one (`src/window-contract.ts`).
 * The guard panics exactly when `[off, off + len)` is outside the buffer, and
 * a call into it is not followed (`FunctionFacts.callerProven`): the check is
 * this site's, proven where `src/bounds.ts` proves the window at the call.
 */
export const PANIC_WINDOW: i32 = 19
/**
 * #2296: a call into a fault guard, or into a constructor or method whose
 * first statement hands a parameter of its own to one
 * (`src/fault-contract.ts`). The guard panics exactly when its fault function
 * finds a fault, and a call into it is not followed: the check is this
 * site's, proven where the caller has run the same function on the same
 * value and left on a fault (`faultProven`).
 */
export const PANIC_FAULT: i32 = 20
/**
 * #2296: a call into a function or method whose first statements are
 * `if (test) { panic(m) }` on its own parameters (`src/caller-contract.ts`).
 * Each call holds them as this site, proven where `src/bounds.ts` proves
 * every comparison false from the call's arguments, and when every call into
 * the callee is proven, the callee lists those panics as proven. Only proven
 * sites of this kind are kept: a call nothing proves reaches the callee's own
 * `panic`, as before (`holdCallerContracts`).
 */
export const PANIC_CONTRACT: i32 = 21

/**
 * A `misuse(message)` call from `nish:panic`: a panic its author wrote for a
 * caller's mistake no input can reach, a fixed program's misuse of an API.
 * Allowed like `oom` and `unchecked`, since the module's import opted into
 * it, unless `--deny-misuse` refuses it again (`PANIC_MISUSE_DENIED`).
 */
const PANIC_MISUSE: i32 = 22

/**
 * A `misuse` site under `--deny-misuse`: written as `misuse` in
 * `--emit-panics`, and refused like `panic`. `resolvePanicSites` turns every
 * `PANIC_MISUSE` site into this one before anything reads the kinds.
 */
const PANIC_MISUSE_DENIED: i32 = 23

/**
 * A `scopeWithStack(bytes)` call from `std/threads.ts`: its scope's join
 * starts each task on a thread with that stack, and the runtime exits when the
 * system cannot give it one (`nish_stack_fail`, `runtime/runtime-parallel.c`).
 * The site is the call that makes the sized scope; `scope()` asks for no
 * stack and is none.
 */
export const PANIC_THREAD_STACK: i32 = 24

/**
 * A `nish:async` descriptor wait (`readable`, `writable` and their `Within`
 * twins) registers its descriptor with the system's poller, which the runtime
 * creates on the first such wait and exits when it cannot
 * (`NISH_ASYNC_POLLER`, `runtime/runtime-async.c`). `sleep` waits without it.
 */
const PANIC_ASYNC_POLLER: i32 = 25

/**
 * The scheduler's wait for the descriptors a `nish:async` wait registered:
 * the runtime exits when the poller's wait fails (`NISH_ASYNC_WAIT`). It is
 * reached only while a descriptor wait is pending, so its site is each
 * descriptor wait, beside `PANIC_ASYNC_POLLER`'s.
 */
const PANIC_ASYNC_WAIT: i32 = 26

/**
 * A `hashKey` of a `Map` or `Set` key the process's secret key hashes (a
 * string, an integer, a `boolean` or an enum): the key is filled from the
 * system's entropy source before `main` (`seedHashKey`, `src/emit-map.ts`),
 * and a program whose source fails exits there, with no caller to answer.
 * Allowed, as `oom` is: the exit fails closed before any of the program runs,
 * and it stays (#2594), so refusing it would refuse every such table; it is
 * listed so a reader can find every one, and `tests/std-panics.json` counts
 * the standard library's.
 */
export const PANIC_MAP_SEED: i32 = 27

/** The name a kind is written as in `--emit-panics`. */
const panicKindName = (kind: i32): string => {
  switch (kind) {
    case PANIC_INDEX:
      return "index"
    case PANIC_POP:
      return "pop"
    case PANIC_SLICE:
      return "slice"
    case PANIC_DIVIDE:
      return "divide"
    case PANIC_RANGE:
      return "range"
    case PANIC_ARRAY_LENGTH:
      return "array-length"
    case PANIC_PANIC:
      return "panic"
    case PANIC_EXPECT:
      return "expect"
    case PANIC_IO_EXIT:
      return "io-exit"
    case PANIC_PARALLEL_LENGTH:
      return "parallel-length"
    case PANIC_CALL:
      return "call"
    case PANIC_UNCHECKED:
      return "unchecked"
    case PANIC_OVERFLOW:
      return "overflow"
    case PANIC_FFI_NUL:
      return "ffi-nul"
    case PANIC_FFI_NULL:
      return "ffi-null"
    case PANIC_FFI_LENGTH:
      return "ffi-length"
    case PANIC_REGION:
      return "region"
    case PANIC_SPAWN_SLOT:
      return "spawn-slot"
    case PANIC_WINDOW:
      return "window"
    case PANIC_FAULT:
      return "fault"
    case PANIC_CONTRACT:
      return "contract"
    case PANIC_MISUSE:
    case PANIC_MISUSE_DENIED:
      return "misuse"
    case PANIC_THREAD_STACK:
      return "thread-stack"
    case PANIC_ASYNC_POLLER:
      return "async-poller"
    case PANIC_ASYNC_WAIT:
      return "async-wait"
    case PANIC_MAP_SEED:
      return "map-seed"
    default:
      return "oom"
  }
}

/**
 * One place a function can panic.
 *
 * A `call` is recorded at every call as a candidate and kept only when the
 * callee turns out to be able to panic; `reaches` is then the first site the callee can panic at, followed
 * through as many calls as it takes, which is what a reader needs to find it.
 */
export class PanicSite {
  node: Node
  /** The module the site is written in, for a diagnostic that points at it from another. */
  source: SourceFile
  /** The `FunctionSig.name` of the function the site is in: its package-prefixed name, `Owner.method` for a member. */
  fn: string
  /** The callee's symbol, for a `call`; `""` otherwise. */
  callee: string
  /** For a kept `call`: the first site its callee reaches. */
  reaches: PanicSite | null
  kind: i32
  /** The checker proved the check cannot fail, and the emitter left it out. */
  proven: boolean
  /**
   * A caller contract's own check that a call some other call leaves unproven
   * still holds for a proven call (`holdCallerContracts`): such a call, a
   * `heldCall`, passes over it, and every other call reaches it.
   */
  held: boolean
  /** A `call` whose `contract` site is proven, into a contract one other call leaves unproven: it passes over the callee's `held` sites. */
  heldCall: boolean
  /**
   * Where the body reaches the site at run time, among its own: the walk
   * numbers a node's sites after its operands' (`FactCollector.orderSites`),
   * so `f(x) + 1` and `1 + f(x)` both call `f` before they add. -1 for a
   * check the prologue makes, before the body. The listing is in source
   * order; this decides only which site a function reaches first.
   */
  order: i32

  constructor(node: Node, source: SourceFile, kind: i32, fn: string, proven: boolean, callee: string) {
    this.node = node
    this.source = source
    this.fn = fn
    this.callee = callee
    this.reaches = null
    this.kind = kind
    this.proven = proven
    this.held = false
    this.heldCall = false
    this.order = -1
  }
}

/** Whether `site` is a call whose site-ness is the callee's to decide. */
const isCallSite = (site: PanicSite): boolean => site.kind === PANIC_CALL

/** Whether `name`, a builtin's canonical name, is a `nish:async` wait on a descriptor. */
const isDescriptorWait = (name: string): boolean =>
  name === "async.readable" ||
  name === "async.writable" ||
  name === "async.readableWithin" ||
  name === "async.writableWithin"

/**
 * The site a builtin's `kind` brings with it beside its own, or -1: a
 * descriptor wait reaches the scheduler's wait as well as the poller's
 * creation, two exits the later stages answer apart.
 */
export const builtinTwinKind = (kind: i32): i32 => (kind === PANIC_ASYNC_POLLER ? PANIC_ASYNC_WAIT : -1)

/**
 * Whether `site` is listed but never counts: out of memory, which no guard
 * removes, an `unchecked` access, which its module's `nish:unsafe` import
 * opted into, and a `misuse` call, which its module's `nish:panic` import
 * opted into (unless `--deny-misuse`, which makes it `PANIC_MISUSE_DENIED`),
 * and a `map-seed` call, whose program exits at startup before any of its code
 * runs.
 */
const isAllowed = (site: PanicSite): boolean =>
  site.kind === PANIC_OOM ||
  site.kind === PANIC_UNCHECKED ||
  site.kind === PANIC_MISUSE ||
  site.kind === PANIC_MAP_SEED

/** Whether `site`, by itself, can stop the program: unproven, and not allowed. */
const panicsHere = (site: PanicSite): boolean => !site.proven && !isAllowed(site) && !isCallSite(site)

/**
 * The kind a builtin called by `name` panics with, or -1 when it cannot: the
 * name as the attribute pass resolves it (`readFileSync`, a `nish:` import's
 * builtin). The file builtins exit inside the runtime (`nish_io_fail`), so they
 * have no check in the IR to mirror; their non-exiting twins
 * (`readFileSyncOrNull`) are not sites, nor is `crypto.getRandomValues`, which
 * answers a `Result`.
 */
export const builtinPanicKind = (name: string): i32 => {
  if (name === "panic") {
    return PANIC_PANIC
  }
  if (name === "misuse") {
    return PANIC_MISUSE
  }
  if (name === "readFileSync" || name === "writeFileSync" || name === "appendFileSync") {
    return PANIC_IO_EXIT
  }
  if (name === "uncheckedGet" || name === "uncheckedSet") {
    return PANIC_UNCHECKED
  }
  // A descriptor wait registers with the poller, and the scheduler's wait
  // follows it; the attribute pass notes the wait's site beside this one
  // (`noteBuiltinSite`).
  if (isDescriptorWait(name)) {
    return PANIC_ASYNC_POLLER
  }
  // WP27 S3.3 / S4.2: a `NULL` pointer panics before the copy
  // (`emitFfiNullTest`).
  if (name === "readCString" || name === "readStruct") {
    return PANIC_FFI_NULL
  }
  // `netRead` and its siblings, `readStdin`, `writeBytes` and `fileReadAt` check
  // the range of their buffer the way `dst.set(src, at)` does, through the
  // slice panic (`emitNetCall`).
  if (
    (isNetExport(name) || isTermExport(name) || name === "writeBytes" || name === "fileReadAt") &&
    netRangeBuffer(name) >= 0
  ) {
    return PANIC_SLICE
  }
  // `nish:simd`'s load and store check their whole vector against the length
  // once, through the index panic; the attribute pass records the site as
  // proven where `bounds.ts` dropped that check (`noteBuiltinSite`).
  if (isSimdAccess(name)) {
    return PANIC_INDEX
  }
  // `String.fromBytes` checks the range it copies with the same panic.
  if (name === "String.fromBytes") {
    return PANIC_SLICE
  }
  return -1
}

/** Order `sites` by position, keeping the walk's order between sites at one offset. */
const sortByPosition = (sites: PanicSite[]): void => {
  // `j` is the hole the site goes into, and `prev` the slot before it: both
  // plain locals the bounds proof follows, where `j + 1` against a `j` that
  // may reach -1 was a check on every move. The step is `j = j - 1` and not
  // `j = prev`: a decrement keeps `j < sites.length` and lowers the floor
  // `j > 0` gave to `j >= 0`, which the store after the loop needs, while a
  // plain assignment starts `j` over with no facts at all.
  let i = 1
  while (i < sites.length) {
    const site = sites[i]
    let j = i
    while (j > 0) {
      const prev = j - 1
      if (sites[prev].node.start <= site.node.start) {
        break
      }
      sites[j] = sites[prev]
      j = j - 1
    }
    // `j` stops at 0 at the latest, which the proof cannot carry out of a
    // loop that counts down: this says so, and is what proves the store.
    if (j < 0) {
      panic("sortByPosition: the hole left the list")
    }
    sites[j] = site
    i = i + 1
  }
}

/** `sites` in the order the body reaches them (`PanicSite.order`), as a new list. */
const inEvaluationOrder = (sites: PanicSite[]): PanicSite[] => {
  const out: PanicSite[] = []
  for (const site of sites) {
    out.push(site)
  }
  // The hole and the slot before it, as in `sortByPosition`.
  let i = 1
  while (i < out.length) {
    const site = out[i]
    let j = i
    while (j > 0) {
      const prev = j - 1
      if (out[prev].order <= site.order) {
        break
      }
      out[j] = out[prev]
      j = j - 1
    }
    if (j < 0) {
      panic("inEvaluationOrder: the hole left the list")
    }
    out[j] = site
    i = i + 1
  }
  return out
}

/**
 * `--deny-misuse`: every `misuse` site becomes one the scope refuses, before
 * anything reads the kinds, so the rest of the pass treats it as `panic`.
 */
const denyMisuseSites = (facts: FactsTable): void => {
  for (const f of facts.list) {
    for (const site of f.panicSites) {
      if (site.kind === PANIC_MISUSE) {
        site.kind = PANIC_MISUSE_DENIED
      }
    }
  }
}

/**
 * Settle every function's sites, once, after the attribute fixpoint: drop the
 * calls into functions that cannot panic, follow the rest to the site they
 * reach, add the out-of-memory sites, and store each module's list on its
 * `CheckedProgram` in function order.
 *
 * May-panic is a fixpoint over `FunctionFacts.callees`, the graph the
 * attribute pass already built and propagates `callsNoReturn` over. It is not
 * `callsNoReturn` itself, which `process.exit` sets too.
 */
export const resolvePanicSites = (
  units: AnalysisUnit[],
  facts: FactsTable,
  strictExports: boolean,
  denyMisuse: boolean
): void => {
  const ordered: PanicSite[][] = []
  const reach: (PanicSite | null)[] = []
  if (denyMisuse) {
    denyMisuseSites(facts)
  }
  holdCallerContracts(units, facts, strictExports)
  for (const f of facts.list) {
    sortByPosition(f.panicSites)
    ordered.push(inEvaluationOrder(f.panicSites))
    reach.push(null)
  }
  for (const unit of units) {
    keepWindowGuards(unit.program, facts)
  }
  const may = mayPanicSet(facts, ordered)
  // A function reaches the first of its sites, in the order the body reaches
  // them, that panics by itself or calls a function that may panic, and then
  // what that callee reaches. A function is settled once its answer is known
  // and waits while a call before it is into a function not yet settled. When
  // nothing settles, every waiting function waits on a cycle of calls, and the
  // first of them in function order that can settles by passing over its
  // calls into functions not yet settled; the rest of its cycle then reach
  // what it reaches. It terminates because each pass settles at least one
  // function, from null to a site, and no function is settled twice.
  let settling = true
  while (settling) {
    let settled = false
    let i = 0
    while (i < facts.list.length && i < ordered.length && i < reach.length && i < may.length) {
      if (may[i] && reach[i] === null) {
        const found = firstPanic(facts, may, reach, ordered, ordered[i], facts.list[i], false, false)
        if (found !== null) {
          reach[i] = found
          settled = true
        }
      }
      i = i + 1
    }
    i = 0
    while (!settled && i < facts.list.length && i < ordered.length && i < reach.length && i < may.length) {
      if (may[i] && reach[i] === null) {
        const found = firstPanic(facts, may, reach, ordered, ordered[i], facts.list[i], true, false)
        if (found !== null) {
          reach[i] = found
          settled = true
        }
      }
      i = i + 1
    }
    settling = settled
  }
  for (const unit of units) {
    const program = unit.program
    program.panicSites = []
    for (const sig of program.functions) {
      const f = listedFacts(program, facts, sig)
      if (f !== null) {
        keepSites(program, facts, may, reach, ordered, sig, f, hostCalls(program, strictExports, sig))
      }
    }
  }
}

/**
 * A caller contract's panics are its callers' (#2296), once every call into
 * it is proven: each call holds them as a proven `contract` site, so the
 * callee lists them as proven and a call's route through it passes over them.
 * One call nothing proves keeps them the callee's: that call reaches its
 * `panic` as any call does, and its own unproven `contract` site is dropped,
 * so a contract never adds a site to a program. Each proven call into such a
 * callee still holds its check, at that call (`PanicSite.heldCall`): the
 * decision is per call, so one unproven call in another module does not make
 * every caller reach the check (#2471). A forward's own call into
 * the contract it forwards to (`preconditionForward`) is proven exactly when
 * its holder is held, and the target is held only while every holder of a
 * forward into it is. Never held for a function a host calls by its symbol,
 * or one some function reaches with no call of its own that names it (a
 * routed `nish/map` method). Held per call (`split`) only where no call into
 * it can be one that holds nothing: not for a forward's target (`targets`),
 * whose holder decides it; not for one given as a function argument
 * (`passed`), whose instance's call names it for every caller; and not for a
 * function taken as a value (`refTag`, `refHidden`, `dispatcher`), whose
 * `$ref` dispatcher's call names no function. Those stay all or nothing.
 */
const holdCallerContracts = (units: AnalysisUnit[], facts: FactsTable, strictExports: boolean): void => {
  // The functions whose run ends in a forward into another caller contract.
  const holders: FunctionSig[] = []
  for (const unit of units) {
    for (const sig of unit.program.functions) {
      if (sig.preconditionForward !== null && sig.preconditionTarget !== null) {
        holders.push(sig)
      }
    }
  }
  const unnamed = new StringSet()
  const unproven = new StringSet()
  // A forward's unproven `contract` site, its function's facts, and the holder.
  const forwardSites: PanicSite[] = []
  const forwardFacts: FunctionFacts[] = []
  const forwardHolders: FunctionSig[] = []
  for (const f of facts.list) {
    let c = 0
    while (c < f.callees.size()) {
      const callee = f.callees.at(c)
      if (!namedBy(f.panicSites, callee)) {
        unnamed.add(callee)
      }
      c = c + 1
    }
    const kept: PanicSite[] = []
    for (const site of f.panicSites) {
      if (site.kind === PANIC_CONTRACT && !site.proven) {
        const callee = calleeAt(f.panicSites, site.node)
        const holder = forwardHolder(holders, site.node, callee)
        if (holder === null) {
          unproven.add(callee)
        } else {
          // Proven exactly when every call into its holder is: decided below.
          forwardSites.push(site)
          forwardFacts.push(f)
          forwardHolders.push(holder)
          kept.push(site)
        }
      } else {
        kept.push(site)
      }
    }
    f.panicSites = kept
  }
  // The contracts a forward ends in, which are held or not with their holders.
  const targets = new StringSet()
  for (const holder of holders) {
    const target = holder.preconditionTarget
    if (target !== null) {
      targets.add(target.name)
    }
  }
  // Contracts given as a function argument (`apply(copyBytes, n)`): the instance's call
  // names one function for every caller, so it stays all or nothing.
  const passed = new StringSet()
  for (const unit of units) {
    for (const sig of unit.program.functions) {
      const instance = sig.instance
      if (instance !== null) {
        for (const fn of instance.functionArgs) {
          passed.add(fn.name)
        }
      }
    }
  }
  const held: FunctionSig[] = []
  // Contracts some call leaves unproven, whose proven calls still hold them.
  const split = new StringSet()
  for (const unit of units) {
    const program = unit.program
    for (const sig of program.functions) {
      const f = facts.get(sig.name)
      if (
        isCallerContract(sig) &&
        // Once, from the module that defines it, not once per module listing it.
        sig.definedIn(program.source) &&
        !unnamed.has(sig.name) &&
        !hostCalls(program, strictExports, sig) &&
        f !== null
      ) {
        if (!unproven.has(sig.name)) {
          held.push(sig)
        } else if (
          sig.preconditionForward === null &&
          !targets.has(sig.name) &&
          !passed.has(sig.name) &&
          // A value's call through the `$ref` dispatcher names no function, so a held proven call could not be told from it.
          sig.refTag === 0 &&
          !sig.refHidden &&
          !sig.dispatcher
        ) {
          split.add(sig.name)
          for (const site of f.panicSites) {
            if (!site.proven && !isCallSite(site) && heldBy(sig, site.node)) {
              site.held = true
            }
          }
        }
      }
    }
  }
  // A forward's target is held only while its holder is: drop targets to the greatest set where that holds.
  const alive: boolean[] = []
  while (alive.length < held.length) {
    alive.push(true)
  }
  let changed = true
  while (changed) {
    changed = false
    let k = 0
    while (k < forwardHolders.length) {
      const holder = forwardHolders[k]
      const target = holder.preconditionTarget
      const at = target === null ? -1 : heldAt(held, alive, target)
      const mine = heldAt(held, alive, holder)
      if (at >= 0 && at < alive.length && mine < 0) {
        alive[at] = false
        changed = true
      }
      // A holder whose target is not held proves nothing to its own callers.
      if (mine >= 0 && mine < alive.length && at < 0) {
        alive[mine] = false
        changed = true
      }
      k = k + 1
    }
  }
  let k = 0
  while (k < forwardSites.length && k < forwardHolders.length && k < forwardFacts.length) {
    if (heldAt(held, alive, forwardHolders[k]) >= 0) {
      forwardSites[k].proven = true
    } else {
      const f = forwardFacts[k]
      const dropped = forwardSites[k]
      const kept: PanicSite[] = []
      for (const site of f.panicSites) {
        if (site !== dropped) {
          kept.push(site)
        }
      }
      f.panicSites = kept
    }
    k = k + 1
  }
  k = 0
  while (k < held.length && k < alive.length) {
    const sig = held[k]
    const f = facts.get(sig.name)
    if (alive[k] && f !== null) {
      for (const site of f.panicSites) {
        if (!site.proven && !isCallSite(site) && heldBy(sig, site.node)) {
          site.proven = true
        }
      }
    }
    k = k + 1
  }
  // A call into a contract no longer held reaches its `panic` as any call
  // does, so its `contract` site, proven or not, goes: none claims a check a
  // listed call still reaches. A proven call into a contract that another
  // call leaves unproven keeps its site, and passes over the check it holds.
  for (const f of facts.list) {
    const kept: PanicSite[] = []
    for (const site of f.panicSites) {
      const callee = site.kind === PANIC_CONTRACT ? calleeAt(f.panicSites, site.node) : ""
      if (site.kind !== PANIC_CONTRACT || heldNamed(held, alive, callee)) {
        kept.push(site)
      } else if (site.proven && split.has(callee)) {
        markHeldCall(f.panicSites, site.node)
        kept.push(site)
      }
    }
    f.panicSites = kept
  }
}

/** Marks the plain call `noteCall` lists at `node` as one its proven `contract` site holds. */
const markHeldCall = (sites: PanicSite[], node: Node): void => {
  for (const site of sites) {
    if (isCallSite(site) && site.node === node) {
      site.heldCall = true
    }
  }
}

/** Whether the `held` signature named `name` is still `alive`. */
const heldNamed = (held: FunctionSig[], alive: boolean[], name: string): boolean => {
  let k = 0
  while (k < held.length && k < alive.length) {
    if (alive[k] && held[k].name === name) {
      return true
    }
    k = k + 1
  }
  return false
}

/** The function whose forward is the call at `node` into `callee` (`preconditionForward`), or null. */
const forwardHolder = (holders: FunctionSig[], node: Node, callee: string): FunctionSig | null => {
  for (const sig of holders) {
    const forward = sig.preconditionForward
    const target = sig.preconditionTarget
    if (forward !== null && forward === node && target !== null && target.name === callee) {
      return sig
    }
  }
  return null
}

/** The position of `sig` among the `held` signatures still `alive`, or -1. */
const heldAt = (held: FunctionSig[], alive: boolean[], sig: FunctionSig): i32 => {
  let k = 0
  while (k < held.length && k < alive.length) {
    if (alive[k] && held[k] === sig) {
      return k
    }
    k = k + 1
  }
  return -1
}

/** The callee of the plain call `noteCall` lists at `node` beside its `contract` site. */
const calleeAt = (sites: PanicSite[], node: Node): string => {
  for (const site of sites) {
    if (isCallSite(site) && site.node === node) {
      return site.callee
    }
  }
  return ""
}

/** Whether `node` lies in one of `sig`'s caller-contract branches. */
const heldBy = (sig: FunctionSig, node: Node): boolean => {
  for (const test of sig.precondition) {
    const branch = test.children[1]
    if (node.start >= branch.start && node.end <= branch.end) {
      return true
    }
  }
  return false
}

/**
 * Which functions may panic: one with a site that panics by itself, and one
 * that calls such a function, to a fixpoint. A function only ever joins the
 * set, so it settles.
 */
const mayPanicSet = (facts: FactsTable, ordered: PanicSite[][]): boolean[] => {
  const may: boolean[] = []
  for (const sites of ordered) {
    let here = false
    for (const site of sites) {
      if (panicsHere(site)) {
        here = true
      }
    }
    may.push(here)
  }
  let changed = true
  while (changed) {
    changed = false
    let i = 0
    while (i < facts.list.length && i < ordered.length && i < may.length) {
      if (!may[i] && callsMayPanic(facts, may, ordered, ordered[i], facts.list[i], false)) {
        may[i] = true
        changed = true
      }
      i = i + 1
    }
  }
  return may
}

/**
 * Whether `f` calls a function in `may`, by a recorded call or as a callee no
 * call names. With `held`, `sites` are a contract's as a held call sees them
 * (`heldMayPanic`), whose own calls are judged as plain calls.
 */
const callsMayPanic = (
  facts: FactsTable,
  may: boolean[],
  ordered: PanicSite[][],
  sites: PanicSite[],
  f: FunctionFacts,
  held: boolean
): boolean => {
  for (const site of sites) {
    if (isCallSite(site) && callMayPanic(facts, may, ordered, site, held)) {
      return true
    }
  }
  let c = 0
  while (c < f.callees.size()) {
    const callee = f.callees.at(c)
    if (!namedBy(sites, callee) && (mayPanicAt(facts, may, callee) || windowMayPanic(facts, may, callee))) {
      return true
    }
    c = c + 1
  }
  return false
}

/** Whether the recorded call `site` may panic: a held call through its callee's held view, any other as its callee may. */
const callMayPanic = (
  facts: FactsTable,
  may: boolean[],
  ordered: PanicSite[][],
  site: PanicSite,
  held: boolean
): boolean =>
  site.heldCall && !held
    ? heldMayPanic(facts, may, ordered, site.callee)
    : mayPanicAt(facts, may, site.callee)

/**
 * Whether a held call (`PanicSite.heldCall`) into `name` may panic: whether
 * anything but the check it holds (`PanicSite.held`) can.
 */
const heldMayPanic = (facts: FactsTable, may: boolean[], ordered: PanicSite[][], name: string): boolean => {
  const at = facts.indexOf(name)
  if (at < 0 || at >= ordered.length || facts.list[at].callerProven) {
    return false
  }
  for (const site of ordered[at]) {
    if (!site.held && panicsHere(site)) {
      return true
    }
  }
  return callsMayPanic(facts, may, ordered, ordered[at], facts.list[at], true)
}

/**
 * What a held call (`PanicSite.heldCall`) into `name` reaches first: what the
 * callee does, passing over the check the call holds (`firstPanic`).
 */
const heldReachOf = (
  facts: FactsTable,
  may: boolean[],
  reach: (PanicSite | null)[],
  ordered: PanicSite[][],
  name: string,
  passOver: boolean
): PanicSite | null => {
  const at = facts.indexOf(name)
  if (at < 0 || at >= ordered.length || facts.list[at].callerProven) {
    return null
  }
  return firstPanic(facts, may, reach, ordered, ordered[at], facts.list[at], passOver, true)
}

/** Whether a recorded call in `sites` names `callee`, which the call's own sites then answer for. */
const namedBy = (sites: PanicSite[], callee: string): boolean => {
  for (const site of sites) {
    if (isCallSite(site) && site.callee === callee) {
      return true
    }
  }
  return false
}

/**
 * Whether `name` forwards its window to a guard that can panic (#2296): a
 * route into it no call names holds no `window` site, so the guard's check is
 * reached as if it were not the callers'.
 */
const windowMayPanic = (facts: FactsTable, may: boolean[], name: string): boolean => {
  const guard = forwardGuardAt(facts, name)
  return guard >= 0 && guard < may.length && may[guard]
}

/** The index of the guard `name` forwards its window or fault value to, or -1. */
const forwardGuardAt = (facts: FactsTable, name: string): i32 => {
  const at = facts.indexOf(name)
  return at >= 0 && facts.list[at].forwardGuard.length > 0 ? facts.indexOf(facts.list[at].forwardGuard) : -1
}

/**
 * A window or fault guard's check is its callers' (`FunctionFacts.callerProven`) only
 * while nothing else in it can panic: every site outside its branch is
 * proven or allowed and calls nothing, and it is never a value, which a call
 * through would reach without a `window` site. Otherwise it is followed as any
 * function is, and its callers' `window` sites only add to the list.
 */
const keepWindowGuards = (program: CheckedProgram, facts: FactsTable): void => {
  for (const sig of program.functions) {
    const branch = contractCheck(sig)
    if (branch === null || !sig.definedIn(program.source)) {
      continue
    }
    const f = facts.get(sig.name)
    if (f === null) {
      continue
    }
    let clean = sig.refTag === 0 && !sig.refHidden && !sig.dispatcher
    // A fault guard's call into its fault function is its callers' too: each
    // made the same call on the same value just before, and it returned.
    const fault: FunctionSig | null = isFaultGuard(sig) ? sig.fault : null
    for (const site of f.panicSites) {
      const inside = site.node.start >= branch.start && site.node.end <= branch.end
      const faultCall = fault !== null && isCallSite(site) && site.callee === fault.name
      if (!inside && !faultCall && (isCallSite(site) || (!site.proven && !isAllowed(site)))) {
        clean = false
      }
    }
    if (!clean) {
      f.callerProven = false
    }
  }
}

/**
 * Whether a host can call `sig` by its symbol, with arguments no caller in the
 * program checked: one of the root package's external functions, as
 * `externalFunctions` (`src/interop-abi.ts`) lists them for the sidecars.
 */
const hostCalls = (program: CheckedProgram, strictExports: boolean, sig: FunctionSig): boolean => {
  const main = program.entryMain
  if (main !== null && main === sig) {
    return false
  }
  return (
    program.packageName === ROOT_PACKAGE &&
    !program.source.host &&
    sig.definedIn(program.source) &&
    (sig.exported || !strictExports) &&
    !sig.compileTimeOnly()
  )
}

/** Whether `site` is a forwarding method's call into its guard, which its callers' tests prove. */
const forwardSite = (sig: FunctionSig, site: PanicSite): boolean => {
  const forward = sig.windowForward !== null ? sig.windowForward : sig.faultForward
  return (
    forward !== null && site.node === forward && (site.kind === PANIC_WINDOW || site.kind === PANIC_FAULT)
  )
}

/**
 * Whether a forwarding method's call into its guard (`forwardSite`) is proven
 * for a host that calls the method by its symbol: such a call holds no
 * caller's test, so the site is judged as any call into the guard is, from
 * what the method itself checked.
 */
const hostProof = (program: CheckedProgram, sig: FunctionSig, site: PanicSite): boolean => {
  if (site.kind === PANIC_WINDOW) {
    return program.nodeProvenIndex[site.node.id]
  }
  const guard = sig.faultGuard
  return guard !== null && faultProven(program, sig, site.node, guard)
}

/** A window or fault guard's branch, the check its callers hold, or null for any other function. */
const contractCheck = (sig: FunctionSig): Node | null => {
  if (isWindowGuard(sig)) {
    return sig.windowCheck
  }
  return isFaultGuard(sig) ? sig.faultCheck : null
}

/**
 * The range check of a `std/array.ts` `slice` or `sliceFrom` instance, which
 * its callers prove at each call (`isArraySliceInstance`, `PANIC_SLICE`): the
 * branch of `slice`'s leading `if`, and the whole of `sliceFrom`'s body, its
 * one call into `slice` on the same range. Null for any other function.
 */
const sliceCheck = (sig: FunctionSig): Node | null => {
  if (!isArraySliceInstance(sig)) {
    return null
  }
  const body = sig.body()
  if (body === null || body.kind !== NodeKind.Block) {
    return body
  }
  for (const stmt of body.children) {
    if (stmt.kind === NodeKind.If) {
      return stmt.children[1]
    }
  }
  return null
}

/**
 * The element-index check of an `AtomicI32Array` or `AtomicI64Array` method,
 * which its callers prove at each call (`isAtomicArrayMethod`, `PANIC_INDEX`,
 * #2206): the whole declaration, so both the check the emitter writes and the
 * body's `this.values[i]` that runs in its place under Node. Null for any
 * other function.
 */
const atomicCheck = (sig: FunctionSig): Node | null => (isAtomicArrayMethod(sig) ? sig.decl : null)

/**
 * Whether the function called `name` may panic; false for a runtime symbol,
 * and for a check its callers prove (`FunctionFacts.callerProven`).
 */
const mayPanicAt = (facts: FactsTable, may: boolean[], name: string): boolean => {
  const at = facts.indexOf(name)
  return at >= 0 && at < may.length && may[at] && !facts.list[at].callerProven
}

/**
 * The first site `f` reaches that can panic, given the functions settled so
 * far: its own unproven check, or what a call into a function that may panic
 * reaches, whichever the body reaches first. A callee no recorded call names
 * (a routed `nish/map` method) is reached after them, in the order the walk
 * met the callees. Null while a call before the answer is into a function not
 * yet settled, unless `passOver`, which passes over such a call instead. With
 * `held`, `sites` are a contract's as a held call sees them: its `held` sites
 * pass, and its own calls are followed as plain calls.
 */
const firstPanic = (
  facts: FactsTable,
  may: boolean[],
  reach: (PanicSite | null)[],
  ordered: PanicSite[][],
  sites: PanicSite[],
  f: FunctionFacts,
  passOver: boolean,
  held: boolean
): PanicSite | null => {
  for (const site of sites) {
    if (held && site.held) {
      continue
    }
    if (panicsHere(site)) {
      return site
    }
    if (isCallSite(site) && callMayPanic(facts, may, ordered, site, held)) {
      const found =
        site.heldCall && !held
          ? heldReachOf(facts, may, reach, ordered, site.callee, passOver)
          : reachOf(facts, reach, site.callee)
      if (found !== null) {
        return found
      }
      if (!passOver) {
        return null
      }
    }
  }
  let c = 0
  while (c < f.callees.size()) {
    const callee = f.callees.at(c)
    const guard = namedBy(sites, callee) ? -1 : forwardGuardAt(facts, callee)
    const window = guard >= 0 && guard < may.length && may[guard]
    if (!namedBy(sites, callee) && (mayPanicAt(facts, may, callee) || window)) {
      let reached: PanicSite | null = mayPanicAt(facts, may, callee) ? reachOf(facts, reach, callee) : null
      if (reached === null && window && guard >= 0 && guard < reach.length) {
        reached = reach[guard]
      }
      if (reached !== null) {
        return reached
      }
      if (!passOver) {
        return null
      }
    }
    c = c + 1
  }
  return null
}

/**
 * What the function called `name` can panic at first, or null: none, a
 * runtime symbol, or a check its callers prove (`FunctionFacts.callerProven`).
 */
const reachOf = (facts: FactsTable, reach: (PanicSite | null)[], name: string): PanicSite | null => {
  const at = facts.indexOf(name)
  return at >= 0 && at < reach.length && !facts.list[at].callerProven ? reach[at] : null
}

/** The facts of a function `--emit-panics` lists: one with a body, defined in `program`. */
const listedFacts = (program: CheckedProgram, facts: FactsTable, sig: FunctionSig): FunctionFacts | null =>
  sig.definedIn(program.source) && !sig.foreign() ? facts.get(sig.name) : null

/**
 * `f`'s settled sites onto `program.panicSites`. A callee that may panic but
 * that no recorded call names — a routed `nish/map` method, called by the
 * code the table is lowered to rather than by a call in the body — is a `call`
 * at the function itself, so that the list never claims less than the graph.
 */
const keepSites = (
  program: CheckedProgram,
  facts: FactsTable,
  may: boolean[],
  reach: (PanicSite | null)[],
  ordered: PanicSite[][],
  sig: FunctionSig,
  f: FunctionFacts,
  hostCalled: boolean
): void => {
  const sites: PanicSite[] = []
  const named = new StringSet()
  // A contract guard its callers hold lists its own check as proven: each
  // call into it is the site, and counting both would count the check twice.
  // A host that calls the guard by its symbol is a caller no site stands for,
  // so that guard lists its check as it is.
  // An array slice's check is its callers' in the same way, and so is an
  // atomic array element's index.
  const held: Node | null =
    f.callerProven && !hostCalled ? (contractCheck(sig) ?? sliceCheck(sig) ?? atomicCheck(sig)) : null
  for (const site of f.panicSites) {
    if (!isCallSite(site)) {
      // The list answers for a host's call too, so a host-callable forwarder
      // lists its call into the guard as the host would reach it; the facts
      // its callers are settled from keep the forwarded proof.
      if (hostCalled && forwardSite(sig, site) && site.proven && !hostProof(program, sig, site)) {
        const copy = new PanicSite(site.node, site.source, site.kind, site.fn, false, site.callee)
        copy.order = site.order
        sites.push(copy)
        continue
      }
      if (held !== null && !site.proven && site.node.start >= held.start && site.node.end <= held.end) {
        const copy = new PanicSite(site.node, site.source, site.kind, site.fn, true, site.callee)
        copy.order = site.order
        sites.push(copy)
        continue
      }
      sites.push(site)
      continue
    }
    // Named even when it reaches nothing: a forwarding method's guard is then
    // held by the call's own `window` site, never by the route fallback below.
    named.add(site.callee)
    const found = site.heldCall
      ? heldReachOf(facts, may, reach, ordered, site.callee, true)
      : reachOf(facts, reach, site.callee)
    if (found !== null) {
      site.reaches = found
      sites.push(site)
    }
  }
  let c = 0
  while (c < f.callees.size()) {
    const callee = f.callees.at(c)
    const guard = forwardGuardAt(facts, callee)
    const direct = reachOf(facts, reach, callee)
    const found = direct !== null || guard < 0 || guard >= reach.length ? direct : reach[guard]
    if (found !== null && !named.has(callee)) {
      const site = new PanicSite(sig.decl, program.source, PANIC_CALL, sig.name, false, callee)
      site.reaches = found
      sites.push(site)
      named.add(callee)
    }
    c = c + 1
  }
  for (const node of f.arenaNodes) {
    sites.push(new PanicSite(node, program.source, PANIC_OOM, sig.name, false, ""))
  }
  sortByPosition(sites)
  for (const site of sites) {
    program.panicSites.push(site)
  }
}

/**
 * The `--emit-panics` file: every function the program defines with a body,
 * in module and declaration order, one per line, and its sites in source
 * order. The keys and their order are a contract, like `--json`'s:
 *
 *   {"name","symbol","module","line","panics":[...]}
 *
 * and per site `{"kind","line","column"}` followed by `"proven"` for a check
 * (a `parallel-length` included), `"obligation":true` for a guard's own
 * unproven `panic` (`isObligation`), `"callee","via"` for a `call`
 * (`via` is the kind of the site the callee reaches) and `"allowed":true` for
 * an `oom`, an `unchecked` and a `misuse`. `symbol` is the function's LLVM name, which is how a reader finds
 * it in the IR (`<name>.resume` for an `async` function that awaits); `callee` is the callee's name as a diagnostic spells it.
 */
export const panicsJson = (units: AnalysisUnit[], facts: FactsTable): string => {
  const out = new StringBuilder()
  out.add('{"functions":[')
  let first = true
  for (const unit of units) {
    const program = unit.program
    let at = 0
    for (const sig of program.functions) {
      if (listedFacts(program, facts, sig) === null) {
        continue
      }
      out.add(first ? "\n" : ",\n")
      first = false
      out.add('{"name":')
      addJsonQuoted(out, sig.sourceName)
      out.add(',"symbol":')
      // WP49: a function that awaits is emitted as `<name>.resume`, its body's only `define`.
      addJsonQuoted(out, sig.suspends() ? `${sig.name}.resume` : sig.name)
      out.add(',"module":')
      addJsonQuoted(out, program.source.path)
      out.add(`,"line":${program.source.lineOf(sig.decl.start)},"panics":[`)
      let comma = false
      while (at < program.panicSites.length && program.panicSites[at].fn === sig.name) {
        out.add(comma ? "," : "")
        comma = true
        siteJson(out, program, facts, sig, program.panicSites[at])
        at = at + 1
      }
      out.add("]}")
    }
  }
  out.add("\n]}\n")
  return out.toText()
}

/** One site's object, in the key order `panicsJson` documents. */
const siteJson = (
  out: StringBuilder,
  program: CheckedProgram,
  facts: FactsTable,
  sig: FunctionSig,
  site: PanicSite
): void => {
  const source = program.source
  out.add(`{"kind":"${panicKindName(site.kind)}","line":${source.lineOf(site.node.start)}`)
  out.add(`,"column":${source.columnOf(site.node.start)}`)
  if (isAllowed(site)) {
    out.add(',"allowed":true}')
    return
  }
  if (site.kind !== PANIC_CALL) {
    out.add(`,"proven":${site.proven ? "true" : "false"}`)
  }
  if (isObligation(sig, site)) {
    out.add(',"obligation":true')
  }
  if (isCallSite(site)) {
    const callee = facts.get(site.callee)
    out.add(',"callee":')
    addJsonQuoted(out, callee === null ? site.callee : callee.sourceName)
  }
  const reaches = site.reaches
  if (site.kind === PANIC_CALL && reaches !== null) {
    out.add(`,"via":"${panicKindName(reaches.kind)}"`)
  }
  out.add("}")
}

/**
 * Whether `site` is a guard's own unproven `panic` that its callers answer
 * for: one inside a caller contract's leading test (`heldBy`) or a window or
 * fault guard's branch (`contractCheck`). Each Nish call into the guard is
 * already a `contract`, `window` or `fault` site its caller must prove; a host
 * caller, which no site stands for, still reaches the panic.
 */
const isObligation = (sig: FunctionSig, site: PanicSite): boolean => {
  if (site.kind !== PANIC_PANIC || site.proven) {
    return false
  }
  if (isCallerContract(sig) && heldBy(sig, site.node)) {
    return true
  }
  const check = contractCheck(sig)
  return check !== null && site.node.start >= check.start && site.node.end <= check.end
}

/** The settled sites of the function whose symbol is `fn`, in source order. */
export const sitesOf = (program: CheckedProgram, fn: string): PanicSite[] => {
  const out: PanicSite[] = []
  for (const site of program.panicSites) {
    if (site.fn === fn) {
      out.push(site)
    }
  }
  return out
}

/**
 * One site as the capability report writes it (`src/capability-report.ts`):
 * the keys `--emit-panics` writes, in its order, but with the position as one
 * `"at": "path:line:col"` in the path the report gives the module, and
 * spaced the way the report's witnesses are.
 */
export const siteReportEntry = (site: PanicSite, path: string, facts: FactsTable): string => {
  const out = new StringBuilder()
  const source = site.source
  out.add(`{ "kind": "${panicKindName(site.kind)}", "at": `)
  addJsonQuoted(out, `${path}:${source.lineOf(site.node.start)}:${source.columnOf(site.node.start)}`)
  if (isAllowed(site)) {
    out.add(', "allowed": true }')
    return out.toText()
  }
  if (site.kind !== PANIC_CALL) {
    out.add(`, "proven": ${site.proven ? "true" : "false"}`)
  }
  if (isCallSite(site)) {
    const callee = facts.get(site.callee)
    out.add(', "callee": ')
    addJsonQuoted(out, callee === null ? site.callee : callee.sourceName)
  }
  const reaches = site.reaches
  if (site.kind === PANIC_CALL && reaches !== null) {
    out.add(`, "via": "${panicKindName(reaches.kind)}"`)
  }
  out.add(" }")
  return out.toText()
}

// ---- The no-panic scope (the default, `"nish".noPanic`) --------------------------

/**
 * Refuse every site that can still panic in a module of the no-panic scope:
 * `inScope[k]` says whether `units[k]` is in it, and `listed[k]` whether
 * `"nish".noPanic` names it, which only changes the way out each error words. A site of the module's own is
 * NL2457, naming its kind and, where a proof the checker makes would remove
 * it, the guard that gives the proof. A call is refused only when its callee
 * is outside the scope (NL2458), because a callee inside it has its own sites
 * refused where they are written, and a second error at every call into it
 * would say the same thing again. Out of memory and `unchecked` are never
 * refused (`isAllowed`): no guard in the source removes the one, and the
 * other's `nish:unsafe` import is the opt-in.
 *
 * Answers the sites it refused, so that the driver can take back a
 * performance warning about the same check: the error already says it.
 */
export const reportDeniedPanics = (
  units: AnalysisUnit[],
  inScope: boolean[],
  listed: boolean[],
  facts: FactsTable,
  table: TypeTable,
  sink: DiagnosticSink
): PanicSite[] => {
  const refused: PanicSite[] = []
  const scoped = new StringSet()
  // The programs in scope, read once: `inScope` is in step with `units`.
  const programs: CheckedProgram[] = []
  const programListed: boolean[] = []
  let k = 0
  for (const unit of units) {
    if (k < inScope.length && inScope[k]) {
      programs.push(unit.program)
      programListed.push(k < listed.length && listed[k])
    }
    k = k + 1
  }
  for (const program of programs) {
    for (const sig of program.functions) {
      if (listedFacts(program, facts, sig) !== null) {
        scoped.add(sig.name)
      }
    }
  }
  let p = 0
  while (p < programs.length) {
    const program = programs[p]
    const isListed = p < programListed.length && programListed[p]
    for (const site of program.panicSites) {
      if (refuseSite(program, isListed, facts, table, scoped, site, sink)) {
        refused.push(site)
      }
    }
    p = p + 1
  }
  return refused
}

/** Report `site` when it can panic in the scope; whether it did. */
const refuseSite = (
  program: CheckedProgram,
  listed: boolean,
  facts: FactsTable,
  table: TypeTable,
  scoped: StringSet,
  site: PanicSite,
  sink: DiagnosticSink
): boolean => {
  if (site.proven || isAllowed(site)) {
    return false
  }
  const node = site.node
  const reaches = site.reaches
  if (site.kind === PANIC_CALL) {
    // A callee in the scope, or one whose first site is in a function of the
    // scope (a callback the call instantiates), is refused at that site.
    if (reaches === null || scoped.has(site.callee) || scoped.has(reaches.fn)) {
      return false
    }
    const callee = facts.get(site.callee)
    const name = callee === null ? site.callee : callee.sourceName
    const at = `${reaches.source.path}:${reaches.source.lineOf(reaches.node.start)}:${reaches.source.columnOf(reaches.node.start)}`
    sink.report(
      program.source,
      node.start,
      node.end,
      `This call to \`${name}\` may panic: it reaches the \`${panicKindName(reaches.kind)}\` site at ${at}, ` +
        "outside the no-panic scope this call is in, where nothing the caller proves can remove it: call a " +
        "function that cannot panic, or make the call from a module outside the scope" +
        (listed
          ? `: \`noPanic\` lists this one, which keeps it in under \`${ALLOW_PANICS_FLAG}\``
          : `: every module of this package is in it by default, and \`${ALLOW_PANICS_FLAG}\` takes out the ones \`noPanic\` does not list`)
    )
    return true
  }
  sink.report(
    program.source,
    node.start,
    node.end,
    `\`${panicKindName(site.kind)}\` may panic here, and ${scopeReason(listed)} may keep no panic site but ` +
      `out of memory: ${siteAdvice(program, table, site)}`
  )
  return true
}

/**
 * Why a module is held to no panic, worded as the subject of NL2457: a module
 * `noPanic` lists stays held under the flag, any other only by default.
 */
const scopeReason = (listed: boolean): string =>
  listed
    ? `a module \`noPanic\` lists, which \`${ALLOW_PANICS_FLAG}\` does not relax,`
    : `a module of this package, held to no panic by default (\`${ALLOW_PANICS_FLAG}\` relaxes the modules \`noPanic\` does not list),`

/** The source name of the local a bare identifier binds, or `""`. */
const siteLocalName = (program: CheckedProgram, expr: Node): string => {
  const e = unwrapBoundsParens(expr)
  if (e.kind !== NodeKind.Ident) {
    return ""
  }
  const local = program.nodeLocals[e.id]
  return local === null ? "" : local.name
}

/** The builtin a call names, through a `nish:` import's local name; else a method's or a function's as written. */
const calledName = (program: CheckedProgram, call: Node): string => {
  if (call.kind !== NodeKind.Call) {
    return ""
  }
  const builtin = program.nodeBuiltins[call.id]
  if (builtin.length > 0) {
    return builtin
  }
  const callee = unwrapBoundsParens(call.children[0])
  return callee.kind === NodeKind.Member || callee.kind === NodeKind.Ident ? callee.text : ""
}

/**
 * The way out for a site no proof removes: the scope's edge. With no flag
 * every module of the package is inside it, so the advice names the flag that
 * moves a module out.
 */
const OUT_OF_SCOPE: string =
  "make the call from a module `noPanic` does not list, and build with `" + ALLOW_PANICS_FLAG + "`"

/**
 * What fails at `site`, and what removes it. The index, range and divisor
 * guards are the ones `src/bounds.ts` reads, worded as the WP15 section 8
 * warnings word them, so an author is told one way of writing each; a kind
 * no proof removes says so and names the twin that does not panic.
 */
const siteAdvice = (program: CheckedProgram, table: TypeTable, site: PanicSite): string => {
  const node = site.node
  switch (site.kind) {
    case PANIC_INDEX:
      return indexAdvice(program, table, node)
    case PANIC_POP: {
      const holder = siteLocalName(program, unwrapBoundsParens(node.children[0]).children[0])
      const xs = holder.length > 0 ? holder : "xs"
      const what =
        holder.length > 0
          ? `\`${xs}\` is not proven to hold an element here`
          : "this array is not proven to hold an element here"
      return `${what}, and \`pop\` panics on an empty one: guard it with a test that reaches the call — \`if (${xs}.length > 0)\` proves it`
    }
    case PANIC_SLICE:
      return sliceAdvice(program, node)
    case PANIC_DIVIDE:
      return divideAdvice(program, table, node)
    case PANIC_RANGE:
      return rangeAdvice(program, table, site)
    case PANIC_ARRAY_LENGTH:
      return arrayLengthAdvice(program, table, node)
    case PANIC_PANIC:
      return "`panic` stops the program, and no proof removes a call to it: return a `Result` and let the caller decide"
    case PANIC_MISUSE_DENIED:
      return (
        "`misuse` stops the program, and `" +
        DENY_MISUSE_FLAG +
        "` refuses it: return a `Result`, or build without the flag to allow it"
      )
    case PANIC_EXPECT:
      return "`expect` panics on an `Err`: hand the error on with `orReturn`, or supply a value with `unwrapOr`"
    case PANIC_IO_EXIT:
      return ioExitAdvice(program, node)
    case PANIC_THREAD_STACK:
      return (
        "a sized scope's join exits when the system cannot give a thread the stack it asks for, " +
        "and no proof removes that; the thread start answers a `Result` in a later release, until then " +
        OUT_OF_SCOPE
      )
    case PANIC_ASYNC_POLLER:
      return (
        "a descriptor wait exits when the system's poller cannot be created, and no proof removes that; " +
        "the failure becomes an error woken into the awaiting task in a later release, until then " +
        OUT_OF_SCOPE
      )
    case PANIC_ASYNC_WAIT:
      return (
        "the scheduler's wait for this descriptor exits when the poller's wait fails, and no proof removes that; " +
        "the failure becomes an error woken into the awaiting task in a later release, until then " +
        OUT_OF_SCOPE
      )
    case PANIC_PARALLEL_LENGTH:
      return (
        "`parallelMapInto` panics when `dst` is shorter than `src`: guard the call with " +
        "`if (dst.length < src.length) return`, or map in place with `src` as `dst`, " +
        "and the check is proven"
      )
    case PANIC_OVERFLOW:
      return overflowAdvice(program, table, node)
    case PANIC_FFI_NUL:
      return (
        "a C function reads a string to its first NUL byte, so a string that holds one panics before the call: " +
        "pass a literal with no NUL in it, or turn the string away first with " +
        '`if (s.indexOf("\\u0000") >= 0) return`, and the check is proven'
      )
    case PANIC_FFI_NULL: {
      const reader = calledName(program, node)
      if (reader === "readStruct" || reader === "readCString") {
        return `\`${reader}\` panics on a NULL pointer, and no proof removes that check: ` + OUT_OF_SCOPE
      }
      return (
        "a C function's `const char *` result may be NULL, which a `string` cannot hold: " +
        "declare the result `string | null` and narrow it with `!== null`, which needs no check"
      )
    }
    case PANIC_FFI_LENGTH:
      return (
        "a C function reads or writes as many bytes of the buffer as the count says, so a count larger than " +
        "the array's length panics before the call: pass `toU64(buf.length)` of the buffer itself, which " +
        "needs no check"
      )
    case PANIC_SPAWN_SLOT:
      return spawnSlotAdvice(program, table, node)
    case PANIC_WINDOW:
      return windowAdvice(program, node)
    case PANIC_FAULT:
      return faultAdvice(program, table, node)
    case PANIC_REGION:
      return (
        "`nish:region` checks the handle at every call, and stops the program on one that is freed, entered " +
        "already or another thread's, and no proof removes that check: " +
        OUT_OF_SCOPE
      )
    default:
      // `oom`, `unchecked`, `misuse` and `map-seed` are allowed (`isAllowed`) and never refused.
      return ""
  }
}

/**
 * The way to an unchecked `new Array<T>(n)`. An `i32` length is checked only
 * for being negative (`judgeArrayLength` in `src/bounds.ts`), so the guard
 * that proves it is `n >= 0`, and a local of a range from 0 is proven as it
 * stands; any other type is checked whatever is known about it.
 */
const arrayLengthAdvice = (program: CheckedProgram, table: TypeTable, node: Node): string => {
  const length = unwrapBoundsParens(node.children[2].children[0])
  const type = program.nodeTypes[length.id]
  const n = length.kind === NodeKind.Ident ? length.text : "n"
  const constant = program.nodeConstants[length.id]
  if (constant !== null && constant.folded && constant.intValue < toI64(0)) {
    return `\`${n}\` is a negative constant, and \`new Array\` panics on a negative length: give it a value of 0 or more`
  }
  if (type >= 0 && table.baseOf(type) === T_I32) {
    return (
      `\`new Array\` panics on a negative length, and \`${n}\` is not proven non-negative here: guard it with a ` +
      `test that reaches the call — \`if (${n} >= 0)\` proves it — or give the local a range from 0, ` +
      "`integer<0, N>`, or write the length as a literal"
    )
  }
  const spelled = type >= 0 ? table.typeName(type) : "this type"
  return (
    `\`new Array\` checks a length of type \`${spelled}\` before it allocates, whatever is known about it: convert it to ` +
    `an \`i32\` proven non-negative — \`const m = toI32(${n})\` and then \`if (m >= 0)\` — or give it a type ` +
    "that needs no check, `u8` or `u16`, or write it as a literal"
  )
}

/** The guard for an element access or a `charCodeAt`, and for the second check of a compound store. */
const indexAdvice = (program: CheckedProgram, table: TypeTable, node: Node): string => {
  if (node.kind === NodeKind.Binary) {
    return (
      "a compound store checks its index again after its right side, which may resize the array, and no " +
      "proof survives that call: compute the right side into a local first"
    )
  }
  const lanes = vectorAccessLanes(program, table, node)
  if (lanes > 0) {
    return vectorAdvice(program, node, lanes)
  }
  let receiver = node
  let index = node
  if (node.kind === NodeKind.Index) {
    receiver = node.children[0]
    index = node.children[1]
  } else {
    receiver = unwrapBoundsParens(node.children[0]).children[0]
    index = node.children[1].children[0]
  }
  const holder = siteLocalName(program, receiver)
  const name = siteLocalName(program, index)
  const xs = holder.length > 0 ? holder : "xs"
  const i = name.length > 0 ? name : "i"
  const what =
    name.length > 0 && holder.length > 0
      ? `\`${i}\` is not proven to be in range for \`${xs}\` here`
      : "this index is not proven to be in range here"
  // The guard NL9007 offers, or none where no spelling is credited.
  return `${what}: ${indexGuardAdvice(program, table, index, i, xs)}`
}

/**
 * A four-argument `spawn` stores its task's answer into `dst[at]`, so its
 * slot is proven as that index would be at the call (`PANIC_SPAWN_SLOT`).
 */
const spawnSlotAdvice = (program: CheckedProgram, table: TypeTable, call: Node): string => {
  const args = call.children[1].children
  const holder = siteLocalName(program, args[2])
  const name = siteLocalName(program, args[3])
  const xs = holder.length > 0 ? holder : "dst"
  const i = name.length > 0 ? name : "at"
  const what =
    name.length > 0 && holder.length > 0
      ? `\`${i}\` is not proven to be a slot of \`${xs}\` here`
      : "this slot is not proven to be in its array here"
  return `${what}, and \`spawn\` panics on one that is not: ${indexGuardAdvice(program, table, args[3], i, xs)}`
}

/**
 * A call into a fault guard, or into a constructor or method that forwards
 * to one (`PANIC_FAULT`), panics when the guard's fault function finds a
 * fault, and `faultProven` in `src/fault-contract.ts` credits the caller that
 * ran the same function on the same value just before and left on a fault.
 */
const faultAdvice = (program: CheckedProgram, table: TypeTable, call: Node): string => {
  const target =
    call.kind === NodeKind.New
      ? constructorOf(program, table, intrinsicType(program, call))
      : program.nodeCallees[call.id]
  const fault: FunctionSig | null = target === null ? null : target.fault
  const made = call.kind === NodeKind.New && call.children[0].kind === NodeKind.Ident
  const name = made ? `new ${call.children[0].text}` : calledName(program, call)
  const what = name.length > 0 ? `\`${name}\`` : "this call"
  if (target === null || fault === null) {
    return `${what} panics on a fault in its argument, and nothing proves there is none here`
  }
  const args = call.kind === NodeKind.New ? call.children[2].children : call.children[1].children
  const at = target.faultAt
  const arg = at >= 0 && at < args.length && args[at].kind === NodeKind.Ident ? args[at].text : "value"
  return (
    `${what} panics when \`${fault.sourceName}(${arg})\` finds a fault, and nothing proves it finds none here: ` +
    `just before the call, write \`const fault = ${fault.sourceName}(${arg})\` and ` +
    `\`if (fault.length > 0) { return ... }\`, with \`${arg}\` a parameter or \`const\` that nothing between writes`
  )
}

/**
 * A call into a window guard, or into a method that forwards to one
 * (`PANIC_WINDOW`), checks `[off, off + len)` of its buffer, and the shapes
 * `provesWindow` in `src/bounds.ts` credits are a count from 0, a literal
 * count, and a count written `end - off` over a range the caller checked. A
 * forward that passes its guard a literal count leaves the caller only the
 * offset to bound.
 */
const windowAdvice = (program: CheckedProgram, call: Node): string => {
  const target = program.nodeCallees[call.id]
  const none: i32[] = []
  const at = target === null ? none : target.window
  const name = calledName(program, call)
  const what = name.length > 0 ? `\`${name}\`` : "this call"
  if (at.length !== 3) {
    return `${what} panics when its window is outside its buffer, and nothing proves it inside here`
  }
  const buf = argumentName(program, call, at[0], "buf")
  const off = argumentName(program, call, at[1], "off")
  // A literal count is the forward's own (`windowCount`), not an argument.
  const literal = at[2] < 0 && target !== null ? target.windowCount : -1
  const len = literal >= 0 ? `${literal}` : argumentName(program, call, at[2], "len")
  const args = call.children[1].children
  const start = literalValue(args[at[1]])
  const count = literal >= 0 ? literal : literalValue(args[at[2]])
  if (start > 0 && count > 0 && toI64(start) + toI64(count) < toI64(2147483647)) {
    return (
      `${what} panics when \`[${off}, ${off} + ${len})\` is outside \`${buf}\`, and nothing proves it inside here: ` +
      `guard the call with \`if (${buf}.length >= ${start + count})\`, or pass \`0\` and a count no larger than \`${buf}.length\``
    )
  }
  if (literal >= 0) {
    // The count is the callee's: only the offset and the buffer are the caller's to bound.
    const test =
      start === 0 ? `${buf}.length >= ${literal}` : `${off} >= 0 && ${off} + ${literal} <= ${buf}.length`
    return (
      `${what} panics when \`[${off}, ${off} + ${len})\` is outside \`${buf}\`, and nothing proves it inside here: ` +
      `guard the call with \`if (${test})\``
    )
  }
  return (
    `${what} panics when \`[${off}, ${off} + ${len})\` is outside \`${buf}\`, and nothing proves it inside here: ` +
    `pass \`0\` and a count no larger than \`${buf}.length\`, or a count written \`end - ${off}\` behind a guard — ` +
    `\`if (${off} >= 0 && ${off} <= end && end <= ${buf}.length)\` proves it`
  )
}

/**
 * A `nish:simd` load or store of `lanes` elements checks `0 <= i` and
 * `i + lanes <= xs.length` at once, so the guard `src/bounds.ts` credits
 * (`judgeVectorAccess`) stops `i` that many lanes short of the length.
 */
const vectorAdvice = (program: CheckedProgram, call: Node, lanes: i32): string => {
  const args = call.children[1].children
  const xs = siteLocalName(program, args[args.length - 2])
  const i = siteLocalName(program, args[args.length - 1])
  const checks = "a vector access checks its first and its last lane at once, so guard"
  // A guard is spelled only over names the access has; a field, call or
  // computed index gets the rule in words rather than a made-up variable.
  if (xs.length === 0 || i.length === 0) {
    return (
      `this vector access is not proven to keep all ${lanes} lanes in range here: ${checks} its index with ` +
      `a test that reaches the access and keeps it from 0 to ${lanes} short of the array's length`
    )
  }
  const length = program.f64Mode ? `toI32(${xs}.length)` : `${xs}.length`
  return (
    `\`${i}\` is not proven to keep all ${lanes} lanes in range for \`${xs}\` here: ${checks} it with a test that ` +
    `reaches the access — \`if (${i} >= 0 && ${i} <= ${length} - ${lanes})\` proves both ends`
  )
}

/** The local argument `k` of `call` names, or the literal it is, or `fallback` for any other expression. */
const argumentName = (program: CheckedProgram, call: Node, k: i32, fallback: string): string => {
  const args = call.children[1].children
  if (k < 0 || k >= args.length) {
    return fallback
  }
  const arg = unwrapBoundsParens(args[k])
  if (arg.kind === NodeKind.Number) {
    return arg.text
  }
  if (arg.kind === NodeKind.Member && arg.text === "length") {
    const holder = siteLocalName(program, arg.children[0])
    if (holder.length > 0) {
      return `${holder}.length`
    }
  }
  const name = siteLocalName(program, arg)
  return name.length > 0 ? name : fallback
}

/** The local a method call's receiver names, or `fallback`. */
const receiverName = (program: CheckedProgram, call: Node, fallback: string): string => {
  const callee = unwrapBoundsParens(call.children[0])
  if (callee.kind !== NodeKind.Member) {
    return fallback
  }
  const name = siteLocalName(program, callee.children[0])
  return name.length > 0 ? name : fallback
}

/** Whether `text` is a decimal literal, which a guard need not test. */
const isLiteralText = (text: string): boolean => {
  if (text.length === 0) {
    return false
  }
  for (let k = 0; k < text.length; k++) {
    const c = text.charCodeAt(k)
    if (c < 48 || c > 57) {
      return false
    }
  }
  return true
}

/**
 * The guard `0 <= start <= end <= xs.length` spelled over the call's own
 * names, less what a literal already says: no `0 >= 0`, and no `start <= end`
 * between two literals. `end` may be `xs.length` itself.
 */
const rangeGuard = (start: string, end: string, xs: string): string => {
  const parts: string[] = []
  const literalStart = isLiteralText(start)
  if (!literalStart) {
    parts.push(`${start} >= 0`)
  }
  if (end === `${xs}.length`) {
    if (start !== "0") {
      parts.push(`${start} <= ${end}`)
    }
    return parts.join(" && ")
  }
  if (start === "0" && !isLiteralText(end)) {
    parts.push(`${end} >= 0`)
  } else if (!literalStart || !isLiteralText(end)) {
    parts.push(`${start} <= ${end}`)
  }
  parts.push(`${end} <= ${xs}.length`)
  return parts.join(" && ")
}

/**
 * A range check not proven: `slice`, an array `set`, `String.fromBytes` or a
 * buffer call's window. Each names the guard `judgeRangeCheck` in
 * `src/bounds.ts` reads, over the call's own locals where it has them.
 */
const sliceAdvice = (program: CheckedProgram, node: Node): string => {
  const name = calledName(program, node)
  // An array's `slice` is `std/array.ts`'s, by the name the checker routed it to.
  const routed = name === "Array.prototype.slice" || name === "Array.prototype.sliceFrom"
  if (name === "slice" || routed) {
    // A routed one has its receiver as argument 0 (`checkAsTemplateCall` in `src/arrays.ts`).
    const first = routed ? 1 : 0
    const xs = routed ? argumentName(program, node, 0, "xs") : receiverName(program, node, "xs")
    const start = argumentName(program, node, first, "start")
    if (node.children[1].children.length < first + 2) {
      return (
        `\`slice\` panics when \`${start}\` is outside \`${xs}\`, and nothing proves it in range here: guard the ` +
        `call — \`if (${rangeGuard(start, `${xs}.length`, xs)})\` proves it`
      )
    }
    const end = argumentName(program, node, first + 1, "end")
    const guard =
      `\`slice\` panics when \`[${start}, ${end})\` is outside \`${xs}\`, and nothing proves it in range here: guard ` +
      `the call — \`if (${rangeGuard(start, end, xs)})\` proves it`
    const callee = unwrapBoundsParens(node.children[0])
    const onString = callee.kind === NodeKind.Member && program.nodeTypes[callee.children[0].id] === T_STRING
    return onString ? guard + ", or `substring` clamps the range instead" : guard
  }
  // A user method cannot be a slice site, so the member name alone is `String.fromBytes`.
  if (name === "fromBytes") {
    const bytes = argumentName(program, node, 0, "bytes")
    const start = argumentName(program, node, 1, "start")
    const end = argumentName(program, node, 2, "end")
    return (
      `\`String.fromBytes\` panics when \`[${start}, ${end})\` is outside \`${bytes}\`, and nothing proves it in ` +
      `range here: guard the call — \`if (${rangeGuard(start, end, bytes)})\` proves it`
    )
  }
  if (name === "set") {
    const dst = receiverName(program, node, "dst")
    const src = argumentName(program, node, 0, "src")
    return (
      `\`set\` panics when \`${src}\` does not fit in \`${dst}\` from its offset, and nothing proves it fits here: ` +
      `copy from offset 0 behind a guard — \`if (${src}.length <= ${dst}.length)\` proves \`${dst}.set(${src}, 0)\`; ` +
      `no proof reaches another offset yet, so for one ${OUT_OF_SCOPE}`
    )
  }
  const at = netRangeBuffer(name)
  const buf = argumentName(program, node, at, "buf")
  const off = argumentName(program, node, at + 1, "off")
  const len = argumentName(program, node, at + 2, "len")
  // A window of the whole buffer from 0 fails only by what a later argument does.
  if (off === "0" && len === `${buf}.length`) {
    return (
      `\`${name}\` panics when its window is outside \`${buf}\`, and a later argument may call something that ` +
      `changes \`${buf}\` after \`${buf}.length\` was read: compute that argument into a \`const\` before the call`
    )
  }
  if (off === "0") {
    return (
      `\`${name}\` panics when \`[0, ${len})\` is outside \`${buf}\`, and nothing proves it in range here: guard the ` +
      `count — \`if (${rangeGuard("0", len, buf)})\` proves it`
    )
  }
  return (
    `\`${name}\` panics when \`[${off}, ${off} + ${len})\` is outside \`${buf}\`, and nothing proves it in range ` +
    `here: pass an offset of 0 and guard the count — \`if (${len} >= 0 && ${len} <= ${buf}.length)\` proves it — ` +
    `or pass the rest of the buffer, \`${buf}.length - ${off}\`, with \`${off}\` guarded by ` +
    `\`if (${off} >= 0 && ${off} <= ${buf}.length)\`, or a window \`end - ${off}\`, with ` +
    `\`if (${off} >= 0 && ${off} <= end && end <= ${buf}.length)\``
  )
}

/**
 * A signed operation not proven to fit: bound it so the bounds walk proves it,
 * or, where it is meant to wrap, say so with an unsigned type of its width or
 * the drop-in `nish:unsafe` form of its operator, which is never checked.
 */
const overflowAdvice = (program: CheckedProgram, table: TypeTable, node: Node): string => {
  const op = node.text
  const type = program.nodeTypes[node.children[0].id]
  const signed = type >= 0 ? table.typeName(table.baseOf(type)) : "i32"
  const unsigned = signed === "i64" ? "u64" : "u32"
  return (
    `this \`${op}\` is not proven to fit \`${signed}\` here, and a signed overflow panics: bound its operands with a ` +
    "test the checker reads — a loop below a length or a limit, or a guard on the value — so the result is proven to fit, " +
    `or, if it is meant to wrap, compute in \`${unsigned}\` or write it as \`${wrappingForm(node)}\` from \`nish:unsafe\``
  )
}

/** The `nish:unsafe` call that computes what the operator at `node` computes, wrapping, spelled for `x` and `y`. */
const wrappingForm = (node: Node): string => {
  const op = node.text
  if (node.kind !== NodeKind.Binary) {
    if (op === "++") {
      return "x = wrappingAdd(x, 1)"
    }
    return op === "--" ? "x = wrappingSub(x, 1)" : "wrappingSub(0, x)"
  }
  let fn = "wrappingAdd"
  if (op === "*" || op === "*=") {
    fn = "wrappingMul"
  } else if (op === "-" || op === "-=") {
    fn = "wrappingSub"
  }
  return op.length === 2 ? `x = ${fn}(x, y)` : `${fn}(x, y)`
}

/** The guard a divisor needs: not zero, and for a signed division not `-1` either. */
const divideAdvice = (program: CheckedProgram, table: TypeTable, node: Node): string => {
  const name = siteLocalName(program, node.children[1])
  const d = name.length > 0 ? name : "d"
  const left = program.nodeTypes[node.children[0].id]
  const unsigned = left >= 0 && isUnsigned(table.baseOf(left))
  const what = name.length > 0 ? `the divisor \`${d}\`` : "the divisor"
  const bind = name.length > 0 ? "" : "bind it to a local and "
  if (unsigned) {
    return `${what} may be 0 here: ${bind}guard it with a test that reaches the division — \`if (${d} !== 0)\` proves it`
  }
  return (
    `${what} may be 0 here, or -1 with a dividend that may be the minimum: ` +
    `${bind}guard it with a test that reaches the division — \`if (${d} !== 0 && ${d} !== -1)\` proves it, and so does \`${d} > 0\``
  )
}

/** The NL9013 guard for a value entering a range, and what to do where no guard proves one. */
const rangeAdvice = (program: CheckedProgram, table: TypeTable, site: PanicSite): string => {
  const node = site.node
  if (isPrologueSite(program, site)) {
    return (
      "an exported function checks a ranged parameter on entry, because a caller outside the program may " +
      "pass anything, and no proof removes that check: take an `i32` and enter the range in the body, behind a guard"
    )
  }
  const stored = program.nodeCoercions[node.id] < 0
  const at = stored ? node.children[0] : node
  const range = program.nodeTypes[at.id]
  const spelled = table.typeName(range)
  if (stored) {
    const target = siteLocalName(program, at)
    const what = target.length > 0 ? `the value written to \`${target}\`` : "the value written back"
    return (
      `${what} is not proven to lie in ${spelled} here: declare the counter \`i32\` and give the range to ` +
      "the value that is used, where a guard proves it"
    )
  }
  const lo = table.rangeLo(range)
  const hi = table.rangeHi(range)
  const name = siteLocalName(program, node)
  if (name.length === 0 || (lo !== 0 && lo !== -2147483648)) {
    return (
      `this value is not proven to lie in ${spelled} here: bind it to an \`i32\` local and guard that local, ` +
      "for a range that starts at 0 or at the minimum, or enter it from a value whose type already lies in the range"
    )
  }
  let guard = `${name} >= 0 && ${name} <= ${hi}`
  if (lo !== 0) {
    guard = `${name} <= ${hi}`
  } else if (hi === 2147483647) {
    guard = `${name} >= 0`
  }
  return `\`${name}\` is not proven to lie in ${spelled} here: guard it with a test that reaches it — \`if (${guard})\` proves it`
}

/** Whether `site` is the check an exported function makes of its ranged parameters, recorded at its declaration. */
const isPrologueSite = (program: CheckedProgram, site: PanicSite): boolean => {
  for (const sig of program.functions) {
    if (sig.name === site.fn) {
      return sig.decl === site.node
    }
  }
  return false
}

/** The file builtins exit inside the runtime; `readFileSync` has a twin that answers `null` instead. */
const ioExitAdvice = (program: CheckedProgram, node: Node): string => {
  const name = calledName(program, node)
  if (name === "readFileSync") {
    return "`readFileSync` exits when the file cannot be read: call `readFileSyncOrNull`, which answers `null` instead"
  }
  return `\`${name}\` exits when the file cannot be written, and has no twin that answers instead: write it from a module outside the scope`
}
