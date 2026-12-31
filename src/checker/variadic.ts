// WP99 S7: a variadic C function, `declare function printf(fmt: string,
// ...args: CVarArg[]): i32`.
//
// C's `...` carries no types, so what a variable argument may be is decided
// here: the types C's default argument promotions leave alone, the integers
// they widen to `int`, and nothing else. Where the function reads a format
// string the compiler can see, each argument is held to its conversion as
// well, which is what clang's `-Wformat` does for C.
//
// The call has to know it is variadic. Apple's arm64 ABI puts variable
// arguments on the stack, where the System V one leaves them in registers, so
// a declaration of `printf` with a fixed arity compiles, links and reads
// garbage. It is refused by name for the C library's own functions, and for
// any other function that some module of the program declares variadic.

import {
  FORMAT_NONE,
  FORMAT_PRINTF,
  FORMAT_SCANF,
  variadicFixed,
  variadicFormat,
} from "../capabilities/c-symbols"
import { C_ABI_WASM32, C_ABI_WIN64 } from "../codegen/c-abi"
import { hasFraction, unwrapParens } from "../codegen/util"
import { startsCharacter } from "../diagnostics/diagnostics"
import { StringMap } from "../support/map"
import { isDigit } from "../syntax/lexer"
import { FLAG_FOREIGN, FLAG_REST, Node, NodeKind } from "../syntax/nodes"
import { C_FORMAT, C_VAR_ARG, declaresType, variadicMarkerPlaceMessage } from "./annotations"
import { numericLiteralValue } from "./constants"
import { CheckContext } from "./context"
import { parameterFormHereMessage } from "./declarations"
import { FormatUse, FunctionSig } from "./program"
import {
  T_BOOL,
  T_CPTR,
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
} from "./types"
import { checkExpression, fitsInI32 } from "./expressions"
import { Scope } from "./symbols"
import { BuildMode } from "./visibility"

/** The id of the rest parameter that ends the parameter list `list`, or -1. */
export const lastRest = (list: Node): i32 => {
  const params = list.children
  if (params.length === 0) {
    return -1
  }
  const last = params[params.length - 1]
  return (last.flags & FLAG_REST) !== 0 ? last.id : -1
}

/** The id of the rest parameter that ends the `declare function` `decl` of a C function, or -1. */
export const foreignRest = (decl: Node): i32 =>
  (decl.flags & FLAG_FOREIGN) !== 0 ? lastRest(decl.children[1]) : -1

/** Whether `annotation` is `CVarArg[]`, spelled exactly so, with the global `CVarArg`. */
const isVarArgArray = (ctx: CheckContext, annotation: Node): boolean => {
  if (annotation.kind !== NodeKind.TypeArray) {
    return false
  }
  const elem = annotation.children[0]
  return (
    elem.kind === NodeKind.TypeRef &&
    elem.text === C_VAR_ARG &&
    elem.children[0].children.length === 0 &&
    !declaresType(ctx, C_VAR_ARG)
  )
}

/** The rest parameter that ends a `declare function`: C's `...`, or a rest there is no C for. */
export const collectVariadic = (ctx: CheckContext, sig: FunctionSig, param: Node): void => {
  const name = param.children[0].text
  if (!isVarArgArray(ctx, param.children[1])) {
    ctx.error(param, parameterFormHereMessage(true))
  } else if (sig.paramNames.indexOf(name) >= 0) {
    ctx.error(param, `Duplicate parameter \`${name}\``)
  } else if (sig.paramNames.length === 0) {
    ctx.error(
      param,
      "A variadic C function has at least one parameter before `...args: CVarArg[]`, because C finds the variable arguments from the last named one"
    )
  }
  // Set for a refused one too, so that a call of it is not told of its arity as well.
  sig.variadic = true
}

/** The type argument list of `annotation` when it is the global `CFormat<…>`, or `null`. */
export const formatArguments = (annotation: Node, ctx: CheckContext): Node | null => {
  if (annotation.kind !== NodeKind.TypeRef || annotation.text !== C_FORMAT) {
    return null
  }
  const args = annotation.children[0]
  return args.kind !== NodeKind.List || declaresType(ctx, C_FORMAT) ? null : args
}

