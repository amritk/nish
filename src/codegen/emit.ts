// Phase C for stage1: LLVM IR emission (stage0's `src/codegen/emitter.ts`,
// docs/wp14-selfhost.md milestone S4).
//
// Lowers a *checked* program into LLVM IR text. The checker already resolved
// every type and binding, so nothing here handles user mistakes: any node the
// emitter sees is known to be valid, and an unexpected one is an internal
// error — `panic`, which is WP14 D1's replacement for the `throw` that
// stage0's `src/codegen/emitter.ts` uses to reach the CLI's exit 70.
//
// The lowering rules are those of stage0's `src/codegen/emitter.ts` and are not restated:
// parameters are SSA values, `let`/`const` locals get an entry-block `alloca`,
// every expression lowers to a single LLVM value, each source file becomes one
// module, and the entry module's `main` is wrapped by the C-ABI `@main`.
//
// What differs from stage0's `src/`:
//
//   - **One central `switch` per syntactic category** instead of the
//     `ts.SyntaxKind` tables, which is D2's decision carried from the checker.
//     `emitStatement` and `emitExpression` name every construct; the family
//     modules (`emit-control.ts`, `emit-strings.ts`, `emit-arrays.ts`,
//     `emit-classes.ts`, `emit-builtins.ts`) hold the lowerings.
//   - **The emitter is a class the families are given**, not an interface with
//     a table of closures. `Emitter` is `EmitContext` and `Emitter` at once,
//     because the language has no function values to separate them with.
//   - **Debug info is a field, not a table of hooks.** `-g` builds the DWARF
//     metadata in `src/debug.ts`, which stage0 reaches through an optional
//     `DebugInfo` and this emitter through a `DebugInfo | null` that every
//     call site narrows with `!== null`, because the language has no `?.`.
//     Where it attaches is the same three places: the `DISubprogram` and the
//     parameters at `emitFunction`, the `!dbg` location around every statement
//     and expression, and an `llvm.dbg.declare` beside each local's alloca.

import { emitFailureSeam, FailureSeam, failureSeamOf } from "../features/failure/seams"
import { handleFreeSymbol, ownedCloses } from "../features/handles/handles"
import {
  emitCGlobalAssignment,
  emitCGlobalIncDec,
  emitCGlobalRead,
} from "../features/module-storage/c-globals"
import { touchStorage } from "../features/module-storage/mirror"
import { RootTraces } from "../features/module-storage/root"
import { emitWipeBody } from "../features/secret/emit"
import { SecretCall, secretRoleOf } from "../features/secret/secret"
import { emitRegionBody } from "../features/region/emit"
import { isRegionIntrinsic, regionRoleIn } from "../features/region/check"
import { builderRoleIn, isBuilderIntrinsic, isTemplateAppend } from "../features/builder/check"
import {
  emitBuilderBody,
  emitTemplateAppend,
  loadBuilderDepth,
  noteBlockBuilders,
  releaseBlockBuilders,
  releaseBuildersTo,
} from "../features/builder/emit"
import { emitShmWindowBody } from "../features/shm-window/emit"
import { isShmWindowIntrinsic, shmWindowRole } from "../features/shm-window/window"
import { emitJsonParts, emitJsonRoute, JsonPart } from "../features/json/emit"
import {
  ASYNC_AWAIT,
  AsyncRegistry,
  emitAsyncCall,
  emitAsyncEntry,
  emitAsyncMain,
  emitAwaitAll,
  emitKernelWait,
  emitSpawn,
  emitTaskCall,
  isTaskCallName,
  isAwaitAllDeclaration,
  suspends,
  transformAsync,
} from "../features/async/emit"
import { writesAddonShim } from "../features/async/check"
import { jsonRouteOf } from "../features/json/typed"
import { isExecutorCall } from "../checker/nish-modules"
import {
  functionAttributes,
  paramAttributes,
  returnAttributes,
  AnalysisUnit,
  FactsTable,
  FunctionFacts,
  hostFunction,
} from "../analysis/attributes"
import { capabilityIndex, isHostlessSymbol } from "../capabilities/capabilities"
import { ByValueCall, byValueCall, byValueDeclaration, emitByValueResult } from "./by-value"
import { CheckedString, closeCheckedStrings, openCheckedStrings } from "./checked-strings"
import { DebugInfo } from "./debug"
import { marksTailCall, reclaimsReturnedString } from "../analysis/escape"
import {
  emitArrayLiteral,
  emitBytesKernel,
  emitElementAccess,
  emitForOf,
  emitJsonPutF64Kernel,
  emitJsonPutStringKernel,
  storageHeader,
  storageGlobals,
  tableDeclaration,
  tableGlobals,
} from "./arrays"
import {
  checksArgumentRange,
  emitBuiltinCall,
  emitFfiNullTest,
  emitIdentifierBuiltinCall,
  emitNamespaceProperty,
  emitParamRangeChecks,
  emitRangeEntry,
  isIdentifierBuiltinCall,
  takesRange,
} from "./builtins"
import {
  callbackEntry,
  callbackOf,
  closureConstant,
  closureSlotValue,
  closureValue,
  countCallbacks,
  DISPATCH_ENV,
  emitEmptyDispatcher,
  emitTagCheck,
  lowerWideDispatcher,
} from "../features/fnrefs/emit"
import { WIDE_SET } from "../features/fnrefs/fnrefs"
import { emitDynConversion, emitDynTag, emitDynTagCheck } from "../features/dyn/emit"
import {
  emitBreak,
  emitConditional,
  emitContinue,
  emitDo,
  emitFor,
  emitIf,
  emitLabeled,
  emitSwitch,
  emitThrow,
  emitWhile,
} from "./control"
import {
  defaultValue,
  emitConstructorPrologue,
  emitMethodCall,
  emitNew,
  emitObjectLiteral,
  emitPropertyAccess,
  structFunctions,
  structTypeDeclarations,
} from "./classes"
import { constantText, emitAssignment, emitBinary, emitUnary, numericConstant } from "./ops"
import {
  declareResultTypes,
  emitPackedResult,
  emitResultConstructor,
  emitResultMethod,
  emitResultProperty,
  emitResultReturn,
  emitResultReturningCall,
  isResultConstructorCall,
  privateAbi,
  retypeOkResult,
  unpackReturnedResult,
} from "./result"
import {
  emitFusedCall,
  emitChainStatement,
  emitChainTest,
  emitLibraryCopies,
  emitMapIntrinsic,
  emitMaybeLocal,
  emitStoredKey,
  emitWalkExits,
  libraryReach,
  mapIntrinsicOf,
  FusedProbe,
  maybeLocalIndex,
  MaybeParts,
} from "../features/collections/emit"
import {
  closeBlockScopes,
  closeHandle,
  emitAtomicBody,
  emitChannelSendBody,
  emitLockBody,
  emitHeldReleases,
  emitParallelRegion,
  emitScopeJoins,
  emitScopeTryJoin,
  elementKeepSize,
  emitSpawnTask,
  holdsRelease,
  isParallelRegionCall,
  isScopeJoinCall,
  isSpawnTaskCall,
  keepElement,
  openScope,
} from "../features/parallel/emit"
import {
  CaptureSlot,
  captureTarget,
  capturesOf,
  isAtomicMethod,
  isChannelSend,
  isGuardedAccess,
  isLockMethod,
} from "../features/parallel/parallel"
import {
  addStringConstant,
  copyString,
  emitForeignBuffers,
  emitForeignString,
  emitForeignStringResult,
  emitEnumString,
  emitIndexOfAnyKernel,
  emitRegexScanKernel,
  emitTemplate,
  isEnumStringCall,
} from "./strings"
import {
  answersMaybe,
  dottedName,
  intrinsicType,
  isAssignmentOperator,
  isOptionalChain,
  isBoundStaticCall,
  receiverIsValue,
} from "./util"
import { internalErrorFor } from "../support/ice"
import { IRBlock, IRFunction, IRModule, IRParam, PanicSiteTable, paramValue } from "./ir"
import {
  RecursionLoop,
  emitsAsLoop,
  closeAccumulation,
  emitAccumulateTail,
  incomingName,
  openAccumulation,
} from "../features/accumulate/emit"
import {
  AES_HW,
  AesSeam,
  aesKernelOf,
  BytesWalk,
  bytesWalkOf,
  CHACHA20_HW,
  CHACHA20_KERNEL,
  CRC32_HW,
  CRC32_KERNEL,
  ADLER32_HW,
  ADLER32_KERNEL,
  isAesSeam,
  isChacha20Seam,
  isCrc32Seam,
  isDitToggle,
  isAdler32Seam,
  isIndexOfAnyWalk,
  isJsonPutF64Walk,
  isJsonPutStringWalk,
  isRegexScanWalk,
  isSha256Seam,
  SHA256_HW,
  SHA256_KERNEL,
} from "../features/simd/kernels"
import { StringMap, StringSet } from "../support/map"
import { FLAG_USING, Node, NodeKind, bindsHiddenReceiver, nodeName } from "../syntax/nodes"
import { compatMetadata } from "../features/compat/compat"
import { Options } from "../driver/options"
import { ROOT_PACKAGE } from "../driver/packages"
import { handedToHost, typedView } from "../interop/abi"
import { isFallibleText, isNullableText, wasmCarries } from "../interop/wasm"
import { TbaaCache } from "./tbaa"
import { irEscapeInto, StringBuilder } from "../support/strings"

import {
  CheckedProgram,
  FUSE_NONE,
  FunctionSig,
  JSON_NONE,
  MapCall,
  ROLE_CONSTRUCTOR,
  StructInfo,
} from "../checker/program"
import {
  ARENA_GLOBAL,
  ARENA_GLOBAL_TLS,
  BUILDERS_GLOBAL,
  BUILDERS_GLOBAL_TLS,
  BUILDERS_TYPE,
  ARENA_TYPE,
  ARGV_GLOBAL,
  ERRNO_SLOT_GLOBAL,
  ERRNO_SLOT_GLOBAL_TLS,
  ARRAY_TYPE,
  hostlessTrap,
  inlineAllocator,
  inlineAllocatorAttrs,
  inlineRefAllocator,
  RuntimeTable,
} from "./runtime"
import { Local, STORAGE_PARAM } from "../checker/symbols"
import {
  cExtendsNarrow,
  HARDENING_ATTRS,
  SIMD128_ATTRS,
  hardeningModuleFlags,
  resolveTarget,
  targetHeader,
  zeroBasedLinks,
} from "./target"
import {
  ABI_HOST,
  accessAlign,
  isForeignBuffer,
  isHostWindow,
  isNarrowSigned,
  T_I32,
  T_STRING,
  T_VOID,
  TypeTable,
} from "../checker/types"
import { PAGE_GFX_IMPORT_MODULE } from "../features/module-storage/page"
import {
  buildsPageModule,
  buildsWasmModule,
  callsWasmC,
  isFreestandingWasmBuild,
  isWasmBuild,
} from "../checker/visibility"

/**
 * Branch targets of an enclosing loop, for `break` and `continue`. A `switch`
 * pushes one too, with no `continueBlock`: it catches `break` while `continue`
 * looks past it for the enclosing loop, as in JavaScript. A labelled block
 * pushes one that only a `break` naming its label targets (`labelOnly`).
 */
export class LoopTarget {
  breakBlock: IRBlock
  continueBlock: IRBlock | null
  /**
   * The arena's `buf` and `off` at the top of the current pass when the
   * loop's passes are scoped (`emitPass`), and `""` otherwise; a `switch`
   * never has them.
   */
  markBuf: string
  markOff: string
  /** WP56: the builder stack's depth at the top of the pass, when the pass makes builders; `""` otherwise. */
  builderDepth: string
  /**
   * WP32: for a walk of the global `Map` or `Set`, the call that ends it,
   * which a `return` out of the loop emits too (`emitWalkExits`); `""`
   * otherwise.
   */
  walkClose: string
  /** Set once a `break` has targeted this loop; an infinite loop without one never exits. */
  hasBreak: boolean
  labelOnly: boolean

  constructor(breakBlock: IRBlock, continueBlock: IRBlock | null) {
    this.breakBlock = breakBlock
    this.continueBlock = continueBlock
    this.hasBreak = false
    this.markBuf = ""
    this.markOff = ""
    this.builderDepth = ""
    this.walkClose = ""
    this.labelOnly = false
  }

  scopesPass(): boolean {
    return this.markBuf.length > 0
  }
}

/** The name of an instance's parameter for its capture `k` (WP29): no source name has a dot. */
const captureParamName = (k: i32): string => `cap.${k}`

/**
 * Whether this compile is for a two-memory wasm link (WP59,
 * `docs/wp59-wasm-arena-memory.md` §5): only then does the IR carry the
 * host-import crossings and the storage mirror lines, and the loader the
 * exchange-area code. `--memories 1|2` decides, then `NISH_WASM_MEMORIES`
 * (empty is unset); `nish build` compiles and links in one environment, so the
 * same variable reaches `scripts/build.sh`. With neither, a freestanding wasm
 * compile without `--threads` crosses two (WP59 S3), as a `wasm-host` link
 * does by default; any other compile keeps one, a host compile with
 * `--emit-dts` included: its IR is the native build's too, which has no
 * second memory, and a `wasm-host` link of IR that carries no
 * `; nish.memories 2` mark links one by default, so the two agree.
 */
export const crossesMemories = (opts: Options): boolean => {
  if (opts.memories !== 0) {
    return opts.memories === 2
  }
  const flag: string | null = getenv("NISH_WASM_MEMORIES")
  if (flag !== null && flag.length > 0) {
    return flag === "2"
  }
  return isFreestandingWasmBuild(opts) && !opts.threads
}

/**
 * Whether the build writes a page module that crosses two memories, a
 * no-target `--emit-dts` compile included: the one condition every marker,
 * wrapper and lend of a crossing is emitted under, so a build has all of them
 * or none.
 */
export const crossesPage = (opts: Options): boolean => buildsPageModule(opts) && crossesMemories(opts)

/**
 * WP59 S3: whether the loader lists `sig`: a function the build describes to
 * its host (`FunctionSig.described`: the root package's own, so no std or
 * dependency function) that is an external symbol (every one under
 * `--no-strict-exports`: `privateAbi`), as `externalFunctions` in
 * `src/interop/abi.ts` lists them.
 */
const listedToPage = (opts: Options, sig: FunctionSig): boolean =>
  sig.described && !privateAbi(opts, sig.exported)

/**
 * WP59 S3: whether the loader carries `sig` to the page. It asks the loader's
 * own rule (`wasmCarries` in `src/interop/wasm.ts`), so a module links the
 * crossing helpers its loader calls and no others.
 */
const bridgesPage = (table: TypeTable, opts: Options, sig: FunctionSig): boolean =>
  listedToPage(opts, sig) && wasmCarries(table, sig)

/** The LLVM type a C function takes a parameter of the type `type` in, without its extension. */
export const foreignParamType = (table: TypeTable, type: i32): string =>
  isForeignBuffer(table, type) || table.isCallback(type) ? "i8*" : table.llvmAbiType(type, ABI_HOST)

/**
 * What follows the result type in a call of a variadic C function, the types of
 * its declared parameters: `(i8*, ...)`. LLVM places a variable argument by
 * that type, and Apple's arm64 does so on the stack.
 */
export const variadicCallType = (types: string[]): string => ` (${types.join(", ")}, ...)`

const foreignVariadicType = (table: TypeTable, sig: FunctionSig): string =>
  variadicCallType(sig.paramTypes.map((type) => foreignParamType(table, type)))

