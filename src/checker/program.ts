// The data model the checker fills and the emitter reads (stage0's `src/checker/program.ts`),
// for stage1 (docs/wp14-selfhost.md, milestone S3).
//
// Two changes of shape, both forced and both improvements:
//
//   - **Side tables are arrays indexed by `Node.id`**, not `WeakMap`s keyed by
//     node. the language has no `WeakMap`; a dense array is also one index rather
//     than a hash of a pointer, and the parser hands out the ids as it builds
//     the tree, so the size is known before the checker starts. The rule the
//     `WeakMap`s exist for still holds: the AST carries syntax only, the
//     checker records, and the emitter reads what was recorded rather than
//     re-deriving it.
//   - **A type is an `i32`** (`src/checker/types.ts`), so every `StaticType` field
//     here is a type id into the compilation's one `TypeTable`.
//
// Everything that can point at another module — a struct, a callee, a base
// class — is a reference to the object rather than an index, because an index
// would be into the wrong module's list. Everything local is an index.

import { isBuilderModule } from "../features/builder/builder"
import { isRegionModule } from "../features/region/region"
import { CheckContext } from "./context"
import { SourceFile } from "../diagnostics/diagnostics"
import { BuiltinExport } from "./nish-modules"
import { StringMap, StringSet } from "../support/map"
import { FLAG_ASYNC, FLAG_FOREIGN, Node, NodeKind } from "../syntax/nodes"
import { packageSymbolPrefix } from "../driver/packages"
import { PanicSite } from "../analysis/panics"
import {
  isAsyncModule,
  isCollectionsModule,
  isFailureModule,
  isJsonTypedModule,
  isMapExtrasModule,
  isMathModule,
  isArrayModule,
  isSortModule,
  isSecretModule,
} from "./std-modules"
import { Local } from "./symbols"
import { ABI_HOST, T_F32, T_F64, T_U64, TypeTable } from "./types"

/** What a `FunctionSig` is: a free function, a method, or a constructor. */
export const ROLE_FUNCTION: i32 = 0
export const ROLE_METHOD: i32 = 1
export const ROLE_CONSTRUCTOR: i32 = 2

export const STRUCT_CLASS: i32 = 0
export const STRUCT_INTERFACE: i32 = 1

/** One `await` in a function's body: the async function it awaits, and the expression that does. */
export class AwaitEdge {
  callee: FunctionSig
  site: Node

  constructor(callee: FunctionSig, site: Node) {
    this.callee = callee
    this.site = site
  }
}

/**
 * One function, method or constructor.
 *
 * Parameters are parallel arrays rather than a `Param[]`: a signature is read
 * far more often than it is built, and this is one allocation instead of one
 * per parameter. For a method or constructor `params[0]` is `this`.
 */
export class FunctionSig {
  /**
   * The LLVM symbol (`@name`), and the key the whole-program fact fixpoint is
   * kept under (`src/analysis/attributes.ts`). It is the declared identifier qualified
   * with the module's package prefix (WP21 S1, `src/driver/packages.ts`), which is
   * empty for the root package and so for every module of a single-package
   * program. `Owner.method` for a member, and `main` in the entry module is
   * `@nish_main`. A `declare function` is the exception: it is the C name as
   * written, in whichever package declares it (`docs/LANGUAGE.md` "Calling C").
   */
  name: string
  /** The identifier as written; for a method it reads `Owner.method`. */
  sourceName: string
  paramNames: string[]
  paramTypes: i32[]
  returnType: i32
  decl: Node
  /** The module that declares it, so pass 2 skips the ones it only imported. */
  origin: SourceFile | null
  exported: boolean
  role: i32
  /** The class this is a member of, or `null` for a free function. */
  owner: StructInfo | null
  /** A statement of the body was rejected: no IR is emitted for this program. */
  poisoned: boolean
  /**
   * WP18: set when this signature is one instantiation of a generic template
   * rather than a declared function. It carries the side tables the template's
   * body was checked into for *this* type-argument tuple, which every pass that
   * walks the body installs before it starts (`CheckedProgram.enterInstance`).
   */
  instance: Instantiation | null
  /**
   * WP29: which parameters are compile-time function parameters, parallel to
   * `paramNames` — or empty, which is every signature that has none. Such a
   * parameter is a position in the argument list and nothing else: it has no
   * LLVM parameter, no local in the body and no value at run time, and its
   * `paramTypes` entry is `void` so that an analysis indexing arguments by
   * position still lines up with the ones that do. `isCompileTime` is the
   * only reader, and the emitter's `emitCall` and `emitFunction` are what
   * skip the position (docs/wp23-language-surface.md §6).
   */
  compileTime: boolean[]
  /**
   * WP29: this function is called by an instantiation another module defines
   * — a private function or an arrow passed to an imported template — so it
   * cannot be `internal` (`exposeTo` in `src/checker/generics.ts`). It gets `hidden`
   * linkage rather than an exported one, and takes the public `Result` ABI,
   * because the `declare` the other module writes is the public one.
   */
  hidden: boolean
  /**
   * A host is handed this function by the build's description of its
   * exports (the wasm loader and `.d.ts`, the `--emit-header` listing, the
   * N-API shims): a root-package function its own module defines, which is
   * what `externalFunctions` in `src/interop/abi.ts` lists. Only such a
   * function takes the host's `Result` ABI under `hostCallsExports`; a std
   * or dependency export is called only by Nish (`markHostDescribed`).
   */
  described: boolean
  /**
   * WP29: an arrow written as a function argument and lifted into a function
   * of its own. Its body was checked where the arrow was written, into the
   * enclosing function's side tables, so pass 2 skips it.
   */
  lifted: boolean
  /** WP29: how many arrows have been lifted out of this function's body, for their symbols. */
  arrowCount: i32
  /**
   * WP51: this function's tag as a function reference: its position plus one
   * among the functions of its signature the program names in a value
   * position, in module then source order, so each signature numbers from 1;
   * 0 when nothing refers to it. Tag 0 is kept for stage 2's `null`
   * (docs/wp51-function-references.md §2.1).
   */
  refTag: i32
  /**
   * WP51: a member of a dispatcher another module generates (§2.3). It is
   * called from there, so it cannot be `internal`; it takes `hidden` linkage.
   * Kept apart from `hidden`, which also says every caller is unseen, so the
   * call-site ranges still enter it with the facts its callers meet.
   */
  refHidden: boolean
  /**
   * WP66 S6: a function some call names as a callback of a `declare function`
   * (`checkCallbackArgument` in `src/features/fnrefs/fnrefs.ts`). C calls it through the
   * entry its module defines beside it, which holds the call to the thread and
   * the call that registered it; it is `hidden` too, as C is a caller no pass sees.
   */
  callback: boolean
  /**
   * WP51: a dispatcher, `$ref.<S>.<place>`, which the checker generates for
   * every place a call reads a reference from (§2.3). It is artificial: no
   * line of the program is its own.
   */
  dispatcher: boolean
  /**
   * WP60: a `Dyn<I>` dispatcher, `$dyn.<module>.<I>.<method>.<n>`, which
   * switches on the value's tag to its members' methods. Like `dispatcher` it
   * is artificial, and only its body may read `.$tag` or narrow a `Dyn<I>`.
   */
  dynDispatcher: boolean
  /** WP60: the tags of a `Dyn<I>` dispatcher's members, beside `refMembers`, which holds their methods. */
  dynTags: i32[]
  /**
   * WP51: a dispatcher's members, in tag order: the arm for tag
   * `members[k].refTag`, or `dynTags[k]` in a `Dyn<I>` dispatcher.
   */
  refMembers: FunctionSig[]
  /** WP51: this function's number among the places of `src/features/fnrefs/places.ts`, or -1 before it has one. */
  refPlace: i32
  /**
   * WP51 (#3361): on the stand-in a reference argument gives a generic call,
   * the reference's type; -1 on every real function. The callee's
   * instantiation takes the reference at run time in that slot, and
   * `src/features/fnrefs/places.ts` names it for the slot's set and merges the
   * instantiations that share one.
   */
  refSlotType: i32
  /**
   * WP49: the async functions this one's body awaits or awaits all of, each
   * beside the call that does it — the await graph, which may not have a
   * cycle (`src/features/async/check.ts`, `rejectAwaitCycles`). A `spawn` is not an
   * edge: the spawner does not wait for the task, so it cannot close a cycle,
   * and the lowering does not make the spawner suspend.
   */
  awaits: AwaitEdge[]
  /** WP49: the cycle walk's colour: 0 unvisited, 1 on the path, 2 done. */
  awaitMark: i32
  /**
   * WP49 stage 5: whether the body awaits a wait on the executor
   * (`sleep`, `readable`, `writable` from `nish:async`), which suspends it
   * as an await of a function does but is no edge of the await graph.
   */
  waits: boolean
  /**
   * WP29: on an arrow argument, the locals of the function it is written in
   * that its body reads, in the order it first reads them (docs/LANGUAGE.md,
   * "Function parameters" and "Data parallelism"). Each is a parameter of
   * the arrow too, appended to `paramNames` after the ones it wrote, so the
   * analyses read it as the parameter it is in the IR. Every instance the arrow
   * is handed to carries the same values as parameters the emitter adds
   * (`capturesOf` in `src/features/parallel/parallel.ts`), and `captureHost` is the function
   * whose own locals they are read from. Empty everywhere else.
   */
  captures: Local[]
  captureHost: FunctionSig | null
  /**
   * Whether the arrow was given to an ordinary function parameter, which runs
   * it on this thread and may write through or keep what it captures, rather
   * than to a data-parallel form or a scope's `spawn`, whose rules keep every
   * capture read-only and inside the call. Escape analysis and the attributes
   * pass count only the first kind's captures as an escape.
   */
  capturesForCall: boolean
  /**
   * Whether this lifted arrow is the callback of a `forEach` the checker
   * rewrote (`rewrittenArrayMethod`), whose capture-write refusal names the
   * `for...of` loop that may assign what the arrow cannot.
   */
  forEachCallback: boolean
  /**
   * WP33 R2: the typed-array name the return type is spelled with, or `""`
   * (`annotationSpelling` in `src/checker/arrays.ts`). It is read where the signature
   * is collected, in the module that declares it, because that is the one
   * module whose `type` aliases the annotation names: a caller in another
   * module reads this rather than the annotation (#347).
   */
  returnSpelling: string
  /**
   * Per parameter, whether this body keeps the length of an array handed
   * there (`keepsParameter` in `src/analysis/bounds.ts`): 0 not yet known, 1 kept,
   * 2 not. Only an answer that rested on no assumption is written.
   */
  keepsLength: i32[]
  /**
   * Per parameter, parallel to `paramNames` (`this` included for a member),
   * the default a call that omits the argument passes, or `null`; empty when
   * no parameter has one. A default is a literal, an enum member or the
   * `null` of a `T | null` parameter, kept as a field initializer is so that
   * the caller's emitter writes it as the same constant
   * (`initializerConstant` in `src/codegen/classes.ts`), or the name of an
   * earlier parameter of the same scalar type, whose position is the
   * entry's `index`. Every parameter after the first with a default has one.
   */
  defaults: (FieldInfo | null)[]
  /**
   * WP66 S5: the parameters of a `declare function` written
   * `CountedBy<u8[], "n">`, and, parallel, the count each names. A named
   * buffer is outside WP53's positional runs; `foreignBufferCount` in
   * `src/analysis/attributes.ts` answers its count's position from the name.
   */
  countedBuffers: i32[]
  countedNames: string[]
  /**
   * WP99 S5: the positions of a `declare function`'s parameters written
   * `ByValue<T>`, and whether its result is. `paramTypes` and `returnType` keep
   * the plain `T`, so a caller is checked as if C took the pointer; only what
   * crosses the call differs (`src/codegen/c-abi.ts`).
   */
  byValueParams: i32[]
  byValueResult: boolean
  /**
   * WP99 S7: a `declare function` that ends in `...args: CVarArg[]`, C's own
   * `...`. The rest parameter has no entry in `paramTypes`, so an argument
   * from `paramTypes.length` on is a variable one: C's default promotions
   * apply to it, and the call is emitted through a `(…, ...)` function type.
   */
  variadic: boolean
  /** The parameter that is the format string of a variadic function's arguments, or -1, and its `FORMAT_*`. */
  formatIndex: i32
  formatKind: i32
  /**
   * The position of a final rest parameter `...xs: T[]`, or -1. A call
   * gathers the arguments from there on into one array literal
   * (`gatherRest` in `src/checker/declarations.ts`), so from the checker on
   * every pass sees a call that passes the array.
   */
  restIndex: i32
  /**
   * #2296: for a window guard (`src/contracts/window.ts`), the positions of its
   * buffer, offset and count parameters; for a method or function that
   * forwards to one, the call arguments (a method's leave `this` out) its
   * guard checks, the count -1 when the forward passes a literal; else empty.
   */
  window: i32[]
  /** #2296: the literal count a forward passes its guard (`window[2]` is then -1), else -1. */
  windowCount: i32
  /** #2296: a window guard's branch, the part that runs when the window is outside its buffer. */
  windowCheck: Node | null
  /** #2296: the guard a forwarding method or function hands its window to, else null (a guard has none). */
  windowGuard: FunctionSig | null
  /** #2296: the forwarding method's or function's call into its guard. */
  windowForward: Node | null
  /**
   * #2296: for a fault guard (`src/contracts/fault.ts`), the function whose
   * non-empty answer it panics with; for a constructor or method that
   * forwards to one, its guard's; else null.
   */
  fault: FunctionSig | null
  /** #2296: the call argument (`this` left out) the fault function is run on, or -1. */
  faultAt: i32
  /** #2296: a fault guard's branch, the part that runs on a fault. */
  faultCheck: Node | null
  /** #2296: the fault guard a forwarding constructor or method hands its argument to, else null. */
  faultGuard: FunctionSig | null
  /** #2296: the forwarding call into the fault guard. */
  faultForward: Node | null
  /**
   * #2296: a caller contract's held tests (`src/contracts/caller.ts`): the
   * leading `if (test) { panic(m) }` statements whose every comparison names
   * only parameters, so that a caller that proves each test false at its call
   * has proved the panic away; else empty.
   */
  precondition: Node[]
  /**
   * #2296: the comparisons of `precondition`, four entries each (shape, then
   * the parameter positions `p`, `q` and `b`, -1 where the shape has none;
   * `ATOM_*` in `src/contracts/caller.ts`); else empty.
   */
  preconditionAtoms: i32[]
  /**
   * #2296: the call that ends `precondition`'s run by forwarding into another
   * caller contract, whose comparisons `preconditionAtoms` holds mapped onto
   * this signature's parameters; else null.
   */
  preconditionForward: Node | null
  /** #2296: the caller contract `preconditionForward` calls; else null. */
  preconditionTarget: FunctionSig | null
  /**
   * WP28 `overloads`: the bodiless signatures written before this
   * implementation under `--compat`, each collected as a signature of its
   * own (`src/features/compat/overloads.ts`). Empty for every other function. A call is
   * checked against the implementation and then held to one of these.
   */
  overloads: FunctionSig[]

  /**
   * How many arguments a call must write: up to the first default, or the
   * rest parameter; every written parameter when there is neither.
   */
  requiredArity(): i32 {
    let i = 0
    while (i < this.defaults.length) {
      if (this.defaults[i] !== null) {
        return i
      }
      i = i + 1
    }
    return this.restIndex >= 0 ? this.restIndex : this.writtenArity()
  }

  /** Whether parameter `index` has a default (`defaults`). */
  defaultOf(index: i32): FieldInfo | null {
    return index < this.defaults.length ? this.defaults[index] : null
  }

  /** The parameters a call writes: every one but the captures an arrow appended (WP29). */
  writtenArity(): i32 {
    return this.paramNames.length - this.captures.length
  }

  /** Whether parameter `index` is a compile-time function parameter (WP29). */
  isCompileTime(index: i32): boolean {
    return index < this.compileTime.length && this.compileTime[index]
  }

  /**
   * WP29: whether this function exists because a call named a function for a
   * function-typed parameter — an instantiation that was given one, or an
   * arrow lifted out of such a call. A host has no way to name either: there
   * is no C spelling for "`apply` at `square`", and the arrow has no name at
   * all, so the interop sidecars describe neither.
   */
  compileTimeOnly(): boolean {
    return this.lifted || this.compileTime.length > 0
  }

  /**
   * Whether this signature's own module is not the only one that may call it:
   * exported, or `hidden` (WP29). The `Result` ABI and the linkage follow it.
   */
  visibleOutside(): boolean {
    return this.exported || this.hidden
  }

  /**
   * The `Result` ABI its calls use (`TypeTable.resultAbi`): a C function's is
   * the host's, whatever its visibility, since C wrote the other side.
   */
  resultAbi(table: TypeTable): i32 {
    return this.foreign() ? ABI_HOST : table.resultAbi(this.visibleOutside(), this.described)
  }

  /**
   * The body, or `null` when the declaration has none. A `BLOCK` for every
   * form but the concise arrow body (`=> n * 2`), which is the expression it
   * returns (docs/wp22-arrow-functions.md §4); the two callers that want a
   * statement list check `kind === NodeKind.Block` for themselves, and the analyses
   * that only walk the tree take either.
   */
  body(): Node | null {
    const node = this.decl.kind === NodeKind.Constructor ? this.decl.children[1] : this.decl.children[3]
    return node.kind === NodeKind.Empty ? null : node
  }

  /**
   * `declare function f(...): T;` — a C function this program calls but does not
   * define (WP27 S1). Derived from the parser's flag rather than stored, so
   * there is one place that decides what a foreign declaration is.
   *
   * `body()` above already answers `null` for one, because the parser puts the
   * empty node where the block goes; this is what tells a foreign declaration
   * apart from the other reason a body can be missing.
   */
  foreign(): boolean {
    return (this.decl.flags & FLAG_FOREIGN) !== 0
  }

  /** Whether the struct argument at `index` crosses by value (WP99 S5). */
  passesByValue(index: i32): boolean {
    return this.byValueParams.indexOf(index) !== -1
  }

  /** Whether a struct crosses the call by value in either direction (WP99 S5). */
  crossesByValue(): boolean {
    return this.byValueResult || this.byValueParams.length > 0
  }