/**
 * Records the parameter about to be pushed as the format string of `sig`, and
 * answers its type. `args` are the arguments of its `CFormat<…>`.
 */
export const collectFormat = (ctx: CheckContext, sig: FunctionSig, args: Node, annotation: Node): i32 => {
  const kind = args.children.length === 1 ? formatKindOf(args.children[0]) : FORMAT_NONE
  if (kind === FORMAT_NONE || sig.formatIndex >= 0) {
    return ctx.errorType(
      annotation,
      '`CFormat` is written once in a signature, as `CFormat<"printf">` or `CFormat<"scanf">`'
    )
  }
  sig.formatIndex = sig.paramNames.length
  sig.formatKind = kind
  return T_STRING
}

const formatKindOf = (arg: Node): i32 => {
  if (arg.kind !== NodeKind.TypeLiteral) {
    return FORMAT_NONE
  }
  if (arg.text === '"printf"' || arg.text === "'printf'") {
    return FORMAT_PRINTF
  }
  return arg.text === '"scanf"' || arg.text === "'scanf'" ? FORMAT_SCANF : FORMAT_NONE
}

/**
 * What a signature's format string is, once every parameter is known. The
 * C library's own functions are checked whether or not the declaration marks
 * the parameter, so a `printf` written by hand is held to its format too.
 */
export const settleVariadic = (ctx: CheckContext, sig: FunctionSig, params: Node): void => {
  if (!sig.variadic) {
    if (sig.formatIndex >= 0) {
      ctx.error(params.children[sig.formatIndex].children[1], variadicMarkerPlaceMessage(C_FORMAT))
    }
    return
  }
  const kind = variadicFormat(sig.name)
  if (kind !== FORMAT_NONE) {
    sig.formatIndex = variadicFixed(sig.name) - 1
    sig.formatKind = kind
  }
}

const fixedVariadicMessage = (name: string, fixed: i32): string =>
  `\`${name}\` is variadic in C, so its \`declare function\` has ${fixed} parameter(s) and then \`...args: CVarArg[]\`: Apple's arm64 ABI passes variable arguments on the stack, where a call of a fixed arity does not put them`

/** Refuses a variadic function of the C library declared with a fixed arity, or with the wrong parameters before `...`. */
export const refuseFixedVariadic = (ctx: CheckContext, sig: FunctionSig, decl: Node, name: string): void => {
  const fixed = variadicFixed(name)
  if (fixed >= 0 && (!sig.variadic || sig.paramTypes.length !== fixed)) {
    ctx.error(decl.children[0], fixedVariadicMessage(name, fixed))
  }
}

/**
 * Whether `expr` is a whole-number literal, as `2048`, `-1` and `on ? 1 : 0`
 * are. An operator's operands take no type from outside it, so `6 * 7` is not
 * one: its type is the `number` it is anywhere else.
 */
const isWholeLiteral = (expr: Node): boolean => {
  if (expr.kind === NodeKind.Paren) {
    return isWholeLiteral(expr.children[0])
  }
  if (expr.kind === NodeKind.Number) {
    return !hasFraction(expr.text)
  }
  if (expr.kind === NodeKind.Unary) {
    return (expr.text === "-" || expr.text === "~") && isWholeLiteral(expr.children[0])
  }
  return (
    expr.kind === NodeKind.Conditional && isWholeLiteral(expr.children[1]) && isWholeLiteral(expr.children[2])
  )
}

/** The letter that says what a conversion reads, its last. */
const conversionLetter = (conversion: string): string => conversion.substring(conversion.length - 1)

/**
 * The type a variable argument is checked against, or -1 for its own. With no
 * conversion to say, a whole-number literal is C's `int`: `number` is a double
 * under `--number-mode f64`, and `fcntl(fd, 4, 2048)` must not pass one.
 */
const variadicWant = (arg: Node, conversion: string): i32 => {
  if (conversion === "") {
    return isWholeLiteral(arg) ? T_I32 : -1
  }
  const letter = conversionLetter(conversion)
  if (letter === "s") {
    return T_STRING
  }
  if (letter === "p") {
    return T_CPTR
  }
  const wide = lengthModifier(conversion) !== ""
  if (isSignedLetter(letter)) {
    return wide ? T_I64 : T_I32
  }
  if (isUnsignedLetter(letter)) {
    return wide ? T_U64 : T_U32
  }
  return T_F64
}

