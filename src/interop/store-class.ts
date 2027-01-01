// A store class of a `--target wasm32` entry (WP97 S12): which exported class
// is one, what of it reaches the page, and the Nish module that carries it
// there.
//
// A store class is a class the entry exports whose constructor takes the `Rt`
// of `nish/signals` first. JavaScript can hold neither its instances nor the
// function references its `Rt` keeps, so the compiler writes the module a
// program would write by hand: one `Rt`, one `Store<X>` for each `X` the
// constructors ask for, and a table of instances in root storage, behind
// exports that take a handle. That module is ordinary Nish. The checker, the
// panic prover and the root-storage rules hold for it, and nothing is emitted
// by hand.
//
// Everything the module cannot do is found on the class first, here, and
// reported at the user's own declaration: a diagnostic never points into the
// generated text.

import { stdModuleName } from "../checker/std-modules"
import { CheckedProgram, FieldInfo, FunctionSig, STRUCT_INTERFACE, StructInfo } from "../checker/program"
import { isCollectionStruct } from "../checker/generics"
import { T_BOOL, T_STRING, T_VOID, TypeTable, isNumeric } from "../checker/types"
import { DiagnosticSink, SourceFile } from "../diagnostics/diagnostics"
import { pushAll } from "./abi"
import { StringMap } from "../support/map"
import { FLAG_ACCESSOR, FLAG_EXPORTED, FLAG_STATIC, Node, NodeKind } from "../syntax/nodes"

/** The module that declares `Rt`, `Store` and the signals. */
const SIGNALS: string = "nish/signals"

/** What the specifier of a generated import starts with; no written specifier resolves to it. */
export const STORE_IMPORT_PREFIX: string = "#"

/** A `Signal<T>` or a `Ref<T>` of a number, a boolean or a string. */
export const SIGNAL_VALUE: i32 = 0
/** A `ListSignal<string>`. */
const SIGNAL_STRINGS: i32 = 1
/** A `ListSignal` of a class whose public fields are readonly scalars and strings. */
export const SIGNAL_ITEMS: i32 = 2

/** The accessibility a member is written with, which the syntax tree does not keep. */
const isHiddenMember = (source: SourceFile, member: Node): boolean => {
  if (member.children.length === 0) {
    return false
  }
  const text = source.text
  const end = member.children[0].start
  let i = member.start
  while (i >= 0 && i < end && i < text.length) {
    const code = text.charCodeAt(i)
    const next = i + 1 < end && i + 1 < text.length ? text.charCodeAt(i + 1) : 32
    if (isCodeSpace(code)) {
      i++
    } else if (code === 47 && next === 42) {
      const close = text.indexOf("*/", i + 2)
      i = close < 0 || close + 2 > end ? end : close + 2
    } else if (code === 47 && next === 47) {
      const line = text.indexOf("\n", i + 2)
      i = line < 0 || line >= end ? end : line + 1
    } else {
      let stop = i + 1
      while (
        stop < end &&
        stop < text.length &&
        !isCodeSpace(text.charCodeAt(stop)) &&
        text.charCodeAt(stop) !== 47
      ) {
        stop++
      }
      const word = stop <= text.length ? text.substring(i, stop) : ""
      if (word === "private" || word === "protected") {
        return true
      }
      i = stop
    }
  }
  return false
}

const isCodeSpace = (code: i32): boolean => code === 32 || code === 9 || code === 10 || code === 13

/** One readonly field of a list's item class, as the page reads it. */
export class StoreItemField {
  name: string
  type: i32

  constructor(name: string, type: i32) {
    this.name = name
    this.type = type
  }
}

/** One public signal of a store class. */
export class StoreSignal {
  name: string
  /** `SIGNAL_VALUE`, `SIGNAL_STRINGS` or `SIGNAL_ITEMS`. */
  kind: i32
  /** What the signal holds: the value's type, or the list's element type. */
  type: i32
  /** Its number in the dirty list, counted over every store class of the entry. */
  id: i32
  /** A `SIGNAL_ITEMS` list's fields; empty for the others. */
  fields: StoreItemField[]

  constructor(name: string, kind: i32, type: i32, id: i32, fields: StoreItemField[]) {
    this.name = name
    this.kind = kind
    this.type = type
    this.id = id
    this.fields = fields
  }
}

/** One store class of the entry. */
export class StoreClass {
  info: StructInfo
  /** The start of each of its exports' names in the generated module. */
  prefix: string
  signals: StoreSignal[]
  methods: FunctionSig[]
  /** For each `Store<X>` the constructor takes, the index of its `X` in `StorePlan.contexts`. */
  stores: i32[]

  constructor(info: StructInfo, prefix: string) {
    this.info = info
    this.prefix = prefix
    this.signals = []
    this.methods = []
    this.stores = []
  }
}

/** A class the generated module imports: the record itself, bound without asking for `export`. */
export class StoreImport {
  /** The name it has in the generated module. */
  local: string
  /** The name its module declares it under. */
  name: string
  /** Index of its module among the compilation's. */
  module: i32
  /** The class, or `null` for a generic one, which binds by its template. */
  struct: StructInfo | null

