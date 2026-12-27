// The composer behind `--emit-ts` (wp33 §3): it writes one checked module back
// out as TypeScript by walking its tree and asking four row hooks, in a fixed
// order, whether a node needs other text under Node than it has in the source.
//
// Nothing is printed from the tree. A node no hook rewrites is written as the
// bytes of its own source span, with each child that did change spliced in, so
// a module in which nothing changed comes back byte for byte, comments and
// layout included. That is the property the `emit-ts` identity fixtures pin,
// and it is why the composer records *edits* against the source rather than a
// new text: a top-level statement that comes back unchanged contributes none.
//
// The four hooks live in `src/emit-ts-{numbers,strings,records,control}.ts`.
// Each one is a function of the shape `(walk, node, operands) => string | null`
// and answers `null` for a node it has nothing to say about. A row stage fills
// its own file and touches nothing else here: the call order below is the
// whole of the dispatch, so adding a rewrite never means editing the composer.
//
// A generic body is walked once per instance with that instance's tables
// installed (`CheckedProgram.enterInstance`), because a hook reads the type of
// a node and the types differ per instance. TypeScript has one copy of the
// body, so two instances that would write it differently cannot both be
// right; that is reported as an internal error naming the node, not guessed.
//
// A hook may also put statements before the statement its node is part of, for
// a rewrite that JavaScript cannot spell as an expression (`x.orReturn()`, which
// returns from the function). It asks `walk.canHoist()` first and, when that
// answers true, calls `walk.hoist(text)` once per statement, in the order they
// run; `walk.temporary()` names a local for it. The composer writes them ahead
// of the enclosing statement, each on its own line at that statement's
// indentation. It answers true only where moving the node's evaluation to the
// start of its statement keeps the program's meaning:
//
// - the node is evaluated exactly once whenever its statement runs, so it is
//   not the right of `&&`, `||` or `??`, a branch of `?:`, a loop's condition
//   or update, an `if` or loop body that is not a block, a `case` label, a
//   field initializer, a concise arrow body, a link of an optional chain past
//   its first `?.` or an argument of one, or a module-level statement
//   (`hoistChild` lists the positions that are; a block's statements start
//   afresh, so a nested function's block body hoists into itself); and
// - nothing ran in the statement before it that the move would reorder it
//   against, except what an earlier hoist already moved: an effect (a call, a
//   `new`, an assignment, `++`, `--`, or a declarator with an initializer,
//   which binds a name a later declarator may read), an operation that may
//   panic (an integer `/` or `%`, or checked arithmetic, neither proven), or
//   a read of a field or an element, which the node may change.
//   `this.pos + this.read().orReturn()` reads `this.pos` first, and
//   `a / b + f().orReturn()` may stop at the division first, so neither is
//   hoisted. A read of a local blocks the hoist only when the node itself
//   writes something (`n + g(n++).orReturn()`): an arrow is handed what it
//   captures as an argument and may not assign to it, so no call can write a
//   local, and an assignment to it before the node is an effect already.
//
// A hook that cannot hoist writes the node some other way; the control row
// has one for every node it hoists.

import { checksOverflow } from "../analysis/bounds"
import { isBuiltinFunction } from "../checker/builtins"
import { Edit, SourceFile } from "../diagnostics/diagnostics"
import { controlRow } from "./control"
import { numbersRow } from "./numbers"
import { recordsRow } from "./records"
import { stringsRow } from "./strings"
import { StringSet } from "../support/map"
import {
  DYN_SPECIFIER,
  isBuiltinSpecifier,
  isExecutorCall,
  isNetExport,
  nishExport,
  PANIC_SPECIFIER,
} from "../checker/nish-modules"
import { FLAG_FOREIGN, FLAG_OPTIONAL, FLAG_TYPE_ONLY, Node, NodeKind, isPatternName } from "../syntax/nodes"
import { CheckedProgram, ImportBinding, Instantiation, STRUCT_INTERFACE } from "../checker/program"
import { sourceOrder } from "../checker/script"
import { FAILURE_SPECIFIER } from "../checker/std-modules"
import { StringBuilder } from "../support/strings"
import {
  TEMPORAL_GLOBAL,
  TEMPORAL_SPECIFIER,
  isTemporalTypeName,
  temporalExport,
} from "../features/temporal/global"
import { isInteger, TypeTable } from "../checker/types"

/**
 * The names a module may use without importing them, because Nish declares
 * them ambiently, that `nish/runtime` exports under the same name. A call to
 * one of these is what makes the composer add an import line: Node has no
 * ambient `write` or `toI32`, so the emitted module has to ask for it.
 *
 * `signalFd` and `readSignal` are absent on purpose: they are refused
 * (NL4011), not imported.
 */
const AMBIENT_NAMES: string =
  " write writeError panic readFileSync" +
  " writeFileSync appendFileSync mkdirSync" +
  " isDirectorySync readdirSync realpathSync getenv spawnSync spawnSyncTo" +
  " spawn kill waitPid availableParallelism totalMemory setNice setIdlePriority setCpuAffinity" +
  " monotonicNanos wallClockNanos statMtimeSync lstatOwnerModeSync geteuid isExecutableSync toI32 toI64" +
  " toF64 f64ToBits f32ToBits bitsToF64 bitsToF32 ctSelect ctEq mulHigh mulHighIsNative parseInt parseFloat secureZero" +
  " Ok Err arena readStdin waitStdin isTerminal terminalSize setRawMode" +
  " setTerminalRestore renameSync unlinkSync writeBytes mkdirSyncMode spawnPiped" +
  " spawnPipedWithin spawnWithFds fileOpen fileReadAt fileSize fileClose readBytesSync createFileSync "

/**
 * The width types `nish/runtime` declares (`runtime/core.d.ts`), and the
 * typed-array aliases, which it declares as the arrays they are in Nish
 * (`Int32Array` is `i32[]`). Node's type stripping erases them, so the `import type` line the driver writes for them
 * is only there for a reader running `tsc` over the output.
 */
const WIDTH_TYPES: string =
  " i32 i64 u8 u16 u32 u64 f32 f64 integer Int32Array Float32Array Float64Array BigInt64Array "

/**
 * The width types `nish/runtime` does not declare, so the output declares each
 * one the module spells (`narrowAliases`).
 */
const NARROW_TYPES: string = " i8 i16 "

/**
 * The declarations of the `NARROW_TYPES` in `names`, or "" for none. Each answer
 * is a whole literal, so the driver's loop over the modules keeps no string.
 */
export const narrowAliases = (names: StringSet): string => {
  if (names.has("i8")) {
    return names.has("i16") ? "type i8 = number\ntype i16 = number\n" : "type i8 = number\n"
  }
  return names.has("i16") ? "type i16 = number\n" : ""
}

/**
 * What the output declares where the module spells the ambient `HostHandle`:
 * `nish/runtime` has none. It is runtime/nish.d.ts's shape, keyed by a string
 * and not a `unique symbol`, since two declarations of a `unique symbol` are
 * two types and the page's host function would refuse the reading's handle.
 * tsc takes `0` and a handle of the same kind, and refuses any other number
 * and another kind, as nish does.
 */
export const HOST_HANDLE_ALIAS: string =
  "type HostHandle<K extends string> = (number & { readonly __nishHostKind: K }) | 0\n"

/** The message NL4011 carries; `src/diagnostics/codes.ts` keys the code on it. */
export const SIGNAL_REFUSAL: string =
  "--emit-ts cannot yet write signalFd, readSignal or nish:net, whose translation is not local to its statement"

/**
 * The message NL4017 carries. Node polls no descriptor JavaScript can name,
 * so a wait on one has no translation; `sleep` has, a timer.
 */
const WAIT_REFUSAL: string =
  "--emit-ts cannot write readable or writable from nish:async: Node has no wait on a descriptor's readiness that a task can await; keep the program native"

/**
 * The message the bounded waits and the cancellation calls of `nish:async`
 * carry: Node's timers and promises have no task a cancel could reach.
 */
export const CANCEL_REFUSAL: string =
  "--emit-ts cannot write readableWithin, writableWithin, WaitOutcome, taskId, cancel, cancelled or cancelAfter from nish:async: a Node promise is not a task the executor can cancel; keep the program native"

/** The module `lend` comes from, which `lendImports` takes it out of. */
const ASYNC_LEND_SPECIFIER: string = "nish:async"

/**
 * The message NL4015 carries. A region is an allocator swap, and the runtime
 * the output imports (`nish/runtime`) has no regions to swap to yet.
 */
export const REGION_REFUSAL: string =
  "--emit-ts cannot yet write a module that imports nish:region, whose regions the TypeScript runtime does not answer; keep it native"

