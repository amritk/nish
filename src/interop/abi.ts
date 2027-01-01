// Shared ground for stage1's interop generators (stage0's `src/interop/abi.ts`, WP8):
// which functions a host can call, and how a type is spelled in C, N-API and
// TypeScript.
//
// Every byte these generators write is compared with stage0's by
// `tests/self/interop_oracle.js`, so the text is stage0's to the character.
// Three shapes change and nothing else does:
//
//   - **A type is an `i32`** (`src/checker/types.ts`), so the `kindOf(t)` string
//     switch of stage0's `src/` is a switch over the `T_*` / `K_*` ids.
//   - **The empty string stands in for `undefined`.** `cType` answers `""`
//     where stage0's `src/` answers `undefined`, and no C type is spelled `""`, so the
//     two readings cannot be confused. `typedView` answers `null` instead,
//     because a `TypedView` is an object and `T | null` is the language's
//     spelling of "or nothing".
//   - **The whole-program fixpoint runs once.** Each generator in stage0's `src/`
//     calls `externalFunctions` for itself, which re-runs the attribute
//     analysis three or four times over one program; here `src/compile.ts`
//     runs it once and threads the list, because stage1's arena is never
//     released and that analysis is the most allocation-heavy pass there is.
//
// Nothing here mutates the program: it is all derived from the `Compilation`
// the emitter already used, so the header, the `.d.ts` and the N-API shim
// describe exactly the symbols and signatures that ended up in the IR.

import { analyzeFunctions, AnalysisUnit, FunctionFacts } from "../analysis/attributes"
import { CLI } from "../driver/branding"
import { Compilation, ModuleUnit } from "../driver/compilation"
import { Options } from "../driver/options"
import { privateAbi } from "../codegen/result"
import { firstHolder, holdsBuilder, namesFileWriter } from "../features/builder/check"
import {
  HandleFinding,
  handleFreeSymbol,
  refuseEntryExports,
  signatureHandle,
  signatureNamesHandle,
} from "../features/handles/handles"
import { isSecretStruct, secretFieldOf } from "../features/secret/secret"
import { StringMap, StringSet } from "../support/map"
import { ROOT_PACKAGE } from "../driver/packages"
import { hasFunctionParameter, isCollectionStruct } from "../checker/generics"
import { basename } from "../support/paths"
import { Node, NodeKind } from "../syntax/nodes"
import {
  CheckedProgram,
  EnumInfo,
  FieldInfo,
  FunctionSig,
  STRUCT_CLASS,
  StructInfo,
  TemplateInfo,
} from "../checker/program"
import { splitByte, StringBuilder } from "../support/strings"
import {
  K_ARRAY,
  K_NULLABLE,
  K_RESULT,
  K_ENUM,
  K_STRUCT,
  T_BOOL,
  T_F32,
  T_F64,
  T_I16,
  T_I32,
  T_I64,
  T_I8,
  T_STRING,
  T_U16,
  T_U32,
  T_U64,
  T_U8,
  T_VOID,
  TypeTable,
} from "../checker/types"

/** Where a type is spelled: a parameter may be `const`-qualified, a return is not. */
export const POS_PARAM: i32 = 0
export const POS_RETURN: i32 = 1

const CHAR_DOT: i32 = 46
const CHAR_DOLLAR: i32 = 36
const CHAR_UNDERSCORE: i32 = 95
const CHAR_ZERO: i32 = 48
const CHAR_ONE: i32 = 49
const CHAR_NINE: i32 = 57
const CHAR_UPPER_A: i32 = 65
const CHAR_UPPER_Z: i32 = 90
const CHAR_LOWER_A: i32 = 97
const CHAR_LOWER_Z: i32 = 122
/** `a` - `A`: the one bit that separates the two ASCII cases. */
const CASE_SHIFT: i32 = 32

/** Append every element of `src` to `dst`; the loop stage0's `src/` writes as a spread. */
export const pushAll = (dst: string[], src: string[]): void => {
  for (const line of src) {
    dst.push(line)
  }
}

export class ExternalFunction {
  sig: FunctionSig
  unit: ModuleUnit
  /**
   * Names of the array parameters the function (or a callee, by the same
   * fixpoint that decides `readonly` in the IR) stores through. Every other
   * array parameter is provably read-only, so C may spell it `const`.
   */
  writtenParams: StringSet
  /**
   * A range sits inside a parameter or the result rather than being one
   * (WP31 §9): an `integer<0, 255>[]`, a record with a ranged field, a `Result`
   * over one. That is data a host writes and nothing checks on entry, so no
   * sidecar describes the function; the header gives it the line every other
   * type without a C spelling gets.
   */
  rangeInData: boolean
  /**
   * A `nish:simd` vector sits inside a parameter or the result: an element, a
   * `Result` arm, a record stored inline in an array (`holdsVector`). A bare
   * class holding one stays, as the pointer to an opaque struct the header
   * declares; nothing else that holds one has a C spelling.
   */
  vectorInData: boolean
  /**
   * The function takes or gives a handle, or is a method of a handle class
   * (WP89 S5a). Only the C header describes it, beside the `<name>_free` that
   * closes the handle (WP99 S15): a JavaScript host runs no close, so those
   * sidecars read the list through `withoutHandles`.
   */
  namesHandle: boolean

  constructor(
    sig: FunctionSig,
    unit: ModuleUnit,
    writtenParams: StringSet,
    rangeInData: boolean,
    vectorInData: boolean,
    namesHandle: boolean
  ) {
    this.sig = sig
    this.unit = unit
    this.writtenParams = writtenParams
    this.rangeInData = rangeInData
    this.vectorInData = vectorInData
    this.namesHandle = namesHandle
  }
}

/** The functions a JavaScript host may be offered: every one that names no handle. */
export const withoutHandles = (fns: ExternalFunction[]): ExternalFunction[] =>
  fns.filter((fn) => !fn.namesHandle)

/**
 * Whether `sig`, one of `program`'s functions, is one a host may be handed: the
 * test `externalFunctions` lists by. The emitter asks it too, for the
 * `; nish.exports` line `scripts/build.sh` takes a `wasm-host` module's export
 * list from, so the module exports what the sidecars describe.
 */
export const handedToHost = (opts: Options, program: CheckedProgram, sig: FunctionSig): boolean => {
  // WP21 S1: a dependency package's `export` is an export to an Nish
  // consumer, not a promise to a C host -- wp21-packages.md sections 1 and 4
  // are explicit that a package's artifact rows are a narrowed projection of
  // what an Nish consumer sees, and that the projection is the embedding
  // program's to choose. So the foreign surface is the root package's, which
  // for every single-package program is all of it and changes nothing.
  //
  // Re-exporting a dependency's function from the root package is how it
  // should reach the C ABI, and that needs `export { f } from`, which the
  // language does not have. So it waits on that construct rather than on a
  // stage of WP21: none of S3, S4 or S5 owns it (wp21-packages.md 10d).
  //
  // WP50 S2: a host module's functions are the page's, imported by the
  // module, never exported from it.
  if (program.packageName !== ROOT_PACKAGE || program.source.host) {
    return false
  }
  const entryMain = program.entryMain
  if (!sig.definedIn(program.source) || (entryMain !== null && sig === entryMain)) {
    return false
  }
  // WP89 S3b: an exported `declare function` is a C function this program
  // calls, offered to the modules that import it, not a symbol it defines for
  // a host. A sidecar declaring it would describe C's own function as the
  // program's (`export_declare_header`).
  //
  // A private function is `internal`, so no host can name it (the linkage
  // condition, WP31 §9).
  //
  // WP29: an instantiation that was given a function, or an arrow lifted out
  // of one, is a symbol of the compiled program and nothing a host can call by
  // name, so no sidecar describes it.
  return !sig.foreign() && !privateAbi(opts, sig.exported) && !sig.compileTimeOnly()
}

/**
 * Every function of the *root package* that is an external symbol of the final
 * link, in module and source order: exported functions always, non-exported
 * ones unless `--strict-exports` made them `internal`. The entry
 * `export function main` is excluded: it is emitted as `@nish_main` behind the
 * process entry wrapper and is not a library call, and since WP21 S1 a
 * dependency package's exports are excluded too (`handedToHost`).
 *
 * An imported signature is skipped as well. Pass 1b appends it to the
 * importer's `functions` (`src/program.ts`), where stage0's `src/` leaves that list
 * holding only what the module declares, so `definedIn` is what keeps an
 * imported symbol from being declared once per importer. A `declare
 * function` is skipped too, exported or not: it is C's symbol, not the
 * program's.
 */
export const externalFunctions = (compilation: Compilation): ExternalFunction[] => {
  const units: AnalysisUnit[] = []
  for (const unit of compilation.modules) {
    units.push(new AnalysisUnit(unit.checker.program, unit.parents))
  }
  const facts = analyzeFunctions(units, compilation.table, compilation.opts, compilation.runtime)
  const ranged = structsHoldingRanges(compilation)
  const vectored = structsHoldingVectors(compilation)
  const out: ExternalFunction[] = []
  for (const unit of compilation.modules) {
    const program = unit.checker.program
    for (const sig of program.functions) {
      if (!handedToHost(compilation.opts, program, sig)) {
        continue
      }
      const written = writtenArrayParams(compilation.table, sig, facts.get(sig.name))
      const table = compilation.table
      const hidesRange = signatureHidesRange(table, sig, ranged)
      const hidesVector = signatureHidesVector(table, sig, vectored)
      const namesHandle = signatureNamesHandle(program, table, sig)
      out.push(new ExternalFunction(sig, unit, written, hidesRange, hidesVector, namesHandle))
    }
  }
  return out
}

/**
 * The names of the classes and interfaces that hold a range anywhere a host
 * could write it: in a field, in an element or a payload of one, or in another
 * record one of their fields points at. A record can point at itself, so the
 * set grows until a pass adds nothing rather than recursing through fields.
 */
const structsHoldingRanges = (compilation: Compilation): StringSet => {
  const table = compilation.table
  const ranged = new StringSet()
  let grew = true
  while (grew) {
    grew = false
    for (const unit of compilation.modules) {
      for (const info of unit.checker.program.structList) {
        if (ranged.has(info.symbol)) {
          continue
        }
        for (const field of info.fields) {
          if (holdsRange(table, field.type, ranged)) {
            ranged.add(info.symbol)
            grew = true
            break
          }
        }
      }
    }
  }
  return ranged
}

/** Whether `t` is a range or has one inside it; `ranged` is `structsHoldingRanges`. */
const holdsRange = (table: TypeTable, t: i32, ranged: StringSet): boolean => {
  if (table.isRanged(t)) {
    return true
  }
  switch (table.kindOf(t)) {
    case K_ARRAY:
      return holdsRange(table, table.refOf(t), ranged)
    case K_NULLABLE:
      return holdsRange(table, table.refOf(t), ranged)
    case K_RESULT:
      return holdsRange(table, table.okOf(t), ranged) || holdsRange(table, table.errOf(t), ranged)
    case K_STRUCT:
      return ranged.has(table.symbolOf(t))
    default:
      return false
  }
}

