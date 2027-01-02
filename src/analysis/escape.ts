// Allocation escape analysis for stage1 (stage0's `src/codegen/escape.ts`,
// docs/wp14-selfhost.md milestone S4): which allocations can live on the
// stack, and which functions can reclaim their arena temporaries on exit.
//
// The model is that of stage0's `src/codegen/escape.ts`, and its long header states it in
// full: an *allocation site* is an expression that produces fresh memory, its
// value *flows* somewhere through the transparent wrappers and the locals it
// is stored in, and the flow is `local`, `returned` or `leaks`. A stackable
// site whose flow is `local` and whose holding locals are never reassigned
// becomes an entry-block `alloca`; a function whose direct arena allocations
// all flow `local` brackets its body with `nish_arena_mark` /
// `nish_arena_release`.
//
// The call-site reclaim (WP9) is stated there too: `leaks` merges a value the
// caller can still reach with one merely assigned to a local of this frame, so
// every outcome also carries `escapes`, true only in the first case and
// following the value into the local in the second. `allocEscapes` is the
// per-function union; `reclaimsReturnedString` is what it buys.
//
// What is different here is only the bookkeeping. `Set`/`Map` keyed by node or
// by local become a `boolean[]` indexed by `Node.id` and short lists scanned
// by identity — a function has a handful of locals, and `===` on a class value
// is the identity the maps were there for. The upward walks read `src/
// parents.ts` instead of `node.parent`, and an argument's parent is the
// `NodeKind.List` that holds it, which `attributes.ts` handles for both of us.

import {
  callHolding,
  classifyUse,
  constructorOf,
  AnalysisUnit,
  CallSite,
  FactsTable,
  FunctionFacts,
  handsOnValue,
  isFreshArrayLocal,
  isJoinedParts,
  LoopScope,
  ParamUse,
  pushedOnto,
  takesArray,
  USE_ARGUMENT,
  USE_NONE,
  USE_READ,
  USE_WRITE,
  yieldsInteriorPointer,
} from "./attributes"
import {
  answersMaybe,
  arrayMethodName,
  builtinNameOf,
  coalescesMaybe,
  dottedName,
  isArenaCall,
  intrinsicType,
  isAssignmentOperator,
  isAssignmentTarget,
  isJoinCall,
  isPushCall,
  isStringAllocCall,
  isTemplateExpression,
  methodReceiver,
  receiverIsValue,
  storesInlineElements,
  unwrapParens,
  unwrapStringPassthrough,
} from "../codegen/util"
import { FLAG_USING, Node, NodeKind } from "../syntax/nodes"
import { isAppendedTemplate } from "../features/builder/check"
import { isMapRoute } from "../features/collections/emit"
import { literalLength } from "../codegen/arrays"
import { isResultConstructorCall, resultMethodName } from "../codegen/result"
import { StringMap, StringSet } from "../support/map"
import { Options } from "../driver/options"
import {
  CaptureTarget,
  arrowCallee,
  captureTarget,
  chunkDstIndex,
  isMapEntry,
  isSpawnEntry,
} from "../features/parallel/parallel"
import {
  CheckedProgram,
  elementStride,
  FunctionSig,
  ROLE_CONSTRUCTOR,
  ROLE_FUNCTION,
  StructInfo,
} from "../checker/program"
import { isFindCall } from "../checker/arrays"
import { isCollectionStruct } from "../checker/generics"
import { taggedMember } from "../checker/c-layout"
import { Local, STORAGE_LOCAL, STORAGE_PARAM } from "../checker/symbols"
import { isNumeric, T_BOOL, T_CPTR, T_STRING, T_VOID, TypeTable } from "../checker/types"

/** Largest array data block (`[n x T]`) placed on the stack, in bytes. */
const STACK_ARRAY_BYTES: i32 = 4096

/** Where the value of an allocation site ends up. The order is the severity order. */
export const FLOW_LOCAL: i32 = 0
export const FLOW_RETURNED: i32 = 1
export const FLOW_LEAKS: i32 = 2

const worse = (a: i32, b: i32): i32 => (a >= b ? a : b)

/**
 * A `spawnPiped` call with its four arguments, or a `spawnPipedWithin` call
 * with its five: one whose `stdout` and `stderr` the runtime grows. A call
 * with the wrong count was refused by the checker and grows nothing here.
 */
const isSpawnPipedArity = (name: string, call: Node): boolean => {
  const count = call.children[1].children.length
  return (name === "spawnPiped" && count === 4) || (name === "spawnPipedWithin" && count === 5)
}

/**
 * Whether an identifier builtin answers fresh arena memory, which is what makes
 * a call of one an allocation site of the function around it.
 *
 * A builtin belongs here when it answers a `string`, an array or a struct that
 * the runtime allocated during the call — every one of these does. One that
 * answers a number does not, and neither does one that answers memory it did not
 * just allocate: `process.platform` hands back the same static string on every
 * call, and `process.argv` is `malloc`ed once by the entry wrapper rather than
 * bumped, which is why neither is here.
 *
 * Adding an allocating builtin to `builtins.ts` and forgetting this predicate is
 * a use-after-free rather than a missed optimisation, so the `mem_*_scope`
 * cases pin them (`mem_wait_pid_scope` for `waitPid`). stage0's `src/codegen/escape.ts` holds the same four names in a
 * `Set`; a module constant in this language is a scalar or a string, so the set
 * is a function here and the two are read side by side. `readCString` (WP27
 * S3.3) copies C's bytes into the arena at the call, as a `declare function`'s
 * `string` result does, and `ffi_owned_string` pins it after `churn()`;
 * `readStruct` (S4.2) copies a C struct into a fresh layout instance there,
 * pinned by `ffi_struct_read`, and `readCBytes` (WP99 S3) copies C's bytes into
 * a new array there, pinned by `ffi_bytes`.
 */
const isAllocatingBuiltin = (name: string): boolean =>
  name === "readFileSync" ||
  name === "readBytesSync" ||
  name === "getenv" ||
  name === "readdirSync" ||
  name === "realpathSync" ||
  name === "waitPid" ||
  name === "terminalSize" ||
  name === "readCString" ||
  name === "readStruct" ||
  name === "readCBytes"

/**
 * Whether the builtin `name` answers an array whose elements were allocated by
 * the same call: `readdirSync` bumps every name and stores it into the array it
 * bumps, which is the store into memory the scope rules below assume nothing
 * made (docs/security/codegen.md, CG-5). A builtin like it goes here beside its
 * entry in `isAllocatingBuiltin`.
 */
const answersFreshElements = (name: string): boolean => name === "readdirSync"

/**
 * Whether the builtin `name` is a file call answering a `Result<void, i32>`
 * (#2981): `renameSync`, `unlinkSync`, `mkdirSync`, `mkdirSyncMode` and
 * `fileClose`.
 */
const isVoidFileResult = (name: string): boolean =>
  name === "renameSync" ||
  name === "unlinkSync" ||
  name === "mkdirSync" ||
  name === "mkdirSyncMode" ||
  name === "fileClose"

/**
 * Whether the builtin `name` is a file call that builds the `Result` it answers
 * as `Err(e)` does: `writeFileSync`, `appendFileSync`, `createFileSync` and the
 * void file builtins.
 */
const buildsFileResult = (name: string): boolean =>
  name === "writeFileSync" || name === "appendFileSync" || name === "createFileSync" || isVoidFileResult(name)

/**
 * Whether `expr` is a call that answers a `Result` whose payload may be memory
 * the same call allocated: an allocating builtin's (`readFileSync`'s string,
 * `readdirSync`'s array), a function value's (whose body is not known here),
 * or a function's that returns one with a fresh payload
 * (`FunctionFacts.returnsFreshPayload`). Reading the payload out (`r.value`,
 * `r.unwrapOr(d)`, ...) hands that memory on, so the walk follows the read as
 * the site itself (`carriesPayload`). `Ok(v)` and `Err(e)` are not: their
 * payload is a value of this function, followed as its own site; nor is a
 * function whose every returned payload is a literal or a parameter's.
 */
const isPayloadCall = (program: CheckedProgram, table: TypeTable, facts: FactsTable, expr: Node): boolean => {
  const e = unwrapParens(expr)
  if (e.kind !== NodeKind.Call) {
    return false
  }
  const type = program.nodeTypes[e.id]
  if (type < 0 || !table.isResult(table.stripNull(type)) || isResultConstructorCall(program, table, e)) {
    return false
  }
  const callee = program.nodeCallees[e.id]
  if (callee === null) {
    const target = e.children[0]
    if (target.kind === NodeKind.Ident && program.nodeLocals[target.id] !== null) {
      return true
    }
    return isAllocatingBuiltin(builtinNameOf(program, e))
  }
  const g = facts.get(callee.name)
  return g !== null && g.returnsFreshPayload
}

/**
 * Whether `expr` is a listing, whose elements are followed as the listing
 * itself: a call of such a builtin, or of a function that returns an array
 * holding elements allocated by the call (`FunctionFacts.returnsFreshElements`).
 */
const isListingCall = (program: CheckedProgram, facts: FactsTable, expr: Node): boolean => {
  const e = unwrapParens(expr)
  if (e.kind !== NodeKind.Call) {
    return false
  }
  const callee = program.nodeCallees[e.id]
  if (callee === null) {
    return answersFreshElements(builtinNameOf(program, e))
  }
  const g = facts.get(callee.name)
  return g !== null && g.returnsFreshElements
}

export class EscapeResult {
  /** Node id -> the allocation there is lowered to an entry-block alloca. */
  stackSites: boolean[]
  /** Locals that only ever hold a stack object (their fields are own memory). */
  stackLocals: Local[]
  /** The body performs an arena allocation whose flow is `local`. */
  directArena: boolean
  /** Some direct allocation `leaks`. */
  allocLeaks: boolean
  /**
   * WP9: some direct allocation is reachable after this function returns other
   * than through its return value. Refines `allocLeaks`, which also counts a
   * value assigned to a local of this frame; see the header.
   */
  allocEscapes: boolean
  /** Some direct allocation is `returned`. */
  returnsAllocation: boolean
  /**
   * The array this function returns may hold elements allocated during the
   * call: a value stored into a returned fresh array (`storedIntoReturnedArray`),
   * or a listing returned on. Its callers follow those elements as the call
   * itself (`isListingCall`).
   */
  returnsFreshElements: boolean
  /**
   * The `Result` this function returns may hold a payload allocated during
   * the call: an allocation returned inside it, or a payload call
   * (`isPayloadCall`) returned on. Its callers follow that payload's reads as
   * the call itself (`carriesPayload`).
   */
  returnsFreshPayload: boolean
  /** Calls to pointer-returning user functions, with the flow of each result. */
  callSites: CallSite[]
  /**
   * Where `allocEscapes` was first set: the allocation site, the call whose
   * result escapes, the `push`, or the by-value `Result` parameter. Null
   * exactly when `allocEscapes` is false. The arena-loop diagnostic names its
   * line as the reason a function gets no scope.
   */
  escapeSite: Node | null
  /**
   * WP17: names of the by-value `Result` parameters whose unpacked object may
   * be an entry-block alloca. The word arrives in a register, so the object
   * the body reads is built by the callee; it is this function's own memory
   * unless a use of the parameter stores the pointer somewhere that outlives
   * the frame (an object literal, `push`), which is exactly what
   * `localOutcome` decides for a local holding an allocation.
   */
  stackParams: StringSet
  /**
   * Every allocation site, `push` and by-value `Result` parameter whose value
   * `escapes`, in the order `decide` met them. The per-pass rule
   * (`decideLoopScopes`) asks which of them lie inside a loop body.
   */
  escapingNodes: Node[]
  /** Every site of this body that bumps the arena itself: an allocation that is not an alloca, a `push`, a logged number. */
  arenaNodes: Node[]
  /**
   * The flow of each `arenaNodes` site, parallel to it: `FLOW_LOCAL`,
   * `FLOW_RETURNED` or `FLOW_LEAKS`. Kept for the placement report
   * (`src/analysis/arena-report.ts`), which has to tell a value handed to the caller
   * from one nothing here releases; every other reader wants only the
   * aggregates above.
   */
  arenaFlows: i32[]
  /**
   * Every `xs[i] = v` and `xs.push(v)` whose value takes `xs`'s outcome
   * (`storedIntoReturnedArray`), and its `xs`. The value is in memory all the
   * same, so a pass or a block that did not declare `xs` may not release it.
   */
  carriedStores: Node[]
  carriers: Local[]
  /**
   * The parameter, by index, whose elements this function fills with strings
   * the call allocated, or -1. A map's chunk loop stores each answer into
   * `dst` (`chunkDstIndex`), and a function that only hands its own
   * parameter on to such a call fills it in turn. Those stores are not an
   * escape here: the array is the caller's, so the caller decides at the call
   * (`decideFills`) whether its strings outlive the caller's frame, exactly as
   * `storedIntoReturnedArray` decides for an array this function made. A
   * function that fills a parameter is never `contained`, so no scope of its
   * own releases what it stored.
   */
  fillsParam: i32
  /**
   * The `string[]` parameters, by name, whose elements this function neither
   * keeps past the call nor hands back (`decideElementParams`). A caller's
   * listing passed to one of them is not handed on, so the caller's frame
   * may still release its strings (`passesToFreeElements`).
   */
  freeElementParams: string[]

  constructor(nodeCount: i32) {
    this.escapingNodes = []
    this.arenaNodes = []
    this.arenaFlows = []
    this.carriedStores = []
    this.carriers = []
    this.stackSites = new Array<boolean>(nodeCount)
    this.stackLocals = []
    this.stackParams = new StringSet()
    this.directArena = false
    this.allocLeaks = false
    this.allocEscapes = false
    this.returnsAllocation = false
    this.returnsFreshElements = false
    this.returnsFreshPayload = false
    this.callSites = []
    this.escapeSite = null
    this.fillsParam = -1
    this.freeElementParams = []
  }

  /** Set `allocEscapes`, remembering `node` unless an earlier escape already is its site. */
  noteEscape(node: Node): void {
    this.escapingNodes.push(node)
    this.allocEscapes = true
    if (this.escapeSite === null) {
      this.escapeSite = node
    }
  }
}

/** One allocation expression. */
class Site {
  node: Node
  /** Struct or array of a known size within budget: may become an alloca. */
  stackable: boolean
  /** A user call: the site counts only if the callee allocates (fixpoint). Empty otherwise. */
  callee: string

  constructor(node: Node, stackable: boolean) {
    this.node = node
    this.stackable = stackable
    this.callee = ""
  }
}

/** The flow of one value, and whether every local on the path is a fixed binding. */
class Outcome {
  flow: i32
  /** No local on the path is ever reassigned (required for the stack). */
  stable: boolean
  /**
   * WP9: the value is reachable after this function returns, other than
   * through its return value. Always false for a `local` or `returned` flow;
   * false for a `leaks` flow whose only cause is an assignment to a local of
   * this frame, whose own outcome it takes instead.
   */
  escapes: boolean
  /**
   * Stable but for a `let` on the path being assigned again: whatever the
   * local holds when it is read, nothing else keeps a pointer to it. A
   * `Result` site with this and a `local` flow outside every loop may be
   * its own alloca (`decide`), because each site then runs once a call and
   * the slot it fills is never written again while the local can name it.
   */
  settled: boolean

  constructor(flow: i32, stable: boolean, escapes: boolean) {
    this.flow = flow
    this.stable = stable
    this.escapes = escapes
    this.settled = stable
  }
}

/** Where a value is stored: a local, the return value, or neither. */
class FlowTarget {
  local: Local | null
  isReturn: boolean
  /** Neither: the expression whose use decides, the value itself or what the walk followed it into. */
  used: Node | null

  constructor(local: Local | null, isReturn: boolean) {
    this.local = local
    this.isReturn = isReturn
    this.used = null
  }
}

/** Whether `g`'s parameter `index` is reachable once a call has returned; true for one it does not have. */
const outlivesCall = (g: FunctionFacts | null, index: i32): boolean => {
  if (g === null || index < 0 || index >= g.paramNames.length) {
    return true
  }
  const name = g.paramNames[index]
  const pointer = g.pointerParam(name)
  return pointer !== null ? pointer.outlives : g.escaping.has(name)
}

/** Whether `node` reads a C tagged union, which allocates a copy of the member its tag names. */
const readsTagged = (unit: AnalysisUnit, table: TypeTable, node: Node): boolean =>
  taggedMember(unit.program, table, node) !== null && !isAssignmentTarget(unit.parents.parentOf(node), node)

class EscapeAnalysis {
  unit: AnalysisUnit
  table: TypeTable
  facts: FactsTable
  opts: Options
  result: EscapeResult

  sites: Site[]
  /** Every identifier reference to each local of this function, in source order. */
  refLocals: Local[]
  refNodes: Node[][]
  declarations: Node[]
  /**
   * Calls that grow an array in the arena, checked against the site locals
   * below: `xs.push(v)`, and `spawnPiped` (or `spawnPipedWithin`), which appends to its `stdout` and
   * `stderr` and so appears once for each. `pushReceivers` is parallel to it.
   */
  pushes: Node[]
  pushReceivers: Node[]
  /** Calls of a function that fills one of its parameters (`fillsParam`), decided last. */
  fills: Node[]
  /** Memoised outcomes, keyed by local identity. */
  outcomeLocals: Local[]
  outcomeValues: Outcome[]
  /**
   * The locals being decided that plain assignments alone lead through, since
   * the last call whose result was followed (`answeredOutcome`).
   */
  assignedPath: Local[]
  /** The signature being analysed; WP17 reads its parameter list. */
  sig: FunctionSig
  /**
   * The locals an arrow argument captures (WP29), once per capture, and
   * beside each the arrow parameter it reaches (`captureTarget`), or null
   * when it is an escape.
   */
  captured: Local[]
  captureTargets: (CaptureTarget | null)[]
  /**
   * The lowest place in the walk's `visiting` that came back as a placeholder
   * since the local being decided was entered (`localOutcome`).
   */
  reliedOn: i32
  logsNumbers: boolean
  /** WP17: this function hands its `Result` back in a register, not as a pointer. */
  returnsByValueResult: boolean
  /**
   * The site being decided is a listing (`isListingCall`), so an element
   * read out of it, `xs[i]` or a `for...of` variable, flows as the site does,
   * and a use that could hand an element on unseen is an escape
   * (`handsOutElements`). Its outcomes are memoised apart, because the same
   * local read without it answers differently.
   */
  listing: boolean
  /**
   * The site being decided answers a `Result` whose payload the same call
   * may have allocated (`isPayloadCall`), so a read of that payload goes wherever the
   * site does (`payloadRead`): the payload is the call's memory, so
   * whoever keeps the payload keeps the allocation. Memoised apart, as a
   * listing is.
   */
  carriesPayload: boolean

  constructor(
    unit: AnalysisUnit,
    table: TypeTable,
    facts: FactsTable,
    opts: Options,
    nodeCount: i32,
    sig: FunctionSig,
    returnsByValueResult: boolean
  ) {
    this.unit = unit
    this.table = table
    this.facts = facts
    this.opts = opts
    this.sig = sig
    this.returnsByValueResult = returnsByValueResult
    this.result = new EscapeResult(nodeCount)
    this.sites = []
    this.refLocals = []
    this.refNodes = []
    this.declarations = []
    this.pushes = []
    this.pushReceivers = []
    this.fills = []
    this.logsNumbers = false
    this.outcomeLocals = []
    this.outcomeValues = []
    this.reliedOn = 0
    this.assignedPath = []
    this.listing = false
    this.carriesPayload = false
    this.captured = []
    this.captureTargets = []
  }

  // ---- Collection -------------------------------------------------------------------

  /** The `Local` of the parameter called `name`, from the refs collected, or null. */
  paramLocal(name: string): Local | null {
    let i = 0
    while (i < this.refLocals.length) {
      const v = this.refLocals[i]
      if (v.storage === STORAGE_PARAM && v.name === name) {
        return v
      }
      i = i + 1
    }
    return null
  }

  addRef(local: Local, node: Node): void {
    let i = 0
    while (i < this.refLocals.length) {
      if (this.refLocals[i] === local) {
        this.refNodes[i].push(node)
        return
      }
      i = i + 1
    }
    const list: Node[] = []
    list.push(node)
    this.refLocals.push(local)
    this.refNodes.push(list)
  }

  refsOf(local: Local): Node[] {
    let i = 0
    while (i < this.refLocals.length) {
      if (this.refLocals[i] === local) {
        return this.refNodes[i]
      }
      i = i + 1
    }
    return []
  }

  /**
   * Bytes per element, for the stack budget. WP15 §2a: an array of classes
   * holds its elements inline, so a stackable `new Array<Point>(64)` is 64
   * `Point`s of slot rather than 64 pointers — the same question
   * `emit-arrays.ts` asks, and it has to be asked the same way or the budget
   * and the `[n x T]` slot the emitter writes would disagree.
   */
  elementSize(elem: i32): i32 {
    return elementStride(this.unit.program, this.table, elem)
  }

  visit(node: Node): void {
    const program = this.unit.program
    // WP29: an arrow argument's body belongs to the function it was lifted
    // into, whose own walk finds its sites; nothing in it is this function's
    // but the locals it captures. An arrow given to an ordinary function
    // parameter may store those anywhere; a data-parallel form's or a task's
    // keeps them read-only and inside the call, by that form's rules.
    if (node.kind === NodeKind.Arrow) {
      const lifted = program.nodeCallees[node.id]
      if (lifted !== null && lifted.capturesForCall) {
        this.noteCaptures(node, lifted)
      }
      // WP93 S4: an arrow stored as a value carries a copy of each capture in
      // its reference, which may be stored anywhere and outlive this frame, so
      // each captured local escapes (a null target).
      const stored = program.nodeFnRefs[node.id]
      if (stored !== null) {
        for (const captured of stored.captures) {
          const escapes: CaptureTarget | null = null
          this.captured.push(captured)
          this.captureTargets.push(escapes)
        }
      }
      return
    }
    if (node.kind === NodeKind.Ident) {
      const local = program.nodeLocals[node.id]
      // WP17: a by-value `Result` parameter owns its object, so its uses are
      // walked like a local's: the same alias chain decides alloca or arena.
      if (
        local !== null &&
        (local.storage === STORAGE_LOCAL ||
          (local.storage === STORAGE_PARAM &&
            this.table.passesResultByValue(local.type, this.sig.resultAbi(this.table))))
      ) {
        this.addRef(local, node)
      }
    } else if (node.kind === NodeKind.VarDecl) {
      this.declarations.push(node)
    } else if (node.kind === NodeKind.New) {
      this.visitNew(node)
    } else if (node.kind === NodeKind.Object) {
      this.sites.push(new Site(node, !this.compactType(program.nodeTypes[node.id])))
    } else if (node.kind === NodeKind.Array) {
      const type = program.nodeTypes[node.id]
      const stackable =
        type >= 0 &&
        this.table.isArray(type) &&
        node.children.length * this.elementSize(this.table.refOf(type)) <= STACK_ARRAY_BYTES
      this.sites.push(new Site(node, stackable))
    } else if (node.kind === NodeKind.ForOf && program.nodeTypes[node.children[1].id] === T_STRING) {
      // WP28 C1: a `for...of` over a string copies each code point out with
      // `nish_str_new`, so the loop is an allocation site whose value is its
      // variable (`flowTarget`), never an element of an older string.
      this.sites.push(new Site(node, false))
    } else if (node.kind === NodeKind.Binary) {
      if (node.text === "+" && program.nodeTypes[node.children[0].id] === T_STRING) {
        this.sites.push(new Site(node, false))
      }
    } else if (isTemplateExpression(node)) {
      if (
        unwrapStringPassthrough(program, node) === node &&
        !isAppendedTemplate(program, this.unit.parents, node)
      ) {
        this.sites.push(new Site(node, false))
      }
    } else if (node.kind === NodeKind.Call) {
      this.visitCall(node)
    } else if (readsTagged(this.unit, this.table, node)) {
      this.sites.push(new Site(node, false))
    }
    for (const child of node.children) {
      this.visit(child)
    }
  }

  /** Each local of this function `arrow` captures, and the arrow parameter it reaches (`captured`). */
  noteCaptures(arrow: Node, lifted: FunctionSig): void {
    const callee = arrowCallee(this.unit.program, this.unit.parents, arrow)
    let k = 0
    while (k < lifted.captures.length) {
      this.captured.push(lifted.captures[k])
      const target: CaptureTarget | null = callee === null ? null : captureTarget(callee, lifted, k)
      this.captureTargets.push(target)
      k = k + 1
    }
  }

  isCaptured(v: Local): boolean {
    for (const seen of this.captured) {
      if (seen === v) {
        return true
      }
    }
    return false
  }

  /**
   * Whether `type` is a compact class (WP48), which never lives on the stack:
   * a link to it is an offset into the arena's range, which a stack slot is not in.
   */
  compactType(type: i32): boolean {
    if (type < 0 || !this.table.isStruct(type)) {
      return false
    }
    const info = this.unit.program.structByType(type)
    return info !== null && info.compact
  }

  /** `node` is a `new` of a class with no constructor whose initializers allocate (`[]`, `new`). */
  initializerAllocates(node: Node): boolean {
    return noCtorInitializerAllocates(this.unit.program, this.table, node)
  }

