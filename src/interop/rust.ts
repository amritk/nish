// `--emit-rust`: the exported functions as safe Rust (WP99 S16,
// docs/wp99-native-interop.md §6.9), over the C ABI that `--emit-header`
// describes in the same build. A cargo project includes the file from the
// directory its build script writes to, so the text holds no inner attribute
// and no `//!`, and everything sits in one module whose private fields stay
// private wherever the file is included.
//
// What safe code may assume rests on six rules:
//
//   - `Nish` is the one permission to call in. It is claimed once per process,
//     stays on its thread, and every call marks it busy, so a Rust function
//     that Nish calls cannot call back in.
//   - Text and arrays are copied, both ways. No reference into the library's
//     memory is ever made, so nothing dangles after a later call or `reset`.
//   - A handle and an object borrow the `Nish`, and `reset` needs it whole.
//   - A handle closes once, on drop, and never after one it was opened over.
//   - No call can leave a handle's pointer in an object that outlives the
//     handle (`leavesPointer`): the object's lifetime could not say so. A type
//     is judged by all it can stand for, not by the fields it shows.
//   - An enum's number is checked on its way out, and text is bytes until the
//     host asks for UTF-8.
//
// How each type crosses:
//
//   string                 `&str` in, an owned `Text` out
//   T[] of numbers         `&[T]` in, or `&mut [T]` when the function writes
//                          its elements; `Vec<T>` out
//   class, interface       `Name<'_>`, a borrowed pointer with a getter a field
//   handle class           `Name<'_>`, owned: `Drop` closes it
//   numeric enum           a `#[repr(i32)]` enum
//   Result<T, E>           `Result<T, E>`
//   T | null               `Option<T>`
//
// A function with any other type in it is declared in `ffi`, for `unsafe`
// code, and has no wrapper; the comment in its place says why.

import { Compilation, ModuleUnit } from "../driver/compilation"
import { StructInfo } from "../checker/program"
import { implementsDeclaration } from "../checker/generics"
import { isNativePointer } from "../checker/structs"
import {
  banner,
  cFieldType,
  cFunctionName,
  cLayoutFieldType,
  cPrototype,
  cResultName,
  cResultWord,
  cStructName,
  cType,
  describedStructs,
  ExternalFunction,
  freeName,
  HeaderEnum,
  headerEnums,
  headerHandles,
  headerLayouts,
  isIdentByteOf,
  methodClass,
  ownName,
  paramCTypes,
  POS_RETURN,
  pushAll,
  ResultUse,
  resultTypesUsed,
  tsSignatureLine,
  typedView,
  cEnumName,
  withoutBreaks,
  writesElements,
} from "./abi"
import { handleFreeSymbol } from "../features/handles/handles"
import { K_ARRAY, K_RESULT, K_STRUCT, T_STRING, T_VOID, TypeTable } from "../checker/types"
import { NodeKind } from "../syntax/nodes"
import { StringMap, StringSet } from "../support/map"
import { splitByte } from "../support/strings"

const CHAR_SPACE: i32 = 32

/** Every word Rust keeps for itself, in any edition, but the ones that are names elsewhere; `_` is no name either. */
const RUST_KEYWORDS: string =
  "_ as async await break const continue crate dyn else enum extern false fn for gen if impl in let loop " +
  "match mod move mut pub ref return self Self static struct super trait true type unsafe use where while " +
  "abstract become box do final macro override priv try typeof unsized virtual yield"

/** Whether Rust keeps `name` for itself. */
export const isRustKeyword = (name: string): boolean =>
  splitByte(RUST_KEYWORDS, CHAR_SPACE).indexOf(name) >= 0

/** What the generated text calls by a bare name, so no declared type may take it. */
const TYPE_NAMES: string =
  "bool char str i8 i16 i32 i64 i128 isize u8 u16 u32 u64 u128 usize f16 f32 f64 f128 " +
  "Option Some None Result Ok Err String Vec Box Drop Copy Clone Send Sync Sized Unpin Fn FnMut FnOnce " +
  "Default Debug Hash PartialEq Eq PartialOrd Ord Iterator IntoIterator Extend From Into TryFrom TryInto " +
  "FromIterator AsRef AsMut ToOwned ToString DoubleEndedIterator ExactSizeIterator Future IntoFuture " +
  "AsyncFn AsyncFnMut AsyncFnOnce Nish Text ffi glue nish_str nish_array"

/** What a wrapper's own body names, and the values a parameter cannot shadow: `Text` is a tuple struct. */
const LOCAL_NAMES: string = "_call result Text Some None Ok Err"

/** Gives each name of one Rust scope a spelling of its own. */
class Names {
  /** What Rust or the generated text has already, and every name the program declares here. */
  taken: StringSet
  reserved: StringSet
  used: StringSet

  constructor(reserved: string) {
    this.taken = new StringSet()
    this.reserved = new StringSet()
    this.used = new StringSet()
    this.reserve(RUST_KEYWORDS)
    this.reserve(reserved)
  }

  reserve(words: string): void {
    for (const word of splitByte(words, CHAR_SPACE)) {
      this.reserved.add(word)
      this.taken.add(word)
    }
  }

  /** Keeps `name` for the declaration that has it, before `pick` moves another out of the way. */
  declare(name: string): void {
    this.taken.add(name)
  }

  /** `name`, or it with as many `_` after it as Rust and the scope's other names call for. */
  pick(name: string): string {
    if (!this.reserved.has(name) && this.used.add(name)) {
      this.taken.add(name)
      return name
    }
    const free = freeName(`${name}_`, this.taken)
    this.used.add(free)
    return free
  }
}

/** Whether every byte of `name` may stand in a Rust identifier: a `$` may not, and a letter past ASCII may. */
const isRustIdentifier = (name: string): boolean => {
  let i = 0
  while (i < name.length) {
    const c = name.charCodeAt(i)
    if (!isIdentByteOf(c) && c < 128) {
      return false
    }
    i = i + 1
  }
  return true
}

/** `name` where Rust can spell it, else `other`, a C identifier for the same thing. */
const rustIdent = (name: string, other: string): string => (isRustIdentifier(name) ? name : other)

/** How one type crosses: what the wrapper says, and the text either side of the value. */
class RustCrossing {
  rust: string
  before: string
  after: string
  /** The value borrows the `Nish` it came from, or the handle it was asked of. */
  borrows: boolean