/** `ExternalFunction.rangeInData`: a range held by a parameter or the result, not one itself. */
const signatureHidesRange = (table: TypeTable, sig: FunctionSig, ranged: StringSet): boolean => {
  if (!table.isRanged(sig.returnType) && holdsRange(table, sig.returnType, ranged)) {
    return true
  }
  for (const t of sig.paramTypes) {
    if (!table.isRanged(t) && holdsRange(table, t, ranged)) {
      return true
    }
  }
  return false
}

/**
 * `ExternalFunction.vectorInData`: a vector held by a parameter or the result
 * anywhere but behind a bare class reference, which crosses as a pointer.
 */
const signatureHidesVector = (table: TypeTable, sig: FunctionSig, vectored: StringSet): boolean => {
  if (hidesVector(table, sig.returnType, vectored)) {
    return true
  }
  for (const t of sig.paramTypes) {
    if (hidesVector(table, t, vectored)) {
      return true
    }
  }
  return false
}

const hidesVector = (table: TypeTable, t: i32, vectored: StringSet): boolean => {
  let at = t
  if (table.kindOf(at) === K_NULLABLE) {
    at = table.refOf(at)
  }
  return table.kindOf(at) !== K_STRUCT && holdsVector(table, at, vectored)
}

/**
 * Whether the function may change the elements of its array parameter of type
 * `t`, `c` in the C header. That `const` does not follow a write made once
 * `| null` is ruled out.
 */
export const writesElements = (table: TypeTable, t: i32, c: string): boolean => {
  const bare = table.stripNull(t)
  if (table.kindOf(bare) !== K_ARRAY || table.isReadonlyArray(bare)) {
    return false
  }
  return table.isNullable(t) || !c.startsWith("const ")
}

const writtenArrayParams = (table: TypeTable, sig: FunctionSig, facts: FunctionFacts | null): StringSet => {
  const written = new StringSet()
  if (facts === null) {
    return written
  }
  let i = 0
  while (i < sig.paramNames.length) {
    // A `readonly T[]` is `const` because its type says so, and the fixpoint is
    // never consulted for one: `writesThrough` is a conservative *may-write*
    // that every escape sets, so a `readonly` parameter that is only returned
    // or stored would otherwise lose the `const` its annotation promised.
    if (table.isArray(sig.paramTypes[i]) && !table.isReadonlyArray(sig.paramTypes[i])) {
      const pointer = facts.pointerParam(sig.paramNames[i])
      if (pointer !== null && pointer.writesThrough) {
        written.add(sig.paramNames[i])
      }
    }
    i = i + 1
  }
  return written
}

/**
 * How an array with a scalar element type crosses to JavaScript (WP4/WP8):
 * the typed-array constructor whose element layout matches `data` byte for
 * byte, its N-API tag, and the C element type. `null` for element types JS
 * has no flat view of (booleans would need 0/1 validation; strings, arrays
 * and objects are pointers into the arena).
 *
 * WP15 §2a gave a *record* element type a flat layout too — `data` is a C
 * array of the structs themselves — and it still does not cross, because the
 * missing half was never the layout: JS has no typed array of a struct, so a
 * host would need a per-field unpack loop and a JS object per element, which
 * is marshalling rather than a view. The C header describes the block and the
 * wasm and N-API bridges go on declining these functions.
 */
export class TypedView {
  /** The language's array alias and the JS constructor whose element layout matches it. */
  ctor: string
  elemSize: i32
  cElem: string
  napiType: string

  constructor(ctor: string, elemSize: i32, cElem: string, napiType: string) {
    this.ctor = ctor
    this.elemSize = elemSize
    this.cElem = cElem
    this.napiType = napiType
  }
}

export const typedView = (table: TypeTable, t: i32): TypedView | null => {
  if (table.kindOf(t) !== K_ARRAY) {
    return null
  }
  switch (table.kindOf(table.refOf(t))) {
    case T_I32:
      return new TypedView("Int32Array", 4, "int32_t", "napi_int32_array")
    // WP30: every unsigned width has an exact typed array, and an array of one
    // needs none of the masking its *scalar* boundary does (wp8-interop.md,
    // "The unsigned widths"). A scalar `u32` result reaches JS through an i32
    // value type and arrives negative above 2^31 without an explicit `>>> 0`;
    // an element never travels in a value type at all. It is a byte in `data`
    // that a `Uint32Array` reads unsigned, and a store through one truncates
    // exactly as the language wraps, so the range is restored by the view
    // rather than by generated arithmetic. The narrow widths get *simpler*
    // here, not harder, which reads like an omission unless it is said.
    case T_I8:
      return new TypedView("Int8Array", 1, "int8_t", "napi_int8_array")
    case T_I16:
      return new TypedView("Int16Array", 2, "int16_t", "napi_int16_array")
    case T_U8:
      return new TypedView("Uint8Array", 1, "uint8_t", "napi_uint8_array")
    case T_U16:
      return new TypedView("Uint16Array", 2, "uint16_t", "napi_uint16_array")
    case T_U32:
      return new TypedView("Uint32Array", 4, "uint32_t", "napi_uint32_array")
    case T_U64:
      return new TypedView("BigUint64Array", 8, "uint64_t", "napi_biguint64_array")
    case T_F32:
      return new TypedView("Float32Array", 4, "float", "napi_float32_array")
    case T_F64:
      return new TypedView("Float64Array", 8, "double", "napi_float64_array")
    case T_I64:
      return new TypedView("BigInt64Array", 8, "int64_t", "napi_bigint64_array")
    default:
      return null
  }
}

/**
 * The names of the classes and interfaces that hold a `nish:simd` vector
 * anywhere: in a field, in an element or a payload of one, or in another record
 * one of their fields points at. The header makes each one opaque, the same
 * fixpoint as `structsHoldingRanges`.
 */
export const structsHoldingVectors = (compilation: Compilation): StringSet => {
  const table = compilation.table
  const held = new StringSet()
  let grew = true
  while (grew) {
    grew = false
    for (const unit of compilation.modules) {
      for (const info of unit.checker.program.structList) {
        if (held.has(info.symbol)) {
          continue
        }
        for (const field of info.fields) {
          if (holdsVector(table, field.type, held)) {
            held.add(info.symbol)
            grew = true
            break
          }
        }
      }
    }
  }
  return held
}

/** A class the header defines, a `declare class` or a handle, and the module that declares it. */
export class HeaderRecord {
  unit: ModuleUnit
  info: StructInfo

  constructor(unit: ModuleUnit, info: StructInfo) {
    this.unit = unit
    this.info = info
  }
}

/**
 * Every `declare class` an export names or holds, a nested one before the
 * struct it is embedded in, as C needs. One that no export reaches is left
 * out: a module's private `declare class timeval` restates libc's struct, and
 * a header repeating it would not compile beside `<sys/time.h>`.
 */
export const headerLayouts = (compilation: Compilation): HeaderRecord[] => {
  const out: HeaderRecord[] = []
  const reached = exportedRecords(compilation)
  const seen = new StringSet()
  for (const unit of compilation.modules) {
    for (const info of unit.checker.program.structList) {
      if (info.layout && info.origin === unit.source && reached.has(info.symbol)) {
        addLayout(unit, info, seen, out)
      }
    }
  }
  return out
}

const addLayout = (unit: ModuleUnit, info: StructInfo, seen: StringSet, out: HeaderRecord[]): void => {
  if (!seen.add(info.symbol)) {
    return
  }
  for (const field of info.fields) {
    const nested = field.nested
    if (nested !== null) {
      addLayout(unit, nested, seen, out)
    }
  }
  out.push(new HeaderRecord(unit, info))
}

/** The names of the records behind each export that names or holds a `declare class`, that layout included. */
const exportedRecords = (compilation: Compilation): StringSet => {
  const table = compilation.table
  const reached = new StringSet()
  let grew = false
  for (const unit of compilation.modules) {
    const program = unit.checker.program
    if (program.packageName !== ROOT_PACKAGE || program.source.host) {
      continue
    }
    for (const use of program.exportedLayouts) {
      grew = addRecordsIn(table, use.type, reached) || grew
    }
  }
  while (grew) {
    grew = false
    for (const unit of compilation.modules) {
      for (const info of unit.checker.program.structList) {
        // A handle class is opaque, so what it holds is never the header's to define.
        if (info.handle || !reached.has(info.symbol)) {
          continue
        }
        for (const field of info.fields) {
          if (addRecordsIn(table, field.type, reached)) {
            grew = true
          }
        }
      }
    }
  }
  return reached
}

/** Adds every record `t` names, itself or inside it, to `reached`; true when one was new. */
const addRecordsIn = (table: TypeTable, t: i32, reached: StringSet): boolean => {
  switch (table.kindOf(t)) {
    case K_ARRAY:
      return addRecordsIn(table, table.refOf(t), reached)
    case K_NULLABLE:
      return addRecordsIn(table, table.refOf(t), reached)
    case K_RESULT: {
      const ok = addRecordsIn(table, table.okOf(t), reached)
      return addRecordsIn(table, table.errOf(t), reached) || ok
    }
    case K_STRUCT:
      return reached.add(table.symbolOf(t))
    default:
      return false
  }
}

/**
 * The names of the `declare class` layouts (WP27 S4.1) the header does not
 * define, and of every class and interface that holds one anywhere, as
 * `structsHoldingVectors` collects vector holders. No export reaches one
 * (`headerLayouts`); the header still lists a module's private records, and
 * makes such a holder opaque rather than spell a C struct it leaves out.
 */
export const structsHoldingLayouts = (compilation: Compilation): StringSet => {
  const table = compilation.table
  const defined = exportedRecords(compilation)
  const held = new StringSet()
  for (const unit of compilation.modules) {
    for (const info of unit.checker.program.structList) {
      if (info.layout && !defined.has(info.symbol)) {
        held.add(info.symbol)
      }
    }
  }
  let grew = true
  while (grew) {
    grew = false
    for (const unit of compilation.modules) {
      for (const info of unit.checker.program.structList) {
        if (info.handle || held.has(info.symbol)) {
          continue
        }
        for (const field of info.fields) {
          if (holdsRecordIn(table, field.type, held)) {
            held.add(info.symbol)
            grew = true
            break
          }
        }
      }
    }
  }
  return held
}

/** Whether `t` is, or has inside it as an element, a `Result` arm or under a `| null`, a record named in `held`. */
const holdsRecordIn = (table: TypeTable, t: i32, held: StringSet): boolean => {
  switch (table.kindOf(t)) {
    case K_ARRAY:
      return holdsRecordIn(table, table.refOf(t), held)
    case K_NULLABLE:
      return holdsRecordIn(table, table.refOf(t), held)
    case K_RESULT:
      return holdsRecordIn(table, table.okOf(t), held) || holdsRecordIn(table, table.errOf(t), held)
    case K_STRUCT:
      return held.has(table.symbolOf(t))
    default:
      return false
  }
}

/**
 * Whether `t` is a `nish:simd` vector or has one inside it: an element, a
 * `Result` arm, the type under a `| null`, or a record named in `held`
 * (`structsHoldingVectors`). A vector is sixteen bytes aligned to sixteen, and
 * nothing that holds one inline has a C, N-API or wasm spelling.
 */