  constructor(local: string, name: string, module: i32, struct: StructInfo | null) {
    this.local = local
    this.name = name
    this.module = module
    this.struct = struct
  }
}

/** Every store class of one entry, and what the module that carries them needs. */
export class StorePlan {
  classes: StoreClass[]
  /** The distinct `X` of every `Store<X>`, as the generated module spells them. */
  contexts: string[]
  imports: StoreImport[]
  /** How many signals the classes have between them. */
  signalCount: i32
  /** What starts every name the generated module declares; in no source of the program. Found at the first class. */
  prefix: string

  constructor(prefix: string) {
    this.classes = []
    this.contexts = []
    this.imports = []
    this.signalCount = 0
    this.prefix = prefix
  }

  /** The class the generated module's import `local` binds, or `null` when it binds by its template. */
  structOf(local: string): StructInfo | null {
    for (const made of this.imports) {
      if (made.local === local) {
        return made.struct
      }
    }
    return null
  }
}

const anyContains = (sources: SourceFile[], text: string): boolean =>
  sources.some((source) => source.text.indexOf(text) >= 0)

const prefixNumbered = (tries: i32): string => (tries === 0 ? "Nb" : `Nb${tries}_`)

/** A prefix no source of the program contains, so that no name made from it is taken. */
const freePrefix = (sources: SourceFile[]): string => {
  let tries = 0
  while (anyContains(sources, prefixNumbered(tries))) {
    tries++
  }
  return prefixNumbered(tries)
}

/** Whether a value of `type` crosses to the page on its own. */
const crossesToPage = (type: i32): boolean => isNumeric(type) || type === T_BOOL || type === T_STRING

/** What the page reads for a value the store gives it: a ranged integer is a number once it has left. */
const readByPage = (table: TypeTable, type: i32): i32 => (table.isRanged(type) ? table.baseOf(type) : type)

/** The class or interface `type` is, whichever module names it, or `null`. */
const structOfType = (programs: CheckedProgram[], type: i32): StructInfo | null => {
  for (const program of programs) {
    const struct = program.structByType(type)
    if (struct !== null) {
      return struct
    }
  }
  return null
}

/**
 * What stops a root from keeping a value of `type`, as the path and type that
 * do it, or "". The rule is `rootFault`'s (`src/features/module-storage/storage.ts`),
 * which will read the same classes from the generated module: it is asked here
 * so that the answer names the user's field. An instance of an imported generic
 * class has no fields until every import is bound: before `settled` it passes,
 * and `recheckStores` asks again.
 */
const keepFault = (
  table: TypeTable,
  programs: CheckedProgram[],
  seen: boolean[],
  type: i32,
  path: string,
  settled: boolean
): string => {
  if (type < 0) {
    return ""
  }
  while (seen.length <= type) {
    seen.push(false)
  }
  if (type >= seen.length || seen[type]) {
    return ""
  }
  seen[type] = true
  if (
    crossesToPage(type) ||
    table.isEnum(type) ||
    table.isEnumMemberType(type) ||
    table.isRanged(type) ||
    table.isHostHandle(type) ||
    table.isFnRef(type) ||
    table.isVector(type)
  ) {
    return ""
  }
  if (table.isNullable(type)) {
    return keepFault(table, programs, seen, table.stripNull(type), path, settled)
  }
  if (table.isArray(type)) {
    return keepFault(table, programs, seen, table.refOf(type), `${path}[]`, settled)
  }
  if (table.isUnion(type)) {
    for (const variant of table.variantsOf(type)) {
      const fault = keepFault(table, programs, seen, variant, path, settled)
      if (fault !== "") {
        return fault
      }
    }
    return ""
  }
  const spelled = `\`${path}\` is \`${table.typeName(type)}\``
  if (!table.isStruct(type) || table.isSecret(type)) {
    return spelled
  }
  const struct = structOfType(programs, type)
  if (struct === null) {
    return settled ? spelled : ""
  }
  if (struct.poisoned) {
    return ""
  }
  if (
    isCollectionStruct(struct) ||
    struct.handle ||
    struct.layout ||
    (struct.kind === STRUCT_INTERFACE && struct.implemented)
  ) {
    return spelled
  }
  for (const field of struct.fields) {
    const fault = keepFault(table, programs, seen, field.type, `${path}.${field.name}`, settled)
    if (fault !== "") {
      return fault
    }
  }
  return ""
}

/** A class as a type names it: what it is declared as, and where. */
class StoreClassName {
  name: string
  origin: SourceFile
  /** Whether another module may import it. */
  exported: boolean
  /** The class itself, or `null` for an instance of a generic one. */
  struct: StructInfo | null

  constructor(name: string, origin: SourceFile, exported: boolean, struct: StructInfo | null) {
    this.name = name
    this.origin = origin
    this.exported = exported
    this.struct = struct
  }
}