  visitNew(node: Node): void {
    // A `new` checked into a union is recorded as the union; it allocates its class.
    const type = intrinsicType(this.unit.program, node)
    if (type >= 0 && this.table.isStruct(type)) {
      // A class with no constructor runs its initializers here, and one that
      // allocates stores into the object what outlives a stack slot.
      this.sites.push(new Site(node, !this.compactType(type) && !this.initializerAllocates(node)))
      return
    }
    if (type < 0 || !this.table.isArray(type)) {
      return
    }
    const args = node.children[2]
    const n = args.children.length > 0 ? literalLength(args.children[0]) : -1
    const stackable = n >= 0 && n * this.elementSize(this.table.refOf(type)) <= STACK_ARRAY_BYTES
    this.sites.push(new Site(node, stackable))
  }

  visitCall(call: Node): void {
    const program = this.unit.program
    const callee = program.nodeCallees[call.id]
    if (callee !== null) {
      const g = this.facts.get(callee.name)
      if (g !== null && g.fillsParam >= 0) {
        this.fills.push(call)
      }
      const byValue = this.table.passesResultByValue(callee.returnType, callee.resultAbi(this.table))
      // WP99: any other pointer a `declare function` answers (an opaque
      // class, a `declare class` struct) is C's memory, which no arena holds,
      // so a call of one is no allocation site. Counting it gave every
      // function that holds a C handle an arena scope, a mark and a release
      // around the call that the same C program does not pay.
      // A `ByValue<T>` result is the exception: `emitByValueResult` copies it
      // into an object of this function's arena, as a `string` result is.
      const foreignPointer =
        callee.foreign() && !callee.byValueResult && this.table.stripNull(callee.returnType) !== T_STRING
      if (!byValue && !foreignPointer && this.isPointerResult(callee.returnType)) {
        const site = new Site(call, false)
        // WP27 S3.2: a `string` from a `declare function` is copied into this
        // function's arena at the call (`emitForeignStringResult`), so it is
        // this function's allocation, as `s.substring(...)` is, and no callee's.
        if (!callee.foreign()) {
          site.callee = callee.name
        }
        this.sites.push(site)
      } else if (byValue && !answersMaybe(program, this.table, call)) {
        // WP17: a `Result` returned in a register is materialised by the
        // *caller*, so the call is an allocation site of this function like
        // `new C(...)` is: an entry-block alloca unless the pointer is handed
        // to something that keeps it, and never memory the callee owns.
        this.sites.push(new Site(call, true))
      }
      return
    }
    if (isPushCall(program, this.table, call)) {
      this.pushes.push(call)
      this.pushReceivers.push(call.children[0].children[0])
      return
    }
    // WP14: `s.substring(...)`, `String.fromCharCode(c)` and `parts.join(s)`
    // each bump one string out of the arena, so they are allocation sites
    // exactly as `a + b` is.
    if (isStringAllocCall(program, call) || isJoinCall(program, this.table, call)) {
      this.sites.push(new Site(call, false))
      return
    }
    // WP16: `r.orReturn()` builds the `Result` this function returns early, so
    // the body hands out arena memory whatever else it does — which is exactly
    // what disqualifies it from an automatic arena scope. WP17: not when the
    // `Result` is packed into the return register, because then nothing is
    // built at all.
    if (resultMethodName(program, this.table, call) === "orReturn") {
      if (!this.returnsByValueResult) {
        this.result.returnsAllocation = true
      }
      return
    }
    const target = call.children[0]
    if (target.kind === NodeKind.Ident) {
      // `Ok(v)` / `Err(e)` bump one fixed-size struct, so they are stackable
      // exactly as `new C(...)` is.
      if (isResultConstructorCall(program, this.table, call)) {
        this.sites.push(new Site(call, true))
        return
      }
      // An identifier builtin that bumps its result out of the arena is an
      // allocation site of its caller, and missing one is not a lost
      // optimisation: the function gets an automatic arena scope whose
      // `nish_arena_release` rewinds past the bytes the caller is about to read.
      // Missing the nullable file read did exactly that (`tests/cases/mem_read_scope`
      // pins `readFileSync` now), and `getenv` and `readdirSync`
      // were missing for the same reason (`mem_getenv_scope`,
      // `mem_readdir_scope`), which is why the list is named above with the rule
      // for extending it written beside it. Under a `nish:` import the
      // identifier is the local name, so the builtin is the one the checker
      // recorded: `import { readBytesSync as bytesOf }` is the same
      // allocation spelled differently (`mem_read_import_scope`).
      const builtin = builtinNameOf(program, call)
      if (isAllocatingBuiltin(builtin)) {
        this.sites.push(new Site(call, false))
      }
      // `writeFileSync`, `appendFileSync`, `createFileSync` and the void file
      // builtins build the `Result` they answer as `Err(e)` builds one, so only
      // a stable outcome stacks it. `readFileSync`'s, `readBytesSync`'s,
      // `readdirSync`'s and `realpathSync`'s are arena sites above with what they read.
      if (buildsFileResult(builtin) && this.table.isResult(program.nodeTypes[call.id])) {
        this.sites.push(new Site(call, true))
        return
      }
      // `spawnPiped` and `spawnPipedWithin` grow `stdout` and `stderr` with
      // `nish_array_grow`, as `push` grows its receiver, so each is a push of
      // the call's.
      if (isSpawnPipedArity(builtin, call)) {
        for (const k of [2, 3]) {
          this.pushes.push(call)
          this.pushReceivers.push(call.children[1].children[k])
        }
      }
      return
    }
    const name = dottedName(target)
    // `crypto.getRandomValues(bytes)` builds the `Result` it answers as `Ok(v)`
    // builds one. `isResultSite` does not name it, so only a stable outcome stacks it.
    if (name === "crypto.getRandomValues" && this.table.isResult(program.nodeTypes[call.id])) {
      this.sites.push(new Site(call, true))
      return
    }
    if (name === "console.log") {
      const args = call.children[1]
      const type = args.children.length > 0 ? program.nodeTypes[args.children[0].id] : -1
      if (type >= 0 && isNumeric(type)) {
        // `nish_str_from_*` allocates the text; `nish_print` does not retain it.
        this.logsNumbers = true
        this.result.arenaNodes.push(call)
        this.result.arenaFlows.push(FLOW_LOCAL)
      }
    }
  }

  /**
   * Whether a value of `type` is a pointer into the arena. For a `Result` it
   * answers by type alone, so it is true of an all-scalar one too wide for
   * the word: whether that one crosses a call by value depends on the
   * callee's ABI (`passesResultByValue`), which a caller asks first, as
   * `visitCall` does.
   */
  isPointerResult(type: i32): boolean {
    const inner = this.table.stripNull(type)
    // A `Result` (WP16) is a pointer into the arena like the others, so a call
    // that answers one is an allocation site of its caller — unless WP17 packs
    // it into a register, in which case the callee allocated nothing and the
    // caller's copy is its own (see the `byValue` arm of `visitCall`, which
    // asks before this does).
    return (
      this.table.isStruct(inner) ||
      this.table.isArray(inner) ||
      this.table.isUnion(inner) ||
      inner === T_STRING ||
      (this.table.isResult(inner) && !this.table.resultByValue(inner))
    )
  }

  // ---- Flow of one value -------------------------------------------------------------

  /**
   * Under `carriesPayload`, the read that takes `node`'s payload out when
   * that payload is a pointer: the `node.value` or `node.error` access, or the
   * `node.unwrapOr(d)`, `node.expect(m)` or `node.orReturn()` call. Null for
   * anything else, a scalar payload and `isOk()` and `isErr()` included.
   */
  payloadRead(node: Node): Node | null {
    const program = this.unit.program
    const type = program.nodeTypes[node.id]
    if (!this.carriesPayload || type < 0 || !this.table.isResult(this.table.stripNull(type))) {
      return null
    }
    const access = this.unit.parents.parentOf(node)
    if (access === null || access.kind !== NodeKind.Member || access.children[0] !== node) {
      return null
    }
    const above = this.unit.parents.parentOf(access)
    if (above !== null && above.kind === NodeKind.Call && above.children[0] === access) {
      const method = resultMethodName(program, this.table, above)
      const takes = method === "unwrapOr" || method === "expect" || method === "orReturn"
      return takes && this.isPointerResult(program.nodeTypes[above.id]) ? above : null
    }
    const takes = access.text === "value" || access.text === "error"
    return takes && this.isPointerResult(program.nodeTypes[access.id]) ? access : null
  }

  /** The local the value is stored in, or the return value, or neither. */
  flowTarget(expr: Node): FlowTarget {
    if (expr.kind === NodeKind.ForOf) {
      // A string walk's site (`visit`): each code point goes to the variable.
      return new FlowTarget(this.unit.program.nodeLocals[expr.children[0].children[0].children[0].id], false)
    }
    let node = expr
    for (;;) {
      const parent = this.unit.parents.parentOf(node)
      if (parent === null) {
        return new FlowTarget(null, false)
      }
      // WP32: `a ?? d` is one of its operands, as a ternary is one of its arms.
      if (handsOnValue(parent, node)) {
        node = parent
        continue
      }
      const payload = this.payloadRead(node)
      if (payload !== null) {
        node = payload
        continue
      }
      // An inline element used as a value is the address of a slot in this
      // array, so it goes wherever the element goes (`yieldsInteriorPointer`),
      // and the variable of a `for...of` over such an array holds each slot.
      if (
        parent.kind === NodeKind.Index &&
        parent.children[0] === node &&
        (this.listing || yieldsInteriorPointer(this.unit, this.table, parent))
      ) {
        node = parent
        continue
      }
      if (
        parent.kind === NodeKind.ForOf &&
        parent.children[1] === node &&
        (this.listing || storesInlineElements(this.unit.program, this.table, node))
      ) {
        return new FlowTarget(
          this.unit.program.nodeLocals[parent.children[0].children[0].children[0].id],
          false
        )
      }
      if (parent.kind === NodeKind.VarDecl && parent.children[2] === node) {
        return new FlowTarget(this.unit.program.nodeLocals[parent.id], false)
      }
      if (parent.kind === NodeKind.Return) {
        return new FlowTarget(null, true)
      }
      // A concise arrow body is the one `return` it means, so what it builds
      // is returned rather than local. The parser normalises the arrow into an
      // NodeKind.FunctionDecl whose body slot holds the expression itself, which is the
      // only place a body is not a block: a method's never is.
      if (
        (parent.kind === NodeKind.FunctionDecl || parent.kind === NodeKind.Arrow) &&
        parent.children[3] === node
      ) {
        return new FlowTarget(null, true)
      }
      const neither = new FlowTarget(null, false)
      neither.used = node
      return neither
    }
  }

  /**
   * Whether `callee` retains the pointer passed as parameter `index` (`this`
   * is 0) past the call: `outlives` rather than `captured`, so an array handed
   * to a parallel region is not kept by it (`markParallelEntry`).
   */
  calleeCaptures(callee: FunctionSig, index: i32): boolean {
    return outlivesCall(this.facts.get(callee.name), index)
  }

  /**
   * `calleeCaptures` for a `spawn` (`isSpawnEntry`): whether its task keeps
   * the pointer passed as parameter `index` past the scope's join. The
   * instance's own facts say every parameter outlives the call
   * (`markParallelEntry`), and that is true of the call but not of the frame:
   * the payload holds the scope, the argument and the destination until the
   * join, and a scope is only ever a `using` local of the function that
   * spawns on it (NL2389), joined at every exit of its block, so before this
   * frame returns and before any `using a = arena()` around that block
   * releases. What the task does with them past the join is what the
   * instance hands them to — `runTask`, `runWith` and the entry — so that is
   * what is read. A parameter with no pointer facts (a `string`) keeps the
   * instance's answer.
   */
  spawnCaptures(callee: FunctionSig, index: i32): boolean {
    const g = this.facts.get(callee.name)
    if (g === null || index < 0 || index >= g.paramNames.length) {
      return true
    }
    const pointer = g.pointerParam(g.paramNames[index])
    if (pointer === null) {
      return true
    }
    const handed = pointer.handedOn()
    let i = 0
    while (i < pointer.passedToCallees.length && i < pointer.passedToIndices.length) {
      if (i < handed.length && !handed[i]) {
        i = i + 1
        continue
      }
      if (outlivesCall(this.facts.get(pointer.passedToCallees[i]), pointer.passedToIndices[i])) {
        return true
      }
      i = i + 1
    }
    return false
  }

  /**
   * `x = <expr>`: the local of this function the value is assigned to, or
   * null. It is still `leaks` for the stack rule — the binding is not fixed,
   * so the slot may not be reused — but the value has not left the frame, so
   * `escapes` follows it into `x` the way `flow` already follows
   * `const x = <expr>`. A store through anything else (`o.f = v`, `a[i] = v`)
   * or into a parameter is not a local of this frame and keeps the
   * conservative answer.
   */
  assignedLocal(expr: Node): Local | null {
    let node = expr
    for (;;) {
      const parent = this.unit.parents.parentOf(node)
      if (parent === null) {
        return null
      }
      if (
        handsOnValue(parent, node) ||
        (parent.kind === NodeKind.Index &&
          parent.children[0] === node &&
          (this.listing || yieldsInteriorPointer(this.unit, this.table, parent)))
      ) {
        node = parent
        continue
      }
      const payload = this.payloadRead(node)
      if (payload !== null) {
        node = payload
        continue
      }
      if (
        parent.kind !== NodeKind.Binary ||
        parent.children[1] !== node ||
        !isAssignmentOperator(parent.text) ||
        parent.children[0].kind !== NodeKind.Ident
      ) {
        return null
      }
      const target = this.unit.program.nodeLocals[parent.children[0].id]
      if (target === null || target.storage !== STORAGE_LOCAL) {
        return null
      }
      return target
    }
  }

  useOutcome(expr: Node, visiting: Local[]): Outcome {
    const found = classifyUse(this.unit, this.table, expr)
    const handsOn = found.kind === USE_ARGUMENT || found.kind === USE_READ || found.kind === USE_WRITE
    if (this.listing && handsOn && this.handsOutElements(expr) && !this.passesToFreeElements(found)) {
      return new Outcome(FLOW_LEAKS, true, true)
    }
    if (found.kind === USE_NONE || found.kind === USE_READ || found.kind === USE_WRITE) {
      return new Outcome(FLOW_LOCAL, true, false)
    }
    if (found.kind === USE_ARGUMENT) {
      const kept = this.argumentOutcome(found.callee, found.index)
      return kept.escapes ? (this.answeredOutcome(expr, found, visiting) ?? kept) : kept
    }
    // Held by a local of this frame, as `x = <expr>` is below: not a fixed
    // binding, and kept past the pass that pushed it, but not reachable by
    // the caller.
    if (this.pushedIntoJoinedParts(expr)) {
      return new Outcome(FLOW_LEAKS, true, false)
    }
    const carried = this.storedIntoReturnedArray(expr, visiting)
    if (carried !== null) {
      return carried
    }
    const target = this.assignedLocal(expr)
    if (target === null) {
      return new Outcome(FLOW_LEAKS, true, true)
    }
    // `visiting` keeps every local entered for this site, not just the path,
    // so one in it without a memo is still being decided, or rests on one
    // that is (`localOutcome`): a cycle back into it (`r = c ? r : Ok(0)`)
    // gets a placeholder, not the local's outcome.
    const pending = this.memoised(target) === null && holdsLocal(visiting, target)
    const held = this.localOutcome(target, visiting)
    // A `Result` assigned to a `let` of this frame goes where the `let` goes:
    // its flow and whether it is settled are the local's, and it is never
    // `stable`, so the slot rule for `const` still refuses it. A cycle keeps
    // the old answer.
    if (!this.listing && !pending && this.table.isResult(this.table.stripNull(target.type))) {
      const followed = new Outcome(held.flow, false, held.escapes)
      followed.settled = held.settled
      return followed
    }
    // Locals assigned round to each other with no call between
    // (`t = a; a = b; b = t`) are not followed: only a cycle through a call's
    // result is (`answeredOutcome`).
    return new Outcome(FLOW_LEAKS, true, held.escapes || holdsLocal(this.assignedPath, target))
  }

  /**
   * `f(<expr>)` where `f` keeps the parameter only by returning it
   * (`PointerParamFacts.keptPast`): once the call is over the value is
   * reachable only through the call's result, so it is as local as that
   * result is: returned when the result is, and kept by a `let` it is assigned
   * to only as that `let` is. Null, which leaves `argumentOutcome`'s answer,
   * when the result is reachable past the frame some other way. What outlives
   * a pass inside the frame is `isOld`'s to refuse. A listing's elements and a
   * `Result`'s payload are not followed through a call here.
   *
   * An array whose result stays in the frame under fixed bindings may still be
   * a stack slot, as one sorted in place is: the result
   * is a second name for it, held no longer than the first, and a call handed
   * any pointer is never a tail call (`marksTailCall`), so no callee outlives
   * the slot it names. An object, such as the `Map` that `set` answers, is
   * reclaimed with the frame's arena instead.
   */
  answeredOutcome(expr: Node, found: ParamUse, visiting: Local[]): Outcome | null {
    const callee = found.callee
    if (callee === null || this.listing || this.carriesPayload || isSpawnEntry(callee)) {
      return null
    }
    const g = this.facts.get(callee.name)
    if (g === null) {
      return null
    }
    const pointer = g.pointerParamAt(found.index)
    if (pointer === null || !pointer.outlives || pointer.keptPast) {
      return null
    }
    const call = callHolding(this.unit, expr, callee)
    if (call === null) {
      return null
    }
    const target = this.assignedLocal(call)
    const path = this.assignedPath
    this.assignedPath = []
    const result = target === null ? this.valueOutcome(call, visiting) : this.localOutcome(target, visiting)
    this.assignedPath = path
    if (result.escapes) {
      return null
    }
    const fixed = target === null && result.flow === FLOW_LOCAL && result.stable
    return fixed && takesArray(this.table, callee, found.index)
      ? result
      : new Outcome(result.flow, false, false)
  }

  /**
   * The value handed to `callee` as its parameter `index`: an argument, or
   * a capture read as one (`captureOutcome`).
   */
  argumentOutcome(callee: FunctionSig | null, index: i32): Outcome {
    // WP17: a by-value `Result` argument is packed into a register, so the
    // callee gets a copy and never sees this object at all.
    if (
      callee !== null &&
      index < callee.paramTypes.length &&
      this.table.passesResultByValue(callee.paramTypes[index], callee.resultAbi(this.table))
    ) {
      return new Outcome(FLOW_LOCAL, true, false)
    }
    // WP27 S3.1 and WP53 B1.2: a `string` or a `u8[]` handed to a `declare
    // function` is borrowed for the length of the call, and the C function
    // may not keep its address (`docs/wp27-ffi.md` §8b,
    // `docs/wp53-ffi-buffers-handles.md` §5). Nothing about a C body can be
    // proved, so this is the decision read as a fact: the argument does not
    // escape, and the arena scope may release once the call has returned.
    // What C writes through a `u8[]` is recorded as a write by the foreign
    // facts, not here.
    if (callee !== null && callee.foreign()) {
      return new Outcome(FLOW_LOCAL, true, false)
    }
    // WP29 P2: held by the scope until it joins, inside this frame. Not a
    // fixed binding: a stack slot a later pass reuses could be overwritten
    // before the join, so the arena keeps it (`spawnCaptures`).
    if (callee !== null && isSpawnEntry(callee) && !this.spawnCaptures(callee, index)) {
      return new Outcome(FLOW_LOCAL, false, false)
    }
    const captures = callee === null ? true : this.calleeCaptures(callee, index)
    return new Outcome(captures ? FLOW_LEAKS : FLOW_LOCAL, true, captures)
  }

  /**
   * What the arrows that capture `v` do with it, joined: each capture is an
   * argument to its arrow at the parameter `captureTarget` names, judged by
   * `argumentOutcome` as `f(v)` would be. A listing captured by an arrow is
   * an argument in front of which an element may be handed on
   * (`handsOutElements` answers so for every array argument), unless the
   * arrow proved it keeps none (`elementsFreeAt`). Null when some capture
   * has no target, which is an escape.
   *
   * An object this answers `local` for may be an alloca: the call that hands
   * it over is never a tail call while it passes captures (`planTailCall`), and
   * the arrow runs before that call returns, because every instance on the
   * way is an ordinary one that only forwards the value.
   */
  captureOutcome(v: Local): Outcome | null {
    let flow = FLOW_LOCAL
    let stable = true
    let settled = true
    let escapes = false
    let i = 0
    while (i < this.captured.length && i < this.captureTargets.length) {
      if (this.captured[i] === v) {
        const target = this.captureTargets[i]
        if (target === null) {
          return null
        }
        let step = this.argumentOutcome(target.sig, target.index)
        if (
          this.listing &&
          this.table.isArray(this.table.stripNull(v.type)) &&
          !this.elementsFreeAt(target.sig, target.index)
        ) {
          step = new Outcome(FLOW_LEAKS, true, true)
        }
        flow = worse(flow, step.flow)
        stable = stable && step.stable
        settled = settled && step.settled
        escapes = escapes || step.escapes
      }
      i = i + 1
    }
    const outcome = new Outcome(flow, stable, escapes)
    outcome.settled = settled
    return outcome
  }

  /**
   * `parts.push(expr)`, where `parts` is a `string[]` this function binds to
   * a fresh array and then only pushes onto, joins and reads the length of.
   *
   * The pushed string is reachable only through `parts`'s elements, and
   * nothing reads those but `join`, which copies every part into a string of
   * its own (`emitJoin`) and is an allocation site analysed like any other. So
   * once `parts` is out of reach the string is too, and nothing outside this
   * frame can reach it: it `leaks` into `parts` as an assignment to a local
   * does, but it does not `escape`. Without this a function that
   * builds its answer from parts (`std/json.ts`'s `jsonUnescape`) lets an
   * allocation out, and every loop that calls it loses its per-pass release
   * (`ScopeBar.LoopCalleeStores`).
   *
   * The narrowness is the proof, and `isJoinedParts` (attributes.ts) holds
   * it: any other use of `parts` — `parts[i]`, a `for...of`, passing it,
   * storing it, returning it, aliasing it, any other method — could hand a
   * part back out, so each one keeps the conservative answer, and so does an
   * array that is not this function's own literal or `new Array`, because an
   * alias of it could be read where `parts` is not
   * (`tests/cases/mem_join_parts_*`). `noteUse` asks the same question of a
   * string parameter pushed onto `parts` (#503).
   */
  pushedIntoJoinedParts(expr: Node): boolean {
    const v = pushedOnto(this.unit, this.table, expr)
    if (
      v === null ||
      v.storage !== STORAGE_LOCAL ||
      !isJoinedParts(this.unit, this.table, v, this.declarationOf(v), this.refsOf(v))
    ) {
      return false
    }
    const visiting: Local[] = []
    return this.localOutcome(v, visiting).flow === FLOW_LOCAL
  }

  /** `receiver` names a local of this function bound to its own array literal or `new Array`, or null. */
  freshArrayLocal(receiver: Node): Local | null {
    const e = unwrapParens(receiver)
    const v: Local | null = e.kind === NodeKind.Ident ? this.unit.program.nodeLocals[e.id] : null
    return v !== null && isFreshArrayLocal(this.table, v, this.declarationOf(v)) ? v : null
  }

  /**
   * `xs[i] = expr` or `xs.push(expr)`, where `xs` is an array this function
   * allocated and does nothing with but fill, test and return: the value
   * takes `xs`'s own outcome rather than escaping into memory.
   *
   * The value is reachable only through `xs`'s elements, and every use of
   * `xs` is a plain element store, a push, `.length`, an element read that
   * is only tested (`xs[i] === null`), or `return xs` itself (`isCarrierUse`).
   * None of them hands an element back out, so the value lives exactly as
   * long as `xs` does: it dies with a `local` array, and it goes to the
   * caller with a returned one, which is what `returnsFreshElements` tells
   * the caller, whose analysis then follows the elements it reads out
   * (`isListingCall`). Without this a function that fills and returns an
   * array of fresh strings (`std/json.ts`'s `jsonFields`) lets an allocation
   * out, and every loop that calls it loses its per-pass release
   * (`ScopeBar.LoopCalleeStores`).
   *
   * As with `pushedIntoJoinedParts`, the narrowness is the proof: an alias,
   * a field or another array holding `xs`, an argument, an element read that
   * is kept, a compound store, or a `return` of anything but `xs` itself
   * could hand an element on, and each keeps the conservative answer
   * (`tests/cases/mem_return_array_*`). The outcome is never `stable`, so
   * the value is never an alloca whose one slot every pass would share.
   */
  storedIntoReturnedArray(expr: Node, visiting: Local[]): Outcome | null {
    const program = this.unit.program
    let node = expr
    let parent = this.unit.parents.parentOf(node)
    while (parent !== null && parent.kind === NodeKind.Paren) {
      node = parent
      parent = this.unit.parents.parentOf(node)
    }
    if (parent === null) {
      return null
    }
    let receiver: Node | null = null
    // A push answers the new length, a number, wherever it stands.
    if (parent.kind === NodeKind.Binary && parent.text === "=" && parent.children[1] === node) {
      const target = unwrapParens(parent.children[0])
      if (target.kind === NodeKind.Index) {
        receiver = target.children[0]
      }
    } else if (parent.kind === NodeKind.List) {
      const call = this.unit.parents.parentOf(parent)
      if (call !== null && isPushCall(program, this.table, call) && call.children[1] === parent) {
        receiver = call.children[0].children[0]
      }
    }
    const v: Local | null = receiver === null ? null : this.freshArrayLocal(receiver)
    if (receiver !== null && v === null && parent.kind === NodeKind.Binary) {
      return this.storedIntoChunkDst(parent, receiver)
    }
    // Only a string is carried. A string is one flat block, so the caller
    // follows all of it by following the array's elements; an array or an
    // object holds pointers of its own, which no caller follows a second
    // level down, so it keeps escaping as it always did. An array an arrow
    // captures is never a carrier: the arrow's reads are not among `refsOf`,
    // so `isCarrierUse` would pass an element the arrow keeps.
    if (v === null || this.table.stripNull(this.table.refOf(v.type)) !== T_STRING || this.isCaptured(v)) {
      return null
    }
    for (const ref of this.refsOf(v)) {
      if (!this.isCarrierUse(ref)) {
        return null
      }
    }
    // What is recorded below cannot be taken back, so an outcome that rests on
    // a local still being decided, which is not memoised, is not one to record.
    const outcome = this.localOutcome(v, visiting)
    if (this.memoised(v) === null || outcome.escapes || outcome.flow === FLOW_LEAKS) {
      return null
    }
    if (outcome.flow === FLOW_RETURNED) {
      this.result.returnsFreshElements = true
    }
    this.result.carriedStores.push(parent)
    this.result.carriers.push(v)
    return new Outcome(outcome.flow, false, false)
  }

