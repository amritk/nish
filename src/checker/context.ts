// What every checker pass is given (stage0's `src/checker/context.ts`), for stage1
// (docs/wp14-selfhost.md, milestone S3).
//
// One object rather than the four arguments the passes would otherwise
// thread, and it is where D1's error-value threading lives: `error` reports
// and returns, it never throws, so a caller decides whether to carry on with
// a sentinel or stop. stage0's `src/` throws a `CompileError` from 292 sites and
// catches it in six; every one of those catches becomes a status test here.

import { Diagnostic, DiagnosticSink, Edit, SourceFile } from "../diagnostics/diagnostics"
import { Lexer } from "../syntax/lexer"
import { StringMap, StringSet } from "../support/map"
import { Node, NodeKind } from "../syntax/nodes"
import {
  CheckedProgram,
  DeferredConstraint,
  FunctionBindings,
  FunctionSig,
  Instantiation,
  StructInfo,
  StructInstantiation,
  TemplateInfo,
} from "./program"
import { Local, STORAGE_PARAM, Scope } from "./symbols"
import { T_ERROR, T_F64, T_I32, TypeTable } from "./types"

/** `number` is `i32` by default and `f64` under `--number-mode f64`. */
export const NUMBER_MODE_I32: i32 = 0
export const NUMBER_MODE_F64: i32 = 1

export const LOOP_ITERATION: i32 = 0
export const LOOP_SWITCH: i32 = 1
/** A labelled block: a target of `break` with its label only. */
export const LOOP_BLOCK: i32 = 2

/**
 * A `switch` being checked: the variables a clause assigns, read before the
 * clauses are, and what they read as at each way out to the statement after
 * it — a `break`, the last clause falling out of the bottom, and a value no
 * label matches — so they are joined over exactly those.
 */
export class SwitchFrame {
  locals: Local[]
  exits: Scope[]
  /** The scope the `switch` itself is in, where a clause's own scopes end. */
  outer: Scope
  /** Every variable a clause's tests narrowed on the way to one of `exits`. */
  tested: Local[]

  constructor(locals: Local[], outer: Scope) {
    this.locals = locals
    this.exits = []
    this.outer = outer
    this.tested = []
  }
}

/**
 * One type an exported signature or an exported class's field writes, held
 * until every struct of the module has its fields: whether it holds a
 * `declare class` (WP27 S4.1) is a walk through the records it names, and a
 * record declared further down has no fields yet (`checkExportedLayouts`).
 * `foreign` is an exported `declare function`'s use, which no build accepts.
 */
export class ExportedLayoutUse {
  position: string
  node: Node
  type: i32
  foreign: boolean

  constructor(type: i32, position: string, node: Node, foreign: boolean) {
    this.position = position
    this.node = node
    this.type = type
    this.foreign = foreign
  }
}

/** A number that a `const` a loop declares may key an index by (`LoopFlow.keys`). */
export class FlowKey {
  name: string
  /** The number, as `indexKey` spells it. */
  key: string
  /** Whether the `const` has no annotation, so that a copy of it is keyed by the number too. */
  literal: boolean

  constructor(name: string, key: string, literal: boolean) {
    this.name = name
    this.key = key
    this.literal = literal
  }
}

/**
 * One loop's dataflow pre-pass (`src/checker/loop-flow.ts`): the union and enum
 * variables the loop names and the enum paths it may test or change, and what
 * each may hold at the loop's head, at a `do`'s condition and after the loop,
 * as bit sets as wide as the type — a
 * union's variants in its order and then `null`, an enum's members in
 * declaration order — laid end to end in one array. An empty array is a point
 * no path reaches. The checker records
 * what its own walk of the body found at each `break` and `continue`, and
 * the pre-pass compares the two once the body is checked.
 */