export const holdsVector = (table: TypeTable, t: i32, held: StringSet): boolean => {
  if (table.isVector(t)) {
    return true
  }
  switch (table.kindOf(t)) {
    case K_ARRAY:
      return holdsVector(table, table.refOf(t), held)
    case K_NULLABLE:
      return holdsVector(table, table.refOf(t), held)
    case K_RESULT:
      return holdsVector(table, table.okOf(t), held) || holdsVector(table, table.errOf(t), held)
    case K_STRUCT:
      return held.has(table.symbolOf(t))
    default:
      return false
  }
}

/**
 * C spelling of a type at a parameter or return position; `""` when C has no
 * equivalent. `written` marks an array parameter the callee stores through
 * (`ExternalFunction.writtenParams`); every other array parameter is `const`.
 */
export const cType = (table: TypeTable, t: i32, position: i32, written: boolean): string => {
  // WP31 §5: a ranged integer is an `i32` at the ABI. The range is not a C
  // type, so the comment above the prototype is where a host reads it.
  if (table.isRanged(t)) {
    return "int32_t"
  }
  switch (table.kindOf(t)) {
    case T_I32:
      return "int32_t"
    case T_I64:
      return "int64_t"
    case T_I8:
      return "int8_t"
    case T_I16:
      return "int16_t"
    // WP15: the unsigned widths are the <stdint.h> twins of the signed ones;
    // the LLVM type is the same, so the C prototype is the only place the
    // signedness of a parameter is visible to a host.
    case T_U8:
      return "uint8_t"
    case T_U16:
      return "uint16_t"
    case T_U32:
      return "uint32_t"
    case T_U64:
      return "uint64_t"
    case T_F32:
      return "float"
    case T_F64:
      return "double"
    case T_BOOL:
      return "bool"
    case T_STRING:
      // Strings are immutable, so a callee can promise not to write through
      // a parameter; a returned string is arena-owned and not const.
      return position === POS_PARAM ? "const nish_str *" : "nish_str *"
    case K_ARRAY:
      // One header type for every element type (the comment above the
      // prototype names it). `const` is the `readonly` proof from attributes.ts.
      // An array holding a `nish:simd` vector in its slots, directly or in a
      // `Result` element, has a stride C has no portable type to describe.
      if (holdsVector(table, t, new StringSet())) {
        return ""
      }
      // A returned `readonly T[]` may be a constant table in read-only memory,
      // so the host gets a pointer it cannot write through either.
      if (table.isReadonlyArray(t)) {
        return "const nish_array *"
      }
      return position === POS_PARAM && !written ? "const nish_array *" : "nish_array *"
    case T_VOID:
      return "void"
    case K_STRUCT:
      // A class or interface value is a pointer to its `struct` (declared in the
      // header with the flattened fields, WP2); a `T | null` is the same
      // pointer, possibly NULL.
      return `struct ${cStructName(table.symbolOf(t))} *`
    case K_NULLABLE:
      return cType(table, table.refOf(t), position, false)
    // WP17: a `Result` small enough to pack travels *by value* — in either
    // direction — as the one-word struct `cResultWord` declares, which is the
    // declaration clang itself lowers to `i64` on every native target, so the
    // header is the ABI rather than a description of it. Every other `Result`
    // is the arena pointer WP16 has always used
    // (`docs/wp17-result-abi.md` §3).
    // A `Result` with a vector arm is laid out around it (`resultLayout`), and
    // C has no portable type to describe that arm with.
    case K_RESULT:
      if (holdsVector(table, t, new StringSet())) {
        return ""
      }
      return table.resultByValue(t) ? cResultWord(table, t) : `struct ${cResultName(table, t)} *`
    default: {
      // A numeric enum, or one of its members as a type, is the typedef the
      // header writes for the enum. A string enum's integer is its member's
      // place in the declaration, which means nothing to a host.
      const base = table.enumBase(t)
      return base >= 0 && table.enumStrings(base) === null ? cEnumName(table.symbolOf(base)) : ""
    }
  }
}

/**
 * The C typedef of a numeric enum, from its symbol. A second enum of one name
 * has the symbol `Kind.2`, spelled `nish_enum_Kind_2`. A name the header's
 * includes have, `size_t`, takes the `nish_enum_` too, as does any that begins
 * `nish_`, which is nish.h's. `ok`, `value` and `error` are the members of a
 * `Result`'s struct, where a typedef of the same name would not compile as C++.
 * `refuseHeaderNameClashes` finds the names this still lets meet.
 */
export const cEnumName = (symbol: string): string => {
  if (symbol.indexOf("$") >= 0) {
    return cStructName(symbol)
  }
  if (symbol.indexOf(".") >= 0) {
    return `nish_enum_${collapseSeparators(symbol, false)}`
  }
  if (isIncludedName(symbol)) {
    return `nish_enum_${symbol}`
  }
  return symbol === "ok" || symbol === "value" || symbol === "error" ? `${symbol}_` : cParamName(symbol)
}

/**
 * The C constant of an enum's `member`, whose typedef is `name`: `SIZE_MAX` is
 * <stdint.h>'s and `thread_local` a keyword, so `nish_enum_SIZE_MAX` and
 * `nish_enum_thread_local`. A typedef that begins `nish_` is one `cEnumName`
 * moved, and its constants moved with it.
 */
export const cEnumMember = (name: string, member: string): string => {
  const constant = `${name}_${member}`
  return !name.startsWith("nish_") && (isIncludedName(constant) || isCKeyword(constant))
    ? `nish_enum_${constant}`
    : constant
}

/**
 * Whether `name` is, or in some C library may be, declared by what a generated
 * header includes: <stdbool.h>, <stddef.h>, <stdint.h> and nish.h. The integer
 * types and their limits are matched by shape, since C reserves those shapes,
 * and nish.h's names by its prefix.
 */
export const isIncludedName = (name: string): boolean => {
  if (name.startsWith("int") || name.startsWith("uint")) {
    return name.endsWith("_t")
  }
  return (
    isIncludedMacro(name) ||
    name.startsWith("nish_") ||
    name === "max_align_t" ||
    name === "nullptr_t" ||
    name === "ptrdiff_t" ||
    name === "rsize_t" ||
    name === "size_t" ||
    name === "wchar_t"
  )
}

/**
 * The part of `isIncludedName` the preprocessor replaces wherever it stands,
 * in a field's or a parameter's place too. nish.h's macros and the header's
 * own begin `NISH_`.
 */
const isIncludedMacro = (name: string): boolean => {
  if (
    name.startsWith("INT") ||
    name.startsWith("UINT") ||
    name.startsWith("PTRDIFF_") ||
    name.startsWith("SIG_ATOMIC_") ||
    name.startsWith("SIZE_") ||
    name.startsWith("WCHAR_") ||
    name.startsWith("WINT_")
  ) {
    return name.endsWith("_MAX") || name.endsWith("_MIN") || name.endsWith("_WIDTH") || name.endsWith("_C")
  }
  return name.startsWith("NISH_") || name === "NULL" || name === "offsetof" || name === "unreachable"
}

/** A numeric enum the header defines, and the module that declares it. */
export class HeaderEnum {
  info: EnumInfo
  unit: ModuleUnit

  constructor(info: EnumInfo, unit: ModuleUnit) {
    this.info = info
    this.unit = unit
  }
}

/**
 * The numeric enums a header has to define, in module and source order: the
 * ones a prototype it declares or a struct it lays out names, in an array, a
 * `Result` arm or alone. A function with no prototype still has its `Result`s
 * defined (`resultTypesUsed`), so the enums in those count. An enum nothing
 * exported mentions stays out.
 */
export const headerEnums = (compilation: Compilation, fns: ExternalFunction[]): HeaderEnum[] => {
  const table = compilation.table
  const named = new StringSet()
  for (const fn of fns) {
    if (!declaredInC(table, fn)) {
      for (const result of definedResults(table, fn)) {
        addEnumsIn(table, result, named)
      }
      continue
    }
    addEnumsIn(table, fn.sig.returnType, named)
    for (const t of fn.sig.paramTypes) {
      addEnumsIn(table, t, named)
    }
  }
  for (const info of describedStructs(compilation)) {
    for (const f of info.fields) {
      addEnumsIn(table, f.type, named)
    }
  }
  const out: HeaderEnum[] = []
  for (const unit of compilation.modules) {
    for (const info of unit.checker.program.enumList) {
      // An importer's list holds the same record, so the origin keeps one.
      if (info.origin !== unit.source || info.isString || !named.has(info.symbol)) {
        continue
      }
      out.push(new HeaderEnum(info, unit))
    }
  }
  return out
}

/**
 * The handle classes a header offers to a C host, in module and source order:
 * the ones a prototype it declares names, wherever they are declared, and
 * every one the root package exports.
 */
export const headerHandles = (compilation: Compilation, fns: ExternalFunction[]): HeaderRecord[] => {
  const table = compilation.table
  const named = new StringSet()
  for (const fn of fns) {
    if (fn.namesHandle && declaredInC(table, fn)) {
      addHandlesIn(table, fn, named)
    }
  }
  const out: HeaderRecord[] = []
  for (const unit of compilation.modules) {
    const program = unit.checker.program
    const exports = program.packageName === ROOT_PACKAGE
    for (const info of program.structList) {
      const offered = (exports && info.exported) || named.has(info.symbol)
      if (!info.handle || info.origin !== unit.source || !offered) {
        continue
      }
      out.push(new HeaderRecord(unit, info))
    }
  }
  return out
}

/** Adds the symbol of every handle class the signature of `fn` names, its receiver's included. */
const addHandlesIn = (table: TypeTable, fn: ExternalFunction, named: StringSet): void => {
  const program = fn.unit.checker.program
  const owner = fn.sig.owner
  if (owner !== null && owner.handle) {
    named.add(owner.symbol)
  }
  const result = signatureHandle(program, table, fn.sig.returnType)
  if (result !== null) {
    named.add(result.symbol)
  }
  for (const t of fn.sig.paramTypes) {
    const param = signatureHandle(program, table, t)
    if (param !== null) {
      named.add(param.symbol)
    }
  }
}

/** Adds the symbol of every enum `t` names, as `holdsRecordIn` looks for a record. */
const addEnumsIn = (table: TypeTable, t: i32, named: StringSet): void => {
  switch (table.kindOf(t)) {
    case K_ARRAY:
      addEnumsIn(table, table.refOf(t), named)
      return
    case K_NULLABLE:
      addEnumsIn(table, table.refOf(t), named)
      return
    case K_RESULT:
      addEnumsIn(table, table.okOf(t), named)
      addEnumsIn(table, table.errOf(t), named)
      return
    default: {
      const base = table.enumBase(t)
      if (base >= 0) {
        named.add(table.symbolOf(base))
      }
    }
  }
}

/** True for a compact class, or a record with a field laid out as a 32-bit link (WP48). */
export const holdsLink = (info: StructInfo): boolean => info.compact || info.fields.some((f) => f.link)

