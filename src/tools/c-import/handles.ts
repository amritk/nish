// The text of a handle class `nish c-import` writes for a pointer the header
// says its caller owns (WP99 S9, docs/LANGUAGE.md "A handle class").
//
// Every name and type here was checked by the importer (`Importer.word`, `Importer.handleCall`)
// before it reached this file, which only lays the class out: the guards that
// make each call one the checker accepts, and the calls themselves.

import { StringSet } from "../../support/map"
import { StringBuilder } from "../../support/strings"

/** What a parameter is to the method that makes the call. */
export enum ParamRole {
  /** A value passed on as it is. */
  None = 0,
  // What a parameter is to the method that makes the call; 0 is a value passed on as it is.
  /** A `string`, checked for a NUL first. */
  String = 1,
  /** A `string | null`, whose null is a call of its own. */
  NullString = 2,
  /** An array the C function reads or writes. */
  Buffer = 3,
  /** A buffer's length, which the method does not take. */
  Count = 4,
  /** The pointer the class owns. */
  Self = 5,
  /** Another handle, lent for the call. */
  Lent = 6,
}

/** One parameter of a C function a handle class calls. */
export class HandleParam {
  name: string = ""
  kind: ParamRole = ParamRole.None
  /** The method's own parameter type; for a count, the scalar it is passed as. */
  type: string = ""
  /** For a count, the index of the buffer it counts. */
  buffer: i32 = -1
  /** For a handle, whether it may hold no object. */
  nullable: boolean = false
}

/** A C function a handle class calls: its maker, or one that takes the pointer. */
export class HandleCall {
  name: string = ""
  /** What the module declares it as: `name`, or a companion's wrapper of it. */
  symbol: string = ""
  params: HandleParam[]
  result: string = ""
  /** Its doc comment, written and indented, or empty. */
  doc: string = ""
  /** Why no handle class can make the call, or empty. */
  why: string = ""

  constructor() {
    this.params = []
  }
}

/** One handle class. */
export class HandleClass {
  name: string = ""
  doc: string = ""
  /** The function that makes the object, called by the constructor. */
  maker: HandleCall
  /** The function that frees it, called by `[Symbol.dispose]` alone. */
  free: string = ""
  /** What the header calls that function. */
  freeName: string = ""
  /** The `T` the header's `ownership_returns(T)` gives the pointer. */
  resource: string = ""
  /** Whether the maker may give null. */
  nullable: boolean = false
  methods: HandleCall[]

  constructor(name: string, maker: HandleCall, free: string) {
    this.name = name
    this.maker = maker
    this.free = free
    this.methods = []
  }
}

/** Whether a handle class has a member of its own called `name`, which no method may take. */
export const isHandleMember = (name: string): boolean =>
  name === "ptr" || name === "opened" || name === "constructor"

/** Whether `type` is a scalar a handle class's method can take and give back. */
export const isHandleScalar = (type: string): boolean =>
  type === "i8" ||
  type === "i16" ||
  type === "i32" ||
  type === "i64" ||
  type === "u8" ||
  type === "u16" ||
  type === "u32" ||
  type === "u64" ||
  type === "f32" ||
  type === "f64" ||
  type === "boolean"

/** Whether `call` has a guard that ends the program. */
const isGuarded = (call: HandleCall): boolean =>
  call.params.some(
    (param) =>
      param.kind === ParamRole.String ||
      param.kind === ParamRole.NullString ||
      ((param.kind === ParamRole.Self || param.kind === ParamRole.Lent) && param.nullable)
  )

/** Whether the class of `handle` calls `misuse`, so that its module imports it. */
export const needsMisuse = (handle: HandleClass): boolean =>
  isGuarded(handle.maker) || handle.methods.some(isGuarded)

/** `doc`, a written comment or nothing, moved in to a class member's column. */
export const indented = (doc: string): string => {
  const out = new StringBuilder()
  let start = 0
  while (start < doc.length) {
    const nl = doc.indexOf("\n", start)
    const end = nl < 0 ? doc.length : nl
    out.add(`  ${doc.slice(start, end)}\n`)
    start = end + 1
  }
  return out.toText()
}

/** `base` with `count` `_` after it: how a generated name steps aside for one already taken. */
export const underscored = (base: string, count: i32): string => {
  const out = new StringBuilder()
  out.add(base)
  for (let i = 0; i < count; i++) {
    out.add("_")
  }
  return out.toText()
}

/** `base`, with as many `_` after it as it takes to be a name `taken` does not hold; claims it. */
const unusedLocal = (base: string, taken: StringSet): string => {
  let count = 0
  while (taken.has(underscored(base, count))) {
    count += 1
  }
  const name = underscored(base, count)
  taken.add(name)
  return name
}

/** The names a method gives a call's parameters: the call's own names stay in reach. */
const localNames = (call: HandleCall, taken: StringSet): string[] =>
  call.params.map((param) =>
    param.kind === ParamRole.Count || param.kind === ParamRole.Self
      ? param.name
      : unusedLocal(param.name, taken)
  )

/** The method's parameter list. */
const methodParams = (call: HandleCall, names: string[]): string => {
  const out = new StringBuilder()
  for (let i = 0; i < call.params.length && i < names.length; i++) {
    const param = call.params[i]
    const name = names[i]
    if (param.kind !== ParamRole.Count && param.kind !== ParamRole.Self) {
      out.add(out.isEmpty() ? "" : ", ")
      out.add(`${name}: ${param.type}`)
    }
  }
  return out.toText()
}