/** The message NL4013 carries; `src/diagnostics/codes.ts` keys the code on it. */
const INSTANCES_REFUSAL: string =
  "--emit-ts cannot write this generic, whose instances would be written as different TypeScript: an element held inline in one and by reference in another, or two element types whose zeros, literals or arithmetic differ; write a function per element type"

/** The message NL4014 carries; `src/diagnostics/codes.ts` keys the code on it. */
const UNTYPED_REFUSAL: string =
  "--emit-ts cannot write this generic, which no instance reaches: its body copies or zero-fills an element whose type only an instance would say; call it with the element type it is for, or write a function per element type"

/** The message NL4010 carries; `src/diagnostics/codes.ts` keys the code on it. */
const FOREIGN_REFUSAL: string =
  "--emit-ts cannot write a module that declares C functions; keep it native and import it through --emit-napi"

/** Add `imp` to `types` when it is one of the types `importFailure` bound under its own name. */
const addFailureType = (types: StringSet, imp: ImportBinding): void => {
  if (imp.specifier === FAILURE_SPECIFIER && imp.localName === imp.importedName) {
    types.add(imp.localName)
  }
}

/**
 * One module's walk: the tables the hooks read, and what the walk learns on
 * the way that the driver needs once it is over (the helpers to import, the
 * width types spelled, the refusals). A hook receives it as its first argument
 * and may call `helperName`; everything else on it is the composer's.
 */
export class Walk {
  program: CheckedProgram
  source: SourceFile
  /** The compilation's types, which `mayPanic` reads a node's base type in. */
  table: TypeTable
  /**
   * Per node id, the first entry of `instances` whose function was declared by
   * that node, or -1; `instanceNext` chains the rest. Two arrays rather than a
   * list per node because the tables are per id everywhere else too.
   */
  instanceHead: i32[]
  instanceNext: i32[]
  instances: Instantiation[]
  /**
   * Per node id, whether the node is a generic function or method, or the
   * constructor of a generic class, that no instance reaches: the native build
   * compiles no body for it, and the checker typed none, so it is walked
   * `untyped`, and written with a throwing body where its text would need those
   * types (`needsTypes`, or a row that asked for one: `typeMiss`).
   */
  stubbed: boolean[]
  /**
   * The nodes of the instance being walked, children before parents, each with
   * the text a row wrote for it (empty where none did): the first that differs
   * between two instances is where they are refused. In a body no instance
   * reaches (`untyped`), only the nodes that set `instanceChoice`.
   */
  choiceNodes: Node[]
  choiceTexts: string[]
  /** Every name the emitted module must import from `nish/runtime`, in first-use order. */
  helpers: StringSet
  /** Every name the emitted module must import from `nish/math`, in first-use order. */
  mathNames: StringSet
  /**
   * Every name the emitted module must import from `nish/failure`, in
   * first-use order: a type as `type Error`, a value as itself.
   */
  failureNames: StringSet
  /** The failure types the checker imported for this module because it declares none of them (`importFailure`). */
  failureTypes: StringSet
  /** Every width type the module spells, in first-use order. */
  widths: StringSet
  /** The `NARROW_TYPES` the module spells, which the output declares for itself (`narrowAliases`). */
  narrows: StringSet
  /** Every identifier the module spells but an ambient call's callee: the names a helper must not be imported as. */
  names: StringSet
  /**
   * The local names this module imports that name only a type: an interface
   * or a type alias. Node's type stripping erases an `import` element only
   * when it says `type`, so each is written with one.
   */
  typeNames: StringSet
  /** The import specifiers the driver rewrites, and what each becomes. */
  specifierFrom: string[]
  specifierTo: string[]
  /** The nodes the module is refused at, with the message for each. */
  refusedAt: Node[]
  refusals: string[]
  /** Each declaration `stub` marked, by node id, and the name it is warned about by. */
  stubIds: i32[]
  stubNames: string[]
  /** The declarations written with a throwing body while `warnStubs` held, with the warning for each. */
  stubbedAt: Node[]
  stubWarnings: string[]
  /** An internal error the walk ran into, or the empty string. */
  failure: string
  /** The import line `usesStorage` adds, written by the driver for a module with a storage `new`, else empty. */
  storageImport: string
  /** The statements hoisted out of the current statement so far, in order. */
  preludes: string[]
  /**
   * WP50 §5.4: each module storage `new` of this module, by node id, and its
   * index in the program's layouts, which `STORAGE_FILE` exports as `s<slot>`
   * (`src/emit-ts/storage.ts`).
   */
  storageIds: i32[]
  storageSlots: i32[]
  /** The list the node being walked is an element of, or `null`: where a pattern's head finds its names. */
  list: Node | null
  /**
   * The operands of the node the rows were last asked about. A node's last
   * child is walked last, so while the rows are asked about a call, these are
   * its argument list's when that list was walked: each argument's text, which
   * the list's own spliced text no longer separates.
   */
  lastOperands: Operands | null
  /**
   * WP28 C1: the wrappers `src/features/compat/defaults.ts` built in front of a function with
   * a default that is not a constant. They are not in the source, whose text
   * still carries the defaults, so the walk writes nothing for them.
   */
  defaultWrappers: Node[]
  /** The node's index in `list`, above; beside `temps` so neither is padded. */
  listAt: i32
  /** The next number `temporary` tries. */
  temps: i32
  /**
   * `--deterministic`: a call the checker bound to `nish/math` (`Math.sin`,
   * `f64ToBits`, ...) is written as a call to that function, which runs the
   * same instructions as the native build, rather than as the platform's.
   */
  deterministic: boolean
  /**
   * The build's dialect admits `optional-chaining` (WP28 C1): an element read
   * inside a `?.` chain is left to the chain, which skips it on a missing
   * link. A strict build keeps its `idx(a?.b, i)`, byte for byte.
   */
  optionalChaining: boolean
  /**
   * A body no instance reaches is being walked. Its nodes have no types, so
   * the rows that need none rewrite it as they would any code and the rest
   * leave it as written; a copy or a zero that an element type would decide
   * is refused (NL4014) in the program's own modules, since no instance says
   * which, and written as a stub in the standard library's.
   */
  untyped: boolean
  /** An instance's tables are installed, so a template node is walked as itself. */
  inInstance: boolean
  /** The module walked is `std/failure.ts`, whose error classes extend the platform's `Error` (`failureClassRow`). */
  failureModule: boolean
  /** The second or a later instance of one template is being walked: its refusals were already recorded. */
  repeat: boolean
  /**
   * The records row met a copy or a zero in an `untyped` body that only an
   * instance's types could settle, so the body is refused (NL4014) or stubbed.
   */
  instanceChoice: boolean
  /**
   * Whether a stub written with a throwing body is warned about, and a copy
   * or zero an untyped body would choose is refused: the driver's answer, true
   * for the program's own modules and false for the standard library's, whose
   * bodies (`insertAt`, `Channel.send` and the like) are not the reader's to
   * change and are written as stubs without a word.
   */
  warnStubs: boolean
  /**
   * A row asked for the type of a node in the untyped body being walked and
   * found none, where a type would decide its text: the body is written as a
   * stub, since the text JavaScript's meaning gives it may not be native's.
   */
  typeMiss: boolean
  /** Set once a module storage `new` is written (`storageIds`), so the driver imports `STORAGE_FILE`. */
  usesStorage: boolean
  /** Whether the module spells the ambient `HostHandle`, which the output declares for itself (`HOST_HANDLE_ALIAS`). */
  hostHandle: boolean
  /** The node being walked may hoist, by its position alone (`hoistChild`). */
  hoistHere: boolean
  /** What `canHoist` answers to the hook being asked about the current node. */
  hoistable: boolean
  /** An effect, a possible panic or a read of a field or an element ran in the current statement, and was not hoisted. */
  effects: boolean
  /** A local was read in the current statement, outside what was hoisted. */
  localsRead: boolean