export class LoopFlow {
  stmt: Node
  /** `while`, `do`, `for` or `for-of`, for the trace. */
  kind: string
  /** The scope the loop is checked in, where its names are looked up. */
  scope: Scope
  /** The variables the pass tracks, and from `plain` on the paths. */
  locals: Local[]
  plain: i32
  enums: boolean[]
  /** Per local, the variant or the member type each bit stands for. */
  members: i32[][]
  /** Per local, the word its set starts at in every state. */
  at: i32[]
  /** Per local, how many words its set takes. */
  words: i32[]
  /** The state where every local may hold anything it is declared to: its variants or members, and `null` when it is nullable. */
  full: i32[]
  /** `full` without `null`. */
  allv: i32[]
  /**
   * Per local, the value of each member of the enum it holds, or of its tag
   * enum for a union: what the sets `flowKnown` answers in range over.
   */
  domain: i32[][]
  /** Per union local, where each variant's tag is in `domain`; empty for an enum, whose members are its domain. */
  tagAt: i32[][]
  /** The names a declaration in the loop binds, which shadow the variables outside it. */
  declared: string[]
  /** The names the loop declares more than once. */
  redeclared: string[]
  /** The `const` declarations in the loop that have an initializer. */
  consts: Node[]
  /** The numbers those may key an index by, listed when the loop tracks a path. */
  keys: FlowKey[]
  /** The head of a `while`, `for` or `for...of`, and the entry of a `do`'s body, once the pass is done. */
  entry: i32[]
  /** The body's end and continues: what a `do`'s condition and a `for`'s update read. */
  join: i32[]
  after: i32[]
  breaks: i32[]
  conts: i32[]
  /** What the checker's own widening left each local at the head, before the pre-pass narrowed it. */
  widened: i32[]
  /**
   * Every bit of each path a store the checker's widening could not place may
   * have written, and none of the rest: that widening reads names before the
   * loop, where the `i` of `xs[i].k` is not declared yet. Empty when the loop
   * tracks no path.
   */
  loose: i32[]
  /** What the head was narrowed to: `entry` within `widened`. */
  imposed: i32[]
  /** What the checker found at the end of the body and at each `continue`. */
  realBack: i32[]
  /** What the checker found at each `break`. */
  realBreaks: i32[]
  status: string
  /** The diagnostics already reported when the loop began. */
  errors: i32
  /** Whether the pre-pass ran to its end over this loop: a loop it gave up on changes nothing. */
  active: boolean

  constructor(stmt: Node, kind: string, scope: Scope, errors: i32) {
    this.active = false
    this.stmt = stmt
    this.kind = kind
    this.scope = scope
    this.locals = []
    this.plain = 0
    this.enums = []
    this.members = []
    this.at = []
    this.words = []
    this.full = []
    this.allv = []
    this.domain = []
    this.tagAt = []
    this.declared = []
    this.redeclared = []
    this.consts = []
    this.entry = []
    this.join = []
    this.after = []
    this.breaks = []
    this.conts = []
    this.widened = []
    this.loose = []
    this.keys = []
    this.imposed = []
    this.realBack = []
    this.realBreaks = []
    this.errors = errors
    this.status = "none"
  }
}

