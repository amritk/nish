/**
 * WP67 S2: the four private seams of `std/failure.ts` that a `Failure`'s
 * queries rest on, lowered in place. Their bodies there are what `--emit-ts`
 * replaces (`src/emit-ts/failure.ts`); natively each is a load or two, an
 * address compare and a `select`, with no call.
 *
 * - `failureCodeText(code)`: the code as text, the member's string for an
 *   enum `C` and the code itself for `string`.
 * - `failureCodeType(code)`: `@.errcode.<C>`, a string whose address names
 *   `C` (`addressedString`), so a `Failure<A>` and a `Failure<B>` holding the
 *   same text stay apart.
 * - `failureLink(link)`: the link as a `Failure`, when its class tag is
 *   `Failure`'s (docs/wp67-error-causes.md §6), else `null`.
 * - `failureCast(link, witness)`: the link as a `C`, when its tag is `C`'s
 *   and, for a `Failure<X>`, its `codeType` is `X`'s, else `null`.
 *
 * Each is private to the module, so only a call written there is one, and
 * the module test (`isFailureModule`) keeps a root-package file that happens
 * to sit at `std/failure.ts` an ordinary module, as `src/features/simd/kernels.ts` does.
 *
 * @module
 */

import { Emitter } from "../../codegen/emit"
import {
  addressedString,
  errorTagConstant,
  errorTagName,
  FAILURE_TAG,
  loadField,
  structBodyLine,
  structInfoOf,
} from "../../codegen/classes"
import { emitEnumStringOf } from "../../codegen/strings"
import { internalErrorFor } from "../../support/ice"
import { NodeKind } from "../../syntax/nodes"
import { CheckedProgram, FieldInfo, FunctionSig, StructInfo } from "../../checker/program"
import { isFailureModule } from "../../checker/std-modules"

/** Which of `nish:failure`'s compiler-written functions a call is. */
export enum FailureSeam {
  /** A call that is none of the seams. */
  None = 0,
  /** `failureCodeText(code)`. */
  CodeText = 1,
  /** `failureCodeType(code)`. */
  CodeType = 2,
  /** `failureLink(link)`. */
  Link = 3,
  /** `failureCast(link, witness)`. */
  Cast = 4,
}

/** The seam a generic template's source name is, or `FailureSeam.None`. */
const genericSeam = (name: string): FailureSeam => {
  if (name === "failureCodeText") {
    return FailureSeam.CodeText
  }
  if (name === "failureCodeType") {
    return FailureSeam.CodeType
  }
  if (name === "failureCast") {
    return FailureSeam.Cast
  }
  return FailureSeam.None
}

/**
 * Which seam a call in `program` to `sig` is. The three generic ones are
 * instantiations of a `std/failure` template, wherever the instance is
 * emitted; `failureLink` is an ordinary function, called only from the
 * module's own walk.
 */
export const failureSeamOf = (program: CheckedProgram, sig: FunctionSig): FailureSeam => {
  const instance = sig.instance
  if (instance === null) {
    return sig.owner === null &&
      sig.sourceName === "failureLink" &&
      isFailureModule(program.packageName, program.source.path)
      ? FailureSeam.Link
      : FailureSeam.None
  }
  const template = instance.template
  if (template === null || template.owner !== null) {
    return FailureSeam.None
  }
  const home = template.home.program
  return isFailureModule(home.packageName, home.source.path)
    ? genericSeam(template.sourceName)
    : FailureSeam.None
}

/** The field `name` of `info`, which the checker gave every seam's struct. */
const fieldOf = (emitter: Emitter, info: StructInfo, name: string): FieldInfo => {
  const field = info.field(name)
  if (field !== null) {
    return field
  }
  process.exit(internalErrorFor(`emitter: \`${info.name}\` has no field \`${name}\``, emitter.opts.json))
}

/** The one type argument of a generic seam's instance. */
const typeArgOf = (sig: FunctionSig): i32 => {
  const instance = sig.instance
  return instance === null ? -1 : instance.typeArgs[0]
}

/** `@.errcode.<C>` for the code type `code`: the enum's symbol, or `string`. */
const codeTypeConstant = (emitter: Emitter, code: i32): string => {
  const isEnum = emitter.table.isEnum(code)
  const name = isEnum ? emitter.table.nameOf(emitter.table.enumBase(code)) : "string"
  return addressedString(emitter, `@.errcode.${name}`, name)
}

/**
 * The tag text of the error class `info`: `Failure` for an instance, else
 * the literal its `name` is initialised to, which `markErrorTag` checked.
 */