  constructor(program: CheckedProgram, table: TypeTable, source: SourceFile, nodeCount: i32) {
    this.program = program
    this.defaultWrappers = []
    this.table = table
    this.source = source
    this.instanceHead = []
    this.stubbed = []
    let i = 0
    while (i < nodeCount) {
      this.instanceHead.push(-1)
      this.stubbed.push(false)
      i = i + 1
    }
    this.instanceNext = []
    this.instances = []
    this.storageIds = []
    this.storageSlots = []
    this.storageImport = ""
    this.usesStorage = false
    this.inInstance = false
    this.failureModule = false
    this.untyped = false
    this.repeat = false
    this.instanceChoice = false
    this.choiceNodes = []
    this.choiceTexts = []
    this.helpers = new StringSet()
    this.deterministic = false
    this.optionalChaining = false
    this.mathNames = new StringSet()
    this.failureNames = new StringSet()
    this.failureTypes = new StringSet()
    for (const imp of program.imports) {
      addFailureType(this.failureTypes, imp)
    }
    // `FailureCode` is an enum, which binding moves to `typeImports`.
    for (const imp of program.typeImports) {
      addFailureType(this.failureTypes, imp)
    }
    this.widths = new StringSet()
    this.narrows = new StringSet()
    this.hostHandle = false
    this.names = new StringSet()
    this.typeNames = new StringSet()
    for (const imp of program.imports) {
      const struct = imp.struct
      const template = imp.structTemplate
      if (
        (struct !== null && struct.kind === STRUCT_INTERFACE) ||
        (template !== null && template.kind === STRUCT_INTERFACE)
      ) {
        this.typeNames.add(imp.localName)
      }
    }
    // An imported enum is a value, and is bound here too; an alias is not.
    for (const imp of program.typeImports) {
      if (program.aliases.get(imp.localName, -1) >= 0) {
        this.typeNames.add(imp.localName)
      }
    }
    this.specifierFrom = []
    this.specifierTo = []
    this.refusedAt = []
    this.refusals = []
    this.stubIds = []
    this.stubNames = []
    this.warnStubs = false
    this.typeMiss = false
    this.stubbedAt = []
    this.stubWarnings = []
    this.failure = ""
    this.hoistHere = false
    this.list = null
    this.listAt = 0
    this.hoistable = false
    this.effects = false
    this.localsRead = false
    this.lastOperands = null
    this.preludes = []
    this.temps = 0
    // Only the instances whose body is in this module: an imported generic is
    // walked by the module that declares it.
    for (const sig of program.functions) {
      const instance = sig.instance
      if (instance !== null && sig.definedIn(source) && sig.decl.id >= 0 && sig.decl.id < nodeCount) {
        this.instanceNext.push(this.instanceHead[sig.decl.id])
        this.instanceHead[sig.decl.id] = this.instances.length
        this.instances.push(instance)
      }
    }
    for (const template of program.templateList) {
      if (template.origin === source && template.count === 0) {
        this.stub(template.decl, nodeCount, template.sourceName)
      }
    }
    // A generic method is minted per receiver; it is uninstantiated only when
    // no receiver's was ever called.
    const called = new StringSet()
    for (const template of program.methodTemplateList) {
      if (template.count > 0) {
        called.add(`${template.decl.id}`)
      }
    }
    for (const template of program.methodTemplateList) {
      if (template.origin === source && !called.has(`${template.decl.id}`)) {
        this.stub(template.decl, nodeCount, template.sourceName)
      }
    }
    // A class template no type argument list reached: every method of it, its
    // constructor, whose stub throws before any field could be read, and every
    // field initializer, whose stub throws in its place. Stubbing an
    // initializer is safe because no instance of the class is ever built, so
    // it never runs. A static member is not a template member: it is typed
    // once, outside any instance, and reaches the composer with its types.
    for (const template of program.structTemplateList) {
      if (template.origin === source && template.count === 0 && template.decl.kind === NodeKind.Class) {
        for (const member of template.decl.children[3].children) {
          if (member.kind === NodeKind.Method) {
            this.stub(member, nodeCount, `${template.sourceName}.${member.children[0].text}`)
          } else if (member.kind === NodeKind.Constructor) {
            this.stub(member, nodeCount, `${template.sourceName}.constructor`)
          } else if (member.kind === NodeKind.Field && member.children[2].kind !== NodeKind.Empty) {
            this.stub(member, nodeCount, `${template.sourceName}.${member.children[0].text}`)
          }
        }
      }
    }
  }

  /** Mark `decl` as written with a throwing body (`stubbed`), under the name a warning gives it. */
  stub(decl: Node, nodeCount: i32, name: string): void {
    if (decl.id >= 0 && decl.id < nodeCount) {
      this.stubbed[decl.id] = true
      this.stubIds.push(decl.id)
      this.stubNames.push(name)
    }
  }

  /** Record that a row needed `node`'s type in an untyped body and found none (`typeMiss`). */
  missType(): void {
    if (this.untyped) {
      this.typeMiss = true
    }
  }

  /**
   * `node`'s type in the checked program, or -1 when the checker recorded none,
   * which in an untyped body is a miss (`missType`): every row reads a type
   * through here, so none can take the -1 for an answer without the body
   * becoming a stub.
   */
  typeAt(node: Node): i32 {
    const types = this.program.nodeTypes
    const type = node.id >= 0 && node.id < types.length ? types[node.id] : -1
    if (type < 0) {
      this.missType()
    }
    return type
  }

  /** The name `stub` was given for the declaration with node id `id`. */
  stubName(id: i32): string {
    let i = 0
    while (i < this.stubIds.length) {
      if (this.stubIds[i] === id) {
        return this.stubNames[i]
      }
      i = i + 1
    }
    return ""
  }

  /**
   * Ask for a `nish/runtime` export by name, for a row hook whose rewrite calls
   * it, and answer the name to call it by: its own, or an alias
   * (`__nish_<name>`, numbered past any the module spells too) where the
   * module binds that name itself, so that a local `idx` or `slice` neither
   * shadows the helper nor clashes with its import. The driver puts every name
   * asked for on the module's import line, once.
   */
  helperName(name: string): string {
    return this.importName(this.helpers, name)
  }

  /** `helperName` for a `nish/math` export, which goes on its own import line. */
  mathName(name: string): string {
    return this.importName(this.mathNames, name)
  }

  /** `helperName` for a `nish/failure` template function, which goes on its own import line. */
  failureName(name: string): string {
    return this.importName(this.failureNames, name)
  }

  /**
   * Ask for one of the failure types the checker imported implicitly, and
   * answer the name to write it by: its own, since the module declares none
   * of that name. `FailureCode` is a value too, as an enum is, and
   * `PublicFailure` is a class a program constructs.
   */
  failureType(name: string): string {
    this.failureNames.add(name === "FailureCode" || name === "PublicFailure" ? name : `type ${name}`)
    return name
  }

  /**
   * Ask for `nish/failure`'s `FailureCode`, and answer the name to write it
   * by: its own where the checker bound it so, else an alias past the
   * module's own `FailureCode` (`FAILURE_CODE_LOCAL`).
   */
  failureCode(): string {
    return this.failureTypes.has("FailureCode")
      ? this.failureType("FailureCode")
      : this.importName(this.failureNames, "FailureCode")
  }

  /** Add `name` to `list`, aliased past the names the module binds, and answer the name to call it by. */
  importName(list: StringSet, name: string): string {
    if (!this.names.has(name)) {
      list.add(name)
      return name
    }
    let alias = `__nish_${name}`
    let n = 2
    while (this.names.has(alias)) {
      alias = `__nish${n}_${name}`
      n = n + 1
    }
    list.add(`${name} as ${alias}`)
    return alias
  }

  /** Whether the node a hook is asked about may put statements before its statement. */
  canHoist(): boolean {
    return this.hoistable
  }

  /**
   * A local name for a hoisted statement to bind: `__t<n>`, numbered through
   * the module, skipping any number the source already spells.
   */
  temporary(): string {
    let name = `__t${this.temps}`
    while (this.source.text.indexOf(name) >= 0) {
      this.temps = this.temps + 1
      name = `__t${this.temps}`
    }
    this.temps = this.temps + 1
    return name
  }

  /** Put `statement` before the current node's statement, after any hoisted already. */
  hoist(statement: string): void {
    if (!this.hoistable) {
      this.fail(
        `--emit-ts: a statement was hoisted from ${this.source.path} where \`canHoist\` answered false`
      )
      return
    }
    this.preludes.push(statement)
  }

  /** Refuse the module at `node`, once even when a generic body is walked per instance. */
  refuse(node: Node, message: string): void {
    if (!this.repeat) {
      this.refusedAt.push(node)
      this.refusals.push(message)
    }
  }

  /** Record the first internal error; the driver turns it into the compiler's internal-error exit. */
  fail(message: string): void {
    if (this.failure.length === 0) {
      this.failure = message
    }
  }

  /** The source bytes of `node`'s span. */
  spanOf(node: Node): string {
    return this.source.text.substring(node.start, node.end)
  }
}

/**
 * What a node's children came to, handed to every row hook. A child that did
 * not change is not copied out of the source until a hook asks for it with
 * `at`, because nearly every node of nearly every module is unchanged and a
 * copy per node would cost the depth of the tree in bytes.
 */
export class Operands {
  node: Node
  source: string
  /** Per child, its emitted text when `changed` says it differs from the source, else the empty string. */
  texts: string[]
  changed: boolean[]
  /** Whether any child changed. */
  any: boolean

  constructor(node: Node, source: string) {
    this.node = node
    this.source = source
    this.texts = []
    this.changed = []
    this.any = false
  }

  /** Child `i` as the emitted module will spell it. */
  at(i: i32): string {
    if (this.changed[i]) {
      return this.texts[i]
    }
    const child = this.node.children[i]
    return this.source.substring(child.start, child.end)
  }
}