export class CheckContext {
  /** Shared by every module of one compilation, so a type id means one thing. */
  table: TypeTable
  program: CheckedProgram
  sink: DiagnosticSink
  source: SourceFile
  numberMode: i32
  /**
   * How many annotations resolved here went through `number`, which is i32
   * or f64 as `--number-mode` says. A reader that must not depend on the
   * mode (a `declare class` field) compares it before and after resolving.
   */
  numberSpellings: i32
  /**
   * `--strict-exports`, which is the default. Off, a non-exported function
   * keeps external linkage, and the WP15 §8 walk says so at a call inside a
   * loop; nothing else in the checker reads it, because linkage is the
   * emitter's business.
   */
  strictExports: boolean
  /**
   * The build is for wasm: `--target wasm32…` or `--profile wasi`, the test
   * `src/checker/visibility.ts` makes. The WP34 N3 host builtins (`Date.now`,
   * `crypto.getRandomValues`, `statMtimeSync`, `signalFd`, `readSignal`) read
   * it to refuse themselves there, since `runtime-host.c` is empty on that
   * target; set by the driver after construction, and false everywhere else.
   */
  wasm: boolean
  /**
   * WP48: a compact class's links are 32-bit offsets in this build. True for
   * a native target; false on wasm32, where a pointer is already 4 bytes, and
   * under the AddressSanitizer harness (`NISH_ASAN` in the compiler's
   * environment), whose runtime mallocs every block outside the range. Set
   * by the driver after construction.
   */
  compressLinks: boolean
  /**
   * WP48: the names of every compact class in the compilation, shared by all
   * its modules' contexts. A module lays out its fields before it binds its
   * imports, so a link to an imported class is told by name here, not
   * through `program.struct`. Filled by `Checker.markCompact`.
   */
  compactNames: StringSet
  /**
   * The build is for wasm with no WASI under it (`isFreestandingWasmBuild`),
   * whose runtime has no stdin: `nish:term` reads it to refuse itself there.
   * Set with `wasm`, and false everywhere else.
   */
  wasmFreestanding: boolean
  /**
   * The build makes a module a page instantiates (`buildsPageModule`): a
   * freestanding wasm build or an `--emit-dts` compile, where a C global and
   * `cErrno` are refused. Set with `wasm`, and false everywhere else.
   */
  pageModule: boolean
  /**
   * The module as a failure's `location` names it (WP67): a library module by
   * its package-relative name (`std/failure.ts`), any other by its path from
   * the root package's directory, so the string names no machine.
   */
  sitePath: string
  /**
   * `--deterministic` (WP50 §9): every transcendental and float `%` is
   * `std/math.ts`'s, as on a page module, and a NaN's bits are the quiet one.
   */
  deterministic: boolean
  /**
   * WP28: the build is in the compatibility dialect (`opts.compat`), which
   * `errorFeature` names when it refuses a construct. Set with `wasm`.
   */
  compat: boolean
  /**
   * WP28: the compatibility features this build allows
   * (`opts.compatFeatures`), empty for the strict dialect. Set with `compat`;
   * a site asks through `compatAllows`, never reads it.
   */
  compatFeatures: string[]
  /**
   * WP28 `optional-params`: each wrapper `liftDefaults` built for a function
   * with a default that is not a constant (`src/features/compat/defaults.ts`), and beside it
   * at the same position the function it stands in front of and the number
   * of arguments it takes. Empty without the feature.
   */
  defaultImpls: Node[]
  defaultArities: i32[]
  defaultWrappers: Node[]
  /**
   * WP28 `optional-params`, in a build without it: each parameter whose
   * default a wrapper would evaluate with it, so that the refusal of that
   * default names the feature (`liftDefaults`).
   */
  defaultLifted: Node[]
  /**
   * WP28 `overloads`: each bodiless declaration written before an
   * implementation of the same name (`src/features/compat/overloads.ts`), and beside it at
   * the same position, in `overloadOf`, that implementation. Under `--compat`
   * the signatures are lifted out of the tree, so no pass after the checker
   * sees them; a strict build records them only to name the feature when it
   * refuses one.
   */
  overloadSignatures: Node[]
  overloadOf: Node[]
  /**
   * WP28 C1: the parameters written `x?: T` under the `optional-params`
   * feature, by signature and position, and their locals once a body declares
   * them. A read of one is refused unless it is `optionalRead`, the left
   * operand of the `??` being checked (`docs/LANGUAGE.md`, "The compatibility
   * dialect").
   */
  optionalSigs: FunctionSig[]
  optionalAt: i32[]
  optionalLocals: Local[]
  optionalRead: Node | null
  /** Function source name -> index into `program.functions`, for clash checks. */
  sigs: StringMap
  /** The program has an entry point, so `process.argv` may be read. */
  entryHasMain: boolean
  /**
   * Every module's context, this one's included, so a check may resolve a
   * name in the scope of the module that wrote it. Filled by `Compilation`
   * before bodies are checked; empty for a single module.
   */
  peers: CheckContext[]
  /** The function whose body is being checked, for `return` and `this`. */
  current: FunctionSig | null
  /**
   * WP18: the type parameters in scope, bound to the types this instantiation
   * gives them. Non-empty only while an instantiation's signature is resolved
   * or its body is checked, and read by `resolveReference` — which is the whole
   * of how `T` becomes `i32`.
   */
  typeBindings: StringMap
  /**
   * WP29: the compile-time function parameters in scope, bound to the
   * functions this instantiation was given. Empty outside an instantiation's
   * body, and read by `checkCall`, which is the whole of how `f(x)` becomes a
   * direct call to `square`.
   */
  functionBindings: FunctionBindings
  /**
   * WP29: while the body of an arrow argument is checked, the scopes and the
   * function bindings of every function it is written inside, innermost last.
   * Nothing in them is visible to the arrow, which becomes a function of its
   * own; they are kept only so that reading one is refused as a capture,
   * naming what was captured, rather than as an unknown name.
   */
  arrowOuterScopes: Scope[]
  arrowOuterFunctions: FunctionBindings[]
  /**
   * A property path an enum test reads — `h.k`, `this.k`, `xs[0].kind` — and
   * the variable each stands for, so a test narrows what the path holds as it
   * would a local's (`pathVariable` in `src/checker/expressions.ts`): `pathLocals[i]`
   * is the path `pathKeys[i]` written from the variable `pathRoots[i]` and
   * first read as `pathNodes[i]`, and `thisRoot` stands for `this`.
   */
  pathLocals: Local[]
  pathRoots: Local[]
  pathKeys: string[]
  pathNodes: Node[]
  thisRoot: Local
  /** How many variables have been given a `$n` index key (`Local.pathIndex`). */
  pathIndexCount: i32
  /**
   * WP49: the call node an `await` is checking as its operand — the one call
   * to an async function that is not refused as unawaited (-1 for none).
   */
  awaitedCall: i32
  /**
   * WP27 S4.1: the id of the member expression that may read a nested layout
   * field, or -1. A read of one is the address of a struct inside its object,
   * so it is legal only as the receiver of a further member or as an
   * argument a `declare function` borrows. Those callers set it before
   * checking the read, standing in for a parent pointer as `forOfWalk` does.
   */
  embeddedRead: i32
  /**
   * WP99 S7: the id of the last parameter of the `declare function` the form
   * sweep is in, when it is a rest, or -1. `collectParams` judges that one's
   * spelling, so the sweep, which has no types yet, does not refuse it.
   */
  variadicParam: i32
  /**
   * WP29: parallel to `arrowOuterScopes`, each arrow being checked, its own
   * parameter scope, and what it may read of its function's names, one of the
   * `CAPTURE_*` modes (`src/features/parallel/parallel.ts`): every arrow argument but one given
   * to `expose` or `exposeWith` may read the `const` locals and the parameters
   * (`captureOuter` in `src/checker/generics.ts`), each one it reads becoming a
   * parameter declared in that scope, and the mode says whose rules hold of
   * it: an ordinary call's, a data-parallel form's or a scope's task's.
   */
  arrowFns: FunctionSig[]
  arrowScopes: Scope[]
  arrowModes: i32[]
  /** The instantiation whose body is being checked, so a request from it records its parent. */
  currentInstance: Instantiation | null
  /**
   * The struct instantiation whose members are being collected, or whose method
   * body is being checked (WP18 G5). It is the struct half of `currentInstance`
   * and the chain the struct termination rule walks — a field's type is
   * resolved during collection rather than while a body runs, so this is what
   * makes `class Nest<T> { inner: Nest<T[]> | null }` refusable by name.
   */
  currentStructInstance: StructInstantiation | null
  /**
   * WP18 G6: pass 1 is still running, so a struct instantiation's constraints
   * are written down in `deferredConstraints` rather than checked. Cleared once
   * every import is bound, when every class a type argument can name has its
   * `implements` clause.
   */
  constraintsDeferred: boolean
  deferredConstraints: DeferredConstraint[]
  /**
   * Node ids a once-per-template diagnostic has been reported against (WP18
   * G6). A template's body is checked once per instantiation, and a mistake in
   * it is the template's, so the second instantiation refuses it silently.
   */
  reportedOnce: StringSet
  /**
   * What `src/checker/hygiene.ts` found in this module's bodies, held back rather than
   * reported: the compilation adds them only once every other rule has passed
   * (`Compilation.reportHygiene`), so they never bury the error that matters.
   */
  hygiene: Diagnostic[]
  /** Requested but not yet checked, FIFO so the enumeration order is the discovery order. */
  pending: Instantiation[]
  /**
   * Instantiated structs whose `implements` and definite-assignment checks are
   * still owed. They wait for the same reason a declared struct's do: both need
   * every struct in the module to have its members, and an instantiation can be
   * requested by an annotation resolved before the interface it implements has
   * been collected.
   */
  pendingFinish: StructInfo[]
  /** The exported types `checkExportedLayouts` walks once the module's structs have their fields. */
  exportedLayoutUses: ExportedLayoutUse[]
  /**
   * The loops, `switch`es and labelled blocks enclosing the statement being
   * checked, innermost last, each with its label or `""`. A plain `break`
   * marks the innermost loop or `switch`, a labelled one the statement its
   * label names; `continue` needs a real loop, because a `switch` on the stack
   * is a `break` target only, as it is in JavaScript.
   */
  loopKinds: i32[]
  loopBreaks: boolean[]
  loopLabels: string[]
  /** Each one's frame in `switchFrames`, or -1 for a loop, which has none. */
  loopFrames: i32[]
  /** The `switch`es enclosing the statement being checked, innermost last. */
  switchFrames: SwitchFrame[]
  /** The loops enclosing the statement being checked, innermost last, each with its pre-pass. */
  flowFrames: LoopFlow[]
  /**
   * The expression of the statement being checked, when it is an expression
   * statement. `console.log` and the other `void` builtins may only appear
   * there; stage0 asks the node's parent, and this is the parent pointer the
   * tree does not have, recorded by the one caller that knows.
   */
  statementExpression: Node | null
  /**
   * WP49: the statement being checked when it is one an `await` may stand at
   * the top of — an expression statement, a `let`/`const` or a `return`.
   */
  awaitStatement: Node | null
  /**
   * WP32: the `for...of` whose iterable is being checked, while it is. A
   * `keys()` or `values()` call of the global `Map` or `Set` is legal only as
   * that iterable, and `checkMethodCall` asks this rather than a parent
   * pointer the tree does not have, as `statementExpression` does.
   */
  forOfWalk: Node | null
  /**
   * Set by `error` and cleared at the start of each statement: the statement
   * has already been refused, so nothing further *in it* is checked or
   * reported.
   *
   * This is stage0's `throw` in a language that has none. Both compilers
   * recover per statement — `checkStatements` wraps each one in a `try` there
   * — but stage0's throw abandons the rest of the statement it came from and
   * stage1 carried on through it, reporting every consequence of the first
   * mistake where stage0 reported the mistake. Under `--number-mode f64` over
   * a program written for i32 mode that is the difference between one
   * diagnostic and several, and it was about 950 rows of `--parity`
   * (WP19 §A3).
   */
  errored: boolean