/**
 * What C's default argument promotions make of `type`, or -1 where it is no
 * variable argument. A read of a ranged integer has already answered `i32`.
 */
const promotedType = (type: i32): i32 => {
  if (type === T_BOOL || type === T_I8 || type === T_U8 || type === T_I16 || type === T_U16) {
    return T_I32
  }
  if (
    type === T_I32 ||
    type === T_U32 ||
    type === T_I64 ||
    type === T_U64 ||
    type === T_F64 ||
    type === T_STRING ||
    type === T_CPTR
  ) {
    return type
  }
  return -1
}

/**
 * Checks the arguments of the call `call` of the variadic `sig` that come after
 * its parameters. None of them is lent as `ctx.embeddedRead` says a fixed one
 * is, because a class is no variable argument.
 */
export const checkVariadicArguments = (
  ctx: CheckContext,
  call: Node,
  sig: FunctionSig,
  scope: Scope
): void => {
  const args = call.children[1]
  const first = sig.paramTypes.length
  const conversions = variadicConversions(ctx, call, args, sig)
  for (let i = first; i < args.children.length; i++) {
    const arg = args.children[i]
    const at = i - first
    // After a refused format the rest are still checked, for their own errors.
    const conversion = at >= 0 && at < conversions.length ? conversions[at] : ""
    const type = checkExpression(ctx, arg, scope, variadicWant(arg, conversion))
    checkVariadicArgument(ctx, sig, arg, i + 1, type, conversion)
  }
}

const badVariadicMessage = (position: i32, callee: string, type: string): string =>
  `Argument ${position} of \`${callee}\` is a variable argument, and \`${type}\` is not a type C reads one as: pass an integer, an \`f64\`, a \`string\` or a \`CPtr\``

const floatVariadicMessage = (position: i32, callee: string): string =>
  `Argument ${position} of \`${callee}\` is an \`f32\`, which C reads as a double after \`...\`: write the conversion, \`toF64(x)\``

const scanVariadicMessage = (position: i32, callee: string, type: string): string =>
  `Argument ${position} of \`${callee}\` is \`${type}\`, and \`${callee}\` writes through every argument after its format: pass a \`CPtr\` to memory C may write`

const conversionMismatchMessage = (
  position: i32,
  callee: string,
  conversion: string,
  type: string,
  wants: string
): string =>
  `Argument ${position} of \`${callee}\` is \`${type}\`, and its conversion \`${conversion}\` reads ${wants}`

/**
 * Judges the variable argument at `position` (from 1), already checked as
 * `type`. `conversion` is what the format string reads it with, or "".
 */
const checkVariadicArgument = (
  ctx: CheckContext,
  sig: FunctionSig,
  arg: Node,
  position: i32,
  type: i32,
  conversion: string
): void => {
  if (sig.formatKind === FORMAT_SCANF) {
    if (type !== T_CPTR) {
      ctx.error(arg, scanVariadicMessage(position, sig.name, ctx.table.typeName(type)))
    }
    return
  }
  if (type === T_F32) {
    ctx.error(arg, floatVariadicMessage(position, sig.name))
    return
  }
  if (conversion !== "") {
    if (!readsType(conversion, type)) {
      const name = ctx.table.typeName(type)
      ctx.error(
        arg,
        conversionMismatchMessage(position, sig.name, conversion, name, readsWhat(ctx, conversion, type))
      )
    } else if (isTargetWidth(lengthModifier(conversion))) {
      ctx.program.formatUses.push(
        new FormatUse(arg, position, type, conversion, sig.name, ctx.program.nodeTypes)
      )
    }
    return
  }
  if (promotedType(type) < 0) {
    ctx.error(arg, badVariadicMessage(position, sig.name, ctx.table.typeName(type)))
  }
}