export class Emitter {
  program: CheckedProgram
  table: TypeTable
  opts: Options
  runtime: RuntimeTable
  facts: FactsTable
  module: IRModule
  /** The TBAA nodes `module` already holds (`src/codegen/tbaa.ts`). */
  tbaa: TbaaCache
  /** The function being emitted. */
  fn: IRFunction
  /** Its facts: stack sites and the arena scope. */
  current: FunctionFacts
  /** Its signature, which is how the prologue finds the class `this` belongs to. */
  currentSig: FunctionSig | null
  /** Issue #1582: the loop a self-recursive checked sum is emitted as (`src/features/accumulate/emit.ts`), or null. */
  accumulator: RecursionLoop | null
  /**
   * WP6: node id of the call this function's `return` lowers as a tail call,
   * or `-1` for none. See `planTailCall`.
   */
  tailCallId: i32
  /** The node `emitUncopied` is emitting, whose guarded string read `guardedRead` leaves uncopied; `-1` for none. */
  uncopied: i32
  /** The index of `@llvm.global_ctors` in the module's globals, or `-1` before the first constructor. */
  constructorsGlobal: i32
  /** A scoped pass reads `@nish_arena` itself, so the module declares it even if it allocates nothing. */
  readsArenaGlobal: boolean
  /** WP56: a scope reads the builder stack's depth from `@nish_builders`. */
  readsBuildersGlobal: boolean
  /** Whether a link decode or encode read `@nish_ref_base` (WP48, the based decode). */
  readsRefBase: boolean
  /** Whether a compact class's links decode zero-based on this target (`zeroBasedLinks`). */
  zeroBasedLinks: boolean
  /** WP56: the depth the current function's scope took beside `%arena.mark`, or `""`. */
  scopeBuilderDepth: string
  /** WP56: the depth taken beside the last call-site reclaim's mark, or `""` (`beginReclaim`). */
  reclaimBuilderDepth: string
  /** WP56: beside `openScopes`, the depth each `using a = arena()` that makes builders took, or `""`. */
  openScopeBuilders: string[]
  /** Enclosing loops, innermost last. */
  loops: LoopTarget[]
  /** The strings the enclosing loops test for a NUL once (`src/codegen/checked-strings.ts`), innermost last. */
  checkedStrings: CheckedString[]
  /**
   * The source spans of the current function's loops, as start and end byte
   * pairs, condition and header included (`inLoopSource`).
   */
  loopSpans: i32[]
  /**
   * The checked `x + i` additions of the counted loops being emitted
   * (`emitAddGuards`), innermost last: each node's id, the `i1` that is set
   * when one of its values may overflow, and the function that value is in.
   */
  addGuardNodes: i32[]
  addGuardFlags: string[]
  addGuardFns: IRFunction[]
  /** The labels around the statement being emitted, innermost last, each with the index in `loops` of what it names. */
  labelNames: string[]
  labelDepths: i32[]
  /**
   * WP29 P2: each scope a `using` declaration opened and its block has not
   * yet closed, innermost last, as the `i8*` its tasks are filed under, and
   * how many loops enclosed it — which is how a `break` or `continue` knows
   * which scopes it leaves (`emitScopeJoins`). An entry of `openScopeArenas`
   * is true for a `using a = arena()` instead, whose value is the `i64` mark
   * its block releases to.
   */
  openScopes: string[]
  openScopeLoops: i32[]
  openScopeArenas: boolean[]
  /** WP29 P3: true for a `using g = m.lock()`, whose entry is the address of its guard's lock word. */
  openScopeLocks: boolean[]
  /**
   * WP53 H1.2: for a `using f = new File(p)`, the handle class, whose entry is
   * the object every exit closes the pointer of; `null` for the rest.
   */
  openScopeHandles: (StructInfo | null)[]
  /** WP89 S5a: whether each open handle's local may be `null`, which its close tests first. */
  openScopeNullable: boolean[]
  /** WP29 P3: for a scope, the `state` word of each channel it seals before it joins; empty for the rest. */
  openScopeSeals: string[][]
  /** For a scope, its local, which a `join()` on it names; `null` for the rest. */
  openScopeLocals: (Local | null)[]
  /**
   * For a scope, whether its `join()` has been emitted: every exit emitted
   * after it is one the join dominates (`judgeJoins`), so none joins again.
   */
  openScopeJoined: boolean[]
  /** Alloca slots of the locals of the function being emitted, by identity. */
  slotLocals: Local[]
  slotNames: string[]
  /**
   * WP32: each maybe `const` of the function being emitted, and its found bit
   * and value, which are SSA values rather than a slot (`src/features/collections/emit.ts`).
   */
  maybeLocals: Local[]
  maybeParts: MaybeParts[]
  /**
   * The `nullish.default` block of each `?.` chain being emitted, innermost
   * last, where a link's receiver branches when it is `null`
   * (`nodeNullTests`), and how many of those tests each chain has emitted,
   * which it checks against its own links (`src/features/collections/emit.ts`).
   */
  chainDefaults: string[]
  chainTests: i32[]
  /** WP32 S5: each fused probe of the function being emitted, by the id of its call, for the write that reuses it. */
  fusedProbes: FusedProbe[]
  /** WP17: the unpacked object of each by-value `Result` parameter, by name. */
  paramObjectNames: string[]
  paramObjectValues: string[]
  /** Runtime symbols this module referenced; drives which declarations are emitted. */
  usedRuntime: StringSet
  /** Runtime symbols this module defines itself (root storage's arena resets, WP55): never declared. */
  definesRuntime: StringSet
  /** Interned string literals: text -> index into `stringRefs`. */
  strings: StringMap
  stringRefs: string[]
  /** The string enums whose `@.enumstr.<symbol>` table `String(r)` has added to this module. */
  enumTables: StringSet
  /** DWARF metadata builder (`-g`); `null` without debug info, and then nothing is attached. */
  debug: DebugInfo | null
  /** WP50 S3: the module's panic sites on wasm32 (`PanicSiteTable`); null elsewhere. */
  panicSites: PanicSiteTable | null
  /**
   * WP32: the libraries whose functions this module's code reaches are emitted
   * into this module as `internal` copies (`src/features/collections/emit.ts`):
   * `std/collections.ts` when the program named `Map` or `Set`, and
   * `std/secret.ts` when it imported `nish:secret`. Either writes no `.ll` of
   * its own.
   */
  libraries: CheckedProgram[]
  /** Typed JSON: the functions this module's calls of `jsonDecode` and `jsonEncode` asked for, and their symbols (`src/features/json/emit.ts`). */
  jsonParts: JsonPart[]
  jsonPartNames: StringSet
  /** The functions `@llvm.global_ctors` runs before `main`, in the order the module first asked for them (`addConstructor`). */
  constructors: string[]
  /** WP49: what the modules know of each other's async frames (`src/features/async/emit.ts`). */
  asyncRegistry: AsyncRegistry
  /** How the next call to a suspending function lowers: `ASYNC_AWAIT`, `ASYNC_SPAWN` or `ASYNC_ALL`. */
  asyncMode: i32
  /** Under `ASYNC_ALL`, the group and the member the call takes its place in. */
  asyncGroup: i32
  asyncMember: i32
  /** Whether a narrow value C hands over arrives extended on this target (`cExtendsNarrow`). */
  cExtends: boolean
  /** Under `ASYNC_ALL`, each member's frame head, operand count and ABI, for the answers. */
  asyncHeads: string[]
  asyncCounts: i32[]
  asyncAbis: i32[]
  /** Under `ASYNC_ALL`, each member's lane slot: its region's handle while it waits, else 0. */
  asyncLanes: string[]
  /** The poll block of each await of the function being emitted, in state order. */
  asyncPolls: string[]

  constructor(
    unit: AnalysisUnit,
    table: TypeTable,
    opts: Options,
    runtime: RuntimeTable,
    facts: FactsTable,
    libraries: AnalysisUnit[]
  ) {
    this.program = unit.program
    this.table = table
    this.opts = opts
    this.runtime = runtime
    this.facts = facts
    this.module = new IRModule(this.program.source.path)
    this.tbaa = new TbaaCache()
    const noParams: IRParam[] = []
    const noNames: string[] = []
    this.fn = new IRFunction("", noParams, "void")
    this.current = new FunctionFacts(noNames, 0)
    this.currentSig = null
    this.asyncRegistry = new AsyncRegistry()
    this.asyncMode = ASYNC_AWAIT
    this.asyncGroup = 0
    this.asyncMember = 0
    this.asyncHeads = []
    this.asyncCounts = []
    this.asyncAbis = []
    this.asyncLanes = []
    this.asyncPolls = []
    this.tailCallId = -1
    this.accumulator = null
    this.uncopied = -1
    this.loops = []
    this.checkedStrings = []
    this.loopSpans = []
    this.addGuardNodes = []
    this.addGuardFlags = []
    this.addGuardFns = []
    this.labelNames = []
    this.labelDepths = []
    this.openScopes = []
    this.openScopeLoops = []
    this.openScopeArenas = []
    this.openScopeLocks = []
    this.openScopeHandles = []
    this.openScopeNullable = []
    this.openScopeSeals = []
    this.openScopeLocals = []
    this.openScopeJoined = []
    this.slotLocals = []
    this.slotNames = []
    this.maybeLocals = []
    this.maybeParts = []
    this.chainDefaults = []
    this.chainTests = []
    this.fusedProbes = []
    this.paramObjectNames = []
    this.paramObjectValues = []
    this.usedRuntime = new StringSet()
    this.definesRuntime = new StringSet()
    this.readsArenaGlobal = false
    this.readsBuildersGlobal = false
    this.scopeBuilderDepth = ""
    this.reclaimBuilderDepth = ""
    this.openScopeBuilders = []
    this.readsRefBase = false
    this.zeroBasedLinks = zeroBasedLinks(opts.target)
    this.cExtends = callsWasmC(opts) || cExtendsNarrow(opts.target)
    this.strings = new StringMap()
    this.enumTables = new StringSet()
    this.stringRefs = []
    this.debug = null
    this.panicSites = isWasmBuild(opts) && opts.panicSites ? new PanicSiteTable() : null
    this.libraries = []
    this.jsonParts = []
    this.jsonPartNames = new StringSet()
    this.constructors = []
    this.constructorsGlobal = -1
    for (const library of libraries) {
      this.libraries.push(library.program)
    }
    if (opts.debugInfo) {
      this.debug = new DebugInfo(this.module, this.program, table, isWasmBuild(opts) ? 32 : 64)
    }
    if (!isWasmBuild(opts)) {
      this.module.definitionAttrs = HARDENING_ATTRS
    } else if (opts.simd128) {
      this.module.definitionAttrs = SIMD128_ATTRS
      this.module.rawAttrs = SIMD128_ATTRS
    }
    if (opts.target.length > 0) {
      // The driver validated the spec; an unknown one here is a programming error.
      const target = resolveTarget(opts.target)
      if (target === null) {
        process.exit(internalErrorFor(`emitter: unsupported target \`${opts.target}\``, opts.json))
      } else {
        this.module.targetHeader = targetHeader(target)
      }
    }
  }

  emitModule(): string {
    // WP59 S2: a module compiled to cross two memories says so, and
    // scripts/build.sh refuses to link it into a page that does not (or one
    // compiled without it into a page that does): its loader and its exports
    // would disagree on which memory a value crosses through.
    if (buildsWasmModule(this.opts) && crossesMemories(this.opts)) {
      this.declareGlobal("; nish.memories 2")
    }
    if (buildsPageModule(this.opts)) {
      this.declareGlobal(`; nish.exports${this.pageExports()}`)
    }
    if (crossesPage(this.opts)) {
      const crossing = this.crossingHelpers()
      for (const name of crossing) {
        this.declareGlobal(`; nish.crossing ${name}`)
      }
      if (crossing.length > 0 || this.exportTakesRange()) {
        this.declareGlobal("; nish.arena")
      }
    }
    // `%struct.X = type { ... }` for every class or interface the module can see.
    for (const decl of structTypeDeclarations(this)) {
      this.module.addTypeDecl(decl)
    }
    // WP50 S3: module storage is static, so it is defined here and not built.
    const traces = new RootTraces()
    for (const info of this.program.constantList) {
      if (info.storage && info.origin === this.program.source) {
        storageGlobals(this, info, traces)
      }
      if (info.table && info.origin === this.program.source) {
        tableGlobals(this, info)
      }
    }
    for (const sig of this.program.functions) {
      // Typed JSON: an instantiation of `jsonDecode` or `jsonEncode` is never
      // called, because every call of one is written out where it stands.
      if (sig.definedIn(this.program.source) && jsonRouteOf(sig) === JSON_NONE) {
        // WP27 S1: a declared C function is a `declare`, not a `define`. It is
        // never an instantiation either — a foreign declaration cannot be
        // generic — so it needs none of the side-table installing below.
        if (sig.foreign()) {
          this.module.addDeclaration(this.foreignDeclarationFor(sig))
        } else {
          // WP18: an instantiation's body is the template's tree checked into
          // that instantiation's own side tables, so they are installed around
          // its emission and every `nodeTypes[node.id]` below answers for this
          // type-argument tuple.
          const instance = sig.instance
          if (instance !== null) {
            this.program.enterInstance(instance)
          }
          this.module.addFunction(this.emitFunction(sig))
          if (instance !== null) {
            this.program.leaveInstance()
          }
        }
      }
    }
    const entry = this.program.entryMain
    if (entry !== null) {
      this.module.addFunction(this.emitEntryWrapper(entry))
    }
    for (const info of this.program.structList) {
      if (info.offersFree && info.origin === this.program.source) {
        this.module.addFunction(this.emitHandleFree(info))
      }
    }
    // WP32: what this module's code reaches of `std/collections.ts`, and of `std/secret.ts`.
    for (const library of this.libraries) {
      emitLibraryCopies(this, library, libraryReach(this, library))
    }
    emitJsonParts(this)
    this.emitImportDeclarations()
    this.emitRuntimePrelude()
    // Numbered last, so every other `!N` of the module is the one it was
    // before the hardening flags existed.
    if (!isWasmBuild(this.opts)) {
      for (const flag of hardeningModuleFlags()) {
        this.module.addModuleFlag(flag)
      }
    }
    // WP28: the dialect, in every module of a compat build and in none of a
    // strict one. After the flags, so it renumbers nothing either.
    if (this.opts.compat) {
      const node = this.module.addMetadata(compatMetadata(this.opts))
      this.module.addNamedMetadata(`!nish.compat = !{${node}}`)
    }
    const sites = this.panicSites
    if (sites !== null) {
      return `${this.module.toText()}${sites.toText()}`
    }
    return this.module.toText()
  }

  // ---- Functions ----------------------------------------------------------

  factsFor(sig: FunctionSig): FunctionFacts {
    const facts = this.facts.get(sig.name)
    if (facts !== null) {
      return facts
    }
    process.exit(
      internalErrorFor(
        `emitter: no attribute facts for \`${sig.name}\` (was the whole program analysed?)`,
        this.opts.json
      )
    )
  }

  /** Named types a signature mentions must be declared in the module (the array header). */
  declareSignatureTypes(sig: FunctionSig): void {
    if (this.table.isArray(sig.returnType)) {
      this.module.addTypeDecl(ARRAY_TYPE)
    }
    declareResultTypes(this, sig.returnType)
    for (const type of sig.paramTypes) {
      if (this.table.isArray(type)) {
        this.module.addTypeDecl(ARRAY_TYPE)
      }
      declareResultTypes(this, type)
    }
  }

  /**
   * Whether `node` is written inside one of the current function's loops, its
   * condition included: a read there runs once per iteration even before the
   * emitter has opened the loop's `LoopTarget`.
   */
  inLoopSource(node: Node): boolean {
    let i = 0
    while (i + 1 < this.loopSpans.length) {
      if (node.start >= this.loopSpans[i] && node.start < this.loopSpans[i + 1]) {
        return true
      }
      i = i + 2
    }
    return false
  }