  /**
   * `dst[i] = expr` standing alone in a map's chunk loop, where `dst` is the
   * parameter `chunkDstIndex` names and holds strings: the string goes to
   * whoever owns `dst`, so it `leaks` without escaping, and the function
   * fills that parameter (`fillsParam`). The store is carried, so a pass of
   * the loop does not release the string it just stored.
   */
  storedIntoChunkDst(store: Node, receiver: Node): Outcome | null {
    const at = chunkDstIndex(this.sig)
    const e = unwrapParens(receiver)
    const v: Local | null = e.kind === NodeKind.Ident ? this.unit.program.nodeLocals[e.id] : null
    if (
      at < 0 ||
      at >= this.sig.paramNames.length ||
      at >= this.sig.paramTypes.length ||
      v === null ||
      v.storage !== STORAGE_PARAM ||
      v.name !== this.sig.paramNames[at] ||
      this.table.stripNull(this.table.refOf(this.sig.paramTypes[at])) !== T_STRING
    ) {
      return null
    }
    this.result.fillsParam = at
    this.result.carriedStores.push(store)
    this.result.carriers.push(v)
    return new Outcome(FLOW_LEAKS, false, false)
  }

  /**
   * Each call of a function that fills its parameter `k` (`fillsParam`): the
   * strings it stores into argument `k` are this function's to account for.
   * A parameter of this function that the body only hands on to such calls
   * and reads the length of makes this function fill it in turn. A fresh
   * array of this function's own that is only filled, tested and returned
   * carries them as `storedIntoReturnedArray` carries a store: they die with
   * a `local` array and go to the caller with a returned one. Anything else
   * could hand a string on, and is an escape.
   */
  decideFills(): void {
    const program = this.unit.program
    for (const call of this.fills) {
      const callee = program.nodeCallees[call.id]
      const g: FunctionFacts | null = callee === null ? null : this.facts.get(callee.name)
      const args = call.children[1]
      if (
        callee === null ||
        callee.role !== ROLE_FUNCTION ||
        g === null ||
        g.fillsParam < 0 ||
        g.fillsParam >= args.children.length
      ) {
        this.result.noteEscape(call)
        continue
      }
      const arg = unwrapParens(args.children[g.fillsParam])
      const v: Local | null = arg.kind === NodeKind.Ident ? program.nodeLocals[arg.id] : null
      if (v !== null && v.storage === STORAGE_PARAM && this.forwardsFill(v)) {
        const at = this.sig.paramNames.indexOf(v.name)
        if (at >= 0 && (this.result.fillsParam < 0 || this.result.fillsParam === at)) {
          this.result.fillsParam = at
          this.result.carriedStores.push(call)
          this.result.carriers.push(v)
          continue
        }
      }
      const made: Local | null = v === null ? null : this.freshArrayLocal(arg)
      if (v !== null && made !== null && made === v && this.onlyFilled(v)) {
        const fresh: Local[] = []
        const outcome = this.localOutcome(v, fresh)
        if (!outcome.escapes && outcome.flow !== FLOW_LEAKS) {
          if (outcome.flow === FLOW_RETURNED) {
            this.result.returnsFreshElements = true
          }
          this.result.carriedStores.push(call)
          this.result.carriers.push(v)
          continue
        }
      }
      this.result.noteEscape(call)
    }
  }

  /** `ref` is the argument a call in `fills` passes where its callee fills. */
  isFillArgument(ref: Node): boolean {
    let node = ref
    let list = this.unit.parents.parentOf(node)
    while (list !== null && list.kind === NodeKind.Paren) {
      node = list
      list = this.unit.parents.parentOf(node)
    }
    const call: Node | null = list === null ? null : this.unit.parents.parentOf(list)
    if (
      list === null ||
      call === null ||
      list.kind !== NodeKind.List ||
      call.kind !== NodeKind.Call ||
      call.children[1] !== list
    ) {
      return false
    }
    const callee = this.unit.program.nodeCallees[call.id]
    const g: FunctionFacts | null = callee === null ? null : this.facts.get(callee.name)
    return (
      g !== null &&
      g.fillsParam >= 0 &&
      g.fillsParam < list.children.length &&
      list.children[g.fillsParam] === node
    )
  }

  /**
   * Parameter `v` of a plain function, not a lifted arrow, which may be
   * called where no analysis sees the call: the body does nothing with it but
   * pass it where a callee fills and read its length.
   */
  forwardsFill(v: Local): boolean {
    const body = this.sig.body()
    if (this.sig.lifted || this.sig.role !== ROLE_FUNCTION || body === null) {
      return false
    }
    const refs: Node[] = []
    identRefs(this.unit.program, body, v, refs)
    for (const ref of refs) {
      const access = this.unit.parents.parentOf(ref)
      const length =
        access !== null &&
        access.kind === NodeKind.Member &&
        access.children[0] === ref &&
        access.text === "length"
      if (!length && !this.isFillArgument(ref)) {
        return false
      }
    }
    return true
  }

  /**
   * Fresh array `v` is only filled, tested, returned and passed where a
   * callee fills, and no arrow names it, whose uses the collection skips.
   */
  onlyFilled(v: Local): boolean {
    const body = this.sig.body()
    if (body === null || this.table.stripNull(this.table.refOf(v.type)) !== T_STRING) {
      return false
    }
    const refs: Node[] = []
    identRefs(this.unit.program, body, v, refs)
    if (refs.length !== this.refsOf(v).length) {
      return false
    }
    for (const ref of refs) {
      if (!this.isCarrierUse(ref) && !this.isFillArgument(ref)) {
        return false
      }
    }
    return true
  }

  /** `ref` is `xs[i] = v`, `xs.push(v)`, `xs.length`, a tested `xs[i]`, or `return xs`, and nothing else. */
  isCarrierUse(ref: Node): boolean {
    const program = this.unit.program
    const access = this.unit.parents.parentOf(ref)
    if (access === null) {
      return false
    }
    if (access.kind === NodeKind.Index && access.children[0] === ref) {
      const above = this.unit.parents.parentOf(access)
      if (
        above !== null &&
        above.kind === NodeKind.Binary &&
        above.children[0] === access &&
        isAssignmentOperator(above.text)
      ) {
        // A compound store reads the element it replaces.
        return above.text === "="
      }
      return classifyUse(this.unit, this.table, access).kind === USE_NONE
    }
    if (access.kind === NodeKind.Member && access.children[0] === ref) {
      const above = this.unit.parents.parentOf(access)
      if (above !== null && above.kind === NodeKind.Call && above.children[0] === access) {
        return isPushCall(program, this.table, above)
      }
      // An assignment to `length` is refused for every array, so this is a read.
      return access.text === "length"
    }
    let node = ref
    let parent: Node | null = access
    while (parent !== null && parent.kind === NodeKind.Paren) {
      node = parent
      parent = this.unit.parents.parentOf(node)
    }
    return (
      parent !== null &&
      (parent.kind === NodeKind.Return ||
        ((parent.kind === NodeKind.FunctionDecl || parent.kind === NodeKind.Arrow) &&
          parent.children[3] === node))
    )
  }

  /**
   * In a listing (`this.listing`), `expr` is an array whose elements may be
   * new, and the use in front of it could hand one on where the walk does not
   * follow: an argument (the callee may keep or return an element it reads),
   * `pop`, or anything else but `.length`, `join`, `indexOf`, `includes` and
   * `push`. An element read, a `for...of`, a local and a `return` are followed
   * already.
   */
  handsOutElements(expr: Node): boolean {
    const program = this.unit.program
    const type = program.nodeTypes[expr.id]
    if (type < 0 || !this.table.isArray(this.table.stripNull(type))) {
      return false
    }
    let node = expr
    let access = this.unit.parents.parentOf(node)
    while (access !== null && access.kind === NodeKind.Paren) {
      node = access
      access = this.unit.parents.parentOf(node)
    }
    if (access === null || access.kind !== NodeKind.Member || access.children[0] !== node) {
      return true
    }
    const above = this.unit.parents.parentOf(access)
    if (above !== null && above.kind === NodeKind.Call && above.children[0] === access) {
      const method = arrayMethodName(program, this.table, above)
      return method !== "join" && method !== "indexOf" && method !== "includes" && method !== "push"
    }
    return access.text !== "length"
  }

  /**
   * The use is an argument to a parameter whose callee proved it keeps no
   * element of it (`elementsFree`), so the listing is not handed on there;
   * whether the callee keeps the array itself is `calleeCaptures`'s answer.
   */
  passesToFreeElements(found: ParamUse): boolean {
    const callee = found.callee
    return found.kind === USE_ARGUMENT && callee !== null && this.elementsFreeAt(callee, found.index)
  }

  /** Whether `callee` proved it keeps no element of its parameter `index` (`elementsFree`). */
  elementsFreeAt(callee: FunctionSig, index: i32): boolean {
    const g = this.facts.get(callee.name)
    if (g === null || index < 0 || index >= g.paramNames.length) {
      return false
    }
    const pointer = g.pointerParam(g.paramNames[index])
    return pointer !== null && pointer.elementsFree
  }

  memoised(v: Local): Outcome | null {
    let i = 0
    while (i < this.outcomeLocals.length) {
      if (this.outcomeLocals[i] === v) {
        return this.outcomeValues[i]
      }
      i = i + 1
    }
    return null
  }

  localOutcome(v: Local, visiting: Local[]): Outcome {
    const known = this.memoised(v)
    if (known !== null) {
      return known
    }
    // What the arrows that capture it do with it (`captureOutcome`), joined
    // with its other uses below. A capture with no target is an escape.
    let captures: Outcome | null = new Outcome(FLOW_LOCAL, true, false)
    if (this.isCaptured(v)) {
      captures = this.captureOutcome(v)
    }
    if (captures === null) {
      return new Outcome(FLOW_LEAKS, false, true)
    }
    const depth = toI32(visiting.length)
    for (let i = 0; i < visiting.length; i++) {
      if (visiting[i] === v) {
        // `x = f(x)` comes back here. The re-entry adds nothing: the walk that
        // entered `v` joins every use of it, so the local the walk began with
        // has them all. A cycle of plain assignments is `useOutcome`'s to refuse.
        this.reliedOn = Math.min(this.reliedOn, i)
        return new Outcome(FLOW_LOCAL, true, false)
      }
    }
    visiting.push(v)
    this.assignedPath.push(v)
    const outer = this.reliedOn
    this.reliedOn = depth
    let flow = captures.flow
    let stable = captures.stable
    let settled = captures.settled
    let escapes = captures.escapes
    for (const ref of this.refsOf(v)) {
      const parent = this.unit.parents.parentOf(ref)
      if (
        parent !== null &&
        parent.kind === NodeKind.Binary &&
        parent.children[0] === ref &&
        isAssignmentOperator(parent.text)
      ) {
        // `x = other`: the object is no longer named by `x`, and the stack
        // rule wants a fixed binding.
        stable = false
        continue
      }
      const step = this.valueOutcome(ref, visiting)
      flow = worse(flow, step.flow)
      stable = stable && step.stable
      settled = settled && step.settled
      escapes = escapes || step.escapes
    }
    const outcome = new Outcome(flow, stable, escapes)
    outcome.settled = settled
    // One that came back to a local entered before `v` lacks that local's uses,
    // so it holds inside this walk and is not remembered.
    if (this.reliedOn >= depth) {
      this.outcomeLocals.push(v)
      this.outcomeValues.push(outcome)
    }
    this.reliedOn = Math.min(outer, this.reliedOn)
    this.assignedPath.pop()
    return outcome
  }

  valueOutcome(expr: Node, visiting: Local[]): Outcome {
    const target = this.flowTarget(expr)
    if (target.isReturn) {
      // WP17: `return r` on a by-value `Result` copies the two live words into
      // the return register; the object itself does not leave the frame, so it
      // is as local as one that is never returned at all. A by-value one
      // handed through under a new error type is rebuilt (`retypeOkResult`).
      const copied =
        this.returnsByValueResult || this.table.resultByValue(this.unit.program.nodeTypes[expr.id])
      return new Outcome(copied ? FLOW_LOCAL : FLOW_RETURNED, true, false)
    }
    const local = target.local
    if (local !== null) {
      return this.localOutcome(local, visiting)
    }
    // A listing's element is followed out of the listing, so it is the
    // element's use that decides (`holder.name = names[0]` stores it), and
    // so is a payload's (`names.push(r.value)` keeps it).
    const used = target.used
    return this.useOutcome((this.listing || this.carriesPayload) && used !== null ? used : expr, visiting)
  }

  /**
   * The `string[]` parameters this function keeps no element of
   * (`freeElementParams`). Each reference to the parameter is read as a
   * listing's would be (`this.listing`): an element read out of it, a
   * `for...of` variable and an alias are followed to their uses, and the
   * parameter is free only when every use is `local` and nothing escapes. A
   * store into a field, a global or another array, a `return`, a `new`, an
   * argument to a callee that is not itself proved free (`passesToFreeElements`,
   * settled by the fixpoint in `analyzeFunctions`), and any other method all
   * keep it. `analyzeEscapes` asks only of a body that writes no arrow or
   * nested function, whose captures the walk does not follow, and of a lifted
   * arrow only about its captures, from `from` on.
   *
   * Only `string[]`: an element of a `string[][]` is an array whose own
   * strings this walk does not follow, so that parameter keeps the
   * conservative answer.
   */
  decideElementParams(body: Node, from: i32): void {
    const program = this.unit.program
    let i = from
    while (i < this.sig.paramNames.length && i < this.sig.paramTypes.length) {
      const type = this.table.stripNull(this.sig.paramTypes[i])
      if (
        type >= 0 &&
        this.table.isArray(type) &&
        this.table.stripNull(this.table.refOf(type)) === T_STRING
      ) {
        const refs: Node[] = []
        paramRefs(program, body, this.sig.paramNames[i], refs)
        if (this.elementsStay(refs)) {
          this.result.freeElementParams.push(this.sig.paramNames[i])
        }
      }
      i = i + 1
    }
  }

  /**
   * Every one of `refs` is a `local` use under the listing rule. The walk is
   * a question, not a decision, so what it records on the result as it goes
   * (`storedIntoReturnedArray`, `storedIntoChunkDst`) is put back after it.
   */
  elementsStay(refs: Node[]): boolean {
    const memoLocals = this.outcomeLocals
    const memoValues = this.outcomeValues
    const carriedStores = this.result.carriedStores
    const carriers = this.result.carriers
    const returnsFreshElements = this.result.returnsFreshElements
    const fillsParam = this.result.fillsParam
    this.outcomeLocals = []
    this.outcomeValues = []
    this.result.carriedStores = []
    this.result.carriers = []
    this.listing = true
    let stays = true
    let k = 0
    while (stays && k < refs.length) {
      const ref = refs[k]
      const parent = this.unit.parents.parentOf(ref)
      const rebinds =
        parent !== null &&
        parent.kind === NodeKind.Binary &&
        parent.children[0] === ref &&
        isAssignmentOperator(parent.text)
      if (!rebinds) {
        const fresh: Local[] = []
        const step = this.valueOutcome(ref, fresh)
        stays = step.flow === FLOW_LOCAL && !step.escapes
      }
      k = k + 1
    }
    this.listing = false
    this.outcomeLocals = memoLocals
    this.outcomeValues = memoValues
    this.result.carriedStores = carriedStores
    this.result.carriers = carriers
    this.result.returnsFreshElements = returnsFreshElements
    this.result.fillsParam = fillsParam
    return stays
  }

  // ---- Decisions ----------------------------------------------------------------------

  /** `Ok(v)`, `Err(e)`, or a call answering a by-value `Result`. */
  isResultSite(node: Node): boolean {
    if (node.kind !== NodeKind.Call) {
      return false
    }
    const program = this.unit.program
    const callee = program.nodeCallees[node.id]
    if (callee !== null) {
      return this.table.passesResultByValue(callee.returnType, callee.resultAbi(this.table))
    }
    return isResultConstructorCall(program, this.table, node)
  }

  /**
   * Whether `node`, returned, makes this function's `Result` payload fresh:
   * it returns a `Result`, and `node` is a payload call or an allocation that
   * is not itself a `Result` object (`Ok(...)`, a call answering one).
   */
  returnsFreshPayloadVia(node: Node): boolean {
    if (!this.table.isResult(this.table.stripNull(this.sig.returnType))) {
      return false
    }
    if (this.carriesPayload) {
      return true
    }
    const type = this.unit.program.nodeTypes[node.id]
    return !(type >= 0 && this.table.isResult(this.table.stripNull(type)))
  }

  /** Whether `node` can run more than once a call: a loop of this function encloses it. */
  inLoop(node: Node): boolean {
    let at = this.unit.parents.parentOf(node)
    while (at !== null && at.kind !== NodeKind.Arrow && at.kind !== NodeKind.FunctionDecl) {
      if (isLoopKind(at)) {
        return true
      }
      at = this.unit.parents.parentOf(at)
    }
    return false
  }

  /**
   * `site` is the initializer of a local whose every use reads a scalar through
   * it (`e.type`, `e.key.code`, `e.buf.value[0]`), so nothing keeps the address
   * of the member a C tagged union's read copied. Any other use of the local or
   * of the member answers false.
   */
  readsOnlyScalars(site: Node): boolean {
    const holder = this.unit.parents.parentOf(site)
    if (holder === null || holder.kind !== NodeKind.VarDecl) {
      return false
    }
    const local = this.unit.program.nodeLocals[holder.id]
    if (local === null || this.isCaptured(local)) {
      return false
    }
    for (const ref of this.refsOf(local)) {
      let node = ref
      let parent = this.unit.parents.parentOf(node)
      while (
        parent !== null &&
        (parent.kind === NodeKind.Member || parent.kind === NodeKind.Index) &&
        parent.children[0] === node
      ) {
        node = parent
        parent = this.unit.parents.parentOf(node)
      }
      // The target of an assignment to the local has no type of its own.
      const read = this.unit.program.nodeTypes[node.id]
      if (read < 0) {
        return false
      }
      const type = this.table.stripNull(read)
      const enumerated = this.table.isEnum(type) || this.table.isEnumMemberType(type)
      if (!enumerated && !isNumeric(type) && type !== T_CPTR) {
        return false
      }
    }
    return true
  }

  decide(): void {
    for (const site of this.sites) {
      const fresh: Local[] = []
      // A listing's outcomes, and a payload site's, are kept apart from every
      // other site's: the ordinary memo is set aside while it is decided, and
      // comes back after.
      const memoLocals = this.outcomeLocals
      const memoValues = this.outcomeValues
      this.listing = isListingCall(this.unit.program, this.facts, site.node)
      this.carriesPayload = isPayloadCall(this.unit.program, this.table, this.facts, site.node)
      if (this.listing || this.carriesPayload) {
        this.outcomeLocals = []
        this.outcomeValues = []
      }
      const outcome = this.valueOutcome(site.node, fresh)
      // A listing returned on is this function's own: its callers follow it
      // too. An element of one returned alone is a fresh string like any other.
      if (
        this.listing &&
        outcome.flow === FLOW_RETURNED &&
        this.table.isArray(this.table.stripNull(this.sig.returnType))
      ) {
        this.result.returnsFreshElements = true
      }
      // A payload call returned on, or an allocation returned inside the
      // `Result` (`Ok(a + b)`), is a fresh payload its callers follow too. A
      // `Result` call that carries none returned on hands back no new memory
      // but its own object, which the caller's site is.
      if (outcome.flow === FLOW_RETURNED && this.returnsFreshPayloadVia(site.node)) {
        this.result.returnsFreshPayload = true
      }
      this.listing = false
      this.carriesPayload = false
      this.outcomeLocals = memoLocals
      this.outcomeValues = memoValues
      let flow = outcome.flow
      let escapes = outcome.escapes
      // A `new` object is also handed to its constructor as `this`; a
      // constructor that captures it makes the object escape however the
      // local is used afterwards.
      if (site.node.kind === NodeKind.New) {
        const ctor = constructorOf(this.unit.program, this.table, intrinsicType(this.unit.program, site.node))
        if (ctor !== null && this.calleeCaptures(ctor, 0)) {
          flow = FLOW_LEAKS
          // The constructor stored `this` somewhere the caller may reach.
          escapes = true
        }
        // A class with no constructor runs its initializers here: one that
        // allocates stores into the object what `analyzeEscapes` charges a
        // constructor for, and a field read (`o.child`) hands it on unseen,
        // so it leaks and escapes as the constructor's would.
        if (ctor === null && this.initializerAllocates(site.node)) {
          flow = FLOW_LEAKS
          escapes = true
        }
      }
      // A read of a C tagged union allocates the member as well as the object
      // that points at it, and the walk follows only the object: a member read
      // out of it (`return event.data.scalar`) is not seen to leave.
      const union = taggedMember(this.unit.program, this.table, site.node)
      if (
        union !== null &&
        union.tagged.some((member) => member.nested !== null) &&
        !this.readsOnlyScalars(site.node)
      ) {
        flow = FLOW_LEAKS
        escapes = true
      }
      if (escapes) {
        this.result.noteEscape(site.node)
      }
      if (site.callee.length > 0) {
        this.result.callSites.push(new CallSite(site.callee, flow, escapes, site.node))
        continue
      }
      if (site.stackable && this.opts.stackAlloc && flow === FLOW_LOCAL && outcome.stable) {
        this.result.stackSites[site.node.id] = true
        continue
      }
      if (
        site.stackable &&
        this.opts.stackAlloc &&
        flow === FLOW_LOCAL &&
        !escapes &&
        outcome.settled &&
        this.isResultSite(site.node) &&
        !this.inLoop(site.node)
      ) {
        this.result.stackSites[site.node.id] = true
        continue
      }
      this.result.arenaNodes.push(site.node)
      this.result.arenaFlows.push(flow)
      if (flow === FLOW_LOCAL) {
        this.result.directArena = true
      } else if (flow === FLOW_RETURNED) {
        this.result.returnsAllocation = true
      } else {
        this.result.allocLeaks = true
      }
    }

    this.decideFills()

    // WP17: the same decision for each by-value `Result` parameter. A
    // parameter never referenced has no refs and therefore no way to escape,
    // so its object stays an alloca (and the unpack is dead code the optimiser
    // removes).
    let p = 0
    while (p < this.sig.paramNames.length) {
      if (this.table.passesResultByValue(this.sig.paramTypes[p], this.sig.resultAbi(this.table))) {
        const name = this.sig.paramNames[p]
        const v = this.paramLocal(name)
        let flow = FLOW_LOCAL
        let stable = true
        if (v !== null) {
          const fresh: Local[] = []
          const outcome = this.localOutcome(v, fresh)
          flow = outcome.flow
          stable = outcome.stable
          if (outcome.escapes) {
            this.result.noteEscape(this.refsOf(v)[0])
          }
        }
        if (this.opts.stackAlloc && flow === FLOW_LOCAL && stable) {
          this.result.stackParams.add(name)
        } else if (flow === FLOW_LOCAL) {
          this.result.directArena = true
        } else {
          this.result.allocLeaks = true
        }
      }
      p = p + 1
    }

    // Locals that hold nothing but a stack object: their initializer is a
    // stack site or such a local, and they are never reassigned. Source order
    // is declaration order, so an alias sees its source decided first.
    for (const decl of this.declarations) {
      const v = this.unit.program.nodeLocals[decl.id]
      if (v === null || decl.children[2].kind === NodeKind.Empty) {
        continue
      }
      const init = unwrapParens(decl.children[2])
      let holds = this.result.stackSites[init.id]
      if (!holds && init.kind === NodeKind.Ident) {
        const alias = this.unit.program.nodeLocals[init.id]
        holds = alias !== null && this.holdsStackObject(alias)
      }
      const visiting: Local[] = []
      if (holds && this.localOutcome(v, visiting).stable) {
        this.result.stackLocals.push(v)
      }
    }

    // `xs.push(v)`: growth memory belongs to `xs`. Fine when `xs` is a local
    // allocation of this function that flows `local` (the growth dies with
    // it); a leak otherwise (a parameter, a field, an element, a returned array).
    for (let k = 0; k < this.pushes.length; k++) {
      const push = this.pushes[k]
      const receiver = unwrapParens(this.pushReceivers[k])
      let v: Local | null = null
      if (receiver.kind === NodeKind.Ident) {
        v = this.unit.program.nodeLocals[receiver.id]
      }
      let owned = false
      // Someone else's array: the growth lives as long as that array does.
      let growth = FLOW_LEAKS
      // WP9: the growth is reachable exactly where the array it belongs to is.
      // An array this function allocated and only keeps or returns takes its
      // growth with it; anyone else's array leaves it reachable by the caller.
      let escapes = true
      const asked: Local[] = []
      if (v !== null && this.ownsArray(v, asked)) {
        const visiting: Local[] = []
        const outcome = this.localOutcome(v, visiting)
        owned = outcome.flow === FLOW_LOCAL
        growth = outcome.flow
        escapes = outcome.escapes
      }
      if (escapes) {
        this.result.noteEscape(push)
      }
      this.result.arenaNodes.push(push)
      this.result.arenaFlows.push(growth)
      if (owned) {
        this.result.directArena = true
      } else {
        this.result.allocLeaks = true
      }
    }
    if (this.logsNumbers) {
      this.result.directArena = true
    }
  }