  constructor(rust: string, before: string, after: string, borrows: boolean) {
    this.rust = rust
    this.before = before
    this.after = after
    this.borrows = borrows
  }

  over(value: string): string {
    return `${this.before}${value}${this.after}`
  }
}

/** A class or interface with a wrapper type, and the methods found for it. */
class RustType {
  info: StructInfo
  unit: ModuleUnit
  names: Names
  methods: string[]
  /** What `ffi` calls the function that closes a handle. */
  close: string

  constructor(info: StructInfo, unit: ModuleUnit) {
    this.info = info
    this.unit = unit
    this.names = new Names("as_ptr")
    this.methods = []
    this.close = ""
  }
}

/** The state of one file: what each C name is called in Rust, and what is still to define. */
class RustFile {
  compilation: Compilation
  table: TypeTable
  types: Names
  /** A C tag or word struct to its place in `structNames`. */
  structs: StringMap
  structNames: string[]
  /** The C names in the order they were first needed; `defineStructs` walks it as it grows. */
  needed: string[]
  neededSet: StringSet
  enums: HeaderEnum[]
  enumAt: StringMap
  enumNames: string[]
  enumsUsed: StringSet
  wrapped: RustType[]
  wrappedAt: StringMap

  constructor(compilation: Compilation, fns: ExternalFunction[]) {
    this.compilation = compilation
    this.table = compilation.table
    this.types = new Names(TYPE_NAMES)
    this.structs = new StringMap()
    this.structNames = []
    this.needed = []
    this.neededSet = new StringSet()
    this.enums = headerEnums(compilation, fns)
    this.enumAt = new StringMap()
    this.enumNames = []
    this.enumsUsed = new StringSet()
    this.wrapped = []
    this.wrappedAt = new StringMap()
    this.nameTypes(fns)
  }

  nameTypes(fns: ExternalFunction[]): void {
    const handles = headerHandles(this.compilation, fns)
    for (const record of handles) {
      this.wrap(new RustType(record.info, record.unit))
    }
    const described = new StringSet()
    for (const info of describedStructs(this.compilation)) {
      described.add(info.symbol)
    }
    for (const unit of this.compilation.modules) {
      for (const info of unit.checker.program.structList) {
        if (info.origin === unit.source && described.has(info.symbol)) {
          this.wrap(new RustType(info, unit))
        }
      }
    }
    for (const type of this.wrapped) {
      this.types.declare(rustIdent(type.info.name, cStructName(type.info.symbol)))
    }
    for (const e of this.enums) {
      this.types.declare(rustIdent(e.info.name, cEnumName(e.info.symbol)))
    }
    for (const type of this.wrapped) {
      const c = cStructName(type.info.symbol)
      this.nameStruct(c, this.types.pick(rustIdent(type.info.name, c)))
    }
    for (const e of this.enums) {
      const c = cEnumName(e.info.symbol)
      this.enumAt.set(c, this.enumNames.length)
      this.enumNames.push(this.types.pick(rustIdent(e.info.name, c)))
    }
    for (const record of handles) {
      this.struct(cStructName(record.info.symbol))
    }
  }

  wrap(type: RustType): void {
    this.wrappedAt.set(type.info.symbol, this.wrapped.length)
    this.wrapped.push(type)
  }

  /** The wrapper type of the class `symbol`, or `null` when it has none. */
  typeOf(symbol: string): RustType | null {
    const at = this.wrappedAt.get(symbol, -1)
    return at >= 0 && at < this.wrapped.length ? this.wrapped[at] : null
  }

  nameStruct(c: string, rust: string): void {
    this.structs.set(c, this.structNames.length)
    this.structNames.push(rust)
  }

  /** What `ffi` calls the C struct `c`, which it then has to define. */
  struct(c: string): string {
    if (c === "nish_str" || c === "nish_array") {
      return c
    }
    if (!this.structs.has(c)) {
      this.nameStruct(c, this.types.pick(c))
    }
    if (this.neededSet.add(c)) {
      this.needed.push(c)
    }
    const at = this.structs.get(c, -1)
    return at >= 0 && at < this.structNames.length ? this.structNames[at] : c
  }

  /** What Rust calls the enum with the C name `c`. */
  enumName(c: string): string {
    this.enumsUsed.add(c)
    const at = this.enumAt.get(c, -1)
    return at >= 0 && at < this.enumNames.length ? this.enumNames[at] : c
  }

  /** What Rust calls each member of the enum with the C name `c`, or nothing for a type that is no enum. */
  enumMembers(c: string): string[] {
    const at = this.enumAt.get(c, -1)
    const none: string[] = []
    return at >= 0 && at < this.enums.length ? memberNames(this.enums[at].info.memberNames) : none
  }

  /** The `ffi` spelling of a C type that a prototype or a struct in the header has. */
  ffiType(c: string): string {
    if (c.endsWith(" *")) {
      const constant = c.startsWith("const ")
      const target = c.substring(constant ? 6 : 0, c.length - 2)
      const pointer = constant ? "*const" : "*mut"
      return target === "void"
        ? `${pointer} ::core::ffi::c_void`
        : `${pointer} ${this.struct(bareTag(target))}`
    }
    // An enum is an `i32` until its number has been checked.
    if (this.enumAt.has(c)) {
      return "i32"
    }
    const number = rustNumber(c)
    return number.length > 0 ? number : this.struct(bareTag(c))
  }
}

/** `u32`, of `uint32_t`, and so on for every number a header spells; `""` for any other type. */
const rustNumber = (c: string): string => {
  if (c === "float") {
    return "f32"
  }
  if (c === "double") {
    return "f64"
  }
  if (c === "bool") {
    return "bool"
  }
  if (!c.endsWith("_t") || (!c.startsWith("int") && !c.startsWith("uint"))) {
    return ""
  }
  const unsigned = c.startsWith("u")
  return `${unsigned ? "u" : "i"}${c.substring(unsigned ? 4 : 3, c.length - 2)}`
}

const bareTag = (c: string): string => (c.startsWith("struct ") ? c.substring(7) : c)

/** The Rust element type of an array of numbers, or `""` for any other type. */
const numberIn = (file: RustFile, t: i32): string => {
  const view = typedView(file.table, t)
  return view === null ? "" : file.ffiType(view.cElem)
}