/** Whether two lists of type arguments are the same. */
const sameTypes = (a: i32[], b: i32[]): boolean => {
  if (a.length !== b.length) {
    return false
  }
  for (let i = 0; i < a.length && i < b.length; i++) {
    if (a[i] !== b[i]) {
      return false
    }
  }
  return true
}

/** Finds the store classes of an entry and reports what of them cannot reach the page. */
export class StoreRecogniser {
  table: TypeTable
  sink: DiagnosticSink
  /** Every module's program, in the compilation's order: the entry's is the first. */
  programs: CheckedProgram[]
  /** What each module's specifiers resolved to, as module numbers, in the same order. */
  resolved: StringMap[]
  /** Every module's source, in the compilation's order. */
  sources: SourceFile[]
  plan: StorePlan
  /** The name `nish/signals` has in this compilation. */
  signals: string
  /** The class being read. */
  className: string
  source: SourceFile

  constructor(
    table: TypeTable,
    sink: DiagnosticSink,
    programs: CheckedProgram[],
    resolved: StringMap[],
    entry: SourceFile
  ) {
    this.table = table
    this.sink = sink
    this.programs = programs
    this.resolved = resolved
    this.sources = programs.map((program) => program.source)
    this.plan = new StorePlan("")
    this.signals = stdModuleName(SIGNALS)
    this.className = ""
    this.source = entry
  }

  /**
   * The class `type` is, or `null`. An instance of an imported generic class is
   * made only when imports are bound, which is after the plan is read, so until
   * then the request for it says which class it is.
   */
  classOf(type: i32): StoreClassName | null {
    if (type < 0 || !this.table.isStruct(type)) {
      return null
    }
    const struct = structOfType(this.programs, type)
    if (struct !== null) {
      const instance = struct.instance
      return instance === null
        ? new StoreClassName(struct.name, struct.origin, struct.exported, struct)
        : new StoreClassName(
            instance.template.sourceName,
            instance.template.origin,
            instance.template.exported,
            null
          )
    }
    const args = this.typeArguments(type)
    for (let i = 0; i < this.programs.length && i < this.resolved.length; i++) {
      for (const request of this.programs[i].deferredInstances) {
        const name = request.imp.importedName
        if (sameTypes(request.args, args) && this.table.sourceNameOf(type).startsWith(`${name}$`)) {
          const module = this.resolved[i].get(request.imp.specifier, -1)
          if (module >= 0 && module < this.sources.length) {
            return new StoreClassName(name, this.sources[module], true, null)
          }
        }
      }
    }
    return null
  }

  /** The name of the `nish/signals` class `type` is, without its arguments, or "". */
  signalsClass(type: i32): string {
    const named = this.classOf(type)
    return named === null || named.origin.path !== this.signals ? "" : named.name
  }

  /** What an instance of a generic class was given, or nothing for any other type. */
  typeArguments(type: i32): i32[] {
    const all = this.table.structArgs
    return type >= 0 && type < all.length ? all[type] : []
  }

  /** The first type argument of an instance of a generic class, or -1. */
  typeArgument(type: i32): i32 {
    const args = this.typeArguments(type)
    return args.length === 0 ? -1 : args[0]
  }

  /** The source of `nish/signals`, which every entry with a store class imports. */
  signalsSource(): SourceFile {
    for (const source of this.sources) {
      if (source.path === this.signals) {
        return source
      }
    }
    return this.source
  }

  /** Whether `info` is a store class: exported, with a constructor whose first parameter is `Rt`. */
  isStoreClass(info: StructInfo): boolean {
    const ctor = info.ctor
    return (
      info.exported &&
      info.instance === null &&
      (info.decl.flags & FLAG_EXPORTED) !== 0 &&
      ctor !== null &&
      ctor.paramTypes.length > 1 &&
      this.signalsClass(ctor.paramTypes[1]) === "Rt"
    )
  }

  report(node: Node, text: string): void {
    this.sink.report(this.source, node.start, node.end, text)
  }

  /** Refuse the class `info` for its name, which is already the name of `what`. */
  reportName(info: StructInfo, what: string): void {
    this.report(
      info.decl.children[0],
      `\`${info.name}\` is the name of ${what}, and the page reaches a store class under the name of the class, so the loader would answer two things named \`${info.name}\`; rename the class`
    )
  }

  /**
   * Refuse the class `info` in a program with arenas of its own, where
   * `rejectRootWithArenas` would refuse the root of the generated module.
   */
  reportArenas(info: StructInfo): void {
    this.report(
      info.decl.children[0],
      `The store class \`${info.name}\` cannot be exported from a program that loads \`nish/threads\` or \`nish:region\`: the page's stores are kept in root storage, which could be left pointing into an arena a thread or a region frees — keep that work in a program of its own`
    )
  }