  holdsStackObject(local: Local): boolean {
    for (const candidate of this.result.stackLocals) {
      if (candidate === local) {
        return true
      }
    }
    return false
  }

  /**
   * Whether every array `v` can name is one this function allocated: what
   * initialised it and, for a `let`, everything assigned to it since. False
   * whenever that cannot be told, which takes the array for the caller's.
   *
   * `visiting` holds the locals being asked about: `a = b; b = a` comes back
   * to one, and the way back brings no array the rest of the walk has not seen.
   *
   * The checker refuses an arrow that assigns a captured `let`. Should it
   * accept one, `refsOf` might miss the assignment, so a captured `let` is
   * taken for the caller's.
   */
  ownsArray(v: Local, visiting: Local[]): boolean {
    if (v.storage !== STORAGE_LOCAL) {
      return false
    }
    if (holdsLocal(visiting, v)) {
      return true
    }
    const decl = this.declarationOf(v)
    if (decl === null || (v.mutable && this.isCaptured(v))) {
      return false
    }
    visiting.push(v)
    if (!this.ownsValue(decl.children[2], visiting)) {
      return false
    }
    if (!v.mutable) {
      return true
    }
    for (const ref of this.refsOf(v)) {
      const parent = this.unit.parents.parentOf(ref)
      if (
        parent !== null &&
        isAssignmentTarget(parent, ref) &&
        !this.ownsValue(parent.children[1], visiting)
      ) {
        return false
      }
    }
    return true
  }

  /** `ownsArray` for the value of `expr`. */
  ownsValue(expr: Node, visiting: Local[]): boolean {
    const program = this.unit.program
    const e = unwrapParens(expr)
    if (e.kind === NodeKind.Ident) {
      const local = program.nodeLocals[e.id]
      return local !== null && this.ownsArray(local, visiting)
    }
    const callee: FunctionSig | null = e.kind === NodeKind.Call ? program.nodeCallees[e.id] : null
    if (callee !== null) {
      return this.answersOwn(e, callee, visiting)
    }
    for (const site of this.sites) {
      if (site.node === e) {
        return true
      }
    }
    return false
  }

  /**
   * Whether the array `call` answers is this function's: one `callee`
   * allocated, or one of its arguments that is this function's already. An
   * answer that may be older than the call (`answersOlder`) is judged by the
   * older memory the callee can reach. A root (`Options.holdsRoots`), a capture
   * and `process.argv` are reached without being handed over. Of what it is
   * handed, a helper may answer its argument, or a field of it, or store the
   * array it answers there, which a parameter that does not outlive the call
   * does not rule out.
   *
   * An `import function` answers no array the checker accepts, so
   * `callee.foreign()` only makes sure that one which did would be kept.
   */
  answersOwn(call: Node, callee: FunctionSig, visiting: Local[]): boolean {
    const g = this.facts.get(callee.name)
    // `m.get(k)` is recorded as a call of `probe`, whose number says nothing of
    // the array the map holds.
    if (g === null || callee.foreign() || !this.table.isArray(this.table.stripNull(callee.returnType))) {
      return false
    }
    // A callee that also keeps such an array, in a field or a root, is not ruled
    // out here: it leaks what it allocates, and the round after this one gives
    // no scope to a caller of a function that does.
    if (!g.answersOlder) {
      return true
    }
    if (this.opts.holdsRoots || g.handsArgv || !capturesNoMemory(this.table, callee)) {
      return false
    }
    let at = 0
    // An array's method that is written in Nish, as `sort` is, was checked as a
    // call of a plain function whose first argument is the array.
    if (callee.owner !== null) {
      const receiver = methodReceiver(call)
      if (receiver === null || !this.handsNothingOlder(receiver, g, at, visiting)) {
        return false
      }
      at = 1
    }
    for (const arg of call.children[1].children) {
      if (!this.handsNothingOlder(arg, g, at, visiting)) {
        return false
      }
      at = at + 1
    }
    return true
  }

  /** A callee handed `arg` as its parameter `at` can neither answer older memory through it nor keep its answer in it. */
  handsNothingOlder(arg: Node, g: FunctionFacts, at: i32, visiting: Local[]): boolean {
    const program = this.unit.program
    const e = unwrapParens(arg)
    const type = program.nodeTypes[e.id]
    if (e.kind === NodeKind.Null || holdsNoMemory(this.table, type)) {
      return true
    }
    // A function answers what it captured, so one is harmless only when it is
    // written here and captures plain values.
    const named = program.nodeFnRefs[e.id]
    const lifted = named === null && e.kind === NodeKind.Arrow ? program.nodeCallees[e.id] : named
    if (lifted !== null) {
      return capturesNoMemory(this.table, lifted)
    }
    const array = this.table.stripNull(type)
    return (
      this.table.isArray(array) &&
      holdsNoMemory(this.table, this.table.refOf(array)) &&
      (!outlivesCall(g, at) || this.ownsValue(e, visiting))
    )
  }

  declarationOf(v: Local): Node | null {
    for (const decl of this.declarations) {
      const declared = this.unit.program.nodeLocals[decl.id]
      if (declared !== null && declared === v) {
        return decl
      }
    }
    return null
  }
}

/**
 * WP9: may the caller reclaim the arena around a call to `callee`?
 *
 * The proof has two parts, and both are needed:
 *
 *  - **The callee's garbage is garbage.** `allocEscapes` is false, so nothing
 *    the callee allocated is reachable from anywhere the caller can see except
 *    through the value it returned. The caller holds no other pointer into the
 *    call, because a return value is the only thing a call hands back.
 *  - **The kept value can be moved.** Only a plain `string` qualifies: it is one
 *    flat block with no interior pointers, so relocating its bytes relocates the
 *    whole value. An array header points at a separate data block, a struct or a
 *    `Result` may hold pointers into other blocks, and `string | null` may be
 *    null, so none of them is moved.
 *
 * `allocates` is not part of the proof, only of the profit: a callee that never
 * bumps the arena has nothing to reclaim, so the pair of calls is skipped.
 */
export const reclaimsReturnedString = (callee: FunctionSig, facts: FactsTable): boolean => {
  // WP27 S3.2: a `declare function`'s copy is the caller's own allocation, the
  // last one the call makes, so there is nothing under it to reclaim.
  if (callee.returnType !== T_STRING || callee.foreign() || facts.noElision) {
    return false
  }
  const g = facts.get(callee.name)
  return g !== null && g.allocates && !g.allocEscapes && g.fillsParam < 0
}

/**
 * WP6: is this call the last thing its function does?
 *
 * Two lowerings read the answer, and both need the same proof:
 *
 *  - the call is marked `tail`, which tells LLVM the callee cannot reach this
 *    frame's stack slots, so the frame may be popped before the jump — that is
 *    what gives a tail recursion constant stack in *every* profile, including
 *    `--profile debug`, where no optimiser runs at all;
 *  - a function with an automatic arena scope releases *before* the call
 *    rather than after it, so that `@nish_arena_release` does not sit between
 *    the call and the `ret` (`emitScopeExit` in the return emitter is what
 *    would otherwise put it there, and work after a call is what stops the
 *    call being last).
 *
 * The proof:
 *
 *  - **The callee holds no pointer into this frame.** Every argument is a
 *    scalar — a number, a `bool` or an `enum` — so there is nothing for the
 *    call to dereference: not a stack slot the `tail` marker promises the
 *    callee cannot see, and not arena memory above the mark the release
 *    reclaims. This is what refuses the shape that looks most like it should
 *    qualify, `return step(n - 1, acc + piece)` with a `string` accumulator:
 *    that argument *is* memory above the mark.
 *  - **Every argument is written down.** A method's receiver is a parameter
 *    that the argument list does not carry, and it is a pointer by
 *    construction, so a signature with more parameters than arguments is one
 *    whose first argument was never looked at. Comparing the two counts is how
 *    that is refused rather than assumed.
 *  - **The caller holds nothing either.** The call is the whole of a `return`,
 *    which is the return emitter's to know and is why it is told rather than
 *    looked up: no local of this frame is read after it, and the value it
 *    answers is the callee's own, allocated above the mark a release restored.
 *  - **Nothing observes the bump position in between.** This one is the
 *    scope's alone: a callee that *reads* the
 *    position — `Arena.mark`, `Arena.used` — would answer a smaller number
 *    than it does today. `readsArenaState` is that fact, propagated over the
 *    call graph like the other one, and it is what keeps the sink invisible to
 *    a program rather than merely harmless. A function with no scope releases
 *    nothing, so it asks nothing of its callee here.
 *
 * The two brackets that also emit work after a call are excluded rather than
 * relied upon to be absent: a packed `Result` is unpacked into an object
 * afterwards (WP17), and a reclaimed string is handed to `nish_arena_keep`
 * (WP9, `reclaimsReturnedString`). Neither can co-occur with a scope that
 * reaches this far, but the marker is not the scope's: without them both
 * lowerings would be claiming a last instruction that is not last.
 */
export const marksTailCall = (
  table: TypeTable,
  caller: FunctionFacts,
  callee: FunctionSig,
  argTypes: i32[],
  facts: FactsTable
): boolean => {
  if (
    table.passesResultByValue(callee.returnType, callee.resultAbi(table)) ||
    reclaimsReturnedString(callee, facts)
  ) {
    return false
  }
  if (argTypes.length > callee.paramTypes.length) {
    return false
  }
  // A parameter the call leaves out passes its default, a constant or an
  // earlier argument, which is as much a scalar as the parameter's type.
  for (let k = argTypes.length; k < callee.paramTypes.length; k = k + 1) {
    if (callee.defaultOf(k) === null || !isScalarArgument(table, callee.paramTypes[k])) {
      return false
    }
  }
  for (const type of argTypes) {
    if (!isScalarArgument(table, type)) {
      return false
    }
  }
  const g = facts.get(callee.name)
  if (g === null) {
    return false
  }
  return !caller.arenaScope || !g.readsArenaState
}

/**
 * A value that cannot name this frame's memory, so neither a release below it
 * nor a popped frame leaves the callee holding anything. The list names what
 * is allowed rather than what is not, for the reason `isPointerParam` in
 * attributes.ts does: the next pointer-shaped type has to be admitted by
 * someone on purpose.
 */
export const isScalarArgument = (table: TypeTable, type: i32): boolean =>
  isNumeric(type) || type === T_BOOL || table.enumBase(type) >= 0 || table.isHostHandle(type)

/**
 * Whether a value of `type` holds no memory: a number, a ranged integer, a
 * `boolean`, an enum or a string, or any of them through `| null` or the
 * `| undefined` a `get` answers. A type the checker did not record may hold
 * anything.
 */
export const holdsNoMemory = (table: TypeTable, type: i32): boolean => {
  if (type < 0) {
    return false
  }
  let t = table.stripNull(type)
  if (table.isMaybe(t)) {
    t = table.stripNull(table.refOf(t))
  }
  return t === T_STRING || table.isRanged(t) || isScalarArgument(table, t)
}

/** Whether everything `sig` captured holds no memory, so that calling it hands nothing over. */
const capturesNoMemory = (table: TypeTable, sig: FunctionSig): boolean =>
  sig.captures.every((v: Local): boolean => holdsNoMemory(table, v.type))

/**
 * Whether nothing that existed before a call to `sig` can be made to hold a
 * pointer while it runs: every parameter, `this` included, is a scalar, a
 * string, or an object whose every field is a number, a boolean or an enum.
 *
 * This is the half of `FunctionFacts.contained` that needs no escape analysis
 * at all, and the argument is about where a pointer could be written rather
 * than about what the body does:
 *
 *  - **Memory older than the call is reachable only from the parameters.** The
 *    one mutable global is module storage, whose elements are pointer-free
 *    unless it is root storage (WP55), and a program that declares any is
 *    never asked this (`Options.holdsRoots`);
 *    every other module constant is a scalar or a string, and a class has no
 *    `static` member. `process.argv` is reached without being handed over
 *    too, so the reader of `contained` asks `FunctionFacts.handsArgv`. A
 *    callee can reach no more than it is handed, and that is either one of
 *    these parameters, something reached through them, or memory allocated
 *    during the call. C holds none of them past a call either: the only
 *    pointers this compiler allocated that cross the C boundary are a
 *    `string`'s bytes and a `u8[]`'s data block, each lent to a `declare
 *    function` for the length of that call, and the C function may keep
 *    neither (WP27 S3.1, `docs/wp27-ffi.md` §8b; WP53 B1.2,
 *    `docs/wp53-ffi-buffers-handles.md` §3a). A `u8[]` C writes through is
 *    written by the call, and holds bytes, not pointers.
 *  - **None of that memory has a slot a pointer fits in.** A pointer outlives
 *    a call only by being stored, and a scalar field has no room for one. A
 *    string is immutable. An array is refused even of numbers, because a
 *    `push` that grows it moves its data block into the arena and leaves the
 *    old header pointing at it, and so is every field of an object, array,
 *    string or `Result` type.
 *
 * So everything the call allocates is reachable afterwards only through its
 * return value, whatever its callees do with it, which is the whole of
 * containment. `List.benchmark` in the Are We Fast Yet suite is the shape this
 * is for: it hands three fresh lists to a callee that returns one of them, which
 * the per-value analysis above has to count as a capture.
 */
export const rootsHoldNoPointer = (program: CheckedProgram, table: TypeTable, sig: FunctionSig): boolean => {
  for (const type of sig.paramTypes) {
    if (!holdsNoPointerSlot(program, table, type)) {
      return false
    }
  }
  return true
}

const holdsNoPointerSlot = (program: CheckedProgram, table: TypeTable, type: i32): boolean => {
  if (isScalarArgument(table, type)) {
    return true
  }
  const inner = table.stripNull(type)
  if (inner === T_STRING) {
    return true
  }
  if (!table.isStruct(inner)) {
    return false
  }
  const info = program.structByType(inner)
  if (info === null) {
    return false
  }
  for (const field of info.fields) {
    if (!isScalarArgument(table, field.type)) {
      return false
    }
  }
  return true
}

/** Every identifier under `node` that names `local`, arrow bodies included. */
const identRefs = (program: CheckedProgram, node: Node, local: Local, out: Node[]): void => {
  const named: Local | null = node.kind === NodeKind.Ident ? program.nodeLocals[node.id] : null
  if (named !== null && named === local) {
    out.push(node)
  }
  for (const child of node.children) {
    identRefs(program, child, local, out)
  }
}

/** Every reference to the parameter called `name` in `node`. */
const paramRefs = (program: CheckedProgram, node: Node, name: string, out: Node[]): void => {
  if (node.kind === NodeKind.Ident) {
    const local = program.nodeLocals[node.id]
    if (local !== null && local.storage === STORAGE_PARAM && local.name === name) {
      out.push(node)
    }
  }
  for (const child of node.children) {
    paramRefs(program, child, name, out)
  }
}

/** `node` writes an arrow or a function inside it. */
const namesNestedFunction = (node: Node): boolean => {
  for (const child of node.children) {
    if (child.kind === NodeKind.Arrow || child.kind === NodeKind.FunctionDecl || namesNestedFunction(child)) {
      return true
    }
  }
  return false
}

export const analyzeEscapes = (
  unit: AnalysisUnit,
  table: TypeTable,
  sig: FunctionSig,
  facts: FactsTable,
  opts: Options
): EscapeResult => {
  const analysis = new EscapeAnalysis(
    unit,
    table,
    facts,
    opts,
    unit.program.nodeTypes.length,
    sig,
    table.passesResultByValue(sig.returnType, sig.resultAbi(table))
  )
  const body = sig.body()
  if (body === null) {
    return analysis.result
  }
  analysis.visit(body)
  analysis.decide()
  // The prologue stores the initializers before the body runs
  // (`emitConstructorPrologue`), and the walk above sees only the body. One
  // that allocates is `this.f = []` written first: stored into the object the
  // caller holds, so it leaks and escapes.
  const owner: StructInfo | null = sig.role === ROLE_CONSTRUCTOR ? sig.owner : null
  const initializer: Node | null = owner?.allocatingInitializer() ?? null
  if (initializer !== null) {
    analysis.result.allocLeaks = true
    analysis.result.noteEscape(initializer)
  }
  // An arrow's written parameters keep the conservative answer. Its captures
  // are decided, because the function that wrote the arrow reads each one as
  // an argument to it (`captureTarget`), and a capture this proves nothing
  // about would read as kept anyway.
  if (!sig.lifted && !namesNestedFunction(body)) {
    analysis.decideElementParams(body, 0)
  } else if (sig.lifted && sig.capturesForCall && !namesNestedFunction(body)) {
    analysis.decideElementParams(body, sig.writtenArity())
  }
  return analysis.result
}

// ---- Per-pass arena scopes ----------------------------------------------------------------
//
// The function scope above reclaims what a call allocated when the call
// returns, so a loop that builds and drops a temporary on every pass still
// holds every pass's temporaries until then, and holds them for good when the
// function returns a pointer and gets no scope at all (#216). This brackets
// the pass instead: `nish_arena_mark` at the top of the body, and
// `nish_arena_release` on every edge that leaves it.
//
// **The rule.** Nothing allocated during one pass, by the body or by anything
// it calls, is reachable once the pass is over except through a scalar. The
// ways out of a pass are a local declared outside the body, memory older than
// the pass, and a `return`, and each is closed by one clause:
//
//  - **Memory.** No allocation of the pass is stored into memory at all: no
//    site in the body `escapes` (`escapingNodes`), and no callee lets one out
//    (`allocEscapes`, already propagated over its own callees). This is the
//    fact `FunctionFacts.contained` is built on, and it has the same
//    consequence here: a pointer read back out of memory during the pass was
//    not allocated during it, so reading one is safe to keep. The one read
//    that answers memory it did not load is an inline element (`xs[i]` is the
//    address of a slot), which the classifiers follow as the array itself
//    (`yieldsInteriorPointer`), and `isOld` asks for its array.
//  - **Outer locals.** An assignment in the body to a local declared outside
//    it (a parameter, a `for` initialiser, the variable of the `for...of`
//    being scoped) of a type that can hold a pointer stores a value `isOld`
//    proves predates the pass: a literal, `this`, an outer local, a field or
//    element read, the `const` variable of a nested `for...of` over an old
//    array, a call to a function that allocates nothing and is handed nothing
//    new that it may answer, or a choice between two of those. `s = s + x` is
//    refused, and so is every `+=` on a pointer type. A `push` grows an
//    array's data block in the arena, so it is allowed only onto a `const` the
//    pass itself initialised with a fresh array.
//  - **Return.** A `return` in the body that answers a pointer answers one
//    `isOld` proves, because the release runs before the `ret`. A scalar is
//    computed first and returned after the release; `orReturn` builds a
//    `Result` and is refused.
//  - **Arena control.** A function that calls `Arena.mark` itself takes no
//    per-pass scope: its author is already managing that memory.
//
// **The placement** is the emitter's (`emitPass` in emit.ts): the mark is the
// first instruction of the body, so it dominates every release inside it; a
// `break` or `continue` releases the passes it leaves, a `return` releases the
// outermost scope open (the function's own, or the outermost scoped loop's),
// and the body falling through releases before the back-edge. A `for` loop's
// condition and incrementor run outside the bracket, after the release, and
// can only read outer locals, which hold nothing the release freed.
//
// **Profit**, not proof, is the last clause: the pass must bump the arena
// itself (`arenaNodes`) or call something that leaves memory behind
// (`netAllocates`), or the bracket would be two runtime calls around nothing.

/** Whether `list` holds `local`, by identity. */
export const holdsLocal = (list: Local[], local: Local): boolean => {
  for (const candidate of list) {
    if (candidate === local) {
      return true
    }
  }
  return false
}

/** Why a loop's passes, or a `using a = arena()` block, are not scoped, for the arena-loop diagnostic. */
export enum ScopeBar {
  /** Nothing refused the scope. */
  Nothing = 0,
  /** An allocation of the pass is stored into memory (`at`). */
  LoopStored = 1,
  /** A callee stores an allocation into memory (`name`). */
  LoopCalleeStores = 2,
  /** The pass keeps an allocation in a local declared outside the loop (`at`, `name`). */
  LoopOuterLocal = 3,
  /** The pass grows an array older than itself (`at`, `name`). */
  LoopOuterPush = 4,
  /** The pass returns an allocation (`at`). */
  LoopReturn = 5,
  /** The function takes an `Arena.mark` of its own. */
  LoopControl = 6,
  /** A callee has no facts to read (`name`). */
  LoopUnseen = 7,
  /** A `using a = arena()` block stores what it allocated into a field (`at`). Blocks only, as is the one below. */
  BlockField = 8,
  /** A `using a = arena()` block stores what it allocated into an array element (`at`). */
  BlockElement = 9,
  /**
   * A `using a = arena()` block files a task on a scope declared outside it, or a
   * pass hands one what it allocated (`at`, `name`).
   */
  BlockSpawn = 10,
}

/** The walk over one loop body that decides its `LoopScope`. */
class PassWalk {
  unit: AnalysisUnit
  table: TypeTable
  facts: FactsTable
  scope: LoopScope
  /** The locals the body declares, nested loops' included: a fresh binding every pass. */
  locals: Local[]
  /**
   * The `const` variables of the `for...of` loops nested in the body, and the
   * arrays they walk; then each `const` bound to a `find`, and that call.
   */
  elementLocals: Local[]
  elementSources: Node[]
  /** The body's own locals it binds to a `readdirSync` listing, whose elements are as new as it (CG-5). */
  listingLocals: Local[]
  /** The pass bumps the arena, itself or through a callee that leaves memory behind. */
  allocates: boolean
  /** WP56: the pass calls a function that makes builders. */
  makesBuilders: boolean
  /**
   * The walk is over a `using a = arena()` block rather than a loop's pass
   * (`decideArenaBlock`): the release is the program's, so arena control and
   * a task filed on an outer scope are refused here rather than for the whole
   * function, and the stores the loop rule leaves to `escapingNodes` are named.
   */
  block: boolean
  /** The function returns a `Result` packed into a register (WP17), which a block, or a pass from a register call, may hand back. */
  returnsByValue: boolean
  /**
   * The block's own `using` declarators ahead of its `arena()`: disposed
   * after the arena releases, so as old as the block. A scope declared there
   * joins once the block has released what its tasks were handed.
   */
  outer: Local[]

  constructor(unit: AnalysisUnit, table: TypeTable, facts: FactsTable, scope: LoopScope) {
    this.unit = unit
    this.table = table
    this.facts = facts
    this.scope = scope
    this.locals = []
    this.elementLocals = []
    this.elementSources = []
    this.allocates = false
    this.makesBuilders = false
    this.listingLocals = []
    this.block = false
    this.returnsByValue = false
    this.outer = []
  }

  /** `receiver` is a listing this pass made: the call itself, or one of the body's locals bound to one. */
  isPassListing(receiver: Node): boolean {
    const e = unwrapParens(receiver)
    if (isListingCall(this.unit.program, this.facts, e)) {
      return true
    }
    // A listing's `Result` hands the same array out through `.value` and its
    // methods (#2981), so `names.value[0]` is as new as `names[0]` was.
    if (
      e.kind === NodeKind.Member &&
      e.text === "value" &&
      this.table.isResult(this.unit.program.nodeTypes[e.children[0].id])
    ) {
      return this.isPassListing(e.children[0])
    }
    if (e.kind === NodeKind.Call) {
      const method = resultMethodName(this.unit.program, this.table, e)
      if (method === "unwrapOr" || method === "expect" || method === "orReturn") {
        return this.isPassListing(e.children[0].children[0])
      }
    }
    const local: Local | null = e.kind === NodeKind.Ident ? this.unit.program.nodeLocals[e.id] : null
    return local !== null && holdsLocal(this.listingLocals, local)
  }

  /** Record the first reason, in the order the body is read. */
  refuse(why: ScopeBar, at: Node | null, name: string): void {
    if (this.scope.why === ScopeBar.Nothing) {
      this.scope.why = why
      this.scope.at = at
      this.scope.name = name
    }
  }

  declaredInPass(local: Local): boolean {
    return holdsLocal(this.locals, local) && !holdsLocal(this.outer, local)
  }

  /**
   * A value stored into an array that is returned with it (`carriedStores`)
   * is in memory older than the pass unless the pass declared the array, so
   * it is a store like any other here. Called after `visit`, which records
   * the pass's own locals.
   */
  refuseCarriedStores(f: FunctionFacts, start: i32, end: i32): void {
    let i = 0
    while (i < f.carriedStores.length) {
      const store = f.carriedStores[i]
      if (store.start >= start && store.end <= end && !this.declaredInPass(f.carriers[i])) {
        this.refuse(ScopeBar.LoopStored, store, "")
      }
      i = i + 1
    }
  }