/** Whether `t` is a number or a `boolean`, by value. An address is neither: `ffi` alone may take one. */
const isScalar = (table: TypeTable, t: i32): boolean =>
  table.enumBase(t) < 0 && !table.isFnRef(t) && rustNumber(cFieldType(table, t)).length > 0

/** The C name of the numeric enum `t` is or is a member of, or `""`. */
const enumIn = (table: TypeTable, t: i32): string => {
  const base = table.enumBase(t)
  return base >= 0 && table.enumStrings(base) === null ? cEnumName(table.symbolOf(base)) : ""
}

/** The members of an enum as Rust can spell them, each once. */
const memberNames = (members: string[]): string[] => {
  const scope = new Names("")
  for (const member of members) {
    scope.declare(rustIdent(member, "Member"))
  }
  return members.map((member): string => scope.pick(rustIdent(member, "Member")))
}

/** How a parameter goes in, or `null` when safe code cannot be given it. */
const rustGoingIn = (file: RustFile, t: i32, mutable: boolean, life: string): RustCrossing | null => {
  const table = file.table
  const bare = table.stripNull(t)
  const optional = table.isNullable(t)
  if (isScalar(table, bare)) {
    return new RustCrossing(file.ffiType(cType(table, bare, POS_RETURN, false)), "", "", false)
  }
  // `Kind.Circle` takes one number, and its Rust enum is every one of them.
  if (table.isEnumMemberType(bare)) {
    return null
  }
  const member = enumIn(table, bare)
  if (member.length > 0) {
    return new RustCrossing(file.enumName(member), "", " as i32", false)
  }
  if (table.kindOf(bare) === T_STRING) {
    return optional
      ? new RustCrossing("Option<&str>", "glue::maybe_text(", ")", false)
      : new RustCrossing("&str", "glue::text(", ")", false)
  }
  if (table.kindOf(bare) === K_ARRAY) {
    const element = numberIn(file, bare)
    if (element.length === 0) {
      return null
    }
    const slice = `${mutable ? "&mut " : "&"}[${element}]`
    if (optional) {
      return new RustCrossing(
        `Option<${slice}>`,
        "glue::maybe_numbers(",
        mutable ? ".as_deref())" : ")",
        false
      )
    }
    return new RustCrossing(slice, "glue::numbers(", ")", false)
  }
  const type: RustType | null = table.kindOf(bare) === K_STRUCT ? file.typeOf(table.symbolOf(bare)) : null
  if (type === null) {
    return null
  }
  const own = file.struct(cStructName(type.info.symbol))
  const taken = type.info.handle ? `&${life === "_" ? "" : `'${life} `}${own}<'${life}>` : `${own}<'${life}>`
  return optional
    ? new RustCrossing(`Option<${taken}>`, "", ".map_or(::core::ptr::null_mut(), |x| x.raw.as_ptr())", false)
    : new RustCrossing(taken, "", ".raw.as_ptr()", false)
}

/** How a value comes out of C, over an expression evaluated once, or `null` when it cannot. */
const rustComingOut = (
  file: RustFile,
  t: i32,
  c: string,
  nish: string,
  life: string
): RustCrossing | null => {
  const table = file.table
  if (table.isNullable(t)) {
    const bare = table.stripNull(t)
    const inner: RustCrossing | null = rustComingOut(file, bare, c, nish, life)
    if (inner === null) {
      return null
    }
    return new RustCrossing(
      `Option<${inner.rust}>`,
      "glue::present(",
      `).map(|x| ${inner.over("x")})`,
      inner.borrows
    )
  }
  if (isScalar(table, t)) {
    return new RustCrossing(file.ffiType(c), "", "", false)
  }
  const member = enumIn(table, t)
  if (member.length > 0) {
    const name = file.enumName(member)
    return new RustCrossing(name, `<${name} as glue::Member>::from_c(`, ")", false)
  }
  switch (table.kindOf(t)) {
    case T_STRING:
      return new RustCrossing("Text", "glue::given_text(", ")", false)
    case K_ARRAY: {
      const element = numberIn(file, t)
      return element.length > 0
        ? new RustCrossing(`Vec<${element}>`, "glue::given_numbers(", ")", false)
        : null
    }
    case K_RESULT:
      return resultOut(file, t, c, nish, life)
    case K_STRUCT: {
      const type = file.typeOf(table.symbolOf(t))
      if (type === null) {
        return null
      }
      const own = file.struct(cStructName(type.info.symbol))
      return new RustCrossing(`${own}<'${life}>`, `${own} { raw: glue::held(`, `), nish: ${nish} }`, true)
    }
    default:
      return null
  }
}

/** A `Result` out of the word that carries it by value, or the object it points at. */
const resultOut = (file: RustFile, t: i32, c: string, nish: string, life: string): RustCrossing | null => {
  const table = file.table
  const ok = table.okOf(t)
  const err = table.errOf(t)
  const word = !c.endsWith("*")
  const at = word ? "r.arm." : "(*r)."
  const error = rustComingOut(file, err, cFieldType(table, err), nish, life)
  if (error === null) {
    return null
  }
  const test = word ? "r.ok != 0" : "(*r).ok"
  const failed = `else { Err(${error.over(`${at}error`)}) } }`
  if (ok === T_VOID) {
    return new RustCrossing(
      `Result<(), ${error.rust}>`,
      "{ let r = ",
      `; if ${test} { Ok(()) } ${failed}`,
      error.borrows
    )
  }
  const value = rustComingOut(file, ok, cFieldType(table, ok), nish, life)
  if (value === null) {
    return null
  }
  return new RustCrossing(
    `Result<${value.rust}, ${error.rust}>`,
    "{ let r = ",
    `; if ${test} { Ok(${value.over(`${at}value`)}) } ${failed}`,
    value.borrows || error.borrows
  )
}

/** The wrapper type a method belongs to; a static function, a constructor and the rest have none. */
const rustReceiver = (file: RustFile, fn: ExternalFunction): RustType | null => {
  const owner = methodClass(fn.sig)
  return owner === null ? null : file.typeOf(owner.symbol)
}

/** Adds a line for each parameter whose range the function checks when it is called. */
const rangeNotes = (
  table: TypeTable,
  fn: ExternalFunction,
  names: string[],
  indent: string,
  out: string[]
): void => {
  const types = fn.sig.paramTypes
  let i = 0
  while (i < types.length && i < names.length) {
    const t = types[i]
    const name = names[i]
    if (table.isRanged(t)) {
      out.push(`${indent}///`)
      out.push(
        `${indent}/// Ends the process when \`${name}\` is outside ${table.rangeLo(t)} to ${table.rangeHi(t)}.`
      )
    }
    i = i + 1
  }
}