  /** Read one store class into the plan. */
  read(info: StructInfo): void {
    this.className = info.name
    const at = this.plan.classes.length
    if (at === 0) {
      this.plan.prefix = freePrefix(this.sources)
    }
    const store = new StoreClass(info, `${this.plan.prefix}${at}`)
    this.plan.classes.push(store)
    this.readConstructor(store, false)
    if (info.decl.children.length < 4) {
      return
    }
    for (const member of info.decl.children[3].children) {
      if (member.children.length === 0 || member.kind === NodeKind.Constructor) {
        continue
      }
      const name = member.children[0].text
      const hidden = isHiddenMember(this.source, member)
      if (member.kind === NodeKind.Field && (member.flags & FLAG_STATIC) === 0) {
        const index = info.fieldIndex.get(name, -1)
        if (index >= 0 && index < info.fields.length) {
          this.readField(store, member, info.fields[index], hidden)
        }
      } else if (!hidden) {
        this.readMethod(store, member, name)
      }
    }
  }

  /** The constructor's parameters after its `Rt`: read into the plan, or asked again once every body is `settled`. */
  readConstructor(store: StoreClass, settled: boolean): void {
    const ctor = store.info.ctor
    if (ctor === null || ctor.decl.children.length === 0) {
      return
    }
    if (!settled && isHiddenMember(this.source, ctor.decl)) {
      this.report(
        ctor.decl,
        `The constructor of the store class \`${this.className}\` is \`private\` or \`protected\`, and the page creates a store by calling it: make it public, or do not export the class`
      )
      return
    }
    const params = ctor.decl.children[0].children
    const types = ctor.paramTypes
    // `types` starts with `this` and the written list does not.
    for (let i = 1; i < params.length && i + 1 < types.length; i++) {
      const param = params[i]
      const name = param.children.length > 0 ? param.children[0].text : ""
      if (settled) {
        this.keeps(param, this.typeArgument(types[i + 1]), name, true)
      } else {
        this.readParameter(store, param, name, types[i + 1])
      }
    }
  }

  /** One of those parameters: a `Store<X>` whose `X` a root can hold. */
  readParameter(store: StoreClass, param: Node, name: string, type: i32): void {
    if (type < 0) {
      return
    }
    if (this.signalsClass(type) !== "Store") {
      this.report(
        param,
        `Parameter \`${name}\` of the store class \`${this.className}\` is \`${this.table.typeName(type)}\`: the page creates a store without arguments, so its constructor takes the \`Rt\` and then only \`Store<X>\` from \`nish/signals\` — take the value in a method the page calls after \`createStore\``
      )
      return
    }
    const context = this.typeArgument(type)
    if (!this.keeps(param, context, name, false)) {
      return
    }
    const spelled = this.spell(context)
    if (spelled === "") {
      this.report(
        param,
        `Parameter \`${name}\` of the store class \`${this.className}\` is \`${this.table.typeName(type)}\`, which the module made for the page cannot name: the \`X\` of a \`Store<X>\` is a number, a boolean, a string, an array or a class, and a generic class is exported — put the value in a field of a class and take a \`Store\` of that class`
      )
    } else {
      store.stores.push(this.contextIndex(spelled))
    }
  }

  contextIndex(spelled: string): i32 {
    const contexts = this.plan.contexts
    const found = contexts.indexOf(spelled)
    if (found >= 0) {
      return found
    }
    contexts.push(spelled)
    return contexts.length - 1
  }

  /** Whether a root can hold what `name` has of `type`; refused at `node` when it cannot. */
  keeps(node: Node, type: i32, name: string, settled: boolean): boolean {
    const fault = keepFault(this.table, this.programs, [], type, name, settled)
    if (fault === "") {
      return true
    }
    this.report(
      node,
      `\`${name}\` of the store class \`${this.className}\` cannot be kept between two calls from the page: ${fault}, and the runtime moves what a store reaches, so no field of one, \`private\` or not, reaches a \`Map\`, a \`Set\`, an interface a class implements, a \`Region\`, a \`Secret\`, a \`CPtr\` or a handle — keep an array of a class instead`
    )
    return false
  }

  readField(store: StoreClass, member: Node, field: FieldInfo, hidden: boolean): void {
    const type = field.type
    if (type < 0) {
      return
    }
    if (!this.keeps(member, type, field.name, false) || hidden) {
      return
    }
    const kind = this.signalsClass(type)
    const held = readByPage(this.table, this.typeArgument(type))
    const value = (kind === "Signal" || kind === "Ref") && held >= 0 && crossesToPage(held)
    const list = kind === "ListSignal" && held >= 0
    const item = structOfType(this.programs, held)
    const items = list && item !== null && item.instance === null && item.kind !== STRUCT_INTERFACE
    if (!value && !items && !(list && held === T_STRING)) {
      this.report(
        member,
        `\`${field.name}\` of the store class \`${this.className}\` is \`${this.table.typeName(type)}\`, which does not reach the page: a public field is a \`Signal\` or a \`Ref\` of a number, a boolean or a string, or a \`ListSignal\` of strings or of a class, not an interface, without type parameters${this.enumNote(held)} — make it \`private\`, or give a signal of a type that crosses`
      )
      return
    }
    if (!field.readonly) {
      this.report(
        member,
        `Signal \`${field.name}\` of the store class \`${this.className}\` is not \`readonly\`: the page watches the signal the constructor made, and would not see another put in its place — mark it \`readonly\` and write to it with \`set\``
      )
      return
    }
    let fields: StoreItemField[] = []
    let signal = value ? SIGNAL_VALUE : SIGNAL_STRINGS
    if (items) {
      fields = this.readItem(member, field.name, held)
      signal = SIGNAL_ITEMS
    }
    store.signals.push(new StoreSignal(field.name, signal, held, this.plan.signalCount, fields))
    this.plan.signalCount = this.plan.signalCount + 1
  }