  /**
   * `expr` answers nothing the pass allocated: see the header. Anything not
   * listed is assumed fresh.
   */
  isOld(expr: Node): boolean {
    const program = this.unit.program
    const e = unwrapParens(expr)
    const type = program.nodeTypes[e.id]
    if (type >= 0 && isScalarArgument(this.table, type)) {
      return true
    }
    if (e.kind === NodeKind.Null || e.kind === NodeKind.String || e.kind === NodeKind.This) {
      return true
    }
    if (e.kind === NodeKind.Ident) {
      const local = program.nodeLocals[e.id]
      if (local === null || !this.declaredInPass(local)) {
        return true
      }
      // A `const` element of an array older than the pass is as old as a read of it.
      let i = 0
      while (i < this.elementLocals.length) {
        if (this.elementLocals[i] === local) {
          return this.isOld(this.elementSources[i])
        }
        i = i + 1
      }
      return false
    }
    if (e.kind === NodeKind.Member) {
      if (taggedMember(program, this.table, e) !== null) {
        return false
      }
      return this.holdsLayout(e) ? this.isOld(e.children[0]) : !this.isPassListing(e)
    }
    if (e.kind === NodeKind.Index) {
      // An element of a listing's element (`rows[i][j]`) is as new as the listing.
      const holder = unwrapParens(e.children[0])
      if (this.isPassListing(holder) || (holder.kind === NodeKind.Index && !this.isOld(holder))) {
        return false
      }
      return !storesInlineElements(program, this.table, e.children[0]) || this.isOld(e.children[0])
    }
    if (e.kind === NodeKind.Conditional) {
      return this.isOld(e.children[1]) && this.isOld(e.children[2])
    }
    // WP32: `m.get(k) ?? d` is a value read out of the map, or `d`. A
    // `T | null` on the left is either operand, as a ternary's arms are: a
    // fresh object there is as new as it would be on its own.
    if (e.kind === NodeKind.Binary && e.text === "??") {
      if (!coalescesMaybe(program, this.table, e)) {
        return this.isOld(e.children[0]) && this.isOld(e.children[1])
      }
      return this.isOldMaybe(e.children[0]) && this.isOld(e.children[1])
    }
    // A call that answers a `Result` in a register (WP17) is boxed by this
    // function, in the pass, however little its callee allocates (#899).
    if (e.kind === NodeKind.Call && !this.answersInRegister(e)) {
      const callee = program.nodeCallees[e.id]
      const g: FunctionFacts | null = callee === null ? null : this.facts.get(callee.name)
      return callee !== null && g !== null && !g.allocates && !this.answersNewArgument(e, callee, g)
    }
    return false
  }

  /**
   * `member` is a `declare class` an ordinary object holds. A read of a C
   * tagged union makes both at once, so the held one is as old as its holder.
   */
  holdsLayout(member: Node): boolean {
    const program = this.unit.program
    const held = program.nodeTypes[member.id]
    const info: StructInfo | null = held < 0 ? null : program.structByType(this.table.stripNull(held))
    return info !== null && info.layout
  }

  /**
   * The value a maybe holds is older than the pass. A `get` reads it out of
   * the map. A `find` (WP105) reads it out of an array the pass may have built,
   * so it is as old as that call's answer (`isOld`).
   */
  isOldMaybe(maybe: Node): boolean {
    const e = unwrapParens(maybe)
    if (isFindCall(e)) {
      return this.isOld(e)
    }
    const local: Local | null = e.kind === NodeKind.Ident ? this.unit.program.nodeLocals[e.id] : null
    let i = 0
    while (local !== null && i < this.elementLocals.length) {
      const source = unwrapParens(this.elementSources[i])
      if (this.elementLocals[i] === local && isFindCall(source)) {
        return this.isOld(source)
      }
      i = i + 1
    }
    return true
  }

  /**
   * `call` may answer an argument or a receiver the pass allocated: `callee`
   * lets that parameter outlive the call, which one it returns does.
   */
  answersNewArgument(call: Node, callee: FunctionSig, g: FunctionFacts): boolean {
    const method = callee.owner !== null
    if (method) {
      const receiver = methodReceiver(call)
      if (receiver === null || (outlivesCall(g, 0) && !this.isOld(receiver))) {
        return true
      }
    }
    let at = method ? 1 : 0
    for (const arg of call.children[1].children) {
      if (outlivesCall(g, at) && !this.isOld(arg)) {
        return true
      }
      at = at + 1
    }
    return false
  }

  /** `expr` calls a function that answers a `Result` in a register, which the caller boxes (WP17). */
  answersInRegister(expr: Node): boolean {
    const e = unwrapParens(expr)
    const callee: FunctionSig | null = e.kind === NodeKind.Call ? this.unit.program.nodeCallees[e.id] : null
    return callee !== null && this.table.passesResultByValue(callee.returnType, callee.resultAbi(this.table))
  }

  /** A call of `callee` in the pass, at `node`. */
  visitCallee(callee: FunctionSig, node: Node): void {
    const g = this.facts.get(callee.name)
    if (g === null) {
      this.refuse(ScopeBar.LoopUnseen, node, callee.sourceName)
      return
    }
    if (g.allocEscapes) {
      this.refuse(ScopeBar.LoopCalleeStores, node, callee.sourceName)
    }
    if (g.netAllocates) {
      this.allocates = true
    }
    if (g.makesBuilders) {
      this.makesBuilders = true
    }
    // A task runs, and its answer is stored, when its scope joins: after this
    // block has released, for a scope the block did not declare. A pass may
    // file one on an older scope with what is older than the pass: what the
    // pass allocated would be released before the task reads it. A scope the
    // block's own `using` declares ahead of its last `arena()` joins after
    // that release as well, and is held to the pass's rule.
    if (isSpawnEntry(callee) && node.children[0].kind === NodeKind.Member) {
      const receiver = unwrapParens(node.children[0].children[0])
      const local: Local | null =
        receiver.kind === NodeKind.Ident ? this.unit.program.nodeLocals[receiver.id] : null
      if (local === null || !this.declaredInPass(local)) {
        const args = node.children[1].children
        let handsNew = this.block && (local === null || !holdsLocal(this.outer, local))
        let i = 0
        while (!handsNew && i < args.length) {
          handsNew = !this.isOld(args[i])
          i = i + 1
        }
        if (handsNew) {
          this.refuse(ScopeBar.BlockSpawn, node, receiver.kind === NodeKind.Ident ? receiver.text : "")
        }
      }
    }
  }

  /**
   * `xs.push(v)` grows `xs` in the arena, and `spawnPiped` (or `spawnPipedWithin`) its `stdout` and
   * `stderr`: fine for an array this pass made, a leak into any other.
   */
  visitPush(call: Node, grown: Node): void {
    const program = this.unit.program
    const receiver = unwrapParens(grown)
    const local: Local | null = receiver.kind === NodeKind.Ident ? program.nodeLocals[receiver.id] : null
    if (local !== null && !local.mutable && this.declaredInPass(local) && this.freshArray(local)) {
      return
    }
    this.refuse(ScopeBar.LoopOuterPush, call, receiver.kind === NodeKind.Ident ? receiver.text : "")
  }

  /** The body declares `local` with a fresh array: a literal or `new Array`. */
  freshArray(local: Local): boolean {
    return this.initialiserIsFresh(this.scope.body, local)
  }

  initialiserIsFresh(node: Node, local: Local): boolean {
    const declared: Local | null =
      node.kind === NodeKind.VarDecl ? this.unit.program.nodeLocals[node.id] : null
    if (declared !== null && declared === local) {
      const init = unwrapParens(node.children[2])
      return init.kind === NodeKind.Array || init.kind === NodeKind.New
    }
    for (const child of node.children) {
      if (this.initialiserIsFresh(child, local)) {
        return true
      }
    }
    return false
  }

  /**
   * One walk, in source order, which is also declaration order: a local is
   * recorded as the body's own when its declaration is reached, before any
   * use of it can be.
   */
  visit(node: Node): void {
    const program = this.unit.program
    if (node.kind === NodeKind.Arrow) {
      return
    }
    if (node.kind === NodeKind.VarDecl) {
      const local = program.nodeLocals[node.id]
      if (local !== null) {
        this.locals.push(local)
        if (this.isPassListing(node.children[2])) {
          this.listingLocals.push(local)
        }
        if (isFindCall(unwrapParens(node.children[2]))) {
          this.elementLocals.push(local)
          this.elementSources.push(node.children[2])
        }
      }
    } else if (node.kind === NodeKind.ForOf) {
      const variable = program.nodeLocals[node.children[0].children[0].children[0].id]
      // A string walk's variable is a fresh copy of each code point, not an
      // element of the string, so it is the pass's own allocation.
      if (variable !== null && !variable.mutable && program.nodeTypes[node.children[1].id] !== T_STRING) {
        this.elementLocals.push(variable)
        this.elementSources.push(node.children[1])
      }
    }
    if (node.kind === NodeKind.Call) {
      const callee = program.nodeCallees[node.id]
      if (callee !== null) {
        this.visitCallee(callee, node)
      } else if (isPushCall(program, this.table, node)) {
        this.visitPush(node, node.children[0].children[0])
      } else if (isSpawnPipedArity(builtinNameOf(program, node), node)) {
        this.visitPush(node, node.children[1].children[2])
        this.visitPush(node, node.children[1].children[3])
      } else if (resultMethodName(program, this.table, node) === "orReturn") {
        // A block's release follows the packing of a register `Result`, whose
        // payloads are numbers; a pass's release does not wait for anything.
        if (!this.block || !this.returnsByValue) {
          this.scope.handsBack = true
          this.refuse(ScopeBar.LoopReturn, node, "")
        }
      }
    } else if (node.kind === NodeKind.New) {
      const ctor = constructorOf(program, this.table, intrinsicType(program, node))
      if (ctor !== null) {
        this.visitCallee(ctor, node)
      } else if (noCtorInitializerAllocates(program, this.table, node)) {
        // The initializers' allocation is stored into the object, which a
        // field read (`isOld`) hands out of the pass unseen.
        this.allocates = true
        this.refuse(ScopeBar.LoopStored, node, "")
      }
    } else if (readsTagged(this.unit, this.table, node)) {
      this.allocates = true
    } else if (node.kind === NodeKind.Binary && isAssignmentOperator(node.text)) {
      const target = unwrapParens(node.children[0])
      const local: Local | null = target.kind === NodeKind.Ident ? program.nodeLocals[target.id] : null
      if (
        local !== null &&
        !this.declaredInPass(local) &&
        !isScalarArgument(this.table, local.type) &&
        (node.text !== "=" || !this.isOld(node.children[1]))
      ) {
        this.refuse(ScopeBar.LoopOuterLocal, node, local.name)
      }
      if (local !== null && this.declaredInPass(local) && this.isPassListing(node.children[1])) {
        this.listingLocals.push(local)
      }
      if (this.block && (target.kind === NodeKind.Member || target.kind === NodeKind.Index)) {
        const type = program.nodeTypes[target.id]
        if (
          !(type >= 0 && isScalarArgument(this.table, type)) &&
          (node.text !== "=" || !this.isOld(node.children[1]))
        ) {
          this.refuse(target.kind === NodeKind.Member ? ScopeBar.BlockField : ScopeBar.BlockElement, node, "")
        }
      }
    } else if (node.kind === NodeKind.Return) {
      const value = node.children[0]
      // A block hands back nothing through a `void` call. A function that
      // answers a `Result` in a register packs every `return` value before
      // the release (`emitReturnValue`), whatever its form: `f()`,
      // `c ? f() : g()` or `a ?? f()` from a pass, as from a block. The
      // caller's box `isOld` counts as new is read out before the release.
      const handsNothing = this.returnsByValue || (this.block && program.nodeTypes[value.id] === T_VOID)
      if (value.kind !== NodeKind.Empty && !handsNothing && !this.isOld(value)) {
        this.scope.handsBack = true
        this.refuse(ScopeBar.LoopReturn, node, "")
      }
    }
    for (const child of node.children) {
      this.visit(child)
    }
  }
}

/** The statement a loop runs on every pass. */
const loopBody = (loop: Node): Node => {
  if (loop.kind === NodeKind.While) {
    return loop.children[1]
  }
  if (loop.kind === NodeKind.Do) {
    return loop.children[0]
  }
  return loop.kind === NodeKind.For ? loop.children[3] : loop.children[2]
}

const within = (outer: Node, node: Node): boolean => node.start >= outer.start && node.end <= outer.end

/** A `for`, `for...of`, `while` or `do...while`: a statement that can have a pass scope. */
export const isLoopKind = (node: Node): boolean =>
  node.kind === NodeKind.For ||
  node.kind === NodeKind.ForOf ||
  node.kind === NodeKind.While ||
  node.kind === NodeKind.Do

/**
 * Decide the per-pass scope of every loop in `sig`, into `f.loopScopes`, once
 * the fixpoint and the function scopes are settled. See the header above.
 */
export const decideLoopScopes = (
  unit: AnalysisUnit,
  table: TypeTable,
  sig: FunctionSig,
  f: FunctionFacts,
  facts: FactsTable
): void => {
  const body = sig.body()
  // A function that allocates nothing, itself or through a callee, has no
  // pass to reclaim and no loop the arena-loop diagnostic could name.
  if (body !== null && f.allocates) {
    collectLoopScopes(
      unit,
      table,
      f,
      facts,
      table.passesResultByValue(sig.returnType, sig.resultAbi(table)),
      body
    )
  }
}

/**
 * Every loop under `node`, found through statements alone: a loop is a
 * statement, and an arrow's body is another function's, so no expression can
 * hold one.
 */
const collectLoopScopes = (
  unit: AnalysisUnit,
  table: TypeTable,
  f: FunctionFacts,
  facts: FactsTable,
  returnsByValue: boolean,
  node: Node
): void => {
  const kind = node.kind
  if (isLoopKind(node)) {
    const scope = new LoopScope(node, loopBody(node))
    decidePass(unit, table, f, facts, returnsByValue, scope)
    f.loopScopes.push(scope)
    collectLoopScopes(unit, table, f, facts, returnsByValue, scope.body)
  } else if (
    kind === NodeKind.Block ||
    kind === NodeKind.Labeled ||
    kind === NodeKind.List ||
    kind === NodeKind.Switch ||
    kind === NodeKind.Case ||
    kind === NodeKind.Default
  ) {
    for (const child of node.children) {
      collectLoopScopes(unit, table, f, facts, returnsByValue, child)
    }
  } else if (kind === NodeKind.If) {
    collectLoopScopes(unit, table, f, facts, returnsByValue, node.children[1])
    collectLoopScopes(unit, table, f, facts, returnsByValue, node.children[2])
  }
}

const decidePass = (
  unit: AnalysisUnit,
  table: TypeTable,
  f: FunctionFacts,
  facts: FactsTable,
  returnsByValue: boolean,
  scope: LoopScope
): void => {
  const walk = new PassWalk(unit, table, facts, scope)
  walk.returnsByValue = returnsByValue
  if (f.managesArena) {
    walk.refuse(ScopeBar.LoopControl, null, "")
    return
  }
  const body = scope.body
  for (const node of f.escapingNodes) {
    if (within(body, node)) {
      walk.refuse(ScopeBar.LoopStored, node, "")
    }
  }
  for (const node of f.arenaNodes) {
    if (within(body, node)) {
      walk.allocates = true
    }
  }
  walk.visit(body)
  walk.refuseCarriedStores(f, body.start, body.end)
  scope.allocates = walk.allocates
  scope.makesBuilders = walk.makesBuilders
  scope.scoped = scope.why === ScopeBar.Nothing && walk.allocates
}

/**
 * Whether `body` allocates, read off the facts without the walk: an
 * allocation of the function's own inside it, or a call inside it to a
 * function that leaves memory behind, whatever the call answers. What
 * `--explain-memory` asks of a pass the scope decision refused before its
 * walk (`ScopeBar.LoopControl`, `--no-elision`) or never reached, and of a loop's
 * condition and update.
 */
const passCallsAllocate = (
  unit: AnalysisUnit,
  table: TypeTable,
  f: FunctionFacts,
  facts: FactsTable,
  body: Node
): boolean => {
  for (const node of f.arenaNodes) {
    if (within(body, node)) {
      return true
    }
  }
  return callsLeaveMemory(unit.program, table, facts, body)
}

/**
 * Whether `node` itself calls a function that leaves memory behind: a call,
 * or a `new` whose constructor does, as `PassWalk.visit` charges them.
 */
const leavesMemory = (program: CheckedProgram, table: TypeTable, facts: FactsTable, node: Node): boolean => {
  const callee = calleeAt(program, table, node)
  if (callee === null) {
    return false
  }
  // A callee with no facts may allocate, as `PassWalk.visitCallee` refuses it.
  const g = facts.get(callee.name)
  return g === null || g.netAllocates
}

/** `node` is a `new` of a class with no constructor whose initializers allocate (`[]`, `new`). */
const noCtorInitializerAllocates = (program: CheckedProgram, table: TypeTable, node: Node): boolean => {
  const type = intrinsicType(program, node)
  if (node.kind !== NodeKind.New || type < 0 || !table.isStruct(type)) {
    return false
  }
  const info = program.structByType(type)
  return info !== null && info.ctor === null && info.allocatingInitializer() !== null
}

/** The function `node` itself runs: a call's callee, or a `new`'s constructor; null for anything else. */
const calleeAt = (program: CheckedProgram, table: TypeTable, node: Node): FunctionSig | null => {
  if (node.kind === NodeKind.Call) {
    return program.nodeCallees[node.id]
  }
  if (node.kind === NodeKind.New) {
    return constructorOf(program, table, intrinsicType(program, node))
  }
  return null
}

/**
 * WP56: whether a call or `new` under `node` makes builders, which is when the
 * scope around it brackets the builder stack beside the arena. A callee with no
 * facts makes none: `builder()` is reached only through Nish code.
 */
export const makesBuildersIn = (
  program: CheckedProgram,
  table: TypeTable,
  facts: FactsTable,
  node: Node
): boolean => {
  if (node.kind === NodeKind.Arrow) {
    return false
  }
  const callee = calleeAt(program, table, node)
  if (callee !== null) {
    const g = facts.get(callee.name)
    if (g !== null && g.makesBuilders) {
      return true
    }
  }
  return node.children.some((child) => makesBuildersIn(program, table, facts, child))
}

/** A call or `new` under `node` that leaves memory behind. An arrow's body is another function's. */
const callsLeaveMemory = (
  program: CheckedProgram,
  table: TypeTable,
  facts: FactsTable,
  node: Node
): boolean => {
  if (node.kind === NodeKind.Arrow) {
    return false
  }
  if (leavesMemory(program, table, facts, node)) {
    return true
  }
  for (const child of node.children) {
    if (callsLeaveMemory(program, table, facts, child)) {
      return true
    }
  }
  return false
}

/**
 * A call or `new` under `node` into a function this analysis has no facts
 * for, which `PassWalk.visitCallee` refuses without counting it as
 * allocating. An arrow's body is another function's.
 */
const callsUnseen = (program: CheckedProgram, table: TypeTable, facts: FactsTable, node: Node): boolean => {
  if (node.kind === NodeKind.Arrow) {
    return false
  }
  const callee = calleeAt(program, table, node)
  if (callee !== null && facts.get(callee.name) === null) {
    return true
  }
  for (const child of node.children) {
    if (callsUnseen(program, table, facts, child)) {
      return true
    }
  }
  return false
}

// ---- `using a = arena()` ------------------------------------------------------------------
//
// A block that declares `using a = arena()` takes the mark at the declaration
// and releases to it on every edge that leaves the block (`openScope` in
// emit-parallel.ts). That is the per-pass bracket above written by the
// program, and it is held to the same rule with the block as the pass: from
// the declaration to the block's end, nothing allocated may become reachable
// from a local declared outside, from memory older than the block, or from
// what the function returns. What differs is the answer when the rule fails.
// A loop that fails it only loses an optimisation; a block that fails it is
// refused, naming the value and where it would escape to, because the release
// is the program's and would free memory still in use.
//
// The block adds two refusals a pass leaves to the whole function. A `spawn` on a scope the block did not declare is refused, because that
// task runs and stores its answer when its scope joins, after the release.
// And a store into a field or an element is named as such, ahead of the
// `escapingNodes` sweep that would also find it, so the message says where
// the value went; the sweep stays as the rule, and catches what the syntax
// does not show (a value handed to a callee that keeps it, an object literal
// holding it).
//
// The pass's rule refuses every store it cannot prove older than the block,
// and so every constructor that fills a field of the object it makes. A block
// it refuses is asked again over the whole graph of what the block allocates
// (`judgeArenaGraph`), and admitted when no member of it can be reached from
// outside.
//
// What the release does not need is a proof that the block allocates: an
// empty bracket costs two runtime calls and is what the program wrote.

/** Whether `stmt` is a `using` declaration that opens an arena: one of its initialisers is `arena()`. */
export const isArenaUsing = (program: CheckedProgram, stmt: Node): boolean => {
  if (stmt.kind !== NodeKind.Var || (stmt.flags & FLAG_USING) === 0) {
    return false
  }
  for (const decl of stmt.children[0].children) {
    if (isArenaCall(program, unwrapParens(decl.children[2]))) {
      return true
    }
  }
  return false
}

/**
 * Decide the block that `using` (statement `from` of `block`) opens: the
 * walk the per-pass rule makes, over the statements from the declaration to
 * the block's end. The record is a `LoopScope` whose `why`, `at` and `name`
 * are the first refusal met, `ScopeBar.Nothing` when the block passes.
 */
const decideArenaBlock = (
  unit: AnalysisUnit,
  table: TypeTable,
  facts: FactsTable,
  sig: FunctionSig,
  f: FunctionFacts,
  block: Node,
  from: i32
): LoopScope => {
  const scope = new LoopScope(block, block)
  const walk = new PassWalk(unit, table, facts, scope)
  walk.block = true
  walk.returnsByValue = table.passesResultByValue(sig.returnType, sig.resultAbi(table))
  // Every declarator ahead of the statement's last `arena()` is disposed after
  // that arena releases: in `using a = arena(), s = scope(), b = arena()`, `b`
  // releases before `s` joins.
  const decls = block.children[from].children[0].children
  let last = 0
  let d = 0
  while (d < decls.length) {
    if (isArenaCall(unit.program, unwrapParens(decls[d].children[2]))) {
      last = d
    }
    d = d + 1
  }
  d = 0
  while (d < last && d < decls.length) {
    const local = unit.program.nodeLocals[decls[d].id]
    if (local !== null) {
      walk.outer.push(local)
    }
    d = d + 1
  }
  let i = from
  while (i < block.children.length) {
    walk.visit(block.children[i])
    i = i + 1
  }
  const start = block.children[from].start
  for (const node of f.escapingNodes) {
    if (node.start >= start && node.end <= block.end && !initialisesUsing(unit, node)) {
      walk.refuse(ScopeBar.LoopStored, node, "")
    }
  }
  walk.refuseCarriedStores(f, start, block.end)
  const stored = storedArgument(walk, f, scope)
  if (stored !== null) {
    scope.why = ScopeBar.LoopStored
    scope.at = stored
    scope.name = ""
  }
  return scope
}

/**
 * The argument to name in place of the call that `scope`'s refusal is about,
 * when that call allocates nothing itself and only answers what it was handed:
 * `last = keep(\`item ${i}\`)` is refused for the string, not for `keep`.
 */
const storedArgument = (walk: PassWalk, f: FunctionFacts, scope: LoopScope): Node | null => {
  const at = scope.at
  if (at === null || (at.kind !== NodeKind.Binary && at.kind !== NodeKind.Return)) {
    return null
  }
  const value = unwrapParens(at.kind === NodeKind.Return ? at.children[0] : at.children[1])
  const callee: FunctionSig | null =
    value.kind === NodeKind.Call ? walk.unit.program.nodeCallees[value.id] : null
  const g: FunctionFacts | null = callee === null ? null : walk.facts.get(callee.name)
  if (g === null || g.allocates || walk.answersInRegister(value)) {
    return null
  }
  for (const node of f.escapingNodes) {
    if (node !== value && within(value, node)) {
      return node
    }
  }
  return null
}

/**
 * `node` initialises a declarator of a `using` statement. Inside a block that
 * is a `scope()` (an `arena()` allocates nothing), and the scope escapes only
 * into its tasks, which have all run and been freed when it joins: at the end
 * of its own block, which closes before any arena around it releases, and
 * ahead of a `return`'s release on that edge (`emitScopeJoins`).
 */
const initialisesUsing = (unit: AnalysisUnit, node: Node): boolean => {
  let at = node
  let parent = unit.parents.parentOf(at)
  while (parent !== null && parent.kind === NodeKind.Paren) {
    at = parent
    parent = unit.parents.parentOf(at)
  }
  if (parent === null || parent.kind !== NodeKind.VarDecl || parent.children[2] !== at) {
    return false
  }
  const list = unit.parents.parentOf(parent)
  const stmt: Node | null = list === null ? null : unit.parents.parentOf(list)
  return stmt !== null && stmt.kind === NodeKind.Var && (stmt.flags & FLAG_USING) !== 0
}

/**
 * The text of `node` as the program wrote it, quoted as code: in double
 * backticks when it holds one itself, which a template literal does.
 */
const sourceText = (unit: AnalysisUnit, node: Node): string => {
  const text = unit.program.source.text.substring(node.start, node.end)
  return text.indexOf("`") >= 0 ? `\`\` ${text} \`\`` : `\`${text}\``
}