  emitFunction(sig: FunctionSig): IRFunction {
    const facts = this.factsFor(sig)
    this.asyncPolls = []
    this.declareSignatureTypes(sig)
    const optimize = this.opts.optimizeAttributes
    const params: IRParam[] = []
    // A non-exported function uses the private per-arm `Result` ABI; the
    // condition is the linkage one below, and the two must not drift.
    const abi = sig.resultAbi(this.table)
    // The loop frees builders only at its own return, and its cold path calls
    // the function again before that one, so a function that makes builders
    // keeps a frame a call.
    const looped = !facts.builderScope && emitsAsLoop(this, sig, facts)
    let i = 0
    while (i < sig.paramNames.length) {
      // WP29: a compile-time function parameter is a position in the call and
      // no LLVM parameter; the body calls what it was bound to directly.
      if (sig.isCompileTime(i)) {
        i = i + 1
        continue
      }
      const name = sig.paramNames[i]
      const type = sig.paramTypes[i]
      let attrs: string[] = []
      if (sig.dispatcher && i === 0 && this.table.fnRefWidth(type) > 0) {
        // WP93 S4: a closure's tag and environment arrive together; the tag
        // is taken out below, and each arm reads its captures from the rest.
        params.push(new IRParam(DISPATCH_ENV, this.llvm(type), attrs))
        i = i + 1
        continue
      }
      if (optimize) {
        attrs = paramAttributes(this.table, name, type, facts, abi)
      }
      params.push(new IRParam(looped ? incomingName(name) : name, this.llvmAbi(type, abi), attrs))
      i = i + 1
    }
    // WP29: the captures of the arrows an instance was given, which it passes
    // on to the arrow or to the next instance (`capturesOf`).
    const capAttrs = this.captureParamAttributes(sig, abi)
    let captured = 0
    for (const type of this.captureParamTypes(sig, abi)) {
      const attrs: string[] = optimize && captured < capAttrs.length ? capAttrs[captured] : []
      params.push(new IRParam(captureParamName(captured), type, attrs))
      captured = captured + 1
    }
    this.fn = new IRFunction(sig.name, params, this.llvmAbi(sig.returnType, abi))
    // Linkage: exported functions are always external (they are the module's
    // ABI). Every other function is `internal` unless --no-strict-exports.
    // WP29: a function another module's instantiation calls is `hidden`
    // instead — in the final link, and exported from nothing.
    if (this.isLibraryCopy(sig)) {
      // WP32: a copy of a `std/collections.ts` function is private to this
      // module whatever its declaration says. Its `Result` ABI stays the one
      // its declaration picks, and the library has no `Result` in it.
      this.fn.linkage = "internal"
    } else if (sig.hidden || sig.refHidden) {
      // WP51 §2.3: a reference member another module's dispatcher calls is
      // `hidden` too, but keeps its entry facts, as its body is not copied.
      this.fn.linkage = "hidden"
    } else if (privateAbi(this.opts, sig.exported)) {
      this.fn.linkage = "internal"
    }
    if (optimize) {
      this.fn.returnAttrs = returnAttributes(
        this.table,
        sig.returnType,
        facts.returnDeref,
        abi,
        facts.returnAlign
      )
      this.fn.attrGroup = this.module.attrGroupFor(functionAttributes(facts))
    }
    this.slotLocals = []
    this.slotNames = []
    this.maybeLocals = []
    this.maybeParts = []
    this.chainDefaults = []
    this.chainTests = []
    this.fusedProbes = []
    this.loops = []
    this.checkedStrings = []
    this.addGuardNodes = []
    this.addGuardFlags = []
    this.addGuardFns = []
    this.labelNames = []
    this.labelDepths = []
    this.openScopes = []
    this.openScopeLoops = []
    this.openScopeArenas = []
    this.openScopeLocks = []
    this.openScopeHandles = []
    this.openScopeNullable = []
    this.openScopeSeals = []
    this.openScopeLocals = []
    this.openScopeJoined = []
    this.openScopeBuilders = []
    this.scopeBuilderDepth = ""
    this.reclaimBuilderDepth = ""
    this.current = facts
    this.currentSig = sig
    this.tailCallId = -1
    this.accumulator = null
    // `-g`: the DISubprogram, the function's default location, and the parameters' dbg.value calls.
    const debug = this.debug
    if (debug !== null) {
      debug.beginFunction(this.fn, sig, false, "", abi)
    }
    // WP31 §9: a host may call this function, so its ranged parameters are
    // checked here, before anything is allocated, and its callers skip theirs.
    emitParamRangeChecks(this, sig)

    // WP6: an automatic arena scope remembers the bump position before anything is allocated.
    if (facts.arenaScope) {
      this.fn.emit(`%arena.mark = call i64 ${this.useRuntime("nish_arena_mark")}()`)
    }
    if (facts.builderScope) {
      this.scopeBuilderDepth = loadBuilderDepth(this) // WP56
    }
    // WP17: a `Result` parameter small enough to pack arrives as an `i64`, or
    // as the tag and one slot per arm under the private ABI. Either way it is
    // unpacked once, before the body, into the object every construct reads.
    this.paramObjectNames = []
    this.paramObjectValues = []
    i = 0
    while (i < sig.paramNames.length) {
      const name = sig.paramNames[i]
      if (this.table.passesResultByValue(sig.paramTypes[i], abi)) {
        const object = unpackReturnedResult(
          this,
          sig.paramTypes[i],
          paramValue(name),
          facts.isStackParam(name),
          abi
        )
        this.paramObjectNames.push(name)
        this.paramObjectValues.push(object)
      }
      i = i + 1
    }
    // A constructor stores the field initializers before its body runs.
    if (sig.role === ROLE_CONSTRUCTOR) {
      emitConstructorPrologue(this, sig)
    }
    const body = sig.decl.kind === NodeKind.Constructor ? sig.decl.children[1] : sig.decl.children[3]
    this.loopSpans = []
    collectLoopSpans(body, this.loopSpans)
    // A concise arrow body is the one `return` it means; `nish:secret`'s
    // `wipe` has a body only the emitter can write (`src/features/secret/emit.ts`).
    if (looped) {
      openAccumulation(this, sig) // issue #1582
    }
    if (sig.dispatcher && sig.paramTypes.length > 0 && this.table.fnRefWidth(sig.paramTypes[0]) > 0) {
      const ty = this.llvm(sig.paramTypes[0])
      this.fn.emit(`${paramValue(sig.paramNames[0])} = extractvalue ${ty} %${DISPATCH_ENV}, 0`)
    }
    if (sig.dispatcher && this.opts.profile === "debug" && sig.refMembers.length > 0) {
      emitTagCheck(this, sig) // WP51 §6
    }
    if (sig.dynDispatcher && this.opts.profile === "debug" && sig.refMembers.length > 0) {
      emitDynTagCheck(this, sig) // WP60 §2.3
    }
    if (sig.isDispatcher() && sig.refMembers.length === 0) {
      emitEmptyDispatcher(this) // WP51 §2.3, WP60 §2.4
    } else if (secretRoleOf(sig) === SecretCall.Wipe) {
      emitWipeBody(this, sig)
    } else if (isRegionIntrinsic(this.program, sig)) {
      emitRegionBody(this, sig, regionRoleIn(this.program, sig)) // WP46
    } else if (isBuilderIntrinsic(this.program, sig)) {
      emitBuilderBody(this, sig, builderRoleIn(this.program, sig)) // WP56
    } else if (isShmWindowIntrinsic(this.program, sig)) {
      emitShmWindowBody(this, sig, shmWindowRole(this.program, sig))
    } else if (isLockMethod(sig)) {
      emitLockBody(this, sig) // WP29 P3
    } else if (isDitToggle(this.program, sig)) {
      emitDitBody(this, sig)
    } else if (isChannelSend(sig)) {
      emitChannelSendBody(this, sig) // WP29 P3
    } else if (isAtomicMethod(sig)) {
      emitAtomicBody(this, sig)
    } else if (body.kind === NodeKind.Block) {
      this.emitBlock(body)
    } else if (sig.returnType === T_VOID) {
      this.emitExpression(body) // `checkVoidConciseBody`: a statement, its answer dropped
    } else {
      this.emitReturnValue(body)
    }

    if (sig.dispatcher && sig.refMembers.length > WIDE_SET) {
      lowerWideDispatcher(this, sig) // WP93 S2
    }
    const acc = this.accumulator
    if (acc !== null) {
      closeAccumulation(this, acc)
    }
    // Void functions may fall off the end; give them an explicit terminator.
    if (!this.fn.currentBlock().terminated()) {
      this.emitScopeExit()
      this.fn.emit("ret void")
    }
    if (suspends(sig)) {
      if (writesAddonShim(this.opts) && handedToHost(this.opts, this.program, sig)) {
        this.module.addFunction(emitAsyncEntry(this, sig))
      }
      transformAsync(this, sig)
    }
    return this.fn
  }

  isStackSite(node: Node): boolean {
    return this.current.isStackSite(node)
  }

  /**
   * WP9 call-site reclaim: the bump position before a call whose returned
   * string the caller may keep, or the empty string when the call does not
   * qualify. It is emitted *after* the arguments, so nothing but what the
   * callee itself allocates falls inside the bracket, and the caller's own
   * temporaries are never at risk. `reclaimsReturnedString` in escape.ts
   * carries the proof.
   */
  beginReclaim(callee: FunctionSig): string {
    if (!reclaimsReturnedString(callee, this.facts)) {
      return ""
    }
    this.reclaimBuilderDepth = ""
    if (this.current.makesBuilders) {
      const facts = this.facts.get(callee.name)
      if (facts !== null && facts.makesBuilders) {
        this.reclaimBuilderDepth = loadBuilderDepth(this)
      }
    }
    return this.fn.emitValue(`call i64 ${this.useRuntime("nish_arena_mark")}()`)
  }

  /**
   * Reclaim back to `mark`, keeping the returned string, which moves down to
   * the mark. The call's value is replaced by the string's new address, so no
   * later instruction can name the old one, and every temporary the callee
   * bumped underneath it is released.
   */
  endReclaim(mark: string, value: string): string {
    if (mark.length === 0) {
      return value
    }
    releaseBuildersTo(this, this.reclaimBuilderDepth)
    return this.fn.emitValue(`call i8* ${this.useRuntime("nish_arena_keep")}(i64 ${mark}, i8* ${value})`)
  }

  /**
   * WP6: decide whether the call this `return` answers with is the last thing
   * the function does, and record it so that `emitCall` marks it `tail` and
   * emits the scope release ahead of it. Tail position is what the return
   * emitter knows and the call emitter does not, so it is told rather than
   * looked up: `value` is the whole value of a `return`, or the concise arrow
   * body that means one (docs/wp22-arrow-functions.md). Everything else is
   * `marksTailCall`'s proof in escape.ts.
   */
  planTailCall(value: Node): boolean {
    this.tailCallId = -1
    // WP49: a suspending function's `ret` is rewritten into a store to its frame.
    if (suspends(this.currentSig)) {
      return false
    }
    let inner = value
    while (inner.kind === NodeKind.Paren) {
      inner = inner.children[0]
    }
    if (inner.kind !== NodeKind.Call) {
      return false
    }
    const callee = this.program.nodeCallees[inner.id]
    if (callee === null) {
      return false
    }
    // WP27 S3.2: a `string` from C is copied after the call returns
    // (`emitForeignStringResult`), so the call is not the last thing. A call
    // with a string argument (`strchr`) is refused by `marksTailCall` already;
    // this keeps the copy out of a released scope for the rest by construction.
    if (callee.foreign() && this.table.stripNull(callee.returnType) === T_STRING) {
      return false
    }
    // WP27 S5: errno is saved after the call, so neither is it the last thing.
    if (callee.foreign() && this.program.capturesErrno) {
      return false
    }
    // WP99 S5: C may read a struct argument out of this frame, and a struct
    // result is copied after the call.
    if (callee.crossesByValue()) {
      return false
    }
    const argTypes: i32[] = []
    for (const arg of inner.children[1].children) {
      argTypes.push(this.typeOf(arg))
    }
    if (!marksTailCall(this.table, this.current, callee, argTypes, this.facts)) {
      return false
    }
    // WP29: a captured value may live in this frame or its arena scope, which
    // a tail call gives up before the callee reads it.
    if (capturesOf(callee).length > 0) {
      return false
    }
    // WP29 P3, WP53 H1.2: a lock is given back and a handle closed after the
    // value, and a tail call would take the release ahead of itself.
    if (holdsRelease(this)) {
      return false
    }
    // The release a tail call sinks ahead of itself is a pass's too, inside a
    // scoped loop, and a `using a = arena()` block's inside one, and the
    // callee reading the bump position is what `marksTailCall` refuses for
    // the function's scope.
    const g = this.facts.get(callee.name)
    if (
      (this.outermostPass() !== null || this.outermostArenaBlock() >= 0) &&
      g !== null &&
      g.readsArenaState
    ) {
      return false
    }
    this.tailCallId = inner.id
    return true
  }

  /**
   * WP6: whether `planTailCall` chose this call, asked once its arguments are
   * lowered. Such a call is marked `tail` and the automatic arena scope, if
   * there is one, releases ahead of it.
   */
  marksTailCall(expr: Node): boolean {
    return expr.id === this.tailCallId
  }

  /**
   * Leave every arena scope open at a `return`: the function's own when it
   * has one, the outermost scoped pass otherwise. One release is all of them,
   * because the outermost mark is the lowest and releasing to it frees
   * everything bumped since, the inner passes' memory included. Every exit
   * of a function comes through here, so it also closes each `Map` or `Set`
   * walk the exit leaves (WP32, `emitWalkExits`).
   */
  emitScopeExit(): void {
    emitWalkExits(this) // WP32: a `return` leaves every walk around it
    emitHeldReleases(this) // WP29 P3, WP53 H1.2: after the value, which may read through a guard or a handle
    releaseBuildersTo(this, this.scopeBuilderDepth) // WP56
    if (this.current.arenaScope) {
      this.fn.emit(`call void ${this.useRuntime("nish_arena_release")}(i64 %arena.mark)`)
      return
    }
    // The outermost `using a = arena()` is the lowest mark unless a scoped
    // pass encloses it: a pass's mark is taken at the top of its body, so a
    // block opened under fewer loops than the pass's own depth is inside it.
    const block = this.outermostArenaBlock()
    let depth = 0
    while (depth < this.loops.length && !this.loops[depth].scopesPass()) {
      depth = depth + 1
    }
    if (block >= 0 && depth >= this.openScopeLoops[block]) {
      releaseBlockBuilders(this, block)
      this.fn.emit(`call void ${this.useRuntime("nish_arena_release")}(i64 ${this.openScopes[block]})`)
      return
    }
    if (depth < this.loops.length) {
      this.releasePass(this.loops[depth])
    }
  }

  /** The index of the outermost open `using a = arena()` among `openScopes`, or -1. */
  outermostArenaBlock(): i32 {
    let i = 0
    while (i < this.openScopeArenas.length) {
      if (this.openScopeArenas[i]) {
        return i
      }
      i = i + 1
    }
    return -1
  }

  /**
   * The C-ABI process entry, with the signature every libc start-up expects.
   * When the program reads `process.argv`, `nish_argv_init(argc, argv)` builds
   * the string array before the user's `main` runs. The attributes are
   * deliberately minimal: the wrapper calls the runtime, so it is neither pure
   * nor provably returning.
   */
  emitEntryWrapper(userMain: FunctionSig): IRFunction {
    const optimize = this.opts.optimizeAttributes
    const attrs: string[] = []
    if (optimize) {
      attrs.push("noundef")
    }
    const params: IRParam[] = []
    params.push(new IRParam("argc", "i32", attrs))
    params.push(new IRParam("argv", "i8**", attrs))
    const fn = new IRFunction("main", params, "i32")
    if (optimize) {
      const returnAttrs: string[] = []
      returnAttrs.push("noundef")
      fn.returnAttrs = returnAttrs
      const group: string[] = []
      group.push("nounwind")
      fn.attrGroup = this.module.attrGroupFor(group)
    }
    // `-g`: an artificial subprogram at the user's `main`, so `break main` lands somewhere sensible.
    const debug = this.debug
    if (debug !== null) {
      debug.beginFunction(fn, userMain, true, "main", ABI_HOST)
    }
    // WP37: the check comes first, before anything the program runs, so a C
    // library that skipped `.preinit_array` never runs the program unconfined.
    if (this.sandboxed()) {
      this.emitSandboxApply()
      fn.emit(`call void ${this.useRuntime("nish_sandbox_check")}()`)
    }
    const freeArena = this.useRuntime("nish_free_arena")
    if (this.program.usesArgv) {
      fn.emit(`call void ${this.useRuntime("nish_argv_init")}(i32 %argc, i8** %argv)`)
    }
    let code = "0"
    if (userMain.isAsync()) {
      code = emitAsyncMain(this, fn, userMain)
    } else if (userMain.returnType === T_VOID) {
      fn.emit(`call void @${userMain.name}()`)
    } else {
      code = fn.emitValue(`call i32 @${userMain.name}()`)
    }
    fn.emit(`call void ${freeArena}()`)
    fn.emit(`ret i32 ${code}`)
    return fn
  }

  /**
   * WP99 S15: `void <Class>_free(handle)`, the close a C header offers for a
   * handle class: what a `using` of it runs, behind a test for `null` because
   * the caller is C. Not `nounwind`, since the closes are foreign.
   */
  emitHandleFree(info: StructInfo): IRFunction {
    const fn = new IRFunction(
      handleFreeSymbol(info),
      [new IRParam("handle", this.llvm(info.type), [])],
      "void"
    )
    this.fn = fn
    closeHandle(this, info, "%handle", true)
    fn.emit("ret void")
    return fn
  }

  /** Whether `--sandbox` asks for a wrapper call: never on wasm, which has no kernel to confine it. */
  sandboxed(): boolean {
    return this.opts.sandbox !== 0 && !isWasmBuild(this.opts)
  }