  constructor(
    table: TypeTable,
    program: CheckedProgram,
    sink: DiagnosticSink,
    numberMode: i32,
    strictExports: boolean
  ) {
    this.table = table
    this.program = program
    this.sink = sink
    this.source = program.source
    this.numberMode = numberMode
    this.numberSpellings = 0
    this.strictExports = strictExports
    this.wasm = false
    this.compressLinks = false
    this.compactNames = new StringSet()
    this.wasmFreestanding = false
    this.pageModule = false
    this.sitePath = ""
    this.deterministic = false
    this.compat = false
    this.compatFeatures = []
    this.defaultImpls = []
    this.defaultArities = []
    this.defaultWrappers = []
    this.defaultLifted = []
    this.overloadSignatures = []
    this.overloadOf = []
    this.optionalSigs = []
    this.optionalAt = []
    this.optionalLocals = []
    this.optionalRead = null
    this.sigs = new StringMap()
    this.entryHasMain = false
    this.peers = []
    this.current = null
    this.loopKinds = []
    this.loopBreaks = []
    this.loopLabels = []
    this.loopFrames = []
    this.switchFrames = []
    this.flowFrames = []
    this.statementExpression = null
    this.awaitStatement = null
    this.awaitedCall = -1
    this.forOfWalk = null
    this.embeddedRead = -1
    this.variadicParam = -1
    this.errored = false
    this.typeBindings = new StringMap()
    this.functionBindings = new FunctionBindings()
    this.arrowOuterScopes = []
    this.arrowOuterFunctions = []
    this.pathLocals = []
    this.pathRoots = []
    this.pathKeys = []
    this.pathNodes = []
    this.thisRoot = new Local("this", T_ERROR, false, STORAGE_PARAM)
    this.pathIndexCount = 0
    this.arrowFns = []
    this.arrowScopes = []
    this.arrowModes = []
    this.currentInstance = null
    this.currentStructInstance = null
    this.constraintsDeferred = true
    this.deferredConstraints = []
    this.reportedOnce = new StringSet()
    this.hygiene = []
    this.pending = []
    this.pendingFinish = []
    this.exportedLayoutUses = []
  }