  /** Whether the compiler wrote this to switch over a set: a reference's dispatcher (WP51) or a `Dyn<I>`'s (WP60). */
  isDispatcher(): boolean {
    return this.dispatcher || this.dynDispatcher
  }

  /**
   * WP49: `async function` or `async (...) =>` — a function a call reaches
   * only through `await`, `spawn` or `awaitAll` (`src/features/async/check.ts`).
   * Derived from the parser's flag, as `foreign` is, so an instantiation and
   * a lifted arrow answer for the declaration they were made from.
   */
  isAsync(): boolean {
    return (this.decl.flags & FLAG_ASYNC) !== 0
  }

  /**
   * WP49: an async function whose body awaits. It is lowered to a frame and
   * `<name>.resume` (`src/features/async/emit.ts`) rather than a plain call, and its
   * resume writes that frame and may answer "not yet", so its facts say it
   * writes and is not sure to return.
   */
  suspends(): boolean {
    return this.isAsync() && (this.awaits.length > 0 || this.waits)
  }

  /**
   * Whether this module *defines* the function rather than importing it. Pass
   * 1b appends an imported signature to the importer's `functions`, so the
   * emitter and the attribute analysis both need the distinction, and
   * `origin` is nullable until pass 1 fills it in.
   */
  definedIn(source: SourceFile): boolean {
    const origin = this.origin
    return origin !== null && origin === source
  }

  constructor(name: string, sourceName: string, decl: Node) {
    this.name = name
    this.sourceName = sourceName
    this.paramNames = []
    this.paramTypes = []
    this.returnType = 0
    this.decl = decl
    this.origin = null
    this.exported = false
    this.role = ROLE_FUNCTION
    this.owner = null
    this.poisoned = false
    this.instance = null
    this.compileTime = []
    this.hidden = false
    this.described = false
    this.lifted = false
    this.refTag = 0
    this.refHidden = false
    this.callback = false
    this.dispatcher = false
    this.dynDispatcher = false
    this.dynTags = []
    this.refMembers = []
    this.refPlace = -1
    this.refSlotType = -1
    this.arrowCount = 0
    this.awaits = []
    this.awaitMark = 0
    this.waits = false
    this.captures = []
    this.captureHost = null
    this.capturesForCall = false
    this.forEachCallback = false
    this.returnSpelling = ""
    this.keepsLength = []
    this.defaults = []
    this.countedBuffers = []
    this.countedNames = []
    this.byValueParams = []
    this.byValueResult = false
    this.variadic = false
    this.formatIndex = -1
    this.formatKind = 0
    this.restIndex = -1
    this.window = []
    this.windowCount = -1
    this.windowCheck = null
    this.windowGuard = null
    this.windowForward = null
    this.fault = null
    this.faultAt = -1
    this.faultCheck = null
    this.faultGuard = null
    this.faultForward = null
    this.precondition = []
    this.preconditionAtoms = []
    this.preconditionForward = null
    this.preconditionTarget = null
    this.overloads = []
  }
}

// What `CheckedProgram.switchCoverage` records of a `switch`.

/** Every instantiation's labels name each tag its union discriminant can hold, and there is no `default`. */
export const SWITCH_COVERED: i32 = 1
/** Some instantiation's labels leave a value of the discriminant unnamed, or the switch has a `default`. */
export const SWITCH_OPEN: i32 = 2

// WP29 P1: what an instantiation is to the data-parallel lowering
// (`src/features/parallel/parallel.ts` decides, `src/features/parallel/emit.ts` reads).

/** An ordinary instantiation, lowered as its body is written. */
export const PAR_NONE: i32 = 0
/** `parallelMapInto` from `nish/threads`: its call to `mapRange` becomes a region. */
export const PAR_MAP: i32 = 1
/** `parallelReduce` from `nish/threads`: its call to `reduceBlocks` becomes a region. */
export const PAR_REDUCE: i32 = 2
/** `mapRange`, `fromRange` or `reduceBlocks`: the loop one thread runs over its share of a region. */
export const PAR_CHUNK: i32 = 3
/** `ThreadScope.spawn` from `nish/threads` (WP29 P2): its call to `runTask` becomes a task on the scope. */
export const PAR_SPAWN: i32 = 4
/** `runTask`: what one task computes on its thread, and the store its scope makes at the join. */
export const PAR_TASK: i32 = 5
/** `parallelMap` from `nish/threads`: judged at its call like a map, and lowered as its body is written. */
export const PAR_MAP_NEW: i32 = 6
/** `parallelFrom` from `nish/threads`: its call to `fromRange` becomes a region. */
export const PAR_FROM: i32 = 7

/**
 * WP32: what an instantiation is to the emitter's `Map` lowering
 * (`mapIntrinsicRole` in `src/checker/generics.ts` decides, `src/features/collections/emit.ts` reads).
 */
export enum MapCall {
  /** An ordinary instantiation. */
  None = 0,
  /** `hashKey<K>` from `std/collections.ts` and `std/json-typed.ts`: every call is the key's hash, lowered in place. */
  HashKey = 1,
  /** `sameKey<K>`: every call is SameValueZero on two keys, lowered in place. */
  SameKey = 2,
  /** `reserve` from `nish/map`: every call is the table's `reserveSlots`. */
  Reserve = 3,
  /** `getOrInsert` from `nish/map`: every call is one `probe` and a write or a read through its answer. */
  GetOrInsert = 4,
  /** `storedKey<K>` from `std/collections.ts`: every call is the key an entry stores, lowered in place. */
  StoredKey = 5,
}

// Typed JSON: what an instantiation of one of `nish/json-typed`'s templates is to
// the emitter (`jsonRouteRole` in `src/features/json/typed.ts` decides, and
// `src/features/json/emit.ts` lowers every call in place from the class's fields).

/** An ordinary instantiation. */
export const JSON_NONE: i32 = 0
/** `jsonDecode<T>`: every call decodes an object into a `T`, with code written from `T`'s fields. */
export const JSON_DECODE: i32 = 1
/** `jsonEncode<T>`: every call writes a `T` as an object, with code written from `T`'s fields. */
export const JSON_ENCODE: i32 = 2
/**
 * `jsonDecodeUnion<T>`: every call decodes an object into a tagged union `T`,
 * picking the variant by the object's tag, with code written from the
 * variants' fields.
 */
export const JSON_DECODE_UNION: i32 = 3
/**
 * `jsonDecodeTable<T>` and `jsonDecodeTableCoerce<T>`: every call checks what
 * `jsonDecode<T>` does and writes the values into a `JsonTable<T>`, with code
 * written from `T`'s fields that makes no object.
 */
export const JSON_DECODE_TABLE: i32 = 4

/** Whether `route` is a call that reads JSON through a decoder. */
export const jsonRouteDecodes = (route: i32): boolean =>
  route === JSON_DECODE || route === JSON_DECODE_UNION || route === JSON_DECODE_TABLE

// WP32 S5: what a call is to a fused lookup (docs/wp32-map.md §9.1). The
// checker decides (`src/features/collections/fusion.ts`), and the attribute pass and the emitter
// read (`fusedCalleesOf` and `emitFusedCall` in `src/features/collections/emit.ts`).

/** An ordinary call. */
export const FUSE_NONE: i32 = 0
/** `m.has(k)`, the condition of a guarded write: the probe, whose answer the write reuses. */
export const FUSE_PROBE: i32 = 1
/** `m.get(k)` or `m.has(k)` inside an update's value: read from the update's probe, not a probe of its own. */
export const FUSE_USE: i32 = 2
/** `m.set(k, E)` whose `E` reads `k`: the probe, then `E`, then a write through the probe's answer. */
export const FUSE_UPDATE: i32 = 3
/** `m.set(k, E)` first in `if (m.has(k))`: the key is there, so it is `setValueAt`. */
export const FUSE_WRITE_FOUND: i32 = 4
/** `m.set(k, E)` first in `if (!m.has(k))`, or `s.add(x)` first in `if (!s.has(x))`: it is not, so it is `insertAt`. */
export const FUSE_WRITE_ABSENT: i32 = 5

/**
 * The fused calls of one body, by node id: each one's `FUSE_*` role, and the
 * id of the call whose probe it reads (its own, for a probe or an update).
 * Kept per instantiation, as every side table is, and as three short parallel
 * lists searched in order rather than a slot per node: a body has a handful
 * at most, and most have none, which costs nothing to ask.
 */
export class FusionTable {
  ids: i32[]
  roles: i32[]
  partners: i32[]

  constructor() {
    this.ids = []
    this.roles = []
    this.partners = []
  }

  /** Where `id` is in the lists, or -1. */
  find(id: i32): i32 {
    for (let i = 0; i < this.ids.length; i++) {
      if (this.ids[i] === id) {
        return i
      }
    }
    return -1
  }

  record(id: i32, role: i32, partner: i32): void {
    const at = this.find(id)
    if (at >= 0 && at < this.roles.length && at < this.partners.length) {
      this.roles[at] = role
      this.partners[at] = partner
      return
    }
    this.ids.push(id)
    this.roles.push(role)
    this.partners.push(partner)
  }

  roleOf(id: i32): i32 {
    const at = this.find(id)
    return at >= 0 && at < this.roles.length ? this.roles[at] : FUSE_NONE
  }

  partnerOf(id: i32): i32 {
    const at = this.find(id)
    return at >= 0 && at < this.partners.length ? this.partners[at] : -1
  }
}

// What a node is to a self-recursive checked sum emitted as a loop (`src/features/accumulate/check.ts`
// records, `src/features/accumulate/emit.ts` lowers). Kept in a `FusionTable` keyed by node id.

/** The declaration of a function whose recursive returns are all folded into one loop. */
export const ACC_FUNCTION: i32 = 1
/** `X + self(args)`, or `self(args) + Y`, in tail position: one turn of the loop. Its partner is the call. */
export const ACC_STEP: i32 = 2
/** A `c ? A : B` in tail position with a step in an arm: each arm is a tail of its own. */
export const ACC_SPLIT: i32 = 3

/**
 * One call of `parallelMapInto` or `parallelReduce`, recorded where it was
 * checked so that the rules which need the whole-program facts can be judged
 * once those exist (`Compilation.checkParallel`) and reported at the call.
 */
export class ParallelCall {
  /** The `NodeKind.Call`, in the module whose `parallelCalls` holds this. */
  node: Node
  /** The instantiation it calls, whose `functionArgs[0]` is the body. */
  sig: FunctionSig
  /**
   * The local a `parallelMapInto`'s `dst` names, or `null`: read when the call
   * is checked, in the tables of the body that holds it (an instantiation's
   * own, for a generic caller), because the rules run once the fixpoint has,
   * outside every body (`captureReachesDstMessage`).
   */
  dst: Local | null

  constructor(node: Node, sig: FunctionSig, dst: Local | null) {
    this.node = node
    this.sig = sig
    this.dst = dst
  }
}

/**
 * Every name under `node` that an arrow passed to a data-parallel form reads
 * as a capture (`Local.captureOf`), in source order. The arrow is a function
 * of its own, so a walk over the function around it passes over its body; a
 * rule that tracks a local of that function reads these instead, at the
 * arrow, which is where the call runs the body (WP29).
 */
export const capturedReads = (program: CheckedProgram, node: Node, out: Node[]): void => {
  if (node.kind === NodeKind.Ident) {
    const local = program.nodeLocals[node.id]
    if (local !== null && local.captureOf !== null) {
      out.push(node)
    }
  }
  for (const child of node.children) {
    capturedReads(program, child, out)
  }
}

/**
 * Whether `call` calls the value a local holds: `f(x)`, where `f` is a `const`
 * arrow, a parameter or a capture. Such a call gets its callee only once every
 * body has checked (`resolveReferences`), so until then it looks like a builtin
 * called by its own name, and a test that matches a builtin by its spelling
 * asks this first: a local may be called `panic` or `uncheckedGet`, and taking
 * it for the builtin drops a bounds check the program needs
 * (`tests/cases/bounds_guard_local_panic`, `bounds_local_unchecked`).
 */
export const callsLocal = (program: CheckedProgram, call: Node): boolean => {
  let callee = call.children[0]
  while (callee.kind === NodeKind.Paren) {
    callee = callee.children[0]
  }
  return callee.kind === NodeKind.Ident && program.nodeLocals[callee.id] !== null
}

/**
 * `nish:secret`: a question `secret(v)` leaves for the whole-program facts,
 * because the body that asks it cannot answer it alone: whether `sig`'s
 * result is a value nothing else holds (`param` is ""), or whether `sig` keeps
 * the parameter `param` it is handed. `Compilation.checkSecrets` asks it and,
 * when the answer is no, reports at `site`.
 */
export class SecretNeed {
  /** The argument of the `secret(...)` call, in the module whose `secretNeeds` holds this. */
  site: Node
  sig: FunctionSig
  param: string
  /** How the diagnostic names the value with the second reference: `` `raw` ``. */
  what: string
  /** Where the reference is made, as the diagnostic quotes it, or "" for a result. */
  via: string
  /** How to make a copy of the value, as the diagnostic suggests it. */
  copy: string

  constructor(site: Node, sig: FunctionSig, param: string, what: string, via: string, copy: string) {
    this.site = site
    this.sig = sig
    this.param = param
    this.what = what
    this.via = via
    this.copy = copy
  }
}

/**
 * WP29 P3: the channels a scope seals before it joins (`src/features/parallel/emit.ts`):
 * every `const ch = new Channel<T>()` whose scope it is (C2, C4), by the
 * declarator, whose local the emitter reads where the scope's `using` is.
 */
export class ScopeChannels {
  /** The `NodeKind.VarDecl` of the `using s = scope()`. */
  scope: Node
  /** The `NodeKind.VarDecl` of each channel. */
  channels: Node[]

  constructor(scope: Node) {
    this.scope = scope
    this.channels = []
  }
}

/**
 * The compile-time function parameters in scope (WP29): each parameter name of
 * the instantiation whose body is being checked, and the function its call
 * site named for it. `typeBindings` is the type half of the same idea, and this
 * is the whole of how `f(x)` in a template body becomes a direct call to
 * `square` in `apply<i32, square>`.
 */
export class FunctionBindings {
  names: string[]
  sigs: FunctionSig[]

  constructor() {
    this.names = []
    this.sigs = []
  }

  add(name: string, sig: FunctionSig): void {
    this.names.push(name)
    this.sigs.push(sig)
  }

  /** The function bound to `name`, or `null` when `name` is not a function parameter here. */
  get(name: string): FunctionSig | null {
    let i = 0
    while (i < this.names.length) {
      if (this.names[i] === name) {
        return this.sigs[i]
      }
      i = i + 1
    }
    return null
  }
}

/**
 * What a template's `<T extends Shape>` clauses resolved to (WP18 G6): one
 * struct type id per type parameter, in declaration order, or -1 for a
 * parameter written without `extends` and for one whose constraint was
 * refused. Resolved once, in the template's own module with no type parameter
 * bound, the first time anybody asks — which is its declaration in pass 1, or
 * an earlier request for it — so a bad constraint is reported once per
 * template however many instantiations there are.
 */
export class ConstraintList {
  types: i32[]
  resolved: boolean
  /** Set while the list is being resolved, so a constraint that names its own template does not loop. */
  resolving: boolean

  constructor() {
    this.types = []
    this.resolved = false
    this.resolving = false
  }

  /** The constraint of parameter `index`, or -1 when it has none (or is not resolved yet). */
  at(index: i32): i32 {
    return index >= 0 && index < this.types.length ? this.types[index] : -1
  }
}

/**
 * A generic function declaration (WP18). Nothing about it is resolved: the
 * parameter and return annotations mention `typeParams`, so they mean nothing
 * until an instantiation binds them, and a template therefore has no signature,
 * no symbol and no entry in `functions`.
 *
 * WP29: a function with a function-typed parameter is one too, with or without
 * type parameters, because each callee a call gives it is an instantiation of
 * its own (`Instantiation.functionArgs`). Such a parameter is read off `decl`
 * whenever it is needed (`isFunctionParameter` in `src/checker/generics.ts`), so
 * nothing about it is stored here.
 */
export class TemplateInfo {
  /**
   * The identifier as written; what every diagnostic about the template names.
   * A generic method's reads `Owner.method`, with the owner as `typeName`
   * spells it (`Box<i32>.pick`), so its instantiations display as
   * `Box<i32>.pick<string>` (WP18 G8).
   */
  sourceName: string
  /**
   * The receiver of a generic method (WP18 G8), or `null` for a function. A
   * method template is minted per receiver struct — once for a declared class,
   * once per instantiation of a generic one — so one template is one
   * (receiver × method) and its instantiations are keyed by the method tuple.
   */
  owner: StructInfo | null
  /** `<T, U>` in declaration order; an instantiation's tuple has the same order. */
  typeParams: string[]
  /** Each parameter's constraint (WP18 G6); see `ConstraintList`. */
  constraints: ConstraintList
  /** The `NodeKind.FunctionDecl` node, in either spelling. */
  decl: Node
  origin: SourceFile
  exported: boolean
  /** How many instantiations it has produced, for the per-template cap. */
  count: i32
  /**
   * The module that declares it, which is where every instantiation of it is
   * made (WP18 G7).
   *
   * A template is monomorphised in the scope its body was written in, whoever
   * asked: the annotations it resolves name that module's classes and its own
   * imports, and its symbols belong to that module's package. A request from
   * another module is forwarded here rather than answered where it was written.
   */
  home: CheckContext

  constructor(sourceName: string, decl: Node, origin: SourceFile, home: CheckContext) {
    this.sourceName = sourceName
    this.owner = null
    this.typeParams = []
    this.constraints = new ConstraintList()
    this.decl = decl
    this.origin = origin
    this.exported = false
    this.count = 0
    this.home = home
  }
}

/**
 * A generic class or interface declaration (WP18 G5). It is `TemplateInfo` one
 * level up: nothing below the name is resolved, because the field, method and
 * heritage annotations mention the type parameters and mean nothing until an
 * instantiation binds them.
 */