/** The class, interface or `declare class` that `t` is, whichever module declares it, or `null`. */
const structOf = (file: RustFile, t: i32): StructInfo | null => {
  const bare = file.table.stripNull(t)
  if (file.table.kindOf(bare) !== K_STRUCT) {
    return null
  }
  for (const unit of file.compilation.modules) {
    const info = unit.checker.program.structByType(bare)
    if (info !== null) {
      return info
    }
  }
  return null
}

/** Whether a value of type `t` is a handle, perhaps null or in a `Result`. */
const isHandleOut = (file: RustFile, t: i32): boolean => {
  const table = file.table
  const bare = table.stripNull(t)
  if (table.kindOf(bare) === K_RESULT) {
    return isHandleOut(file, table.okOf(bare))
  }
  const info = structOf(file, bare)
  return info !== null && info.handle
}

/**
 * Whether a call can leave a handle's pointer in a value of type `t`. An
 * object has a place for one in a field that is a pointer or a `declare class`,
 * which C may answer with a part of the handle itself, or in an object it
 * names. An interface shows only its own fields, so it also has the place of any
 * class that implements it: `Error` is one, and `findCause` answers the class
 * again. A handle's own pointers are written once, by its constructor, so only
 * the objects it names count. A type this cannot read is taken to have a
 * place. `seen` is each class already asked about, which may name itself.
 */
const keepsPointer = (file: RustFile, t: i32, seen: i32[]): boolean => {
  const table = file.table
  const bare = table.stripNull(t)
  if (isNativePointer(table, bare)) {
    return true
  }
  if (bare === T_STRING || table.enumBase(bare) >= 0 || isScalar(table, bare)) {
    return false
  }
  if (table.kindOf(bare) === K_ARRAY) {
    return keepsPointer(file, table.refOf(bare), seen)
  }
  if (table.kindOf(bare) === K_RESULT) {
    return keepsPointer(file, table.okOf(bare), seen) || keepsPointer(file, table.errOf(bare), seen)
  }
  if (seen.indexOf(bare) >= 0) {
    return false
  }
  const info = structOf(file, bare)
  if (info === null || info.layout) {
    return true
  }
  seen.push(bare)
  for (const unit of file.compilation.modules) {
    const wider = unit.checker.program.structList.some(
      (cls): boolean => implementsDeclaration(cls, info) && keepsPointer(file, cls.type, seen)
    )
    if (wider) {
      return true
    }
  }
  return info.fields.some(
    (field): boolean =>
      !(info.handle && isNativePointer(table, field.type)) && keepsPointer(file, field.type, seen)
  )
}

/**
 * Whether a call of `fn` can leave a handle's pointer in an object that
 * outlives the handle. The call sees an object with a place for one beside a
 * handle, beside a second such object, which may have a pointer already, or
 * with a handle to answer. The lifetime in `Slot<'_>` says how long the object
 * is good for, and no signature can shorten it for the caller's other copies.
 */
const leavesPointer = (file: RustFile, fn: ExternalFunction): boolean => {
  let keepers: i32 = 0
  let handles: i32 = 0
  for (const t of fn.sig.paramTypes) {
    const info = structOf(file, t)
    if (info !== null && keepsPointer(file, t, [])) {
      keepers += 1
    } else if (info !== null && info.handle) {
      handles += 1
    }
  }
  return keepers > 1 || (keepers === 1 && (handles > 0 || isHandleOut(file, fn.sig.returnType)))
}

/** The safe function over `fn`, or no lines when one of its types keeps it in `ffi`. */
const rustWrapper = (file: RustFile, fn: ExternalFunction, name: string, ffiName: string): string[] => {
  const table = file.table
  const sig = fn.sig
  const none: string[] = []
  const method = rustReceiver(file, fn) !== null
  const nish = method ? "self.nish" : "self"
  const returnC = cType(table, sig.returnType, POS_RETURN, false)
  const isVoid = sig.returnType === T_VOID
  const borrowing: RustCrossing | null = isVoid
    ? null
    : rustComingOut(file, sig.returnType, returnC, nish, "a")
  if (!isVoid && borrowing === null) {
    return none
  }
  const borrows = borrowing !== null && borrowing.borrows
  const life = borrows ? "a" : "_"

  const cTypes = paramCTypes(table, fn)
  const scope = new Names(LOCAL_NAMES)
  // rustc refuses a parameter with the name of a variant of its own type.
  for (const t of sig.paramTypes) {
    for (const member of file.enumMembers(enumIn(table, t))) {
      scope.reserve(member)
    }
  }
  for (const param of sig.paramNames) {
    scope.declare(rustIdent(param, "arg"))
  }
  const names = sig.paramNames.map((param): string => scope.pick(rustIdent(param, "arg")))
  const params: string[] = [borrows ? "&'a self" : "&self"]
  const args: string[] = []
  const before: string[] = []
  const after: string[] = []
  let i = 0
  while (i < names.length && i < cTypes.length && i < sig.paramTypes.length) {
    const param = names[i]
    const t = sig.paramTypes[i]
    if (i === 0 && method) {
      args.push("self.raw.as_ptr()")
      i = i + 1
      continue
    }
    const mutable = writesElements(table, t, cTypes[i])
    const way = rustGoingIn(file, t, mutable, life)
    if (way === null) {
      return none
    }
    params.push(`${param}: ${way.rust}`)
    if (mutable) {
      const held = scope.pick(`${param}_c`)
      before.push(`let ${held} = ${way.before}${param}${way.after};`)
      after.push(
        table.isNullable(t)
          ? `if let Some(x) = ${param} { glue::copy_back(${held}, x); }`
          : `glue::copy_back(${held}, ${param});`
      )
      args.push(held)
    } else {
      args.push(`${way.before}${param}${way.after}`)
    }
    i = i + 1
  }

  const call = `ffi::${ffiName}(${args.join(", ")})`
  const lines: string[] = []
  lines.push(tsSignatureLine(table, sig, "        /// `", "`"))
  rangeNotes(table, fn, names, "        ", lines)
  const result = borrowing === null ? "" : ` -> ${borrowing.rust}`
  lines.push(`        pub fn ${name}${borrows ? "<'a>" : ""}(${params.join(", ")})${result} {`)
  lines.push(`            let _call = glue::Call::enter(&${nish}.busy);`)
  lines.push("            unsafe {")
  pushAll(
    lines,
    before.map((line): string => `                ${line}`)
  )
  if (borrowing === null) {
    lines.push(`                ${call};`)
  } else if (after.length === 0) {
    lines.push(`                ${borrowing.over(call)}`)
  } else {
    lines.push(`                let result = ${call};`)
  }
  pushAll(
    lines,
    after.map((line): string => `                ${line}`)
  )
  if (borrowing !== null && after.length > 0) {
    lines.push(`                ${borrowing.over("result")}`)
  }
  lines.push("            }")
  lines.push("        }")
  return lines
}