const tagTextOf = (emitter: Emitter, info: StructInfo): string => {
  if (errorTagName(info) === FAILURE_TAG) {
    return "Failure"
  }
  const init = fieldOf(emitter, info, "name").initializer
  if (init === null || init.kind !== NodeKind.String) {
    process.exit(internalErrorFor(`emitter: \`${info.name}\` has no class tag`, emitter.opts.json))
  }
  return init.text
}

/** Whether the `Error` `link` (of the struct `view`) carries `info`'s class tag. */
const tagIs = (emitter: Emitter, view: StructInfo, link: string, info: StructInfo): string => {
  const tag = loadField(emitter, view, link, fieldOf(emitter, view, "name"))
  const want = errorTagConstant(emitter, errorTagName(info), tagTextOf(emitter, info))
  return emitter.fn.emitValue(`icmp eq i8* ${tag}, ${want}`)
}

/**
 * `link`, of the `Error` struct `view`, as a `%struct.<info>*` when `matched`
 * holds, else `null`. A null `link` never reaches a seam: the walk tests it.
 */
const castWhen = (
  emitter: Emitter,
  view: StructInfo,
  link: string,
  info: StructInfo,
  matched: string
): string => {
  const cast = emitter.fn.emitValue(`bitcast %struct.${view.symbol}* ${link} to %struct.${info.symbol}*`)
  return emitter.fn.emitValue(
    `select i1 ${matched}, %struct.${info.symbol}* ${cast}, %struct.${info.symbol}* null`
  )
}

/** Emit the seam `seam` of the call to `sig` on the emitted `values`. */
export const emitFailureSeam = (
  emitter: Emitter,
  seam: FailureSeam,
  sig: FunctionSig,
  values: string[]
): string => {
  if (seam === FailureSeam.CodeText) {
    const code = typeArgOf(sig)
    return emitter.table.isEnum(code) ? emitEnumStringOf(emitter, code, values[0]) : values[0]
  }
  if (seam === FailureSeam.CodeType) {
    return codeTypeConstant(emitter, typeArgOf(sig))
  }
  const view = structInfoOf(emitter, sig.paramTypes[0])
  if (seam === FailureSeam.Link) {
    const info = structInfoOf(emitter, emitter.table.stripNull(sig.returnType))
    // `Failure<string>` is named only in `std/failure.ts`, which writes no
    // `.ll`, so a program whose own codes are all enums has no body for it.
    emitter.module.addTypeDecl(structBodyLine(emitter, info))
    return castWhen(emitter, view, values[0], info, tagIs(emitter, view, values[0], info))
  }
  const info = structInfoOf(emitter, typeArgOf(sig))
  const tagged = tagIs(emitter, view, values[0], info)
  const instance = info.instance
  if (errorTagName(info) !== FAILURE_TAG || instance === null) {
    return castWhen(emitter, view, values[0], info, tagged)
  }
  // A `Failure<X>` target: the tag says `Failure`, and only then is
  // `codeType` there to read, so the load waits on the tag's branch.
  return castFailure(emitter, view, values[0], info, tagged, codeTypeConstant(emitter, instance.typeArgs[0]))
}

/**
 * `link` as the `Failure<X>` `info` when it is a `Failure` (`tagged`) whose
 * `codeType` is `want`. The load of `codeType` runs only on the tagged
 * branch, since another class has no field there.
 */
const castFailure = (
  emitter: Emitter,
  view: StructInfo,
  link: string,
  info: StructInfo,
  tagged: string,
  want: string
): string => {
  const fn = emitter.fn
  const from = fn.currentBlock().label
  const check = fn.newBlock("failure.code")
  const done = fn.newBlock("failure.cast")
  fn.emit(`br i1 ${tagged}, label %${check.label}, label %${done.label}`)
  fn.placeBlock(check)
  const cast = fn.emitValue(`bitcast %struct.${view.symbol}* ${link} to %struct.${info.symbol}*`)
  const code = loadField(emitter, info, cast, fieldOf(emitter, info, "codeType"))
  const same = fn.emitValue(`icmp eq i8* ${code}, ${want}`)
  const typed = fn.emitValue(
    `select i1 ${same}, %struct.${info.symbol}* ${cast}, %struct.${info.symbol}* null`
  )
  const after = fn.currentBlock().label
  fn.emit(`br label %${done.label}`)
  fn.placeBlock(done)
  return fn.emitValue(`phi %struct.${info.symbol}* [ null, %${from} ], [ ${typed}, %${after} ]`)
}