export class StructTemplateInfo {
  /** The identifier as written; what every diagnostic about the template names. */
  sourceName: string
  /**
   * What an instantiation's symbol is built on (WP57 S3d): `sourceName`, or
   * `a$.Box` for a private template whose name another module also declares.
   */
  symbol: string
  /** Whether another module declares a class or interface of this name (WP57 S3d). */
  clashes: boolean
  /** `STRUCT_CLASS` or `STRUCT_INTERFACE`; an instantiation inherits it. */
  kind: i32
  /** `<T, U>` in declaration order; an instantiation's tuple has the same order. */
  typeParams: string[]
  /** Each parameter's constraint (WP18 G6); see `ConstraintList`. */
  constraints: ConstraintList
  /** The `NodeKind.Class` or `NodeKind.Interface` node. */
  decl: Node
  origin: SourceFile
  exported: boolean
  /**
   * Whether a generic class names an instantiation of this interface in its
   * `implements` clause (`implements Cell<T>`, `implements Cell<i32>`). Which
   * instantiation a template's `Cell<T>` reaches is known only once the class
   * is instantiated, after module storage is checked, so every instantiation
   * of the interface counts as implemented for storage (WP50 §5.1).
   */
  implemented: boolean
  /** How many instantiations it has produced, for the per-template cap. */
  count: i32
  /** The module that declares it; `TemplateInfo.home` one level up (WP18 G7). */
  home: CheckContext

  constructor(sourceName: string, kind: i32, decl: Node, origin: SourceFile, home: CheckContext) {
    this.sourceName = sourceName
    this.symbol = sourceName
    this.clashes = false
    this.kind = kind
    this.typeParams = []
    this.constraints = new ConstraintList()
    this.decl = decl
    this.origin = origin
    this.exported = false
    this.count = 0
    this.home = home
    this.implemented = false
  }

  /** Whether `symbol` carries the module's path (WP57 S3d). */
  qualified(): boolean {
    return this.symbol !== this.sourceName
  }
}

/**
 * One (struct template, type-argument tuple): the ordinary struct it names.
 *
 * `docs/wp18-generics.md` §3c is what makes this affordable — `info` is an
 * ordinary `StructInfo` called `Box$i32`, so the layout computation, the
 * `implements` check, the struct type declarations, the debug info and the C
 * header all work on it with no change at all. What this record adds is the
 * memory of which *arguments* produced it, which the termination rule and
 * inference read back because the struct type itself carries none.
 */
export class StructInstantiation {
  template: StructTemplateInfo
  /** One concrete type id per entry of `template.typeParams`, in that order. */
  typeArgs: i32[]
  info: StructInfo
  /** Type parameter name -> the type id it stands for. */
  bindings: StringMap
  /**
   * The struct instantiation whose members or whose method body asked for this
   * one, or `null` for one named by ordinary code. The chain is what the
   * termination rule walks and what its diagnostic quotes.
   */
  from: StructInstantiation | null

  constructor(template: StructTemplateInfo, typeArgs: i32[], info: StructInfo, bindings: StringMap) {
    this.template = template
    this.typeArgs = typeArgs
    this.info = info
    this.bindings = bindings
    this.from = null
  }
}

/**
 * Whether `sig` is an instance of `std/array.ts`'s `slice` or `sliceFrom`,
 * what `xs.slice(a, b)` and `xs.slice(a)` compile to. Its range check is its
 * one panic, in `sliceOutOfRange`, and `src/analysis/bounds.ts` judges that range at
 * the call, as `s.slice` is judged (`PANIC_SLICE` in `src/analysis/panics.ts`).
 */
export const isArraySliceInstance = (sig: FunctionSig): boolean => {
  const instance = sig.instance
  if (instance === null) {
    return false
  }
  const template = instance.template
  if (template === null || template.owner !== null) {
    return false
  }
  if (template.sourceName !== "slice" && template.sourceName !== "sliceFrom") {
    return false
  }
  const home = template.home.program
  return isArrayModule(home.packageName, home.source.path)
}

/**
 * One (template, type-argument tuple): the specialised function it names, and
 * the side tables its body is checked into.
 *
 * The tables are a full copy rather than a window on the template's node-id
 * span (`docs/wp18-generics.md` §3d's fallback): it costs memory on a program
 * that instantiates something and nothing at all on one that does not, and it
 * needs no invariant about how the parser hands out ids.
 */
export class Instantiation {
  /**
   * The generic function or generic method this specialises (a *request*), or
   * `null` when it is a non-generic method or the constructor of an
   * instantiated generic class, collected with its class — which needs the
   * overlay and the type bindings for exactly the same reason and has no
   * template of its own, because the class is the template (WP18 G5). A
   * generic method of a generic class has both this and `owner`: its own type
   * parameters come from the template, its class's from the owner (WP18 G8).
   */
  template: TemplateInfo | null
  /**
   * The instantiated class whose parameters are bound in this body: the class
   * a collected member belongs to, or the receiver of a generic method (WP18
   * G8), set alongside `template` when that method is itself generic. `null`
   * for a free function and for a generic method of a declared class.
   */
  owner: StructInstantiation | null
  /** One concrete type id per entry of `template.typeParams`, in that order. */
  typeArgs: i32[]
  sig: FunctionSig
  /** Type parameter name -> the type id it stands for. */
  bindings: StringMap
  nodeTypes: i32[]
  nodeLocals: (Local | null)[]
  nodeConstants: (ConstInfo | null)[]
  nodeCallees: (FunctionSig | null)[]
  nodeCoercions: i32[]
  nodeCaseValues: i64[]
  /**
   * The bounds proofs over this body (`src/analysis/bounds.ts`), kept per
   * instantiation like every table above: `rs[0] = x` stores a pointer when
   * `T` is a class and rewrites a record in place when `T` is one, so the same
   * template node can be proven in `walk$Box` and not in `walk$Rec`. A table
   * shared by the template's node ids would let either verdict decide both.
   */
  nodeProvenIndex: boolean[]
  nodeProvenClamp: boolean[]
  nodeProvenRange: boolean[]
  nodeProvenNoOverflow: boolean[]
  /** The `dst.set(src)` calls whose two arrays are proven distinct, per instantiation like the proofs above. */
  nodeDisjointCopy: boolean[]
  /** What each object spread copies, per instantiation: a later spread's fields may depend on a type argument. */
  nodeSpreadCopies: (SpreadCopy | null)[]
  /** WP32 S5: the fused lookups of this body, which may differ by type argument like every table above. */
  fusion: FusionTable
  /**
   * The instantiation whose body asked for this one, or `null` for one
   * requested from ordinary code. The chain is what the termination rule walks
   * and what its diagnostic quotes.
   */
  from: Instantiation | null
  /**
   * WP29: the function each compile-time function parameter was given, in
   * parameter order — the third component of the instantiation key, after the
   * template and the type arguments, and mangled into the symbol beside them
   * (`instanceSymbol`). Empty for a template that takes no function.
   */
  functionArgs: FunctionSig[]
  /** WP29: the same, by parameter name, as the body sees them. */
  functionBindings: FunctionBindings
  /** WP29 P1: one of the `PAR_*` roles; `PAR_NONE` for everything but `nish/threads`'s four templates. */
  parallel: i32
  /** WP32: the `MapCall` role; `MapCall.None` for everything but `std/collections.ts`'s two intrinsics. */
  mapIntrinsic: MapCall
  /** One of the `JSON_*` roles; `JSON_NONE` for everything but `nish/json-typed`'s two templates. */
  jsonRoute: i32
  /**
   * WP29 P3: on a `spawn` instance, where each channel its task may send on is
   * in the task's argument — `""` for the argument itself, or the name of its
   * field — which the spawn counts as a sender until the task returns
   * (`src/features/parallel/emit.ts`). Empty for everything else.
   */
  channelSenders: string[]
  /**
   * WP51 (#3361): the parameter index of each slot that takes a reference at
   * run time instead of a function at compile time, beside the stand-in
   * `functionArgs` holds for it. Empty for everything else.
   */
  refSlots: i32[]
  refStandIns: FunctionSig[]
  /** Each slot's index into `functionArgs`. */
  refArgs: i32[]
  /** The symbol before its function arguments' segments, which a merge renames from. */
  refBase: string
  /** WP51 (#3361): the calls that name this instantiation, each beside the callee table it is recorded in, so a merge can repoint them. */
  refCalls: Node[]
  refTables: (FunctionSig | null)[][]

  constructor(
    template: TemplateInfo | null,
    typeArgs: i32[],
    sig: FunctionSig,
    bindings: StringMap,
    nodeCount: i32
  ) {
    this.template = template
    this.owner = null
    this.functionArgs = []
    this.functionBindings = new FunctionBindings()
    this.parallel = PAR_NONE
    this.mapIntrinsic = MapCall.None
    this.jsonRoute = JSON_NONE
    this.channelSenders = []
    this.refSlots = []
    this.refStandIns = []
    this.refArgs = []
    this.refBase = ""
    this.refCalls = []
    this.refTables = []
    this.typeArgs = typeArgs
    this.sig = sig
    this.bindings = bindings
    this.nodeTypes = new Array<i32>(nodeCount)
    this.nodeLocals = new Array<Local | null>(nodeCount)
    this.nodeConstants = new Array<ConstInfo | null>(nodeCount)
    this.nodeCallees = new Array<FunctionSig | null>(nodeCount)
    this.nodeCoercions = new Array<i32>(nodeCount)
    this.nodeCaseValues = new Array<i64>(nodeCount)
    this.nodeProvenIndex = new Array<boolean>(nodeCount)
    this.nodeProvenClamp = new Array<boolean>(nodeCount)
    this.nodeProvenRange = new Array<boolean>(nodeCount)
    this.nodeProvenNoOverflow = new Array<boolean>(nodeCount)
    this.nodeDisjointCopy = new Array<boolean>(nodeCount)
    this.nodeSpreadCopies = new Array<SpreadCopy | null>(nodeCount)
    this.fusion = new FusionTable()
    this.from = null
    let i = 0
    while (i < nodeCount) {
      this.nodeTypes[i] = -1
      this.nodeCoercions[i] = -1
      i = i + 1
    }
  }

  /**
   * WP51: lengthen every table to `nodeCount`, as `CheckedProgram.growTables`
   * does, for the nodes a dispatcher's call adds after this body was checked.
   * Idempotent, so a table shared with an outer instantiation grows once.
   */
  growTables(nodeCount: i32): void {
    const zero: i64 = 0
    const noLocal: Local | null = null
    const noConstant: ConstInfo | null = null
    const noSig: FunctionSig | null = null
    const noCopy: SpreadCopy | null = null
    while (this.nodeTypes.length < nodeCount) {
      this.nodeTypes.push(-1)
      this.nodeLocals.push(noLocal)
      this.nodeConstants.push(noConstant)
      this.nodeCallees.push(noSig)
      this.nodeCoercions.push(-1)
      this.nodeCaseValues.push(zero)
      this.nodeProvenIndex.push(false)
      this.nodeProvenClamp.push(false)
      this.nodeProvenRange.push(false)
      this.nodeProvenNoOverflow.push(false)
      this.nodeDisjointCopy.push(false)
      this.nodeSpreadCopies.push(noCopy)
    }
  }

  /**
   * WP29: read and write `outer`'s side tables rather than tables of this
   * instantiation's own. An arrow lifted out of an instantiation's body is
   * checked where it was written, in the middle of that body, so its nodes'
   * types are recorded in the body's tables — and a node is checked once per
   * enclosing instantiation, which is exactly once per lifted arrow, so there
   * is never a second answer for the tables to hold.
   */
  shareTablesOf(outer: Instantiation): void {
    this.nodeTypes = outer.nodeTypes
    this.nodeLocals = outer.nodeLocals
    this.nodeConstants = outer.nodeConstants
    this.nodeCallees = outer.nodeCallees
    this.nodeCoercions = outer.nodeCoercions
    this.nodeCaseValues = outer.nodeCaseValues
    this.nodeProvenIndex = outer.nodeProvenIndex
    this.nodeProvenClamp = outer.nodeProvenClamp
    this.nodeProvenRange = outer.nodeProvenRange
    this.nodeProvenNoOverflow = outer.nodeProvenNoOverflow
    this.nodeDisjointCopy = outer.nodeDisjointCopy
    this.nodeSpreadCopies = outer.nodeSpreadCopies
    this.fusion = outer.fusion
  }
}

/**
 * What one `...s` in an object literal copies (`checkObjectLiteral`): the
 * spread itself and the file it is written in, the struct types of its source and of the literal, and the
 * fields the emitter loads from the source and stores into the literal, by
 * name -- the source's fields less every one a later entry of the literal
 * sets, since the later entry wins.
 */
export class SpreadCopy {
  at: Node
  file: SourceFile
  source: i32
  into: i32
  fields: string[]

  constructor(at: Node, file: SourceFile, source: i32, into: i32, fields: string[]) {
    this.at = at
    this.file = file
    this.source = source
    this.into = into
    this.fields = fields
  }
}

/**
 * WP61 S1: one keyword of a field's `constraints` in its class's `json`
 * options, checked by the decoder right after the field's value is read.
 */
export class JsonConstraint {
  /**
   * A bound as decimal text (an integer field), the exact `f64`'s decimal
   * text, or JSON number text (a `JsonNumber` field and `multipleOf` on an
   * `f64`); the pattern for `pattern`; empty otherwise.
   */
  text: string
  /** `enum` and `const`'s values: string contents, or integer decimal text. */
  values: string[]
  /** The keyword, as `JSON_KEYWORD_*` in `std/json-typed.ts` numbers it. */
  keyword: i32
  /** `format`'s id from `jsonFormatId`; the count for a length, item or property bound. */
  value: i32
  /**
   * The `nish/json-constraints` function the decoder calls to check it, bound
   * in the class's module; `null` for a check the decoder writes inline.
   */
  check: FunctionSig | null

  constructor(keyword: i32, text: string, value: i32) {
    this.keyword = keyword
    this.text = text
    this.values = []
    this.value = value
    this.check = null
  }
}

/** A field of a class or interface, with its computed layout slot. */
export class FieldInfo {
  name: string
  type: i32
  /** Position in the LLVM struct body (`getelementptr ... i32 0, i32 <index>`). */
  index: i32
  /** Byte offset, laid out exactly as clang lays out the equivalent C struct. */
  offset: i32
  /** `readonly` fields may only be assigned through `this` in the constructor. */
  readonly: boolean
  /** Named in the class's `json.optional`: a missing key sets the field to its initializer. */
  jsonOptional: boolean
  /**
   * Has no key of its own: a presence field named in the class's
   * `json.presence`, set by a decoding, or the class's `json.rest` field,
   * which holds the keys the class does not declare. Neither route reads or
   * writes it as a key.
   */
  jsonOffWire: boolean
  /**
   * Whether the array this field holds is a slice inside the object: its
   * `len` and `data`, one LLVM member `{ i64, i8* }`, with the elements in a
   * block of their own and no header (`src/analysis/inline-arrays.ts`). For a field
   * the inline rule admits whose lengths are not all known, or too long for
   * `inlineCapacity` slots.
   */
  boxed: boolean
  /** `x: number = 0`, stored before the constructor body runs; else `null`. */
  initializer: Node | null
  decl: Node
  /**
   * The `boolean` field the class's `json.presence` names for this one: a
   * decoding sets it to whether the input gave this field's key. `null` when
   * no presence field records this one.
   */
  jsonPresence: FieldInfo | null
  /**
   * Why `jsonDecodeTable` cannot write the `new C(...)` a `json.optional` field
   * is initialized with, or `""`. Asked where the class is declared, since the
   * classes its defaults name resolve only there.
   */
  jsonNoRow: string
  /**
   * The number of element slots an array field holds inside its object, or -1
   * for a field laid out as it always was. Decided once the whole program is
   * checked (`src/analysis/inline-arrays.ts`): an inline field is the array header and
   * `inlineCapacity` slots, one LLVM member `{ %struct.nish_array, [K x T] }`,
   * so `index` does not move and `offset` is recomputed.
   */
  inlineCapacity: i32
  /**
   * The integer of an enum member initializer, `kind: Kind = Kind.Array`,
   * folded when the field is collected. Here rather than in `nodeEnumValues`
   * because the emitter that stores it may be another module's
   * (`initializerConstant`).
   */
  initializerValue: i32
  /**
   * WP33 R2: the typed-array name the field is declared with, or `""`, read
   * in the declaring module for the reason `FunctionSig.returnSpelling` is.
   */
  spelling: string
  /**
   * The key typed JSON reads and writes the field under: its name, or the one
   * the class's `static readonly json` gives it in `rename`
   * (`src/features/json/typed.ts`, docs/LANGUAGE.md, "Typed JSON").
   */
  wireName: string
  /**
   * WP27 S4.1: the layout class this field of a layout class embeds by
   * value, as C embeds a nested struct; `null` for any other field. The
   * LLVM member is `%struct.<nested>`, not a pointer, and a read is the
   * address of that member inside the object (`emitPropertyAccess`).
   */
  nested: StructInfo | null
  /** WP61 S1: the field's `constraints`, in the order the decoder checks them. */
  jsonConstraints: JsonConstraint[]
  /**
   * WP48: the field is a link, typed exactly `R` or `R | null` for a compact
   * `R`, stored as a 32-bit offset into the reserved range: an LLVM `i32`
   * slot 4 wide and 4 aligned, decoded by `loadField` and encoded by
   * `storeField` (`src/codegen/classes.ts`). Set by `computeLayout` where the
   * build compresses (`CheckContext.compressLinks`); false everywhere else.
   */
  link: boolean
  /**
   * `unit?: string = "day"`, a class field marked `?` with a literal
   * initializer: an object literal of the class may leave it out and store
   * the initializer instead (`checkObjectLiteral`, `omittedDefaults`).
   */
  optional: boolean
  /**
   * The field `ref` of a class whose `json` options say `ref: true`: read
   * from the key `$ref`, optional, and followed by `jsonResolveRef`.
   */
  jsonRef: boolean
  /**
   * Whether the field's type is spelled with `number`, whose width
   * `--number-mode` chooses, so that it is no member of a C union.
   */
  viaNumber: boolean
  /**
   * WP66 S4: the element count of a fixed-length array field of a layout
   * class, `h: Record<integer<0, 4>, u32>` for C's `unsigned h[5]`, or -1
   * for any other field. `type` is then the element's type: the LLVM member
   * is `[N x T]` inside the object, read and written only by index
   * (`cArrayField`), so every pass that sizes or walks fields sees a scalar.
   */
  cLength: i32
  /**
   * WP99 S6: the byte offset a `CAt<T, Offset>` or a `CBits<T, N, At>` field
   * of a layout class states, or -1 where the field follows the one before.
   */
  cOffset: i32
  /**
   * WP99 S6: the bits a `CBits<T, N>` field of a layout class holds, or -1 for
   * a field that is whole bytes. `type` is the bitfield's declared C type.
   */
  bitWidth: i32
  /**
   * The first bit of a bitfield inside the byte at `offset`, 0 to 7 from the
   * least significant; 0 for any other field.
   */
  bitOffset: i32
  /**
   * WP99 S6: on a C tagged union, a `declare class` field whose type is a
   * union of interfaces, the payload each variant holds in the union's bytes:
   * in `TypeTable.variantsOf`'s order, one field at offset 0 with the
   * variant's second field's name and type. Empty on every other field.
   */
  tagged: FieldInfo[]
  /** The value of `tagBy` that selects each entry of `tagged`. */
  tagValues: i32[]
  /** The field of the same class whose value says which of `tagged` is there, or `null`. */
  tagBy: FieldInfo | null
  /**
   * The class a `new` initializer constructs (`child: Leaf = new Leaf(0)`),
   * set once every constructor's signature is known
   * (`resolveNewInitializers` in `src/checker/structs.ts`); `null` for any other
   * initializer, and for a `new` the checker refused.
   */
  initNew: StructInfo | null
  /**
   * The constant arguments of `initNew`'s constructor, one per argument
   * written, each a carrier typed as its parameter and holding its literal
   * as `initializer`, so the emitter writes them as it writes any
   * initializer (`initializerConstant`); a parameter left out passes its
   * default, as at any call.
   */
  initArgs: FieldInfo[]
  /**
   * WP67 S2: on an `Error` implementer's `name` field, the class whose tag it
   * holds; `null` on any other field. The emitter stores the address of that
   * class's `@.errname.<tag>` constant, not a private copy of the literal, so
   * a pointer compare names the class (`errorTagName` in `src/codegen/classes.ts`).
   */
  errorClass: StructInfo | null