/** Every class and interface whose fields the header writes out, in module order. */
export const describedStructs = (compilation: Compilation): StructInfo[] => {
  const out: StructInfo[] = []
  const vectored = structsHoldingVectors(compilation)
  const layouts = structsHoldingLayouts(compilation)
  for (const unit of compilation.modules) {
    for (const info of unit.checker.program.structList) {
      // An opaque `Map`, `Set` (WP32), `Secret`, holder, vector holder, link holder (WP48) or handle class
      // contributes no field to describe; nor does a `declare class`, whose fields are C's, or a record holding
      // one the header leaves out.
      if (
        info.layout ||
        info.handle ||
        layouts.has(info.symbol) ||
        isCollectionStruct(info) ||
        isSecretStruct(info) ||
        secretFieldOf(compilation.table, info) !== null ||
        vectored.has(info.symbol) ||
        holdsLink(info)
      ) {
        continue
      }
      out.push(info)
    }
  }
  return out
}

/**
 * The LLVM struct name as a C identifier: `nish_result.i32.$IoError` becomes
 * `nish_result_i32__IoError`. Both `.` and `$` become `_`, and that stays
 * unambiguous because `mangle` only ever writes `$` straight after a
 * separator: `Result<i32, string>` is `..._i32_str` and a `Result` over a
 * class called `str` is `..._i32__str`, since its `.$` collapses to two.
 */
export const cResultName = (table: TypeTable, t: i32): string => {
  const name = table.resultStructName(t)
  // A payload with a module-qualified symbol needs the escapes `cStructName`
  // writes: `Result` of `a$.Node` and of a class `a__Node` are two structs.
  return name.indexOf("$.") >= 0 ? cStructName(name) : collapseSeparators(name, false)
}

/**
 * `.` and `$` to `_`, and optionally the `_` the user wrote to `_0`. Shared by
 * the two names that cross into C, because they collapse the same characters
 * and differ only in whether their input is entirely the mangler's.
 */
const collapseSeparators = (name: string, escapeUnderscore: boolean): string => {
  const out = new StringBuilder()
  let i = 0
  while (i < name.length) {
    const c = name.charCodeAt(i)
    if (c === CHAR_DOT || c === CHAR_DOLLAR) {
      out.addChar(CHAR_UNDERSCORE)
      if (
        escapeUnderscore &&
        c === CHAR_DOLLAR &&
        i + 1 < name.length &&
        name.charCodeAt(i + 1) === CHAR_DOT
      ) {
        out.addChar(CHAR_ONE)
        i = i + 1
      }
    } else if (escapeUnderscore && c === CHAR_UNDERSCORE) {
      out.addChar(CHAR_UNDERSCORE)
      out.addChar(CHAR_ZERO)
    } else {
      out.addChar(c)
    }
    i = i + 1
  }
  return out.toText()
}

/**
 * The C spelling of a class or interface name.
 *
 * A *declared* class or interface is already a C identifier and passes through
 * untouched, so the header of every program that existed before generics says
 * exactly what it always said. An instantiated generic is not: `Box$i32`
 * (WP18 G5) carries the mangling's `$` and `.`, and `-pedantic` refuses a `$`
 * in a C identifier. A *type* name is not a linker symbol, so unlike
 * `cFunctionName` there is nothing to bind it back to with `NISH_SYMBOL` — the
 * struct simply has a C spelling and an LLVM spelling, and only the layout
 * crosses.
 *
 * Collapsing `$` and `.` to `_` is what `cResultName` does, but the collapse is
 * not what makes that one injective: `nish_result.` is a prefix a user's own
 * class can never spell, and every name under it is the mangler's alone. An
 * instantiated generic's name is half user-chosen, so it needs both halves of
 * the argument written out:
 *
 *   - the reserved `nish_` prefix, because a program may declare
 *     `class Box_i32` beside `Box<i32>` and a bare collapse would emit two
 *     conflicting `struct Box_i32` definitions, which is a header that does
 *     not compile (`tests/cases/gen_export_header`);
 *   - an escape for the `_` the user wrote, because the template's name and a
 *     class-typed argument are user identifiers: `Box_arr$i32` and
 *     `Box$arr.i32` would otherwise collapse to one name. A user's `_` becomes
 *     `_0`, and a digit can never follow one of the mangling's separators --
 *     no type tag and no identifier begins with one -- so a `_0` in the output
 *     is always the one the user wrote.
 *
 * A private class whose name another module also declares has a symbol with its
 * module's path in it, `a$.Node` (WP57 S3d). Its `$.` becomes `_1`, which is as
 * free as `_0`, so it is never the spelling of an instantiation `a<Node>`.
 *
 * A name C cannot have as a tag, a keyword or one its headers declare
 * (`isIncludedName`), is `nish_struct_size_t`: a program declares no class that
 * begins `nish_`, so that is never another's.
 */
export const cStructName = (name: string): string => {
  if (name.indexOf("$") < 0) {
    return isCKeyword(name) || isIncludedName(name) ? `nish_struct_${name}` : name
  }
  return `nish_gen_${collapseSeparators(name, true)}`
}

/** The by-value spelling: one 64-bit word, `_word` as in the DWARF and the note. */
export const cResultWord = (table: TypeTable, t: i32): string => `${cResultName(table, t)}_word`

/**
 * C spelling of a struct field. Everything a field can hold has one: the
 * scalars, `nish_str *`, a pointer to another struct, `nish_array *` for
 * `T[]` (the header type from nish.h; the element type is a comment), and
 * `int32_t` for a function reference's tag.
 */
export const cFieldType = (table: TypeTable, t: i32): string => {
  if (table.kindOf(t) === K_ARRAY) {
    return "nish_array *"
  }
  // A field holds the in-memory `Result`, never the packed return word.
  if (table.kindOf(t) === K_RESULT) {
    return `struct ${cResultName(table, t)} *`
  }
  // A function reference, or a nullable one, is laid out as the `i32` tag its
  // dispatcher switches on on every target (WP51 §2.4), never an address. A
  // header lists it only in a class no host-visible signature reaches (WP93 S3).
  if (table.isFnRef(table.stripNull(t))) {
    // WP93 S4: a closure type is its tag and its 8-byte capture slots.
    const width = table.fnRefWidth(t)
    return width > 0 ? `struct { int32_t tag; int64_t slots[${width}]; }` : "int32_t"
  }
  // A string enum's field is its member's ordinal; the note beside it says so.
  if (table.enumStrings(t) !== null) {
    return "int32_t"
  }
  const c = cType(table, t, POS_RETURN, false)
  return c.length > 0 ? c : "void *"
}

/** C spelling of a `declare class` field, whose nested struct is embedded where a class's is a pointer. */
export const cLayoutFieldType = (table: TypeTable, field: FieldInfo): string => {
  const nested = field.nested
  return nested !== null ? `struct ${cStructName(nested.symbol)}` : cFieldType(table, field.type)
}

/** `open`, of `Pair.open`: a method's own name. */
export const ownName = (sourceName: string): string => {
  const dot = sourceName.indexOf(".")
  return dot < 0 ? sourceName : sourceName.substring(dot + 1)
}

/** The class `sig` is a method of, or `null`: a static method and a constructor are not. */
export const methodClass = (sig: FunctionSig): StructInfo | null => {
  const { owner, paramNames, decl } = sig
  if (owner === null || decl.kind === NodeKind.Constructor) {
    return null
  }
  return paramNames.length > 0 && paramNames[0] === "this" ? owner : null
}

export const isAsciiLetter = (c: i32): boolean =>
  (c >= CHAR_LOWER_A && c <= CHAR_LOWER_Z) || (c >= CHAR_UPPER_A && c <= CHAR_UPPER_Z)

/** A byte any identifier of C, C++ and Rust may hold after its first. */
export const isIdentByteOf = (c: i32): boolean =>
  isAsciiLetter(c) || (c >= CHAR_ZERO && c <= CHAR_NINE) || c === CHAR_UNDERSCORE

/**
 * Every `Result` type mentioned inside `t`, itself included, innermost first.
 * One holding a `nish:simd` vector has no C definition (`cType`), so it and
 * everything under it is left out.
 */
const resultTypesIn = (table: TypeTable, t: i32, out: i32[]): void => {
  const kind = table.kindOf(t)
  if (kind === K_ARRAY || kind === K_NULLABLE) {
    resultTypesIn(table, table.refOf(t), out)
  } else if (kind === K_RESULT && !holdsVector(table, t, new StringSet())) {
    resultTypesIn(table, table.okOf(t), out)
    resultTypesIn(table, table.errOf(t), out)
    out.push(t)
  }
}

/** Every `Result` type the header defines for `fn`, whether or not it declares `fn`. */
const definedResults = (table: TypeTable, fn: ExternalFunction): i32[] => {
  const out: i32[] = []
  if (fn.sig.name === "main") {
    return out
  }
  resultTypesIn(table, fn.sig.returnType, out)
  for (const t of fn.sig.paramTypes) {
    resultTypesIn(table, t, out)
  }
  return out
}

/**
 * One `Result` type the generated C must define. `word` is set for a type
 * that travels by value somewhere — a return or a parameter — `object` for
 * one that appears as a pointer: a large `Result` either way, a class field,
 * or a payload of another `Result`. Both can be true of one type.
 */
export class ResultUse {
  type: i32
  word: boolean
  object: boolean

  constructor(type: i32) {
    this.type = type
    this.word = false
    this.object = false
  }
}

/**
 * Which C definitions the `Result` types of these signatures need, in the
 * order a header can emit them (a payload before the `Result` that carries
 * it).
 */
export const resultTypesUsed = (
  table: TypeTable,
  fns: ExternalFunction[],
  structs: StructInfo[]
): ResultUse[] => {
  const uses: ResultUse[] = []
  const index = new StringMap()
  for (const fn of fns) {
    if (fn.sig.name === "main") {
      continue
    }
    noteResultTypes(table, uses, index, fn.sig.returnType, table.resultByValue(fn.sig.returnType))
    let i = 0
    while (i < fn.sig.paramTypes.length) {
      const t = fn.sig.paramTypes[i]
      noteResultTypes(table, uses, index, t, table.resultByValue(t))
      i = i + 1
    }
  }
  // A class field holding a `Result` is the pointer too, and the header
  // declares its struct so a host can follow it rather than being left with an
  // incomplete type.
  for (const info of structs) {
    for (const f of info.fields) {
      noteResultTypes(table, uses, index, f.type, false)
    }
  }
  return uses
}

/** Record every `Result` inside `t`, in first-seen order; stage0's `src/` writes this as a closure. */
const noteResultTypes = (
  table: TypeTable,
  uses: ResultUse[],
  index: StringMap,
  t: i32,
  byValue: boolean
): void => {
  const inner: i32[] = []
  resultTypesIn(table, t, inner)
  for (const type of inner) {
    const name = cResultName(table, type)
    let at = index.get(name, -1)
    if (at < 0) {
      at = uses.length
      index.set(name, at)
      uses.push(new ResultUse(type))
    }
    // Only the outermost type of a by-value return travels in a register;
    // anything nested inside it is a payload, and a payload is a pointer.
    const use = uses[at]
    if (byValue && type === t) {
      use.word = true
    } else {
      use.object = true
    }
  }
}