/** The declaration of `fn` inside `ffi`'s `extern` block. */
const externLine = (file: RustFile, fn: ExternalFunction, name: string): string[] => {
  const table = file.table
  const lines: string[] = []
  if (name !== fn.sig.name) {
    lines.push(`            #[link_name = "${fn.sig.name}"]`)
  }
  const params = paramCTypes(table, fn).map((c): string => `_: ${file.ffiType(c)}`)
  const ret = cType(table, fn.sig.returnType, POS_RETURN, false)
  const result = ret === "void" ? "" : ` -> ${file.ffiType(ret)}`
  lines.push(`            pub fn ${name}(${params.join(", ")})${result};`)
  return lines
}

/** The declaration, inside `ffi`'s `extern` block, of what closes the handle `type`. */
const closeLines = (file: RustFile, type: RustType): string[] => {
  const symbol = handleFreeSymbol(type.info)
  const lines: string[] = []
  if (type.close !== symbol) {
    lines.push(`            #[link_name = "${symbol}"]`)
  }
  lines.push(`            pub fn ${type.close}(_: *mut ${file.struct(cStructName(type.info.symbol))});`)
  return lines
}

/** The getters of a class: every field that has a safe reading, and a comment for each that has not. */
const getters = (file: RustFile, type: RustType): string[] => {
  const table = file.table
  const info = type.info
  const fields = fieldNames(info)
  const lines: string[] = []
  let i = 0
  while (i < info.fields.length && i < fields.length) {
    const field = info.fields[i]
    const cName = fields[i]
    const way = rustComingOut(file, field.type, cFieldType(table, field.type), "self.nish", "n")
    if (way === null) {
      lines.push(`        // ${field.name}: no safe reading of its type; it is a field of \`as_ptr()\`.`)
    } else {
      const name = type.names.pick(rustIdent(field.name, cName))
      lines.push(`        pub fn ${name}(&self) -> ${way.rust} {`)
      lines.push(`            unsafe { ${way.before}(*self.raw.as_ptr()).${cName}${way.after} }`)
      lines.push("        }")
    }
    i = i + 1
  }
  return lines
}

const fieldNames = (info: StructInfo): string[] => {
  const scope = new Names("")
  for (const field of info.fields) {
    scope.declare(rustIdent(field.name, "field"))
  }
  return info.fields.map((field): string => scope.pick(rustIdent(field.name, "field")))
}

/** One class or interface: an owned handle that closes on drop, or a borrowed object with getters. */
const typeDefinition = (file: RustFile, type: RustType): string[] => {
  const info = type.info
  const name = file.struct(cStructName(info.symbol))
  const lines: string[] = []
  lines.push("")
  if (info.handle) {
    lines.push(withoutBreaks(`    /// \`${info.name}\` of ${type.unit.name}, open until it is dropped.`))
  } else {
    lines.push(withoutBreaks(`    /// \`${info.name}\` of ${type.unit.name}, an object the library made.`))
    lines.push("    #[derive(Clone, Copy)]")
  }
  lines.push(`    pub struct ${name}<'n> {`)
  lines.push(`        raw: ::core::ptr::NonNull<ffi::${name}>,`)
  lines.push("        nish: &'n Nish,")
  lines.push("    }")
  lines.push("")
  lines.push(`    impl<'n> ${name}<'n> {`)
  pushAll(lines, type.methods)
  if (!info.handle) {
    pushAll(lines, getters(file, type))
  }
  lines.push("        /// The pointer `ffi` takes, valid as long as `self`.")
  lines.push(`        pub fn as_ptr(&self) -> *mut ffi::${name} {`)
  lines.push("            self.raw.as_ptr()")
  lines.push("        }")
  lines.push("    }")
  lines.push("")
  lines.push(`    impl ::core::fmt::Debug for ${name}<'_> {`)
  lines.push("        fn fmt(&self, f: &mut ::core::fmt::Formatter<'_>) -> ::core::fmt::Result {")
  lines.push(`            f.write_str("${name}")`)
  lines.push("        }")
  lines.push("    }")
  if (info.handle) {
    lines.push("")
    lines.push(`    impl Drop for ${name}<'_> {`)
    lines.push("        fn drop(&mut self) {")
    lines.push("            if let Some(_call) = glue::Call::try_enter(&self.nish.busy) {")
    lines.push(`                unsafe { ffi::${type.close}(self.raw.as_ptr()) }`)
    lines.push("            }")
    lines.push("        }")
    lines.push("    }")
  }
  return lines
}

const rustEnum = (e: HeaderEnum, name: string): string[] => {
  const info = e.info
  const names = memberNames(info.memberNames)
  const seen = new StringMap()
  const variants: string[] = []
  const members: string[] = []
  const aliases: string[] = []
  const arms: string[] = []
  let i = 0
  while (i < names.length && i < info.memberValues.length) {
    const member = names[i]
    const value = `${info.memberValues[i]}`
    const first = seen.get(value, -1)
    if (first >= 0 && first < variants.length) {
      aliases.push(`        pub const ${member}: ${name} = ${name}::${variants[first]};`)
    } else {
      seen.set(value, variants.length)
      variants.push(member)
      members.push(`        ${member} = ${value},`)
      arms.push(`                ${value} => ${name}::${member},`)
    }
    i = i + 1
  }
  const lines: string[] = []
  lines.push("")
  lines.push(withoutBreaks(`    /// \`${info.name}\` of ${e.unit.name}.`))
  lines.push("    #[repr(i32)]")
  lines.push("    #[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]")
  lines.push(`    pub enum ${name} {`)
  pushAll(lines, members)
  lines.push("    }")
  if (aliases.length > 0) {
    lines.push("")
    lines.push(`    impl ${name} {`)
    pushAll(lines, aliases)
    lines.push("    }")
  }
  lines.push("")
  lines.push(`    impl glue::Member for ${name} {`)
  lines.push("        fn from_c(value: i32) -> Self {")
  lines.push("            match value {")
  pushAll(lines, arms)
  lines.push(`                _ => panic!("${name} has no member {}", value),`)
  lines.push("            }")
  lines.push("        }")
  lines.push("    }")
  return lines
}