  constructor(name: string, type: i32, decl: Node) {
    this.name = name
    this.errorClass = null
    this.initNew = null
    this.initArgs = []
    this.nested = null
    this.link = false
    this.cLength = -1
    this.cOffset = -1
    this.bitWidth = -1
    this.bitOffset = 0
    this.tagged = []
    this.tagValues = []
    this.tagBy = null
    this.viaNumber = false
    this.type = type
    this.index = 0
    this.offset = 0
    this.readonly = false
    this.initializer = null
    this.optional = false
    this.initializerValue = 0
    this.decl = decl
    this.inlineCapacity = -1
    this.boxed = false
    this.spelling = ""
    this.wireName = name
    this.jsonOptional = false
    this.jsonPresence = null
    this.jsonNoRow = ""
    this.jsonOffWire = false
    this.jsonRef = false
    this.jsonConstraints = []
  }

  /** Whether the array this field holds lives inside the object (`inlineCapacity`). */
  inline(): boolean {
    return this.inlineCapacity >= 0
  }
}

/**
 * WP89 S5a: one field a handle class owns. `close` is the C function its
 * dispose names on it, or `null` for a field of another handle class, which
 * its own dispose closes (`child`). Set by `src/features/handles/handles.ts` once the dispose
 * is found sound.
 */
export class OwnedField {
  name: string
  /** The C function that closes the field, or `null` for a handle-class field. */
  close: FunctionSig | null
  /** The handle class the field holds, or `null` for a native pointer. */
  child: StructInfo | null
  /**
   * Whether every exit tests the field for `null` before it closes it: the
   * dispose closes it behind its own `!== null` test (§4b shape 2), or the
   * field holds a handle class `| null`.
   */
  tested: boolean
  /**
   * For a handle-class field: the index of the constructor parameter that
   * `this.<name> = <param>` at the top of the constructor moves into it, or
   * -1. A fresh handle passed there is owned from then on.
   */
  sink: i32
  /** The statement that moves the parameter in, or `null`. */
  sinkAt: Node | null

  constructor(name: string) {
    this.name = name
    this.close = null
    this.child = null
    this.tested = false
    this.sink = -1
    this.sinkAt = null
  }
}

/** A class or interface: one `%struct.<symbol>` LLVM type with fixed fields. */
export class StructInfo {
  /**
   * The source name: what a module looks a declared struct up by and what a
   * message prints. An instantiation's is its mangled name over source names
   * (`Box$i32`). Two structs of one program may share it, so it is never an
   * identity: compare `symbol` or `type`.
   */
  name: string
  /**
   * The symbol (WP57 S3a): the struct's identity across modules, the name its
   * `TypeTable` id is interned under. Equal to `name`, except for a private
   * class or interface whose name another module also declares (S3d,
   * `a$.Node`) and an instantiation of or over one (`a$.Box$i32`).
   */
  symbol: string
  /**
   * Whether `symbol` starts with the module's package prefix and qualifier
   * (WP57 S3d), so a member named after it takes no second prefix.
   */
  qualified: boolean
  kind: i32
  /** The `TypeTable` id of `%struct.<symbol>*`. */
  type: i32
  fields: FieldInfo[]
  /** Field name -> index into `fields`. */
  fieldIndex: StringMap
  /** `sizeof` in bytes, including trailing padding to `align`. */
  size: i32
  /** Maximum field alignment; 1 when there are no fields. */
  align: i32
  /** Method source name -> index into `methodSigs`, in declaration order. */
  methodIndex: StringMap
  methodSigs: FunctionSig[]
  /**
   * Generic methods (WP18 G8), by source name -> index into `methodTemplateList`.
   * A generic method has no signature until a call picks its type arguments, so
   * it is a template here rather than an entry of `methodSigs`.
   */
  methodTemplates: StringMap
  methodTemplateList: TemplateInfo[]
  /**
   * WP60: an interface's method signatures, in declaration order, each with
   * `this` first as a method's. They are a list of their own and never in
   * `methodSigs` or the program's functions, so nothing emits them: a call
   * through `T extends I` binds a class and calls its method.
   */
  signatures: FunctionSig[]
  /** The explicit constructor; without one, `new` stores the field initializers inline. */
  ctor: FunctionSig | null
  /**
   * Interfaces named in `implements`, by record: two modules may each declare
   * an interface of one name. Each one's fields are the *first* fields of this
   * struct — same order, same types, same offsets — so a `%struct.<symbol>*`
   * may be `bitcast` to the interface's with no adjustment.
   */
  implementsInfos: StructInfo[]
  /**
   * WP15 section 2a: some class in the program `implements` this interface, so
   * it is a *view* rather than a record and an `I[]` keeps one pointer per
   * slot. Set in `checkImplements` (pass 1c), which runs for every module
   * before any body is checked, and read by `inlineElementStruct`.
   */
  implemented: boolean
  /**
   * WP48: a compact class `implements` this interface, so a pointer of this
   * type may name a block `@nish_alloc_ref` rounded to 4 and promises only
   * `align 4`. Set in `checkImplements` with `implemented`.
   */
  compactImplementer: boolean
  decl: Node
  /** The module that declares it, so an importer can tell it from a re-export. */
  origin: SourceFile
  exported: boolean
  /** A member or heritage clause was rejected: the layout is incomplete. */
  poisoned: boolean
  /** Pass 1b progress, so a struct is collected once. */
  collected: boolean
  /** `nish/json-typed`'s `JsonNumber`, which typed JSON reads and writes as one number. */
  jsonNumber: boolean
  /** `nish/json-typed`'s `JsonRaw`, which typed JSON reads and writes as any one value, verbatim. */
  jsonRaw: boolean
  /** `nish/threads`'s `AtomicI32` or `AtomicI64`, whose methods the emitter writes (`markAtomicClass`). */
  atomic: boolean
  /** `nish:string`'s `Builder`, which its scope's exit frees and no task may hold (`markBuilderClass`). */
  builder: boolean
  /**
   * The (template, type-argument tuple) this layout was monomorphised from, or
   * `null` for a class or interface somebody declared (WP18 G5).
   *
   * It is on the layout rather than only in `CheckedProgram.structInstantiations`
   * because the arguments have to be readable wherever the *struct* is visible:
   * an instantiated class is an ordinary struct and its type carries no
   * arguments at all, and since G7 the module that declares the template is not
   * necessarily the module asking. `FunctionSig.instance` is the same field one
   * level down, for the same reason.
   */
  instance: StructInstantiation | null
  /**
   * The class's `static readonly json = { ... }`, the typed JSON options it
   * declares, or `null`. It is not a field: `src/features/json/typed.ts` reads it once
   * the fields are collected and writes what it says into each field.
   */
  jsonOptions: Node | null
  /**
   * Typed JSON: the string a union's variant writes its tag as, from the
   * `tag` of its `static readonly json`; `""` writes the tag's enum member's
   * name.
   */
  jsonTag: string
  /**
   * Typed JSON: the field a union's variant is read and written as, from the
   * `unwrap` of its `static readonly json`, so that the variant is picked by
   * the JSON kind of its value; `""` for a variant picked by its tag key.
   */
  jsonUnwrap: string
  /**
   * Typed JSON: the field named by the `rest` of its `static readonly json`,
   * a `Map<string, JsonRaw>` a decoding fills with every key the class does
   * not declare and an encoding writes back after the declared fields; `""`
   * for a class with no `rest`.
   */
  jsonRest: string
  /**
   * The value of the `rest` option, where `checkJsonRests` reports a field of
   * the wrong type once imports are bound; `null` for a class with no `rest`.
   */
  jsonRestNode: Node | null
  /**
   * WP61 S1. The value of the `constraints` option, read by `checkJsonRests`
   * once imports are bound, when a `JsonNumber` or `Map` field's type
   * resolves; `null` for a class with no `constraints`.
   */
  jsonConstraintsNode: Node | null
  /**
   * WP61 S2. `coerce: true`: a decode into the class answers OK, each value
   * it cannot read losslessly taking the field's default, and the decoder
   * records what it repaired.
   */
  jsonCoerce: boolean
  /**
   * WP53 §4a, WP89 S5a. A class that owns a native object is a handle class:
   * it declares a `CPtr` field or a `[Symbol.dispose]`, its owned fields are
   * the C resources it holds, its dispose closes each, and `src/features/handles/handles.ts`
   * keeps every value of the class where that close is the only one. Set in
   * `declareStruct`, before a field is collected.
   */
  handle: boolean
  /**
   * WP99 S15. A `--emit-header` header offers this handle class to a C host,
   * so its module defines `<name>_free`, which runs the class's close. Set by
   * `acceptsSidecars` (`src/interop/abi.ts`), after checking and before
   * emission. Always false for a class that is no handle.
   */
  offersFree: boolean
  /**
   * The fields a handle class owns, in declaration order: each `CPtr`,
   * opaque `declare class`, `HostHandle` and handle-class field. Every exit
   * of a `using` block closes them in the reverse of this order. Empty for
   * any other struct.
   */
  owned: OwnedField[]
  /**
   * WP27 S4.1: a `declare class`, a C struct layout. Its fields are foreign
   * scalars, `CPtr`s and nested layouts, laid out as clang lays out the C
   * struct; `new` zero-fills it and a `declare function` takes it by pointer
   * (docs/wp27-ffi.md §9).
   */
  layout: boolean
  /** Pass 1b is collecting this layout's fields, so a nesting cycle is caught. */
  laying: boolean
  /** WP99 S6: the layout class writes `implements CPacked`: its fields take no padding. */
  cPacked: boolean
  /** WP99 S6: the alignment `implements CAligned<N>` raises a layout class to, or 0. */
  cAlign: i32
  /** WP99 S6: the bytes `implements CSized<N>` states for a layout class, or 0. */
  cSize: i32
  /**
   * WP99 S6: a layout class whose bytes an LLVM struct type cannot state (a
   * marker, a bitfield, a stated offset, or a nested class that is one). Its
   * body is `{ [size x i8] }`, and every access goes to `FieldInfo.offset`
   * with the alignment that offset has (`src/codegen/c-fields.ts`).
   */
  byteBody: boolean
  /**
   * WP48: the class writes `implements Compact` (`nish:compact`), so a field
   * typed exactly this class or this class `| null`, in any class, is a 32-bit
   * offset into the reserved range where the target compresses
   * (`computeLayout`, docs/wp48-ref32-classes.md §3.2). Since stage 3 the
   * compact-class rule (`src/analysis/compact-rule.ts`) also sets it, once every body
   * is checked, on each class it picks (`Compilation.settleCompactClasses`).
   */
  compact: boolean
  /**
   * WP48: the class writes `implements Wide` (`nish:compact`), so the
   * compact-class rule never picks it and every field typed this class stays
   * a full pointer (`src/analysis/compact-rule.ts`, test 5).
   */
  wide: boolean

  constructor(name: string, kind: i32, type: i32, decl: Node, origin: SourceFile) {
    this.name = name
    this.symbol = name
    this.layout = false
    this.laying = false
    this.cPacked = false
    this.cAlign = 0
    this.cSize = 0
    this.byteBody = false
    this.compact = false
    this.wide = false
    this.kind = kind
    this.origin = origin
    this.type = type
    this.instance = null
    this.fields = []
    this.fieldIndex = new StringMap()
    this.size = 0
    this.align = 1
    this.methodIndex = new StringMap()
    this.methodSigs = []
    this.methodTemplates = new StringMap()
    this.methodTemplateList = []
    this.signatures = []
    this.ctor = null
    this.implementsInfos = []
    this.implemented = false
    this.compactImplementer = false
    this.qualified = false
    this.decl = decl
    this.exported = false
    this.poisoned = false
    this.collected = false
    this.jsonOptions = null
    this.jsonTag = ""
    this.jsonUnwrap = ""
    this.jsonRest = ""
    this.jsonRestNode = null
    this.jsonConstraintsNode = null
    this.jsonCoerce = false
    this.jsonNumber = false
    this.jsonRaw = false
    this.atomic = false
    this.builder = false
    this.handle = false
    this.offersFree = false
    this.owned = []
  }

  /** The field called `name` on this struct, or `null`. */
  field(name: string): FieldInfo | null {
    const at = this.fieldIndex.get(name, -1)
    return at < 0 ? null : this.fields[at]
  }

  /**
   * The first field initializer that allocates, `[]` or `new C(...)`, or
   * `null` when every one is a constant. Constructing the class then
   * allocates in the arena and stores what it allocated into the object,
   * which `src/analysis/escape.ts` and `src/analysis/attributes.ts` account for as they do
   * `this.f = []` in a constructor's body.
   */
  allocatingInitializer(): Node | null {
    for (const field of this.fields) {
      const init = field.initializer
      if (init !== null && (init.kind === NodeKind.Array || field.initNew !== null)) {
        return init
      }
    }
    return null
  }

  /** The method called `name`, or `null` when there is none. */
  method(name: string): FunctionSig | null {
    const at = this.methodIndex.get(name, -1)
    return at < 0 ? null : this.methodSigs[at]
  }

  /**
   * Whether any member is called `name`: a field, a method or a generic method.
   * One question for both member collectors, so a member table added later
   * cannot be left out of one of them (WP18 G8 added the third).
   */
  hasMember(name: string): boolean {
    return this.fieldIndex.has(name) || this.methodIndex.has(name) || this.methodTemplates.has(name)
  }

  /**
   * The interface's method signature called `name` (WP60), or `null` when
   * there is none. A scan, not an index: only an interface has signatures, a
   * handful each, and a map on every struct would be allocated for nothing.
   */
  signature(name: string): FunctionSig | null {
    for (const sig of this.signatures) {
      if (sig.decl.children[0].text === name) {
        return sig
      }
    }
    return null
  }

  /** The generic method called `name` (WP18 G8), or `null` when there is none. */
  methodTemplate(name: string): TemplateInfo | null {
    const at = this.methodTemplates.get(name, -1)
    return at < 0 ? null : this.methodTemplateList[at]
  }
}

/**
 * WP99 S8: a C extern variable, `declare const environ: CPtr` or
 * `declare let optind: i32` at the top level. It is storage C owns, so it is
 * never folded and never narrowed: each read is a fresh load of `@name`, and
 * two reads may differ. Kept apart from `ConstInfo`, whose readers may treat
 * the name as the value it folded to.
 */
export class CGlobalInfo {
  name: string
  /** What the name reads as: the declared type, or `CPtr` where `layout` or `address` is set. */
  type: i32
  /** `declare let`: the program may write it. */
  mutable: boolean
  exported: boolean
  /** `declare const x: CAddress` (WP99 S25): C's variable is an array, and the name reads as its address. */
  address: boolean
  /** The declarator, whose first child is the name a diagnostic points at. */
  decl: Node
  origin: SourceFile
  /**
   * The `declare class` a struct variable is declared with, or `null`. C holds
   * the struct itself under the name, not a pointer to it, so the name reads
   * as its address and `readStruct` copies it out.
   */
  layout: StructInfo | null

  constructor(name: string, type: i32, mutable: boolean, decl: Node, origin: SourceFile) {
    this.name = name
    this.type = type
    this.mutable = mutable
    this.exported = false
    this.address = false
    this.decl = decl
    this.origin = origin
    this.layout = null
  }
}

/** One write of a `declare let` variable, which a build with threads refuses once every module is loaded. */
export class CGlobalWrite {
  info: CGlobalInfo
  source: SourceFile
  at: Node

  constructor(info: CGlobalInfo, source: SourceFile, at: Node) {
    this.info = info
    this.source = source
    this.at = at
  }
}

/**
 * A module constant. It emits no symbol — every reference folds to the value —
 * so this record is the whole of its existence. The value lives in the field
 * its type selects: `intValue` for the integer widths and `boolean`,
 * `floatValue` for `f32` and `f64`, `textValue` for `string`. A `u64` is held
 * as its bits, so one at 2^63 or above reads as a negative `intValue`: a
 * reader that takes `intValue` as the number asks `intIsExact` first.
 */