  /**
   * WP37 §3: `nish_sandbox` runs from `.preinit_array`, ahead of every
   * constructor a linked C object brings, so foreign start-up code is confined
   * too. `@llvm.used` keeps the entry from being dropped, since nothing calls
   * it by name. Its last argument is how many restricted rings to make before
   * the filter loads (WP63 S3, `Options.sandboxNetRings`).
   */
  emitSandboxApply(): void {
    const sandbox = this.useRuntime("nish_sandbox")
    this.module.addGlobal(
      `@.sandbox.preinit = internal constant void ()* @.sandbox.apply, section ".preinit_array", align 8`
    )
    this.module.addGlobal(
      `@llvm.used = appending global [1 x i8*] [i8* bitcast (void ()** @.sandbox.preinit to i8*)], section "llvm.metadata"`
    )
    const caps = this.opts.sandboxCapabilities
    const read = this.sandboxDirs("read", this.opts.sandboxRead, caps, "fs.read")
    const write = this.sandboxDirs("write", this.opts.sandboxWrite, caps, "fs.write")
    const exec = this.sandboxDirs("exec", this.opts.sandboxExec, caps, "process.spawn")
    const apply = new IRFunction(".sandbox.apply", [], "void")
    apply.linkage = "internal"
    apply.emit(
      `call void ${sandbox}(i32 ${caps}, i32 ${this.opts.sandbox}, i8* ${read}, i8* ${write}, i8* ${exec}, i32 ${this.opts.sandboxNetRings})`
    )
    apply.emit("ret void")
    this.module.addFunction(apply)
  }

  /**
   * WP37 §2: the directories a scoped capability is held to (for
   * `process.spawn`, the programs it may run), as one constant
   * of NUL-terminated paths ended by an empty one, and the operand that points
   * at it; `null` when `main` does not reach the capability or it is granted
   * whole, which the runtime reads as a rule beneath `/`.
   */
  sandboxDirs(name: string, dirs: string[], caps: i32, capability: string): string {
    if (dirs.length === 0 || (caps & (1 << capabilityIndex(capability))) === 0) {
      return "null"
    }
    const out = new StringBuilder()
    let size = 1
    for (const dir of dirs) {
      irEscapeInto(out, dir)
      out.add("\\00")
      size = size + dir.length + 1
    }
    const body = out.toText()
    const type = `[${size} x i8]`
    this.module.addGlobal(`@.sandbox.${name} = private unnamed_addr constant ${type} c"${body}\\00"`)
    return `getelementptr inbounds (${type}, ${type}* @.sandbox.${name}, i64 0, i64 0)`
  }

  // ---- Imports ------------------------------------------------------------

  /**
   * One `declare` per distinct imported symbol, with the exporter's
   * attributes. An imported class contributes its constructor and every
   * method; an imported interface contributes nothing but its type, and an
   * imported constant nothing at all — it was folded into every use site, so
   * there is no symbol to link against.
   */
  emitImportDeclarations(): void {
    const seen = new StringSet()
    for (const imp of this.program.imports) {
      // Nor does a C variable: each load or store of one declares it (WP99 S8).
      if (imp.constant !== null || imp.cGlobal !== null) {
        continue
      }
      // A builtin import declares nothing: the call it names lowers the same
      // way the global spelling does, to an intrinsic or a `nish_*` symbol the
      // runtime table already declares on first use.
      if (imp.builtin !== null) {
        continue
      }
      // WP18 G7: an imported template declares nothing by itself. One name
      // becomes a symbol per distinct type-argument tuple, and the tuples this
      // module actually asked for are declared below — the functions through
      // `externalInstances`, an instantiated class's members through
      // `reachableStructs`, exactly as an imported declared class's are.
      if (imp.template !== null || imp.structTemplate !== null) {
        continue
      }
      const struct = imp.struct
      const sig = imp.sig
      if (struct !== null) {
        this.declareAll(structFunctions(struct), seen)
      } else if (sig !== null) {
        const one: FunctionSig[] = []
        one.push(sig)
        this.declareAll(one, seen)
      } else {
        process.exit(
          internalErrorFor(
            `emitter: unbound import \`${imp.importedName}\` from \`${imp.specifier}\``,
            this.opts.json
          )
        )
      }
    }
    // WP18 G7: an instantiation this module calls and another module defines.
    // It hangs off no `ImportBinding`, because one imported template becomes a
    // symbol per distinct type-argument tuple rather than a symbol per name, so
    // the checker collected the ones this module actually asked for.
    this.declareAll(this.program.externalInstances, seen)
    // A struct this module never named but can hold values of: its methods and
    // constructor are defined by whichever module declared it, so they are
    // `declare`d here for the same reason an imported class's are.
    for (const index of this.program.reachableStructs) {
      this.declareAll(structFunctions(this.program.structList[index]), seen)
    }
    // WP89 S5a: a `using` of a handle class another module declares calls the
    // closes that module's dispose names, at every exit of its block.
    for (const info of this.program.structList) {
      if (info.handle && info.origin !== this.program.source) {
        const closes: FunctionSig[] = []
        for (const close of ownedCloses(info)) {
          if (!close.definedIn(this.program.source)) {
            closes.push(close)
          }
        }
        this.declareAll(closes, seen)
      }
    }
  }

  /** WP32: whether `sig` is a function of a library this module copies rather than links against. */
  isLibraryCopy(sig: FunctionSig): boolean {
    for (const library of this.libraries) {
      if (sig.definedIn(library.source)) {
        return true
      }
    }
    return false
  }

  declareAll(sigs: FunctionSig[], seen: StringSet): void {
    for (const sig of sigs) {
      // WP32: a library function is never linked against. The ones this module
      // reaches are defined in it, and the rest are not called.
      if (this.isLibraryCopy(sig)) {
        continue
      }
      // WP49: a suspending function is defined as `@F.resume`, declared where it is awaited.
      if (suspends(sig)) {
        continue
      }
      if (seen.add(sig.name)) {
        // WP29: a C function passed to another module's template is declared
        // there as C's, with no attribute this compiler cannot prove.
        this.module.addDeclaration(sig.foreign() ? this.foreignDeclarationFor(sig) : this.declarationFor(sig))
      }
    }
  }

  /**
   * `declare <ret> @name(<params>) #N` from the same signature and facts the
   * exporter used for its `define`, so the two agree attribute for attribute
   * (parameter names are omitted, as clang does for declarations).
   */
  /**
   * The ABI type of what a C function returns, claiming the extension only
   * where the target's C makes it (`cExtendsNarrow`). A false claim reads the
   * callee's leftover high bits as part of the value.
   */
  foreignResult(abi: string, type: i32): string {
    return this.cExtends ? foreignExtended(abi, type, true) : abi
  }
  /**
   * An argument of C's `...` (WP99 S7), as `type value` after the promotions
   * C makes there: `boolean`, `u8` and `u16` are zero-extended to `int`, `i8`
   * and `i16` sign-extended. The checker takes no other type C would change.
   */
  emitVariadicArgument(arg: Node, sig: FunctionSig, index: i32): string {
    const value = this.emitExpression(arg)
    const type = this.typeOf(arg)
    if (type === T_STRING) {
      return `i8* ${emitForeignString(this, arg, value, sig, index)}`
    }
    const abi = this.llvm(type)
    if (!isNarrowAbi(abi)) {
      return `${abi} ${value}`
    }
    return `i32 ${this.fn.emitValue(`${isNarrowSigned(type) ? "sext" : "zext"} ${abi} ${value} to i32`)}`
  }

  /**
   * `declare <ret> @name(<params>)` for a `declare function` (WP27 S1), with no
   * attribute group and no parameter or return attribute but the ABI's own:
   * `zeroext` or `signext` on a narrow parameter (`foreignExtended`) and, where
   * C promises it, on a narrow result (`foreignResult`), which says how the
   * value is passed rather than anything about the body.
   *
   * The emptiness is "no attribute without a proof" applied to a body this
   * compiler cannot see: not `nounwind` (a C++ callee may unwind — undefined
   * here by decision, see `src/analysis/attributes.ts`), not `willreturn` (it may exit
   * or spin), not `readnone` (it may do anything to memory). `declarationFor`
   * below is the opposite case: an *imported* Nish function, whose `define` this
   * same compiler wrote, so its attributes are facts and must match.
   */
  foreignDeclarationFor(sig: FunctionSig): string {
    const params: string[] = []
    let i = 0
    while (i < sig.paramNames.length) {
      // WP53 B1.2: C takes a buffer's bytes, not its header (`emitForeignBuffers`).
      // WP66 S6: a callback is a C function pointer (`callbackEntry`).
      const type = sig.paramTypes[i]
      params.push(foreignExtended(foreignParamType(this.table, type), type, false))
      i = i + 1
    }
    if (sig.variadic) {
      params.push("...")
    }
    const result = this.foreignResult(this.llvmAbi(sig.returnType, ABI_HOST), sig.returnType)
    if (sig.crossesByValue()) {
      return byValueDeclaration(this, sig, params, result)
    }
    const declared = `declare ${result} @${sig.name}(${params.join(", ")})`
    const origin = sig.origin
    if (
      origin !== null &&
      origin.host &&
      origin.importModule === PAGE_GFX_IMPORT_MODULE &&
      !buildsPageModule(this.opts)
    ) {
      return this.pageDefaultFor(sig)
    }
    if (origin !== null && origin.host && crossesPage(this.opts)) {
      return `${this.hostDeclarationFor(sig, origin.importModule)}\n${this.crossWrapperFor(sig)}`
    }
    return origin !== null && origin.host ? this.hostDeclarationFor(sig, origin.importModule) : declared
  }

  /**
   * A host import's crossing (WP59 S2, `docs/wp59-wasm-arena-memory.md` §5):
   * `__wrap_<name>` copies each string into the exchange area and lends each
   * window there, calls the import through `__real_<name>`, then syncs the
   * storage mirror and the windows back. It is emitted only for a two-memory
   * build (`crossesPage`), whose link names it by `-Wl,--wrap=<name>`
   * from the `; nish.cross` line (`scripts/build.sh`). It is weak because
   * every module that calls the import defines it.
   */
  crossWrapperFor(sig: FunctionSig): string {
    const types: string[] = []
    const named: string[] = []
    const passed: string[] = []
    const body: string[] = ["  %mark = call i32 @nish_import_begin()"]
    const blocks: string[] = []
    this.declare("declare i32 @nish_import_begin()")
    this.declare("declare i32 @nish_import_text(i8*, i32)")
    this.declare("declare void @nish_import_lend(i8*, i32, i32, i32)")
    this.declare("declare void @nish_import_place()")
    this.declare("declare i32 @nish_import_block(i32)")
    this.declare("declare void @nish_import_end(i32)")
    // One pass in `hostParams`' order: `p` counts LLVM parameters, `at` the
    // signature's. A window's offset, the parameter after it, passes as 0:
    // the block the page reads starts at the window's first element.
    let at = 0
    let p = 0
    let k = 0
    let offsetAt = -1
    for (const type of sig.paramTypes) {
      if (type === T_STRING) {
        types.push("i8*")
        types.push("i32")
        named.push(`i8* %p${p}`)
        named.push(`i32 %p${p + 1}`)
        body.push(`  %t${p} = call i32 @nish_import_text(i8* %p${p}, i32 %p${p + 1})`)
        body.push(`  %s${p} = inttoptr i32 %t${p} to i8*`)
        passed.push(`i8* %s${p}`)
        passed.push(`i32 %p${p + 1}`)
        p = p + 2
      } else {
        const window = isHostWindow(this.table, type)
        const abi = window ? "i8*" : this.hostAbi(type)
        types.push(abi)
        named.push(`${abi} %p${p}`)
        if (window && at + 2 < sig.paramTypes.length) {
          const elem = this.table.byteSize(this.table.refOf(type))
          body.push(`  call void @nish_import_lend(i8* %p${p}, i32 %p${p + 1}, i32 %p${p + 2}, i32 ${elem})`)
          blocks.push(`  %b${p} = call i32 @nish_import_block(i32 ${k})`)
          blocks.push(`  %w${p} = inttoptr i32 %b${p} to i8*`)
          passed.push(`i8* %w${p}`)
          offsetAt = p + 1
          k = k + 1
        } else {
          passed.push(p === offsetAt ? `${abi} 0` : `${abi} %p${p}`)
        }
        p = p + 1
      }
      at = at + 1
    }
    if (blocks.length > 0) {
      body.push("  call void @nish_import_place()")
      for (const line of blocks) {
        body.push(line)
      }
    }
    const result = this.llvmAbi(sig.returnType, ABI_HOST)
    const extended = foreignExtended(result, sig.returnType, true)
    const call = `call ${extended} @__real_${sig.name}(${passed.join(", ")})`
    if (result === "void") {
      body.push(`  ${call}`)
      body.push("  call void @nish_import_end(i32 %mark)")
      body.push("  ret void")
    } else {
      body.push(`  %r = ${call}`)
      body.push("  call void @nish_import_end(i32 %mark)")
      body.push(`  ret ${result} %r`)
    }
    return (
      `; nish.cross ${sig.name}\n` +
      `declare ${extended} @__real_${sig.name}(${types.join(", ")})\n` +
      `define weak hidden ${extended} @__wrap_${sig.name}(${named.join(", ")}) {\nentry:\n${body.join("\n")}\n}`
    )
  }

  /**
   * A page module's function in a build no page instantiates (WP101 S1b): a
   * weak definition that answers zero, "not done", so the library's caller
   * takes its own path. A unit linked beside the module may define the name
   * itself, and the linker takes that one: `runtime/gfx/nish-gfx.c` defines
   * them, linked only into a program that calls the gfx shim.
   */
  pageDefaultFor(sig: FunctionSig): string {
    const params = this.hostParams(sig)
    const named: string[] = []
    let i = 0
    while (i < params.length) {
      named.push(`${params[i]} %p${i}`)
      i = i + 1
    }
    const result = this.llvmAbi(sig.returnType, ABI_HOST)
    const body = result === "void" ? "  ret void" : `  ret ${result} zeroinitializer`
    return `define weak ${result} @${sig.name}(${named.join(", ")}) {\nentry:\n${body}\n}`
  }

  /**
   * WP27 S5 (`docs/wp27-ffi.md` §10): `errno = 0` ahead of a foreign call, and
   * the address of this thread's errno, which `saveErrno` reads after it. The
   * compiler never names `__errno_location` or `__error`: the runtime takes
   * `&errno` in C, so each libc keeps its own definition.
   */
  zeroErrno(): string {
    const errno = this.fn.emitValue(`call i32* ${this.useRuntime("nish_errno_ptr")}()`)
    this.fn.emit(`store i32 0, i32* ${errno}${this.opts.optimizeAttributes ? ", align 4" : ""}`)
    return errno
  }

  /** Copies errno into `@nish_errno_slot` right after the call; "" means no capture. */
  saveErrno(errno: string): void {
    if (errno === "") {
      return
    }
    const align = this.opts.optimizeAttributes ? ", align 4" : ""
    const value = this.fn.emitValue(`load i32, i32* ${errno}${align}`)
    this.fn.emit(`store i32 ${value}, i32* ${this.errnoSlot()}${align}`)
  }

  /** `@nish_errno_slot`, declared per thread under `--threads` (`ERRNO_SLOT_GLOBAL_TLS`). */
  errnoSlot(): string {
    this.declareGlobal(this.opts.threads ? ERRNO_SLOT_GLOBAL_TLS : ERRNO_SLOT_GLOBAL)
    return "@nish_errno_slot"
  }

  /**
   * A host module's export (WP50 S2, `docs/wp50-wasm-host.md` §4): the same
   * empty-attribute declaration, imported from the page's `host` namespace (or
   * from a page module's own, `module`, WP101 S1b) by its own name, so `wasm-ld` leaves it an import and needs no
   * `--allow-undefined`. A value narrower than i32 is extended
   * (`foreignExtended`): wasm passes it as an i32, and the page reads and writes the whole word.
   */
  hostDeclarationFor(sig: FunctionSig, module: string): string {
    const params = this.hostParams(sig)
    const group = this.module.attrGroupFor([
      `"wasm-import-module"="${module}"`,
      `"wasm-import-name"="${sig.name}"`,
    ])
    const result = this.llvmAbi(sig.returnType, ABI_HOST)
    const extended = foreignExtended(result, sig.returnType, true)
    return `declare ${extended} @${sig.name}(${params.join(", ")}) ${group}`
  }

  /** The LLVM parameters of host function `sig`, as the page's loader reads them. */
  hostParams(sig: FunctionSig): string[] {
    const params: string[] = []
    let i = 0
    while (i < sig.paramNames.length) {
      const type = sig.paramTypes[i]
      if (type === T_STRING) {
        // WP50 S4: a string passes its bytes and their count (`emitHostString`).
        params.push("i8*")
        params.push("i32")
      } else {
        // WP50 S3: a window passes the array's data pointer (`emitHostWindow`).
        params.push(isHostWindow(this.table, type) ? "i8*" : this.hostAbi(type))
      }
      i = i + 1
    }
    return params
  }

  hostAbi(type: i32): string {
    const abi = this.llvmAbi(type, ABI_HOST)
    return foreignExtended(abi, type, false)
  }