  /** The public fields of a list's item class, each refused at `member` when it cannot cross. */
  readItem(member: Node, list: string, type: i32): StoreItemField[] {
    const fields: StoreItemField[] = []
    const struct = structOfType(this.programs, type)
    if (struct === null) {
      return fields
    }
    for (const field of struct.fields) {
      this.readItemField(member, list, struct, field, fields)
    }
    return fields
  }

  readItemField(
    member: Node,
    list: string,
    struct: StructInfo,
    field: FieldInfo,
    fields: StoreItemField[]
  ): void {
    const decl = storeFieldNode(struct, field.name)
    if (field.type < 0 || (decl !== null && isHiddenMember(struct.origin, decl))) {
      return
    }
    const type = readByPage(this.table, field.type)
    if (!crossesToPage(type)) {
      this.report(
        member,
        `\`${field.name}\` of \`${struct.name}\`, the item of \`${list}\`, is \`${this.table.typeName(field.type)}\`, which does not reach the page: a public field of an item is a number, a boolean or a string${this.enumNote(field.type)} — make it \`private\`, or give the item a field of a type that crosses`
      )
    } else if (!field.readonly) {
      this.report(
        member,
        `\`${field.name}\` of \`${struct.name}\`, the item of \`${list}\`, is not \`readonly\`: the page keeps an item until the list replaces it, and would not see the field change — mark it \`readonly\` and replace the item with \`set(i, new ${struct.name}(…))\``
      )
    } else {
      fields.push(new StoreItemField(field.name, type))
    }
  }

  readMethod(store: StoreClass, member: Node, name: string): void {
    const index = store.info.methodIndex.get(name, -1)
    const sigs = store.info.methodSigs
    if (
      member.kind !== NodeKind.Method ||
      (member.flags & (FLAG_STATIC | FLAG_ACCESSOR)) !== 0 ||
      index < 0 ||
      index >= sigs.length
    ) {
      this.report(
        member,
        `\`${name}\` of the store class \`${this.className}\` does not reach the page: a public member is a signal or a method without type parameters — make it \`private\`, or write it for the one type the page uses`
      )
      return
    }
    const sig = sigs[index]
    for (let i = 1; i < sig.paramTypes.length && i < sig.paramNames.length; i++) {
      this.checkParameter(member, name, sig.paramNames[i], sig.paramTypes[i])
    }
    if (sig.returnType !== T_VOID) {
      this.checkCrossing(member, name, "result", readByPage(this.table, sig.returnType))
    }
    store.methods.push(sig)
  }

  /** What to add to a refusal of `type` when it is an enum, whose values are numbers to a reader. */
  enumNote(type: i32): string {
    return this.table.isEnum(type) || this.table.isEnumMemberType(type)
      ? ", and no enum crosses to JavaScript"
      : ""
  }

  /**
   * One parameter of a public method. A ranged one is refused where a ranged
   * result is not: the page can pass any number, so an export checks the range
   * on entry, and a failed check is a panic, which ends every store of the module.
   */
  checkParameter(member: Node, name: string, param: string, type: i32): void {
    if (this.table.isRanged(type)) {
      this.report(
        member,
        `Method \`${name}\` of the store class \`${this.className}\` takes \`${param}\` as \`${this.table.typeName(type)}\`, and the page can pass a number outside that range: take an \`i32\` and enter the range in the body, behind a guard`
      )
      return
    }
    this.checkCrossing(member, name, `parameter \`${param}\``, type)
  }

  checkCrossing(member: Node, name: string, what: string, type: i32): void {
    if (type >= 0 && !crossesToPage(type)) {
      this.report(
        member,
        `Method \`${name}\` of the store class \`${this.className}\` does not reach the page: its ${what} is \`${this.table.typeName(type)}\`, and a public method takes and gives numbers, booleans and strings${this.enumNote(type)} — make it \`private\`, or pass the parts that cross`
      )
    }
  }