export class ConstInfo {
  name: string
  type: i32
  intValue: i64
  floatValue: f64
  textValue: string
  exported: boolean
  decl: Node
  /** The module that declares it, so a dump can list it under its own module. */
  origin: SourceFile
  /**
   * The constants visible where this one was declared, so an initialiser can
   * name an earlier constant of the same module or one it imported. Set once
   * the declaring module has collected its signatures.
   */
  scope: CheckedProgram | null
  /** Memoised fold, and the in-progress mark that catches a cycle. */
  folded: boolean
  folding: boolean
  /** The first constant above this one that reads it, or null (`noteLateRead`, `src/checker/constants.ts`). */
  lateReader: ConstInfo | null
  /**
   * WP50 S3: module storage, `const sim = new Array<Sim>(4)` at the top level
   * (`src/features/module-storage/storage.ts`). It is not folded to a value: it names a global
   * array whose header and data are static, `intValue` is its length once
   * folded, and `storageElem` its element type. `type` is the array type.
   */
  storage: boolean
  storageElem: i32
  /** The storage's LLVM global, `@<symbol>` for the header and `@<symbol>.data` for the elements; `Compilation.nameStorage` sets it. */
  storageSymbol: string
  /**
   * WP55: root storage, module storage whose element is `C | null` for a
   * class `C` (`docs/wp55-persistent-root.md`). Each element is a root: on a
   * wasm build the runtime keeps what it reaches between export calls and
   * releases the rest (`nish_root_keep`). Set by `checkStorage`.
   */
  root: boolean
  /**
   * A constant table, `const T: readonly u8[] = [0, 1, 2]` at the top level
   * (`docs/LANGUAGE.md`, "Constant tables"). Its value is folded at compile
   * time into `tableInts` (or `tableFloats` for an `f64` element) and emitted
   * as two `constant` globals, `@<storageSymbol>.data` and the header
   * `@<storageSymbol>`. `type` is `readonly <storageElem>[]` and `intValue`
   * the length once folded. Never `storage`: nothing writes it, so it has no
   * layout a page reads.
   */
  table: boolean
  tableInts: i64[]
  tableFloats: f64[]

  constructor(name: string, type: i32, decl: Node, origin: SourceFile) {
    this.name = name
    this.type = type
    this.storage = false
    this.storageElem = -1
    this.storageSymbol = ""
    this.root = false
    this.table = false
    this.tableInts = []
    this.tableFloats = []
    this.intValue = toI64(0)
    this.floatValue = 0.0
    this.textValue = ""
    this.exported = false
    this.decl = decl
    this.origin = origin
    this.scope = null
    this.folded = false
    this.folding = false
    this.lateReader = null
  }

  /** Whether `intValue` is the number itself: false for a `u64` past `i64`'s top, held as its bits. */
  intIsExact(): boolean {
    return this.type !== T_U64 || this.intValue >= toI64(0)
  }
}

/**
 * A module-level `type` alias. It is not a type of its own: `type Byte = u8`
 * says that `Byte` and `u8` are two spellings of one type, so this record
 * holds a type id and the emitter never hears of it (stage0's `src/checker/aliases.ts`).
 *
 * Resolution is lazy and memoised, for the reasons `ConstInfo`'s fold is: an
 * alias may name a class declared further down the file, or another alias, and
 * one that names itself has to be caught rather than followed forever.
 */
export class AliasInfo {
  name: string
  decl: Node
  /**
   * The module that declares it. An importer holds this same record under its
   * own local name, so `origin` is what tells a declaration from an import.
   */
  origin: SourceFile
  /**
   * The declaring module's context: the right-hand side is resolved there,
   * whichever module asks first, so `export type Conn = Socket | null` means
   * the `Socket` its own module sees and its errors are reported against it.
   */
  home: CheckContext
  /** The resolved type id, or -1 while it is still a name. */
  type: i32
  exported: boolean
  /** In progress, which is how a cycle is caught, across modules too. */
  resolving: boolean
  /**
   * The right-hand side went through `number`, however deep, so the resolved
   * type is the one `--number-mode` chose: a `declare class` field refuses it.
   */
  viaNumber: boolean

  constructor(name: string, decl: Node, origin: SourceFile, home: CheckContext) {
    this.name = name
    this.decl = decl
    this.origin = origin
    this.home = home
    this.exported = false
    this.type = -1
    this.resolving = false
    this.viaNumber = false
  }
}

/**
 * A numeric `enum` declaration (WP23). It is a distinct type with `i32`
 * representation, and its members are folded when the declaration is read, so
 * this record answers an annotation (`Kind`) and a member reference
 * (`Kind.If`) and the emitter never hears of it — `Kind.If` lowers to the
 * literal the checker wrote into `nodeEnumValues` (stage0's `src/checker/enums.ts`).
 */
export class EnumInfo {
  name: string
  decl: Node
  /**
   * The module that declares it. An importer holds this same record under its
   * own local name, so this is what tells a declaration from an import.
   */
  origin: SourceFile
  /** What `TypeTable.nameOf` answers for `type`: the name, or `Kind.2` for a second `Kind`. */
  symbol: string
  /** The distinct type id, shared by every annotation that names it, in every module. */
  type: i32
  /** `export enum`: another module may import it. */
  exported: boolean
  /** A string enum: every member is a string literal and its value is its ordinal. */
  isString: boolean
  /** Member name -> index into `memberValues`; iteration order is declaration order. */
  members: StringMap
  memberNames: string[]
  memberValues: i32[]
  /**
   * The strings of a string enum's members, in ordinal order: the table
   * `String(r)` and typed JSON read. Empty for a numeric enum.
   */
  memberStrings: string[]

  constructor(name: string, decl: Node, origin: SourceFile, type: i32, symbol: string, exported: boolean) {
    this.name = name
    this.decl = decl
    this.origin = origin
    this.type = type
    this.symbol = symbol
    this.exported = exported
    this.members = new StringMap()
    this.memberNames = []
    this.memberValues = []
    this.isString = false
    this.memberStrings = []
  }

  /** A string member: its value is the next ordinal and `text` its string. */
  addStringMember(name: string, text: string): void {
    this.isString = true
    this.memberStrings.push(text)
    this.addMember(name, this.memberValues.length)
  }

  addMember(name: string, value: i32): void {
    this.members.set(name, this.memberValues.length)
    this.memberNames.push(name)
    this.memberValues.push(value)
  }

  hasMember(name: string): boolean {
    return this.members.has(name)
  }

  /** The integer `name` stands for; the caller has already asked `hasMember`. */
  memberValue(name: string): i32 {
    return this.memberValues[this.members.get(name, 0)]
  }

  /**
   * The first member declared with `value`, which is the name its member type
   * is spelled by: two members of one value are one type, as they are in
   * `tsc`, and the declaration rather than the annotation read first decides
   * the spelling, so a diagnostic does not depend on the order of the source.
   */
  memberNameOf(value: i32): string {
    let i = 0
    while (i < this.memberValues.length) {
      if (this.memberValues[i] === value) {
        return this.memberNames[i]
      }
      i = i + 1
    }
    return ""
  }

  /**
   * The values an enum value can hold, each once, in declaration order: a
   * value's index here is its ordinal (`enumOrdinal`), and the length is
   * `enumCount`. Never empty, because an enum with no members is refused.
   */
  distinctValues(): i32[] {
    const seen = new StringSet()
    return this.memberValues.filter((value) => seen.add(`${value}`))
  }

  /** Whether each value is its own ordinal: the distinct values are 0, 1, ... in order. */
  isDense(): boolean {
    let next = 0
    for (const value of this.distinctValues()) {
      if (value !== next) {
        return false
      }
      next = next + 1
    }
    return true
  }
}

/**
 * `Box<i32>` written in a *signature* annotation, where `Box` is imported
 * (WP18 G7).
 *
 * Pass 1 runs before pass 1b has bound a single import — a module's signatures
 * are collected the moment it is parsed, which is what makes an import cycle
 * legal — so the template is not in hand when the annotation is resolved and
 * there is no layout to build. The *name* is knowable anyway, because an
 * instantiation is `instanceSymbol(<the exporter's name>, <the arguments>)` and
 * both halves are in hand, so the annotation resolves to the struct it is going
 * to be and the request itself is made as soon as every module has bound.
 */
export class DeferredInstance {
  imp: ImportBinding
  args: i32[]
  at: Node

  constructor(imp: ImportBinding, args: i32[], at: Node) {
    this.imp = imp
    this.args = args
    this.at = at
  }
}

/**
 * A struct instantiation whose constraints could not be checked when it was
 * requested (WP18 G6), because the request came from pass 1: `Holder<Circle>`
 * in a signature above `class Circle implements Shape` is resolved before
 * Circle's `implements` clause has been read, and an imported class has no
 * members here until its import is bound. The instantiation is made anyway, as
 * every declaration-level request is, and the check runs in pass 1b.
 */
export class DeferredConstraint {
  template: StructTemplateInfo
  args: i32[]
  at: Node

  constructor(template: StructTemplateInfo, args: i32[], at: Node) {
    this.template = template
    this.args = args
    this.at = at
  }
}

/**
 * One exported use of a C struct layout that a C header can describe
 * (`checkExportedLayouts` in `src/checker/annotations.ts`). `message` is the
 * refusal an N-API build reports at `node`, since the checker does not know
 * which sidecars the build writes.
 */
export class ExportedLayout {
  type: i32
  node: Node
  message: string

  constructor(type: i32, node: Node, message: string) {
    this.type = type
    this.node = node
    this.message = message
  }
}

/** One name brought in by `import { f, g as h } from "./m"`. */
export class ImportBinding {
  /** Module specifier text: a relative path (`./math`) or a builtin module (`nish:fs`). */
  specifier: string
  /** Name inside the exporting module. */
  importedName: string
  /** Name inside this module; differs only with `as`. */
  localName: string
  /** The specifier element, for error spans. */
  node: Node
  /**
   * The `import` statement it came from. A diagnostic about the *module* —
   * "cannot find" — points at the module specifier, which stage0 has as a node
   * and this tree keeps as text on this one (`CheckContext.errorAtSpecifier`).
   */
  decl: Node
  /** Exactly one of these is set in pass 1b, or none if the import failed. */
  sig: FunctionSig | null
  struct: StructInfo | null
  constant: ConstInfo | null
  /** Or the C variable an `export declare const` or `export declare let` names (WP99 S8). */
  cGlobal: CGlobalInfo | null
  /**
   * Set instead of the four above when the specifier is a `nish:` module: the
   * import names a builtin, so there is no signature to bind and no symbol to
   * declare, only the canonical spelling the builtin checkers are keyed by.
   */
  builtin: BuiltinExport | null
  /**
   * Set instead of the five above when the imported name is an exported generic
   * function (WP18 G7). There is no one signature to bind: the import names a
   * template, and each type-argument tuple a call site here picks becomes a
   * symbol of its own, defined by the module that declares it and listed in
   * `externalInstances`.
   */
  template: TemplateInfo | null
  /** The same, one level up: an exported generic class or interface (WP18 G7). */
  structTemplate: StructTemplateInfo | null
  /**
   * Whether a call of a string method became a call of this import
   * (`checkCaseMethod`). Read only for an import `importCaseMethods` made,
   * before any receiver has a type: one no call took is dropped after checking
   * (`Compilation.dropUnusedCase`).
   */
  called: boolean

  constructor(specifier: string, importedName: string, localName: string, node: Node, decl: Node) {
    this.specifier = specifier
    this.importedName = importedName
    this.localName = localName
    this.node = node
    this.decl = decl
    this.sig = null
    this.struct = null
    this.constant = null
    this.cGlobal = null
    this.builtin = null
    this.template = null
    this.structTemplate = null
    this.called = false
  }
}

/**
 * One call of a `nish:unsafe` function, as the checker met it: the site a
 * capability report names when it says where a program gives up a check or
 * defines a wrap. `name` is the function's own name, whatever the import
 * renamed it to locally.
 */
export class UnsafeCall {
  /** The `NodeKind.Call` node's id. */
  node: i32
  line: i32
  column: i32
  name: string

  constructor(node: i32, line: i32, column: i32, name: string) {
    this.node = node
    this.line = line
    this.column = column
    this.name = name
  }
}

/**
 * Every class and interface declared anywhere in the program, by type.
 *
 * Two modules may each keep a private struct of one name (WP57 S3d), so a name
 * finds nothing here. Two structs of one type share a symbol, which is refused,
 * and the first declaration wins.
 */
export class StructRegistry {
  /** Type id (decimal) -> index into `list` (WP57 S3a). */
  typeIndex: StringMap
  list: StructInfo[]

  constructor() {
    this.typeIndex = new StringMap()
    this.list = []
  }

  add(info: StructInfo): void {
    if (!this.typeIndex.has(`${info.type}`)) {
      this.typeIndex.set(`${info.type}`, this.list.length)
      this.list.push(info)
    }
  }

  /** The struct whose `TypeTable` id is `type`, or `null`. */
  byType(type: i32): StructInfo | null {
    const at = this.typeIndex.get(`${type}`, -1)
    return at < 0 ? null : this.list[at]
  }
}

/** An argument a `long`, `size_t` or `ptrdiff_t` conversion reads, judged once the target is known (`src/checker/variadic.ts`). */
export class FormatUse {
  arg: Node
  /** Its position in the call, from 1. */
  position: i32
  type: i32
  conversion: string
  callee: string
  /** The types of the nodes in `arg`: the module's, or those of the instantiation it was checked in. */
  nodeTypes: i32[]

  constructor(arg: Node, position: i32, type: i32, conversion: string, callee: string, nodeTypes: i32[]) {
    this.arg = arg
    this.position = position
    this.type = type
    this.conversion = conversion
    this.callee = callee
    this.nodeTypes = nodeTypes
  }
}

/** An argument of a `declare function` that may be a struct nested in another (`checkNestedLoan`). */
export class NestedLoan {
  arg: Node
  type: i32
  /** The types of the nodes in `arg`: the module's, or those of the instantiation it was checked in. */
  nodeTypes: i32[]

  constructor(arg: Node, type: i32, nodeTypes: i32[]) {
    this.arg = arg
    this.type = type
    this.nodeTypes = nodeTypes
  }
}

/**
 * Everything the checker knows about one module.
 *
 * The `node*` arrays are the side tables, indexed by `Node.id`. They are
 * allocated once at the size the parser reports, because growing them per
 * write would cost a bounds check and a possible copy on the checker's
 * hottest path.
 */
export class CheckedProgram {
  source: SourceFile
  /** The `NodeKind.SourceFile` this module parsed to. */
  file: Node
  isEntry: boolean
  /**
   * The variables an entry module's top-level code declares (`src/checker/script.ts`),
   * so that a function naming one is told why it cannot, rather than that the
   * name is unknown.
   */
  scriptLocals: StringSet
  /**
   * A destructuring pattern's hidden receiver (`patternReceiverName` in
   * `src/syntax/nodes.ts`) -> its index in `hiddenReceiverTexts`: the pattern as
   * written, `{ x, y }`, which a message names in place of the hidden name.
   * A side table, so that `Local` carries no field only patterns use.
   */
  hiddenReceivers: StringMap
  hiddenReceiverTexts: string[]
  /**
   * Checking moved nodes of this module: a call gathered a rest parameter's
   * arguments into a new array node (`gatherRest` in
   * `src/checker/declarations.ts`), or a field initializer became a store in
   * the constructor (`lowerFieldInitializers` in `src/checker/structs.ts`).
   * The module's parent links are taken again after checking.
   */
  gathered: boolean
  /**
   * WP66 S4, check-time state: the id of the `Member` node an index
   * expression is about to check as its receiver, `ctx.h` in `ctx.h[i]`, or
   * -1. `checkMember` consumes it, so a fixed-length array field
   * (`FieldInfo.cLength`) reads as an array only there.
   */
  indexReceiver: i32
  /**
   * WP51 stage 2: the next free node id. The parser numbers the tree; a
   * reference passed for a function parameter is rewritten into an arrow
   * written at the call, whose nodes the checker numbers from here
   * (`newNode`), and the compilation takes the count back after checking.
   */
  nodeCount: i32
  /** WP99 S6: the members this module passes to a `declare function`, which a build for Windows judges again. */
  nestedLoans: NestedLoan[]
  /** WP99 S7: the arguments this module formats with a conversion whose width is the target's (`%ld`). */
  formatUses: FormatUse[]
  /**
   * The package this module belongs to (WP21 S1, `src/driver/packages.ts`). `""` is
   * the root package — the program being compiled — which is where every
   * module of a single-package build lives.
   */
  packageName: string
  /**
   * The prefix every symbol declared in this module carries; `""` for the root
   * package. `FunctionSig.name` already has it applied, so nothing downstream
   * has to remember to apply it. The field is kept so a diagnostic can name
   * the package a clash is inside and `--emit-checked` can say which package a
   * module came from.
   */
  symbolPrefix: string

  /** Functions defined in this module, in source order. */
  functions: FunctionSig[]
  /** Source name -> index into `functions`, for every `export function`. */
  exports: StringMap
  /** Every exported signature and field that names or holds a `declare class` with fields. */
  exportedLayouts: ExportedLayout[]
  /**
   * The build hands the entry's exports to a JavaScript host: a page module
   * or a WebAssembly one. No JavaScript host closes a handle, so an entry
   * export that names one is refused there (`handleFindings`).
   */
  javaScriptHost: boolean
  imports: ImportBinding[]