/** Whether `name` is one of the space-separated words of `names`. */
const listedWord = (names: string, name: string): boolean => names.indexOf(` ${name} `) >= 0

/**
 * The ambient builtin `node` calls, or the empty string: a plain identifier
 * call that the checker bound to no function of the program and to no `nish:`
 * import, of a name `nish/runtime` exports.
 */
const ambientCallee = (walk: Walk, node: Node): string => {
  if (node.kind !== NodeKind.Call || node.children.length === 0 || node.children[0].kind !== NodeKind.Ident) {
    return ""
  }
  const program = walk.program
  const name = node.children[0].text
  if (program.nodeCallees[node.id] !== null || program.nodeBuiltins[node.id].length > 0) {
    return ""
  }
  if (!listedWord(AMBIENT_NAMES, name)) {
    return ""
  }
  // An untyped body binds no call, so a function of the program's own of an
  // ambient name looks ambient.
  if (walk.untyped) {
    walk.missType()
    return ""
  }
  return name
}

/**
 * What one node tells the driver whatever it is rewritten to: an ambient
 * builtin call needs an import, a width type an `import type`, and two
 * builtins are refused. Answers the name an ambient call's callee is written
 * as where `helperName` aliased it, else the empty string.
 */
const observe = (walk: Walk, node: Node): string => {
  if (node.kind === NodeKind.TypeRef && listedWord(WIDTH_TYPES, node.text)) {
    walk.widths.add(node.text)
    return ""
  }
  if (node.kind === NodeKind.TypeRef && listedWord(NARROW_TYPES, node.text)) {
    walk.narrows.add(node.text)
    return ""
  }
  if ((node.kind === NodeKind.TypeRef || node.kind === NodeKind.Ident) && walk.failureTypes.has(node.text)) {
    walk.failureType(node.text)
    return ""
  }
  if (node.kind === NodeKind.TypeRef && node.text === "HostHandle") {
    walk.hostHandle = true
    return ""
  }
  if (node.kind !== NodeKind.Call || node.children.length === 0 || node.children[0].kind !== NodeKind.Ident) {
    return ""
  }
  const program = walk.program
  if (program.nodeCallees[node.id] !== null) {
    return ""
  }
  const imported = program.nodeBuiltins[node.id]
  const name = imported.length > 0 ? imported : node.children[0].text
  // Every `nish:net` name is a global builtin too, so a call spelled without
  // the import is refused here, by the same table the checker binds it by.
  if (name === "signalFd" || name === "readSignal" || isNetExport(name)) {
    walk.refuse(node, SIGNAL_REFUSAL)
    return ""
  }
  if (name === "async.readable" || name === "async.writable") {
    walk.refuse(node, WAIT_REFUSAL)
    return ""
  }
  if (isExecutorCall(name) && name !== "async.sleep") {
    walk.refuse(node, CANCEL_REFUSAL)
    return ""
  }
  const ambient = ambientCallee(walk, node)
  if (ambient.length === 0) {
    return ""
  }
  const local = walk.helperName(ambient)
  return local === ambient ? "" : local
}

/**
 * Whether the module was given the global `Temporal` (`Checker.importTemporal`):
 * a binding from `nish/temporal` whose local name is a dotted `Temporal.` one,
 * which no declaration can spell. The driver then imports the emitted module
 * as the namespace `Temporal`, so `Temporal.PlainDate` and `new
 * Temporal.PlainTime(...)` are its classes as written.
 */
export const usesTemporalGlobal = (program: CheckedProgram): boolean => {
  for (const imp of program.imports) {
    if (imp.specifier === TEMPORAL_SPECIFIER && imp.localName.startsWith(`${TEMPORAL_GLOBAL}.`)) {
      return true
    }
  }
  return false
}

/**
 * The name a static of the global `Temporal` the checker bound is written to
 * call, else the empty string: `Temporal.PlainDate.from(s)` is
 * `Temporal.plainDateFrom(s)` and `Temporal.Now.instant()` is
 * `Temporal.nowInstant()`, the free functions `std/temporal.ts` spells them as,
 * read through the namespace import `usesTemporalGlobal` adds. A `Temporal`
 * the body declares itself (a parameter, a local) has a type, and keeps its
 * own call.
 */
const temporalCallee = (walk: Walk, node: Node): string => {
  if (node.kind !== NodeKind.Call || node.children.length === 0) {
    return ""
  }
  const head = node.children[0]
  if (head.kind !== NodeKind.Member || head.children.length !== 1) {
    return ""
  }
  const middle = head.children[0]
  if (middle.kind !== NodeKind.Member || middle.children.length !== 1) {
    return ""
  }
  const root = middle.children[0]
  if (root.kind !== NodeKind.Ident || root.text !== TEMPORAL_GLOBAL) {
    return ""
  }
  const dotted = `${TEMPORAL_GLOBAL}.${middle.text}.${head.text}`
  const name = temporalExport(dotted)
  if (name === "" || isTemporalTypeName(dotted) || !usesTemporalGlobal(walk.program)) {
    return ""
  }
  return walk.typeAt(root) >= 0 ? "" : `${TEMPORAL_GLOBAL}.${name}`
}

/** The `nish/math` functions `--deterministic` binds a builtin call to (`Checker.importMath`). */
const MATH_ROUTED: string =
  " sinF64 cosF64 tanF64 expF64 logF64 powF64 atan2F64 hypotF64 quietBitsF64 quietBitsF32 numberExact parseFloatExact "

/**
 * Under `--deterministic`, the name a `Math.<name>(...)`, `f64ToBits(...)`,
 * `f32ToBits(...)`, `Number(s)` or `parseFloat(s)` call the checker bound to
 * `nish/math` is written to call, else the empty string. A string `Number` or
 * `parseFloat` calls `numberExact` or `parseFloatExact`, so Node reads the
 * grammar a native or wasm build reads, not V8's (`parseFloat("+0x10")` is
 * 16). JavaScript's `%` is already the exact remainder `fmodF64` computes
 * (ECMA-262 `Number::remainder`), so a float `%` is left as it is written.
 */
const mathCallee = (walk: Walk, node: Node): string => {
  if (!walk.deterministic || node.kind !== NodeKind.Call || node.children.length === 0) {
    return ""
  }
  const head = node.children[0]
  const spelled =
    (head.kind === NodeKind.Member &&
      head.children.length === 1 &&
      head.children[0].kind === NodeKind.Ident &&
      head.children[0].text === "Math" &&
      listedWord(MATH_ROUTED, head.text + "F64")) ||
    (head.kind === NodeKind.Ident &&
      (head.text === "f64ToBits" ||
        head.text === "f32ToBits" ||
        head.text === "Number" ||
        head.text === "parseFloat"))
  if (!spelled) {
    return ""
  }
  const sig = walk.program.nodeCallees[node.id]
  if (sig === null) {
    // An untyped body binds no call, so a routed call looks like the platform's.
    if (walk.untyped) {
      walk.missType()
    }
    return ""
  }
  return listedWord(MATH_ROUTED, sig.sourceName) ? walk.mathName(sig.sourceName) : ""
}

/** Whether `call` is `r.expect(m)` or `r.unwrapOr(d)`, whose argument runs only when `r` is an `Err`. */
const isLazyCall = (call: Node): boolean => {
  const callee = call.children[0]
  return callee.kind === NodeKind.Member && (callee.text === "expect" || callee.text === "unwrapOr")
}

/**
 * Whether child `i` of `node` runs exactly once, in order, whenever `node`
 * does, so that what may hoist at `node` may hoist from the child too. A kind
 * not named here keeps its children from hoisting: an arrow's body runs later,
 * a class member's initializer at construction, a loop's condition each time.
 */
const hoistChild = (node: Node, i: i32): boolean => {
  const kind = node.kind
  if (kind === NodeKind.Binary) {
    return i === 0 || (node.text !== "&&" && node.text !== "||" && node.text !== "??")
  }
  if (kind === NodeKind.If || kind === NodeKind.Switch || kind === NodeKind.For) {
    return i === 0
  }
  if (kind === NodeKind.ForOf) {
    return i < 2
  }
  // `expect` and `unwrapOr` run their argument on the `Err` path only (#182),
  // so nothing in it may hoist ahead of the call.
  if (kind === NodeKind.Call && i > 0 && isLazyCall(node)) {
    return false
  }
  if (kind === NodeKind.Call || kind === NodeKind.Member || kind === NodeKind.Index) {
    return i === 0 || !inOptionalChain(node)
  }
  return (
    kind === NodeKind.Var ||
    kind === NodeKind.ModuleConst ||
    kind === NodeKind.List ||
    kind === NodeKind.VarDecl ||
    kind === NodeKind.ExprStmt ||
    kind === NodeKind.Return ||
    kind === NodeKind.Throw ||
    kind === NodeKind.New ||
    kind === NodeKind.Paren ||
    kind === NodeKind.Unary ||
    kind === NodeKind.Array ||
    kind === NodeKind.Object ||
    kind === NodeKind.Property ||
    kind === NodeKind.Template ||
    kind === NodeKind.As ||
    kind === NodeKind.Spread
  )
}