  declarationFor(sig: FunctionSig): string {
    const facts = this.factsFor(sig)
    this.declareSignatureTypes(sig)
    const optimize = this.opts.optimizeAttributes
    // A function another module defines is visible outside it, so it takes
    // that ABI whatever this module's view of its signature says.
    const abi = sig.foreign() ? ABI_HOST : this.table.resultAbi(true, sig.described)
    const params: string[] = []
    let i = 0
    while (i < sig.paramNames.length) {
      if (sig.isCompileTime(i)) {
        i = i + 1
        continue
      }
      const parts: string[] = [this.llvmAbi(sig.paramTypes[i], abi)]
      if (optimize) {
        for (const attr of paramAttributes(this.table, sig.paramNames[i], sig.paramTypes[i], facts, abi)) {
          parts.push(attr)
        }
      }
      params.push(parts.join(" "))
      i = i + 1
    }
    const capAttrs = this.captureParamAttributes(sig, abi)
    let captured = 0
    for (const type of this.captureParamTypes(sig, abi)) {
      const parts: string[] = [type]
      if (optimize && captured < capAttrs.length) {
        for (const attr of capAttrs[captured]) {
          parts.push(attr)
        }
      }
      params.push(parts.join(" "))
      captured = captured + 1
    }
    const ret: string[] = []
    if (optimize) {
      for (const attr of returnAttributes(
        this.table,
        sig.returnType,
        facts.returnDeref,
        abi,
        facts.returnAlign
      )) {
        ret.push(attr)
      }
    }
    ret.push(this.llvmAbi(sig.returnType, abi))
    const group = optimize ? ` ${this.module.attrGroupFor(functionAttributes(facts))}` : ""
    return `declare ${ret.join(" ")} @${sig.name}(${params.join(", ")})${group}`
  }

  // ---- Runtime ABI --------------------------------------------------------

  useRuntime(name: string): string {
    this.usedRuntime.add(name)
    return `@${name}`
  }

  stringConstant(text: string): string {
    const at = this.strings.get(text, -1)
    if (at >= 0) {
      return this.stringRefs[at]
    }
    const index = this.stringRefs.length
    const ref = addStringConstant(this.module, index, text)
    this.strings.set(text, index)
    this.stringRefs.push(ref)
    return ref
  }

  declare(text: string): void {
    this.module.addDeclaration(text)
  }

  declareType(text: string): void {
    this.module.addTypeDecl(text)
  }

  declareGlobal(text: string): void {
    this.module.addGlobal(text)
  }

  /**
   * Run `fn` (an `@`-name of type `void ()`) before `main`, at priority 101,
   * the first an ordinary constructor may take. A module has one
   * `@llvm.global_ctors`, which `appending` linkage merges across the modules
   * of a program, so a second constructor rewrites the global in place.
   */
  addConstructor(fn: string): void {
    if (this.constructors.indexOf(fn) >= 0) {
      return
    }
    this.constructors.push(fn)
    const entries: string[] = []
    for (const ctor of this.constructors) {
      entries.push(`{ i32, void ()*, i8* } { i32 101, void ()* ${ctor}, i8* null }`)
    }
    const text = `@llvm.global_ctors = appending global [${this.constructors.length} x { i32, void ()*, i8* }] [${entries.join(", ")}]`
    if (this.constructorsGlobal < 0) {
      this.constructorsGlobal = this.module.globals.length
      this.module.globals.push(text)
    } else {
      this.module.globals[this.constructorsGlobal] = text
    }
  }

  /** Intern a module metadata node and return its `!N` reference; identical texts share a node. */
  metadata(text: string): string {
    return this.module.addMetadata(text)
  }

  emitRuntimePrelude(): void {
    const all = this.opts.runtimeDecls
    const wantsRef = this.usedRuntime.has("nish_alloc_ref")
    const wantsAlloc = all || wantsRef || this.usedRuntime.has("nish_alloc_struct")
    if (wantsAlloc) {
      this.usedRuntime.add("nish_arena_grow")
    }
    if (this.readsRefBase) {
      this.module.addGlobal("@nish_ref_base = external global i8*, align 8")
    }
    if (wantsAlloc || this.readsArenaGlobal) {
      this.module.addTypeDecl(ARENA_TYPE)
      // WP20 T0: `--threads` gives every thread its own arena, and the only
      // thing that changes in the IR is this declaration.
      if (this.opts.threads) {
        this.module.addGlobal(ARENA_GLOBAL_TLS)
      } else {
        this.module.addGlobal(ARENA_GLOBAL)
      }
    }
    if (this.readsBuildersGlobal) {
      this.module.addTypeDecl(BUILDERS_TYPE)
      this.module.addGlobal(this.opts.threads ? BUILDERS_GLOBAL_TLS : BUILDERS_GLOBAL)
    }
    // The array header type is referenced by `nish_array_grow`'s declaration.
    if (all || this.usedRuntime.has("nish_array_grow")) {
      this.module.addTypeDecl(ARRAY_TYPE)
    }
    // `@nish_argv` is part of the C ABI too; modules that read `process.argv` declared it already.
    if (all) {
      this.module.addGlobal(ARGV_GLOBAL)
    }
    const trapsHostless = isFreestandingWasmBuild(this.opts) && this.program.packageName !== ROOT_PACKAGE
    for (const rt of this.runtime.functions) {
      // Intrinsics are not part of the C ABI prelude: declared only when used.
      if ((!this.usedRuntime.has(rt.name) && (!all || rt.intrinsic)) || this.definesRuntime.has(rt.name)) {
        continue
      }
      // A call the driver let through is in a function the program never
      // reaches (`refuseHostlessBuiltins`), but `--profile wasm` exports that
      // function, and the call would be an undefined symbol there. The root
      // package's modules keep the declaration: what they export is judged.
      if (trapsHostless && isHostlessSymbol(rt.name) && this.usedRuntime.has(rt.name)) {
        this.declare("declare void @llvm.trap()")
        this.module.addRawDefinition(hostlessTrap(rt.signature))
        continue
      }
      const group = this.opts.optimizeAttributes ? ` ${this.module.attrGroupFor(rt.attrs)}` : ""
      this.module.addDeclaration(`${rt.signature}${group}`)
    }
    if (wantsAlloc) {
      const group = this.module.attrGroupFor(inlineAllocatorAttrs())
      // WP48: either bump names the range runtime's ABI symbol in a module
      // whose links are offsets and that allocates, whichever one its compact
      // classes use. A module that allocates nothing names nothing.
      if (wantsRef || this.opts.compactLinks) {
        this.module.addGlobal("@nish_arena_range_abi = external constant i32, align 4")
      }
      if (all || this.usedRuntime.has("nish_alloc_struct")) {
        this.module.addRawDefinition(inlineAllocator(group, this.opts.compactLinks))
      }
      // WP48: a compact class's own 4-rounding bump.
      if (wantsRef) {
        this.module.addRawDefinition(inlineRefAllocator(group))
      }
    }
  }

  // ---- Dispatch -----------------------------------------------------------

  emitBlock(block: Node): void {
    const scopes = this.openScopes.length
    const tracks = this.current.makesBuilders
    for (const stmt of block.children) {
      const opened = tracks ? this.openScopes.length : 0
      this.emitStatement(stmt)
      if (tracks) {
        noteBlockBuilders(this, block, opened) // WP56
      }
    }
    if (this.openScopeBuilders.length > scopes && !this.fn.currentBlock().terminated()) {
      releaseBlockBuilders(this, scopes)
    }
    // WP29 P2: a block that fell off its end joins the scopes it opened.
    closeBlockScopes(this, scopes)
  }

  /**
   * Lower one statement, under its own `-g` location. The dispatch is split out
   * so the location is restored on every path: the `switch` below returns from
   * each arm, and stage0's `src/` gets the same shape for free from its handler table.
   */
  emitStatement(stmt: Node): void {
    const saved = this.enterLocation(stmt)
    const savedSite = this.fn.siteAt
    this.enterSite(stmt)
    if (this.current.loopScopes.length > 0 && this.current.scopesPass(stmt)) {
      this.emitPass(stmt)
    } else {
      this.emitStatementKind(stmt)
    }
    this.fn.setLocation(saved)
    this.fn.siteAt = savedSite
  }

  /**
   * One pass of a loop whose passes are scoped (`decideLoopScopes`, escape.ts):
   * the mark first, so that it dominates every release in the body, and the
   * release before the back-edge when the body falls through. The loop is the
   * innermost target, pushed by its emitter before the body; `break`,
   * `continue` and `return` release on their own edges.
   *
   * The mark is the arena's `buf` and `off`, read inline rather than through
   * `nish_arena_mark`, because a pass is short: two runtime calls cost a
   * short loop that drops one small array per pass twice its time, where
   * these loads and the rewind in `releasePass` cost nothing measurable.
   */
  emitPass(body: Node): void {
    const loop = this.loops[this.loops.length - 1]
    this.readsArenaGlobal = true
    loop.markBuf = this.fn.emitValue(`load i8*, i8** ${this.arenaField(0)}, align 8`)
    loop.markOff = this.fn.emitValue(`load i64, i64* ${this.arenaField(1)}, align 8`)
    const makes = this.current.makesBuilders && this.current.passMakesBuilders(body)
    loop.builderDepth = makes ? loadBuilderDepth(this) : ""
    this.emitStatementKind(body)
    if (!this.fn.currentBlock().terminated()) {
      this.releasePass(loop)
    }
  }

  /**
   * Rewind the arena to the top of `loop`'s pass. `buf` is the newest chunk,
   * and a chunk is only ever pushed in front of the others (`nish_arena_grow`),
   * so a `buf` unchanged since the mark means every chunk the pass pushed is
   * gone again and rewinding `off` is the whole release. Otherwise the runtime
   * frees the newer chunks: `nish_arena_release` of `buf + off`, which is the
   * mark `nish_arena_mark` answers, `0` for an arena that had no chunk yet.
   * A wasm build that crosses memories always calls the runtime, which keeps
   * the arena's peak and drops the lend records above the mark before it
   * lowers the top (finding C of WP59 S2's second review).
   */
  releasePass(loop: LoopTarget): void {
    const fn = this.fn
    releaseBuildersTo(this, loop.builderDepth)
    if (buildsWasmModule(this.opts) && crossesMemories(this.opts)) {
      const base = fn.emitValue(`ptrtoint i8* ${loop.markBuf} to i64`)
      const mark = fn.emitValue(`add i64 ${base}, ${loop.markOff}`)
      fn.emit(`call void ${this.useRuntime("nish_arena_release")}(i64 ${mark})`)
      return
    }
    const rewind = fn.newBlock("pass.rewind")
    const free = fn.newBlock("pass.free")
    const done = fn.newBlock("pass.done")
    const buf = fn.emitValue(`load i8*, i8** ${this.arenaField(0)}, align 8`)
    const same = fn.emitValue(`icmp eq i8* ${buf}, ${loop.markBuf}`)
    fn.emit(`br i1 ${same}, label %${rewind.label}, label %${free.label}`)
    fn.placeBlock(rewind)
    fn.emit(`store i64 ${loop.markOff}, i64* ${this.arenaField(1)}, align 8`)
    fn.emit(`br label %${done.label}`)
    fn.placeBlock(free)
    const base = fn.emitValue(`ptrtoint i8* ${loop.markBuf} to i64`)
    const mark = fn.emitValue(`add i64 ${base}, ${loop.markOff}`)
    fn.emit(`call void ${this.useRuntime("nish_arena_release")}(i64 ${mark})`)
    fn.emit(`br label %${done.label}`)
    fn.placeBlock(done)
  }

  /** The address of field `index` of `@nish_arena`: `buf` is 0, `off` is 1. */
  arenaField(index: i32): string {
    return this.fn.emitValue(
      `getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 ${index}`
    )
  }

  /** The outermost scoped pass being emitted, or null. */
  outermostPass(): LoopTarget | null {
    for (const loop of this.loops) {
      if (loop.scopesPass()) {
        return loop
      }
    }
    return null
  }

  /** A loop, with the NUL test of each string it hands to C on every pass made once. */
  emitLoop(stmt: Node): void {
    const open = openCheckedStrings(this, stmt)
    switch (stmt.kind) {
      case NodeKind.While:
        emitWhile(this, stmt)
        break
      case NodeKind.Do:
        emitDo(this, stmt)
        break
      case NodeKind.For:
        emitFor(this, stmt)
        break
      default:
        emitForOf(this, stmt)
    }
    closeCheckedStrings(this, open)
  }

  emitStatementKind(stmt: Node): void {
    switch (stmt.kind) {
      case NodeKind.Return:
        this.emitReturn(stmt)
        return
      case NodeKind.Var:
        // WP53 Q12(a): each declarator of a `using` opens before the next
        // initialiser runs, so one that leaves the function closes the ones
        // before it.
        for (const decl of stmt.children[0].children) {
          this.emitVariableDeclaration(decl)
          if ((stmt.flags & FLAG_USING) !== 0) {
            openScope(this, decl) // WP29 P2
          }
        }
        return
      case NodeKind.ExprStmt:
        if (isOptionalChain(stmt.children[0])) {
          emitChainStatement(this, stmt.children[0]) // WP28 C1
        } else {
          this.emitExpression(stmt.children[0])
        }
        return
      case NodeKind.Block:
        this.emitBlock(stmt)
        return
      case NodeKind.If:
        emitIf(this, stmt)
        return
      case NodeKind.While:
      case NodeKind.Do:
      case NodeKind.For:
      case NodeKind.ForOf:
        this.emitLoop(stmt)
        return
      case NodeKind.Switch:
        emitSwitch(this, stmt)
        return
      case NodeKind.Break:
        emitBreak(this, stmt)
        return
      case NodeKind.Continue:
        emitContinue(this, stmt)
        return
      case NodeKind.Labeled:
        emitLabeled(this, stmt)
        return
      case NodeKind.Throw:
        emitThrow(this, stmt)
        return
      default:
        process.exit(internalErrorFor(`emitter: unexpected statement ${nodeName(stmt.kind)}`, this.opts.json))
    }
  }

  /** `return e`: the value first (it may allocate), then the arena scope release, then `ret`. */
  emitReturn(stmt: Node): void {
    // WP29 P2: every scope open here joins before the value is computed, so
    // the value may read what the tasks stored, and inside every arena scope
    // the exit is about to release. A `using a = arena()` releases after the
    // value, in `emitScopeExit`, because the value may read what it allocated.
    emitScopeJoins(this, 0, false)
    const value = stmt.children[0]
    if (value.kind === NodeKind.Empty) {
      this.emitScopeExit()
      this.fn.emit("ret void")
      return
    }
    this.emitReturnValue(value)
  }

  /**
   * The value half of a `return`, shared with the concise arrow body, which
   * lowers to exactly the instructions the block with one `return` it means
   * lowers to (docs/wp22-arrow-functions.md).
   */
  emitReturnValue(value: Node): void {
    const sig = this.currentSig
    if (sig === null) {
      process.exit(internalErrorFor("emitter: `return` outside a function", this.opts.json))
    }
    const acc = this.accumulator
    if (acc !== null) {
      emitAccumulateTail(this, acc, value)
      return
    }
    // WP17: a small `Result` leaves in a register. It is built before the
    // scope release, because the object it may be read out of is arena memory
    // the release reclaims.
    const returnAbi = sig.resultAbi(this.table)
    if (this.table.passesResultByValue(sig.returnType, returnAbi)) {
      const packed = emitPackedResult(this, value, sig.returnType, returnAbi)
      this.emitScopeExit()
      emitResultReturn(this, packed)
      return
    }
    let type = this.typeOf(value)
    // WP6: a tail call is marked `tail` and takes the scope release with it,
    // ahead of the call, so this `return` emits none of its own. Decided
    // before the expression is lowered, because that is when `emitCall` needs
    // the answer.
    const sunk = this.planTailCall(value)
    let result = this.emitExpression(value)
    // #2702: a `context` body's Ok handed through under its new error type.
    if (
      value.kind === NodeKind.Ident &&
      this.table.isResult(type) &&
      this.table.errOf(type) !== this.table.errOf(sig.returnType)
    ) {
      result = retypeOkResult(this, type, sig.returnType, result)
      type = sig.returnType
    }
    if (!sunk) {
      this.emitScopeExit()
    }
    // `return g()` where `g` answers nothing is a `ret` with no operand: the
    // call is the whole of the statement, and `emitExpression` answers the
    // marker string `"void"` for it rather than a value. Writing that marker
    // after `ret void` is what made this one shape assemble to nothing at all.
    if (type === T_VOID) {
      this.fn.emit("ret void")
    } else {
      this.lendResult(sig, type, result)
      this.fn.emit(`ret ${this.llvm(type)} ${result}`)
    }
  }