  /**
   * Name -> index into `structList`, for every class and interface whose
   * *layout* is known here: the ones this module declares, the ones it
   * imports, and the ones an imported class dragged in through its members.
   */
  structs: StringMap
  /**
   * Index into `structList` by type id, -1 for an id that is no struct known
   * here (WP57 S3a): the same structs as `structs`, found by the type a value
   * carries rather than by a name, so a walk across modules reaches a struct
   * by its identity. It ends at the highest id recorded; read it with
   * `structTypeAt`.
   */
  structTypes: i32[]
  structList: StructInfo[]
  /**
   * WP93 S4: each `===` or `!==` between two function references, neither
   * the literal `null`, with the reference type it compares. Whether that
   * type is a closure is known only once every body is checked, so
   * `closureCompareMessage` reports them then.
   */
  referenceCompares: Node[]
  referenceCompareTypes: i32[]
  /** Indices into `structList` that this module never named; see stage0's `src/checker/index.ts`. */
  reachableStructs: i32[]
  /**
   * Instantiations this module *calls* but does not define: WP18 G7's half of
   * an import. A generic is monomorphised once, in the module that declares the
   * template, so a caller in another module links against that one `define` and
   * needs a `declare` for it — which is what an imported plain function gets
   * through `imports`, and what a template has no `ImportBinding` to hang on
   * because one import can become any number of symbols.
   */
  externalInstances: FunctionSig[]
  /** The symbols already in `externalInstances`, so each is declared once. */
  externalInstanceNames: StringSet
  /** Requests pass 1 could only write down; `Checker.makeDeferredInstantiations` makes them. */
  deferredInstances: DeferredInstance[]
  /**
   * The struct names this module may *write* as a type: what it declares and
   * what it imports. Narrower than `structs`, which also holds the reachable
   * layouts, and resolving an annotation against the wider map would make a
   * name legal in a module that never imported it.
   */
  typeNames: StringSet
  /**
   * Imported names used in type position before pass 1b could say what they
   * are. They resolve provisionally to `%struct.<name>`, and binding rejects
   * the ones that turn out to be functions or constants.
   */
  importsUsedAsTypes: StringSet
  /**
   * `Dyn<I>` annotations whose `I` was an import not yet bound: pass 1 cannot
   * tell yet whether it is an interface that declares a method, so
   * `Checker.bindImports` asks once every import is bound.
   */
  deferredDyn: Node[]
  /** The `I` written in each `deferredDyn` annotation, at the same index. */
  deferredDynArgs: Node[]

  /** Name -> index into `constantList`, for the constants visible here. */
  constants: StringMap
  constantList: ConstInfo[]
  /** Name -> index into `cGlobalList`, for the C extern variables visible here (WP99 S8). */
  cGlobals: StringMap
  cGlobalList: CGlobalInfo[]
  /** Every checked write of one, once per instance of a generic body that holds it. */
  cGlobalWrites: CGlobalWrite[]
  /** Local name -> index into `builtinImportList`, for the `nish:` imports. */
  builtinImports: StringMap
  builtinImportList: BuiltinExport[]

  /** Name -> index into `aliasList`, for the `type` aliases this module declares or imports. */
  aliases: StringMap
  aliasList: AliasInfo[]

  /**
   * Generic templates this module declares, by source name, and the ones it has
   * instantiated, by mangled symbol (WP18). An instantiation is appended in
   * discovery order, which is the order it is checked, emitted and dumped in —
   * so the two compilers can be compared before any IR is.
   */
  templates: StringMap
  templateList: TemplateInfo[]
  instantiations: StringMap
  /** WP51 (#3361): how many reference stand-ins the entry module has named, for the whole program (`referenceStandIn`). */
  refSlotCount: i32
  instantiationList: Instantiation[]
  /**
   * Generic classes and interfaces this module declares, by source name, and
   * the ones it has instantiated, by mangled name (WP18 G5). A struct template
   * is not in `structs` for the reason a function template is not in
   * `functions`: it has no layout until an instantiation binds its parameters.
   */
  structTemplates: StringMap
  structTemplateList: StructTemplateInfo[]
  structInstantiations: StringMap
  structInstantiationList: StructInstantiation[]
  /**
   * Every generic-method template this module minted (WP18 G8), one per
   * (receiver struct, method), in the order they were collected. The sidecars
   * read it for message 9: a method nothing instantiates has no symbol.
   */
  methodTemplateList: TemplateInfo[]
  /**
   * One constraint list per generic method *declaration*, by the method node's
   * id -> index into `methodConstraintLists` (WP18 G8). Shared by every
   * receiver the method is minted for, so a constraint is resolved, and a bad
   * one reported, once per declaration rather than once per instantiated class.
   */
  methodConstraints: StringMap
  methodConstraintLists: ConstraintList[]
  /** Non-null while an instantiation's side tables are installed. */
  activeInstance: Instantiation | null
  /** The module's own tables, held aside while `activeInstance` is installed. */
  savedNodeTypes: i32[]
  savedNodeLocals: (Local | null)[]
  savedNodeConstants: (ConstInfo | null)[]
  savedNodeCallees: (FunctionSig | null)[]
  savedNodeCoercions: i32[]
  savedNodeCaseValues: i64[]
  savedNodeProvenIndex: boolean[]
  savedNodeProvenClamp: boolean[]
  savedNodeProvenRange: boolean[]
  savedNodeProvenNoOverflow: boolean[]
  savedNodeDisjointCopy: boolean[]
  savedNodeSpreadCopies: (SpreadCopy | null)[]
  savedFusion: FusionTable
  /**
   * Local name -> index into `enumList`, for the numeric `enum`s this module
   * declares or imports (WP23).
   */
  enums: StringMap
  enumList: EnumInfo[]
  /**
   * The imports that name an enum or a type alias. They are bound before pass
   * 1 rather than in pass 1b — neither has a layout, so a signature naming one
   * has to find it, where a class can be resolved provisionally — and they
   * leave `imports` when they are, because neither declares a symbol for the
   * emitter to declare nor binds anything pass 1b binds.
   */
  typeImports: ImportBinding[]

  /** Set when this module declares `export function main`; the entry wrapper wraps it. */
  entryMain: FunctionSig | null
  /** Some function reads `process.argv`, so the `@main` wrapper calls `nish_argv_init`. */
  usesArgv: boolean
  /**
   * Some module of the program names `cErrno` (WP27 S5, `docs/wp27-ffi.md`
   * §10), so every module's `declare function` calls zero errno before and save
   * it after. `Compilation.analyze` spreads it to every module.
   */
  capturesErrno: boolean
  /** Whether `--number-mode f64` is in force, where a `.length` is an `f64`. */
  f64Mode: boolean
  /**
   * Which of the names a bounds guard calls this module declares anywhere,
   * as bits: 1 for `panic`, 2 for `toI32`, 4 for `toU32`. -1 until
   * `shadowsGuardName` in `src/checker/checker.ts` first asks, which walks the module
   * once for all three, so a module with many NL9007 warnings is not walked
   * again for each.
   */
  guardShadows: i32
  /**
   * The `nish:unsafe` imports of this module, in source order, and every call
   * of one of its functions, in the order the checker met them (each once,
   * however many instantiations check the body it is in). They are the
   * facts `--emit-checked` prints, so a report of where a program opts out of a
   * check only has to print them, and the driver warns at the imports that take
   * a memory function (`Compilation.warnUnsafeImports`).
   */
  unsafeImports: ImportBinding[]
  unsafeCalls: UnsafeCall[]
  /** WP29 P1: the data-parallel calls this module's bodies make, judged after the fixpoint. */
  parallelCalls: ParallelCall[]
  /** WP29 P2: every `spawn` call, judged with the facts as `parallelCalls` is (`Compilation.checkParallel`). */
  spawnCalls: ParallelCall[]
  /** WP29 P3: the channels each scope seals, recorded once the channel rules have held (`src/features/parallel/parallel.ts`). */
  scopeChannels: ScopeChannels[]
  /** `nish:secret`: every `expose` and `exposeWith` call, judged once the facts are in (`Compilation.checkSecrets`). */
  exposeCalls: ParallelCall[]
  /** `nish:region`: every `region`, `regionWith`, `enter` and `enterWith` call, judged once the facts are in (`Compilation.checkRegions`). */
  regionCalls: ParallelCall[]
  /**
   * WP49 stage 5, part 3: every `spawn` from `nish:async`, whose task is walked
   * by the region rules once the facts are in (`Compilation.checkRegions`).
   */
  asyncSpawns: ParallelCall[]
  /** Every call `awaitAll` starts, which runs interleaved with the others (`src/features/builder/check.ts`). */
  awaitedLanes: ParallelCall[]
  /** Every call `raceAll` starts, kept apart from `awaitedLanes` so that a refusal names the join it is in. */
  racedLanes: ParallelCall[]
  /** `nish:region`: every `Channel.send`, whose value may not hold a `Region` (`Compilation.checkRegions`). */
  channelSends: ParallelCall[]
  /** `nish:secret`: what each `secret(v)` asks of the whole-program facts (`Compilation.checkSecrets`). */
  secretNeeds: SecretNeed[]
  /**
   * Every panic site of the functions this module defines, settled after the
   * whole-program proofs (`resolvePanicSites` in `src/analysis/panics.ts`), grouped by
   * function in `functions` order and in source order within one. Empty
   * unless the build asked for them (`Options.recordsPanics`).
   */
  panicSites: PanicSite[]
  /**
   * Every `x.f = e;` in this module's bodies whose field is stored inline, with
   * the length `e` is known to have (`src/analysis/inline-arrays.ts`). Parallel lists
   * rather than a table by node id: there are a handful per program, and a
   * per-node array would cost every module a slot per node for them.
   */
  inlineAssignNodes: Node[]
  inlineAssignLengths: i32[]
  /**
   * WP32: `const m: Map<string, i32> = new Map()` takes the `new`'s type
   * arguments from the annotation (docs/wp32-map.md §7). The node id of such a
   * `new`, as text -> index into `newTypeArguments`, the annotation's list.
   */
  newTypeArgumentIds: StringMap
  newTypeArguments: Node[]
  /**
   * The members an enum-typed read can hold, where that is fewer than its
   * enum's: node id -> a union whose tag the node reads, the member type a
   * read of one was widened from, or a list of `memberLists` (`memberListId`
   * in `expressions.ts`); -1 for every other node. `===`, `!==` and `case`
   * compare these sets, because TypeScript refuses a comparison between two
   * that share no member (TS2367, TS2678).
   */
  memberSets: i32[]
  /**
   * The member sets no one type spells: what an enum variable holds once a
   * test excluded some of its members, `Kind.B | Kind.C`. `memberSets` and
   * `Scope.hold` name one by its index, encoded below -2. A list a test made
   * by excluding one member is kept as that exclusion until something reads
   * its members: `memberListDrops[i]` is the member excluded (-1 for a list
   * built whole), `memberListBases[i]` the set it was excluded from (-1 being
   * every member of the enum `memberListEnums[i]`), `memberListSizes[i]` how
   * many members are left, and `memberLists[i]` stays empty until
   * `membersOfSet` builds it, in the order of the set it came from.
   */
  memberLists: i32[][]
  memberListDrops: i32[]
  memberListBases: i32[]
  memberListEnums: i32[]
  memberListSizes: i32[]
  /**
   * Every member of an enum as member types (`enumMembersOf`), built the
   * first time a test reads it: `enumMemberTypes[i]` is the enum and
   * `enumMemberLists[i]` its members. Shared and read-only, as `memberLists`.
   */
  enumMemberTypes: i32[]
  enumMemberLists: i32[][]
  /** The enum `enumMembersOf` last answered and its index there: a run of tests asks for one. */
  lastListEnum: i32
  lastListAt: i32
  /**
   * Scratch for the member-set operations in `expressions.ts`: type id ->
   * the stamp of the last pass that marked it, so a pass asks whether a
   * member is in a set in one read rather than a walk of it.
   */
  memberMarks: i32[]
  memberStamp: i32
  /**
   * What enum narrowing answered (`holdNamed` in `expressions.ts`), an open
   * hash of six ints an entry: the enum plus one (0 is empty), the held set,
   * the two sets it was narrowed by, `keep`, and the set it left. The table
   * has `narrowMemoSlots` entries, a power of two, `narrowMemoUsed` of them
   * taken.
   */
  narrowMemo: i32[]
  narrowMemoSlots: i32
  narrowMemoUsed: i32
  /** `isCollections()`, decided once: the package and the path never change. */
  collectionsLibrary: boolean
  /** `isSecretLibrary()`, decided once, as `collectionsLibrary` is. */
  secretLibrary: boolean
  /** `isRegionLibrary()`, decided once, as `collectionsLibrary` is. */
  regionLibrary: boolean
  /** `isBuilderLibrary()`, decided once, as `collectionsLibrary` is. */
  builderLibrary: boolean
  /** `isMapExtras()`, decided once, as `collectionsLibrary` is. */
  mapExtrasLibrary: boolean
  /** `isJsonTyped()`, decided once, as `collectionsLibrary` is. */
  jsonTypedLibrary: boolean
  /** `isMathLibrary()`, decided once, as `collectionsLibrary` is. */
  mathLibrary: boolean
  /** `isFailure()`, decided once, as `collectionsLibrary` is. */
  failureLibrary: boolean
  /** Whether this module is `std/async.ts`, the source of `nish:async`'s `WaitOutcome`, decided once, as `collectionsLibrary` is. */
  asyncLibrary: boolean
  /**
   * The local `Checker.importFailure` bound `std/failure.ts`'s `FailureCode`
   * by: its own name, or `FAILURE_CODE_LOCAL` where the module has a
   * `FailureCode` of its own.
   */
  failureCodeLocal: string
  /**
   * `nish/math`'s `fmodF64`, when a page module imported it for its float `%`
   * (`Checker.importMath`), and `null` everywhere else: there `%` stays `frem`.
   */
  floatRemainder: FunctionSig | null

  /** Node id -> resolved type, or -1 where nothing was recorded. */
  nodeTypes: i32[]
  /** Identifier node id -> the variable it refers to. */
  nodeLocals: (Local | null)[]
  /** Identifier node id -> the module constant it names, when it is not a variable. */
  nodeConstants: (ConstInfo | null)[]
  /**
   * Identifier node id -> the C extern variable it reads or writes (WP99 S8),
   * read through `cGlobalAt`: it is only as long as the last such use needs, so
   * a module that names none pays nothing. One table serves every generic
   * instance, because a name binds to the same variable in each.
   */
  nodeCGlobals: (CGlobalInfo | null)[]
  /** Call node id -> the callee, free functions and methods alike. */
  nodeCallees: (FunctionSig | null)[]
  /**
   * WP51: identifier node id -> the top-level function it names in a value
   * position, a function reference. One table for every instantiation, since
   * a reference names one non-generic function whatever the body's types.
   */
  nodeFnRefs: (FunctionSig | null)[]
  /**
   * WP51: every call through a reference this module's bodies make, and the
   * `nodeCallees` table that was installed when it was checked (the module's
   * own, or an instantiation's), so the dispatcher it is given is recorded
   * where every later pass reads it.
   */
  refCalls: Node[]
  refCallTables: (FunctionSig | null)[][]
  /**
   * WP66 S6: every argument this module's calls give a `declare function` as
   * a callback, the top-level function named there, and beside it the function
   * it names. The emitter passes that function's C entry for it. A function
   * parameter passed on names a different function in each instantiation, so
   * beside both is the `nodeCallees` table installed when it was checked, as
   * `refCallTables` is beside `refCalls`.
   */
  callbackArgs: Node[]
  callbackFns: FunctionSig[]
  callbackTables: (FunctionSig | null)[][]
  /** `CPtr` parameters refused unless their function is a C callback (WP66 S6). */
  cptrParamSigs: FunctionSig[]
  cptrParamNodes: Node[]
  /** WP51: beside each of `refCalls`, the reference type it calls through. */
  refCallTypes: i32[]
  /**
   * WP60: every method call on a `Dyn<I>`, beside the `nodeCallees` table it
   * was checked into and its receiver's type, so the dispatcher pass can point
   * each one at its `$dyn.` dispatcher.
   */
  dynCalls: Node[]
  dynCallTables: (FunctionSig | null)[][]
  dynCallTypes: i32[]
  /**
   * WP60: every conversion of a class to a `Dyn<I>`, with the class and the
   * interface, so a call's escape-join refusal can name where a member came
   * into its set.
   */
  dynConversions: Node[]
  dynConversionClasses: i32[]
  dynConversionIfaces: i32[]
  /** Whether the module imports `nish:dyn`, so that a type's name is looked up as `Dyn` only where it can be one. */
  importsDyn: boolean
  /**
   * WP51: every call through a reference once it has its dispatcher, with the
   * callee as written and, beside each of the dispatcher's members, where it
   * came into the callee's place (`` `k.f = u3` (main.ts:12) ``, or "" when it
   * came in only by widening). The escape-join refusal and the wide-set
   * warning read them after the attribute fixpoint. `refSiteCallees` is the
   * dispatcher identifier each site's call was given, which `--emit-ts` swaps
   * back out while it reads the call as written (`writtenReferenceCalls`).
   * `refSiteAt` and `refSiteAtSource` are where a diagnostic about the site
   * points: the call, or, for a call through a reference slot (#3361), the
   * argument the instance's first caller passed, in that caller's module.
   */
  refSites: Node[]
  refSiteCallees: Node[]
  refSiteDispatchers: FunctionSig[]
  refSiteShown: string[]
  refSiteVia: string[][]
  refSiteAt: Node[]
  refSiteAtSource: SourceFile[]
  /**
   * Call or identifier node id -> the canonical builtin it resolved to, for
   * the names a `nish:` import brought in, and `""` for every other node. The
   * emitter dispatches builtins on the identifier's own text, which under an
   * import is the local name and may be an `as` rename, so the checker records
   * the spelling the emitter is keyed by rather than leaving it to be derived.
   */
  nodeBuiltins: string[]
  /**
   * Node id -> the type a coerced expression *was*, when a class value stands
   * where a base class or an implemented interface is expected. `nodeTypes`
   * records the target; this is the source, and the emitter turns the pair
   * into one `bitcast`.
   */
  nodeCoercions: i32[]
  /**
   * `NodeKind.Case` node id -> the folded label, which a `switch` needs as a
   * constant; and an `enumOrdinal(k)` or `enumCount(k)` call's node id -> the
   * enum's count. Both are kept per generic instance, where `k`'s enum, and so
   * the count, may differ.
   */
  nodeCaseValues: i64[]
  /**
   * `NodeKind.Member` node id -> the integer an enum member stands for (WP23). There
   * is no presence flag beside it and none is needed: a member's value may be
   * 0 or negative, but the node that carries one is exactly a `NodeKind.Member` of
   * enum type whose receiver is not a value, and both of those are already
   * recorded (`isEnumMember`). stage0's `src/` uses a `WeakMap`, where presence is the
   * key's own answer.
   */
  nodeEnumValues: i32[]
  /**
   * `NodeKind.Index` and `charCodeAt` node id -> the bounds analysis proved the index
   * in range (WP15 §2.1/§2.2, `src/analysis/bounds.ts`). The emitter writes the address
   * and no check for each of them, and the attribute pass leaves
   * `nish_panic_index` out of the callee set — which is the whole of what the
   * proof buys, and the reason it lives in a table the emitter reads rather
   * than in a decision the emitter makes.
   *
   * Inside a generic's body this is the instantiation's own table, which
   * `enterInstance` installs, and so is `nodeProvenClamp`: one type argument's
   * proof says nothing about another's.
   */
  nodeProvenIndex: boolean[]
  /**
   * Node id -> the receiver of a `?.` link in a chain that is the left
   * operand of a `??`, which the emitter tests for `null` as soon as it has
   * the receiver's value, branching to the `??`'s default. Phase 0 writes it,
   * because which `?.` is admitted is a fact of the syntax alone, so it is
   * the module's and not an instantiation's.
   */
  nodeNullTests: boolean[]
  /**
   * A `switch` statement's node id -> whether its labels name every tag its
   * union discriminant can hold, with no `default` (`SWITCH_COVERED`), or not
   * (`SWITCH_OPEN`), or `0` before the checker reaches it. A generic's body is
   * checked once per instantiation, and one that leaves a tag out marks the
   * switch open for every instantiation: the emitter's `unreachable` default
   * is written only where no instantiation can reach it.
   */
  switchCoverage: i32[]
  /**
   * A `substring` bound node id -> the same analysis placed it in
   * `[0, s.length]`. Keyed by the bound rather than by the call, because one
   * end of an `s.substring(0, n)` is usually proven and the other is not.
   *
   * This is not a bounds *check*. JavaScript's `substring` clamps each end into
   * `[0, len]`, which `src/codegen/strings.ts` writes as an `llvm.smin` /
   * `llvm.smax` pair, and that clamp is the semantics rather than a safety net
   * — and nothing removes it. What the proof
   * buys is that a bound the clamp cannot move needs no clamp, so the emitter
   * writes the value straight through. A literal `0` is in here for every
   * string, because no string has a negative length, which is why the
   * commonest spelling there is — `s.substring(0, n)` — loses two of its six
   * intrinsic calls without a guard being written anywhere.
   */
  nodeProvenClamp: boolean[]
  /**
   * A range entry node id -> the same analysis proved the value already lies
   * in the range it enters, so the emitter writes no check (WP31 §8). Keyed
   * by the value node the checker recorded the entry on (`nodeCoercions`),
   * and read by the emitter and the attribute pass alike, so a proven entry
   * costs nothing and takes no panic tail into the callee set. A compound
   * assignment or an increment into a ranged place is never in here: its
   * value is a sum, which no fact is stated about.
   */
  nodeProvenRange: boolean[]
  /**
   * A signed `+ - *`, negation, `++`/`--` or `+= -= *=` node id -> the same
   * analysis proved its result fits the type, so the emitter writes the plain
   * instruction with `nsw` — a flag that is then a fact rather than an
   * assumption — and no `llvm.s*.with.overflow` and no branch to
   * `nish_panic_overflow`; the attribute pass leaves that panic out of the
   * callee set for it. Every node not in here is checked. Per
   * instantiation, like the proofs above it.
   */
  nodeProvenNoOverflow: boolean[]
  /**
   * WP34 N2: a `dst.set(src)` call node id -> the checker proved the two
   * arrays' element buffers distinct (`disjointCopy` in `src/checker/arrays.ts`), so
   * the emitter copies with `llvm.memcpy`. Every other `set` is an
   * `llvm.memmove`, because `TypedArray.prototype.set` promises a copy that
   * behaves as if `src` were read first, overlap or not, and a `memcpy` over
   * overlapping bytes is undefined. "Not proven" is the memmove, never a guess.
   */
  nodeDisjointCopy: boolean[]
  /**
   * `NodeKind.Spread` node id, for a spread among an object literal's properties ->
   * what it copies, or `null` everywhere else. The checker writes it and the
   * emitter reads nothing else about a spread; per instantiation, like the
   * proofs above, because a later spread's fields may depend on a type
   * argument.
   */
  nodeSpreadCopies: (SpreadCopy | null)[]
  /**
   * Every spread `nodeSpreadCopies` recorded, in any instantiation: the
   * whole-program refusal of an interface source some class widens reads
   * them once every body is checked (`Compilation.rejectWideSpreads`).
   */
  spreadCopies: SpreadCopy[]
  /**
   * WP32 S5: the calls of this module's bodies that are one fused lookup
   * (docs/wp32-map.md §9.1). Inside a generic's body it is the
   * instantiation's own, which `enterInstance` installs.
   */
  fusion: FusionTable
  /**
   * The functions of this module's bodies whose recursive returns are one
   * loop, with their steps and splits (`src/features/accumulate/check.ts`). Never kept for
   * an instantiation: a generic function is not one.
   */
  accumulate: FusionTable