/**
 * Whether `node` is a link of an optional chain at or past its first `?.`:
 * `a?.b`, `a?.b.c` and `a?.f(x)` are, `a.b` and `a` itself are not. Such a
 * link runs only when nothing before it in the chain was null.
 */
const inOptionalChain = (node: Node): boolean => {
  let link = node
  while (link.kind === NodeKind.Call || link.kind === NodeKind.Member || link.kind === NodeKind.Index) {
    if ((link.flags & FLAG_OPTIONAL) !== 0) {
      return true
    }
    link = link.children[0]
  }
  return false
}

/**
 * How many of `node`'s children its text spells. A destructuring
 * declaration's names (`Parser.lowerPattern`) are the compiler's own reads
 * of the receiver, spanning the pattern's slots, and are not written: the
 * pattern is, as it was in the source. A hidden receiver's head spells its
 * first three, the pattern standing where its name does.
 */
const writtenChildren = (node: Node): i32 => {
  if ((node.kind === NodeKind.VarDecl || node.kind === NodeKind.Var) && isPatternName(node)) {
    return 0
  }
  return node.kind === NodeKind.VarDecl && node.children.length > 3 ? 3 : node.children.length
}

/**
 * Whether `stmt` of `block` is a field initializer the checker moved into the
 * constructor (`lowerFieldInitializers`): the one statement whose text lies
 * outside its block, in the field that writes it (`loweredInitializer`).
 */
const isMovedInitializer = (block: Node, stmt: Node): boolean =>
  stmt.kind === NodeKind.ExprStmt && (stmt.start < block.start || stmt.end > block.end)

/**
 * The initializer of `field`, one of `members`, that the checker moved into
 * the constructor as `this.f = <initializer>`, or `null` for a field that has
 * none or kept it. A generic class's is typed per instance, with the
 * constructor it moved to, so it is walked across the constructor's instances.
 */
const loweredInitializer = (walk: Walk, field: Node, members: Node): Node | null => {
  const slot = field.children[2]
  if (slot.kind !== NodeKind.Empty || slot.end === slot.start) {
    return null
  }
  for (const member of members.children) {
    if (member.kind !== NodeKind.Constructor) {
      continue
    }
    const body = member.children[1]
    for (const stmt of body.children) {
      if (stmt.start === field.start && isMovedInitializer(body, stmt)) {
        const init = stmt.children[0].children[1]
        walk.instanceHead[init.id] = walk.instanceHead[member.id]
        return init
      }
    }
  }
  return null
}

/** Whether evaluating `node` itself, apart from its children, may have an effect. */
const hasEffect = (node: Node): boolean => {
  if (node.kind === NodeKind.Call || node.kind === NodeKind.New) {
    return true
  }
  if (node.kind === NodeKind.VarDecl) {
    return node.children[2].kind !== NodeKind.Empty
  }
  if (node.kind === NodeKind.Unary) {
    return node.text === "++" || node.text === "--"
  }
  if (node.kind !== NodeKind.Binary) {
    return false
  }
  const op = node.text
  return (
    op.endsWith("=") &&
    op !== "==" &&
    op !== "===" &&
    op !== "!=" &&
    op !== "!==" &&
    op !== "<=" &&
    op !== ">="
  )
}

/**
 * Whether evaluating `node` itself may panic: an integer `/` or `%` whose
 * divisor is not proven nonzero, or checked signed arithmetic the bounds walk
 * did not prove fits (`checksOverflow`). A hoist past it would run the hoisted
 * call before the panic that should have stopped the statement first.
 */
const mayPanic = (walk: Walk, node: Node): boolean => {
  const program = walk.program
  if (node.kind === NodeKind.Binary) {
    const op = node.text
    if (op === "/" || op === "%" || op === "/=" || op === "%=") {
      const left = walk.typeAt(node.children[0])
      return left >= 0 && isInteger(walk.table.baseOf(left)) && !program.nodeProvenIndex[node.id]
    }
  }
  return checksOverflow(program, walk.table, node) && !program.nodeProvenNoOverflow[node.id]
}

/**
 * Whether child `i` of `node` reads a local. The target of a plain `=` is
 * written, not read.
 */
const readsLocal = (walk: Walk, node: Node, i: i32): boolean => {
  const child = node.children[i]
  if (child.kind !== NodeKind.Ident || walk.program.nodeLocals[child.id] === null) {
    return false
  }
  return !(i === 0 && node.kind === NodeKind.Binary && node.text === "=")
}

/**
 * Whether `node` assigns, increments or decrements anything, outside the
 * functions inside it. Hoisting it past an earlier read of a local would let
 * the read see a write to that local; a write to a field or an element blocks
 * the hoist too, which is more than it needs.
 */
const writes = (node: Node): boolean => {
  if (node.kind === NodeKind.Arrow || node.kind === NodeKind.FunctionDecl) {
    return false
  }
  if (
    hasEffect(node) &&
    node.kind !== NodeKind.Call &&
    node.kind !== NodeKind.New &&
    node.kind !== NodeKind.VarDecl
  ) {
    return true
  }
  for (const child of node.children) {
    if (writes(child)) {
      return true
    }
  }
  return false
}

/**
 * Whether child `i` of `node` reads a field or an element, which a call later
 * in the statement may change. The target of a plain `=` is written, not
 * read, and a member of an enum is a constant.
 */
const readsState = (walk: Walk, node: Node, i: i32): boolean => {
  const child = node.children[i]
  if (child.kind !== NodeKind.Member && child.kind !== NodeKind.Index) {
    return false
  }
  if (i === 0 && node.kind === NodeKind.Binary && node.text === "=") {
    return false
  }
  const target = child.children[0]
  return !(
    child.kind === NodeKind.Member &&
    target.kind === NodeKind.Ident &&
    walk.program.nodeLocals[target.id] === null &&
    walk.program.enumNamed(target.text) !== null
  )
}

/**
 * `changedText` for a statement of a block: the statements hoisted out of it
 * are written before it, each followed by a line break and the statement's own
 * indentation, or by a space when it shares its line.
 */
const statementText = (walk: Walk, stmt: Node, out: Operands, slot: i32): void => {
  const here = walk.hoistHere
  const effects = walk.effects
  const localsRead = walk.localsRead
  const mark = walk.preludes.length
  walk.hoistHere = true
  walk.effects = false
  walk.localsRead = false
  changedText(walk, stmt, out, slot)
  walk.hoistHere = here
  walk.effects = effects
  walk.localsRead = localsRead
  if (walk.preludes.length === mark) {
    return
  }
  const text = walk.source.text
  let lineStart = stmt.start
  while (lineStart > 0 && (text.charCodeAt(lineStart - 1) === 32 || text.charCodeAt(lineStart - 1) === 9)) {
    lineStart = lineStart - 1
  }
  const ownLine = lineStart === 0 || text.charCodeAt(lineStart - 1) === 10
  const sep = ownLine ? `\n${text.substring(lineStart, stmt.start)}` : " "
  const sb = new StringBuilder()
  let k = mark
  while (k < walk.preludes.length) {
    sb.add(walk.preludes[k])
    sb.add(sep)
    k = k + 1
  }
  sb.add(out.changed[slot] ? out.texts[slot] : walk.spanOf(stmt))
  out.texts[slot] = sb.toText()
  out.changed[slot] = true
  while (walk.preludes.length > mark) {
    walk.preludes.pop()
  }
}

/**
 * Whether `text`, from offset `at`, opens with a token that continues an
 * expression on the line before it: `(`, `[`, a template, `/`, or a lone `+`
 * or `-`. `++` and `--` do not, since the postfix ones stay on their line.
 */
const joinsLine = (text: string, at: i32): boolean => {
  if (at >= text.length) {
    return false
  }
  const c = text.charCodeAt(at)
  if (c === 43 || c === 45) {
    return at + 1 >= text.length || text.charCodeAt(at + 1) !== c
  }
  return c === 40 || c === 47 || c === 91 || c === 96
}

/**
 * Puts a `;` before `stmt`, whose text is slot `slot` of `out`, where that text
 * would be read as more of `previous`, the statement before it in the same
 * list. That takes a `previous` the source ends by its line alone, and a
 * rewrite of one of the two: `u++ > 3 && f(u)` gains a leading `(`, and
 * `u++`, which nothing can continue, becomes `u = (u + 1) >>> 0`, which a `(`
 * can. A rewritten block statement still ends in `}`, which already ends it.
 *
 * A type alias is the other way about, since Node erases it with the first `;`
 * after it. One that has its `;` can leave the statement above it to be joined,
 * so a second is written; one that ends by its line gets none, which would be
 * erased as its own, and Node keeps the statements around it apart.
 */