/** Whether `conversion` reads what C passes for `type`. The width of a `%ld` is the target's, so it is judged later. */
const readsType = (conversion: string, type: i32): boolean => {
  const letter = conversionLetter(conversion)
  if (letter === "s") {
    return type === T_STRING
  }
  if (letter === "p") {
    return type === T_CPTR
  }
  const length = lengthModifier(conversion)
  if (isSignedLetter(letter)) {
    if (isTargetWidth(length)) {
      return type === T_I32 || type === T_I64
    }
    return length === "" ? promotedType(type) === T_I32 : type === T_I64
  }
  if (isUnsignedLetter(letter)) {
    if (isTargetWidth(length)) {
      return type === T_U32 || type === T_U64
    }
    // A promoted unsigned byte is an `int` that is never negative, which an
    // `unsigned` holds as it is; a promoted `i8` might be, so it is refused.
    return length === ""
      ? type === T_U32 || type === T_U8 || type === T_U16 || type === T_BOOL
      : type === T_U64
  }
  return type === T_F64
}

/** What an integer conversion of the length `length` reads: `narrow`, `wide`, or the target's choice. */
const integerWords = (length: string, narrow: string, wide: string): string => {
  if (length === "") {
    return narrow
  }
  return isTargetWidth(length) ? `${wide}, or ${narrow} where C's is that wide` : wide
}

/** What `conversion` reads, in words, for the refusal of `type`. */
const readsWhat = (ctx: CheckContext, conversion: string, type: i32): string => {
  const letter = conversionLetter(conversion)
  if (letter === "s") {
    return ctx.table.stripNull(type) === T_CPTR
      ? "a `string`: copy C's string out with `readCString` first"
      : "a `string`"
  }
  if (letter === "p") {
    return "a `CPtr`"
  }
  const length = lengthModifier(conversion)
  if (isSignedLetter(letter)) {
    return integerWords(length, "an `i32`", "an `i64`")
  }
  if (isUnsignedLetter(letter)) {
    return integerWords(length, "a `u32`", "a `u64`")
  }
  return "an `f64`"
}

const isSignedLetter = (letter: string): boolean =>
  letter === "d" || letter === "i" || letter === "c" || letter === "*"

const isUnsignedLetter = (letter: string): boolean =>
  letter === "u" || letter === "x" || letter === "X" || letter === "o"

const isFloatLetter = (letter: string): boolean =>
  letter === "f" ||
  letter === "F" ||
  letter === "e" ||
  letter === "E" ||
  letter === "g" ||
  letter === "G" ||
  letter === "a" ||
  letter === "A"

/** The length modifier of a conversion, "" for none and for `h` and `hh`, whose argument C passes as an `int`. */
const lengthModifier = (conversion: string): string => {
  const length = writtenLength(conversion)
  return length === "h" || length === "hh" ? "" : length
}

/** Whether `code` is one of the letters `hljztLq`, which come before a conversion's own. */
const isLengthLetter = (code: i32): boolean =>
  code === 104 || code === 108 || code === 106 || code === 122 || code === 116 || code === 76 || code === 113

/** The length modifier as written, `h` and `hh` included. */
const writtenLength = (conversion: string): string => {
  const end = conversion.length - 1
  let start = end
  while (start > 0 && isLengthLetter(formatByte(conversion, start - 1))) {
    start = start - 1
  }
  return end > start ? conversion.substring(start, end) : ""
}

/** Whether a length modifier names a C type whose width the target decides. */
const isTargetWidth = (length: string): boolean => length === "l" || length === "z" || length === "t"

/** The byte of `text` at `index`, or -1 past its end. */
const formatByte = (text: string, index: i32): i32 =>
  index >= 0 && index < text.length ? text.charCodeAt(index) : -1

/** Whether `code` is one of the flags `-+ #'0`. A width starts after them, so it never starts with a `0`. */
const isFlag = (code: i32): boolean =>
  code === 45 || code === 43 || code === 32 || code === 35 || code === 39 || code === 48

const PERCENT: i32 = 37
const STAR: i32 = 42
const DOT: i32 = 46

/**
 * The conversions of a `printf` format that read an argument, in order: each
 * as it is written, and a `*` for a width or a precision an argument gives.
 */