  constructor(source: SourceFile, file: Node, isEntry: boolean, nodeCount: i32, packageName: string) {
    this.source = source
    this.file = file
    this.isEntry = isEntry
    this.nodeCount = nodeCount
    this.scriptLocals = new StringSet()
    this.hiddenReceivers = new StringMap()
    this.hiddenReceiverTexts = []
    this.packageName = packageName
    this.symbolPrefix = packageSymbolPrefix(packageName)
    this.functions = []
    this.exports = new StringMap()
    this.exportedLayouts = []
    this.javaScriptHost = false
    this.imports = []
    this.gathered = false
    this.indexReceiver = -1
    this.nestedLoans = []
    this.formatUses = []
    this.structs = new StringMap()
    this.structTypes = []
    this.structList = []
    this.referenceCompares = []
    this.referenceCompareTypes = []
    this.reachableStructs = []
    this.externalInstances = []
    this.externalInstanceNames = new StringSet()
    this.deferredInstances = []
    this.typeNames = new StringSet()
    this.importsUsedAsTypes = new StringSet()
    this.deferredDyn = []
    this.deferredDynArgs = []
    this.constants = new StringMap()
    this.constantList = []
    this.cGlobals = new StringMap()
    this.cGlobalList = []
    this.cGlobalWrites = []
    this.aliases = new StringMap()
    this.aliasList = []
    this.templates = new StringMap()
    this.templateList = []
    this.instantiations = new StringMap()
    this.instantiationList = []
    this.refSlotCount = 0
    this.structTemplates = new StringMap()
    this.structTemplateList = []
    this.structInstantiations = new StringMap()
    this.structInstantiationList = []
    this.methodTemplateList = []
    this.methodConstraints = new StringMap()
    this.methodConstraintLists = []
    this.activeInstance = null
    this.savedNodeTypes = []
    this.savedNodeLocals = []
    this.savedNodeConstants = []
    this.savedNodeCallees = []
    this.savedNodeCoercions = []
    this.savedNodeCaseValues = []
    this.savedNodeProvenIndex = []
    this.savedNodeProvenClamp = []
    this.savedNodeProvenRange = []
    this.savedNodeProvenNoOverflow = []
    this.savedNodeDisjointCopy = []
    this.savedNodeSpreadCopies = []
    this.accumulate = new FusionTable()
    this.fusion = new FusionTable()
    this.savedFusion = this.fusion
    this.enums = new StringMap()
    this.enumList = []
    this.typeImports = []
    this.entryMain = null
    this.parallelCalls = []
    this.panicSites = []
    this.exposeCalls = []
    this.regionCalls = []
    this.asyncSpawns = []
    this.awaitedLanes = []
    this.racedLanes = []
    this.channelSends = []
    this.secretNeeds = []
    this.spawnCalls = []
    this.scopeChannels = []
    this.inlineAssignNodes = []
    this.inlineAssignLengths = []
    this.newTypeArgumentIds = new StringMap()
    this.newTypeArguments = []
    this.collectionsLibrary = isCollectionsModule(packageName, source.path)
    this.failureLibrary = isFailureModule(packageName, source.path)
    this.asyncLibrary = isAsyncModule(packageName, source.path)
    this.failureCodeLocal = "FailureCode"
    this.mapExtrasLibrary = isMapExtrasModule(packageName, source.path)
    this.jsonTypedLibrary = isJsonTypedModule(packageName, source.path)
    this.secretLibrary = isSecretModule(packageName, source.path)
    this.regionLibrary = isRegionModule(packageName, source.path)
    this.builderLibrary = isBuilderModule(packageName, source.path)
    // `std/sort.ts` and `std/array.ts` are copied the same way: their only code
    // is their templates' instantiations, one per callback, which belong in the
    // module that calls them.
    this.mathLibrary =
      isMathModule(packageName, source.path) ||
      isSortModule(packageName, source.path) ||
      isArrayModule(packageName, source.path)
    this.usesArgv = false
    this.capturesErrno = false
    this.f64Mode = false
    this.guardShadows = -1
    this.unsafeImports = []
    this.unsafeCalls = []
    this.nodeTypes = new Array<i32>(nodeCount)
    this.nodeLocals = new Array<Local | null>(nodeCount)
    this.nodeConstants = new Array<ConstInfo | null>(nodeCount)
    this.nodeCGlobals = []
    this.nodeCallees = new Array<FunctionSig | null>(nodeCount)
    this.nodeFnRefs = new Array<FunctionSig | null>(nodeCount)
    this.refCalls = []
    this.callbackArgs = []
    this.callbackFns = []
    this.callbackTables = []
    this.cptrParamSigs = []
    this.cptrParamNodes = []
    this.refCallTables = []
    this.refCallTypes = []
    this.dynCalls = []
    this.dynCallTables = []
    this.dynCallTypes = []
    this.dynConversions = []
    this.dynConversionClasses = []
    this.dynConversionIfaces = []
    this.importsDyn = false
    this.refSites = []
    this.refSiteCallees = []
    this.refSiteDispatchers = []
    this.refSiteShown = []
    this.refSiteVia = []
    this.refSiteAt = []
    this.refSiteAtSource = []
    this.floatRemainder = null
    this.nodeBuiltins = []
    this.builtinImports = new StringMap()
    this.builtinImportList = []
    this.nodeCoercions = new Array<i32>(nodeCount)
    this.nodeCaseValues = new Array<i64>(nodeCount)
    this.nodeEnumValues = new Array<i32>(nodeCount)
    this.nodeProvenIndex = new Array<boolean>(nodeCount)
    this.nodeNullTests = new Array<boolean>(nodeCount)
    this.switchCoverage = new Array<i32>(nodeCount)
    this.nodeProvenClamp = new Array<boolean>(nodeCount)
    this.nodeProvenRange = new Array<boolean>(nodeCount)
    this.nodeProvenNoOverflow = new Array<boolean>(nodeCount)
    this.nodeDisjointCopy = new Array<boolean>(nodeCount)
    this.nodeSpreadCopies = new Array<SpreadCopy | null>(nodeCount)
    this.spreadCopies = []
    this.memberSets = new Array<i32>(nodeCount)
    this.memberLists = []
    this.memberListDrops = []
    this.memberListBases = []
    this.memberListEnums = []
    this.memberListSizes = []
    this.enumMemberTypes = []
    this.enumMemberLists = []
    this.lastListEnum = -1
    this.lastListAt = -1
    this.memberMarks = []
    this.memberStamp = 0
    this.narrowMemo = []
    this.narrowMemoSlots = 0
    this.narrowMemoUsed = 0
    let i = 0
    while (i < nodeCount) {
      this.nodeTypes[i] = -1
      this.nodeCoercions[i] = -1
      this.memberSets[i] = -1
      this.switchCoverage[i] = 0
      // `new Array<string>(n)` is refused — it would zero-fill with null
      // strings — so the empty name every node starts at is pushed instead.
      this.nodeBuiltins.push("")
      i = i + 1
    }
  }

  /** Record that hidden receiver `name` is named `text` in a message (`hiddenReceivers`). */
  nameHiddenReceiver(name: string, text: string): void {
    this.hiddenReceivers.set(name, this.hiddenReceiverTexts.length)
    this.hiddenReceiverTexts.push(text)
  }

  /**
   * `local` as a message names it: its name, or for a pattern's hidden
   * receiver the pattern as written (`hiddenReceivers`).
   */
  localText(local: Local): string {
    const at = this.hiddenReceivers.get(local.name, -1)
    return at < 0 ? local.name : this.hiddenReceiverTexts[at]
  }

  /**
   * Extend every per-node table to `nodeCount` entries, each at the value the
   * constructor gives a node, for the nodes of a dispatcher the checker
   * generates after the module was parsed (WP51, `src/features/fnrefs/fnrefs.ts`).
   */
  growTables(nodeCount: i32): void {
    const zero: i64 = 0
    const noLocal: Local | null = null
    const noConstant: ConstInfo | null = null
    const noSig: FunctionSig | null = null
    const noCopy: SpreadCopy | null = null
    while (this.nodeTypes.length < nodeCount) {
      this.nodeTypes.push(-1)
      this.nodeLocals.push(noLocal)
      this.nodeConstants.push(noConstant)
      this.nodeCallees.push(noSig)
      this.nodeFnRefs.push(noSig)
      this.nodeBuiltins.push("")
      this.nodeCoercions.push(-1)
      this.nodeCaseValues.push(zero)
      this.nodeEnumValues.push(0)
      this.nodeProvenIndex.push(false)
      this.nodeNullTests.push(false)
      this.switchCoverage.push(0)
      this.nodeProvenClamp.push(false)
      this.nodeProvenRange.push(false)
      this.nodeProvenNoOverflow.push(false)
      this.nodeDisjointCopy.push(false)
      this.nodeSpreadCopies.push(noCopy)
      this.memberSets.push(-1)
    }
  }

  /**
   * WP51 stage 2: a node the checker writes into the tree, numbered after the
   * parser's, with the source span of the text it stands for. Call
   * `grewNodes` once the new nodes are built and before any is checked.
   */
  newNode(kind: NodeKind, start: i32, end: i32, text: string, children: Node[]): Node {
    const made = new Node(kind, start, end)
    made.id = this.nodeCount
    this.nodeCount = this.nodeCount + 1
    made.text = text
    made.children = children
    return made
  }

  /**
   * Lengthen the installed tables, and the module's own under an installed
   * instantiation, to cover the nodes `newNode` numbered; every other
   * instantiation is lengthened by `enterInstance`.
   */
  grewNodes(): void {
    const info = this.activeInstance
    if (info === null) {
      this.growTables(this.nodeCount)
      return
    }
    this.leaveInstance()
    this.growTables(this.nodeCount)
    this.enterInstance(info)
  }

  /**
   * The type-argument list a `new` with none of its own takes from the
   * annotation of the declaration it initialises, or `null` (WP32).
   */
  newTypeArgumentsOf(expr: Node): Node | null {
    const at = this.newTypeArgumentIds.get(`${expr.id}`, -1)
    return at < 0 || at >= this.newTypeArguments.length ? null : this.newTypeArguments[at]
  }

  /** Whether this module is the standard library's `std/collections.ts` (WP32). */
  isCollections(): boolean {
    return this.collectionsLibrary
  }

  /** Whether this module is the standard library's `std/failure.ts`, `nish/failure` (WP67). */
  isFailure(): boolean {
    return this.failureLibrary
  }

  /** Whether this module is the standard library's `std/map.ts`, `nish/map` (WP32 S5). */
  isMapExtras(): boolean {
    return this.mapExtrasLibrary
  }

  /** Whether this module is the standard library's `std/json-typed.ts`, `nish/json-typed`. */
  isJsonTyped(): boolean {
    return this.jsonTypedLibrary
  }

  /**
   * Whether this module writes no `.ll` of its own: `std/collections.ts`, `std/math.ts`,
   * `std/sort.ts`, `std/array.ts`, `std/secret.ts`, `std/region.ts`,
   * `std/failure.ts` and `nish:string`'s source, whose code is copied into each
   * module that uses it, `std/map.ts`, whose every call is lowered in place
   * at the call (docs/wp32-map.md §4.1, §9.2), and `std/async.ts`, which is one
   * enum and has no code.
   */
  writesNoOutput(): boolean {
    return (
      this.collectionsLibrary ||
      this.mapExtrasLibrary ||
      this.secretLibrary ||
      this.regionLibrary ||
      this.builderLibrary ||
      this.mathLibrary ||
      this.failureLibrary ||
      this.asyncLibrary
    )
  }

  /** Whether this module is `std/secret.ts`, the source behind `nish:secret`, copied like `std/collections.ts`. */
  isSecretLibrary(): boolean {
    return this.secretLibrary
  }

  /** Whether this module is `std/region.ts`, the source behind `nish:region`, copied like `std/collections.ts`. */
  isRegionLibrary(): boolean {
    return this.regionLibrary
  }

  /** Whether this module is the source behind `nish:string`, copied like `std/collections.ts`. */
  isBuilderLibrary(): boolean {
    return this.builderLibrary
  }

  /**
   * The function a float `%` or `%=` at `node` calls in place of `frem`, or
   * `null` for every other node: `floatRemainder` on a page module, whose
   * freestanding link has no `fmod` for `frem` to become. An `f32` remainder
   * calls it on the widened operands, which is exact.
   */
  floatRemainderOf(node: Node): FunctionSig | null {
    const rem = this.floatRemainder
    if (rem === null || node.kind !== NodeKind.Binary || (node.text !== "%" && node.text !== "%=")) {
      return null
    }
    const ty = this.nodeTypes[node.children[0].id]
    return ty === T_F64 || ty === T_F32 ? rem : null
  }

  /** Whether this module is `std/math.ts` (`nish/math`), `std/sort.ts` or `std/array.ts`, copied like `std/collections.ts`. */
  isMathLibrary(): boolean {
    return this.mathLibrary
  }

  /** The constraint list of the generic method `decl` declares, made the first time it is asked for. */
  methodConstraintList(decl: Node): ConstraintList {
    const key = `${decl.id}`
    const at = this.methodConstraints.get(key, -1)
    if (at >= 0) {
      return this.methodConstraintLists[at]
    }
    const list = new ConstraintList()
    this.methodConstraints.set(key, this.methodConstraintLists.length)
    this.methodConstraintLists.push(list)
    return list
  }