  /** `type` as the generated module writes it, its classes imported, or "" when it cannot. */
  spell(type: i32): string {
    const table = this.table
    if (type < 0) {
      return ""
    }
    if (crossesToPage(type) || table.isRanged(type)) {
      return table.typeName(type)
    }
    if (table.isNullable(type)) {
      const inner = this.spell(table.stripNull(type))
      return inner === "" ? "" : `${inner} | null`
    }
    if (table.isArray(type)) {
      const element = this.spell(table.refOf(type))
      if (element === "") {
        return ""
      }
      return table.isReadonlyArray(type) ? `ReadonlyArray<${element}>` : `Array<${element}>`
    }
    if (!table.isStruct(type)) {
      return ""
    }
    const named = this.classOf(type)
    if (named === null) {
      return ""
    }
    if (named.struct !== null) {
      return this.importClass(named.name, named.origin, named.struct)
    }
    if (!named.exported) {
      return ""
    }
    const args: string[] = []
    for (const arg of this.typeArguments(type)) {
      const spelled = this.spell(arg)
      if (spelled === "") {
        return ""
      }
      args.push(spelled)
    }
    const name = this.importClass(named.name, named.origin, null)
    return name === "" ? "" : `${name}<${args.join(", ")}>`
  }

  /** The generated module's name for a class, importing it the first time it is asked for. */
  importClass(name: string, origin: SourceFile, struct: StructInfo | null): string {
    let module = -1
    for (let i = 0; i < this.sources.length; i++) {
      if (this.sources[i] === origin) {
        module = i
      }
    }
    if (module < 0) {
      return ""
    }
    for (const made of this.plan.imports) {
      if (made.module === module && made.name === name) {
        return made.local
      }
    }
    const local = `${this.plan.prefix}T${this.plan.imports.length}`
    this.plan.imports.push(new StoreImport(local, name, module, struct))
    return local
  }
}

/** The declaration of `struct`'s own field `name`, or `null` for a field it does not write. */
const storeFieldNode = (struct: StructInfo, name: string): Node | null => {
  if (struct.decl.children.length < 4) {
    return null
  }
  for (const member of struct.decl.children[3].children) {
    if (member.kind === NodeKind.Field && member.children.length > 0 && member.children[0].text === name) {
      return member
    }
  }
  return null
}

/**
 * What the plan's classes turned out to hold that a root cannot, reported at the
 * field or the parameter. An interface is known to have an implementer, and an
 * instance of an imported generic class has fields, only once every body is
 * checked, so this asks again what `readField` and `readConstructor` asked.
 */
export const recheckStores = (reader: StoreRecogniser): void => {
  for (const store of reader.plan.classes) {
    reader.className = store.info.name
    for (const field of store.info.fields) {
      const decl = storeFieldNode(store.info, field.name)
      if (decl !== null) {
        reader.keeps(decl, field.type, field.name, true)
      }
    }
    reader.readConstructor(store, true)
  }
}

/** The value an export gives for a store the page has disposed. */
const emptyValue = (type: i32): string => {
  if (type === T_STRING) {
    return '""'
  }
  return type === T_BOOL ? "false" : "0"
}

/**
 * The Nish module that carries the plan's classes to the page. It is compiled
 * in the program's own number mode, where a `.length` or a bare literal may be
 * an `f64`, so every slot and index it computes is spelled as an `i32`.
 */
export const storeModuleText = (reader: StoreRecogniser): string => {
  const plan = reader.plan
  const p = plan.prefix
  const signals = reader.signalsSource()
  const rt = reader.importClass("Rt", signals, null)
  const scope = reader.importClass("Scope", signals, null)
  const effect = reader.importClass("Effect", signals, null)
  const store = reader.importClass("Store", signals, null)
  const out: string[] = []
  const classes = plan.classes.map((made) => reader.importClass(made.info.name, made.info.origin, made.info))
  pushAll(
    out,
    plan.imports.map(
      (made) => `import { ${made.name} as ${made.local} } from "${STORE_IMPORT_PREFIX}${made.module}"`
    )
  )
  for (let k = 0; k < plan.classes.length && k < classes.length; k++) {
    out.push(slotText(plan.classes[k], classes[k], scope, effect))
  }
  out.push(`class ${p}App {
  readonly rt: ${rt}
  dirty: i32[]
  readonly g: i32[]
  readonly f: i32[]`)
  const fill: string[] = []
  const updaters: string[] = []
  for (let i = 0; i < plan.contexts.length; i++) {
    out.push(`  readonly x${i}: ${store}<${plan.contexts[i]}>`)
    fill.push(`    this.x${i} = new ${store}<${plan.contexts[i]}>(rt, rt.addStore(${p}x${i}))`)
    updaters.push(updaterText(p, rt, `x${i}`))
  }
  for (let k = 0; k < plan.classes.length; k++) {
    const q = plan.classes[k].prefix
    out.push(`  readonly w${k}: ${store}<${q}Watch>
  readonly t${k}: (${q}Slot | null)[]`)
    fill.push(`    this.w${k} = new ${store}<${q}Watch>(rt, rt.addStore(${p}w${k}))
    this.t${k} = []`)
  }
  out.push(`  constructor() {
    const rt = new ${rt}()
    this.rt = rt
    this.dirty = []
    this.g = []
    this.f = []
${fill.join("\n")}
  }
}
const ${p}root = new Array<${p}App | null>(1)
const ${p}app = (): ${p}App => {
  const app = ${p}root[0]
  if (app !== null) return app
  const made = new ${p}App()
  ${p}root[0] = made
  return made
}
export const ${p}dirty = (): i32[] => {
  const app = ${p}app()
  const dirty = app.dirty
  if (dirty.length > 0) app.dirty = []
  return dirty
}
const ${p}slot = (): i32 => {
  const app = ${p}app()
  const free = app.f
  if (free.length > 0) return free.pop()
  const i: i32 = toI32(app.g.length)
  if (i > 65535) return -1
  app.g.push(0)
  return i
}
const ${p}drop = (i: i32): void => {
  const app = ${p}app()
  const g = app.g
  if (i < 0 || i >= toI32(g.length)) return
  const made = g[i]
  if (made >= 0 && made < 32767) {
    g[i] = made + 1
    app.f.push(i)
  } else g[i] = -1
}`)
  pushAll(out, updaters)
  for (let k = 0; k < plan.classes.length && k < classes.length; k++) {
    const cls = classes[k]
    out.push(updaterText(p, rt, `w${k}`))
    out.push(classText(reader, plan.classes[k], k, cls, scope))
  }
  return `${out.join("\n")}\n`
}