/** A struct with fields, or an incomplete one: `ffi` only ever holds a pointer to that. */
const structLines = (name: string, fields: string[]): string[] => {
  const lines: string[] = []
  lines.push("")
  lines.push("        #[repr(C)]")
  lines.push(`        pub struct ${name} {`)
  if (fields.length === 0) {
    lines.push("            _private: [u8; 0],")
  }
  pushAll(
    lines,
    fields.map((field): string => `            pub ${field},`)
  )
  lines.push("        }")
  return lines
}

const resultLines = (file: RustFile, use: ResultUse, name: string, word: boolean): string[] => {
  const table = file.table
  const ok = table.okOf(use.type)
  const err = table.errOf(use.type)
  const arms: string[] = word ? [] : ["ok: bool"]
  if (ok !== T_VOID) {
    arms.push(`value: ${file.ffiType(cFieldType(table, ok))}`)
  }
  arms.push(`error: ${file.ffiType(cFieldType(table, err))}`)
  if (!word) {
    return structLines(name, arms)
  }
  const union = file.types.pick(`${name}_arm`)
  const lines = structLines(name, ["ok: i32", `arm: ${union}`])
  lines.push(`        const _: () = assert!(::core::mem::size_of::<${name}>() == 8);`)
  lines.push("        #[repr(C)]")
  lines.push("        #[derive(Clone, Copy)]")
  lines.push(`        pub union ${union} {`)
  pushAll(
    lines,
    arms.map((arm): string => `            pub ${arm},`)
  )
  lines.push("        }")
  return lines
}

/** A `declare class`: C's own struct, held to the size and offsets the build laid out. */
const layoutLines = (file: RustFile, info: StructInfo, name: string): string[] => {
  const fields: string[] = []
  const offsets: string[] = []
  const names = fieldNames(info)
  let i = 0
  while (i < info.fields.length && i < names.length) {
    const field = info.fields[i]
    const cName = names[i]
    const element = file.ffiType(cLayoutFieldType(file.table, field))
    offsets.push(
      `        const _: () = assert!(::core::mem::offset_of!(${name}, ${cName}) == ${field.offset});`
    )
    fields.push(`${cName}: ${field.cLength >= 0 ? `[${element}; ${field.cLength}]` : element}`)
    i = i + 1
  }
  const lines = structLines(name, fields)
  lines.push(`        const _: () = assert!(::core::mem::size_of::<${name}>() == ${info.size});`)
  pushAll(lines, offsets)
  return lines
}

/** Where each name is in `names`. A class two modules use is in `describedStructs` twice. */
const positions = (names: string[]): StringMap => {
  const at = new StringMap()
  let i = 0
  while (i < names.length) {
    at.set(names[i], i)
    i = i + 1
  }
  return at
}

/** Defines every struct the `extern` block names, and every one those name in turn. */
const defineStructs = (file: RustFile, fns: ExternalFunction[]): string[] => {
  const table = file.table
  const described = describedStructs(file.compilation)
  const describedAt = positions(described.map((info): string => cStructName(info.symbol)))
  const layouts = headerLayouts(file.compilation)
  const layoutAt = positions(layouts.map((layout): string => cStructName(layout.info.symbol)))
  const uses = resultTypesUsed(table, fns, described)
  const objectAt = positions(uses.map((use): string => cResultName(table, use.type)))
  const wordAt = positions(uses.map((use): string => cResultWord(table, use.type)))

  const lines: string[] = []
  let i = 0
  while (i < file.needed.length) {
    const c = file.needed[i]
    i = i + 1
    const name = file.struct(c)
    const record = describedAt.get(c, -1)
    const layout = layoutAt.get(c, -1)
    const object = objectAt.get(c, -1)
    const word = wordAt.get(c, -1)
    if (record >= 0 && record < described.length) {
      const info = described[record]
      const names = fieldNames(info)
      const fields: string[] = []
      let f = 0
      while (f < names.length && f < info.fields.length) {
        const t = info.fields[f].type
        fields.push(`${names[f]}: ${file.ffiType(cFieldType(table, t))}`)
        f = f + 1
      }
      pushAll(lines, structLines(name, fields))
    } else if (layout >= 0 && layout < layouts.length) {
      pushAll(lines, layoutLines(file, layouts[layout].info, name))
    } else if (object >= 0 && object < uses.length) {
      pushAll(lines, resultLines(file, uses[object], name, false))
    } else if (word >= 0 && word < uses.length) {
      pushAll(lines, resultLines(file, uses[word], name, true))
    } else {
      pushAll(lines, structLines(name, []))
    }
  }
  return lines
}

const HEAD: string = `//
// Safe Rust over the C ABI of a library that \`nish … --lib static\` made. A build
// script writes this file and links the archive; the crate includes it:
//
//     mod greeter { include!(concat!(env!("OUT_DIR"), "/greeter.rs")); }
//
// \`Nish::init()\` gives the one value every call goes through. Text and arrays
// are copied both ways. Objects stay in the library's memory until
// \`Nish::reset\` or the end of the process. A failed check in Nish code ends
// the process: it is not a Rust panic, so nothing unwinds and no \`Drop\` runs.
// Needs Rust 1.82.

#[allow(
    clippy::all,
    dead_code,
    improper_ctypes,
    non_camel_case_types,
    non_snake_case,
    non_upper_case_globals,
    unsafe_op_in_unsafe_fn,
    unused_unsafe
)]
mod nish_library {`