  /**
   * WP28: whether this build's dialect allows compatibility feature `name`.
   * Every site that accepts a construct only under `--compat` asks here.
   */
  compatAllows(name: string): boolean {
    for (const feature of this.compatFeatures) {
      if (feature === name) {
        return true
      }
    }
    return false
  }

  /**
   * `error`, for a construct compatibility feature `feature` accepts and this
   * build's dialect does not allow: the message, then a note naming the
   * feature, after one naming the dialect when the build is in the
   * compatibility one (WP28 §5.2). The same once-per-statement guard.
   */
  errorFeature(node: Node, message: string, feature: string): void {
    if (this.errored) {
      return
    }
    const diagnostic = new Diagnostic(this.source, node.start, node.end, "error", message)
    if (this.compat) {
      diagnostic.notes.push(`this program's dialect is \`compat=${this.compatFeatures.join(",")}\``)
    }
    diagnostic.notes.push(`add \`${feature}\` to \`nish.compat\` in package.json to accept it`)
    this.sink.add(diagnostic)
    this.errored = true
  }

  /**
   * Report against a node's own span. Nothing is thrown; the caller decides —
   * but the *first* diagnostic inside a statement is the only one it gets,
   * because that is what stage0's `throw` leaves behind. Dropping the rest
   * here rather than at each call site is what makes it complete: a check that
   * reports without going through `checkStatement` or `checkExpression` — the
   * `switch` clause rules, say — would otherwise keep talking about a
   * statement stage0 had already left.
   */
  error(node: Node, message: string): void {
    this.errorAtSpan(node.start, node.end, message)
  }