  /**
   * The functions this module gives a page, each after a space: those the
   * sidecars list (`handedToHost`), so none in a dependency package's module.
   * `scripts/build.sh` exports these of a `wasm-host` module and no others,
   * because an export is a root `--gc-sections` keeps.
   */
  pageExports(): string {
    const names = new StringBuilder()
    for (const sig of this.program.functions) {
      if (jsonRouteOf(sig) === JSON_NONE && handedToHost(this.opts, this.program, sig)) {
        names.add(` ${sig.name}`)
      }
    }
    return names.toText()
  }

  /**
   * WP59 S3: the runtime's crossing helpers the loader calls for this module's
   * exports, which `scripts/build.sh` exports and no others, so a module whose
   * exports take and return only numbers links none of their code: a typed
   * array argument is copied in (`nish_alloc_array_from`) and back
   * (`nish_export_out`), a typed array result copied out (`nish_export_out`),
   * a string argument in (`nish_string_from`) and a string result out
   * (`nish_string_out`), which a `Result<string, E>` reaches through its arms
   * (`nish_arms_out`). Only what the loader bridges
   * counts (`bridgesPage`): a std module's own exports name no helper in a
   * page that imports it.
   */
  crossingHelpers(): string[] {
    let argIn = false
    let arrayOut = false
    let stringIn = false
    let stringOut = false
    let armsOut = false
    for (const sig of this.program.functions) {
      if (!bridgesPage(this.table, this.opts, sig)) {
        continue
      }
      for (const type of sig.paramTypes) {
        if (typedView(this.table, type) !== null) {
          argIn = true
        } else if (type === T_STRING) {
          stringIn = true
        }
      }
      if (sig.returnType === T_STRING || isNullableText(this.table, sig.returnType)) {
        stringOut = true
      } else if (isFallibleText(this.table, sig.returnType)) {
        stringOut = true
        armsOut = true
        if (typedView(this.table, this.table.errOf(sig.returnType)) !== null) {
          arrayOut = true
        }
      } else if (typedView(this.table, sig.returnType) !== null) {
        arrayOut = true
      }
    }
    const names: string[] = []
    if (argIn) {
      names.push("nish_alloc_array_from")
    }
    if (argIn || arrayOut) {
      names.push("nish_export_out")
    }
    if (stringIn) {
      names.push("nish_string_from")
    }
    if (stringOut) {
      names.push("nish_string_out")
    }
    if (armsOut) {
      names.push("nish_arms_out")
    }
    // The exchange area's high-water mark, read only by a page that crosses
    // values (tests/wasm-memories/drive.mjs).
    if (names.length > 0) {
      names.push("nish_exchange_high")
    }
    return names
  }

  /**
   * WP59 S3: whether an export takes a ranged integer. Its loader names the
   * arena even when no value crosses (`wasmBridged`'s `needsRuntime` in
   * `src/interop/wasm.ts`): it hands out the resets, and brackets a call that
   * a host import or shared storage can stop. The `; nish.arena` line tells
   * `scripts/build.sh` to export the arena when the link does not name the
   * runtime. Root storage, the other such reason, needs no line: its keep
   * calls the runtime, which links it as one that is named.
   */
  exportTakesRange(): boolean {
    const { table, opts } = this
    return this.program.functions.some((sig) => listedToPage(opts, sig) && takesRange(table, sig))
  }

  /**
   * WP59 S2: an export that hands the page a string or a typed array names
   * the value to the runtime as it returns (`bridgesPage`), so
   * `nish_string_out` and `nish_export_out` copy out that value and refuse any
   * other pointer the page passes them. Only in a page module over two memories (`crossesPage`),
   * whose runtime is `runtime-wasm.c`. It comes after a `tail`
   * call, which only hints the call may be the last. A `Result<string, E>` is
   * lent by its arms (`lendArms`), at each `ret` it has: `orReturn()` writes
   * one of its own (`emitOrReturn` in `src/codegen/result.ts`).
   */
  lendResult(sig: FunctionSig, type: i32, result: string): void {
    if (!crossesPage(this.opts) || !bridgesPage(this.table, this.opts, sig)) {
      return
    }
    if (isFallibleText(this.table, sig.returnType)) {
      this.lendArms(sig.returnType, result)
      return
    }
    let elem = 0
    if (type !== T_STRING && !isNullableText(this.table, sig.returnType)) {
      const view = typedView(this.table, type)
      if (view === null) {
        return
      }
      elem = view.elemSize
    }
    const ty = this.llvm(type)
    const bytes = ty === "i8*" ? result : this.fn.emitValue(`bitcast ${ty} ${result} to i8*`)
    this.declare("declare void @nish_lend_result(i8*, i64)")
    this.fn.emit(`call void @nish_lend_result(i8* ${bytes}, i64 ${elem})`)
  }

  /**
   * Names a returned `Result<string, E>` to the runtime, which keeps a copy of
   * its live arm for `nish_arms_out` and lends the pointer that arm holds, if
   * any, as `nish_lend_result` does. The second operand is what the error is:
   * 0 for a string, an array's element size, or 256 more than a scalar's width.
   */
  lendArms(type: i32, result: string): void {
    const err = this.table.errOf(type)
    const array = typedView(this.table, err)
    let shape = 0
    if (array !== null) {
      shape = array.elemSize
    } else if (err !== T_STRING) {
      shape = 256 + this.table.alignWithPointer(err, 4)
    }
    const bytes = this.fn.emitValue(`bitcast ${this.llvm(type)} ${result} to i8*`)
    this.declare("declare void @nish_lend_arms(i8*, i32)")
    this.fn.emit(`call void @nish_lend_arms(i8* ${bytes}, i32 ${shape})`)
  }

  /**
   * `let`/`const`: an alloca hoisted into the entry block plus a store. The
   * alloca is named after the variable so temp numbering is unaffected.
   * Shared by variable statements and `for` initializers.
   */
  emitVariableDeclarations(list: Node): void {
    for (const decl of list.children) {
      this.emitVariableDeclaration(decl)
    }
  }

  emitVariableDeclaration(decl: Node): void {
    if (isAwaitAllDeclaration(this, decl)) {
      emitAwaitAll(this, decl)
      return
    }
    const local = this.program.nodeLocals[decl.id]
    if (local === null) {
      process.exit(internalErrorFor("emitter: a variable declaration with no local recorded", this.opts.json))
    } else if (this.table.isMaybe(local.type)) {
      emitMaybeLocal(this, local, decl) // WP32: two SSA values, no slot
    } else {
      const ty = this.llvm(local.type)
      const slot = this.fn.emitAlloca(`${local.name}.addr`, ty, this.align(local.type))
      this.setSlot(local, slot)
      const init = this.emitExpression(decl.children[2])
      this.fn.emit(`store ${ty} ${init}, ${ty}* ${slot}${this.alignSuffix(local.type)}`)
      // A pattern's hidden receiver is not shown to a debugger; its names are.
      const debug = this.debug
      if (debug !== null && !bindsHiddenReceiver(decl)) {
        debug.declareLocal(this.fn, local, slot, decl) // `-g`: llvm.dbg.declare on the slot
      }
    }
  }

  /** Lower an expression and answer the LLVM value holding its result. */
  emitExpression(expr: Node): string {
    return this.emitEntering(expr, true)
  }

  /**
   * Argument `index` of a call to `callee`: `emitExpression`, less the range
   * entry when the callee checks that parameter in its own prologue (WP31 §9,
   * `checksArgumentRange`).
   */
  emitArgument(expr: Node, callee: FunctionSig, index: i32): string {
    return this.emitEntering(expr, checksArgumentRange(this, callee, index))
  }

  /** `emitExpression`, with the range entry at `expr` checked only when `checkRange` says so. */
  emitEntering(expr: Node, checkRange: boolean): string {
    const saved = this.enterLocation(expr)
    const savedSite = this.fn.siteAt
    this.enterSite(expr)
    const value = this.emitRawExpression(expr)
    // A class value used as an interface it implements: the interface's fields
    // are its first fields, so the recorded conversion is a pointer bitcast.
    // A value entering a range (WP31 §6) is the same `i32`, checked here
    // unless `src/analysis/bounds.ts` proved it already lies inside (§8).
    const from = this.program.nodeCoercions[expr.id]
    const to = this.program.nodeTypes[expr.id]
    let result = value
    if (from >= 0 && this.table.isRanged(to)) {
      if (checkRange && !this.program.nodeProvenRange[expr.id]) {
        emitRangeEntry(this, value, from, to)
      }
    } else if (from >= 0 && this.table.hasDyn && (this.table.isDyn(from) || this.table.isDyn(to))) {
      result = emitDynConversion(this, value, from, to)
    } else if (from >= 0) {
      result = this.fn.emitValue(`bitcast ${this.llvm(from)} ${value} to ${this.llvm(this.typeOf(expr))}`)
    }
    if (this.program.nodeNullTests[expr.id]) {
      emitChainTest(this, expr, result)
      // A guarded read that is a `?.` receiver is copied past its test, where
      // it is known not to be `null`; `guardedRead` left it uncopied.
      if (this.copiesGuardedRead(expr)) {
        result = copyString(this, result)
      }
    }
    this.fn.setLocation(saved)
    this.fn.siteAt = savedSite
    return result
  }

  /**
   * WP50 S3, wasm32 only: make `node`'s start the site a panic emitted for it
   * reports. The caller restores `fn.siteAt` as it restores the location.
   */
  enterSite(node: Node): void {
    const sites = this.panicSites
    if (sites !== null) {
      const source = this.program.source
      this.fn.sites = sites
      this.fn.siteAt = `${source.path}:${source.lineOf(node.start)}:${source.columnOf(node.start)}`
    }
  }

  /**
   * `-g`: make `node`'s start the debug location of the instructions emitted
   * for it, and answer the location to restore afterwards so the enclosing
   * construct's own instructions (a loop's back edge, a `store` after its
   * initializer) point at the enclosing node again. Without `-g` this is a
   * no-op and the location stays empty.
   */
  enterLocation(node: Node): string {
    const saved = this.fn.location()
    const debug = this.debug
    if (debug !== null) {
      this.fn.setLocation(debug.locationOf(node))
    }
    return saved
  }

  emitRawExpression(expr: Node): string {
    switch (expr.kind) {
      case NodeKind.Paren:
        return this.emitExpression(expr.children[0])
      case NodeKind.Number:
        // A `HostHandle` literal is the `0` that names nothing, an `i32`.
        return numericConstant(
          expr.text,
          this.table.isHostHandle(this.typeOf(expr)) ? T_I32 : this.typeOf(expr)
        )
      case NodeKind.True:
        return "true"
      case NodeKind.False:
        return "false"
      case NodeKind.Null:
        // `null` of a `T | null` type: the pointer constant, or tag 0 of a
        // function reference, which names no function (WP51 stage 2).
        // A closure reference is all zeroes, tag and environment (WP93 S4).
        if (this.table.fnRefWidth(this.typeOf(expr)) > 0) {
          return "zeroinitializer"
        }
        return this.table.isFnRef(this.table.stripNull(this.typeOf(expr))) ? "0" : "null"
      case NodeKind.String:
        return this.stringConstant(expr.text)
      case NodeKind.Template:
        return emitTemplate(this, expr)
      case NodeKind.Ident:
        return this.emitIdentifier(expr)
      case NodeKind.Arrow: {
        // WP51 stage 3: an arrow in a value position is a reference to the
        // function it was lifted to.
        const lifted = this.program.nodeFnRefs[expr.id]
        if (lifted === null) {
          process.exit(
            internalErrorFor("emitter: an arrow in a value position names no function", this.opts.json)
          )
        }
        if (this.table.fnRefWidth(this.typeOf(expr)) > 0) {
          return closureValue(this, this.typeOf(expr), lifted) // WP93 S4
        }
        return `${lifted.refTag}`
      }
      case NodeKind.This:
        return "%this"
      case NodeKind.Unary:
        return this.emitUnaryExpression(expr)
      case NodeKind.Binary:
        return this.emitBinaryExpression(expr)
      case NodeKind.Conditional:
        return emitConditional(this, expr)
      case NodeKind.Call:
        return this.emitCall(expr)
      case NodeKind.New:
        return emitNew(this, expr)
      case NodeKind.Member:
        return this.guardedRead(expr, this.emitMember(expr))
      case NodeKind.Index:
        return this.guardedRead(expr, emitElementAccess(this, expr))
      case NodeKind.Array:
        return emitArrayLiteral(this, expr)
      case NodeKind.Object:
        return emitObjectLiteral(this, expr)
      default:
        process.exit(
          internalErrorFor(`emitter: unexpected expression ${nodeName(expr.kind)}`, this.opts.json)
        )
    }
  }

  /**
   * Parameters are SSA values; locals are loaded from their alloca slot; a
   * module constant is neither, because the checker already folded it — the
   * name lowers to the value, with no global and no load.
   */
  emitIdentifier(expr: Node): string {
    const cGlobal = this.program.cGlobalAt(expr.id)
    if (cGlobal !== null) {
      return emitCGlobalRead(this, cGlobal)
    }
    const constant = this.program.nodeConstants[expr.id]
    if (constant !== null && constant.storage) {
      // WP50 S3: module storage is its static header, declared where imported.
      touchStorage(this, constant)
      return storageHeader(this, constant)
    }
    if (constant !== null && constant.table) {
      // A constant table is its constant header, declared where imported.
      if (constant.origin !== this.program.source) {
        tableDeclaration(this, constant)
      }
      return `@${constant.storageSymbol}`
    }
    if (constant !== null) {
      return constantText(this, constant)
    }
    // WP51 §2.1: a function named in a value position is its tag.
    const named = this.program.nodeFnRefs[expr.id]
    if (named !== null) {
      if (this.table.fnRefWidth(this.typeOf(expr)) > 0) {
        return closureConstant(this, this.typeOf(expr), named.refTag) // WP93 S4
      }
      return `${named.refTag}`
    }
    // `import { argv } from "nish:process"`: the same load as `process.argv`,
    // reached by a name instead of a dot.
    const builtin = this.program.nodeBuiltins[expr.id]
    if (builtin.length > 0) {
      return emitNamespaceProperty(this, builtin)
    }
    const local = this.program.nodeLocals[expr.id]
    if (local !== null) {
      if (local.storage === STORAGE_PARAM) {
        // WP17: a by-value `Result` parameter *is* a pointer to the object the
        // prologue unpacked it into, so the name lowers to that value.
        const object = this.paramObject(local.name)
        return this.narrowedRead(expr, local, object.length > 0 ? object : paramValue(local.name))
      }
      // WP32: a maybe `const` read by name is read where a test narrowed it to its value.
      if (this.table.isMaybe(local.type)) {
        return this.narrowedRead(expr, local, this.maybeParts[maybeLocalIndex(this, local)].value)
      }
      const ty = this.llvm(local.type)
      const value = this.fn.emitValue(
        `load ${ty}, ${ty}* ${this.slotOf(local)}${this.alignSuffix(local.type)}`
      )
      return this.narrowedRead(expr, local, value)
    }
    process.exit(internalErrorFor(`emitter: no binding for \`${expr.text}\``, this.opts.json))
  }

  /**
   * A union variable read where a tag test narrowed it to one variant: the
   * slot holds the `%union.tagged*`, and the read is that variant's pointer,
   * a `bitcast` that costs no instruction (docs/IR_COOKBOOK.md, unions). A
   * `T | null` slot and a maybe `const`'s found value hold the same pointer.
   */
  narrowedRead(expr: Node, local: Local, value: string): string {
    const declared = this.table.stripAbsent(local.type)
    const read = this.table.stripNull(intrinsicType(this.program, expr))
    if (!this.table.isUnion(declared) || !this.table.isStruct(read)) {
      return value
    }
    return this.fn.emitValue(`bitcast ${this.llvm(declared)} ${value} to ${this.llvm(read)}`)
  }

  emitUnaryExpression(expr: Node): string {
    const cGlobal = this.program.cGlobalAt(expr.children[0].id)
    return cGlobal !== null && (expr.text === "++" || expr.text === "--")
      ? emitCGlobalIncDec(this, expr, cGlobal)
      : emitUnary(this, expr)
  }

  emitBinaryExpression(expr: Node): string {
    if (!isAssignmentOperator(expr.text)) {
      return emitBinary(this, expr)
    }
    const cGlobal = this.program.cGlobalAt(expr.children[0].id)
    return cGlobal !== null ? emitCGlobalAssignment(this, expr, cGlobal) : emitAssignment(this, expr)
  }

  /**
   * `value`, the read `expr` made, or its copy in this arena when `expr` reads
   * a string through a guard (WP29 §4.3, R4): the guard's slot holds a block
   * the next store through it frees, so the reader keeps a copy of its own.
   */
  guardedRead(expr: Node, value: string): string {
    if (this.program.nodeNullTests[expr.id] || !this.copiesGuardedRead(expr)) {
      return value
    }
    return copyString(this, value)
  }