const SUPPORT: string = `
    /// The permission to call the library. There is one in a process at a time,
    /// it stays on the thread that made it, and dropping it lets \`init\` make
    /// another.
    pub struct Nish {
        busy: ::core::cell::Cell<bool>,
        _thread: ::core::marker::PhantomData<*const ()>,
    }

    impl Drop for Nish {
        fn drop(&mut self) {
            glue::nish_rust_token.store(false, ::core::sync::atomic::Ordering::Release);
        }
    }

    /// Text the library gave, copied out. A Nish string is bytes, and one that
    /// was cut inside a character is not UTF-8, so \`to_str\` can fail.
    #[derive(Clone, PartialEq, Eq, Hash)]
    pub struct Text(Vec<u8>);

    impl Text {
        pub fn as_bytes(&self) -> &[u8] {
            &self.0
        }
        pub fn into_bytes(self) -> Vec<u8> {
            self.0
        }
        pub fn to_str(&self) -> Result<&str, ::core::str::Utf8Error> {
            ::core::str::from_utf8(&self.0)
        }
        pub fn to_string_lossy(&self) -> ::std::borrow::Cow<'_, str> {
            String::from_utf8_lossy(&self.0)
        }
    }

    impl ::core::fmt::Display for Text {
        fn fmt(&self, f: &mut ::core::fmt::Formatter<'_>) -> ::core::fmt::Result {
            f.pad(&self.to_string_lossy())
        }
    }

    impl ::core::fmt::Debug for Text {
        fn fmt(&self, f: &mut ::core::fmt::Formatter<'_>) -> ::core::fmt::Result {
            ::core::fmt::Debug::fmt(&self.to_string_lossy(), f)
        }
    }

    impl ::std::error::Error for Text {}

    impl PartialEq<str> for Text {
        fn eq(&self, other: &str) -> bool {
            self.0 == other.as_bytes()
        }
    }

    impl PartialEq<&str> for Text {
        fn eq(&self, other: &&str) -> bool {
            self.0 == other.as_bytes()
        }
    }

    mod glue {
        use super::{ffi, Text};
        use ::core::cell::Cell;
        use ::core::ptr::NonNull;
        use ::core::sync::atomic::AtomicBool;

        /// Taken while a \`Nish\` exists. It is a symbol of the program so that
        /// a second copy of this file does not link, rather than claim twice.
        #[unsafe(no_mangle)]
        pub static nish_rust_token: AtomicBool = AtomicBool::new(false);

        /// Marks the library busy for as long as one call into it lasts.
        pub struct Call<'n>(&'n Cell<bool>);

        impl<'n> Call<'n> {
            pub fn try_enter(busy: &'n Cell<bool>) -> Option<Self> {
                if busy.replace(true) { None } else { Some(Call(busy)) }
            }
            pub fn enter(busy: &'n Cell<bool>) -> Self {
                Self::try_enter(busy).expect("a function that Nish called may not call Nish")
            }
        }

        impl Drop for Call<'_> {
            fn drop(&mut self) {
                self.0.set(false);
            }
        }

        /// A numeric enum of the library.
        pub trait Member {
            fn from_c(value: i32) -> Self;
        }

        /// A number whose every bit pattern is a value.
        pub trait Number: Copy {}
        impl Number for i8 {}
        impl Number for i16 {}
        impl Number for i32 {}
        impl Number for i64 {}
        impl Number for u8 {}
        impl Number for u16 {}
        impl Number for u32 {}
        impl Number for u64 {}
        impl Number for f32 {}
        impl Number for f64 {}

        pub unsafe fn text(from: &str) -> *mut ffi::nish_str {
            // A length in Nish is an i32, and nish_str_new checks nothing.
            assert!(from.len() <= i32::MAX as usize, "a string is longer than Nish can hold");
            ffi::nish_str_new(from.as_ptr().cast(), from.len() as u64)
        }

        pub unsafe fn maybe_text(from: Option<&str>) -> *mut ffi::nish_str {
            from.map_or(::core::ptr::null_mut(), |x| text(x))
        }

        pub unsafe fn numbers<T: Number>(from: &[T]) -> *mut ffi::nish_array {
            let array = ffi::nish_alloc_array(size_of::<T>() as u64, from.len() as u64);
            if !from.is_empty() {
                ::core::ptr::copy_nonoverlapping(from.as_ptr().cast::<u8>(), (*array).data.cast(), size_of_val(from));
            }
            array
        }

        pub unsafe fn maybe_numbers<T: Number>(from: Option<&[T]>) -> *mut ffi::nish_array {
            from.map_or(::core::ptr::null_mut(), |x| numbers(x))
        }

        /// The elements as the function left them; one it added has no place in \`to\`.
        pub unsafe fn copy_back<T: Number>(array: *const ffi::nish_array, to: &mut [T]) {
            let count = to.len().min((*array).len as usize);
            if count > 0 {
                ::core::ptr::copy_nonoverlapping((*array).data.cast::<u8>(), to.as_mut_ptr().cast(), count * size_of::<T>());
            }
        }

        pub unsafe fn given_text(from: *const ffi::nish_str) -> Text {
            let data = ::core::ptr::addr_of!((*from).data).cast::<u8>();
            Text(::core::slice::from_raw_parts(data, (*from).len as usize).to_vec())
        }

        pub unsafe fn given_numbers<T: Number>(from: *const ffi::nish_array) -> Vec<T> {
            let count = (*from).len as usize;
            let mut out = Vec::<T>::with_capacity(count);
            if count > 0 {
                ::core::ptr::copy_nonoverlapping((*from).data.cast::<u8>(), out.as_mut_ptr().cast(), count * size_of::<T>());
                out.set_len(count);
            }
            out
        }

        pub fn present<T>(from: *const T) -> Option<*mut T> {
            if from.is_null() { None } else { Some(from.cast_mut()) }
        }

        pub fn held<T>(from: *mut T) -> NonNull<T> {
            NonNull::new(from).expect("Nish gave NULL for a value that is never null")
        }
    }`

const RUST_RUNTIME: string = `        #[repr(C)]
        pub struct nish_str {
            pub len: u64,
            pub data: [::core::ffi::c_char; 0],
        }

        #[repr(C)]
        pub struct nish_array {
            pub len: u64,
            pub cap: u64,
            pub data: *mut ::core::ffi::c_char,
        }`

const RUNTIME_FUNCTIONS: string = `            pub fn nish_init(threads: i32, abi: i32);
            pub fn nish_set_panic_hook(
                hook: Option<unsafe extern "C" fn(msg: *const ::core::ffi::c_char, len: usize)>,
            );
            pub fn nish_builders_release(depth: u32);
            pub fn nish_reset_arena();
            pub fn nish_str_new(bytes: *const ::core::ffi::c_char, len: u64) -> *mut nish_str;
            pub fn nish_alloc_array(elem_size: u64, len: u64) -> *mut nish_array;
            pub fn nish_alloc_struct(size: u64) -> *mut ::core::ffi::c_void;`