const formatConversions = (format: string): string[] => {
  const found: string[] = []
  let i = 0
  while (i >= 0 && i < format.length) {
    if (formatByte(format, i) !== PERCENT) {
      i = i + 1
      continue
    }
    const start = i
    i = i + 1
    if (formatByte(format, i) === PERCENT) {
      i = i + 1
      continue
    }
    while (isFlag(formatByte(format, i))) {
      i = i + 1
    }
    i = afterNumber(format, i, found)
    if (formatByte(format, i) === DOT) {
      i = afterNumber(format, i + 1, found)
    }
    while (isLengthLetter(formatByte(format, i))) {
      i = i + 1
    }
    // Past the conversion's own letter, unless the format is cut short before
    // it. A letter outside ASCII is several bytes, and a message quotes it whole.
    let end = i + 1
    while (!startsCharacter(formatByte(format, end))) {
      end = end + 1
    }
    if (end >= 0 && end <= format.length) {
      found.push(format.substring(start, end))
    } else {
      found.push(format.substring(start))
    }
    i = end
  }
  return found
}

/** Where a width or a precision at `from` ends; one written `*` is an argument of its own. */
const afterNumber = (format: string, from: i32, found: string[]): i32 => {
  if (formatByte(format, from) === STAR) {
    found.push("*")
    return from + 1
  }
  let i = from
  while (isDigit(formatByte(format, i))) {
    i = i + 1
  }
  return i
}

/** Why `conversion` is one no argument of a Nish program can match, or "". */
const refusedConversion = (conversion: string): string => {
  const letter = conversionLetter(conversion)
  const length = writtenLength(conversion)
  if (conversion === "*") {
    return ""
  }
  if (letter === "n") {
    return "it writes through its argument"
  }
  const integer = letter !== "*" && (isSignedLetter(letter) || isUnsignedLetter(letter))
  if (!integer && !isFloatLetter(letter) && letter !== "s" && letter !== "p") {
    return "it is not one the compiler knows"
  }
  if (length === "l" && isFloatLetter(letter)) {
    return "`l` says nothing before it, so leave it out"
  }
  const sized =
    length === "h" || length === "hh" || length === "ll" || length === "j" || isTargetWidth(length)
  return length === "" || (integer && letter !== "c" && sized) ? "" : "no Nish type is what it reads"
}

const refusedConversionMessage = (conversion: string, callee: string, why: string): string =>
  `The format of \`${callee}\` has the conversion \`${conversion}\`, which a variadic call does not take: ${why}`

const formatCountMessage = (callee: string, wants: i32, got: i32): string =>
  `The format of \`${callee}\` reads ${wants} argument(s) after the parameters it is declared with, got ${got}`

/** The text of `arg` when it is a string literal, or `null`. */
const literalFormat = (arg: Node): Node | null => {
  const inner = unwrapParens(arg)
  if (inner.kind === NodeKind.String) {
    return inner
  }
  return inner.kind === NodeKind.Template && inner.children.length === 1 ? inner.children[0] : null
}

/**
 * The conversion that reads each variable argument of a call, or none when the
 * function has no `printf` format or its format is refused, which has been
 * reported. The call has its fixed arguments.
 */
const variadicConversions = (ctx: CheckContext, call: Node, args: Node, sig: FunctionSig): string[] => {
  const none: string[] = []
  if (sig.formatKind !== FORMAT_PRINTF || sig.formatIndex < 0 || sig.formatIndex >= args.children.length) {
    return none
  }
  const arg = args.children[sig.formatIndex]
  const literal = literalFormat(arg)
  if (literal === null) {
    ctx.error(
      arg,
      `The format of \`${sig.name}\` must be a string literal, because each argument after it is checked against its conversion: pass a computed string as the argument of "%s"`
    )
    return none
  }
  const conversions = formatConversions(literal.text)
  for (const conversion of conversions) {
    const why = refusedConversion(conversion)
    if (why !== "") {
      ctx.error(arg, refusedConversionMessage(conversion, sig.name, why))
      return none
    }
  }
  const count = args.children.length - sig.paramTypes.length
  if (conversions.length !== count) {
    ctx.error(call, formatCountMessage(sig.name, conversions.length, count))
    return none
  }
  return conversions
}

/** The bits C gives a `long`, `size_t` or `ptrdiff_t` under a calling convention. */
const lengthModifierBits = (length: string, cAbi: i32): i32 =>
  cAbi === C_ABI_WASM32 || (length === "l" && cAbi === C_ABI_WIN64) ? 32 : 64