  /**
   * Report against a span the tree has no node for, and poison the statement.
   *
   * The guard and the flag live here rather than at each `errorAt*` below, so
   * that a fifth of them cannot be written without the invariant `error`'s
   * comment describes. What each caller supplies is the span and nothing else.
   */
  errorAtSpan(start: i32, end: i32, message: string): void {
    if (this.errored) {
      return
    }
    this.sink.report(this.source, start, end, message)
    this.errored = true
  }

  /**
   * `error` with a machine-applicable fix (`Edit`, in `src/diagnostics/diagnostics.ts`):
   * the same span, the same message and the same once-per-statement guard, so
   * a fix is never reported for a statement that has already said something.
   * Build the edits with `edit`, and attach them only when applying all of
   * them keeps the program's meaning — when in doubt, call `error` instead.
   */
  errorFix(node: Node, message: string, edits: Edit[]): void {
    if (this.errored) {
      return
    }
    this.sink.reportFix(this.source, node.start, node.end, message, edits)
    this.errored = true
  }

  /** `performance` with a machine-applicable fix, on the terms `errorFix` states. */
  performanceFix(node: Node, message: string, edits: Edit[]): void {
    this.sink.reportPerformanceFix(this.source, node.start, node.end, message, edits)
  }

  /**
   * One edit of this module's source: replace the bytes `[start, end)` with
   * `text`, or insert `text` at `start` when `end === start`. The offsets are
   * the ones a `Node` carries, so a span is usually a node's or a piece of one.
   */
  edit(start: i32, end: i32, text: string): Edit {
    return new Edit(start, end, text)
  }

  /**
   * The edit that deletes the statement `node`, its `;` with it. A statement
   * alone on its line takes the line with it, indentation and newline, so the
   * fixed file has no blank line where it stood; one that shares its line
   * loses only itself and the spaces after it.
   */
  deleteStatement(node: Node): Edit {
    const text = this.source.text
    let end = node.end
    while (end >= 0 && end < text.length && (text.charCodeAt(end) === 32 || text.charCodeAt(end) === 9)) {
      end = end + 1
    }
    if (
      end >= 0 &&
      end < text.length &&
      text.charCodeAt(end) === 59 &&
      (node.end === 0 || text.charCodeAt(node.end - 1) !== 59)
    ) {
      end = end + 1
      while (end >= 0 && end < text.length && (text.charCodeAt(end) === 32 || text.charCodeAt(end) === 9)) {
        end = end + 1
      }
    }
    let start = node.start
    while (start > 0 && (text.charCodeAt(start - 1) === 32 || text.charCodeAt(start - 1) === 9)) {
      start = start - 1
    }
    const lineStart = start === 0 || text.charCodeAt(start - 1) === 10
    const lineEnd = end === text.length || text.charCodeAt(end) === 10 || text.charCodeAt(end) === 13
    if (lineStart && lineEnd) {
      if (end < text.length && text.charCodeAt(end) === 13) {
        end = end + 1
      }
      if (end < text.length && text.charCodeAt(end) === 10) {
        end = end + 1
      }
      return new Edit(start, end, "")
    }
    return new Edit(lineEnd ? start : node.start, end, "")
  }

  /**
   * The byte offset of a binary node's operator token, or -1 when it cannot
   * be found. The tree keeps the operator as `text` and no span for it, so a
   * scratch lexer skips the trivia after the left operand — the parser's own
   * rule for whitespace and comments — and the token it lands on has to be
   * that text, before the right operand starts. A fix that rewrites the
   * operator replaces `operatorStart(node)` to `+ node.text.length`.
   */
  operatorStart(node: Node): i32 {
    if (node.children.length !== 2) {
      return -1
    }
    const scan = new Lexer(this.source.text)
    scan.pos = node.children[0].end
    scan.skipTrivia()
    const at = scan.pos
    const op = node.text
    const fits = at + op.length <= node.children[1].start
    return fits && this.source.text.substring(at, at + op.length) === op ? at : -1
  }