/** Why the block that `using` opens is refused, in words, or `""` when it passes. */
const arenaBlockMessage = (unit: AnalysisUnit, scope: LoopScope, using: Node): string => {
  const source = unit.program.source
  const block = `the \`using arena()\` block at ${source.lineOf(using.start)}:${source.columnOf(using.start)}`
  const at = scope.at
  const why = scope.why
  if (at === null || why === ScopeBar.Nothing) {
    return ""
  }
  const assigns = at.kind === NodeKind.Binary && isAssignmentOperator(at.text)
  const value = sourceText(unit, assigns ? at.children[1] : at)
  const inside = `${value} may be allocated inside ${block}`
  if (why === ScopeBar.LoopOuterLocal) {
    return (
      `${inside} and is assigned to \`${scope.name}\`, which is declared outside the block: the block releases ` +
      "what it allocated when it ends, and the local would outlive it pointing into freed memory"
    )
  }
  if (why === ScopeBar.BlockField) {
    return (
      `${inside} and is stored into a field of ${sourceText(unit, at.children[0].children[0])}: the block ` +
      "releases what it allocated when it ends, and nothing proves the object it is stored into ends with it " +
      "(allocate what must outlive the block before the block opens)"
    )
  }
  if (why === ScopeBar.BlockElement) {
    return (
      `${inside} and is stored into an element of ${sourceText(unit, at.children[0].children[0])}: the block ` +
      "releases what it allocated when it ends, and nothing proves the array it is stored into ends with it " +
      "(allocate what must outlive the block before the block opens)"
    )
  }
  if (why === ScopeBar.LoopStored) {
    return (
      `${inside} and is stored into memory — handed to a callee that keeps it, or held by an object or an array — ` +
      "where this analysis stops following it, so nothing proves it is gone when the block releases"
    )
  }
  if (why === ScopeBar.LoopOuterPush) {
    const array = scope.name.length > 0 ? `\`${scope.name}\`` : "an array"
    return (
      `${value} grows ${array} inside ${block}, and the array is older than the block: a \`push\` moves ` +
      "the array's storage into the arena, which the block releases when it ends (push only onto a `const` the block " +
      "binds to a fresh array)"
    )
  }
  if (why === ScopeBar.LoopReturn) {
    const how = at.kind === NodeKind.Return ? "`return`" : "`orReturn()`"
    const handed = at.kind === NodeKind.Return ? sourceText(unit, at.children[0]) : value
    return (
      `${handed} may be allocated inside ${block} and is handed back by ${how}: the block releases what it ` +
      "allocated before the function returns, so the caller would be handed freed memory"
    )
  }
  if (why === ScopeBar.LoopCalleeStores) {
    const stores =
      `\`${scope.name}\` is called inside ${block} and stores an allocation into memory, where this analysis stops ` +
      "following it: what it stores may be the block's and outlive the release"
    // A map whose body answers arrays stores each one into its result, as a
    // loop that pushes arrays would; one that answers numbers or strings is
    // followed (`storedIntoChunkDst`) and may stay in the block. A `spawn`
    // that stores its task's array gets the plain message.
    const callee: FunctionSig | null = at.kind === NodeKind.Call ? unit.program.nodeCallees[at.id] : null
    if (callee !== null && isMapEntry(callee)) {
      return (
        stores +
        " (a map whose body answers arrays stores each one into its result, which the block cannot follow: run that map " +
        "outside the block, or answer numbers or strings, which a map inside a block may)"
      )
    }
    return stores
  }
  if (why === ScopeBar.LoopUnseen) {
    return (
      `\`${scope.name}\` is called inside ${block}, and this analysis cannot see what it does with memory, so ` +
      "nothing proves that what the block allocated is gone when it releases"
    )
  }
  if (why === ScopeBar.BlockSpawn) {
    return (
      `${value} files a task on \`${scope.name}\` inside ${block}, and that scope is declared outside the block: ` +
      "the task runs, and its answer is stored, when the scope joins, after the block has released what it allocated"
    )
  }
  return ""
}

// ---- The graph a `using a = arena()` block makes --------------------------------------------
//
// The walk above asks one value at a time where it goes, so it refuses every
// store it cannot prove older than the block, a constructor filling a field
// of the object it makes included. When it refuses, the block is asked a
// second question: do the objects it makes form a graph nothing older than
// the block can reach? If so, whatever its members hold of each other ends
// with them, and the release frees all of it at once.
//
// A `GraphRegion` stands for a value and everything reachable from it, so
// reading `x.f` or `x[i]` answers `x`'s own region. Each has two sets of
// origins (`GraphFlow`): `holds`, what may be reachable from it, and `puts`,
// what was stored into it after it was made. An origin is memory older than
// the walk, memory the walk allocated, or one of a callee's parameters.
//
//  - An edge says the region `to` covers the region `from`: what `from`
//    holds, `to` holds.
//  - What is put into `to` may have landed in any part of it, so it is put
//    into `from` as well. Without that, `const b = a; b.inner = older;
//    a.inner.items = []` would leave `a` looking like the block's own.
//  - A string holds nothing, so an edge over one carries only whether the
//    string itself was allocated (`text`), and never what it was read from.
//
// The refusal is then one rule: no store may put memory the block allocated
// into a region holding memory older than the block, and a growing array or
// table allocates its new storage. What the walk cannot place makes it
// `opaque`, and the first walk's refusal stands.
//
// A call is followed through the callee's `GraphSummary`: what each parameter
// and the answer cover, and what was put into each parameter. The memory one
// call allocates is one region at the call, because `a.x = n; b.x = n` in the
// callee leaves `a` and `b` sharing it. Recursion is settled by a fixpoint
// from empty summaries (`ArenaGraphs.settle`).

/** Parameters past this many, and `this`, have no bit in a `GraphFlow`; such a callee is opaque. */
const GRAPH_PARAM_LIMIT: i32 = 30

/** The origins of what a region may hold: see the section above. */
class GraphFlow {
  /** Memory older than the walk, other than a string. */
  old: boolean
  /** Memory allocated during the walk. */
  fresh: boolean
  /** Bit `i`: everything parameter `i` holds. */
  full: i32
  /** Bit `i`: only strings read from parameter `i`. */
  text: i32

  constructor() {
    this.old = false
    this.fresh = false
    this.full = 0
    this.text = 0
  }

  /** Take in `from`, as a string when `text`, and say whether that added anything. */
  add(from: GraphFlow, text: boolean): boolean {
    const old = this.old || (from.old && !text)
    const fresh = this.fresh || from.fresh
    const full = text ? this.full : this.full | from.full
    const strings = text ? this.text | from.full | from.text : this.text | from.text
    const changed = old !== this.old || fresh !== this.fresh || full !== this.full || strings !== this.text
    this.old = old
    this.fresh = fresh
    this.full = full
    this.text = strings
    return changed
  }
}

class GraphRegion {
  holds: GraphFlow
  puts: GraphFlow

  constructor() {
    this.holds = new GraphFlow()
    this.puts = new GraphFlow()
  }
}

/** `to` covers `from`; `put` when a store made it so, and `text` when only a string crosses. */
class GraphEdge {
  from: GraphRegion
  to: GraphRegion
  text: boolean
  put: boolean

  constructor(from: GraphRegion, to: GraphRegion, text: boolean, put: boolean) {
    this.from = from
    this.to = to
    this.text = text
    this.put = put
  }
}

/**
 * A place the block may lose a member: `value` stored into `into`, and the
 * refusal to give if it does. A null `into` is a place outside the block (an
 * outer local, the function's answer), and a null `value` is new storage.
 */
class GraphExit {
  into: GraphRegion | null
  value: GraphRegion | null
  why: ScopeBar
  at: Node
  name: string

  constructor(into: GraphRegion | null, value: GraphRegion | null, why: ScopeBar, at: Node, name: string) {
    this.into = into
    this.value = value
    this.why = why
    this.at = at
    this.name = name
  }

  /** Whether memory the walk allocated becomes reachable from older memory here. */
  leaks(): boolean {
    const { into, value } = this
    return (into === null || into.holds.old) && (value === null || value.holds.fresh)
  }
}

/** A local the walk declared, or a parameter of the callee it walks. */
class GraphLocal {
  local: Local
  region: GraphRegion

  constructor(local: Local, region: GraphRegion) {
    this.local = local
    this.region = region
  }
}

/** An argument at a call: parameter `index`'s region, null for a value that holds no memory. */
class GraphArg {
  region: GraphRegion | null
  node: Node
  index: i32
  /** Its static type is a string. */
  text: boolean

  constructor(index: i32, region: GraphRegion | null, text: boolean, node: Node) {
    this.index = index
    this.region = region
    this.text = text
    this.node = node
  }
}

/** A parameter as the callee's own walk sees it. */
class GraphParam {
  name: string
  index: i32
  /** Null for a parameter that holds no memory. */
  region: GraphRegion | null
  /** What the parameter covers when the callee returns, and what was put into it. */
  covers: GraphFlow
  puts: GraphFlow

  constructor(name: string, index: i32, region: GraphRegion | null) {
    this.name = name
    this.index = index
    this.region = region
    this.covers = new GraphFlow()
    this.puts = new GraphFlow()
  }
}

/** What a call of `sig` does to the graph: see the section above. */
class GraphSummary {
  sig: FunctionSig
  params: GraphParam[]
  result: GraphFlow
  /** The body has a statement the walk cannot place. */
  opaque: boolean

  constructor(table: TypeTable, sig: FunctionSig, opaque: boolean) {
    this.sig = sig
    this.params = []
    this.result = new GraphFlow()
    this.opaque = opaque
    let i = 0
    while (!opaque && i < sig.paramNames.length && i < sig.paramTypes.length) {
      let region: GraphRegion | null = null
      if (!holdsNoRegion(table, sig.paramTypes[i])) {
        const made = new GraphRegion()
        if (isGraphText(table, sig.paramTypes[i])) {
          made.holds.text = 1 << i
        } else {
          made.holds.full = 1 << i
        }
        region = made
      }
      this.params.push(new GraphParam(sig.paramNames[i], i, region))
      i = i + 1
    }
  }
}

/** Whether a value of `type` is a string, through `| null` and `| undefined`. */
const isGraphText = (table: TypeTable, type: i32): boolean =>
  type >= 0 && table.stripAbsent(type) === T_STRING

/** Whether a value of `type` holds no memory at all: a number, a `boolean`, an enum, or nothing. */
const holdsNoRegion = (table: TypeTable, type: i32): boolean =>
  type === T_VOID || table.isVector(type) || (holdsNoMemory(table, type) && !isGraphText(table, type))

/** Whether `type` is an array whose elements hold no memory, so writing one stores nothing of the block's. */
const isPlainArray = (table: TypeTable, type: i32): boolean => {
  if (type < 0) {
    return false
  }
  const inner = table.stripAbsent(type)
  return table.isArray(inner) && holdsNoRegion(table, table.refOf(inner))
}

/** One walk, of a block's statements or of a callee's body. */
class GraphWalk {
  graphs: ArenaGraphs
  unit: AnalysisUnit
  table: TypeTable
  program: CheckedProgram
  /** The summary this walk fills in, or null when it judges a block. */
  summary: GraphSummary | null
  /** The block's function answers in registers, so its `return` hands out no memory. */
  returnsByValue: boolean
  opaque: boolean
  /** The one region older than a block: its function's parameters and the locals declared outside it. */
  older: GraphRegion
  /** What the callee this walks answers. */
  answers: GraphRegion
  locals: GraphLocal[]
  edges: GraphEdge[]
  exits: GraphExit[]

  constructor(
    graphs: ArenaGraphs,
    unit: AnalysisUnit,
    summary: GraphSummary | null,
    returnsByValue: boolean
  ) {
    this.graphs = graphs
    this.unit = unit
    this.table = graphs.table
    this.program = unit.program
    this.summary = summary
    this.returnsByValue = returnsByValue
    this.opaque = false
    this.older = new GraphRegion()
    this.older.holds.old = true
    this.answers = new GraphRegion()
    this.locals = []
    this.edges = []
    this.exits = []
  }

  /** The walk met something it cannot place; the answer no longer matters. */
  giveUp(): GraphRegion | null {
    this.opaque = true
    return null
  }

  region(fresh: boolean): GraphRegion {
    const made = new GraphRegion()
    made.holds.fresh = fresh
    return made
  }

  isText(node: Node): boolean {
    return isGraphText(this.table, this.program.nodeTypes[node.id])
  }

  isBare(node: Node): boolean {
    return holdsNoRegion(this.table, this.program.nodeTypes[node.id])
  }

  /** Whether a value of `type` hands out what it holds: an array, a `Map` or a `Set`. */
  isContainer(type: i32): boolean {
    return this.table.isArray(type) || this.isCollection(type)
  }

  /** Whether `type` is a `Map` or a `Set`. */
  isCollection(type: i32): boolean {
    const info = this.program.structByType(type)
    return info !== null && isCollectionStruct(info)
  }

  /** Declare `local`, bound to `value` and, if `fresh`, to memory made at the binding. */
  bind(local: Local, value: GraphRegion | null, fresh: boolean): void {
    if (!holdsNoRegion(this.table, local.type)) {
      const region = this.region(fresh)
      this.cover(region, value, isGraphText(this.table, local.type))
      this.locals.push(new GraphLocal(local, region))
    }
  }

  cover(to: GraphRegion, from: GraphRegion | null, text: boolean): void {
    if (from !== null) {
      this.edges.push(new GraphEdge(from, to, text, false))
    }
  }

  /** `into` takes `value` after it was made, at `at`. */
  store(
    into: GraphRegion | null,
    value: GraphRegion | null,
    text: boolean,
    why: ScopeBar,
    at: Node,
    name: string
  ): void {
    if (into === null) {
      this.giveUp()
    } else if (value !== null) {
      this.edges.push(new GraphEdge(value, into, text, true))
      this.exits.push(new GraphExit(into, value, why, at, name))
    }
  }

  /** `into` may take new storage for what it holds, at `at`. */
  grow(into: GraphRegion | null, why: ScopeBar, at: Node, name: string): void {
    if (into === null) {
      this.giveUp()
    } else {
      this.edges.push(new GraphEdge(this.region(true), into, true, true))
      this.exits.push(new GraphExit(into, null, why, at, name))
    }
  }

  /** A value made of `parts`: fresh itself, or only one or other of them. */
  gather(parts: Node[], fresh: boolean): GraphRegion {
    const made = this.region(fresh)
    for (const part of parts) {
      this.cover(made, this.value(part), this.isText(part))
    }
    return made
  }

  statements(nodes: Node[]): void {
    for (const node of nodes) {
      this.statement(node)
    }
  }

  statement(node: Node): void {
    switch (node.kind) {
      case NodeKind.Empty:
      case NodeKind.Break:
      case NodeKind.Continue:
      // A `throw` traps, so nothing it is handed is read after the block.
      case NodeKind.Throw:
        return
      case NodeKind.Block:
      case NodeKind.List:
      case NodeKind.If:
      case NodeKind.While:
      case NodeKind.Do:
      case NodeKind.For:
      case NodeKind.Switch:
      case NodeKind.Case:
      case NodeKind.Default:
        this.statements(node.children)
        return
      case NodeKind.Var:
        this.declare(node)
        return
      case NodeKind.ExprStmt:
        this.value(node.children[0])
        return
      case NodeKind.ForOf:
        this.forOf(node)
        return
      case NodeKind.Return:
        this.answer(node)
        return
      default:
        this.value(node)
    }
  }

  declare(node: Node): void {
    for (const decl of node.children[0].children) {
      const local = this.program.nodeLocals[decl.id]
      const init = decl.children[2]
      if ((node.flags & FLAG_USING) !== 0) {
        // Another resource's disposal runs at the block's end, out of sight here.
        if (!isArenaCall(this.program, unwrapParens(init))) {
          this.giveUp()
        }
        continue
      }
      if (local === null) {
        this.giveUp()
        return
      }
      const value: GraphRegion | null = init.kind === NodeKind.Empty ? null : this.value(init)
      this.bind(local, value, false)
    }
  }

  forOf(node: Node): void {
    const head = node.children[0]
    if (node.flags !== 0 || head.kind !== NodeKind.Var) {
      this.giveUp()
      return
    }
    const decl = head.children[0].children[0]
    const local = this.program.nodeLocals[decl.id]
    if (local === null) {
      this.giveUp()
      return
    }
    const over = this.value(node.children[1])
    const type = this.program.nodeTypes[node.children[1].id]
    // A container, or the walk `keys()` and `values()` answer, hands out what it
    // holds. A channel copies each step into memory of the block's.
    this.bind(local, over, type !== T_VOID && !this.isContainer(type))
    this.statement(node.children[2])
  }

  answer(node: Node): void {
    const expr = node.children[0]
    if (expr.kind === NodeKind.Empty) {
      return
    }
    const value = this.value(expr)
    if (value !== null) {
      this.handOut(value, this.isText(expr), node)
    }
  }

  /** The function answers `value` at `at`. */
  handOut(value: GraphRegion | null, text: boolean, at: Node): void {
    if (this.summary !== null) {
      this.cover(this.answers, value, text)
    } else if (!this.returnsByValue) {
      this.exits.push(new GraphExit(null, value, ScopeBar.LoopReturn, at, ""))
    }
  }

  /** The region of `local` at `node`, `older` for one declared outside the block. */
  localRegion(local: Local): GraphRegion | null {
    if (holdsNoRegion(this.table, local.type)) {
      return null
    }
    for (const known of this.locals) {
      if (known.local === local) {
        return known.region
      }
    }
    const summary = this.summary
    if (summary === null) {
      return this.older
    }
    return local.storage === STORAGE_PARAM ? this.paramRegion(summary, local.name) : this.giveUp()
  }

  paramRegion(summary: GraphSummary, name: string): GraphRegion | null {
    for (const param of summary.params) {
      if (param.name === name) {
        return param.region
      }
    }
    return this.giveUp()
  }

  /**
   * What `node` may hold, null for a value with no memory; every effect inside
   * it is recorded. A null where the type holds memory would read as harmless,
   * so a form that answers one for a value it cannot place gives the walk up.
   */
  value(node: Node): GraphRegion | null {
    const held = this.follow(node)
    const placed =
      held !== null ||
      this.opaque ||
      (node.kind !== NodeKind.Call && node.kind !== NodeKind.Member && node.kind !== NodeKind.Index)
    return placed || this.isBare(node) ? held : this.giveUp()
  }

  follow(node: Node): GraphRegion | null {
    if (this.opaque) {
      return null
    }
    switch (node.kind) {
      case NodeKind.Empty:
      case NodeKind.Number:
      case NodeKind.Bigint:
      case NodeKind.String:
      case NodeKind.True:
      case NodeKind.False:
      case NodeKind.Null:
      case NodeKind.TemplateText:
        return null
      case NodeKind.Paren:
        return this.value(node.children[0])
      case NodeKind.Ident:
        return this.ident(node)
      case NodeKind.This: {
        const summary = this.summary
        return summary === null ? this.older : this.paramRegion(summary, "this")
      }
      case NodeKind.Template:
      case NodeKind.Array:
      case NodeKind.Object:
        return this.gather(node.children, true)
      case NodeKind.Property:
      case NodeKind.Spread:
        return this.value(node.children[0])
      case NodeKind.Unary:
        this.value(node.children[0])
        return this.isBare(node) ? null : this.giveUp()
      case NodeKind.Conditional:
        this.value(node.children[0])
        return this.either(node, node.children[1], node.children[2])
      case NodeKind.Binary:
        return this.binary(node)
      case NodeKind.Member:
        return this.member(node)
      case NodeKind.Index:
        return this.element(node)
      case NodeKind.New:
        return this.construct(node)
      case NodeKind.Call:
        return this.call(node)
      default:
        return this.giveUp()
    }
  }

  ident(node: Node): GraphRegion | null {
    const local = this.program.nodeLocals[node.id]
    if (local !== null) {
      return this.localRegion(local)
    }
    // A module constant is a number, a string or a table of numbers; the last
    // two are in the program's own data, older than any block and never freed.
    return node.text === "undefined" || holdsNoMemory(this.table, this.program.nodeTypes[node.id])
      ? null
      : this.giveUp()
  }

  either(node: Node, a: Node, b: Node): GraphRegion | null {
    const made = this.gather([a, b], false)
    return this.isBare(node) ? null : made
  }

  binary(node: Node): GraphRegion | null {
    const op = node.text
    if (isAssignmentOperator(op)) {
      return this.assign(node)
    }
    if (op === "??" || op === "||" || op === "&&") {
      return this.either(node, node.children[0], node.children[1])
    }
    const made = this.gather(node.children, true)
    if (this.isBare(node)) {
      return null
    }
    return op === "+" && this.isText(node) ? made : this.giveUp()
  }

  assign(node: Node): GraphRegion | null {
    const target = unwrapParens(node.children[0])
    const source = node.children[1]
    const value = this.value(source)
    const text = this.isText(source)
    if (target.kind === NodeKind.Ident) {
      const local = this.program.nodeLocals[target.id]
      if (local === null) {
        return this.giveUp()
      }
      const into = this.localRegion(local)
      if (into !== null && into === this.older) {
        if (value !== null) {
          this.exits.push(new GraphExit(null, value, ScopeBar.LoopOuterLocal, node, local.name))
        }
      } else if (into !== null) {
        this.cover(into, value, text)
      }
      return this.assigned(node, into, value, text)
    }
    if (target.kind === NodeKind.Member) {
      const receiver = target.children[0]
      const into = this.value(receiver)
      if (target.text === "length" || !receiverIsValue(this.program, receiver)) {
        return this.giveUp()
      }
      if (this.fillsNew(receiver)) {
        // A constructor's own field: `this` is the object being made.
        if (into !== null) {
          this.cover(into, value, text)
        }
      } else {
        this.store(into, value, text, ScopeBar.BlockField, node, "")
      }
      return this.assigned(node, into, value, text)
    }
    if (target.kind === NodeKind.Index) {
      const into = this.value(target.children[0])
      this.value(target.children[1])
      this.store(into, value, text, ScopeBar.BlockElement, node, "")
      return this.assigned(node, into, value, text)
    }
    return this.giveUp()
  }

  /** What the assignment `node` answers: `value`, or for a `??=` the target's old one. */
  assigned(
    node: Node,
    into: GraphRegion | null,
    value: GraphRegion | null,
    text: boolean
  ): GraphRegion | null {
    if (node.text === "=" || this.isBare(node)) {
      return value
    }
    const made = this.region(false)
    this.cover(made, into, this.isText(node))
    this.cover(made, value, text)
    return made
  }

  /** Whether `receiver` is the `this` of the constructor being walked. */
  fillsNew(receiver: Node): boolean {
    const summary = this.summary
    return (
      summary !== null &&
      summary.sig.role === ROLE_CONSTRUCTOR &&
      unwrapParens(receiver).kind === NodeKind.This
    )
  }

  member(node: Node): GraphRegion | null {
    const receiver = node.children[0]
    const type = this.program.nodeTypes[receiver.id]
    if (type < 0) {
      return this.isBare(node) ? null : this.giveUp()
    }
    const of = this.value(receiver)
    if (this.isBare(node)) {
      return null
    }
    const info = this.program.structByType(this.table.stripAbsent(type))
    if (info !== null && info.layout) {
      return this.giveUp()
    }
    return of ?? this.giveUp()
  }

  element(node: Node): GraphRegion | null {
    const receiver = node.children[0]
    const of = this.value(receiver)
    this.value(node.children[1])
    if (this.isBare(node)) {
      return null
    }
    if (this.isText(receiver)) {
      return this.region(true)
    }
    return of ?? this.giveUp()
  }

  construct(node: Node): GraphRegion | null {
    const type = intrinsicType(this.program, node)
    if (type < 0) {
      return this.giveUp()
    }
    const info = this.program.structByType(type)
    const args = node.children[2].children
    if (this.isContainer(type)) {
      return this.gather(args, true)
    }
    if (info === null || info.layout) {
      return this.giveUp()
    }
    const made = this.region(true)
    this.initialise(info, made, node)
    const ctor = info.ctor
    if (ctor !== null) {
      this.enter(ctor, this.callArgs(ctor, made, node, args), node)
    }
    return made
  }

  /**
   * The constructors `info`'s field initialisers run, at any depth. What an
   * initialiser makes belongs to `made` and its arguments are constants, but its
   * constructor may still reach for older memory: `process.argv` is one. A class
   * that makes itself this way is refused, so the nesting ends.
   */
  initialise(info: StructInfo, made: GraphRegion, node: Node): void {
    for (const field of info.fields) {
      const inner = field.initNew
      if (inner === null || isCollectionStruct(inner)) {
        continue
      }
      this.initialise(inner, made, node)
      const ctor = inner.ctor
      if (ctor !== null) {
        this.enter(ctor, [new GraphArg(0, made, false, node)], node)
      }
    }
  }

  /** The arguments of a call of `sig`, each evaluated, after `self` when `sig` takes a receiver. */
  callArgs(sig: FunctionSig, self: GraphRegion | null, selfNode: Node, args: Node[]): GraphArg[] {
    const out: GraphArg[] = []
    if (sig.paramNames.length > 0 && sig.paramNames[0] === "this") {
      out.push(new GraphArg(0, self, false, selfNode))
    }
    for (const arg of args) {
      // The checker refuses a spread here today. One would move every argument after it.
      if (arg.kind === NodeKind.Spread) {
        this.giveUp()
        return out
      }
      out.push(new GraphArg(out.length, this.value(arg), this.isText(arg), arg))
    }
    return out
  }

  call(node: Node): GraphRegion | null {
    const program = this.program
    if (isArenaCall(program, node)) {
      return null
    }
    const target = node.children[0]
    const args = node.children[1].children
    const callee = program.nodeCallees[node.id]
    const receiver = methodReceiver(node)
    if (receiver !== null && target.kind === NodeKind.Member && this.isTable(receiver)) {
      return this.tableCall(node, target.text, receiver, args)
    }
    if (callee !== null && isMapRoute(callee)) {
      return args.length > 0 ? this.tableCall(node, "", args[0], args) : this.giveUp()
    }
    if (callee === null) {
      return this.builtin(node)
    }
    const self: GraphRegion | null = receiver === null ? null : this.value(receiver)
    const held = this.callArgs(callee, self, receiver ?? node, args)
    return this.opaque ? null : this.enter(callee, held, node)
  }