const widthMessage = (use: FormatUse, bits: i32, type: string): string =>
  `Argument ${use.position} of \`${use.callee}\` is \`${type}\`, and \`${use.conversion}\` reads ${bits} bits on this target`

/**
 * What only the whole program and its target decide. A function one module
 * declares variadic is refused where another gives it a fixed arity, since C
 * defines one function of the name. An argument of a `%ld`, `%zu` or `%td` is
 * refused where the target's `long`, `size_t` or `ptrdiff_t` is not its width.
 */
export const refuseVariadics = (contexts: CheckContext[], mode: BuildMode): void => {
  // The parameters each variadic function declares before its `...`, by name.
  const variadics = new StringMap()
  for (const ctx of contexts) {
    for (const sig of ctx.program.functions) {
      if (sig.variadic && !variadics.has(sig.name)) {
        variadics.set(sig.name, sig.paramTypes.length)
      }
    }
  }
  for (const ctx of contexts) {
    refuseFixedTwins(ctx, variadics)
    for (const use of ctx.program.formatUses) {
      refuseWidth(ctx, use, mode.cAbi)
    }
  }
}

/**
 * Whether `expr` is written as a literal, or a choice of two, whose every value
 * fits `narrow`, an `i32` or a `u32`. `negated` is for the literal a minus is on.
 */
const literalFits = (expr: Node, narrow: i32, negated: boolean): boolean => {
  const parts = expr.children
  if (expr.kind === NodeKind.Number) {
    return narrow === T_U32
      ? numericLiteralValue(expr.text) <= Math.pow(2.0, 32.0) - 1.0
      : fitsInI32(expr.text, negated)
  }
  if (expr.kind === NodeKind.Conditional) {
    return literalFits(parts[1], narrow, false) && literalFits(parts[2], narrow, false)
  }
  if (expr.kind === NodeKind.Unary && expr.text === "-") {
    // On a number alone: a second minus would take -2147483648 past an `i32`.
    let number = parts[0]
    while (number.kind === NodeKind.Paren) {
      number = number.children[0]
    }
    return number.kind === NodeKind.Number && literalFits(number, narrow, number === parts[0])
  }
  const through = expr.kind === NodeKind.Paren || (expr.kind === NodeKind.Unary && expr.text === "~")
  return through && literalFits(parts[0], narrow, false)
}

/** Gives the literal `expr`, one `literalFits` accepts, the type `narrow`. */
const narrowLiteral = (expr: Node, narrow: i32, nodeTypes: i32[]): void => {
  if (expr.id >= 0 && expr.id < nodeTypes.length) {
    nodeTypes[expr.id] = narrow
  }
  // A conditional's first child is its condition, which has a type of its own.
  for (let i = expr.kind === NodeKind.Conditional ? 1 : 0; i < expr.children.length; i++) {
    narrowLiteral(expr.children[i], narrow, nodeTypes)
  }
}

/**
 * Refuses the argument `use` when its conversion reads another width under
 * `cAbi`. A literal was checked as 64 bits before the target was known, so one
 * that fits the narrower type takes it instead.
 */
const refuseWidth = (ctx: CheckContext, use: FormatUse, cAbi: i32): void => {
  const wide = use.type === T_I64 || use.type === T_U64
  const bits = lengthModifierBits(lengthModifier(use.conversion), cAbi)
  if (wide !== (bits === 64)) {
    const narrow = use.type === T_U64 ? T_U32 : T_I32
    if (wide && literalFits(use.arg, narrow, false)) {
      narrowLiteral(use.arg, narrow, use.nodeTypes)
      return
    }
    ctx.errored = false
    ctx.error(use.arg, widthMessage(use, bits, ctx.table.typeName(use.type)))
  }
}

/** Refuses each fixed-arity declaration in one module of a function that `variadics` names. */
const refuseFixedTwins = (ctx: CheckContext, variadics: StringMap): void => {
  for (const sig of ctx.program.functions) {
    if (!sig.foreign() || sig.variadic || !sig.definedIn(ctx.program.source)) {
      continue
    }
    const fixed = variadics.get(sig.name, -1)
    if (fixed >= 0) {
      ctx.errored = false
      ctx.error(sig.decl.children[0], fixedVariadicMessage(sig.name, fixed))
    }
  }
}