/**
 * `before`, the TypeScript source spelling of `sig` (`name(a: number): void`),
 * and `after`, as one string: the whole line a sidecar shows a signature on.
 *
 * The sidecar generators push one such line per function onto the text they
 * return, in a loop. A signature spelled on its own and wrapped in a template
 * there stayed under each kept line for as long as the text lives; built
 * here, it is scratch that the call's `nish_arena_keep` reclaims, and the line
 * is the only thing the call leaves behind.
 */
export const tsSignatureLine = (
  table: TypeTable,
  sig: FunctionSig,
  before: string,
  after: string
): string => {
  const params: string[] = []
  let i = 0
  while (i < sig.paramNames.length) {
    params.push(`${sig.paramNames[i]}: ${tsKeyword(table, sig.paramTypes[i])}`)
    i = i + 1
  }
  return withoutBreaks(
    `${before}${sig.sourceName}(${params.join(", ")}): ${tsKeyword(table, sig.returnType)}${after}`
  )
}

/**
 * `line` with a space for each line break: a file name or a string literal type
 * may hold one, and what follows it would leave the comment it is written in.
 */
export const withoutBreaks = (line: string): string => splitByte(splitByte(line, 10).join(" "), 13).join(" ")

/**
 * The source keyword for a type, as the user wrote it (`number` for i32/f64;
 * arrays as `number[]`, `i64[]`, ... since `Int32Array` and `i32[]` are one type).
 */
export const tsKeyword = (table: TypeTable, t: i32): string => {
  // WP31 §9: `integer<0, 255>`, as written, so every comment that shows the
  // signature shows the range a host has to keep to.
  if (table.isRanged(t)) {
    return table.typeName(t)
  }
  // An enum member type crosses exactly where its enum does, and the comment
  // above the declaration keeps the member as written.
  if (table.isEnumMemberType(t)) {
    return table.typeName(t)
  }
  // A discriminated union crosses nowhere either, and reads as written; so
  // does a `nish:simd` vector, which no C, N-API or wasm signature carries,
  // and a `nish:region` handle, which names memory only this process holds.
  // A function reference reads as its signature too: the field that holds
  // its tag in a header says what the tag stands for (WP93 S3).
  if (
    table.isUnion(t) ||
    table.isVector(t) ||
    table.isRegion(t) ||
    table.isHostHandle(t) ||
    table.isFnRef(t)
  ) {
    return table.typeName(t)
  }
  switch (table.kindOf(t)) {
    case T_I32:
      return "number"
    case T_F64:
      return "number"
    case T_BOOL:
      return "boolean"
    case K_STRUCT:
      return table.sourceNameOf(t)
    // WP23: a numeric enum crosses to C as its typedef and not to JS at all;
    // in the comment above a declaration either reads as its own name.
    case K_ENUM:
      return table.sourceNameOf(t)
    case K_ARRAY:
      // The comment above the prototype is the signature as it was written, so
      // a `readonly T[]` says so: it is what makes the `const` on the C
      // parameter beside it read as the promise the source made.
      return table.isReadonlyArray(t)
        ? `readonly ${tsKeyword(table, table.refOf(t))}[]`
        : `${tsKeyword(table, table.refOf(t))}[]`
    // A function type's `=>` binds looser than `| null`, so a nullable
    // reference parenthesises it: `((f64) => f64) | null`, not a function
    // returning `f64 | null` (WP93 S3).
    case K_NULLABLE:
      return table.isFnRef(table.refOf(t))
        ? `(${tsKeyword(table, table.refOf(t))}) | null`
        : `${tsKeyword(table, table.refOf(t))} | null`
    // WP17: the type as the programmer wrote it, for the comment above the
    // declaration; `cType` / `wasmType` decide how it actually crosses.
    case K_RESULT:
      return `Result<${tsKeyword(table, table.okOf(t))}, ${tsKeyword(table, table.errOf(t))}>`
    default:
      return table.scalarName(t)
  }
}

/**
 * Identifiers that are legal names in the language but would not survive a C
 * or C++ compiler (keywords, and the macros <stdbool.h> defines).
 * A colliding name gets a trailing underscore; the C ABI does not care about
 * parameter names, only the header reader does.
 *
 * stage0's `src/` holds these in a `Set`. A chain of comparisons is what the language
 * has, and it costs about what hashing the name would have cost anyway.
 */
export const isCKeyword = (name: string): boolean =>
  name === "auto" ||
  name === "bool" ||
  name === "break" ||
  name === "case" ||
  name === "char" ||
  name === "const" ||
  name === "continue" ||
  name === "default" ||
  name === "do" ||
  name === "double" ||
  name === "else" ||
  name === "enum" ||
  name === "extern" ||
  name === "false" ||
  name === "float" ||
  name === "for" ||
  name === "goto" ||
  name === "if" ||
  name === "inline" ||
  name === "int" ||
  name === "long" ||
  name === "register" ||
  name === "restrict" ||
  name === "return" ||
  name === "short" ||
  name === "signed" ||
  name === "sizeof" ||
  name === "static" ||
  name === "struct" ||
  name === "switch" ||
  name === "true" ||
  name === "typedef" ||
  name === "union" ||
  name === "unsigned" ||
  name === "void" ||
  name === "volatile" ||
  name === "while" ||
  name === "_Bool" ||
  name === "alignas" ||
  name === "alignof" ||
  name === "and" ||
  name === "asm" ||
  name === "catch" ||
  name === "class" ||
  name === "delete" ||
  name === "explicit" ||
  name === "export" ||
  name === "friend" ||
  name === "mutable" ||
  name === "namespace" ||
  name === "new" ||
  name === "not" ||
  name === "operator" ||
  name === "or" ||
  name === "private" ||
  name === "protected" ||
  name === "public" ||
  name === "template" ||
  name === "this" ||
  name === "throw" ||
  name === "try" ||
  name === "typename" ||
  name === "using" ||
  name === "virtual" ||
  name === "xor" ||
  isLaterKeyword(name)

/** The keywords C23 and C++11 to C++20 added, the operator names C++ always had, and C's `_Xxx`. */
const isLaterKeyword = (name: string): boolean =>
  name === "and_eq" ||
  name === "bitand" ||
  name === "bitor" ||
  name === "char16_t" ||
  name === "char32_t" ||
  name === "char8_t" ||
  name === "co_await" ||
  name === "co_return" ||
  name === "co_yield" ||
  name === "compl" ||
  name === "concept" ||
  name === "const_cast" ||
  name === "consteval" ||
  name === "constexpr" ||
  name === "constinit" ||
  name === "decltype" ||
  name === "dynamic_cast" ||
  name === "noexcept" ||
  name === "not_eq" ||
  name === "nullptr" ||
  name === "or_eq" ||
  name === "reinterpret_cast" ||
  name === "requires" ||
  name === "static_assert" ||
  name === "static_cast" ||
  name === "thread_local" ||
  name === "typeid" ||
  name === "typeof" ||
  name === "typeof_unqual" ||
  name === "wchar_t" ||
  name === "xor_eq" ||
  name === "_Alignas" ||
  name === "_Alignof" ||
  name === "_Atomic" ||
  name === "_BitInt" ||
  name === "_Complex" ||
  name === "_Decimal128" ||
  name === "_Decimal32" ||
  name === "_Decimal64" ||
  name === "_Generic" ||
  name === "_Imaginary" ||
  name === "_Noreturn" ||
  name === "_Static_assert" ||
  name === "_Thread_local"

/** A keyword, or a name the prototypes and shims this module writes use for something else. */
const isCReserved = (name: string): boolean =>
  isCKeyword(name) ||
  name === "nish_str" ||
  name === "nish_arena" ||
  name === "nish_array" ||
  name === "env" ||
  name === "info" ||
  name === "argv" ||
  name === "argc" ||
  name === "type" ||
  name === "out" ||
  name === "result" ||
  name === "mark"

const cParamName = (name: string): string => (isCReserved(name) ? `${name}_` : name)

/** `name`, with as many `_` after it as make it new to `taken`, which it joins. */
export const freeName = (name: string, taken: StringSet): string =>
  taken.add(name) ? name : freeName(`${name}_`, taken)

/**
 * The C names of `names`, declared side by side with the C types `types`: a
 * parameter `kind` of an enum `kind` would hide the typedef from the next
 * parameter, and a field so named is an error in C++. `NULL` and the other
 * macros of the header's includes would be replaced where they stand. A name
 * that has to move takes a `_`, and another while a neighbour has the result:
 * `NULL` beside `NULL_` is `NULL__`.
 */
export const cNamesBeside = (names: string[], types: string[]): string[] => {
  const taken = new StringSet()
  for (const name of names) {
    taken.add(name)
  }
  for (const t of types) {
    taken.add(t)
  }
  return names.map((name): string => {
    if (!isCReserved(name) && !isIncludedMacro(name) && types.indexOf(name) < 0) {
      return name
    }
    return freeName(`${name}_`, taken)
  })
}

/** A C identifier and the asm label that binds it to the real LLVM symbol. */
export class CName {
  ident: string
  /** ` NISH_SYMBOL("...")`, or the empty string when the identifier is already the symbol. */
  label: string

  constructor(ident: string, label: string) {
    this.ident = ident
    this.label = label
  }
}

/**
 * C identifier for a compiled function. A name that is a C keyword (`double`,
 * `int`, ...) is a perfectly good LLVM symbol but cannot be spelled in C, so
 * it is declared as `name_` bound to the real symbol with an asm label
 * (`NISH_SYMBOL`, from nish.h; it adds the `_` prefix Mach-O needs).
 * Methods and constructors (`Point.shifted`, `Point.constructor`, WP2) are
 * declared the same way as `Point_shifted` / `Point_constructor`, taking the
 * object pointer first: a C host may call them on objects it holds.
 *
 * An instantiation (WP18 G8) is spelled the way `cStructName` spells an
 * instantiated class, and for the same two reasons: `identity$i32` collapsed
 * to `identity_i32` is a name the program may well have declared itself, and
 * `wrap_arr<i32>` and `wrap<i32[]>` (`wrap_arr$i32`, `wrap$arr.i32`) collapse
 * onto one another unless the user's own `_` is escaped. So every symbol with a `$` in it --
 * a generic function's instantiation, or a method of an instantiated class --
 * becomes `nish_gen_` and the escaped collapse: `nish_gen_identity_i32`,
 * `nish_gen_Box_i32_get`. `nish_` is reserved for every declared function and
 * class, so a declared function's own name can never be one of these.
 *
 * What is left is the `.`-only collapse of a method, which is not injective
 * (`Point.shifted` and a function called `Point_shifted`) and never was;
 * `cNameClashes` finds that and the driver refuses it, rather than write a
 * header that declares one identifier twice.
 */