  /**
   * Whether `expr` reads a string through a guard that `guardedRead` copies. A
   * `?.` receiver is copied only once its null test has passed, since the slot
   * may be a `string | null` that holds none.
   */
  copiesGuardedRead(expr: Node): boolean {
    return (
      expr.id !== this.uncopied &&
      this.typeOf(expr) === T_STRING &&
      isGuardedAccess(this.program, this.table, expr)
    )
  }

  /**
   * `expr` without `guardedRead`'s copy, for a use that is done with the
   * string before anything can release the lock or store through the guard:
   * `.length` loads the header and keeps nothing.
   */
  emitUncopied(expr: Node): string {
    const saved = this.uncopied
    this.uncopied = expr.id
    const value = this.emitExpression(expr)
    this.uncopied = saved
    return value
  }

  emitMember(expr: Node): string {
    if (!receiverIsValue(this.program, expr.children[0])) {
      // WP23: `Kind.If` was folded by the checker, so it lowers to its integer
      // with no global and no load — the arrangement a module constant has.
      if (this.program.isEnumMember(this.table, expr)) {
        return `${this.program.nodeEnumValues[expr.id]}`
      }
      return emitNamespaceProperty(this, dottedName(expr))
    }
    if (this.table.isResult(this.typeOf(expr.children[0]))) {
      return emitResultProperty(this, expr, this.typeOf(expr.children[0])) // WP16
    }
    if (this.table.hasDyn && this.table.isDyn(this.typeOf(expr.children[0]))) {
      // A dispatcher's `$d.$tag`, the one member of a `Dyn<I>` (WP60 §2.3).
      return emitDynTag(this, this.emitExpression(expr.children[0]), this.typeOf(expr.children[0]))
    }
    return emitPropertyAccess(this, expr)
  }

  emitCall(expr: Node): string {
    // WP49: the mode `spawn` or `awaitAll` set is this call's alone, never its arguments'.
    const asyncMode = this.asyncMode
    this.asyncMode = ASYNC_AWAIT
    const callee = expr.children[0]
    if (callee.kind === NodeKind.Member && !receiverIsValue(this.program, callee.children[0])) {
      // `Math.atan2`, `Math.tan` and `Math.hypot` are calls into `std/math.ts`
      // (`importMath`), and `Temporal.PlainDate.from` one into `std/temporal.ts`
      // (`importTemporal`), so they take the ordinary route below.
      if (!isBoundStaticCall(this.program, expr)) {
        return emitBuiltinCall(this, expr, dottedName(callee))
      }
    } else if (callee.kind === NodeKind.Member) {
      const receiver = this.typeOf(callee.children[0])
      if (this.table.isResult(receiver)) {
        return emitResultMethod(this, expr, receiver) // WP16
      }
      if (this.program.fusion.roleOf(expr.id) !== FUSE_NONE) {
        return emitFusedCall(this, expr) // WP32 S5: a fused `has`, `set` or `add`
      }
      if (isScopeJoinCall(this, expr)) {
        return emitScopeTryJoin(this, expr) // a scope's `join()` answers its thread start
      }
      if (isTemplateAppend(this.program, expr)) {
        return emitTemplateAppend(this, callee.children[0], expr.children[1].children[0]) // WP56
      }
      return emitMethodCall(this, expr)
    }
    if (isResultConstructorCall(this.program, this.table, expr)) {
      return emitResultConstructor(this, expr, callee.text) // WP16: `Ok(v)` / `Err(e)`
    }
    if (isEnumStringCall(this.program, this.table, expr)) {
      return emitEnumString(this, expr)
    }
    // Under a `nish:` import the identifier is the local name, so the checker
    // recorded which builtin it is. A dotted one (`process.exit`) then goes to
    // the emitter for dotted callees: the import is what let the program call
    // it without writing the dot.
    const imported = this.program.nodeBuiltins[expr.id]
    if (imported === "async.spawn") {
      return emitSpawn(this, expr)
    }
    if (imported === "async.lend") {
      // WP49 stage 6: the identity; the borrow is the region walk's to check
      return this.emitExpression(expr.children[1].children[0])
    }
    if (isExecutorCall(imported)) {
      // WP49 stage 5: a wait on the executor, or (part 7) a cancellation call
      return isTaskCallName(imported)
        ? emitTaskCall(this, expr, imported)
        : emitKernelWait(this, expr, imported)
    }
    if (imported.length > 0) {
      // A dotted canonical name (`process.exit`) belongs to the emitter for
      // dotted callees; the import is what let the program call it without
      // writing the dot.
      return imported.indexOf(".") < 0
        ? emitIdentifierBuiltinCall(this, expr, imported)
        : emitBuiltinCall(this, expr, imported)
    }
    if (isIdentifierBuiltinCall(this.program, expr)) {
      return emitIdentifierBuiltinCall(this, expr, callee.text)
    }
    const sig = this.program.nodeCallees[expr.id]
    if (sig === null) {
      process.exit(internalErrorFor(`emitter: no callee recorded for \`${callee.text}\``, this.opts.json))
    }
    const args = expr.children[1]
    // WP32: `storedKey` is the key as an entry stores it, lowered in place.
    if (mapIntrinsicOf(sig) === MapCall.StoredKey) {
      return emitStoredKey(this, sig, args.children[0])
    }
    // `nish/crypto/aes`'s seams ask for the kernel before their operands are
    // evaluated: two of those operands are halves of the GHASH key, and one
    // loaded ahead of a call is kept across it in a callee-saved register,
    // which the callee spills to its own stack. The order cannot change which
    // operand fails: the ask reads a cached answer (`getenv` and the CPU's
    // feature bits the first time) and never panics, and the seams' callers,
    // all in that module, pass locals, fields and words of H whose index a
    // length test has proved.
    const aesSeam = isWasmBuild(this.opts) ? AesSeam.None : isAesSeam(this.program, sig)
    const aesTaken = aesSeam === AesSeam.None ? "" : this.askKernel(AES_HW)
    const operands: string[] = []
    const operandTypes: string[] = []
    const operandValues: string[] = []
    // A non-exported callee takes and answers one slot per arm (WP15).
    const calleeAbi = sig.resultAbi(this.table)
    const passed: string[] = []
    // WP66 S6: the callbacks this call registers, counted around it.
    const callbacks: FunctionSig[] = []
    let i = 0
    while (i < args.children.length) {
      // WP29: a function argument chose which function this call reaches, and
      // that is the whole of it: there is no value to pass.
      if (sig.isCompileTime(i)) {
        passed.push("")
        i = i + 1
        continue
      }
      if (sig.variadic && i >= sig.paramTypes.length) {
        operands.push(this.emitVariadicArgument(args.children[i], sig, i))
        // Only keeps the lists the same length: a buffer and a struct, whose
        // values are read, are declared parameters.
        operandValues.push("")
        i = i + 1
        continue
      }
      // WP17: an argument feeding a `Result` parameter the ABI packs is passed
      // as the word, exactly as a `return` of one is — or as the arms when the
      // callee uses the private ABI.
      const want = sig.paramTypes[i]
      // Only a function-typed parameter of a foreign callee takes a callback,
      // so every other argument skips the scan of `callbackArgs`.
      if (sig.foreign() && this.table.isCallback(want)) {
        // WP99 S25: the checker lets only the literal `null` name no function.
        const callback = callbackOf(this, args.children[i])
        let entry = "null"
        if (callback !== null) {
          entry = callbackEntry(this, callback)
          callbacks.push(callback)
        }
        operands.push(`i8* ${entry}`)
        operandTypes.push("i8*")
        operandValues.push(entry)
        passed.push(entry)
        i = i + 1
        continue
      }
      let value = this.table.passesResultByValue(want, calleeAbi)
        ? emitPackedResult(this, args.children[i], want, calleeAbi)
        : this.emitArgument(args.children[i], sig, i)
      // WP27 S3.1: C takes the bytes, not the header (`emitForeignString`). A
      // host function takes the header too, and `emitHostString` splits it
      // into the bytes and their count (WP50 S4).
      if (sig.foreign() && !hostFunction(sig) && this.table.stripNull(want) === T_STRING) {
        value = emitForeignString(this, args.children[i], value, sig, i)
      }
      // #1755: a narrow C argument is widened here, at the call, as at the
      // `declare` (`foreignExtended`).
      // The attribute is a literal, so the pass allocates only the operand.
      const operandAbi = this.llvmAbi(want, calleeAbi)
      const widened = sig.foreign() ? abiExtension(operandAbi, want) : ""
      operands.push(`${operandAbi}${widened} ${value}`)
      operandTypes.push(this.llvmAbi(want, calleeAbi))
      operandValues.push(value)
      passed.push(value)
      i = i + 1
    }
    // The parameters the call leaves out pass their defaults (`defaultValue`).
    const written = sig.writtenArity()
    for (let k = args.children.length; k < written; k = k + 1) {
      const value = defaultValue(this, sig, k, passed)
      const type = this.llvmAbi(sig.paramTypes[k], calleeAbi)
      operands.push(`${type} ${value}`)
      operandTypes.push(type)
      operandValues.push(value)
      passed.push(value)
    }
    // WP29: the values of the arrow's captures, after everything written.
    const captures = capturesOf(sig)
    for (const slot of captures) {
      const type = this.llvmAbi(slot.type(), calleeAbi)
      const value = this.captureValue(slot)
      operands.push(`${type} ${value}`)
      operandTypes.push(type)
      operandValues.push(value)
    }
    // WP49: a call to a function that awaits starts its frame (`src/features/async/emit.ts`).
    if (suspends(sig)) {
      return emitAsyncCall(this, expr, sig, operandTypes, operandValues, calleeAbi, asyncMode)
    }
    // WP32: `hashKey` and `sameKey` are lowered in place, per key type.
    if (mapIntrinsicOf(sig) !== MapCall.None) {
      return emitMapIntrinsic(this, sig, operandValues)
    }
    // WP29 P2: inside a `spawn` instance, the call to `runTask` becomes a
    // task filed on the scope, run when the scope joins.
    if (isSpawnTaskCall(this.currentSig, sig)) {
      emitSpawnTask(this, sig, operandTypes, operandValues)
      return "void"
    }
    // WP29 P1: inside a `parallelMapInto` or `parallelReduce` instance, the
    // call to the chunk loop is the one that runs on several threads.
    if (isParallelRegionCall(this.currentSig, sig)) {
      emitParallelRegion(this, sig, operandTypes, operandValues, captures.length)
      return "void"
    }
    // WP6: this call is the whole of a `return` and the proof in escape.ts
    // (`marksTailCall`) clears, so it is the last thing the function does. Two
    // things follow. The arena scope, if there is one, releases here — after
    // the arguments and before the call, rather than between the call and the
    // `ret`; `emitScopeExit` is a no-op for a function that has no scope,
    // which is the majority of the calls marked below. And the call carries
    // `tail`, which says the callee cannot reach this frame's stack slots, so
    // the frame may go before the jump. It is never both this and the reclaim
    // below: the proof excludes a callee the reclaim would bracket.
    //
    // A map's or a `parallelFrom`'s chunk loop keeps each element its body
    // answers and gives back the rest (`elementKeepSize`), ahead of WP9's
    // reclaim: that one keeps the answer in this thread's arena, which the
    // chunk releases, where this one moves it to the transfer block the
    // caller adopts. The chunk keeps nothing else of an element, so no call
    // the keep brackets is `tail`, whatever shape the loop's source takes,
    // and the only route below that answers a string, typed JSON's, is kept
    // too. The rest answer no element the keep covers: a number, nothing, or
    // a `Result`, none of which `elementKeepSize` sizes.
    const keepSize = elementKeepSize(this, this.currentSig, sig)
    const tail = keepSize < 0 && this.marksTailCall(expr)
    if (tail) {
      this.emitScopeExit()
    }
    const keepMark =
      keepSize >= 0 ? this.fn.emitValue(`call i64 ${this.useRuntime("nish_arena_mark")}()`) : ""
    // Typed JSON: the code written from the class's fields (`src/features/json/emit.ts`).
    if (jsonRouteOf(sig) !== JSON_NONE) {
      const routed = emitJsonRoute(this, sig, operandValues)
      if (keepSize < 0) {
        return routed
      }
      return keepElement(this, this.llvmAbi(sig.returnType, calleeAbi), routed, keepSize, keepMark)
    }
    // WP38 S1: `nish/text`'s walk is the runtime kernel (`src/features/simd/kernels.ts`),
    // which allocates nothing, so there is no bracket to open.
    if (isIndexOfAnyWalk(this.program, sig)) {
      return emitIndexOfAnyKernel(this, operandValues)
    }
    // WP38 S6a: `nish/bytes`'s walks are kernels and a `memmove`, which
    // allocate nothing either.
    const bytesWalk = bytesWalkOf(this.program, sig)
    if (bytesWalk !== BytesWalk.None) {
      return emitBytesKernel(this, bytesWalk, operandValues)
    }
    if (isRegexScanWalk(this.program, sig)) {
      return emitRegexScanKernel(this, operandValues)
    }
    // WP67 S2: `std/failure`'s seams are a load and a compare
    // (`src/features/failure/seams.ts`), which allocate nothing either.
    const failureSeam = failureSeamOf(this.program, sig)
    if (failureSeam !== FailureSeam.None) {
      return emitFailureSeam(this, failureSeam, sig, operandValues)
    }
    // `nish/json`'s f64 walk is a kernel that writes into the array and
    // allocates nothing.
    if (isJsonPutF64Walk(this.program, sig)) {
      return emitJsonPutF64Kernel(this, operandValues)
    }
    // Its string walk is a kernel that copies and escapes into the array and
    // allocates nothing.
    if (isJsonPutStringWalk(this.program, sig)) {
      return emitJsonPutStringKernel(this, operandValues)
    }
    // WP38 S5: a seam of `nish/crypto/aes`, `nish/crypto/sha256`'s block
    // function or `nish/crypto/chacha20poly1305`'s keystream loop (S10) runs
    // the runtime kernel when its resolver says so and the walker below when
    // not (`src/features/simd/kernels.ts`). Never on wasm32, which has no kernel to branch to.
    let kernelJoin: IRBlock | null = null
    if (!isWasmBuild(this.opts)) {
      if (aesSeam !== AesSeam.None) {
        kernelJoin = this.emitKernelArm(aesTaken, aesKernelOf(aesSeam), "aes", operands, false)
      } else if (isSha256Seam(this.program, sig)) {
        kernelJoin = this.emitKernelArm(this.askKernel(SHA256_HW), SHA256_KERNEL, "sha256", operands, true)
      } else if (isChacha20Seam(this.program, sig)) {
        kernelJoin = this.emitKernelArm(
          this.askKernel(CHACHA20_HW),
          CHACHA20_KERNEL,
          "chacha20",
          operands,
          true
        )
      }
    }
    // WP38 CRC and S8: `nish/compress/checksum`'s two walks, the same
    // branch, whose arms meet at a `phi` because the walker answers the sum.
    // `crc32Walk`'s tables are the walker's alone, so its kernel takes the
    // last four operands; `adler32Walk`'s takes all four.
    let sumKernel: string[] = []
    if (!isWasmBuild(this.opts)) {
      if (isCrc32Seam(this.program, sig)) {
        sumKernel = this.emitSumKernelArm(CRC32_HW, CRC32_KERNEL, "crc32", [
          operands[2],
          operands[3],
          operands[4],
          operands[5],
        ])
      } else if (isAdler32Seam(this.program, sig)) {
        sumKernel = this.emitSumKernelArm(ADLER32_HW, ADLER32_KERNEL, "adler32", operands)
      }
    }
    // Elsewhere, WP9: the mark goes after the arguments, so only the
    // callee's own bumps are inside the bracket (`beginReclaim`).
    const reclaim = keepSize >= 0 ? "" : this.beginReclaim(sig)
    const mark = keepSize >= 0 ? keepMark : reclaim
    const marker = tail ? "tail " : ""
    if (sig.foreign()) {
      emitForeignBuffers(this, expr, sig, operands, operandValues)
    }
    // WP27 S5: in a program naming `cErrno`, errno is 0 going into C and
    // saved coming out, before the result is marshalled.
    const errno = sig.foreign() && !hostFunction(sig) && this.program.capturesErrno ? this.zeroErrno() : ""
    const returnAbi = this.llvmAbi(sig.returnType, calleeAbi)
    const callResult = sig.foreign() ? this.foreignResult(returnAbi, sig.returnType) : returnAbi
    // WP99 S5: a struct crosses in the registers or the memory C has it in.
    const crossing: ByValueCall | null = sig.crossesByValue()
      ? byValueCall(this, sig, operands, operandValues, callResult)
      : null
    const callType = sig.variadic && crossing === null ? foreignVariadicType(this.table, sig) : ""
    const call =
      crossing !== null
        ? crossing.text
        : `${marker}call ${callResult}${callType} @${sig.name}(${operands.join(", ")})`
    countCallbacks(this, callbacks, 1)
    if (crossing !== null && sig.byValueResult) {
      let registers = ""
      if (crossing.answersInMemory()) {
        this.fn.emit(call)
      } else {
        registers = this.fn.emitValue(call)
      }
      countCallbacks(this, callbacks, -1)
      this.saveErrno(errno)
      return this.endReclaim(mark, emitByValueResult(this, sig, crossing, registers))
    }
    if (sig.returnType === T_VOID) {
      this.fn.emit(call)
      countCallbacks(this, callbacks, -1)
      this.saveErrno(errno)
      if (kernelJoin !== null) {
        this.fn.emit(`br label %${kernelJoin.label}`)
        this.fn.placeBlock(kernelJoin)
      }
      return "void"
    }
    // WP17: a small `Result` comes back in a register; unpack it into the
    // caller's own object, which is what every other construct reads.
    // WP105: `xs.find(f)` reads the register itself (`emitFind`,
    // `src/features/collections/emit.ts`), so it is given no object.
    if (
      this.table.passesResultByValue(sig.returnType, calleeAbi) &&
      !answersMaybe(this.program, this.table, expr)
    ) {
      return emitResultReturningCall(this, call, sig.returnType, expr, calleeAbi)
    }
    let answer = this.fn.emitValue(call)
    countCallbacks(this, callbacks, -1)
    this.saveErrno(errno)
    if (sumKernel.length > 0) {
      answer = this.joinSumArms(sumKernel, answer)
    }
    // WP27 S3.2: C answers the bytes, and the program keeps a copy
    // (`emitForeignStringResult`).
    if (sig.foreign() && this.table.stripNull(sig.returnType) === T_STRING) {
      answer = emitForeignStringResult(this, sig, answer)
    } else if (sig.foreign() && this.table.isOpaque(sig.returnType)) {
      // WP66 S3: a non-null opaque class is C's promise of a pointer, and a
      // `NULL` that broke it would pass every `!== null` test unseen, so it
      // panics here as a `string` result does; `Name | null` takes it as null.
      const name = this.table.typeName(sig.returnType)
      emitFfiNullTest(
        this,
        answer,
        `\`${sig.sourceName}\` returned NULL for a \`${name}\` result; declare it \`${name} | null\``
      )
    }
    if (keepSize >= 0) {
      return keepElement(this, this.llvmAbi(sig.returnType, calleeAbi), answer, keepSize, mark)
    }
    return this.endReclaim(mark, answer)
  }