/** The call's arguments. `pointers` holds each handle parameter's local, and `nulled` is spelled `null`. */
const argList = (call: HandleCall, names: string[], pointers: string[], nulled: i32): string => {
  const out = new StringBuilder()
  for (let i = 0; i < call.params.length && i < names.length && i < pointers.length; i++) {
    const param = call.params[i]
    const passed = pointers[i].length > 0 ? pointers[i] : names[i]
    out.add(i > 0 ? ", " : "")
    if (i === nulled) {
      out.add("null")
    } else if (param.kind === ParamRole.Count && param.buffer >= 0 && param.buffer < names.length) {
      out.add(`${param.type === "u32" ? "toU32" : "toU64"}(${names[param.buffer]}.length)`)
    } else {
      out.add(passed)
    }
  }
  return out.toText()
}

/** The refusal of a string C would read only part of. */
const nulGuard = (call: HandleCall, name: string, shown: string, misuse: string): string =>
  `    if (${name}.indexOf("\\u0000") >= 0) {\n      ${misuse}("${call.name}: ${shown} holds a NUL, where C would end it")\n    }\n`

/**
 * The guards and the call of one method or of the constructor. `target` is
 * `this.ptr = ` in the constructor, and empty in a method.
 */
const callBody = (
  call: HandleCall,
  names: string[],
  taken: StringSet,
  misuse: string,
  target: string
): string => {
  const out = new StringBuilder()
  const pointers: string[] = []
  const empty = new StringBuilder()
  for (let i = 0; i < call.params.length && i < names.length; i++) {
    const param = call.params[i]
    const name = names[i]
    if (param.kind === ParamRole.Self || param.kind === ParamRole.Lent) {
      const local = unusedLocal("p", taken)
      out.add(`    const ${local} = ${param.kind === ParamRole.Self ? "this" : name}.ptr\n`)
      if (param.nullable) {
        empty.add(`${empty.isEmpty() ? "" : " || "}${local} === null`)
      }
      pointers.push(local)
    } else {
      pointers.push("")
    }
  }
  if (!empty.isEmpty()) {
    out.add(`    if (${empty.toText()}) {\n      ${misuse}("${call.name}: an empty handle")\n    }\n`)
  }
  let nulled = -1
  for (let i = 0; i < call.params.length && i < names.length; i++) {
    if (call.params[i].kind === ParamRole.String) {
      out.add(nulGuard(call, names[i], call.params[i].name, misuse))
    } else if (call.params[i].kind === ParamRole.NullString) {
      nulled = i
    }
  }
  const isVoid = target.length === 0 && call.result === "void"
  if (nulled >= 0 && nulled < names.length && nulled < call.params.length) {
    // The checker proves a nullable string only once its null has left the method.
    const withNull = `${call.symbol}(${argList(call, names, pointers, nulled)})`
    out.add(
      `    if (${names[nulled]} === null) {\n      ${isVoid ? `${withNull}\n      return` : `return ${withNull}`}\n    }\n`
    )
    out.add(nulGuard(call, names[nulled], call.params[nulled].name, misuse))
  }
  const answers = isVoid ? "" : "return "
  const before = target.length > 0 ? target : answers
  out.add(`    ${before}${call.symbol}(${argList(call, names, pointers, -1)})\n`)
  return out.toText()
}

/** The names a method body calls, which none of its parameters or locals may take. */
const calledNames = (call: HandleCall, misuse: string): StringSet => {
  const taken = new StringSet()
  taken.add(call.symbol)
  taken.add(misuse)
  taken.add("toU32")
  taken.add("toU64")
  return taken
}

/**
 * The class `handle` describes.
 *
 * @param handle - the class, every name in it already checked.
 * @param misuse - the module's name for `misuse` of `nish:panic`.
 */
export const handleText = (handle: HandleClass, misuse: string): string => {
  const out = new StringBuilder()
  out.add(`${handle.doc}export class ${handle.name} {\n`)
  out.add(`  readonly ptr: CPtr${handle.nullable ? " | null" : ""}\n\n`)
  const maker = handle.maker
  const taken = calledNames(maker, misuse)
  const names = localNames(maker, taken)
  out.add(`${maker.doc}  constructor(${methodParams(maker, names)}) {\n`)
  out.add(callBody(maker, names, taken, misuse, "this.ptr = "))
  out.add("  }\n\n")
  if (handle.nullable) {
    out.add(
      `  /** Whether \`${maker.name}\` gave an object. A call on a handle it gave none is a misuse. */\n`
    )
    out.add("  opened(): boolean {\n    const p = this.ptr\n    return p !== null\n  }\n\n")
  }
  for (const method of handle.methods) {
    const used = calledNames(method, misuse)
    const params = localNames(method, used)
    out.add(`${method.doc}  ${method.name}(${methodParams(method, params)}): ${method.result} {\n`)
    out.add(callBody(method, params, used, misuse, ""))
    out.add("  }\n\n")
  }
  out.add(`  /** Frees the object with \`${handle.free}\`. */\n  [Symbol.dispose](): void {\n`)
  const local = handle.free === "p" ? "p_" : "p"
  out.add(
    handle.nullable
      ? `    const ${local} = this.ptr\n    if (${local} !== null) {\n      ${handle.free}(${local})\n    }\n`
      : `    ${handle.free}(this.ptr)\n`
  )
  out.add("  }\n}\n\n")
  return out.toText()
}