  /** Whether `receiver` is a `Map` or a `Set`. */
  isTable(receiver: Node): boolean {
    const type = this.program.nodeTypes[receiver.id]
    return type >= 0 && this.isCollection(this.table.stripAbsent(type))
  }

  /** A call on a `Map` or a `Set`, which is its source methods fused; `name` is empty for a `nish/map` route. */
  tableCall(node: Node, name: string, receiver: Node, args: Node[]): GraphRegion | null {
    const into = this.value(receiver)
    const keeps = name === "" || name === "set" || name === "add"
    const answers = name === "get" || name === "keys" || name === "values"
    // `forEach` is the only other method, and its callback is refused as well. One
    // added later is refused until it is modelled.
    if (!keeps && !answers && name !== "has" && name !== "delete" && name !== "clear") {
      return this.giveUp()
    }
    const callee = this.program.nodeCallees[node.id]
    const named = callee === null ? name : callee.sourceName
    for (const arg of args) {
      // A map route's first argument is the receiver itself.
      if (arg === receiver) {
        continue
      }
      const value = this.value(arg)
      if (keeps) {
        this.store(into, value, this.isText(arg), ScopeBar.LoopStored, arg, "")
      }
    }
    if (keeps) {
      this.grow(into, ScopeBar.LoopCalleeStores, node, named)
    }
    // `keys()` and `values()` are typed as nothing, and hand out what the table holds.
    return name !== "keys" && name !== "values" && this.isBare(node) ? null : into
  }

  /** A call the checker recorded no callee for: a builtin, or a method of a built-in type. */
  builtin(node: Node): GraphRegion | null {
    const { program, table } = this
    const target = node.children[0]
    const args = node.children[1].children
    if (isResultConstructorCall(program, table, node)) {
      return this.gather(args, true)
    }
    if (target.kind === NodeKind.Ident) {
      const held = program.nodeLocals[target.id]
      const name = builtinNameOf(program, node)
      if (held !== null || name.startsWith("async.")) {
        return this.giveUp()
      }
      return this.plainCall(node, name, args)
    }
    const receiver = methodReceiver(node)
    if (target.kind !== NodeKind.Member || receiver === null) {
      return this.giveUp()
    }
    const type = program.nodeTypes[receiver.id]
    if (type < 0) {
      const dotted = dottedName(target)
      // No builtin rewinds the arena today. One added later is refused until it is modelled.
      const rewinds = dotted.startsWith("Arena.") && dotted !== "Arena.mark" && dotted !== "Arena.used"
      return dotted === "" || rewinds ? this.giveUp() : this.plainCall(node, dotted, args)
    }
    const self = table.stripAbsent(type)
    if (self === T_STRING) {
      const of = this.value(receiver)
      const made = this.plainCall(node, "", args)
      if (made !== null) {
        this.cover(made, of, true)
      }
      return made
    }
    if (table.isResult(self)) {
      return this.resultCall(node, resultMethodName(program, table, node), receiver, args)
    }
    if (table.isArray(self)) {
      return this.arrayCall(node, receiver, args)
    }
    return this.giveUp()
  }

  /**
   * A builtin that keeps nothing it is handed: every argument is a number, a
   * string or an array of numbers, and the answer is a number, a string or one
   * of the results known to be allocated at the call.
   */
  plainCall(node: Node, name: string, args: Node[]): GraphRegion | null {
    const made = this.region(true)
    for (const arg of args) {
      const value = this.value(arg)
      if (
        !this.isBare(arg) &&
        !this.isText(arg) &&
        !isPlainArray(this.table, this.program.nodeTypes[arg.id])
      ) {
        return this.giveUp()
      }
      this.cover(made, value, this.isText(arg))
    }
    if (this.isBare(node)) {
      return null
    }
    const known =
      this.isText(node) ||
      name === "" ||
      isAllocatingBuiltin(name) ||
      buildsFileResult(name) ||
      name === "crypto.getRandomValues"
    return known ? made : this.giveUp()
  }

  resultCall(node: Node, name: string, receiver: Node, args: Node[]): GraphRegion | null {
    const of = this.value(receiver)
    if (name === "isOk" || name === "isErr") {
      return null
    }
    if (name === "orReturn") {
      this.handOut(of, false, node)
      // The error goes back in a `Result` made here, however old `of` is.
      this.handOut(this.region(true), false, node)
    } else if (name !== "unwrapOr" && name !== "expect") {
      return this.giveUp()
    }
    const made = this.region(false)
    this.cover(made, of, this.isText(node))
    for (const arg of args) {
      this.cover(made, this.value(arg), this.isText(arg))
    }
    return this.isBare(node) ? null : made
  }

  arrayCall(node: Node, receiver: Node, args: Node[]): GraphRegion | null {
    const { program, table } = this
    const into = this.value(receiver)
    if (isPushCall(program, table, node)) {
      const array = unwrapParens(receiver)
      for (const arg of args) {
        this.store(into, this.value(arg), this.isText(arg), ScopeBar.LoopStored, arg, "")
      }
      this.grow(into, ScopeBar.LoopOuterPush, node, array.kind === NodeKind.Ident ? array.text : "")
      return null
    }
    if (isJoinCall(program, table, node)) {
      const made = this.gather(args, true)
      this.cover(made, into, true)
      return made
    }
    const name = arrayMethodName(program, table, node)
    if (name === "indexOf" || name === "includes") {
      this.gather(args, false)
      return null
    }
    if (name === "pop") {
      return this.isBare(node) ? null : into
    }
    return this.giveUp()
  }

  /** A call of `sig` at `node`, its effects taken from the callee's summary. */
  enter(sig: FunctionSig, args: GraphArg[], node: Node): GraphRegion | null {
    const summary = this.graphs.summaryOf(sig)
    if (this.opaque || summary.opaque || sig.restIndex >= 0 || args.length > sig.paramNames.length) {
      return this.giveUp()
    }
    // What a closure captured arrives as parameters this call writes no argument for.
    const table = this.table
    if (!sig.captures.every((v: Local): boolean => holdsNoRegion(table, v.type))) {
      return this.giveUp()
    }
    const isResult = this.table.isResult(this.table.stripAbsent(sig.returnType))
    const made = this.region(isResult)
    // One region for what the call allocates: its parameters may come to share it.
    const own = this.region(true)
    // A parameter left out takes a constant, which holds no memory.
    for (const param of summary.params) {
      for (const arg of args) {
        const into = arg.region
        if (arg.index === param.index && into !== null && !arg.text) {
          this.applyParam(sig, param, into, args, own, node)
        }
      }
    }
    this.coverBy(made, summary.result, args, own, -1)
    return holdsNoRegion(this.table, sig.returnType) ? null : made
  }

  /** What the callee did to the argument `into`, given as `param`. */
  applyParam(
    sig: FunctionSig,
    param: GraphParam,
    into: GraphRegion,
    args: GraphArg[],
    own: GraphRegion,
    node: Node
  ): void {
    const puts = param.puts
    for (const other of args) {
      const full = (puts.full & (1 << other.index)) !== 0
      const text = (puts.text & (1 << other.index)) !== 0
      if (full || text) {
        this.store(into, other.region, other.text || !full, ScopeBar.LoopStored, other.node, "")
      }
    }
    if (puts.fresh) {
      this.store(into, own, false, ScopeBar.LoopCalleeStores, node, sig.sourceName)
    }
    this.coverBy(into, param.covers, args, own, param.index)
  }

  /** `to` covers what `flow` names, except the parameter `self` it already is. */
  coverBy(to: GraphRegion, flow: GraphFlow, args: GraphArg[], own: GraphRegion, self: i32): void {
    for (const arg of args) {
      const full = (flow.full & (1 << arg.index)) !== 0
      const text = (flow.text & (1 << arg.index)) !== 0
      if (arg.index !== self && (full || text)) {
        this.cover(to, arg.region, arg.text || !full)
      }
    }
    if (flow.fresh) {
      this.cover(to, own, false)
    }
  }

  /** Spread every region's origins along the edges until nothing moves. */
  solve(): void {
    let moved = true
    while (moved) {
      moved = false
      for (const edge of this.edges) {
        const { from, to } = edge
        if (edge.put && to.puts.add(from.holds, edge.text)) {
          moved = true
        }
        if (!edge.text && from.puts.add(to.puts, false)) {
          moved = true
        }
        if (from.holds.add(from.puts, false) || to.holds.add(to.puts, false)) {
          moved = true
        }
        if (to.holds.add(from.holds, edge.text)) {
          moved = true
        }
      }
    }
  }

  /** Whether a member leaves, by any route. */
  hasLeak(): boolean {
    return this.exits.some((exit: GraphExit): boolean => exit.leaks())
  }

  /**
   * The first place in the source where a member leaves by a route its message
   * is true of: the target is older than the block itself, and not a member
   * that older memory was stored into.
   */
  firstRoute(): GraphExit | null {
    let first: GraphExit | null = null
    for (const exit of this.exits) {
      const into = exit.into
      const outside = into === null || into === this.older
      if (outside && exit.leaks()) {
        if (first === null || exit.at.start < first.at.start) {
          first = exit
        }
      }
    }
    return first
  }
}

/**
 * The callees the blocks of one module reach, each with its summary. Callees
 * are found by walking: a block's walk names the ones it calls, and each
 * callee's own walk the ones it calls in turn.
 */
class ArenaGraphs {
  table: TypeTable
  facts: FactsTable
  summaries: GraphSummary[]
  /** Each callee's symbol, with its place in `summaries`. */
  places: StringMap
  /** How many of `summaries` are final: an earlier block's, which name no callee found since. */
  settled: i32

  constructor(table: TypeTable, facts: FactsTable) {
    this.table = table
    this.facts = facts
    this.summaries = []
    this.settled = 0
    this.places = new StringMap()
  }

  summaryOf(sig: FunctionSig): GraphSummary {
    const place = this.places.get(sig.name, -1)
    if (place >= 0 && place < this.summaries.length) {
      return this.summaries[place]
    }
    const made = new GraphSummary(this.table, sig, !this.isWalked(sig))
    this.places.set(sig.name, this.summaries.length)
    this.summaries.push(made)
    return made
  }

  /** Whether `sig`'s body is what runs, and the walk can name its parameters. */
  isWalked(sig: FunctionSig): boolean {
    const f = this.facts.get(sig.name)
    return (
      f !== null &&
      f.unit !== null &&
      !f.hasStance &&
      !sig.isDispatcher() &&
      sig.body() !== null &&
      !sig.isAsync() &&
      sig.paramNames.length === sig.paramTypes.length &&
      sig.paramNames.length - (sig.paramNames.includes("this") ? 1 : 0) <= GRAPH_PARAM_LIMIT
    )
  }

  /** Walk every callee found, and those they find, until no summary changes. */
  settle(): void {
    let moved = true
    while (moved) {
      const found = this.summaries.length
      moved = false
      let i = found - 1
      while (i >= this.settled && i >= 0 && i < this.summaries.length) {
        if (this.walkCallee(this.summaries[i])) {
          moved = true
        }
        i = i - 1
      }
      if (this.summaries.length > found) {
        moved = true
      }
    }
    this.settled = this.summaries.length
  }

  /** Walk one callee's body, and say whether its summary grew. */
  walkCallee(summary: GraphSummary): boolean {
    const sig = summary.sig
    const body = sig.body()
    const f = this.facts.get(sig.name)
    const unit: AnalysisUnit | null = f?.unit ?? null
    if (summary.opaque || body === null || unit === null) {
      return false
    }
    const instance = sig.instance
    if (instance !== null) {
      unit.program.enterInstance(instance)
    }
    const walk = new GraphWalk(this, unit, summary, false)
    if (body.kind === NodeKind.Block) {
      walk.statement(body)
    } else {
      // An arrow with an expression for a body answers it.
      walk.handOut(walk.value(body), walk.isText(body), body)
    }
    if (instance !== null) {
      unit.program.leaveInstance()
    }
    if (walk.opaque) {
      summary.opaque = true
      return true
    }
    walk.solve()
    let moved = summary.result.add(walk.answers.holds, false)
    for (const param of summary.params) {
      const region = param.region
      if (region !== null) {
        if (param.covers.add(region.holds, false) || param.puts.add(region.puts, false)) {
          moved = true
        }
      }
    }
    return moved
  }

  /**
   * The walk of the block that statement `from` of `block` opens, with every
   * callee it reaches settled. The module's tables are in `sig`'s instance on
   * entry and on return; a callee of the same module is walked in its own.
   */
  judge(unit: AnalysisUnit, sig: FunctionSig, block: Node, from: i32, returnsByValue: boolean): GraphWalk {
    const instance = sig.instance
    const opened: Node[] = []
    let at = 0
    for (const statement of block.children) {
      if (at >= from) {
        opened.push(statement)
      }
      at++
    }
    let walk = new GraphWalk(this, unit, null, returnsByValue)
    let known = -1
    while (known !== this.summaries.length) {
      if (known >= 0) {
        if (instance !== null) {
          unit.program.leaveInstance()
        }
        this.settle()
        if (instance !== null) {
          unit.program.enterInstance(instance)
        }
      }
      known = this.summaries.length
      walk = new GraphWalk(this, unit, null, returnsByValue)
      walk.statements(opened)
    }
    if (!walk.opaque) {
      walk.solve()
    }
    return walk
  }
}

/**
 * The refusal that stands for the block once its graph is asked: `refused`
 * where the walk cannot place something, none where every member stays inside.
 * Where one leaves, `refused` already names a route, unless it blames a store
 * that may be the graph's own; then it is the first route the graph found.
 */
const judgeArenaGraph = (
  graphs: ArenaGraphs,
  unit: AnalysisUnit,
  sig: FunctionSig,
  refused: LoopScope,
  block: Node,
  from: i32
): LoopScope => {
  const why = refused.why
  if (why === ScopeBar.LoopControl || why === ScopeBar.LoopUnseen || why === ScopeBar.BlockSpawn) {
    return refused
  }
  const returned = sig.returnType
  const handsNothing =
    returned === T_VOID || graphs.table.passesResultByValue(returned, sig.resultAbi(graphs.table))
  const walk = graphs.judge(unit, sig, block, from, handsNothing)
  if (walk.opaque) {
    return refused
  }
  const scope = new LoopScope(block, block)
  if (!walk.hasLeak()) {
    return scope
  }
  const route = walk.firstRoute()
  if (route === null || (why !== ScopeBar.LoopCalleeStores && why !== ScopeBar.LoopStored)) {
    return refused
  }
  scope.why = route.why
  scope.at = route.at
  scope.name = route.name
  return scope
}

/**
 * Every `using a = arena()` block of `sig`'s body under `node`, refused or
 * not. An arrow's body is another function's, and is walked with it.
 */
const findArenaBlocks = (
  unit: AnalysisUnit,
  table: TypeTable,
  facts: FactsTable,
  sig: FunctionSig,
  f: FunctionFacts,
  node: Node,
  graphs: ArenaGraphs,
  out: ArenaFinding[]
): void => {
  if (node.kind === NodeKind.Arrow) {
    return
  }
  if (node.kind === NodeKind.Block) {
    let i = 0
    while (i < node.children.length) {
      const stmt = node.children[i]
      if (isArenaUsing(unit.program, stmt)) {
        let scope = decideArenaBlock(unit, table, facts, sig, f, node, i)
        if (scope.why !== ScopeBar.Nothing) {
          scope = judgeArenaGraph(graphs, unit, sig, scope, node, i)
        }
        const message = arenaBlockMessage(unit, scope, stmt)
        const at = scope.at
        if (at !== null && message.length > 0) {
          out.push(new ArenaFinding(at, message))
        }
      }
      i = i + 1
    }
  }
  for (const child of node.children) {
    findArenaBlocks(unit, table, facts, sig, f, child, graphs, out)
  }
}

/**
 * The refusals of every `using a = arena()` block in one module, judged once
 * the whole-program facts are settled (`Compilation.checkScopes`). Each
 * instantiation of a template is judged over its own tables, as its facts
 * are its own; a lifted arrow is a function of its own and is judged as one.
 */
export const arenaBlockFindings = (
  unit: AnalysisUnit,
  table: TypeTable,
  facts: FactsTable
): ArenaFinding[] => {
  const out: ArenaFinding[] = []
  const program = unit.program
  if (program.source.text.indexOf("arena") < 0) {
    return out
  }
  const graphs = new ArenaGraphs(table, facts)
  for (const sig of program.functions) {
    const body = sig.body()
    const f = facts.get(sig.name)
    if (body === null || f === null || !sig.definedIn(program.source)) {
      continue
    }
    const instance = sig.instance
    if (instance !== null) {
      program.enterInstance(instance)
    }
    findArenaBlocks(unit, table, facts, sig, f, body, graphs, out)
    if (instance !== null) {
      program.leaveInstance()
    }
  }
  return out
}

// ---- The arena-loop diagnostic ------------------------------------------------------------
//
// A WP15 section 8 performance warning, and the one that needs the whole
// program: whether a call leaves memory behind is the fixpoint's answer
// (`netAllocates`), and so is whether the function around the loop gets the
// scope that would take it back. So it is found here, after the analysis, and
// handed to the driver as findings; `Compilation.check` reports them into the
// sink with the checker's warnings. The emitter still reports nothing.

/** One arena-loop warning: where it goes, and what it says. */
export class ArenaFinding {
  node: Node
  message: string

  constructor(node: Node, message: string) {
    this.node = node
    this.message = message
  }
}

/**
 * The arena-loop warnings of one module: a call inside a loop to a function
 * that leaves arena memory behind, whose result does not outlive the pass,
 * where neither a scope around the pass (`decideLoopScopes`) nor one around
 * the function takes that memory back. Each pass adds to memory nothing will
 * release before the function returns, and the function will not release it
 * then either. The message names the first thing that refused the pass its
 * scope, and what refused the function its own.
 *
 * Silent in a function that calls `Arena.mark` itself, because its author is already managing that memory;
 * silent when the result is kept (returned, stored, pushed), because then the
 * program asked for one object per pass; silent in a loop whose pass can
 * `return` what it allocated (`LoopScope.handsBack`), because no bracket
 * could release that pass, so there is no rewrite to name. A generic instantiation is not
 * walked, so that a template instantiated twice warns once, at its template.
 */
export const arenaLoopFindings = (unit: AnalysisUnit, facts: FactsTable): ArenaFinding[] => {
  const out: ArenaFinding[] = []
  for (const sig of unit.program.functions) {
    if (!sig.definedIn(unit.program.source) || sig.instance !== null) {
      continue
    }
    const f = facts.get(sig.name)
    const body = sig.body()
    if (
      f === null ||
      body === null ||
      f.arenaScope ||
      f.managesArena ||
      calleeWhere(facts, f, CALLEE_GARBAGE) === null
    ) {
      continue
    }
    const reason = noScopeReason(unit, facts, f)
    if (reason.length > 0) {
      findArenaLoops(unit, facts, f, reason, body, null, false, false, out)
    }
  }
  return out
}

/**
 * `loop` is the innermost loop around `node` and `reclaimed` says whether a
 * scoped pass encloses it; `head` that `node` is in `loop`'s condition or
 * update, which run outside the bracket its body takes.
 */
const findArenaLoops = (
  unit: AnalysisUnit,
  facts: FactsTable,
  f: FunctionFacts,
  reason: string,
  node: Node,
  loop: LoopScope | null,
  reclaimed: boolean,
  head: boolean,
  out: ArenaFinding[]
): void => {
  if (node.kind === NodeKind.Arrow) {
    return
  }
  if (loop !== null && !reclaimed && !loop.handsBack && node.kind === NodeKind.Call) {
    const callee = unit.program.nodeCallees[node.id]
    const g: FunctionFacts | null = callee === null ? null : facts.get(callee.name)
    const why = head
      ? "the call is in the loop's condition or update, which run outside the scope each pass takes"
      : passReason(unit, loop)
    if (callee !== null && g !== null && leavesGarbage(g) && diesWithPass(f, g, node) && why.length > 0) {
      // One refusal often stops both scopes; it is named once.
      const fn =
        why === reason
          ? `and neither can \`${f.sourceName}\` when it returns`
          : `and \`${f.sourceName}\` cannot release it when it returns because ${reason}`
      out.push(
        new ArenaFinding(
          node.children[0],
          `\`${callee.sourceName}\` leaves arena memory behind on every pass of this loop, which cannot release it ` +
            `after each pass because ${why}, ${fn}, so all of it lives as long as the caller's memory does. Keep ` +
            "what a pass allocates out of locals declared outside the loop and out of memory older than the pass, " +
            "or open the loop body with `using a = arena()`"
        )
      )
    }
  }
  const isLoop = isLoopKind(node)
  const scope: LoopScope | null = isLoop ? loopScopeOf(f, node) : null
  // What a block allocates after its `using a = arena()` is released when the
  // block ends, on every pass that runs it (`arenaBlockFindings` proved it).
  let released = reclaimed
  let i = 0
  while (i < node.children.length) {
    const child = node.children[i]
    released = released || (node.kind === NodeKind.Block && isArenaUsing(unit.program, child))
    // A `for` initialiser and a `for...of` iterable run once, before the first pass.
    const once = (node.kind === NodeKind.For && i === 0) || (node.kind === NodeKind.ForOf && i === 1)
    if (scope === null || once) {
      findArenaLoops(unit, facts, f, reason, child, loop, released, head, out)
    } else if (child === scope.body) {
      findArenaLoops(unit, facts, f, reason, child, scope, reclaimed || scope.scoped, false, out)
    } else {
      findArenaLoops(unit, facts, f, reason, child, scope, reclaimed, scope.scoped, out)
    }
    i = i + 1
  }
}

export const loopScopeOf = (f: FunctionFacts, loop: Node): LoopScope | null => {
  for (const scope of f.loopScopes) {
    if (scope.loop === loop) {
      return scope
    }
  }
  return null
}

/** What refused `loop`'s passes their scope, in words for the diagnostic, or `""`. */
const passReason = (unit: AnalysisUnit, loop: LoopScope): string => {
  const at = loop.at
  const line = at === null ? "" : `${unit.program.source.lineOf(at.start)}`
  const why = loop.why
  if (why === ScopeBar.LoopStored) {
    return `the allocation on line ${line} is stored into memory, where this analysis stops following it`
  }
  if (why === ScopeBar.LoopCalleeStores) {
    return `it calls \`${loop.name}\`, which stores an allocation into memory, where this analysis stops following it`
  }
  if (why === ScopeBar.LoopOuterLocal) {
    return `line ${line} keeps what the pass allocated in \`${loop.name}\`, which is declared outside the loop`
  }
  if (why === ScopeBar.LoopOuterPush) {
    return loop.name.length > 0
      ? `line ${line} grows \`${loop.name}\`, an array older than the pass`
      : `line ${line} grows an array older than the pass`
  }
  if (why === ScopeBar.LoopReturn) {
    return `line ${line} returns what the pass allocated`
  }
  if (why === ScopeBar.LoopUnseen) {
    return `it calls \`${loop.name}\`, whose memory this analysis cannot see`
  }
  if (why === ScopeBar.BlockSpawn) {
    return `line ${line} hands what the pass allocated to a task of \`${loop.name}\`, which runs when that scope joins, after the pass`
  }
  return ""
}

/**
 * The call's result is garbage once the pass is over: a number, a `boolean` or
 * nothing, or a pointer that flows `local` and does not escape.
 */
const diesWithPass = (f: FunctionFacts, g: FunctionFacts, call: Node): boolean => {
  if (g.returnsScalar) {
    return true
  }
  for (const site of f.callSites) {
    if (site.node === call) {
      return site.flow === FLOW_LOCAL && !site.escapes
    }
  }
  return false
}

/**
 * Why `f` has no automatic arena scope, in words for the diagnostic, or `""`
 * when nothing refused it. The order is the rule's, so the reason named is the
 * first one a reader would have to fix.
 */
const noScopeReason = (unit: AnalysisUnit, facts: FactsTable, f: FunctionFacts): string => {
  if (!f.returnsScalar) {
    return "it returns a value that is not a number, a boolean, an enum or nothing"
  }
  if (!f.contained) {
    const site = f.escapeSite
    if (site !== null) {
      return `the allocation on line ${unit.program.source.lineOf(site.start)} is stored into memory, where this analysis stops following it`
    }
    const leaky = calleeWhere(facts, f, CALLEE_ESCAPES)
    if (leaky !== null) {
      return `it calls \`${leaky.sourceName}\`, which stores an allocation into memory, where this analysis stops following it`
    }
  }
  return ""
}

/** What `calleeWhere` looks for. */
const CALLEE_ESCAPES: i32 = 0
const CALLEE_GARBAGE: i32 = 1

/** A callee's allocations are garbage once its result is: it leaves memory behind and lets none of it escape. */
const leavesGarbage = (g: FunctionFacts): boolean => g.netAllocates && g.contained

/** The first callee that lets an allocation escape or leaves garbage, by `mode`. */
const calleeWhere = (facts: FactsTable, f: FunctionFacts, mode: i32): FunctionFacts | null => {
  let c = 0
  while (c < f.callees.size()) {
    const g = facts.get(f.callees.at(c))
    if (
      g !== null &&
      ((mode === CALLEE_ESCAPES && g.allocEscapes) || (mode === CALLEE_GARBAGE && leavesGarbage(g)))
    ) {
      return g
    }
    c = c + 1
  }
  return null
}