  /**
   * Report against the module specifier of an `import`, which stage0 has as a
   * node (`imp.node.moduleSpecifier`) and this tree does not: `nodes.ts` keeps
   * the specifier as *text* on the import, so the span is recovered from the
   * source by walking back from the statement's end to the string's quotes.
   * The alternative is a child node for it, which would change the layout
   * `nodes.ts` documents, the `--emit-ast` golden and the parser oracle's
   * translation, all to move a caret.
   */
  errorAtSpecifier(node: Node, message: string): void {
    if (this.errored) {
      return
    }
    const text = this.source.text
    let end = node.end
    while (end > node.start && text.charCodeAt(end - 1) !== 34 && text.charCodeAt(end - 1) !== 39) {
      end = end - 1
    }
    let start = end - 1
    const quote = start >= node.start ? text.charCodeAt(start) : 0
    while (start > node.start && text.charCodeAt(start - 1) !== quote) {
      start = start - 1
    }
    if (start <= node.start || end <= start) {
      // No string literal to point at (the parser already said so); the
      // statement itself is the best span left.
      this.error(node, message)
      return
    }
    this.errorAtSpan(start - 1, end, message)
  }

  /**
   * Report against the *property name* of a member access rather than the whole
   * access. stage0 hands `expr.name` to the error and stage1's tree has no node
   * for the name — it is `text` on the member itself — so the span is the tail
   * of the access, which is exactly what `expr.name` covers there
   * (`propertyCheckers.nullable` in stage0's `src/checker/nullable.ts`). Without this the
   * caret sits under `g` where stage0 puts it under `paramNames`.
   */
  errorAtProperty(member: Node, message: string): void {
    this.errorAtSpan(member.end - member.text.length, member.end, message)
  }

  /**
   * Report against the *key* of an object-literal property rather than the
   * whole `key: value`, which is where stage0 puts it (`prop.name` in
   * stage0's `src/validator.ts`). The key is the property's own first `text.length`
   * bytes, because `parseObjectLiteral` accepts only a plain identifier there.
   *
   * It and `errorAtProperty` are mirror images — the head of a node's `text`
   * and the tail of it — and both exist because `nodes.ts` has no child node
   * for a name. A third of them is the signal to carry a `textStart` on `Node`
   * instead; two are cheaper than four bytes on every node in the program.
   */
  errorAtKey(property: Node, message: string): void {
    this.errorAtSpan(property.start, property.start + property.text.length, message)
  }

  /**
   * Report a WP15 §8 performance warning against a node's own span. It never
   * poisons anything and never reaches the exit code: the compilation goes on
   * exactly as it would have without it.
   */
  performance(node: Node, message: string): void {
    this.sink.reportPerformance(this.source, node.start, node.end, message)
  }

  /**
   * Report a deprecation warning against a node's own span, with the edits
   * that take it away: a form that still compiles, exactly as it did, and that
   * the language is going to remove or keeps for ported code only.
   * Once per node, through `reportedOnce` as `errorOnce` does it: a template's
   * body is checked once per instantiation, and the call is still one call in
   * the source. The key is prefixed so it never answers for an error's.
   */
  deprecation(node: Node, message: string, edits: Edit[]): void {
    const key = `deprecation ${node.id}`
    if (!this.reportedOnce.has(key)) {
      this.reportedOnce.add(key)
      this.sink.reportDeprecationFix(this.source, node.start, node.end, message, edits)
    }
  }

  /**
   * Report a mistake in a generic template's body the first time one of its
   * instantiations reaches it, and refuse it without a word every time after
   * (WP18 G6). The statement and the body are poisoned either way, exactly as
   * `error` poisons them, so the second instantiation stops where the first
   * one did rather than carrying on over a node whose type it never recorded.
   */
  errorOnce(node: Node, start: i32, message: string): void {
    this.errorOnceAs(node, start, message, `${node.id}`)
  }