  /** The length the fresh array `assignment` stores into an inline field has, or -1 when it is not one. */
  inlineAssignLength(assignment: Node): i32 {
    let i = 0
    while (i < this.inlineAssignNodes.length) {
      if (this.inlineAssignNodes[i] === assignment) {
        return this.inlineAssignLengths[i]
      }
      i = i + 1
    }
    return -1
  }

  /** The struct called `name` in this module, or `null`. */
  struct(name: string): StructInfo | null {
    const at = this.structs.get(name, -1)
    return at < 0 ? null : this.structList[at]
  }

  /** The index in `structList` recorded for the type id `type`, or -1. */
  structTypeAt(type: i32): i32 {
    return type >= 0 && type < this.structTypes.length ? this.structTypes[type] : -1
  }

  /** Record `at` as the index in `structList` of the type id `type`. */
  setStructType(type: i32, at: i32): void {
    while (this.structTypes.length <= type) {
      this.structTypes.push(-1)
    }
    if (type >= 0 && type < this.structTypes.length) {
      this.structTypes[type] = at
    }
  }

  /** The struct whose `TypeTable` id is `type` (WP57 S3a), or `null`. */
  structByType(type: i32): StructInfo | null {
    const at = this.structTypeAt(type)
    return at < 0 ? null : this.structList[at]
  }

  /** Index of `info` in `structList` (WP57 S3a), or -1 when it is not registered here. */
  structIndex(info: StructInfo): i32 {
    const at = this.structTypeAt(info.type)
    return at >= 0 && this.structList[at] === info ? at : -1
  }

  /** Register `info` under `name`; the caller has already checked for a clash. */
  addStruct(name: string, info: StructInfo): void {
    if (this.structTypeAt(info.type) < 0) {
      this.setStructType(info.type, this.structList.length)
    }
    this.structs.set(name, this.structList.length)
    this.structList.push(info)
  }

  /**
   * Register a struct this module reaches without naming it. It is found by
   * type; its symbol becomes a name here only when nothing has that name, so
   * another module's exported `Node` never replaces this module's own private
   * one (WP57 S3d).
   */
  addReachedStruct(info: StructInfo): void {
    const own = this.structs.get(info.symbol, -1)
    this.addStruct(info.symbol, info)
    if (own >= 0) {
      this.structs.set(info.symbol, own)
    }
  }

  /**
   * Move a declared struct to the type id its qualified symbol interns (WP57
   * S3d). Called before any annotation is resolved, so nothing holds the old id.
   * The old id then answers for no struct here, until this module reaches
   * another module's exported struct of the name, whose id it is.
   */
  requalifyStruct(info: StructInfo, type: i32): void {
    const at = this.structTypeAt(info.type)
    this.setStructType(info.type, -1)
    info.type = type
    this.setStructType(type, at)
  }

  constant(name: string): ConstInfo | null {
    const at = this.constants.get(name, -1)
    return at < 0 ? null : this.constantList[at]
  }

  addConstant(info: ConstInfo): void {
    this.constants.set(info.name, this.constantList.length)
    this.constantList.push(info)
  }

  /** The C extern variable called `name` in this module, or `null`. */
  cGlobal(name: string): CGlobalInfo | null {
    if (this.cGlobalList.length === 0) {
      return null // asked of every name in the program, and most declare none
    }
    const at = this.cGlobals.get(name, -1)
    return at < 0 ? null : this.cGlobalList[at]
  }

  /** `name` is the local one, which an import may have renamed; `info.name` stays C's. */
  addCGlobal(name: string, info: CGlobalInfo): void {
    this.cGlobals.set(name, this.cGlobalList.length)
    this.cGlobalList.push(info)
  }

  /** Record that identifier node `id` names the C variable `info`. */
  bindCGlobal(id: i32, info: CGlobalInfo): void {
    const none: CGlobalInfo | null = null
    while (this.nodeCGlobals.length < id) {
      this.nodeCGlobals.push(none)
    }
    if (id < this.nodeCGlobals.length) {
      this.nodeCGlobals[id] = info
    } else {
      this.nodeCGlobals.push(info)
    }
  }

  /** The C variable identifier node `id` names, or `null`. */
  cGlobalAt(id: i32): CGlobalInfo | null {
    return id < this.nodeCGlobals.length ? this.nodeCGlobals[id] : null
  }

  /** The `type` alias called `name` in this module, or `null`. */
  alias(name: string): AliasInfo | null {
    const at = this.aliases.get(name, -1)
    return at < 0 ? null : this.aliasList[at]
  }

  /** The alias this module itself declares as `name`, or `null`, as `ownEnum` answers for an enum. */
  ownAlias(name: string): AliasInfo | null {
    const info = this.alias(name)
    return info !== null && info.origin === this.source ? info : null
  }

  addAlias(info: AliasInfo): void {
    this.addAliasAs(info.name, info)
  }

  /** An alias under `localName`: its own name when declared here, the import's when bound (`import { Conn as C }`). */
  addAliasAs(localName: string, info: AliasInfo): void {
    this.aliases.set(localName, this.aliasList.length)
    this.aliasList.push(info)
  }

  /**
   * The builtin a `nish:` import bound `name` to, or `null`. Consulted before
   * the ambient builtin tables, which is what makes an import shadow-proof: a
   * user function of the same name is a collision at the import rather than a
   * silent replacement of the builtin.
   */
  builtinImport(name: string): BuiltinExport | null {
    const at = this.builtinImports.get(name, -1)
    return at < 0 ? null : this.builtinImportList[at]
  }

  /** Record a call of a `nish:unsafe` function, once per call site. */
  noteUnsafeCall(call: Node, name: string): void {
    for (const seen of this.unsafeCalls) {
      if (seen.node === call.id) {
        return // another instantiation of the same body
      }
    }
    this.unsafeCalls.push(
      new UnsafeCall(call.id, this.source.lineOf(call.start), this.source.columnOf(call.start), name)
    )
  }

  /** Register `info` under the name it is used by; the caller has checked for a clash. */
  addBuiltinImport(name: string, info: BuiltinExport): void {
    this.builtinImports.set(name, this.builtinImportList.length)
    this.builtinImportList.push(info)
  }

  /** The generic template called `name` in this module, or `null` (WP18). */
  template(name: string): TemplateInfo | null {
    const at = this.templates.get(name, -1)
    return at < 0 ? null : this.templateList[at]
  }

  addTemplate(info: TemplateInfo): void {
    this.addTemplateAs(info.sourceName, info)
  }

  /**
   * The same, under a name this module chose: `import { identity as id }`
   * (WP18 G7). Only the *lookup* takes the local name — the symbol an
   * instantiation gets is still built from `info.sourceName`, because one
   * instantiation is one definition for the whole program and the module that
   * defines it never learns what anyone else called it. `info.origin` is what
   * tells a declaration from an import here, exactly as it does for a struct
   * and for an imported `FunctionSig`.
   */
  addTemplateAs(name: string, info: TemplateInfo): void {
    this.templates.set(name, this.templateList.length)
    this.templateList.push(info)
  }

  /** The instantiation emitted under `symbol`, or `null` when there is none yet. */
  instantiation(symbol: string): Instantiation | null {
    const at = this.instantiations.get(symbol, -1)
    return at < 0 ? null : this.instantiationList[at]
  }

  /**
   * WP51 (#3361): drop the instantiations `keep` says to drop, and file the
   * rest again under their symbols, which a merge may have renamed.
   */
  refileInstantiations(keep: boolean[]): void {
    const list = this.instantiationList
    this.instantiations = new StringMap()
    this.instantiationList = []
    let i = 0
    while (i < list.length && i < keep.length) {
      if (keep[i]) {
        this.addInstantiation(list[i].sig.name, list[i])
      }
      i = i + 1
    }
  }

  addInstantiation(symbol: string, info: Instantiation): void {
    this.instantiations.set(symbol, this.instantiationList.length)
    this.instantiationList.push(info)
  }

  /** The generic class or interface called `name` in this module, or `null` (WP18 G5). */
  /** The import that gave this module `localName`, or `null` (WP18 G7). */
  importNamed(localName: string): ImportBinding | null {
    for (const imp of this.imports) {
      if (imp.localName === localName) {
        return imp
      }
    }
    return null
  }

  structTemplate(name: string): StructTemplateInfo | null {
    const at = this.structTemplates.get(name, -1)
    return at < 0 ? null : this.structTemplateList[at]
  }

  /** Whether the class or interface `name` this module declares, generic or not, has a module-qualified symbol. */
  qualifiesStruct(name: string): boolean {
    const template = this.structTemplate(name)
    if (template !== null && template.origin === this.source) {
      return template.qualified()
    }
    const info = this.struct(name)
    return info !== null && info.origin === this.source && info.qualified
  }

  addStructTemplate(info: StructTemplateInfo): void {
    this.addStructTemplateAs(info.sourceName, info)
  }

  /** The same, under a name this module chose on import (WP18 G7). */
  addStructTemplateAs(name: string, info: StructTemplateInfo): void {
    this.structTemplates.set(name, this.structTemplateList.length)
    this.structTemplateList.push(info)
  }

  /**
   * The instantiation a mangled struct name belongs to, or `null` when the name
   * is a struct somebody declared. An instantiated class is an ordinary struct
   * and its type carries no arguments, so this is where the termination rule
   * and inference read them back.
   *
   * This is the module's own request log, which is what decides whether a
   * request has already been answered *here*; `structArguments` below is the
   * other question, and the two are deliberately not one method.
   */
  structInstance(name: string): StructInstantiation | null {
    const at = this.structInstantiations.get(name, -1)
    return at < 0 ? null : this.structInstantiationList[at]
  }

  /**
   * The arguments the struct id `type` was instantiated at, wherever the
   * layout came from (WP18 G7).
   *
   * Answered off the *layout* rather than off this module's request log, so
   * that a `Box$i32` this module imported reads back its arguments exactly as
   * one it asked for itself does. Since G7 those are two different modules, and
   * the termination rule and inference both have to see through the difference
   * — while `structInstance` above must not, because "has this module already
   * registered one?" is what tells two modules declaring one template apart.
   */
  structArguments(type: i32): StructInstantiation | null {
    const info = this.structByType(type)
    return info === null ? null : info.instance
  }

  addStructInstance(name: string, info: StructInstantiation): void {
    this.structInstantiations.set(name, this.structInstantiationList.length)
    this.structInstantiationList.push(info)
  }

  /**
   * Install one instantiation's side tables (WP18 §3d). Every pass that walks a
   * function body brackets that walk with this and `leaveInstance`, so a read
   * of `nodeTypes[node.id]` inside an instantiation's body answers for *that*
   * type-argument tuple and the code doing the reading never learns there was a
   * choice. There is never more than one installed at a time: the worklist is
   * drained in a loop and every other caller walks one function at a time.
   */
  enterInstance(info: Instantiation): void {
    // An instantiation made before the checker numbered new nodes is
    // lengthened to cover them when it is next walked.
    info.growTables(this.nodeCount)
    this.savedNodeTypes = this.nodeTypes
    this.savedNodeLocals = this.nodeLocals
    this.savedNodeConstants = this.nodeConstants
    this.savedNodeCallees = this.nodeCallees
    this.savedNodeCoercions = this.nodeCoercions
    this.savedNodeCaseValues = this.nodeCaseValues
    this.savedNodeProvenIndex = this.nodeProvenIndex
    this.savedNodeProvenClamp = this.nodeProvenClamp
    this.savedNodeProvenRange = this.nodeProvenRange
    this.savedNodeProvenNoOverflow = this.nodeProvenNoOverflow
    this.savedNodeDisjointCopy = this.nodeDisjointCopy
    this.savedNodeSpreadCopies = this.nodeSpreadCopies
    this.savedFusion = this.fusion
    this.nodeTypes = info.nodeTypes
    this.nodeLocals = info.nodeLocals
    this.nodeConstants = info.nodeConstants
    this.nodeCallees = info.nodeCallees
    this.nodeCoercions = info.nodeCoercions
    this.nodeCaseValues = info.nodeCaseValues
    this.nodeProvenIndex = info.nodeProvenIndex
    this.nodeProvenClamp = info.nodeProvenClamp
    this.nodeProvenRange = info.nodeProvenRange
    this.nodeProvenNoOverflow = info.nodeProvenNoOverflow
    this.nodeDisjointCopy = info.nodeDisjointCopy
    this.nodeSpreadCopies = info.nodeSpreadCopies
    this.fusion = info.fusion
    this.activeInstance = info
  }

  /** Put the module's own tables back. */
  leaveInstance(): void {
    this.nodeTypes = this.savedNodeTypes
    this.nodeLocals = this.savedNodeLocals
    this.nodeConstants = this.savedNodeConstants
    this.nodeCallees = this.savedNodeCallees
    this.nodeCoercions = this.savedNodeCoercions
    this.nodeCaseValues = this.savedNodeCaseValues
    this.nodeProvenIndex = this.savedNodeProvenIndex
    this.nodeProvenClamp = this.savedNodeProvenClamp
    this.nodeProvenRange = this.savedNodeProvenRange
    this.nodeProvenNoOverflow = this.savedNodeProvenNoOverflow
    this.nodeDisjointCopy = this.savedNodeDisjointCopy
    this.nodeSpreadCopies = this.savedNodeSpreadCopies
    this.fusion = this.savedFusion
    this.activeInstance = null
  }

  /**
   * Whether `node` is an enum member reference — `Kind.If` — whose folded
   * integer is in `nodeEnumValues` (WP23). It is a `NodeKind.Member` of enum type
   * whose receiver is a *name* rather than a value, and nothing else in the
   * language has that shape, so the two tables the checker already writes
   * answer the question and no presence flag has to be stored beside them.
   */
  isEnumMember(table: TypeTable, node: Node): boolean {
    if (node.kind !== NodeKind.Member || this.nodeTypes[node.children[0].id] >= 0) {
      return false
    }
    // A constant checked into a slot of its member type records that type.
    return table.enumBase(this.nodeTypes[node.id]) >= 0
  }

  /**
   * The numeric `enum` this module binds to `name`, declared or imported, or
   * `null` (WP23). Once the program is checked the key is the symbol instead
   * (`keyEnumsBySymbol`).
   */
  enumNamed(name: string): EnumInfo | null {
    const at = this.enums.get(name, -1)
    return at < 0 ? null : this.enumList[at]
  }

  /**
   * The enum this module itself declares as `name`, or `null`: `origin` tells
   * a declaration from an import, which binds the same record under a name.
   */
  ownEnum(name: string): EnumInfo | null {
    const info = this.enumNamed(name)
    return info !== null && info.origin === this.source ? info : null
  }

  /**
   * Hand the emitter every enum of the program, keyed by its symbol.
   *
   * The emitter asks for an enum by what `TypeTable.nameOf` answers — the
   * debug info names its members — and a type reaches a module without its
   * name: `const k = pick()` holds a `Kind` this module never imported, and
   * `import { Kind as K }` binds a name that is not the symbol. Keyed by local
   * name, the first was an internal error under `-g` and the second would have
   * been. It is done once every body is checked, because from then on no name
   * is resolved: before it, keying by symbol would let a module spell an enum
   * it never imported.
   */
  keyEnumsBySymbol(every: EnumInfo[]): void {
    this.enums = new StringMap()
    this.enumList = []
    for (const info of every) {
      this.addEnumAs(info.symbol, info)
    }
  }

  addEnum(info: EnumInfo): void {
    this.addEnumAs(info.name, info)
  }

  /** An enum under `localName`: its own name when declared here, the import's when bound (`import { Kind as K }`). */
  addEnumAs(localName: string, info: EnumInfo): void {
    this.enums.set(localName, this.enumList.length)
    this.enumList.push(info)
  }

  /** The exported function called `name`, or `null`. */
  exported(name: string): FunctionSig | null {
    const at = this.exports.get(name, -1)
    return at < 0 ? null : this.functions[at]
  }
}

// ---- WP15 §2a: element layout ------------------------------------------------

/**
 * How one element of a `T[]` is stored (stage0's `src/checker/program.ts`).
 *
 * An array of *records* is contiguous storage — `N` of them end to end in one
 * block — so `ps[i]` is an interior `getelementptr` rather than a load of a
 * pointer and a chase to wherever it went. A record is an `interface` and only
 * an `interface` nobody implements: fields and nothing else, so copying one
 * into a slot is indistinguishable from pointing at it. A `class` has identity
 * — a constructor and methods that run on one object — and every other position
 * in the language passes it by reference, so a class element stays a pointer.
 * An interface some class `implements` stays a pointer too, because that array
 * is the language's only polymorphic container and every implementer is longer
 * than the interface; so does a `C | null`, because a null element has no bytes
 * to be.
 *
 * A class element staying a pointer is a **decision and not deferred work**:
 * the migration was costed against this compiler, which is the program it
 * would cost the most, and the answer was no. The full argument, and the
 * `src/` evidence behind it — the aliased `FunctionSig`, the identity
 * comparisons in `bounds.ts` that a value slot would make a miscompile, and
 * the syntax tree becoming storage — is in stage0's `src/checker/program.ts` and in
 * §2a of `docs/wp15-performance.md`.
 */
export const inlineElementStruct = (
  program: CheckedProgram,
  table: TypeTable,
  elem: i32
): StructInfo | null => {
  if (!table.isStruct(elem)) {
    return null
  }
  const info = program.structByType(elem)
  if (info === null || info.kind !== STRUCT_INTERFACE || info.implemented) {
    return null
  }
  return info
}

/** Bytes from one element to the next: `sizeof` for an inline class, the value's size otherwise. */
export const elementStride = (program: CheckedProgram, table: TypeTable, elem: i32): i32 => {
  const info = inlineElementStruct(program, table, elem)
  return info === null ? table.byteSize(elem) : info.size
}

/** The LLVM type of one element slot: `%struct.P` inline, the value type otherwise. */
export const elementLLVMType = (program: CheckedProgram, table: TypeTable, elem: i32): string => {
  const info = inlineElementStruct(program, table, elem)
  return info === null ? table.llvmType(elem) : `%struct.${info.symbol}`
}