  /**
   * Calls the resolver `hw` and answers the `i1` that says its kernel runs, for
   * `emitKernelArm` to branch on.
   */
  askKernel(hw: string): string {
    const asked = this.fn.emitValue(`call i32 ${this.useRuntime(hw)}()`)
    return this.fn.emitValue(`icmp ne i32 ${asked}, 0`)
  }

  /**
   * WP38 S5: the branch in front of a seam's call, and its kernel arm: `taken`
   * is what `askKernel` answered and `kernel` the runtime function, named `<prefix>.kernel`
   * and so on in the IR. The kernel takes the walker's own operands, which is
   * the contract `runtime/nish.h` states for it. With `answers`, the kernel
   * says whether it ran, and the walker runs when it did not. Answers the join
   * block, and leaves the walker's arm as the insertion point, so the call the
   * caller emits next is the original one, unchanged; every seam is `void`,
   * so the join needs no `phi`.
   */
  emitKernelArm(
    taken: string,
    kernel: string,
    prefix: string,
    operands: string[],
    answers: boolean
  ): IRBlock {
    const kernelArm = this.fn.newBlock(`${prefix}.kernel`)
    const walker = this.fn.newBlock(`${prefix}.walker`)
    const join = this.fn.newBlock(`${prefix}.join`)
    this.fn.emit(`br i1 ${taken}, label %${kernelArm.label}, label %${walker.label}`)
    this.fn.placeBlock(kernelArm)
    const call = `call ${answers ? "i32" : "void"} ${this.useRuntime(kernel)}(${operands.join(", ")})`
    if (answers) {
      const ran = this.fn.emitValue(`icmp ne i32 ${this.fn.emitValue(call)}, 0`)
      this.fn.emit(`br i1 ${ran}, label %${join.label}, label %${walker.label}`)
    } else {
      this.fn.emit(call)
      this.fn.emit(`br label %${join.label}`)
    }
    this.fn.placeBlock(walker)
    return join
  }

  /**
   * WP38 CRC and S8: the branch in front of a checksum walker's call, and its
   * kernel arm, named `<prefix>.kernel` and so on in the IR: `hw` is the
   * resolver, and `kernel` the runtime function, which takes `args`
   * (`sum, buf, off, len`). Leaves the walker's arm as the insertion point, as
   * `emitKernelArm` does, and answers what `joinSumArms` needs: the kernel's
   * value, the join's label and the kernel arm's.
   */
  emitSumKernelArm(hw: string, kernel: string, prefix: string, args: string[]): string[] {
    const asked = this.fn.emitValue(`call i32 ${this.useRuntime(hw)}()`)
    const taken = this.fn.emitValue(`icmp ne i32 ${asked}, 0`)
    const kernelArm = this.fn.newBlock(`${prefix}.kernel`)
    const walker = this.fn.newBlock(`${prefix}.walker`)
    const join = this.fn.newBlock(`${prefix}.join`)
    this.fn.emit(`br i1 ${taken}, label %${kernelArm.label}, label %${walker.label}`)
    this.fn.placeBlock(kernelArm)
    const value = this.fn.emitValue(`call i32 ${this.useRuntime(kernel)}(${args.join(", ")})`)
    this.fn.emit(`br label %${join.label}`)
    this.fn.placeBlock(walker)
    return [value, join.label, kernelArm.label]
  }

  /** The join after the walker's call: the sum from whichever arm ran. */
  joinSumArms(parts: string[], walked: string): string {
    const walkerLabel = this.fn.currentBlock().label
    this.fn.emit(`br label %${parts[1]}`)
    this.fn.placeBlock(new IRBlock(parts[1]))
    return this.fn.emitValue(`phi i32 [ ${parts[0]}, %${parts[2]} ], [ ${walked}, %${walkerLabel} ]`)
  }

  // ---- Context helpers ----------------------------------------------------

  slotOf(local: Local): string {
    let i = this.slotLocals.length - 1
    while (i >= 0) {
      if (this.slotLocals[i] === local) {
        return this.slotNames[i]
      }
      i = i - 1
    }
    process.exit(internalErrorFor(`emitter: no slot for local \`${local.name}\``, this.opts.json))
  }

  setSlot(local: Local, slot: string): void {
    this.slotLocals.push(local)
    this.slotNames.push(slot)
  }

  typeOf(expr: Node): i32 {
    const type = this.program.nodeTypes[expr.id]
    if (type < 0) {
      process.exit(internalErrorFor(`emitter: no type recorded for ${nodeName(expr.kind)}`, this.opts.json))
    }
    // WP31 §7: every lowering reads a ranged value as its base, `i32`. The
    // range itself is read from the table where a value enters one.
    return this.table.baseOf(type)
  }

  llvm(type: i32): string {
    return this.table.llvmType(type)
  }

  /**
   * WP29: the typed operands for the captures a call of `sig` passes after
   * its written arguments, each `<type> <value>` (`captureValue`), for a
   * method call, which builds its operands itself (`emitCall` in
   * `src/codegen/classes.ts`).
   */
  captureOperands(sig: FunctionSig, abi: i32): string[] {
    const types = this.captureParamTypes(sig, abi)
    const slots = capturesOf(sig)
    const out: string[] = []
    let k = 0
    while (k < types.length && k < slots.length) {
      out.push(`${types[k]} ${this.captureValue(slots[k])}`)
      k = k + 1
    }
    return out
  }

  /**
   * WP29: the LLVM types of the parameters `sig` carries for the captures of
   * the arrows it was given, after its own. Empty for an arrow, whose
   * captures are parameters of its signature already, and for every function
   * that was given no capturing arrow.
   */
  captureParamTypes(sig: FunctionSig, abi: i32): string[] {
    const out: string[] = []
    if (sig.lifted) {
      return out
    }
    for (const slot of capturesOf(sig)) {
      out.push(this.llvmAbi(slot.type(), abi))
    }
    return out
  }

  /**
   * WP29: the attributes of each parameter `sig` carries for a capture
   * (`captureParamTypes`), in the same order. The source cannot name one, so
   * all `sig` and every instance it forwards the value to can do with it is
   * pass it on until the arrow's own parameter for it receives the same
   * pointer. When that chain is ordinary instances only (`captureTarget`),
   * what the arrow's facts prove of that parameter (that the arrow never
   * writes through it or keeps it, its size and alignment) holds for this
   * parameter too, and it gets the arrow parameter's attributes. Otherwise
   * nothing is claimed but `noundef`.
   */
  captureParamAttributes(sig: FunctionSig, abi: i32): string[][] {
    const out: string[][] = []
    if (sig.lifted) {
      return out
    }
    for (const slot of capturesOf(sig)) {
      const target = captureTarget(sig, slot.arrow, slot.index)
      const facts: FunctionFacts | null = target === null ? null : this.facts.get(target.sig.name)
      if (target === null || facts === null || target.index >= target.sig.paramNames.length) {
        out.push(["noundef"])
      } else {
        out.push(
          paramAttributes(
            this.table,
            target.sig.paramNames[target.index],
            target.sig.paramTypes[target.index],
            facts,
            abi
          )
        )
      }
    }
    return out
  }

  /**
   * WP29: the value of one capture at a call this function makes: the local
   * itself where the arrow was written, and the parameter this instance
   * carries for it anywhere else on the way to the body. Any other caller is
   * a broken invariant, since only the forms the arrow was given pass it on.
   */
  captureValue(slot: CaptureSlot): string {
    const caller = this.currentSig
    const arrow = slot.arrow
    const host = arrow.captureHost
    if (caller !== null && host !== null && host === caller && slot.index < arrow.captures.length) {
      const local = arrow.captures[slot.index]
      if (local.storage === STORAGE_PARAM) {
        return paramValue(local.name)
      }
      const ty = this.llvm(local.type)
      return this.fn.emitValue(`load ${ty}, ${ty}* ${this.slotOf(local)}${this.alignSuffix(local.type)}`)
    }
    if (caller !== null && caller.dispatcher && caller.refMembers.indexOf(arrow) >= 0) {
      return closureSlotValue(this, caller.paramTypes[0], `%${DISPATCH_ENV}`, slot)
    }
    if (caller !== null && !caller.lifted) {
      const own = capturesOf(caller)
      let k = 0
      while (k < own.length) {
        if (own[k].arrow === arrow && own[k].index === slot.index) {
          return paramValue(captureParamName(k))
        }
        k = k + 1
      }
    }
    process.exit(
      internalErrorFor(`emitter: no value for capture ${slot.index} of \`${arrow.name}\``, this.opts.json)
    )
  }

  /** WP17: the unpacked object of a by-value `Result` parameter, or "". */
  paramObject(name: string): string {
    let i = 0
    while (i < this.paramObjectNames.length) {
      if (this.paramObjectNames[i] === name) {
        return this.paramObjectValues[i]
      }
      i = i + 1
    }
    return ""
  }

  /** The LLVM type at a call boundary: `i64` for a `Result` the ABI packs (WP17). */
  llvmAbi(type: i32, abi: i32): string {
    return this.table.llvmAbiType(type, abi)
  }

  /**
   * Alignment an access to a type claims, or 0 when attributes are disabled.
   * A `nish:simd` vector lays out at 16 (`TypeTable.alignOf`), as clang's
   * `vector_size(16)` does, but the arena's blocks are 8-byte aligned
   * (`nish_alloc_struct`), so no access claims more than 8. A pointer
   * claims the target's width, four on wasm32, which is where a class lays
   * a pointer field out there (`computeLayout`, WP48 stage 6).
   */
  align(type: i32): i32 {
    // A vector's ABI alignment is sixteen, more than an arena block promises,
    // so its accesses state their alignment even with the attributes off.
    if (this.opts.optimizeAttributes || this.table.isVector(type)) {
      return accessAlign(this.table.alignWithPointer(type, this.pointerBytes()))
    }
    return 0
  }

  /** Bytes in one pointer on the target: four under wasm32's `p:32:32`, eight natively. */
  pointerBytes(): i32 {
    return isWasmBuild(this.opts) ? 4 : 8
  }

  alignSuffix(type: i32): string {
    const a = this.align(type)
    return a > 0 ? `, align ${a}` : ""
  }

  /** `, align 8` for the header fields and data of the runtime structures. */
  align8(): string {
    return this.opts.optimizeAttributes ? ", align 8" : ""
  }
}

/** Emit one module of a checked program. */
export const emitProgram = (
  unit: AnalysisUnit,
  table: TypeTable,
  opts: Options,
  runtime: RuntimeTable,
  facts: FactsTable,
  libraries: AnalysisUnit[],
  registry: AsyncRegistry
): string => {
  const emitter = new Emitter(unit, table, opts, runtime, facts, libraries)
  emitter.asyncRegistry = registry
  return emitter.emitModule()
}

/**
 * An integer narrower than i32: a wasm host value, which crosses to the page
 * extended, and a C argument or result, which the caller widens.
 */
const isNarrowAbi = (abi: string): boolean => abi === "i1" || abi === "i8" || abi === "i16"

/**
 * The extension a narrow C value of `type` carries after its ABI type, with
 * its leading space, or `""` for a wide one. A literal, so a loop may call it.
 */
export const abiExtension = (abi: string, type: i32): string => {
  if (!isNarrowAbi(abi)) {
    return ""
  }
  return isNarrowSigned(type) ? " signext" : " zeroext"
}

/**
 * A C parameter's or result's ABI type with the extension clang gives the same
 * C type (#1755): `u8`, `u16` and `boolean` are `unsigned char`,
 * `unsigned short` and `_Bool`, so `zeroext`; `i8` and `i16` are `signed char`
 * and `short`, so `signext` (#2793). x86-64 SysV, Apple arm64 and
 * wasm32 leave the widening of a narrow argument to the caller, and a
 * clang-built callee reads the whole register, so without it C sees whatever
 * high bits produced the value. On a value Nish hands to C it is a promise
 * Nish keeps, so every target gets it; one C hands to Nish carries it only
 * where C keeps the same promise (`Emitter.cExtends`).
 * `prefix` places the attribute before the type, as a result takes it.
 */
export const foreignExtended = (abi: string, type: i32, prefix: boolean): string => {
  if (!prefix) {
    return `${abi}${abiExtension(abi, type)}`
  }
  if (!isNarrowAbi(abi)) {
    return abi
  }
  return isNarrowSigned(type) ? `signext ${abi}` : `zeroext ${abi}`
}

/**
 * The body of `nish/crypto/ct`'s `ditEnter` or `ditLeave` (`isDitToggle`): one
 * call to the runtime pair that turns AArch64's data-independent timing on and
 * puts back what was there (`runtime/runtime-chacha20.c`). `markDit` in
 * `src/analysis/attributes.ts` says what a caller is told of them. A wasm build
 * has no such bit and no unit to link, so there the pair is empty.
 */
const emitDitBody = (emitter: Emitter, sig: FunctionSig): void => {
  const fn = emitter.fn
  const wasm = isWasmBuild(emitter.opts)
  if (sig.sourceName === "ditEnter") {
    const entered = wasm
      ? "false"
      : fn.emitValue(`icmp ne i32 ${fn.emitValue(`call i32 ${emitter.useRuntime("nish_dit_enter")}()`)}, 0`)
    fn.emit(`ret i1 ${entered}`)
  } else if (!wasm) {
    const entered = fn.emitValue(`zext i1 ${paramValue(sig.paramNames[0])} to i32`)
    fn.emit(`call void ${emitter.useRuntime("nish_dit_leave")}(i32 ${entered})`)
  }
}

/** Appends the start and end of every loop under `node` to `spans`. */
const collectLoopSpans = (node: Node, spans: i32[]): void => {
  const k = node.kind
  if (k === NodeKind.For || k === NodeKind.While || k === NodeKind.Do || k === NodeKind.ForOf) {
    spans.push(node.start)
    spans.push(node.end)
    return
  }
  for (const child of node.children) {
    collectLoopSpans(child, spans)
  }
}