/** The comment in the place of a function the safe part has no wrapper for. */
const unwrappedLine = (table: TypeTable, fn: ExternalFunction, why: string): string =>
  tsSignatureLine(table, fn.sig, "        // ", `: ${why}`)

/**
 * The whole file `--emit-rust` writes, over the header `--emit-header` writes.
 * `directives` ends it: the lines a cargo build script prints (`cargoDirectives`).
 */
export const generateRust = (
  compilation: Compilation,
  fns: ExternalFunction[],
  directives: string[]
): string => {
  const table = compilation.table
  const file = new RustFile(compilation, fns)
  // What `Nish` calls a function, and what the `extern` block does.
  const functions = new Names("init reset")
  const symbols = new Names("")
  const externs: string[] = []
  const free: string[] = []
  for (const fn of fns) {
    symbols.declare(cIdent(fn.sig.name))
    const receiver = rustReceiver(file, fn)
    if (receiver === null) {
      functions.declare(functionName(fn))
    } else {
      receiver.names.declare(rustMethodName(fn))
    }
  }
  for (const type of file.wrapped) {
    if (type.info.handle) {
      type.close = symbols.pick(cIdent(handleFreeSymbol(type.info)))
    }
  }
  for (const fn of fns) {
    if (cPrototype(table, fn).length === 0) {
      free.push(unwrappedLine(table, fn, "not declared; C cannot spell one of its types."))
      continue
    }
    const ffiName = symbols.pick(cIdent(fn.sig.name))
    pushAll(externs, externLine(file, fn, ffiName))
    if (fn.sig.decl.kind === NodeKind.Constructor) {
      free.push(unwrappedLine(table, fn, `only \`ffi::${ffiName}\`; it fills memory the caller has.`))
      continue
    }
    if (leavesPointer(file, fn)) {
      free.push(
        unwrappedLine(
          table,
          fn,
          `only \`ffi::${ffiName}\`; it could leave a handle's pointer in an object that outlives the handle.`
        )
      )
      continue
    }
    const receiver = rustReceiver(file, fn)
    const name =
      receiver === null ? functions.pick(functionName(fn)) : receiver.names.pick(rustMethodName(fn))
    const lines = rustWrapper(file, fn, name, ffiName)
    if (lines.length === 0) {
      free.push(unwrappedLine(table, fn, `only \`ffi::${ffiName}\`; no safe form for one of its types.`))
    } else {
      pushAll(receiver === null ? free : receiver.methods, lines)
    }
  }
  for (const type of file.wrapped) {
    if (type.info.handle) {
      pushAll(externs, closeLines(file, type))
    }
  }
  const structs = defineStructs(file, fns)

  const lines: string[] = [banner(compilation, "--emit-rust", "// "), HEAD]
  lines.push("    /// The C ABI as it is. Calling it is `unsafe`: `nish_init` comes first, and")
  lines.push("    /// nothing here checks a thread, a pointer or whether the library is busy.")
  lines.push("    pub mod ffi {")
  lines.push(RUST_RUNTIME)
  pushAll(lines, structs)
  lines.push("")
  lines.push('        unsafe extern "C" {')
  lines.push(RUNTIME_FUNCTIONS)
  pushAll(lines, externs)
  lines.push("        }")
  lines.push("    }")
  lines.push(SUPPORT)
  lines.push("")
  pushAll(lines, tokenLines(compilation, free))
  // Before the enums, one of which a getter alone may name.
  const types: string[] = []
  for (const type of file.wrapped) {
    if (file.neededSet.has(cStructName(type.info.symbol))) {
      pushAll(types, typeDefinition(file, type))
    }
  }
  let i = 0
  while (i < file.enums.length && i < file.enumNames.length) {
    if (file.enumsUsed.has(cEnumName(file.enums[i].info.symbol))) {
      pushAll(lines, rustEnum(file.enums[i], file.enumNames[i]))
    }
    i = i + 1
  }
  pushAll(lines, types)
  lines.push("}")
  lines.push("#[allow(unused_imports)]")
  lines.push("pub use nish_library::*;")
  pushAll(lines, directives)
  lines.push("")
  return lines.join("\n")
}

const tokenLines = (compilation: Compilation, functions: string[]): string[] => {
  const threads = compilation.opts.threads ? 1 : 0
  const lines: string[] = []
  lines.push("    impl Nish {")
  lines.push("        /// Checks that the archive is the one this file was written for, and claims it.")
  lines.push("        ///")
  lines.push("        /// Panics when the process has a `Nish` already.")
  lines.push("        pub fn init() -> Nish {")
  lines.push(
    "            let taken = glue::nish_rust_token.swap(true, ::core::sync::atomic::Ordering::Acquire);"
  )
  lines.push('            assert!(!taken, "Nish::init: this process has a Nish already");')
  lines.push("            // NISH_LIB_THREADS and NISH_LIB_ABI of nish.h.")
  lines.push(`            unsafe { ffi::nish_init(${threads}, 1) };`)
  lines.push(
    "            Nish { busy: ::core::cell::Cell::new(false), _thread: ::core::marker::PhantomData }"
  )
  lines.push("        }")
  lines.push("        /// Frees every object and string the library holds. It needs the whole `Nish`,")
  lines.push("        /// so nothing the library gave can still be in use.")
  lines.push("        pub fn reset(&mut self) {")
  lines.push("            let _call = glue::Call::enter(&self.busy);")
  lines.push("            unsafe {")
  lines.push("                ffi::nish_builders_release(0);")
  lines.push("                ffi::nish_reset_arena();")
  lines.push("            }")
  lines.push("        }")
  pushAll(lines, functions)
  lines.push("    }")
  return lines
}

/** What the header calls the symbol `name`, before `ffi` makes room for it. */
const cIdent = (name: string): string => cFunctionName(name).ident

/** What a function is called on the `Nish`, before that makes room for it. */
const functionName = (fn: ExternalFunction): string => rustIdent(fn.sig.name, cIdent(fn.sig.name))

const rustMethodName = (fn: ExternalFunction): string =>
  rustIdent(ownName(fn.sig.sourceName), cIdent(fn.sig.name))