/** The classes that hold one instance of a store class, and one watched signal of it. */
const slotText = (made: StoreClass, cls: string, scope: string, effect: string): string => {
  const q = made.prefix
  return `class ${q}Watch {
  readonly handle: i32
  readonly id: i32
  readonly store: ${cls}
  armed: boolean
  constructor(handle: i32, id: i32, store: ${cls}) {
    this.handle = handle
    this.id = id
    this.store = store
    this.armed = false
  }
}
class ${q}Slot {
  readonly store: ${cls}
  readonly scope: ${scope}
  readonly watches: (${effect} | null)[]
  entered: boolean
  constructor(store: ${cls}, scope: ${scope}) {
    this.store = store
    this.scope = scope
    this.watches = [${nulls(made.signals.length)}]
    this.entered = false
  }
}`
}

const nulls = (count: i32): string => {
  const parts: string[] = []
  for (let i = 0; i < count; i++) {
    parts.push("null")
  }
  return parts.join(", ")
}

/** The function `Rt.addStore` is given for one `Store<X>`: only it may name that store's `update`. */
const updaterText = (
  p: string,
  rt: string,
  field: string
): string => `const ${p}${field} = (_rt: ${rt}, n: i32): boolean => {
  const app = ${p}root[0]
  return app !== null && app.${field}.update(n)
}`

/**
 * The exports of one store class. A handle is a slot in its low 16 bits and
 * that slot's generation above them, so a handle kept past `dispose` finds no
 * store, never the next one the slot holds; a slot whose generations are used
 * up is not given out again. Every class takes its slots from the one list, and
 * keeps its stores in a table of its own, so the handle of another class's
 * store finds an empty place here.
 */
const classText = (
  reader: StoreRecogniser,
  made: StoreClass,
  k: i32,
  type: string,
  scope: string
): string => {
  const plan = reader.plan
  const p = plan.prefix
  const q = made.prefix
  const out: string[] = []
  const args: string[] = ["app.rt"]
  pushAll(
    args,
    made.stores.map((index) => `app.x${index}`)
  )
  out.push(`const ${q}at = (h: i32): ${q}Slot | null => {
  const app = ${p}app()
  const i = h & 65535
  const t = app.t${k}
  const g = app.g
  if (h < 0 || i >= toI32(t.length) || i >= toI32(g.length) || g[i] !== h >> 16) return null
  return t[i]
}
const ${q}open = (h: i32): ${q}Slot | null => {
  const s = ${q}at(h)
  if (s === null) return null
  s.entered = s.scope.enter()
  ${p}app().rt.begin()
  return s
}
const ${q}close = (s: ${q}Slot): void => {
  ${p}app().rt.end()
  if (s.entered) s.scope.leave()
}
export const ${q}new = (): i32 => {
  const app = ${p}app()
  const t = app.t${k}
  const g = app.g
  const i = ${p}slot()
  if (i < 0) return -1
  const scope = new ${scope}(app.rt)
  const entered = scope.enter()
  app.rt.begin()
  const store = new ${type}(${args.join(", ")})
  app.rt.end()
  if (entered) scope.leave()
  while (toI32(t.length) <= i) t.push(null)
  if (i >= toI32(t.length) || i >= toI32(g.length)) return -1
  t[i] = new ${q}Slot(store, scope)
  return (g[i] << 16) | i
}
export const ${q}free = (h: i32): void => {
  const s = ${q}at(h)
  if (s === null) return
  const t = ${p}app().t${k}
  const i = h & 65535
  s.scope.dispose()
  if (i < toI32(t.length)) t[i] = null
  ${p}drop(i)
}`)
  if (made.signals.length > 0) {
    out.push(watchText(plan, made, k))
  }
  for (let i = 0; i < made.methods.length; i++) {
    const sig = made.methods[i]
    out.push(methodText(reader.table, q, i, sig))
  }
  for (let j = 0; j < made.signals.length; j++) {
    const signal = made.signals[j]
    out.push(signalText(reader.table, q, j, signal))
  }
  return out.join("\n")
}