/**
 * Where `f`'s `allocLeaks` comes from, when a callee's: `allocLeaks` flows up
 * the call graph, so its callees are searched, depth first, for one none of
 * whose own callees has it, whose leak is its own. A search that only loops
 * back through a recursion names the first callee that has it. Null when no
 * callee of `f` but `f` itself leaks.
 */
const leakRoot = (facts: FactsTable, f: FunctionFacts): FunctionFacts | null => {
  const seen: FunctionFacts[] = [f]
  const root = ownLeak(facts, f, seen)
  if (root === null) {
    return seen.length > 1 ? seen[1] : null
  }
  return root === f ? null : root
}

/**
 * The first function down `f`'s calls with `allocLeaks` none of whose other
 * callees has it: `f` itself when none does. Null when every callee that has
 * it is in `seen`, the functions already searched, or leads only back there.
 */
const ownLeak = (facts: FactsTable, f: FunctionFacts, seen: FunctionFacts[]): FunctionFacts | null => {
  let leaksBelow = false
  let c = 0
  while (c < f.callees.size()) {
    const g = facts.get(f.callees.at(c))
    if (g !== null && g !== f && g.allocLeaks) {
      leaksBelow = true
      // A leak of its own is where the doubt starts, whatever its callees do.
      if (g.leaksItself) {
        return g
      }
      if (!holdsFacts(seen, g)) {
        seen.push(g)
        const found = ownLeak(facts, g, seen)
        if (found !== null) {
          return found
        }
      }
    }
    c = c + 1
  }
  return leaksBelow ? null : f
}

/**
 * The first allocation `f` itself holds past its return, the one
 * `leaksItself` stands for: a site of its own whose flow leaks, or a call
 * to an allocating callee whose result does. `null` when none is on record.
 * With `kept`, `f`'s unit, a value whose only doubt is that it is handed to a
 * function's parameter is skipped: what that function does with it is its
 * own, and the doubt is often only that its parameter fact is conservative.
 */
const ownLeakNode = (
  facts: FactsTable,
  f: FunctionFacts,
  kept: AnalysisUnit | null,
  table: TypeTable
): Node | null => {
  let first: Node | null = null
  let i = 0
  while (i < f.arenaNodes.length && i < f.arenaFlows.length) {
    const node = f.arenaNodes[i]
    if (
      f.arenaFlows[i] === FLOW_LEAKS &&
      (first === null || node.start < first.start) &&
      !handedOn(kept, table, node)
    ) {
      first = node
    }
    i = i + 1
  }
  for (const site of f.callSites) {
    const g = facts.get(site.callee)
    if (
      site.flow === FLOW_LEAKS &&
      g !== null &&
      g.allocates &&
      (first === null || site.node.start < first.start) &&
      !handedOn(kept, table, site.node)
    ) {
      first = site.node
    }
  }
  return first
}

/**
 * Whether `node`, in `unit` when there is one, is handed on rather than kept:
 * an argument to a function, or to `spawnSync`, which is done with it when it
 * returns. An element of an array or object literal is handed on with the
 * literal, and so is one of a literal that is only read (`[a, b].join(",")`).
 */
const handedOn = (unit: AnalysisUnit | null, table: TypeTable, node: Node): boolean => {
  if (unit === null) {
    return false
  }
  let value = node
  let parent = unit.parents.parentOf(value)
  while (
    parent !== null &&
    (parent.kind === NodeKind.Paren ||
      parent.kind === NodeKind.Array ||
      parent.kind === NodeKind.Object ||
      parent.kind === NodeKind.Property)
  ) {
    value = parent
    parent = unit.parents.parentOf(value)
  }
  const found = classifyUse(unit, table, value).kind
  if (found === USE_ARGUMENT || (value !== node && (found === USE_NONE || found === USE_READ))) {
    return true
  }
  const call: Node | null = parent === null ? null : unit.parents.parentOf(parent)
  if (parent === null || parent.kind !== NodeKind.List || call === null || call.kind !== NodeKind.Call) {
    return false
  }
  const name = unit.program.nodeCallees[call.id] === null ? builtinNameOf(unit.program, call) : ""
  return name === "spawnSync" || name === "spawnSyncTo"
}

/** Whether `list` holds `f`. */
const holdsFacts = (list: FunctionFacts[], f: FunctionFacts): boolean => {
  for (const g of list) {
    if (g === f) {
      return true
    }
  }
  return false
}

// ---- The kept-memory diagnostic (NL9019) --------------------------------------------------
//
// The arena-loop warning speaks at the loop, about a callee whose memory piles
// up there. This one speaks at the callee: a function that answers no memory
// and could release all it allocates, but keeps an allocation of its own,
// called directly from a loop pass that releases nothing. Each call keeps one
// more, so memory grows with every pass however small the function looks, and
// the fix is in the function. It is found across every module, because the
// loop is often a dependency's (a server's event loop calls the program's
// handler). A temporary dropped deeper in a chain of callees that answer no
// memory is the arena-loop warning's, at the loop (`CalleeDrops` in
// `arena-report.ts`). Memory kept behind a direct callee that answers memory
// is `--explain-memory`'s to name, not this warning's.

/**
 * The functions a loop pass that takes no scope calls directly: memory one of
 * them keeps goes to the pass, and the pass keeps it. Nothing further down
 * the call graph is followed, and no call is excused for the object it
 * receives: a function runs on every pass the moment a pass calls it. Every
 * module and every instantiation is walked, with its own side tables
 * installed, because a loop that calls a function parameter calls the
 * argument inside the instantiation.
 */
export const loopReachedFunctions = (
  units: AnalysisUnit[],
  table: TypeTable,
  facts: FactsTable
): StringSet => {
  const reached = new StringSet()
  for (const unit of units) {
    const program = unit.program
    for (const sig of program.functions) {
      const f = facts.get(sig.name)
      const body = sig.body()
      if (!sig.definedIn(program.source) || f === null || body === null) {
        continue
      }
      const instance = sig.instance
      if (instance !== null) {
        program.enterInstance(instance)
      }
      collectPassCalls(program, table, f, body, false, false, reached)
      if (instance !== null) {
        program.leaveInstance()
      }
    }
  }
  return reached
}

/**
 * Each function a call or `new` under `node` runs, when it runs on a pass
 * that releases nothing: `inLoop` says a loop encloses `node`, `released` that
 * a scoped pass or a `using a = arena()` block does.
 */
const collectPassCalls = (
  program: CheckedProgram,
  table: TypeTable,
  f: FunctionFacts,
  node: Node,
  inLoop: boolean,
  released: boolean,
  reached: StringSet
): void => {
  if (node.kind === NodeKind.Arrow) {
    return
  }
  if (inLoop && !released) {
    const callee = calleeAt(program, table, node)
    if (callee !== null) {
      reached.add(callee.name)
    }
  }
  const isLoop = isLoopKind(node)
  const scope: LoopScope | null = isLoop ? loopScopeOf(f, node) : null
  let free = released
  let i = 0
  while (i < node.children.length) {
    const child = node.children[i]
    free = free || (node.kind === NodeKind.Block && isArenaUsing(program, child))
    // A `for` initialiser and a `for...of` iterable run once, before the first pass.
    const once = (node.kind === NodeKind.For && i === 0) || (node.kind === NodeKind.ForOf && i === 1)
    const pass = isLoop && !once
    // The condition and the update run outside the bracket the body takes.
    const scoped = pass && scope !== null && scope.scoped && child === scope.body
    collectPassCalls(program, table, f, child, inLoop || pass, pass ? released || scoped : free, reached)
    i = i + 1
  }
}

/**
 * The NL9019 warnings of one module: each function `reached` names (a direct
 * callee of an unscoped loop pass, `loopReachedFunctions`) that answers no
 * memory, would take a scope of its own but for an allocation it holds where
 * this analysis does not prove it dead (`leaksItself`), and so keeps what it
 * allocates on every call. Reported
 * at the function, naming the first allocation it holds. A function that
 * calls `Arena.mark`, files a task or fills a parameter keeps its memory on
 * purpose, and one refused its scope for another reason is `--explain-memory`'s
 * to explain: the rewrites named here would not give it one. A generic
 * function warns once, at its template. The caller asks `mayKeepMemory`
 * first, which also answers no when elision is off.
 */
export const keptMemoryFindings = (
  unit: AnalysisUnit,
  table: TypeTable,
  facts: FactsTable,
  reached: StringSet
): ArenaFinding[] => {
  const out: ArenaFinding[] = []
  const program = unit.program
  // The declarations already warned at, by node id: instances share their template's.
  const said = new StringSet()
  for (const sig of program.functions) {
    const f = facts.get(sig.name)
    const body = sig.body()
    if (
      !sig.definedIn(program.source) ||
      f === null ||
      body === null ||
      !reached.has(sig.name) ||
      said.has(`${sig.decl.id}`)
    ) {
      continue
    }
    const instance = sig.instance
    if (instance !== null) {
      program.enterInstance(instance)
    }
    const held = keptOwnAllocation(unit, table, facts, sig, f, body)
    if (instance !== null) {
      program.leaveInstance()
    }
    if (held !== null) {
      said.add(`${sig.decl.id}`)
      out.push(
        new ArenaFinding(
          sig.decl,
          `\`${f.sourceName}\` keeps an allocation on every call and runs on every pass of a loop that releases ` +
            "nothing, so the memory it keeps grows with every pass: the first allocation it holds is on line " +
            `${program.source.lineOf(held.start)}, where this analysis does not prove it dead when the function ` +
            "returns (a local assigned more than once, or an array of its own). " +
            "Give each value its own `const`, open a block with `using a = arena()` around the work, or keep " +
            "what must outlive the call in a region"
        )
      )
    }
  }
  return out
}

/** The first allocation `f` holds of its own when it answers no memory and holds nothing else; `null` otherwise. */
const keptOwnAllocation = (
  unit: AnalysisUnit,
  table: TypeTable,
  facts: FactsTable,
  sig: FunctionSig,
  f: FunctionFacts,
  body: Node
): Node | null => {
  if (
    sig.role === ROLE_CONSTRUCTOR ||
    f.arenaScope ||
    !f.leaksItself ||
    f.managesArena ||
    f.feedsTasks ||
    f.fillsParam >= 0 ||
    noScopeReason(unit, facts, f).length > 0 ||
    keptAllocation(unit, table, facts, f, body) === null
  ) {
    return null
  }
  return ownLeakNode(facts, f, unit, table)
}

/**
 * Whether NL9019 could warn in any of `units` at all: some function there may
 * keep an allocation of its own. When none can, the whole-program walk of
 * `loopReachedFunctions` is skipped; with elision off, nothing is kept.
 */
export const mayKeepMemory = (units: AnalysisUnit[], facts: FactsTable): boolean => {
  if (facts.noElision) {
    return false
  }
  for (const unit of units) {
    for (const sig of unit.program.functions) {
      const f = facts.get(sig.name)
      if (f !== null && f.leaksItself && !f.arenaScope && sig.definedIn(unit.program.source)) {
        return true
      }
    }
  }
  return false
}

// ---- `--explain-memory` -------------------------------------------------------------------
//
// The arena-loop warning above speaks only where it can name a callee whose
// memory piles up and a rewrite. A long-running program needs the wider
// answer: every loop whose passes allocate and keep what they allocated, and
// every function that answers no memory yet keeps what it allocated, each with
// the first thing that refused its scope. The facts are the ones the emitter
// reads, so the report and the IR cannot disagree, and nothing here changes a
// decision.
//
// A function that answers memory is left out: what it allocates goes to its
// caller with the result, and whether that caller gives it back is the
// caller's line in the report (a scoped pass or function releases everything
// its callees bumped, temporaries included).

/** What `--explain-memory` found across the root package's modules: the lines, and the counts its summary adds up. */
export class MemoryReport {
  notes: ArenaFinding[]
  /** Loops whose passes allocate, and how many of them keep what they allocated. */
  loops: i32
  loopsKept: i32
  /** Functions that answer no memory and leave memory behind, and how many of them keep it. */
  functions: i32
  functionsKept: i32

  constructor() {
    this.notes = []
    this.loops = 0
    this.loopsKept = 0
    this.functions = 0
    this.functionsKept = 0
  }
}

/** Why no automatic scope is taken under `--no-elision`. */
const NO_ELISION_REASON: string = "`--no-elision` takes no automatic scope"

/** Why a function that calls `Arena.mark` takes no automatic scope, after its subject. */
const ARENA_MARK_REASON: string =
  "calls `Arena.mark` itself, and no automatic scope moves the position it reads"

/**
 * The `--explain-memory` lines of one module, in the order the program lists
 * its functions (declared ones, then instantiations) and, in each function,
 * the function's own line first and then its loops in source order. A
 * generic function, or one that takes a function parameter, has no signature
 * but its instantiations, and one of them can keep what another lets go, so
 * each is explained under its own name, with its own side tables installed.
 */
export const explainMemory = (
  unit: AnalysisUnit,
  table: TypeTable,
  facts: FactsTable,
  out: MemoryReport
): void => {
  const program = unit.program
  for (const sig of program.functions) {
    const f = facts.get(sig.name)
    const body = sig.body()
    if (!sig.definedIn(program.source) || f === null || body === null) {
      continue
    }
    const instance = sig.instance
    if (instance !== null) {
      program.enterInstance(instance)
    }
    explainFunction(unit, table, facts, sig, f, body, out)
    if (instance !== null) {
      program.leaveInstance()
    }
  }
}

/** The `--explain-memory` lines of one function: its own, then its loops'. */
const explainFunction = (
  unit: AnalysisUnit,
  table: TypeTable,
  facts: FactsTable,
  sig: FunctionSig,
  f: FunctionFacts,
  body: Node,
  out: MemoryReport
): void => {
  const entry = unit.program.entryMain
  const isMain = entry !== null && entry === sig
  // A function that answers memory hands what it allocated to its caller
  // (see the header): only one that answers none can keep it. One with no
  // scope of its own still keeps nothing when every allocation it leaves is
  // inside a scoped pass or a `using a = arena()` block. A constructor
  // answers the object it builds.
  if (f.returnsScalar && sig.role !== ROLE_CONSTRUCTOR && (f.arenaScope || f.netAllocates)) {
    out.functions = out.functions + 1
    const kept: Node | null = f.arenaScope ? null : keptAllocation(unit, table, facts, f, body)
    if (kept !== null) {
      out.functionsKept = out.functionsKept + 1
      const until = isMain ? "for the rest of the run" : "until the memory of its caller is released"
      const reason = keptReason(unit, table, facts, f, kept)
      out.notes.push(
        new ArenaFinding(sig.decl, `\`${f.sourceName}\` keeps what it allocates ${until}, because ${reason}`)
      )
    }
  }
  // Every loop of the body has its entry in `f.loopScopes`
  // (`collectLoopScopes` descends into each statement that can hold one).
  if (f.allocates) {
    explainLoops(unit, table, facts, f, isMain, body, null, null, out)
  }
}

/**
 * The first allocation under `body` that is still held when the function
 * returns: an allocation of its own, or a call or `new` that leaves memory
 * behind, outside every scoped pass and every `using a = arena()` block.
 * Null when there is none.
 */
const keptAllocation = (
  unit: AnalysisUnit,
  table: TypeTable,
  facts: FactsTable,
  f: FunctionFacts,
  body: Node
): Node | null => {
  const starts: i32[] = []
  const ends: i32[] = []
  collectReleased(unit, f, body, starts, ends)
  let first = firstLeavingCall(unit.program, table, facts, body, starts, ends)
  for (const node of f.arenaNodes) {
    if (
      within(body, node) &&
      !inReleased(node, starts, ends) &&
      (first === null || node.start < first.start)
    ) {
      first = node
    }
  }
  return first
}

/**
 * The source ranges under `node` whose allocations go back before the
 * function returns: the body of a scoped pass, and a block from its
 * `using a = arena()` declaration to its end.
 */
const collectReleased = (
  unit: AnalysisUnit,
  f: FunctionFacts,
  node: Node,
  starts: i32[],
  ends: i32[]
): void => {
  if (node.kind === NodeKind.Arrow) {
    return
  }
  const isLoop = isLoopKind(node)
  const scope: LoopScope | null = isLoop ? loopScopeOf(f, node) : null
  for (const child of node.children) {
    if (scope !== null && scope.scoped && child === scope.body) {
      starts.push(child.start)
      ends.push(child.end)
    } else if (node.kind === NodeKind.Block && isArenaUsing(unit.program, child)) {
      starts.push(child.start)
      ends.push(node.end)
      return
    } else {
      collectReleased(unit, f, child, starts, ends)
    }
  }
}

/** Whether `node` lies in one of the ranges `collectReleased` found. */
const inReleased = (node: Node, starts: i32[], ends: i32[]): boolean => {
  let i = 0
  while (i < starts.length && i < ends.length) {
    if (node.start >= starts[i] && node.end <= ends[i]) {
      return true
    }
    i = i + 1
  }
  return false
}

/** The first call or `new` under `node`, outside the released ranges, that leaves memory behind. */
const firstLeavingCall = (
  program: CheckedProgram,
  table: TypeTable,
  facts: FactsTable,
  node: Node,
  starts: i32[],
  ends: i32[]
): Node | null => {
  if (node.kind === NodeKind.Arrow || inReleased(node, starts, ends)) {
    return null
  }
  if (leavesMemory(program, table, facts, node)) {
    return node
  }
  for (const child of node.children) {
    const hit = firstLeavingCall(program, table, facts, child, starts, ends)
    if (hit !== null) {
      return hit
    }
  }
  return null
}

/**
 * Why `f` has no scope, for `--explain-memory`: `noScopeReason`'s answer
 * where it has one, and the refusals that answer leaves to other rules.
 */
const keptReason = (
  unit: AnalysisUnit,
  table: TypeTable,
  facts: FactsTable,
  f: FunctionFacts,
  kept: Node
): string => {
  if (facts.noElision) {
    return NO_ELISION_REASON
  }
  // `Arena.mark` refuses a pass its scope, not the function (`ScopeBar.LoopControl`).
  const reason = noScopeReason(unit, facts, f)
  if (reason.length > 0) {
    return reason
  }
  if (f.feedsTasks) {
    return "a task it files holds what it allocated after it returns"
  }
  if (f.fillsParam >= 0 && f.fillsParam < f.paramNames.length) {
    return `it fills \`${f.paramNames[f.fillsParam]}\` with what it allocated, and that memory is its caller's`
  }
  const program = unit.program
  const line = program.source.lineOf(kept.start)
  // A leak of its own is the one to fix first: a callee's would not
  // give this function its scope back while its own remains.
  if (f.leaksItself) {
    const held = ownLeakNode(facts, f, null, table)
    const where =
      held === null ? "" : `; the first allocation it holds is on line ${program.source.lineOf(held.start)}`
    return (
      "an allocation it makes is held where this analysis does not prove it dead when it returns (a local " +
      `assigned more than once, an array of its own, or a callee that keeps its argument)${where}`
    )
  }
  // What a callee leaves behind is the caller's to release, and with no
  // scope of its own this function releases none of it.
  // A `new` of the function's own whose constructor leaves nothing is the
  // allocation kept, not a call to blame.
  const callee: FunctionSig | null = leavesMemory(program, table, facts, kept)
    ? calleeAt(program, table, kept)
    : null
  if (callee !== null) {
    const what = facts.get(callee.name) === null ? ", which this analysis cannot see into," : ""
    return `\`${callee.sourceName}\`${what} called on line ${line}, leaves memory behind that no scope of this function takes back`
  }
  const root: FunctionFacts | null = f.allocLeaks ? leakRoot(facts, f) : null
  if (root !== null) {
    return (
      `it calls into \`${root.sourceName}\`, which holds an allocation this analysis does not prove dead, and ` +
      `that doubt passes to every caller, so it does not prove dead what line ${line} allocates either`
    )
  }
  return `what line ${line} allocates is held where this analysis cannot prove it dead when the function returns`
}

/**
 * Every loop under `node` whose passes allocate: counted, and explained when
 * it keeps what a pass allocated. `pass` is the innermost scoped loop around
 * `node` and `block` the innermost `using a = arena()` declaration whose block
 * holds it, either of which is where kept memory goes back. Lines go out in
 * source order, so a `do...while` condition follows its body.
 */
const explainLoops = (
  unit: AnalysisUnit,
  table: TypeTable,
  facts: FactsTable,
  f: FunctionFacts,
  isMain: boolean,
  node: Node,
  pass: LoopScope | null,
  block: Node | null,
  out: MemoryReport
): void => {
  if (node.kind === NodeKind.Arrow) {
    return
  }
  const isLoop = isLoopKind(node)
  const scope: LoopScope | null = isLoop ? loopScopeOf(f, node) : null
  let inner = pass
  let lateCondition: Node | null = null
  let until = ""
  if (scope !== null) {
    // The condition and the update run outside the bracket the body takes,
    // so what they allocate stays whether or not the body is scoped.
    const condition = loopCondition(node)
    const update = loopUpdate(node)
    const conditionKeeps = condition !== null && passCallsAllocate(unit, table, f, facts, condition)
    const updateKeeps = update !== null && passCallsAllocate(unit, table, f, facts, update)
    // The pass decision read `netAllocates` with every scope in place, and
    // walked no pass it refused for `Arena.mark`; `--no-elision` took the
    // scopes away, so a call into a function a scope had emptied allocates again.
    // A callee this analysis cannot see may allocate: the pass is listed
    // with that reason rather than counted as allocating nothing.
    const unwalked = facts.noElision || scope.why === ScopeBar.LoopControl
    const allocates =
      scope.allocates ||
      (!scope.scoped && callsUnseen(unit.program, table, facts, scope.body)) ||
      (unwalked && passCallsAllocate(unit, table, f, facts, scope.body))
    if (allocates || conditionKeeps || updateKeeps) {
      out.loops = out.loops + 1
      // A pass with no scope still keeps nothing when every allocation in it
      // goes back with a scoped loop or a `using a = arena()` block inside it.
      const bodyKeeps =
        allocates && !scope.scoped && keptAllocation(unit, table, facts, f, scope.body) !== null
      if (bodyKeeps || conditionKeeps || updateKeeps) {
        out.loopsKept = out.loopsKept + 1
      }
      until = keptUntil(unit, f, isMain, pass, block)
      if (bodyKeeps) {
        const reason = loopKeptReason(unit, facts, scope)
        out.notes.push(
          new ArenaFinding(node, `this loop keeps what each pass allocates ${until}, because ${reason}`)
        )
      }
      if (conditionKeeps && condition !== null) {
        if (node.kind === NodeKind.Do) {
          lateCondition = condition
        } else {
          out.notes.push(headNote(condition, "condition", until))
        }
      }
      if (updateKeeps && update !== null) {
        out.notes.push(headNote(update, "update", until))
      }
      if (scope.scoped) {
        inner = scope
      }
    }
  }
  let held = block
  for (const child of node.children) {
    if (node.kind === NodeKind.Block && isArenaUsing(unit.program, child)) {
      held = child
    }
    let childPass = pass
    if (scope !== null && child === scope.body) {
      childPass = inner
    }
    explainLoops(unit, table, facts, f, isMain, child, childPass, held, out)
  }
  if (lateCondition !== null) {
    out.notes.push(headNote(lateCondition, "condition", until))
  }
}

/** The line for a loop condition or update that allocates on every pass. */
const headNote = (head: Node, part: string, until: string): ArenaFinding =>
  new ArenaFinding(
    head,
    `this loop's ${part} allocates on every pass, outside the scope a pass takes, and keeps it ${until}`
  )

/** The node of `loop` that is tested before or after every pass, or null for a `for...of`. */
const loopCondition = (loop: Node): Node | null => {
  switch (loop.kind) {
    case NodeKind.While:
      return loop.children.length > 0 ? loop.children[0] : null
    case NodeKind.Do:
    case NodeKind.For:
      return loop.children.length > 1 ? loop.children[1] : null
    default:
      return null
  }
}

/** The node of a `for` that runs after every pass, or null. */
const loopUpdate = (loop: Node): Node | null =>
  loop.kind === NodeKind.For && loop.children.length > 2 ? loop.children[2] : null

/** Where a loop's kept memory goes back: the nearest bracket around it, or the function's own end. */
export const keptUntil = (
  unit: AnalysisUnit,
  f: FunctionFacts,
  isMain: boolean,
  pass: LoopScope | null,
  block: Node | null
): string => {
  const source = unit.program.source
  // The nearer of the two brackets releases first.
  if (block !== null && (pass === null || block.start > pass.loop.start)) {
    return `until the \`using a = arena()\` block of line ${source.lineOf(block.start)} ends`
  }
  if (pass !== null) {
    return `until the pass of the loop on line ${source.lineOf(pass.loop.start)} ends`
  }
  if (f.arenaScope) {
    return `until \`${f.sourceName}\` returns`
  }
  return isMain ? "for the rest of the run" : `until the memory of \`${f.sourceName}\`'s caller is released`
}

/** Why a loop that allocates has no scope of its own, for `--explain-memory`. */
export const loopKeptReason = (unit: AnalysisUnit, facts: FactsTable, scope: LoopScope): string => {
  if (facts.noElision) {
    return NO_ELISION_REASON
  }
  if (scope.why === ScopeBar.LoopControl) {
    return `the function ${ARENA_MARK_REASON}`
  }
  const reason = passReason(unit, scope)
  return reason.length > 0 ? reason : "nothing proves that what a pass allocated is unreachable once it ends"
}