export const cFunctionName = (symbol: string): CName => {
  if (symbol.indexOf("$") >= 0) {
    return new CName(cStructName(symbol), ` NISH_SYMBOL("${symbol}")`)
  }
  if (symbol.indexOf(".") >= 0) {
    return new CName(collapseSeparators(symbol, false), ` NISH_SYMBOL("${symbol}")`)
  }
  if (!isCReserved(symbol)) {
    return new CName(symbol, "")
  }
  return new CName(`${symbol}_`, ` NISH_SYMBOL("${symbol}")`)
}

/**
 * The name a JavaScript host calls a function by, in the `.d.ts`, the wasm
 * loader and the N-API addon alike (WP18 G8).
 *
 * A declared function keeps its own name, byte for byte what it always was.
 * An instantiation takes its C identifier, `nish_gen_identity_i32`: `$` is a
 * legal JavaScript identifier character, but the mangling's `.` is not
 * (`identity<i32[]>` is `identity$arr.i32`), so the symbol itself cannot be the
 * name. Reusing the C spelling rather than inventing a third keeps it
 * injective for the reasons `cFunctionName` gives, keeps it clear of every
 * declared name (the `nish_` prefix), and means a host reading the header and
 * one reading the `.d.ts` call the same instantiation by the same name. The
 * comment above each declaration says which instantiation it is.
 */
export const jsExportName = (sig: FunctionSig): string =>
  sig.name.indexOf("$") < 0 ? sig.name : cStructName(sig.name)

/**
 * Why a function is declared under a C name that is not its symbol, for the
 * comment above it; `""` when the name is the symbol. An instantiation says
 * which template it came from, since the C name alone does not read as one.
 */
export const cAliasReason = (sig: FunctionSig): string => {
  const owner = sig.owner
  const instance = sig.instance
  // WP18 G8: an instantiation of a generic method names the method it came
  // from, as written (`Holder.pick`), before anything about its receiver.
  const template: TemplateInfo | null = instance?.template ?? null
  if (owner !== null && template !== null) {
    return `an instantiation of the generic method ${template.sourceName}`
  }
  if (owner !== null) {
    const generic = owner.instance
    return generic === null ? "a method" : `a method of an instantiation of ${generic.template.sourceName}`
  }
  if (template !== null) {
    return `an instantiation of ${template.sourceName}`
  }
  if (sig.name.indexOf(".") >= 0) {
    return "in a package"
  }
  return "a C keyword"
}

/**
 * Pairs of functions that a C sidecar would declare under one identifier, as
 * `[first, second, ...]`: the rest of `cFunctionName`'s promise, checked
 * rather than assumed. `declared` is what the sidecar declares; a function
 * with no C prototype is never declared, and `main` never is.
 */
const cNameClashes = (table: TypeTable, declared: ExternalFunction[]): ExternalFunction[] => {
  const seen = new StringMap()
  const out: ExternalFunction[] = []
  let i = 0
  while (i < declared.length) {
    const fn = declared[i]
    if (declaredInC(table, fn)) {
      const ident = cFunctionName(fn.sig.name).ident
      const at = seen.get(ident, -1)
      if (at >= 0 && at < declared.length) {
        out.push(declared[at])
        out.push(fn)
      } else {
        seen.set(ident, i)
      }
    }
    i = i + 1
  }
  return out
}

/**
 * What a sidecar refuses to describe, reported into the compilation's sink;
 * true when there is nothing to refuse. `fns` is every external function,
 * and `cDeclared` the ones a header or an N-API shim -- the two files that
 * declare C prototypes -- will declare, empty when neither was asked for.
 *
 * Three refusals, the first two about a name a host would reach for:
 *
 *   - **An exported generic that this program never instantiates**
 *     (`docs/wp18-generics.md` §8, message 9). It has no symbol, so every
 *     sidecar would silently leave it out and a host expecting `identity`
 *     would find nothing. Only the root package's templates count, because
 *     only its exports are described (`externalFunctions`).
 *   - **Two functions with one C identifier** (`cNameClashes`), which a header
 *     would declare twice and which would not compile.
 *   - **A discriminated union** in a signature or a field (`refuseUnions`).
 *
 * A header's enums and the frees of its handle classes add names of their own
 * (`refuseHeaderNameClashes`), and the classes it offers are marked here for
 * the emitter to define those frees. An N-API shim refuses an entry export
 * that names a handle.
 */
export const acceptsSidecars = (
  compilation: Compilation,
  fns: ExternalFunction[],
  cDeclared: ExternalFunction[]
): boolean => {
  let ok = true
  for (const unit of compilation.modules) {
    const program = unit.checker.program
    if (program.packageName !== ROOT_PACKAGE) {
      continue
    }
    for (const template of program.templateList) {
      // WP29: a template over a function has no instantiation a host could
      // call, so its having none is not a gap in the sidecar.
      if (hasFunctionParameter(template.decl)) {
        continue
      }
      if (template.origin === unit.source && template.exported && template.count === 0) {
        reportUninstantiated(
          compilation,
          unit,
          template.sourceName,
          template.decl,
          "C signature",
          "function",
          "a symbol"
        )
        ok = false
      }
    }
    for (const template of program.structTemplateList) {
      if (template.origin === unit.source && template.exported && template.count === 0) {
        const kind = template.kind === STRUCT_CLASS ? "class" : "interface"
        reportUninstantiated(
          compilation,
          unit,
          template.sourceName,
          template.decl,
          "C layout",
          kind,
          "a struct"
        )
        ok = false
      }
    }
    // WP18 G8: a generic method of an exported class. It is minted once per
    // receiver, so it is one declaration however many templates it has, and it
    // is uninstantiated only when none of them was ever called.
    const instantiated = new StringSet()
    for (const template of program.methodTemplateList) {
      if (template.count > 0) {
        instantiated.add(`${template.decl.id}`)
      }
    }
    const reported = new StringSet()
    for (const template of program.methodTemplateList) {
      const key = `${template.decl.id}`
      const owner = template.owner
      if (owner === null || template.origin !== unit.source || !template.exported || instantiated.has(key)) {
        continue
      }
      if (reported.add(key)) {
        // Named as declared, `Box.pick`, not after whichever receiver minted it.
        const shown = `${owner.decl.children[0].text}.${template.decl.children[0].text}`
        reportUninstantiated(compilation, unit, shown, template.decl, "C signature", "method", "a symbol")
        ok = false
      }
    }
  }
  // Only a header or an N-API shim spells the classes as C structs; a page's
  // `.d.ts` describes none, so a union field of a class only the module itself
  // reads, root storage's graph among them (WP55), is no gap in it.
  const opts = compilation.opts
  const napi = opts.emitNapi.length > 0 || opts.emitNapiAsync.length > 0
  const laysOut = opts.emitHeader.length > 0 || napi
  const described = opts.emitHeader.length > 0 ? fns : withoutHandles(fns)
  if (!refuseUnions(compilation, described, laysOut)) {
    ok = false
  }
  if (!refuseBuilders(compilation, described)) {
    ok = false
  }
  if (napi) {
    if (!refuseLayouts(compilation)) {
      ok = false
    }
    if (!refuseEntryHandles(compilation)) {
      ok = false
    }
  }
  if (!refuseStringEnums(compilation, described)) {
    ok = false
  }
  if (opts.emitHeader.length > 0) {
    if (!refuseFileWriters(compilation, fns)) {
      ok = false
    }
    const handles = headerHandles(compilation, fns)
    for (const h of handles) {
      h.info.offersFree = true
    }
    if (!refuseHeaderNameClashes(compilation, fns, handles)) {
      ok = false
    }
  }
  // The clashes come in pairs, and the test on the second of each is what
  // proves both reads.
  const clashes = cNameClashes(compilation.table, cDeclared)
  let i = 0
  while (i + 1 < clashes.length) {
    const first = clashes[i].sig
    const second = clashes[i + 1]
    const at = sigNameNode(second.sig)
    compilation.sink.report(
      second.unit.source,
      at.start,
      at.end,
      clashMessage(first.sourceName, second.sig.sourceName, cFunctionName(first.name).ident)
    )
    ok = false
    i = i + 2
  }
  return ok
}

/**
 * Refuses an enum whose typedef, or one of whose constants, is a C name the
 * header already declares: a function's, a struct's or another enum's. C keeps
 * all of them but struct tags in one namespace, and C++ keeps those there too.
 * A handle class has a typedef as well, which no function may share. Its free
 * is a symbol the program defines, so it may not be a `declare function`'s or
 * any other function's.
 */
const refuseHeaderNameClashes = (
  compilation: Compilation,
  fns: ExternalFunction[],
  handles: HeaderRecord[]
): boolean => {
  const table = compilation.table
  // C identifier -> the source name that has it.
  const owners = new Map<string, string>()
  const declared = fns.filter((fn) => declaredInC(table, fn))
  const idents = declared.map((fn) => cFunctionName(fn.sig.name).ident)
  let i = 0
  while (i < declared.length && i < idents.length) {
    noteOwner(owners, idents[i], declared[i].sig.sourceName)
    i = i + 1
  }
  let ok = true
  for (const h of handles) {
    const at = h.info.decl.children[0]
    if (!claimName(compilation, h.unit, at, owners, cStructName(h.info.symbol), `class ${h.info.name}`)) {
      ok = false
    }
  }
  // A `declare class` no export reaches is not in the header, so its name is free.
  const layouts = new StringSet()
  for (const layout of headerLayouts(compilation)) {
    layouts.add(layout.info.symbol)
  }
  for (const unit of compilation.modules) {
    const structs = unit.checker.program.structList.filter((info) => !info.layout || layouts.has(info.symbol))
    const tags = structs.map((info) => cStructName(info.symbol))
    let s = 0
    while (s < structs.length && s < tags.length) {
      noteOwner(owners, tags[s], structs[s].name)
      s = s + 1
    }
  }
  for (const e of headerEnums(compilation, fns)) {
    const name = cEnumName(e.info.symbol)
    const at = e.info.decl.children[0]
    if (!claimName(compilation, e.unit, at, owners, name, e.info.name)) {
      ok = false
    }
    for (const member of e.info.memberNames) {
      if (
        !claimName(compilation, e.unit, at, owners, cEnumMember(name, member), `${e.info.name}.${member}`)
      ) {
        ok = false
      }
    }
  }
  // Unexported functions too: a free is defined beside them, not only declared.
  if (handles.length > 0) {
    for (const unit of compilation.modules) {
      const defined = unit.checker.program.functions
      const names = defined.map((sig) => cFunctionName(sig.name).ident)
      let n = 0
      while (n < defined.length && n < names.length) {
        noteOwner(owners, names[n], defined[n].sourceName)
        n = n + 1
      }
    }
  }
  const frees = handles.map((h) => cFunctionName(handleFreeSymbol(h.info)).ident)
  i = 0
  while (i < handles.length && i < frees.length) {
    const h = handles[i]
    const at = h.info.decl.children[0]
    if (!claimName(compilation, h.unit, at, owners, frees[i], `${h.info.name}[Symbol.dispose]`)) {
      ok = false
    }
    i = i + 1
  }
  return ok
}

/** Records that `source` is `ident` in C, unless something already is. */
const noteOwner = (owners: Map<string, string>, ident: string, source: string): void => {
  if (!owners.has(ident)) {
    owners.set(ident, source)
  }
}