/** `watch` and `unwatch`: an effect per watched signal, which writes the pair into the dirty list. */
const watchText = (plan: StorePlan, made: StoreClass, k: i32): string => {
  const p = plan.prefix
  const q = made.prefix
  const reads: string[] = []
  for (const signal of made.signals) {
    const read = signal.kind === SIGNAL_VALUE ? "get()" : "version.get()"
    reads.push(`  if (w.id === ${signal.id}) w.store.${signal.name}.${read}`)
  }
  return `const ${q}run = (w: ${q}Watch): void => {
${reads.join("\n")}
  const app = ${p}root[0]
  if (w.armed && app !== null) {
    app.dirty.push(w.handle)
    app.dirty.push(w.id)
  }
  w.armed = true
}
export const ${q}watch = (h: i32, j: i32, on: boolean): void => {
  const s = ${q}at(h)
  if (s === null) return
  const watches = s.watches
  if (j < 0 || j >= toI32(watches.length) || j >= ${made.signals.length}) return
  const old = watches[j]
  if (old !== null) {
    if (on) return
    watches[j] = null
    old.dispose()
    return
  }
  if (!on) return
  const entered = s.scope.enter()
  const made = ${p}app().w${k}.effect(new ${q}Watch(h, j + ${made.signals[0].id}, s.store), ${q}run)
  if (entered) s.scope.leave()
  if (j < toI32(watches.length)) watches[j] = made
}`
}

/** A method's name as its class writes it, where `sourceName` reads `Owner.method`. */
export const storeMemberName = (sig: FunctionSig): string =>
  sig.decl.children.length > 0 ? sig.decl.children[0].text : sig.sourceName

const methodText = (table: TypeTable, q: string, i: i32, sig: FunctionSig): string => {
  const params: string[] = ["h: i32"]
  const args: string[] = []
  const types = sig.paramTypes.map((type) => table.typeName(type))
  for (let a = 1; a < types.length; a++) {
    params.push(`a${a}: ${types[a]}`)
    args.push(`a${a}`)
  }
  const call = `s.store.${storeMemberName(sig)}(${args.join(", ")})`
  const head = `export const ${q}m${i} = (${params.join(", ")}): `
  if (sig.returnType === T_VOID) {
    return `${head}void => {
  const s = ${q}open(h)
  if (s === null) return
  ${call}
  ${q}close(s)
}`
  }
  return `${head}${table.typeName(readByPage(table, sig.returnType))} => {
  const s = ${q}open(h)
  if (s === null) return ${emptyValue(sig.returnType)}
  const r = ${call}
  ${q}close(s)
  return r
}`
}

/** The export that reads one field of the item at an index of a list. */
const itemFieldText = (
  table: TypeTable,
  name: string,
  at: string,
  read: string,
  field: StoreItemField
): string => `export const ${name} = (h: i32, i: i32): ${table.typeName(field.type)} => {
  const s = ${at}(h)
  if (s === null) return ${emptyValue(field.type)}
  const t = ${read}.at(i)
  return t === null ? ${emptyValue(field.type)} : t.${field.name}
}`

/** What the page reads of one signal: its value, or a list's epoch, stamps and items. */
const signalText = (table: TypeTable, q: string, j: i32, signal: StoreSignal): string => {
  const read = `s.store.${signal.name}`
  const name = table.typeName(signal.type)
  if (signal.kind === SIGNAL_VALUE) {
    return `export const ${q}g${j} = (h: i32): ${name} => {
  const s = ${q}at(h)
  return s === null ? ${emptyValue(signal.type)} : ${read}.get()
}`
  }
  const out: string[] = []
  out.push(`export const ${q}e${j} = (h: i32): i32 => {
  const s = ${q}at(h)
  return s === null ? 0 : ${read}.epoch()
}
export const ${q}t${j} = (h: i32): i32[] => {
  const s = ${q}at(h)
  const stamps: i32[] = []
  if (s === null) return stamps
  const list = ${read}
  const n = list.length()
  for (let i: i32 = 0; i < n; i++) stamps.push(list.stamp(i))
  return stamps
}`)
  if (signal.kind === SIGNAL_STRINGS) {
    out.push(`export const ${q}i${j} = (h: i32, i: i32): string => {
  const s = ${q}at(h)
  if (s === null) return ""
  const t = ${read}.at(i)
  return t === null ? "" : t
}`)
  }
  for (let f = 0; f < signal.fields.length; f++) {
    const field = signal.fields[f]
    out.push(itemFieldText(table, `${q}i${j}_${f}`, `${q}at`, read, field))
  }
  return out.join("\n")
}