const separate = (
  walk: Walk,
  previous: Node,
  previousChanged: boolean,
  stmt: Node,
  out: Operands,
  slot: i32
): void => {
  const text = walk.source.text
  const last = previous.end > 0 ? text.charCodeAt(previous.end - 1) : 59
  if ((last === 59) !== (previous.kind === NodeKind.TypeAlias)) {
    return
  }
  const joined = joinsLine(text, stmt.start)
  const joins = out.changed[slot] ? joinsLine(out.texts[slot], 0) : joined
  if (joins && (!joined || (previousChanged && last !== 125))) {
    out.texts[slot] = `;${out.changed[slot] ? out.texts[slot] : walk.spanOf(stmt)}`
    out.changed[slot] = true
  }
}

/**
 * Whether the text of `node`, a body no instance reaches, would need the types
 * the checker never gave it, as its spelling shows: a 64-bit integer, which is
 * a `bigint` here and mixes with no `number`, an f32, whose literals round, or
 * a builtin call, whose rewrite the checker's resolution of it decides. What
 * the spelling cannot show, a row reports as it walks (`typeMiss`).
 */
const needsTypes = (node: Node): boolean => {
  if (
    (node.kind === NodeKind.TypeRef || node.kind === NodeKind.Ident) &&
    (node.text === "i64" || node.text === "u64" || node.text === "f32")
  ) {
    return true
  }
  if (node.kind === NodeKind.Call && node.children.length > 0) {
    const callee = node.children[0]
    // `misuse` is written as it is spelled whatever it resolves to: the
    // `nish:panic` one is renamed in its import (`misuseImports`), so its
    // spelling needs no types, and a module's own `misuse` is any call.
    if (callee.kind === NodeKind.Ident && callee.text !== "misuse" && isBuiltinFunction(callee.text)) {
      return true
    }
  }
  for (const child of node.children) {
    if (needsTypes(child)) {
      return true
    }
  }
  return false
}

/**
 * The index of the body of `node`, a function, method or constructor, or of a
 * field's initializer; -1 where it has none, as a `declare`d one.
 */
const bodyIndex = (node: Node): i32 => {
  if (node.kind === NodeKind.Field) {
    return node.children[2].kind !== NodeKind.Empty ? 2 : -1
  }
  const at = node.kind === NodeKind.Constructor ? 1 : 3
  return node.children.length > at && node.children[at].kind === NodeKind.Block ? at : -1
}

/** The width types the signature of a stub names, which its text keeps. */
const observeWidths = (walk: Walk, node: Node): void => {
  if (node.kind === NodeKind.TypeRef && listedWord(WIDTH_TYPES, node.text)) {
    walk.widths.add(node.text)
  }
  if (node.kind === NodeKind.TypeRef && listedWord(NARROW_TYPES, node.text)) {
    walk.narrows.add(node.text)
  }
  if (node.kind === NodeKind.TypeRef && node.text === "HostHandle") {
    walk.hostHandle = true
  }
  for (const child of node.children) {
    observeWidths(walk, child)
  }
}

/**
 * A body no instance reaches whose text would need types (`needsTypes`,
 * `typeMiss`), or that in the standard library would choose a copy or a zero,
 * written to throw: the native build compiles none, so nothing calls it. The
 * empty string where there is no body, as a `declare`d one has none.
 */
const stubText = (walk: Walk, node: Node): string => {
  const text = walk.source.text
  if (node.kind === NodeKind.Field) {
    // A field's initializer: a thrown error is a `never`, which any field type takes.
    const init = node.children[2]
    return `${text.substring(node.start, init.start)}(() => {\n    throw new globalThis.Error("--emit-ts: a generic no instance reaches")\n  })()${text.substring(init.end, node.end)}`
  }
  const at = bodyIndex(node)
  if (at < 0) {
    return ""
  }
  const body = node.children[at]
  return `${text.substring(node.start, body.start)}{\n    throw new globalThis.Error("--emit-ts: a generic no instance reaches")\n  }${text.substring(body.end, node.end)}`
}

/** Whether two answers of `changedText` agree: both unchanged, or the same text. */
const sameAnswer = (aChanged: boolean, a: string, bChanged: boolean, b: string): boolean =>
  aChanged === bChanged && (!aChanged || a === b)

/**
 * The text `node` is written as, and whether it differs from the source. The
 * text is left empty when it does not differ, so an unchanged subtree costs no
 * copy. The answer goes into `out`, which keeps the recursion free of a
 * nullable string per node.
 */
const changedText = (walk: Walk, node: Node, out: Operands, slot: i32): void => {
  if (
    !walk.inInstance &&
    !walk.untyped &&
    node.id >= 0 &&
    node.id < walk.stubbed.length &&
    walk.stubbed[node.id]
  ) {
    const choices = walk.choiceNodes.length
    // The program's own body is walked whatever its spelling, so a copy or a
    // zero in it is refused even beside a 64-bit integer or a builtin call.
    const spelled = needsTypes(node)
    let stub = spelled && !walk.warnStubs ? stubText(walk, node) : ""
    if (stub.length === 0) {
      walk.untyped = true
      walk.typeMiss = false
      changedText(walk, node, out, slot)
      walk.untyped = false
      const chose = walk.choiceNodes.length > choices
      // A copy or a zero in the program's own code is refused even where the
      // body also missed a type: almost every body misses one, and a stub
      // would hide the element type the reader has to name.
      if (chose && walk.warnStubs) {
        walk.refuse(walk.choiceNodes[choices], UNTYPED_REFUSAL)
      } else if (chose || walk.typeMiss || spelled) {
        stub = stubText(walk, node)
      }
      walk.typeMiss = false
      while (walk.choiceNodes.length > choices) {
        walk.choiceNodes.pop()
        walk.choiceTexts.pop()
      }
    }
    if (stub.length > 0) {
      if (walk.warnStubs) {
        walk.stubbedAt.push(node)
        walk.stubWarnings.push(
          `\`${walk.stubName(node.id)}\` is never instantiated, and its body needs the checker's types to translate: --emit-ts writes it as a stub that throws`
        )
      }
      const at = bodyIndex(node)
      let k = 0
      while (k < node.children.length) {
        if (k !== at) {
          observeWidths(walk, node.children[k])
        }
        k = k + 1
      }
      out.texts[slot] = stub
      out.changed[slot] = true
    }
    return
  }
  if (
    !walk.inInstance &&
    node.id >= 0 &&
    node.id < walk.instanceHead.length &&
    walk.instanceHead[node.id] >= 0
  ) {
    changedAcrossInstances(walk, node, out, slot)
    return
  }
  const observed = observe(walk, node)
  const math = observed.length > 0 ? observed : mathCallee(walk, node)
  const callee = math.length > 0 ? math : temporalCallee(walk, node)
  const here = walk.hoistHere
  const effectsBefore = walk.effects
  const localsBefore = walk.localsRead
  const operands = new Operands(node, walk.source.text)
  const walked = writtenChildren(node)
  const outerList = walk.list
  const outerAt = walk.listAt
  // The statement of this list before child `i`, by index.
  let previous = -1
  let i = 0
  while (i < walked) {
    operands.texts.push("")
    operands.changed.push(false)
    walk.list = node.kind === NodeKind.List ? node : null
    walk.listAt = i
    const moved: Node | null =
      node.kind === NodeKind.Field && i === 2 && outerList !== null
        ? loweredInitializer(walk, node, outerList)
        : null
    if (moved !== null) {
      walk.hoistHere = false
      changedText(walk, moved, operands, i)
    } else if (node.kind === NodeKind.Block && isMovedInitializer(node, node.children[i])) {
      // Written by the field it initializes.
    } else if (node.kind === NodeKind.Block && walk.source.text.charCodeAt(node.start) === 123) {
      // A pattern `for...of` wraps its body in a Block the source never
      // braced; a statement hoisted into it would land outside the loop.
      statementText(walk, node.children[i], operands, i)
    } else {
      walk.hoistHere = here && hoistChild(node, i)
      changedText(walk, node.children[i], operands, i)
      if (readsState(walk, node, i)) {
        walk.effects = true
      }
      if (readsLocal(walk, node, i)) {
        walk.localsRead = true
      }
    }
    // Statements stand in a Block, or in the List of a `case`. A moved
    // initializer lies outside its Block, and the names of a pattern
    // `for...of` span nothing: neither comes before the statement after it.
    const child = node.children[i]
    if (
      (node.kind === NodeKind.Block || node.kind === NodeKind.List) &&
      child.start >= node.start &&
      child.start < child.end &&
      child.end <= node.end
    ) {
      if (previous >= 0 && child.kind === NodeKind.ExprStmt) {
        separate(walk, node.children[previous], operands.changed[previous], child, operands, i)
      }
      previous = i
    }
    if (operands.changed[i]) {
      operands.any = true
    }
    i = i + 1
  }
  walk.list = outerList
  walk.listAt = outerAt
  if (callee.length > 0) {
    operands.texts[0] = callee
    operands.changed[0] = true
    operands.any = true
  }
  walk.hoistHere = here
  walk.hoistable = here && !effectsBefore && !inOptionalChain(node) && !(localsBefore && writes(node))
  const hoisted = walk.preludes.length
  const choiceBefore = walk.instanceChoice
  walk.instanceChoice = false
  // The fixed order. A later row sees a node only when every earlier row left
  // it alone, so two rows never both rewrite one node.
  let rewritten = numbersRow(walk, node, operands)
  if (rewritten === null) {
    rewritten = stringsRow(walk, node, operands)
  }
  if (rewritten === null) {
    rewritten = recordsRow(walk, node, operands)
  }
  if (rewritten === null) {
    rewritten = controlRow(walk, node, operands)
  }
  if (walk.inInstance) {
    walk.choiceNodes.push(node)
    walk.choiceTexts.push(rewritten !== null && rewritten !== walk.spanOf(node) ? rewritten : "")
  } else if (walk.instanceChoice) {
    walk.choiceNodes.push(node)
    walk.choiceTexts.push("")
  }
  walk.instanceChoice = choiceBefore || walk.instanceChoice
  walk.hoistable = false
  walk.lastOperands = operands
  if (walk.preludes.length > hoisted) {
    // What ran before this node ran before the statement now, so it is as if
    // nothing in the node had run yet.
    walk.effects = effectsBefore
    walk.localsRead = localsBefore
  } else if (hasEffect(node) || mayPanic(walk, node)) {
    walk.effects = true
  }
  if (rewritten !== null) {
    if (rewritten !== walk.spanOf(node)) {
      out.texts[slot] = rewritten
      out.changed[slot] = true
    }
    return
  }
  if (operands.any) {
    out.texts[slot] = splice(walk, node, operands)
    out.changed[slot] = true
  }
}