  /** `errorOnce` where one node may be refused for more than one reason: once for each `key`. */
  errorOnceAs(node: Node, start: i32, message: string, key: string): void {
    if (this.reportedOnce.has(key)) {
      this.errored = true
    } else {
      this.reportedOnce.add(key)
      this.errorAtSpan(start, node.end, message)
    }
    const current = this.current
    if (current !== null) {
      current.poisoned = true
    }
  }
  /** `errorOnce` with a machine-applicable fix, on the terms `errorFix` states. */
  errorOnceFix(node: Node, message: string, edits: Edit[]): void {
    const key = `${node.id}`
    if (this.reportedOnce.has(key)) {
      this.errored = true
    } else {
      this.reportedOnce.add(key)
      this.errorFix(node, message, edits)
    }
    const current = this.current
    if (current !== null) {
      current.poisoned = true
    }
  }

  /**
   * WP29: whether `name` would be read from a function an arrow argument is
   * written inside — a local, a parameter, `this` or a function parameter of
   * it — rather than from the arrow's own scope or the module. The caller
   * has already looked in the arrow's scope, which shadows these.
   */
  capturesOuter(name: string): boolean {
    for (const scope of this.arrowOuterScopes) {
      if (scope.lookup(name) !== null) {
        return true
      }
    }
    for (const bindings of this.arrowOuterFunctions) {
      if (bindings.get(name) !== null) {
        return true
      }
    }
    return false
  }

  /**
   * The function `name` is bound to where it is a function parameter of a
   * function around the arrow being checked, or `null` where it is anything
   * else. A local of any of those functions wins over a function parameter,
   * in the order `capturesOuter` looks.
   */
  outerFunction(name: string): FunctionSig | null {
    for (const scope of this.arrowOuterScopes) {
      if (scope.lookup(name) !== null) {
        return null
      }
    }
    for (const bindings of this.arrowOuterFunctions) {
      const bound = bindings.get(name)
      if (bound !== null) {
        return bound
      }
    }
    return null
  }

  /** The `CAPTURE_*` mode of the innermost arrow being checked, or `CAPTURE_NONE` (0) outside any. */
  arrowMode(): i32 {
    const depth = this.arrowModes.length
    return depth === 0 ? 0 : this.arrowModes[depth - 1]
  }

  /** Report and answer the sentinel type, for the many callers that want both. */
  errorType(node: Node, message: string): i32 {
    this.error(node, message)
    return T_ERROR
  }

  /** The source text a node covers, for a message that quotes what was written. */
  textOf(node: Node): string {
    // A destructuring pattern's read (`Parser.lowerPattern`) spans its key
    // or slot, and its receiver is written elsewhere: `{ inner: q } = p` is
    // quoted as the `p.inner` it reads. A written member or element starts
    // where its receiver does (`Parser.parseMemberName`, `parseElement`), so
    // no other node takes this branch.
    if (
      (node.kind === NodeKind.Member || node.kind === NodeKind.Index) &&
      node.children.length > 0 &&
      node.children[0].start > node.start
    ) {
      const receiver = this.textOf(node.children[0])
      return node.kind === NodeKind.Member
        ? `${receiver}.${node.text}`
        : `${receiver}[${node.children[1].text}]`
    }
    return this.source.text.substring(node.start, node.end)
  }

  /** `number` as this compilation lowers it. */
  numberType(): i32 {
    return this.numberMode === NUMBER_MODE_I32 ? T_I32 : T_F64
  }

  /** The function called `name` in this module, or `null`. */
  signature(name: string): FunctionSig | null {
    const at = this.sigs.get(name, -1)
    return at < 0 ? null : this.program.functions[at]
  }

  /** The generic template called `name` in this module, or `null` (WP18). */
  template(name: string): TemplateInfo | null {
    return this.program.template(name)
  }

  /** Register a function under its source name and add it to the module. */
  addFunction(sig: FunctionSig): void {
    this.sigs.set(sig.sourceName, this.program.functions.length)
    this.program.functions.push(sig)
  }

  /** Enter a loop (`LOOP_ITERATION`), a `switch` (`LOOP_SWITCH`) or a labelled block (`LOOP_BLOCK`). */
  pushLoop(kind: i32, label: string): void {
    this.loopKinds.push(kind)
    this.loopBreaks.push(false)
    this.loopLabels.push(label)
    this.loopFrames.push(kind === LOOP_ITERATION ? -1 : this.switchFrames.length - 1)
  }

  /** Leave it, answering whether a `break` targeted it. */
  popLoop(): boolean {
    const broke = this.loopBreaks[this.loopBreaks.length - 1]
    this.loopKinds.pop()
    this.loopBreaks.pop()
    this.loopLabels.pop()
    this.loopFrames.pop()
    return broke
  }
}