/** Records that `shown`, declared at `at` in `unit`, is `ident` in C, or reports who has it. */
const claimName = (
  compilation: Compilation,
  unit: ModuleUnit,
  at: Node,
  owners: Map<string, string>,
  ident: string,
  shown: string
): boolean => {
  const owner = owners.get(ident) ?? ""
  if (owner.length === 0) {
    owners.set(ident, shown)
    return true
  }
  compilation.sink.report(unit.source, at.start, at.end, clashMessage(owner, shown, ident))
  return false
}

const clashMessage = (first: string, second: string, ident: string): string =>
  `\`${first}\` and \`${second}\` are both \`${ident}\`` +
  " in C, so a header that declared both would not compile: rename one of them"

/**
 * Refuses a discriminated union in what a sidecar describes: a parameter or
 * result of an external function, every sidecar's or none, and, when
 * `laysOut` (a header or an N-API shim is written), a field of any class or
 * interface, all of which the header lays out. A union has no C spelling yet,
 * so the header would write it as `void *` and the host could not tell the
 * variants apart. True when there is none; otherwise the first is reported.
 */
const refuseUnions = (compilation: Compilation, fns: ExternalFunction[], laysOut: boolean): boolean => {
  // The loops only look; the one report is written after them, so no pass of a
  // loop keeps a message alive past itself, and the first union is the one.
  const table = compilation.table
  let fn: ExternalFunction | null = null
  let slot = NO_UNION
  for (const each of fns) {
    slot = unionSlot(table, each.sig)
    if (slot !== NO_UNION) {
      fn = each
      break
    }
  }
  if (fn !== null) {
    const sig = fn.sig
    const what =
      slot === RETURN_SLOT
        ? `\`${sig.sourceName}\` returns \`${table.typeName(sig.returnType)}\``
        : `\`${sig.sourceName}\`'s parameter \`${sig.paramNames[slot]}\` is \`${table.typeName(sig.paramTypes[slot])}\``
    reportUnion(compilation, fn.unit, sigNameNode(sig), what)
    return false
  }
  if (!laysOut) {
    return true
  }
  let unit: ModuleUnit | null = null
  let info: StructInfo | null = null
  for (const each of compilation.modules) {
    info = unionStruct(table, each)
    if (info !== null) {
      unit = each
      break
    }
  }
  let f: FieldInfo | null = null
  if (info !== null) {
    f = unionField(table, info)
  }
  if (unit !== null && info !== null && f !== null) {
    reportUnion(
      compilation,
      unit,
      f.decl,
      `\`${table.typeName(info.type)}.${f.name}\` is \`${table.typeName(f.type)}\``
    )
    return false
  }
  return true
}

/**
 * Refuses a `Builder` in what a parameter or result of an external function
 * holds, at any depth. Its bytes are freed by the exits of the compiled scopes
 * around `builder()`, and a host opens none. True when there is none;
 * otherwise the first is reported.
 */
const refuseBuilders = (compilation: Compilation, fns: ExternalFunction[]): boolean => {
  if (compilation.builderIdentity.length === 0) {
    return true
  }
  const table = compilation.table
  const programs = compilation.modules.map((unit) => unit.checker.program)
  // The loop only finds the first offender; the message is built once, after it.
  let fn: ExternalFunction | null = null
  let type = -1
  for (const each of fns) {
    const answer = each.sig.returnType
    type = holdsBuilder(programs, table, answer) ? answer : firstHolder(programs, table, each.sig.paramTypes)
    if (type >= 0) {
      fn = each
      break
    }
  }
  if (fn === null) {
    return true
  }
  const at = sigNameNode(fn.sig)
  compilation.sink.report(
    fn.unit.source,
    at.start,
    at.end,
    `\`${fn.sig.sourceName}\` takes or answers a \`Builder\` (\`${table.typeName(type)}\`), which no host can make or free: export a function that answers its \`toString()\``
  )
  return false
}

/**
 * Refuses a `FileWriter` in the signature of a function a C header describes.
 * The header would offer `FileWriter_free`, and each module defines the free of
 * its own classes: the builder module is copied into the modules that use it
 * and is no object of its own, so nothing would define this one. True when
 * there is none; otherwise the first is reported.
 */
const refuseFileWriters = (compilation: Compilation, fns: ExternalFunction[]): boolean => {
  const table = compilation.table
  // The loop only finds the first offender; the message is built once, after it.
  let fn: ExternalFunction | null = null
  for (const each of fns) {
    const program = each.unit.checker.program
    if (namesFileWriter(program, table, each.sig)) {
      fn = each
      break
    }
  }
  if (fn === null) {
    return true
  }
  const at = sigNameNode(fn.sig)
  compilation.sink.report(
    fn.unit.source,
    at.start,
    at.end,
    `\`${fn.sig.sourceName}\` takes or answers a \`FileWriter\`, which a C header has no close for: open the file and do the writes in one exported function`
  )
  return false
}

/**
 * Refuses, for an N-API build, each export that names or holds a `declare
 * class`: the checker accepted it for a C header (`checkExportedLayouts`), and
 * an addon has no JavaScript value for a C struct. True when there is none.
 */
const refuseLayouts = (compilation: Compilation): boolean => {
  let ok = true
  for (const unit of compilation.modules) {
    const program = unit.checker.program
    if (program.packageName !== ROOT_PACKAGE) {
      continue
    }
    for (const use of program.exportedLayouts) {
      compilation.sink.report(unit.source, use.node.start, use.node.end, use.message)
      ok = false
    }
  }
  return ok
}

/**
 * Refuses, for an N-API build, each export of the entry module that names a
 * handle, as the checker does when the module is a page's (`handleFindings`):
 * JavaScript runs no close. True when there is none.
 */
const refuseEntryHandles = (compilation: Compilation): boolean => {
  let ok = true
  for (const unit of compilation.modules) {
    const program = unit.checker.program
    if (!program.isEntry) {
      continue
    }
    const found: HandleFinding[] = []
    refuseEntryExports(program, compilation.table, found)
    for (const finding of found) {
      compilation.sink.report(unit.source, finding.node.start, finding.node.end, finding.message)
      ok = false
    }
  }
  return ok
}

/**
 * Refuses a string enum in a parameter or result of an external function. A
 * string enum is its member's ordinal natively and its string in TypeScript,
 * and no sidecar can say which a host should pass: neither is the C, N-API or
 * wasm spelling of the type yet (docs/LANGUAGE.md, String enums). True when
 * there is none; otherwise the first is reported.
 */
const refuseStringEnums = (compilation: Compilation, fns: ExternalFunction[]): boolean => {
  const table = compilation.table
  // The loop only finds the first offender, so it allocates nothing; the
  // message is built once, after it. `param` is the parameter, or -1 for the
  // result.
  let found = -1
  let param = -1
  let f = 0
  while (found < 0 && f < fns.length) {
    const sig = fns[f].sig
    if (holdsStringEnum(table, sig.returnType)) {
      found = f
    }
    let i = 0
    while (found < 0 && i < sig.paramTypes.length && i < sig.paramNames.length) {
      if (holdsStringEnum(table, sig.paramTypes[i])) {
        found = f
        param = i
      }
      i = i + 1
    }
    f = f + 1
  }
  if (found < 0) {
    return true
  }
  const fn = fns[found]
  const sig = fn.sig
  const what =
    param < 0
      ? `\`${sig.sourceName}\` returns \`${table.typeName(sig.returnType)}\``
      : `\`${sig.sourceName}\`'s parameter \`${sig.paramNames[param]}\` is \`${table.typeName(sig.paramTypes[param])}\``
  const at = sigNameNode(sig)
  compilation.sink.report(
    fn.unit.source,
    at.start,
    at.end,
    `${what}, which holds a string enum: a string enum has no C, N-API or wasm spelling in this version,` +
      " so take or return a `string` and convert with `String(r)` and a `switch`"
  )
  return false
}

/** A string enum, or one of its member types, anywhere in `type`: itself, an element, a nullable's value or a `Result` arm. */
const holdsStringEnum = (table: TypeTable, type: i32): boolean => {
  if (type < 0) {
    return false
  }
  if (table.enumStrings(type) !== null) {
    return true
  }
  const kind = table.kindOf(type)
  if (kind === K_RESULT) {
    return holdsStringEnum(table, table.okOf(type)) || holdsStringEnum(table, table.errOf(type))
  }
  return (kind === K_ARRAY || kind === K_NULLABLE) && holdsStringEnum(table, table.refOf(type))
}

/** The first class or interface `unit` declares with a field that holds a union, or null. */
const unionStruct = (table: TypeTable, unit: ModuleUnit): StructInfo | null => {
  for (const info of unit.checker.program.structList) {
    if (info.origin === unit.source && unionField(table, info) !== null) {
      return info
    }
  }
  return null
}

/** `unionSlot`'s answers besides a parameter's index. */
const NO_UNION: i32 = -2
const RETURN_SLOT: i32 = -1

/** Where `sig` holds a union: `RETURN_SLOT`, a parameter's index, or `NO_UNION`. */
const unionSlot = (table: TypeTable, sig: FunctionSig): i32 => {
  if (table.holdsUnion(sig.returnType)) {
    return RETURN_SLOT
  }
  let i = 0
  while (i < sig.paramTypes.length && i < sig.paramNames.length) {
    if (table.holdsUnion(sig.paramTypes[i])) {
      return i
    }
    i = i + 1
  }
  return NO_UNION
}

/** The first field of `info` that holds a union, or null. */
const unionField = (table: TypeTable, info: StructInfo): FieldInfo | null => {
  for (const f of info.fields) {
    if (table.holdsUnion(f.type)) {
      return f
    }
  }
  return null
}

const reportUnion = (compilation: Compilation, unit: ModuleUnit, at: Node, what: string): void => {
  compilation.sink.report(
    unit.source,
    at.start,
    at.end,
    `${what}, which holds a union no sidecar can describe: a union has no C spelling in this version`
  )
}

const reportUninstantiated = (
  compilation: Compilation,
  unit: ModuleUnit,
  name: string,
  decl: Node,
  what: string,
  kind: string,
  becomes: string
): void => {
  const at = decl.children[0]
  compilation.sink.report(
    unit.source,
    at.start,
    at.end,
    `\`${name}\` is generic, so it has no single ${what}: a generic ${kind} becomes ${becomes}` +
      " only where it is instantiated, and this program instantiates none"
  )
}

/**
 * WP48: refuses a compact class in an N-API build. Its links are 32-bit
 * offsets into a range the process reserves at start-up, and an addon runs in
 * Node's process, which Nish does not own, so nothing reserves that range
 * there. A C host built with `--emit-header` is a process Nish starts, and is
 * not refused: its header keeps a compact class opaque (`interop-header.ts`).
 * An exported function that takes or returns one is refused at its signature
 * (`CompactInSignature`), and any other compact class of the program at its
 * name, naming the flag: a host reaches it through an object it is handed all
 * the same. One check, then, and two codes, because the signature is the line
 * to change in the first case and the flag in the second. `flag` is the N-API
 * flag the build was given. True when the program has no compact class.
 */