/**
 * A template node, walked once per instance. The first instance's answer is
 * the one written; every later one has to agree with it. A disagreement a row
 * caused at some node (a copy, a zero, the `n` of a literal, integer
 * arithmetic) is refused there (NL4013); one no node accounts for is a bug in
 * the composer, and fails.
 */
const changedAcrossInstances = (walk: Walk, node: Node, out: Operands, slot: i32): void => {
  const program = walk.program
  let k = walk.instanceHead[node.id]
  let first = true
  let firstChanged = false
  let firstText = ""
  // Every instance numbers its temporaries from the same place, or no two
  // could agree; the walk goes on from the furthest any of them reached.
  const temps = walk.temps
  let tempsAfter = temps
  const effects = walk.effects
  const localsRead = walk.localsRead
  // The first instance's texts, which every later one's are held to.
  const choicesFrom = walk.choiceNodes.length
  let firstChoices = choicesFrom
  while (k >= 0) {
    walk.temps = temps
    walk.effects = effects
    walk.localsRead = localsRead
    program.enterInstance(walk.instances[k])
    walk.inInstance = true
    walk.repeat = !first
    out.texts[slot] = ""
    out.changed[slot] = false
    changedText(walk, node, out, slot)
    walk.inInstance = false
    walk.repeat = false
    program.leaveInstance()
    if (walk.temps > tempsAfter) {
      tempsAfter = walk.temps
    }
    if (first) {
      firstChanged = out.changed[slot]
      firstText = out.texts[slot]
      firstChoices = walk.choiceNodes.length
      first = false
    } else if (!sameAnswer(firstChanged, firstText, out.changed[slot], out.texts[slot])) {
      const differs = differingChoice(walk, choicesFrom, firstChoices)
      if (differs !== null) {
        // One body is written for every instance, so instances that need
        // different text cannot all be served by it.
        walk.refuse(differs, INSTANCES_REFUSAL)
      } else {
        const at = node.start
        walk.fail(
          `--emit-ts: two instances of the generic at ${walk.source.path}:${walk.source.lineOf(at)}:${walk.source.columnOf(at)} would be written as different TypeScript`
        )
      }
      k = -1
      continue
    }
    if (!first) {
      // A later instance's texts were compared; only the first's are kept.
      while (walk.choiceNodes.length > firstChoices) {
        walk.choiceNodes.pop()
        walk.choiceTexts.pop()
      }
    }
    k = walk.instanceNext[k]
  }
  while (walk.choiceNodes.length > choicesFrom) {
    walk.choiceNodes.pop()
    walk.choiceTexts.pop()
  }
  walk.temps = tempsAfter
  out.texts[slot] = firstText
  out.changed[slot] = firstChanged
}

/**
 * The first node the instance just walked wrote as other text than the first
 * instance did, whose nodes are `walk.choiceNodes[from..firstEnd)` and the
 * just-walked one's those after; or `null` where every node agrees. Children
 * come before their parent, so it is the innermost node that differs.
 */
const differingChoice = (walk: Walk, from: i32, firstEnd: i32): Node | null => {
  const count = firstEnd - from
  let i = 0
  while (i < count && firstEnd + i < walk.choiceNodes.length) {
    if (walk.choiceTexts[from + i] !== walk.choiceTexts[firstEnd + i]) {
      return walk.choiceNodes[firstEnd + i]
    }
    i = i + 1
  }
  return null
}

/**
 * `node`'s source span with each changed child replaced by its text. Children
 * are spliced front to back; one that does not lie inside its parent, after
 * the previous one, cannot be placed, and that is an internal error rather
 * than a guess at where it goes.
 */
export const splice = (walk: Walk, node: Node, operands: Operands): string => {
  const text = walk.source.text
  const sb = new StringBuilder()
  let cursor = node.start
  let i = 0
  while (i < operands.changed.length) {
    if (operands.changed[i]) {
      const child = node.children[i]
      if (child.start < cursor || child.end > node.end) {
        walk.fail(
          `--emit-ts: a rewritten node at ${walk.source.path}:${walk.source.lineOf(child.start)}:${walk.source.columnOf(child.start)} does not lie inside its parent`
        )
        return walk.spanOf(node)
      }
      sb.add(text.slice(cursor, child.start))
      sb.add(operands.texts[i])
      cursor = child.end
    }
    i = i + 1
  }
  sb.add(text.substring(cursor, node.end))
  return sb.toText()
}

/**
 * The specifier literal of `node`, an import, as a byte span of the source:
 * the parser keeps the decoded text and not where the literal was, so it is
 * found again as the last quoted copy of that text inside the statement.
 * Answers the start, or -1.
 */
const specifierStart = (walk: Walk, node: Node): i32 => {
  const span = walk.spanOf(node)
  let at = lastOf(span, `"${node.text}"`)
  if (at < 0) {
    at = lastOf(span, `'${node.text}'`)
  }
  return at < 0 ? -1 : node.start + at + 1
}

/** Where the last copy of `needle` starts in `text`, or -1. */
const lastOf = (text: string, needle: string): i32 => {
  let found = -1
  let at = text.indexOf(needle, 0)
  while (at >= 0) {
    found = at
    at = text.indexOf(needle, at + 1)
  }
  return found
}

/**
 * Add every identifier spelled under `node` to `walk.names`, but for the
 * callee of an ambient call, which names the helper itself rather than a
 * binding of the module.
 */
const collectNames = (walk: Walk, node: Node): void => {
  if (node.kind === NodeKind.Ident || node.kind === NodeKind.ImportSpec) {
    walk.names.add(node.text)
  }
  const ambient = ambientCallee(walk, node).length > 0
  let i = 0
  while (i < node.children.length) {
    if (!(ambient && i === 0)) {
      collectNames(walk, node.children[i])
    }
    i = i + 1
  }
}

/** Whether `name` from `specifier` is a builtin read as a property, which a call must stand in for. */
const isPropertyExport = (specifier: string, name: string): boolean => {
  const builtin = nishExport(specifier, name)
  return builtin !== null && builtin.isProperty
}

/**
 * The bindings after a builtin import whose names are values rather than
 * functions: `argv` from `nish:process` is the command line, and the runtime
 * exports it as the function that reads it. Each such name is imported under
 * `__nish_<local>` (an edit pushed here; numbered past a name the module
 * already holds, and held from then on, so a helper the rows import later
 * cannot take it) and bound by the text this answers,
 * `const argv = __nish_argv();`, which goes after the import.
 */
const propertyImports = (walk: Walk, stmt: Node, edits: Edit[]): string => {
  if (
    !isBuiltinSpecifier(stmt.text) ||
    stmt.children.length === 0 ||
    stmt.children[0].kind !== NodeKind.List ||
    (stmt.flags & FLAG_TYPE_ONLY) !== 0
  ) {
    return ""
  }
  const sb = new StringBuilder()
  for (const spec of stmt.children[0].children) {
    if (spec.kind !== NodeKind.ImportSpec || (spec.flags & FLAG_TYPE_ONLY) !== 0) {
      continue
    }
    const exported = spec.children.length > 0 ? spec.children[0].text : spec.text
    if (!isPropertyExport(stmt.text, exported)) {
      continue
    }
    let alias = `__nish_${spec.text}`
    let n = 2
    while (walk.names.has(alias)) {
      alias = `__nish${n}_${spec.text}`
      n = n + 1
    }
    walk.names.add(alias)
    edits.push(new Edit(spec.start, spec.end, `${exported} as ${alias}`))
    sb.add(`\nconst ${spec.text} = ${alias}();`)
  }
  return sb.toText()
}

/**
 * Where the edit that drops a `lend` import specifier ending at `end` stops:
 * past the comma that follows it and the spaces after that, or at `end` when
 * no comma follows.
 */
const lendSpecEnd = (text: string, end: i32): i32 => {
  let i = end
  while (i >= 0 && i < text.length) {
    const c = text.charCodeAt(i)
    if (c !== 32 && c !== 10) {
      break
    }
    i = i + 1
  }
  if (i < 0 || i >= text.length || text.charCodeAt(i) !== 44) {
    return end
  }
  i = i + 1
  while (i < text.length) {
    if (text.charCodeAt(i) !== 32) {
      break
    }
    i = i + 1
  }
  return i
}

/**
 * The edits that take `lend` out of an import of `nish:async`, and the
 * declaration written after the import in its place. `lend` is the identity
 * at run time (WP49 stage 6): what it adds is a borrow the region walk checks,
 * and Node has no region, so the TypeScript reading is the argument itself.
 * `runtime/async.mjs` exports no `lend`, so the name leaves the import, with
 * the comma after it, and a local function of the same name answers its
 * calls. An import of `{ lend }` alone keeps its empty braces, which import
 * nothing and still load the module.
 */
const lendImports = (walk: Walk, stmt: Node, edits: Edit[]): string => {
  if (
    stmt.text !== ASYNC_LEND_SPECIFIER ||
    stmt.children.length === 0 ||
    stmt.children[0].kind !== NodeKind.List ||
    (stmt.flags & FLAG_TYPE_ONLY) !== 0
  ) {
    return ""
  }
  const text = walk.source.text
  const sb = new StringBuilder()
  for (const spec of stmt.children[0].children) {
    if (spec.kind !== NodeKind.ImportSpec || (spec.flags & FLAG_TYPE_ONLY) !== 0) {
      continue
    }
    const exported = spec.children.length > 0 ? spec.children[0].text : spec.text
    if (exported !== "lend") {
      continue
    }
    edits.push(new Edit(spec.start, lendSpecEnd(text, spec.end), ""))
    sb.add(`\nconst ${spec.text} = <T>(x: T): T => x;`)
  }
  return sb.toText()
}

/**
 * The edits that write `misuse` from `nish:panic` as the runtime's `panic`:
 * the two are one builtin with one message and exit, and the runtime
 * exports only `panic`, so the import names it under the local name the
 * module calls. An aliased import keeps its alias.
 */
const misuseImports = (stmt: Node, edits: Edit[]): void => {
  if (
    stmt.text !== PANIC_SPECIFIER ||
    stmt.children.length === 0 ||
    stmt.children[0].kind !== NodeKind.List ||
    (stmt.flags & FLAG_TYPE_ONLY) !== 0
  ) {
    return
  }
  for (const spec of stmt.children[0].children) {
    if (spec.kind !== NodeKind.ImportSpec || (spec.flags & FLAG_TYPE_ONLY) !== 0) {
      continue
    }
    // The parser keeps the exported name as the first child, the same node
    // as the local one when there is no `as`.
    const exported = spec.children.length > 0 ? spec.children[0] : spec
    if (exported.text !== "misuse") {
      continue
    }
    const renamed = exported.start !== spec.start || exported.end !== spec.end
    edits.push(new Edit(exported.start, exported.end, renamed ? "panic" : "panic as misuse"))
  }
}

/**
 * What an import from `nish:dyn` is written as: `Dyn<I>` is `I` to
 * TypeScript, so each imported name becomes a local alias, and no
 * `nish/runtime` declaration has to carry it.
 */
const dynAliases = (stmt: Node): string => {
  if (stmt.children.length === 0 || stmt.children[0].kind !== NodeKind.List) {
    return ""
  }
  const specs = stmt.children[0].children.filter((spec) => spec.kind === NodeKind.ImportSpec)
  return specs.map((spec): string => `type ${spec.text}<I> = I;`).join("\n")
}

/**
 * Walk the module's top-level statements and collect their edits, front to
 * back: `type` before an imported name that is only a type (`typeNames`), a
 * rewritten import specifier (from `specifierFrom`), and each statement that
 * comes back with other text. The refusals that need no walk,
 * a `declare function`, are recorded here too.
 */
export const emitModule = (walk: Walk, file: Node, edits: Edit[]): void => {
  collectNames(walk, file)
  let previous: Node | null = null
  let previousChanged = false
  // An entry's top-level code is written back where it stands
  // (`src/checker/script.ts`), so the `main` built around it is not written at all.
  for (const stmt of sourceOrder(file)) {
    if (walk.defaultWrappers.indexOf(stmt) >= 0) {
      continue
    }
    if (stmt.kind === NodeKind.Import && stmt.text === DYN_SPECIFIER) {
      edits.push(new Edit(stmt.start, stmt.end, dynAliases(stmt)))
      continue
    }
    if (stmt.kind === NodeKind.Import) {
      if (
        stmt.children.length > 0 &&
        stmt.children[0].kind === NodeKind.List &&
        (stmt.flags & FLAG_TYPE_ONLY) === 0
      ) {
        for (const spec of stmt.children[0].children) {
          if (
            spec.kind === NodeKind.ImportSpec &&
            (spec.flags & FLAG_TYPE_ONLY) === 0 &&
            walk.typeNames.has(spec.text)
          ) {
            edits.push(new Edit(spec.start, spec.start, "type "))
          }
        }
      }
      const values = propertyImports(walk, stmt, edits) + lendImports(walk, stmt, edits)
      misuseImports(stmt, edits)
      let k = 0
      while (k < walk.specifierFrom.length) {
        if (walk.specifierFrom[k] === stmt.text) {
          const start = specifierStart(walk, stmt)
          if (start < 0) {
            walk.fail(
              `--emit-ts: the specifier of the import at ${walk.source.path}:${walk.source.lineOf(stmt.start)}:${walk.source.columnOf(stmt.start)} is not spelled as one literal`
            )
            return
          }
          edits.push(new Edit(start, start + stmt.text.length, walk.specifierTo[k]))
        }
        k = k + 1
      }
      if (values.length > 0) {
        edits.push(new Edit(stmt.end, stmt.end, values))
      }
      previous = stmt
      previousChanged = false
      continue
    }
    if (
      stmt.kind === NodeKind.DeclareVar ||
      ((stmt.kind === NodeKind.FunctionDecl || stmt.kind === NodeKind.Class) &&
        (stmt.flags & FLAG_FOREIGN) !== 0)
    ) {
      walk.refuse(stmt, FOREIGN_REFUSAL)
      continue
    }
    const holder = new Operands(stmt, walk.source.text)
    holder.texts.push("")
    holder.changed.push(false)
    changedText(walk, stmt, holder, 0)
    if (previous !== null) {
      separate(walk, previous, previousChanged, stmt, holder, 0)
    }
    if (holder.changed[0]) {
      edits.push(new Edit(stmt.start, stmt.end, holder.texts[0]))
    }
    previous = stmt
    previousChanged = holder.changed[0]
  }
}

/**
 * `text` with `edits` applied. They arrive in source order and do not
 * overlap, which the composer guarantees by construction; one that breaks
 * that is an internal error, reported through `walk`.
 */
export const applyModuleEdits = (walk: Walk, text: string, edits: Edit[]): string => {
  const sb = new StringBuilder()
  let cursor = 0
  for (const edit of edits) {
    if (edit.start < cursor) {
      walk.fail(`--emit-ts: two edits to ${walk.source.path} overlap at byte ${edit.start}`)
      return text
    }
    sb.add(text.slice(cursor, edit.start))
    sb.add(edit.text)
    cursor = edit.end
  }
  sb.add(text.substring(cursor, text.length))
  return sb.toText()
}