export const refuseCompactSidecars = (
  compilation: Compilation,
  fns: ExternalFunction[],
  flag: string
): boolean => {
  const reported = new StringSet()
  for (const fn of withoutHandles(fns)) {
    const sig = fn.sig
    let held = compactHeld(fn.unit, sig.returnType)
    let i = 0
    while (held === null && i < sig.paramTypes.length) {
      held = compactHeld(fn.unit, sig.paramTypes[i])
      i = i + 1
    }
    if (held !== null) {
      const at = sigNameNode(sig)
      compilation.sink.report(
        fn.unit.source,
        at.start,
        at.end,
        `\`${sig.sourceName}\` is exported to Node and its signature holds \`${held.name}\`, which implements \`Compact\`: an N-API addon runs in Node's process, which Nish does not own, so nothing keeps free the range its links count from; an export to Node takes and returns no compact object`
      )
      reported.add(held.symbol)
    }
  }
  for (const unit of compilation.modules) {
    for (const info of unit.checker.program.structList) {
      if (!info.compact || reported.has(info.symbol) || info.decl.kind !== NodeKind.Class) {
        continue
      }
      reported.add(info.symbol)
      const at = info.decl.children[0]
      compilation.sink.report(
        unit.source,
        at.start,
        at.end,
        `\`${info.name}\` implements \`Compact\`, and \`${flag}\` builds an addon Node loads into its own process, which Nish does not own, so nothing keeps free the range its 32-bit links count from; build a C host with \`--emit-header\`, or drop the marker`
      )
    }
  }
  return reported.size() === 0
}

/** The compact class `type` is, or is a nullable or array of, or null. */
const compactHeld = (unit: ModuleUnit, type: i32): StructInfo | null => {
  const table = unit.checker.ctx.table
  let inner = type
  while (inner >= 0 && (table.isNullable(inner) || table.isArray(inner))) {
    inner = table.refOf(inner)
  }
  if (inner < 0 || !table.isStruct(inner)) {
    return null
  }
  const info = unit.checker.program.structByType(inner)
  return info !== null && info.compact ? info : null
}

/**
 * The name a clash diagnostic points at, or the declaration for a constructor,
 * which has none: `nameNode` in `src/driver/compilation.ts`, for the same reason.
 */
export const sigNameNode = (sig: FunctionSig): Node =>
  sig.decl.kind === NodeKind.Constructor ? sig.decl : sig.decl.children[0]

/** Whether a header or an N-API shim declares `fn`: not `main`, and not one C cannot spell. */
export const declaredInC = (table: TypeTable, fn: ExternalFunction): boolean =>
  fn.sig.name !== "main" && cPrototype(table, fn).length > 0

/**
 * `int32_t add(int32_t a, int32_t b)` for a function, or `""` when a type has
 * no C spelling or holds a range a host would write unchecked
 * (`ExternalFunction.rangeInData`) or a `nish:simd` vector
 * (`ExternalFunction.vectorInData`).
 */
export const cPrototype = (table: TypeTable, fn: ExternalFunction): string => {
  if (fn.rangeInData || fn.vectorInData) {
    return ""
  }
  const sig = fn.sig
  const ret = cType(table, sig.returnType, POS_RETURN, false)
  if (ret.length === 0) {
    return ""
  }
  const types = paramCTypes(table, fn)
  if (types.indexOf("") >= 0) {
    return ""
  }
  const names = cNamesBeside(sig.paramNames, types)
  const params: string[] = []
  let i = 0
  while (i < names.length && i < types.length) {
    const t = types[i]
    params.push(`${t}${spaceAfter(t)}${names[i]}`)
    i = i + 1
  }
  const name = cFunctionName(sig.name)
  const list = params.length > 0 ? params.join(", ") : "void"
  return `${ret}${spaceAfter(ret)}${name.ident}(${list})${name.label}`
}

/** The C types of the parameters, `""` for one with no C spelling. */
export const paramCTypes = (table: TypeTable, fn: ExternalFunction): string[] => {
  const sig = fn.sig
  const types: string[] = []
  let i = 0
  while (i < sig.paramNames.length && i < sig.paramTypes.length) {
    types.push(cType(table, sig.paramTypes[i], POS_PARAM, fn.writtenParams.has(sig.paramNames[i])))
    i = i + 1
  }
  return types
}

/** A pointer type already ends in `*`; every other one needs a space before the name. */
export const spaceAfter = (type: string): string => (type.endsWith("*") ? "" : " ")

/** `ADD` for `build/add.h`: the stem of an output path as an identifier fragment. */
export const guardStem = (outFile: string): string => {
  const stem = stripHeaderSuffix(basename(outFile))
  const id = new StringBuilder()
  let i = 0
  while (i < stem.length) {
    const c = stem.charCodeAt(i)
    if (c >= CHAR_LOWER_A && c <= CHAR_LOWER_Z) {
      id.addChar(c - CASE_SHIFT)
    } else if ((c >= CHAR_UPPER_A && c <= CHAR_UPPER_Z) || (c >= CHAR_ZERO && c <= CHAR_NINE)) {
      id.addChar(c)
    } else {
      id.addChar(CHAR_UNDERSCORE)
    }
    i = i + 1
  }
  const text = id.toText()
  if (text.length === 0) {
    return "MODULE"
  }
  const first = text.charCodeAt(0)
  return first >= CHAR_ZERO && first <= CHAR_NINE ? `_${text}` : text
}

/**
 * The one trailing `.h` / `.hpp` / `.d.ts` / `.c`, case-insensitively, that
 * stage0's `src/` strips with a regular expression. `.d.ts` is tested first because
 * that alternation is anchored at the leftmost `.` from which some arm
 * reaches the end of the string, which for `add.d.ts` is the `.d`.
 */
export const stripHeaderSuffix = (stem: string): string => {
  if (endsWithFold(stem, ".d.ts")) {
    return stem.substring(0, stem.length - 5)
  }
  if (endsWithFold(stem, ".hpp")) {
    return stem.substring(0, stem.length - 4)
  }
  if (endsWithFold(stem, ".h") || endsWithFold(stem, ".c")) {
    return stem.substring(0, stem.length - 2)
  }
  return stem
}

/** `endsWith` with ASCII case folding, which is all the `/i` flag means here. */
export const endsWithFold = (text: string, suffix: string): boolean => {
  if (suffix.length > text.length) {
    return false
  }
  const offset = text.length - suffix.length
  let i = 0
  while (i < suffix.length) {
    if (foldByte(text.charCodeAt(offset + i)) !== foldByte(suffix.charCodeAt(i))) {
      return false
    }
    i = i + 1
  }
  return true
}

const foldByte = (c: i32): i32 => (c >= CHAR_UPPER_A && c <= CHAR_UPPER_Z ? c + CASE_SHIFT : c)

/** `// Generated by nish --emit-x from main.ts; do not edit.` (the CLI names itself). */
export const banner = (compilation: Compilation, flag: string, comment: string): string =>
  withoutBreaks(`${comment}Generated by ${CLI} ${flag} from ${compilation.entry().name}; do not edit.`)

/**
 * `Result` definitions (WP17). Two shapes, and a signature uses whichever its
 * position calls for:
 *
 *   `struct nish_result_<T>_<E>`      the arena object WP16 has always had —
 *                                    `{ ok, value, error }` at the offsets the
 *                                    checker derived, which is exactly what
 *                                    clang lays this same declaration out as
 *   `nish_result_<T>_<E>_word`        the packed by-value form, in either
 *                                    direction: a 32-bit discriminant and the
 *                                    arm it selects, one 64-bit word
 *
 * The word is not a description of the ABI, it *is* the ABI: clang lowers a
 * function returning this type to `i64` on every supported native target, so
 * a host that includes this header and a module the emitter wrote agree by
 * construction. `docs/wp17-result-abi.md` §3 has the four `declare` lines.
 * The `sizeof` assertion is there so a compiler that disagreed would fail the
 * build rather than mis-read a register.
 */
export const resultDefinitions = (
  table: TypeTable,
  fns: ExternalFunction[],
  structs: StructInfo[]
): string[] => {
  const uses = resultTypesUsed(table, fns, structs)
  const lines: string[] = []
  if (uses.length === 0) {
    return lines
  }
  lines.push("")
  lines.push("/* `Result<T, E>`. A `Result` small enough to travel in a")
  lines.push(" * register — returned or passed — is the `_word` struct: read `ok`, then")
  lines.push(" * `as.value` or `as.error`. Every other `Result` is a pointer to the arena")
  lines.push(" * object, valid until nish_reset_arena() / nish_arena_release() like every")
  lines.push(" * other arena value. */")
  lines.push("#if defined(__cplusplus)")
  lines.push("#define NISH_RESULT_ASSERT(c, m) static_assert(c, m)")
  lines.push("#elif defined(__STDC_VERSION__) && __STDC_VERSION__ >= 201112L")
  lines.push("#define NISH_RESULT_ASSERT(c, m) _Static_assert(c, m)")
  lines.push("#else")
  lines.push("#define NISH_RESULT_ASSERT(c, m) /* pre-C11: no static assertion available */")
  lines.push("#endif")
  for (const use of uses) {
    lines.push("")
    pushAll(lines, resultDefinition(table, use))
  }
  return lines
}

const resultDefinition = (table: TypeTable, use: ResultUse): string[] => {
  // Only the arms' types: the C compiler lays the struct out for its own target.
  const ok = table.okOf(use.type)
  const hasValue = ok !== T_VOID
  const err = table.errOf(use.type)
  const lines: string[] = []
  lines.push(`/* ${tsKeyword(table, use.type)} */`)
  if (use.object) {
    lines.push(`struct ${cResultName(table, use.type)} {`)
    lines.push("  bool ok; /* 1 = value, 0 = error */")
    if (hasValue) {
      lines.push(`  ${resultField(table, ok, "value")}`)
    }
    lines.push(`  ${resultField(table, err, "error")}`)
    lines.push("};")
  }
  if (use.word) {
    const arms: string[] = []
    if (hasValue) {
      arms.push(resultField(table, ok, "value"))
    }
    arms.push(resultField(table, err, "error"))
    const name = cResultWord(table, use.type)
    lines.push(`typedef struct ${name} {`)
    lines.push("  int32_t ok; /* 1 = value, 0 = error */")
    lines.push(`  union { ${arms.join(" ")} } as; /* the arm \`ok\` selects; the other is not written */`)
    lines.push(`} ${name};`)
    lines.push(
      `NISH_RESULT_ASSERT(sizeof(${name}) == 8, "${tsKeyword(table, use.type)} travels in one 64-bit register");`
    )
  }
  return lines
}

/** One member of a `Result` definition; the payload note names the source type. */
const resultField = (table: TypeTable, t: i32, name: string): string => {
  const c = cFieldType(table, t)
  const kind = table.kindOf(t)
  const note = kind === K_ARRAY || kind === K_RESULT ? ` /* ${tsKeyword(table, t)} */` : ""
  return `${c}${spaceAfter(c)}${name};${note}`
}
