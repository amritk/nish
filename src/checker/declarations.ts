// Top-level declarations for stage1 (stage0's `src/checker/declarations.ts`,
// docs/wp14-selfhost.md milestone S3): function signatures, `export`,
// `import`, and the entry point.
//
// The forms of TypeScript the language forbids are parsed into the nodes they
// resemble and refused where their rule is owned (WP33 R1, `src/syntax/nodes.ts`):
// every import form but `import { a, b as c } from "..."` is refused here, in
// `collectImports`, in the order stage0 asked, and the rest of this file is
// the semantic half: names, types, arity and the rules about `main`.

import { refuseTopLevelForm, skipBlanks } from "./checker"
import { CheckContext } from "./context"
import { Edit } from "../diagnostics/diagnostics"
import { Lexer } from "../syntax/lexer"
import { DYN_SPECIFIER, isNishSpecifier, nishModuleNames, unsafeModule } from "./nish-modules"
import { STD_PREFIX } from "../driver/branding"
import { parseBareSpecifier } from "../driver/packages"
import { rejectStoredMask } from "../features/simd/simd"
import { hostTypeProblem } from "../features/module-storage/host"
import {
  ASYNC_RETURN_MESSAGE,
  BY_VALUE_FORM_MESSAGE,
  byValueArguments,
  promiseArgument,
  deferExportedLayout,
  deferForeignLayout,
  rejectForeignPointer,
  resolveByValue,
  resolveType,
} from "./annotations"
import { annotationSpelling } from "./arrays"
import { functionTypeHereMessage, isContextualLiteral, isFunctionParameter } from "./generics"
import { isScalarArgument } from "../analysis/escape"
import { isThreadsSource } from "../features/parallel/parallel"
import { isSqliteSource } from "../features/shm-window/window"
import {
  FLAG_COMPUTED,
  FLAG_CONST,
  FLAG_DEFAULT,
  FLAG_EXPORTED,
  FLAG_GATHERED,
  FLAG_OPTIONAL,
  FLAG_REST,
  FLAG_SIGNATURE,
  FLAG_TYPE_ONLY,
  Node,
  NodeKind,
} from "../syntax/nodes"
import { CGlobalInfo, FieldInfo, FunctionSig, ImportBinding, ROLE_FUNCTION, ROLE_METHOD } from "./program"
import { checkLiteralInitializer, foreignCountWidth, layoutClass, rejectOpaque } from "./structs"
import {
  CADDRESS_NAME,
  isForeignBuffer,
  isHostWindow,
  isForeignType,
  isHostType,
  isNumeric,
  K_ARRAY,
  T_CPTR,
  T_ERROR,
  T_I32,
  T_STRING,
  T_U64,
  T_VOID,
  TypeTable,
} from "./types"

/** Symbol the entry module's `export function main` is emitted under. */
const ENTRY_MAIN_SYMBOL: string = "nish_main"

export const isExported = (node: Node): boolean => (node.flags & FLAG_EXPORTED) !== 0

/**
 * The parameters of a function, method or constructor, appended to `sig`.
 * `owner` is the type of `this` for a member and -1 for a free function; a
 * member's `this` is `params[0]`, which is the calling convention the whole
 * emitter is written against.
 */
export const collectParams = (
  ctx: CheckContext,
  sig: FunctionSig,
  list: Node,
  owner: i32,
  /**
   * A `declare function`'s parameters, which are the one place a `CPtr` is
   * welcome (WP27 S2). The flag is here rather than a guard at each caller
   * because this is the single list every signature is built from, so a new
   * spelling of a function cannot arrive without answering the question.
   */
  foreign: boolean
): void => {
  if (owner >= 0) {
    sig.paramNames.push("this")
    sig.paramTypes.push(owner)
  }
  for (const param of list.children) {
    const name = param.children[0].text
    // WP29: a function-typed parameter is resolved at each call rather than
    // here — it names a callee, not a type — so it takes its position and no
    // more. Only a top-level function may have one; everywhere else the
    // parameter is refused by what it belongs to. A `declare function`'s is
    // a C function pointer, a type like any other (WP66 S6), resolved below.
    if (isFunctionParameter(param) && !foreign) {
      if ((param.flags & (FLAG_DEFAULT | FLAG_REST)) !== 0 && (param.flags & FLAG_SIGNATURE) !== 0) {
        // Reported, and the parameter kept, so the signature still lines up
        // with the arguments each call is matched against.
        ctx.error(param, functionParameterFormMessage(name))
      } else if ((param.flags & FLAG_SIGNATURE) !== 0 && sig.defaults.length > 0) {
        ctx.error(param, followsDefaultMessage(name))
      }
      // Two methods may take one: `ThreadScope.spawn` in `nish/threads`, whose
      // task is named at the call like a data-parallel body (WP29 P2), and
      // `Cursor.withRecord` in `nish/sqlite`, whose callee reads the lent
      // record; no other method of `nish/sqlite` may.
      const recordReader =
        isSqliteSource(ctx.program) && sig.role === ROLE_METHOD && sig.decl.children[0].text === "withRecord"
      if (owner >= 0 && !isThreadsSource(ctx.program) && !recordReader) {
        ctx.error(param.children[1], functionTypeHereMessage(name, "a method or a constructor"))
        continue
      }
      if (sig.paramNames.indexOf(name) >= 0) {
        ctx.error(param, `Duplicate parameter \`${name}\``)
        continue
      }
      while (sig.compileTime.length < sig.paramNames.length) {
        sig.compileTime.push(false)
      }
      sig.compileTime.push(true)
      sig.paramNames.push(name)
      sig.paramTypes.push(T_VOID)
      continue
    }
    // A default without an annotation is refused by `collectParamForm`, which
    // names the form to write; the empty annotation is no type to resolve.
    const untypedDefault =
      param.children[1].kind === NodeKind.Empty &&
      (param.flags & (FLAG_DEFAULT | FLAG_SIGNATURE)) === (FLAG_DEFAULT | FLAG_SIGNATURE)
    // WP66 S5: `CountedBy<u8[], "n">` is the buffer `u8[]`, whose count is
    // the parameter `n`; the name is resolved once every parameter is known.
    let annotation = param.children[1]
    let counted = ""
    if (annotation.kind === NodeKind.TypeRef && annotation.text === COUNTED_BY) {
      const args = annotation.children[0]
      const pair = args.kind === NodeKind.List && args.children.length === 2
      if (!foreign) {
        ctx.error(annotation, COUNTED_BY_PLACE_MESSAGE)
        annotation = args.kind === NodeKind.List && args.children.length > 0 ? args.children[0] : annotation
      } else if (
        !pair ||
        args.children[1].kind !== NodeKind.TypeLiteral ||
        !args.children[1].text.startsWith('"')
      ) {
        ctx.error(annotation, COUNTED_BY_FORM_MESSAGE)
        counted = "?"
      } else {
        annotation = args.children[0]
        const count = args.children[1].text
        counted = count.substring(1, count.length - 1)
        // No parameter is named `""` or `"?"`, and `"?"` marks a refused
        // spelling below, so either would otherwise pass unchecked.
        if (counted === "" || counted === "?") {
          ctx.error(args.children[1], COUNTED_BY_FORM_MESSAGE)
          counted = "?"
        }
      }
    }
    const lent: Node | null = foreign && !ctx.source.host ? byValueArguments(annotation, ctx) : null
    let type = T_ERROR
    if (lent !== null) {
      type = resolveByValue(lent, annotation, ctx)
    } else if (!untypedDefault && annotation.text !== COUNTED_BY) {
      type = resolveType(annotation, ctx)
    }
    if (counted !== "" && type !== T_ERROR && !isForeignBuffer(ctx.table, type)) {
      ctx.error(annotation, COUNTED_BY_FORM_MESSAGE)
    }
    let duplicate = false
    for (const seen of sig.paramNames) {
      if (seen === name) {
        duplicate = true
      }
    }
    if (duplicate) {
      ctx.error(param, `Duplicate parameter \`${name}\``)
      continue
    }
    if (!foreign) {
      // WP66 S6: a `CPtr` reaches a top-level function only from C, so one
      // the program registers as a C callback may take it; whether this one
      // is registered is known once the bodies are checked, so the refusal
      // waits for `reportCPtrParams`.
      if (owner < 0 && !sig.exported && ctx.table.stripNull(type) === T_CPTR) {
        ctx.program.cptrParamSigs.push(sig)
        ctx.program.cptrParamNodes.push(param.children[1])
      } else {
        rejectForeignPointer(ctx, type, "a parameter of a function this program defines", param.children[1])
      }
      rejectOpaque(ctx, type, "a parameter of a function this program defines", param.children[1])
    }
    // A mask has no layout a header, a `.d.ts` or a class describes (`simd.ts`).
    if (sig.exported || owner >= 0) {
      const where = sig.exported ? "a parameter of an exported function" : "a parameter of a method"
      rejectStoredMask(ctx, type, where, param.children[1])
    }
    // WP89 S3b: an opaque class is a C pointer, which every module that
    // imports the binding passes as one; a layout with fields stays refused.
    if (sig.exported && !(foreign && ctx.table.isOpaque(ctx.table.stripNull(type)))) {
      const where =
        owner >= 0 ? "a parameter of an exported class's method" : "a parameter of an exported function"
      if (foreign) {
        deferForeignLayout(ctx, type, where, param.children[1])
      } else {
        deferExportedLayout(ctx, type, where, param.children[1])
      }
    }
    if (lent !== null) {
      if (isCompatOptional(ctx, param)) {
        ctx.error(annotation, BY_VALUE_FORM_MESSAGE)
      }
      sig.byValueParams.push(sig.paramNames.length)
    }
    if (isCompatOptional(ctx, param)) {
      collectOptional(ctx, sig, param, type)
      continue
    }
    if (counted !== "" && counted !== "?") {
      sig.countedBuffers.push(sig.paramNames.length)
      sig.countedNames.push(counted)
    }
    sig.paramNames.push(name)
    sig.paramTypes.push(type)
    if ((param.flags & FLAG_SIGNATURE) !== 0) {
      const before = ctx.sink.items.length
      collectParamForm(ctx, sig, param, type, list)
      nameLiftedFeature(ctx, param, before)
    }
  }
  refuseMixedForms(ctx, sig, list)
}

/**
 * What a parameter of a declaration that may have them says beyond its name
 * and type: a default, recorded in `sig.defaults` for each call that omits
 * the argument to pass, or `...`, recorded as `sig.restIndex` for each call
 * to gather its trailing arguments into an array (`docs/LANGUAGE.md`,
 * "Default and rest parameters"). `type` is the one just pushed.
 */
const collectParamForm = (ctx: CheckContext, sig: FunctionSig, param: Node, type: i32, list: Node): void => {
  const name = param.children[0].text
  const position = sig.paramNames.length - 1
  if ((param.flags & FLAG_REST) !== 0) {
    if (param !== list.children[list.children.length - 1]) {
      ctx.error(param, `Rest parameter \`${name}\` must be the last parameter`)
    } else if ((param.flags & FLAG_DEFAULT) !== 0) {
      ctx.error(
        param.children[2],
        `Rest parameter \`${name}\` cannot have a default: a call that passes nothing for it passes \`[]\``
      )
    } else if (type !== T_ERROR && !ctx.table.isArray(type)) {
      ctx.error(param.children[1], `Rest parameter \`${name}\` must have an array type, \`...${name}: T[]\``)
    } else {
      sig.restIndex = position
    }
    return
  }
  if ((param.flags & FLAG_DEFAULT) === 0) {
    if (sig.defaults.length > 0 && type !== T_ERROR) {
      ctx.error(param, followsDefaultMessage(name))
    }
    return
  }
  const init = param.children[2]
  if (param.children[1].kind === NodeKind.Empty) {
    ctx.error(
      param,
      `Parameter \`${name}\` has a default and no type annotation; write its type before the default, \`${name}: T = ${spellingOf(ctx, init)}\``
    )
    return
  }
  if (type === T_ERROR) {
    return
  }
  if (mentionsBound(ctx, param.children[1])) {
    ctx.error(
      init,
      `Parameter \`${name}\` has a type parameter's type, so a default cannot be one value: the type is the caller's, and TypeScript refuses a constant for it too`
    )
    return
  }
  // `null` is the one default of a `T | null`: a constant pointer, so the
  // call passes it as it passes a number, and nothing is built per call.
  const isNull = init.kind === NodeKind.Null
  if (isNull && !ctx.table.isNullable(type)) {
    ctx.error(
      init,
      `Parameter \`${name}\` is \`${spellingOf(ctx, param.children[1])}\`, which has no \`null\`, so \`null\` cannot be its default: only a \`T | null\` parameter defaults to \`null\``
    )
    return
  }
  if (!isNull && ctx.table.isNullable(type)) {
    ctx.error(
      init,
      `Parameter \`${name}\` is \`${spellingOf(ctx, param.children[1])}\`, and the one default a \`T | null\` parameter may have is \`null\`, which each call that leaves the argument out passes as a constant; any other value would be built by every such call`
    )
    return
  }
  if (!isNull && !isScalarDefault(ctx, type) && type !== T_STRING) {
    ctx.error(
      init,
      `Parameter \`${name}\` is \`${spellingOf(ctx, param.children[1])}\` and cannot have a default in this version: a default is a number, a \`boolean\`, a \`string\` or an enum member`
    )
    return
  }
  while (sig.defaults.length < position) {
    const none: FieldInfo | null = null
    sig.defaults.push(none)
  }
  const value = new FieldInfo(name, type, param)
  value.initializer = init
  value.index = -1
  sig.defaults.push(value)
  // A default is checked here and not by `checkExpression`, so its type is
  // recorded here for the walks that read it (`--emit-ts` writes `5` at
  // `i64` as `5n`).
  ctx.program.nodeTypes[init.id] = type
  if (init.kind === NodeKind.Unary && init.children.length > 0) {
    ctx.program.nodeTypes[init.children[0].id] = type
  }
  const notLiteral = `Default of parameter \`${name}\`: a default is a literal, an enum member or the name of an earlier parameter of the same number, \`boolean\` or enum type, because each call that leaves the argument out passes it as a constant`
  if (init.kind === NodeKind.Ident) {
    const source = sig.paramNames.indexOf(init.text)
    if (source < 0 || source >= position || init.text === "this" || sig.isCompileTime(source)) {
      ctx.error(init, notLiteral)
    } else if (sig.paramTypes[source] !== type || !isScalarDefault(ctx, type)) {
      ctx.error(init, notLiteral)
    } else {
      value.index = source
    }
    return
  }
  // A number is a value of a number type only: the literal check takes a
  // number as the type it is written for, which a field's own check relies on.
  // A handle goes on to that check too, which takes `0` and words any other
  // number as the page's to give out (NL2670), as for a field.
  if (
    isContextualLiteral(init) &&
    !isNumeric(type) &&
    !ctx.table.isRanged(type) &&
    !ctx.table.isHostHandle(type)
  ) {
    ctx.error(init, `Parameter \`${name}\` is ${ctx.table.typeName(type)} but its initializer is a number`)
    return
  }
  checkLiteralInitializer(ctx, value, init, `Parameter \`${name}\``, notLiteral, true)
}

/**
 * Close a refusal of `param`'s default, reported since the sink held `before`
 * diagnostics, with the note `errorFeature` gives, when a wrapper of the
 * `optional-params` feature would evaluate that default (`src/features/compat/defaults.ts`).
 */
const nameLiftedFeature = (ctx: CheckContext, param: Node, before: i32): void => {
  if (ctx.sink.items.length <= before || ctx.defaultLifted.indexOf(param) < 0) {
    return
  }
  const refusal = ctx.sink.items[ctx.sink.items.length - 1]
  if (ctx.compatAllows("optional-params")) {
    refusal.notes.push(
      "the `optional-params` feature evaluates such a default only on a top-level function that is not exported or overloaded, with a default on every parameter from the first one it evaluates to the last"
    )
    return
  }
  if (ctx.compat) {
    refusal.notes.push(`this program's dialect is \`compat=${ctx.compatFeatures.join(",")}\``)
  }
  refusal.notes.push("add `optional-params` to `nish.compat` in package.json to accept it")
}

/**
 * Whether `param` is `x?: T` on a declaration that may give it a default, in
 * a build that allows the `optional-params` feature (WP28 C1).
 */
export const isCompatOptional = (ctx: CheckContext, param: Node): boolean =>
  (param.flags & (FLAG_OPTIONAL | FLAG_DEFAULT | FLAG_REST | FLAG_SIGNATURE)) ===
    (FLAG_OPTIONAL | FLAG_SIGNATURE) &&
  param.children.length > 2 &&
  ctx.compatAllows("optional-params")

/** Whether parameter `at` of `sig` was written `x?: T` and collected by `collectOptional`. */
export const isOptionalParameter = (ctx: CheckContext, sig: FunctionSig, at: i32): boolean => {
  let i = 0
  while (i < ctx.optionalSigs.length) {
    if (ctx.optionalSigs[i] === sig && ctx.optionalAt[i] === at) {
      return true
    }
    i = i + 1
  }
  return false
}

/**
 * `x?: T` under the `optional-params` feature: a parameter of type
 * `T | null` whose default is `null`, so that a call that leaves it out
 * passes `null` where TypeScript passes `undefined`. The two agree only
 * through `x ?? d`, the one read of it the checker accepts (NL2803), and a
 * `T` with no `null` is refused with the default to write instead (NL2804).
 */
const collectOptional = (ctx: CheckContext, sig: FunctionSig, param: Node, type: i32): void => {
  const name = param.children[0].text
  const position = sig.paramNames.length
  let held = type
  if (type !== T_ERROR && !ctx.table.isNullable(type)) {
    if (!ctx.table.isPointer(type) || ctx.table.isResult(type)) {
      const spelled = param.children[1].kind === NodeKind.Empty ? "T" : spellingOf(ctx, param.children[1])
      ctx.error(
        param,
        `Optional parameter \`${name}\` is \`${spelled}\`, which has no \`null\` to stand for an omitted argument: give it a default instead, \`${name}: ${spelled} = <default>\`, which a call that leaves it out passes`
      )
      held = T_ERROR
    } else {
      held = ctx.table.nullableOf(type)
    }
  }
  sig.paramNames.push(name)
  sig.paramTypes.push(held)
  if (held === T_ERROR) {
    return
  }
  while (sig.defaults.length < position) {
    const none: FieldInfo | null = null
    sig.defaults.push(none)
  }
  const init = param.children[2]
  const value = new FieldInfo(name, held, param)
  value.initializer = init
  value.index = -1
  sig.defaults.push(value)
  ctx.program.nodeTypes[init.id] = held
  ctx.optionalSigs.push(sig)
  ctx.optionalAt.push(position)
}

/**
 * Whether an earlier parameter of `type` may be another's default: a number,
 * a `boolean` or an enum, a value the call passes twice with no second name
 * for anything the callee could write through.
 */
const isScalarDefault = (ctx: CheckContext, type: i32): boolean =>
  isScalarArgument(ctx.table, type) || ctx.table.isRanged(type)

/**
 * A signature with both a default and a rest parameter: a call that writes
 * fewer arguments than there are parameters could mean either, and the
 * checker that gathers the rest and the emitter that fills the defaults each
 * read the arguments as one or the other.
 */
const refuseMixedForms = (ctx: CheckContext, sig: FunctionSig, list: Node): void => {
  if (sig.restIndex < 0 || sig.defaults.length === 0) {
    return
  }
  ctx.error(
    list.children[list.children.length - 1],
    `\`${sig.sourceName}\` has both a parameter with a default and a rest parameter, which this version does not combine: write every argument before the rest, or pass the rest as an array`
  )
  sig.restIndex = -1
}

/** Whether an annotation names a type parameter bound for the instance being collected. */
const mentionsBound = (ctx: CheckContext, annotation: Node): boolean => {
  if (ctx.typeBindings.size() === 0) {
    return false
  }
  if (annotation.text !== "" && ctx.typeBindings.has(annotation.text)) {
    return true
  }
  for (const child of annotation.children) {
    if (mentionsBound(ctx, child)) {
      return true
    }
  }
  return false
}

/**
 * Hold a call's arguments to `sig`'s parameters, whose first `skip` (`this`)
 * the call does not write: from the parameters before the first default to
 * all of them, and with a rest parameter any number from it on, which are
 * gathered here into the array literal the call passes (`gatherRest`). The
 * message is the one an exact count always had when the signature has
 * neither. `false` when it reported.
 */
export const fitArguments = (
  ctx: CheckContext,
  call: Node,
  args: Node,
  sig: FunctionSig,
  skip: i32,
  shown: string
): boolean => {
  const written = sig.writtenArity() - skip
  const got = args.children.length
  if (sig.restIndex >= 0) {
    const fixed = sig.restIndex - skip
    if (got < fixed) {
      ctx.error(call, `\`${shown}\` expects at least ${fixed} argument(s), got ${got}`)
      return false
    }
    gatherRest(ctx, call, args, fixed)
    return true
  }
  const least = sig.requiredArity() - skip
  if (got >= least && got <= written) {
    return true
  }
  const count = least === written ? `${written}` : `${least} to ${written}`
  ctx.error(call, `\`${shown}\` expects ${count} argument(s), got ${got}`)
  return false
}

/**
 * `fitArguments` for a call to a generic template, read from its parameter
 * list, since the signature with the defaults and the rest is the instance's
 * and the instance is chosen from the arguments.
 */
export const fitTemplateArguments = (
  ctx: CheckContext,
  call: Node,
  args: Node,
  parameters: Node,
  shown: string
): boolean => {
  const written = parameters.children.length
  const got = args.children.length
  if (
    written > 0 &&
    (parameters.children[written - 1].flags & (FLAG_REST | FLAG_SIGNATURE)) === (FLAG_REST | FLAG_SIGNATURE)
  ) {
    if (got < written - 1) {
      ctx.error(call, `\`${shown}\` expects at least ${written - 1} argument(s), got ${got}`)
      return false
    }
    gatherRest(ctx, call, args, written - 1)
    return true
  }
  let least = 0
  while (
    least < written &&
    (parameters.children[least].flags & (FLAG_DEFAULT | FLAG_SIGNATURE)) !== (FLAG_DEFAULT | FLAG_SIGNATURE)
  ) {
    least = least + 1
  }
  if (got >= least && got <= written) {
    return true
  }
  const count = least === written ? `${written}` : `${least} to ${written}`
  ctx.error(call, `\`${shown}\` expects ${count} argument(s), got ${got}`)
  return false
}

/**
 * Move the arguments from `from` on into one array literal, the call's last
 * argument, under the id the parser reserved after the list's
 * (`parseArguments`). An empty one sits on the call's `)`. Asked again for
 * the same call — a generic body is checked once per instance — it finds the
 * literal already there.
 */
const gatherRest = (ctx: CheckContext, call: Node, args: Node, from: i32): void => {
  if (args.children.length === from + 1 && args.children[from].id === args.id + 1) {
    return
  }
  ctx.program.gathered = true
  const elements: Node[] = []
  const kept: Node[] = []
  for (const arg of args.children) {
    if (kept.length < from) {
      kept.push(arg)
    } else {
      elements.push(arg)
    }
  }
  const start = elements.length > 0 ? elements[0].start : call.end - 1
  const end = elements.length > 0 ? elements[elements.length - 1].end : call.end - 1
  const array = new Node(NodeKind.Array, start, end)
  array.id = args.id + 1
  array.flags = FLAG_GATHERED
  array.children = elements
  kept.push(array)
  args.children = kept
}

/** The source text of `node`, for a message that shows the fix. */
const spellingOf = (ctx: CheckContext, node: Node): string => ctx.source.text.slice(node.start, node.end)

/** A parameter with no default after one with a default. */
const followsDefaultMessage = (name: string): string =>
  `Parameter \`${name}\` follows a parameter with a default, so it needs a default too: a call leaves out arguments only from the end`

/** A function-typed parameter with a default or `...`. */
const functionParameterFormMessage = (name: string): string =>
  `Function parameter \`${name}\` cannot have a default or be a rest parameter: a call names the function it passes, and that is what instantiates the callee`

/**
 * `x?: T` on a parameter that could have a default (NL2233's form with a
 * fix): the language has no `undefined`, so an argument a call may leave out
 * is one with a value to stand in for it.
 */
export const optionalParameterMessage = (ctx: CheckContext, param: Node): string => {
  const name = param.children[0].text
  const type = param.children[1].kind === NodeKind.Empty ? "T" : spellingOf(ctx, param.children[1])
  return `Optional parameters are not supported: give \`${name}\` a default instead, \`${name}: ${type} = <default>\`, which a call that leaves it out passes`
}

/** A default or `...` where the parameter list is not a declaration's own (NL2233, NL2235). */
export const parameterFormHereMessage = (rest: boolean): string =>
  rest
    ? "Rest parameters are not supported here: only a function, a method with a body or a constructor ends in one, not an arrow passed as an argument, a function type, an interface or object method, an accessor or a `declare function`"
    : "Optional/default parameters are not supported here: only a function, a method with a body or a constructor gives a parameter a default, not an arrow passed as an argument, a function type, an interface or object method, an accessor or a `declare function`"

/**
 * One `function` declaration's signature. The body is not looked at: pass 2
 * checks bodies once every callee in the program is known, which is what lets
 * functions call each other in any order.
 */
export const collectFunctionSignature = (ctx: CheckContext, decl: Node): FunctionSig => {
  const name = decl.children[0].text
  const sig = new FunctionSig(name, name, decl)
  sig.origin = ctx.source
  sig.exported = isExported(decl)
  sig.role = ROLE_FUNCTION
  if (name.startsWith("nish_")) {
    ctx.error(decl.children[0], "Function names starting with `nish_` are reserved for the runtime")
  }
  const foreign = sig.foreign()
  collectParams(ctx, sig, decl.children[1], -1, foreign)
  const returnAnnotation = decl.children[2]
  if (returnAnnotation.kind === NodeKind.Empty) {
    // The pass 1 sweep has refused it (NL2096, or NL2655 when async; `refuseUnsupportedForms`).
    sig.returnType = T_ERROR
  } else if (sig.isAsync()) {
    const answer = promiseArgument(returnAnnotation)
    if (answer === null) {
      ctx.error(returnAnnotation, ASYNC_RETURN_MESSAGE)
      sig.returnType = T_ERROR
    } else {
      sig.returnType = resolveType(answer, ctx)
      sig.returnSpelling = annotationSpelling(ctx, true, answer)
    }
  } else {
    const copied: Node | null = foreign && !ctx.source.host ? byValueArguments(returnAnnotation, ctx) : null
    sig.byValueResult = copied !== null
    sig.returnType =
      copied !== null ? resolveByValue(copied, returnAnnotation, ctx) : resolveType(returnAnnotation, ctx)
    sig.returnSpelling = annotationSpelling(ctx, true, returnAnnotation)
  }
  if (foreign && ctx.source.host) {
    checkHostSignature(ctx, sig, decl, name)
  } else if (foreign) {
    checkForeignSignature(ctx, sig, decl, name)
    agreeByValue(ctx, sig, decl.children[0])
  } else {
    // WP27 S2: a foreign pointer never crosses a boundary this compiler
    // describes. `--emit-header`, `--emit-dts` and `--emit-napi` all render an
    // exported signature, and none of the three has a spelling for an address
    // whose provenance and lifetime are unknown — so rather than teach three
    // generators to skip it, the type is refused where it would reach them.
    // The parameters were answered for by `collectParams` above.
    rejectForeignPointer(
      ctx,
      sig.returnType,
      "the return type of a function this program defines",
      returnAnnotation
    )
    rejectOpaque(ctx, sig.returnType, "the return type of a function this program defines", returnAnnotation)
    if (sig.exported) {
      rejectStoredMask(ctx, sig.returnType, "the return type of an exported function", returnAnnotation)
      deferExportedLayout(ctx, sig.returnType, "the return type of an exported function", returnAnnotation)
    }
  }
  return sig
}

/**
 * The rules a host module's export adds (WP50 S2, `docs/wp50-wasm-host.md`
 * §4): every parameter and the result a scalar, an enum, a ranged integer or a
 * `HostHandle`, which are the values a wasm import's signature carries as an
 * `i32`, `i64`, `f32` or `f64`, and from S3 a buffer window (`isHostWindow`),
 * whose `at: u32, n: u32` the sweep already held it to, and from S4 a `string` parameter. What the
 * page could not have meant — a string result, a buffer, a `Promise` — was refused in its own words before resolution
 * (`hostSignatureProblems`), so what reaches this is a name that resolved to
 * something else, such as an enum member type.
 */
const checkHostSignature = (ctx: CheckContext, sig: FunctionSig, decl: Node, name: string): void => {
  for (let i = 0; i < sig.paramTypes.length; i++) {
    const type = sig.paramTypes[i]
    if (
      type === T_VOID ||
      !(isHostType(ctx.table, type) || isHostWindow(ctx.table, type) || type === T_STRING)
    ) {
      refuseHostParameter(ctx, sig, decl, name, i)
    }
  }
  if (!isHostType(ctx.table, sig.returnType)) {
    ctx.error(
      decl.children[2],
      hostTypeProblem("The result", name, `\`${ctx.table.typeName(sig.returnType)}\``)
    )
  }
}

/** The refusal of parameter `i` of host function `name`, whose type does not cross. */
const refuseHostParameter = (ctx: CheckContext, sig: FunctionSig, decl: Node, name: string, i: i32): void => {
  ctx.error(
    decl.children[1].children[i],
    hostTypeProblem(
      `Parameter \`${sig.paramNames[i]}\``,
      name,
      `\`${ctx.table.typeName(sig.paramTypes[i])}\``
    )
  )
}

/**
 * WP66 S6: whether the function type `type` is one C can call through a
 * pointer: every parameter a scalar or a `CPtr`, nullable or not, and the
 * result a scalar or `void`. A `CPtr` result is refused because no function
 * this program defines may return one, so none could be passed.
 */
const isCallbackSignature = (table: TypeTable, type: i32): boolean => {
  for (const param of table.fnRefParamsOf(type)) {
    if (param === T_VOID || !isForeignType(table, param)) {
      return false
    }
  }
  const result = table.fnRefResultOf(type)
  return isForeignType(table, result) && table.stripNull(result) !== T_CPTR
}

/**
 * One declarator of a `declare const` or `declare let` (WP99 S8), or `null`
 * when it is refused. The type is what one load of C's symbol answers, so the
 * list is `checkForeignSignature`'s less what only a call can give: a `string`
 * is copied out as a call returns, and a buffer is lent for one.
 */
export const checkCGlobal = (ctx: CheckContext, stmt: Node, decl: Node): CGlobalInfo | null => {
  const nameNode = decl.children[0]
  const name = nameNode.text
  const constant = (stmt.flags & FLAG_CONST) !== 0
  const spelled = `declare ${constant ? "const" : "let"} ${name}`
  if (ctx.pageModule || ctx.wasm) {
    ctx.error(
      nameNode,
      `\`${spelled}\` declares a C variable, and a wasm32 module links no C variable: a host module or a page gives values through functions, so declare one that returns it`
    )
    return null
  }
  if (name.startsWith("nish_")) {
    ctx.error(nameNode, "Names starting with `nish_` are reserved for the runtime")
    return null
  }
  if (name === "errno") {
    ctx.error(
      nameNode,
      `\`${spelled}\` is refused: C's \`errno\` is a macro over a thread-local, not a variable to link against, so read it with \`cErrno()\` from \`nish:unsafe\``
    )
    return null
  }
  // `Point & CPtr` is the struct at C's address: the class names the layout and
  // the `CPtr` is what the name reads as, so `readStruct` takes it under `tsc` too.
  const annotation = decl.children[1]
  const joined = annotation.kind === NodeKind.TypeIntersection
  const first = joined ? annotation.children[0] : annotation
  if (first.kind === NodeKind.Empty) {
    ctx.error(nameNode, `\`${spelled}\` needs a type annotation: nothing here says what C declared it as`)
    return null
  }
  if (decl.children[2].kind !== NodeKind.Empty) {
    ctx.error(
      decl.children[2],
      `\`${spelled}\` has an initialiser, and C defines the variable and its first value`
    )
    return null
  }
  // An array has no value to load, so `CAddress` names its address. Anywhere
  // but the whole type of a `declare const` it falls to `resolveType`'s refusal.
  if (
    constant &&
    !joined &&
    first.kind === NodeKind.TypeRef &&
    first.text === CADDRESS_NAME &&
    first.children[0].children.length === 0
  ) {
    const array = new CGlobalInfo(name, T_CPTR, false, decl, ctx.source)
    array.address = true
    return array
  }
  const type = resolveType(first, ctx)
  const info = new CGlobalInfo(name, type, !constant, decl, ctx.source)
  const bare = ctx.table.stripNull(type)
  const layout = layoutClass(ctx.program, ctx.table, bare)
  // An opaque class has a layout, of no fields, so `&` has nothing to join there.
  const opaque = ctx.table.isOpaque(bare)
  if (joined && (layout === null || opaque)) {
    ctx.error(
      annotation,
      `\`${spelled}\` is an intersection of types, and a C variable is a scalar, a \`CPtr\`, a \`CAddress\` or a \`declare class\`: only a class with fields is joined, as \`Point & CPtr\``
    )
    return null
  }
  if (opaque) {
    return info
  }
  if (layout !== null) {
    const struct =
      joined && annotation.children.length === 2 && resolveType(annotation.children[1], ctx) === T_CPTR
    if (!struct || bare !== type || !constant) {
      ctx.error(
        decl.children[1],
        `\`${spelled}\` is the C struct \`${ctx.table.typeName(bare)}\` itself, which is never null and is not written whole: declare it \`declare const ${name}: ${ctx.table.typeName(bare)} & CPtr\` and copy it out with \`readStruct(${name})\``
      )
      return null
    }
    if (isExported(stmt)) {
      ctx.error(
        nameNode,
        `\`${spelled}\` cannot be exported: it is the C struct \`${ctx.table.typeName(bare)}\` itself, whose layout is read only in the module that declares it, so export a function that copies it out with \`readStruct(${name})\``
      )
      return null
    }
    info.layout = layout
    info.type = T_CPTR
    return info
  }
  if (bare === T_STRING) {
    ctx.error(
      decl.children[1],
      `\`${spelled}\` is ${ctx.table.typeName(type)}, and a \`char *\` variable is a \`CPtr\`: C may move or free the text between two reads`
    )
    return null
  }
  if (ctx.table.isRanged(type)) {
    ctx.error(
      decl.children[1],
      `\`${spelled}\` is ${ctx.table.typeName(type)}, and a range is a promise the C side never made: declare it \`i32\``
    )
    return null
  }
  if (type === T_VOID || !isForeignType(ctx.table, type)) {
    ctx.error(
      decl.children[1],
      `\`${spelled}\` is ${ctx.table.typeName(type)}, and a C variable is a scalar, a \`CPtr\`, a \`CAddress\` or a \`declare class\``
    )
    return null
  }
  return info
}

/**
 * The rules a `declare function` adds (WP27 S1, widened by S2, S3.1 and S3.2):
 * no body, a scalar or a `CPtr` in every position, and a `string` or
 * `string | null` as a parameter or as the result. WP89 S3b lets one be
 * exported: an importing module calls it under these same rules.
 *
 * S2 adds a pointer coming back that the compiler must never mistake for one
 * of its own (`docs/wp27-ffi.md` §2, §3). S3.1 is the first pointer this
 * compiler allocated to cross the boundary, and it crosses under a decision
 * rather than a proof: C borrows a string for the length of the call and may
 * not keep it (§8b), which is what `src/analysis/escape.ts` reads a foreign argument as.
 *
 * WP53 B1.1 adds a `u8[]` or `readonly u8[]` parameter, in a run of one or more
 * that a single `u64` closes: the count C may touch in every buffer of the run
 * (`docs/wp53-ffi-buffers-handles.md` §3a). WP89 S2 widens the buffer to an
 * array of `u16`, `u32`, `i32` or `f32` too (`isForeignBuffer`); the count is
 * in elements, so every buffer of one run has the same element type. `syscall` is refused by its name
 * (§10 Q11(a)), because no fixed arity declares a variadic C function soundly.
 */
const checkForeignSignature = (ctx: CheckContext, sig: FunctionSig, decl: Node, name: string): void => {
  if (sig.body() !== null) {
    ctx.error(decl, "`declare function` declares a C function this program calls, so it must have no body")
  }
  if (name === "syscall") {
    ctx.error(
      decl.children[0],
      "`declare function syscall` is refused: `syscall` is variadic in C and bypasses libc, so declare the libc function that wraps the system call instead"
    )
  }
  // The buffers of the run not yet closed by a count, the last one's name,
  // which the refusal of a run left open names, and the first one's element,
  // which every later buffer of the run must share: one count in elements
  // cannot bound a `u8[]` and an `f32[]` at once.
  let run = 0
  let lastBuffer = ""
  let runElem = -1
  let runFirst = ""
  let i = 0
  while (i < sig.paramTypes.length) {
    if (isForeignBuffer(ctx.table, sig.paramTypes[i])) {
      // WP66 S5: a buffer that names its count is outside every run.
      if (sig.countedBuffers.indexOf(i) < 0) {
        const elem = ctx.table.refOf(sig.paramTypes[i])
        if (run === 0) {
          runElem = elem
          runFirst = sig.paramNames[i]
        } else if (elem !== runElem) {
          refuseMixedRun(ctx, sig, decl, name, i, runFirst, runElem)
        }
        run = run + 1
        lastBuffer = sig.paramNames[i]
      }
      i = i + 1
      continue
    }
    // What the refused parameter breaks, or "" when it crosses. The refusals
    // share one message built once below, so the type is spelled at one site.
    let rule = ""
    const bare = ctx.table.stripNull(sig.paramTypes[i])
    if (bare !== sig.paramTypes[i] && isForeignBuffer(ctx.table, bare)) {
      // A null buffer has no length to hold the count to, and the `NULL, 0`
      // C allows is a `CPtr | null` parameter's literal `null` (§3b). It is
      // tested before the run's count, so a nullable buffer after a buffer is
      // refused for its null and leaves the run open for the count after it.
      rule =
        "a buffer a declared C function takes is never null: it has no length to hold the count to, so a C function that accepts `NULL, 0` is declared with a `CPtr | null` parameter"
    } else if (run > 0) {
      // The parameter after a run is its count whatever else it might be, so
      // a `CPtr` or a `string` there is refused rather than read as the next
      // parameter and the run reported as missing its count.
      if (sig.paramTypes[i] !== T_U64) {
        rule = "the parameter after a run of buffers is their element count, a `u64`"
      }
      run = 0
    } else if (bare === T_STRING) {
      // S3.1: C's `const char *`, borrowed for the call (`docs/wp27-ffi.md`
      // §8b), and `string | null` passes `NULL`. Unlike a `CPtr`'s, this null
      // is the program's to give: it names no address, so there is no
      // provenance for C to be wrong about.
    } else if (layoutClass(ctx.program, ctx.table, bare) !== null || ctx.table.isOpaque(bare)) {
      // S4.1: a C struct, lent by pointer for the call (`docs/wp27-ffi.md`
      // §9d); `Name | null` passes `NULL`, held at the call to the literal or a
      // narrowed value as a `CPtr | null` is. An opaque class is C's pointer
      // whichever module declares it, so `std/gfx.ts` takes `nish/gpu/sys`'s.
    } else if (ctx.table.isRanged(sig.paramTypes[i])) {
      refuseForeignRange(ctx, decl, name, `takes \`${sig.paramNames[i]}\` as`, sig.paramTypes[i])
    } else if (bare >= 0 && ctx.table.kindOf(bare) === K_ARRAY) {
      rule =
        "the only arrays a declared C function takes are of `u8`, `u16`, `u32`, `i32` or `f32`, readonly or not, whose elements have one layout on every target"
    } else if (bare >= 0 && ctx.table.isFnRef(bare)) {
      // WP66 S6: a C function pointer, given the C entry of a top-level
      // function named at each call (`checkCallbackArgument` in
      // `src/features/fnrefs/fnrefs.ts`). C passes and takes its values as machine words, so
      // the signature holds what one register carries. `F | null` passes
      // `NULL` (WP99 S25), held at the call to the literal: a null callback is
      // a request the C function documents, never a value the program computes.
      if (!isCallbackSignature(ctx.table, bare)) {
        rule =
          "the parameters of a callback a declared C function takes are scalars or `CPtr` and its result a scalar or `void`, which is all C passes a function pointer it calls"
      }
    } else if (!isForeignType(ctx.table, sig.paramTypes[i])) {
      // S3.3: `CPtr | null` passes, because the call site is where a null is
      // held to the literal one (`refuseForeignNullable` in `expressions.ts`,
      // `docs/wp27-ffi.md` §8g): the declaration cannot tell `realpath(p, null)`
      // from handing C back a null it gave out.
      rule =
        "a declared C function takes scalars, `CPtr`, a `string` it borrows as `const char *` and a `u8[]`, `u16[]`, `u32[]`, `i32[]` or `f32[]` buffer followed by its `u64` count, or a `declare class` it borrows by pointer"
    }
    if (rule !== "") {
      ctx.error(
        decl,
        `Parameter \`${sig.paramNames[i]}\` of \`declare function ${name}\` is ${ctx.table.typeName(sig.paramTypes[i])}, and ${rule}`
      )
    }
    i = i + 1
  }
  if (run > 0) {
    ctx.error(
      decl,
      `\`declare function ${name}\` takes the buffer \`${lastBuffer}\` with no count after it: a run of buffers is followed by one \`u64\`, the count of elements C may touch in each`
    )
  }
  checkCountedBuffers(ctx, sig, decl, name)
  if (ctx.table.stripNull(sig.returnType) === T_STRING) {
    // S3.2: C's `const char *`, copied into the arena at the call
    // (`docs/wp27-ffi.md` §8d), so the string is the program's from then on
    // and C keeps its own. `string | null` answers `null` for `NULL`, and a
    // `string` panics on one (`ffi-null`).
    return
  }
  if (ctx.table.isOpaque(ctx.table.stripNull(sig.returnType))) {
    // WP66 S3: an opaque class is C's own pointer, handed out as a `CPtr` is,
    // and `Name | null` answers `null` for `NULL` the way `CPtr | null` does.
    return
  }
  if (sig.byValueResult) {
    return
  }
  if (layoutClass(ctx.program, ctx.table, ctx.table.stripNull(sig.returnType)) !== null) {
    // S4.1: the bare class is a pointer into memory C owns, which has no owner
    // on this side; S4.2's `readStruct` copies one out of a `CPtr`, and WP99
    // S5's `ByValue<T>` names a struct C returns by value.
    ctx.error(
      decl.children[2],
      `\`declare function ${name}\` returns the \`declare class\` ${ctx.table.typeName(sig.returnType)}, and C keeps the memory behind a pointer it returns: write \`ByValue<${ctx.table.typeName(ctx.table.stripNull(sig.returnType))}>\` for a C function that returns the struct itself, or take a \`${ctx.table.typeName(ctx.table.stripNull(sig.returnType))}\` parameter for C to fill`
    )
  } else if (ctx.table.isRanged(sig.returnType)) {
    refuseForeignRange(ctx, decl.children[2], name, "returns", sig.returnType)
  } else if (!isForeignType(ctx.table, sig.returnType)) {
    const spelled = ctx.table.typeName(sig.returnType)
    ctx.error(
      decl.children[2],
      `\`declare function ${name}\` returns ${spelled}, and a declared C function returns a scalar, a \`CPtr\` or a \`string\` it copies from a \`const char *\``
    )
  }
}

/**
 * WP89 S2: parameter `i` of `declare function name` is a buffer whose element
 * is not `elem`, the element of the buffer `first` that opened its run. One
 * count in elements cannot bound both, so the run is refused rather than the
 * count read in the first one's units. Reported at that parameter, found in
 * the declaration's list by name, or at the declaration when none answers.
 * Its own function for the reason `refuseUnknownCount` is.
 */
const refuseMixedRun = (
  ctx: CheckContext,
  sig: FunctionSig,
  decl: Node,
  name: string,
  i: i32,
  first: string,
  elem: i32
): void => {
  let at = decl
  for (const param of decl.children[1].children) {
    if (param.children[0].text === sig.paramNames[i]) {
      at = param
      break
    }
  }
  ctx.error(
    at,
    `Parameter \`${sig.paramNames[i]}\` of \`declare function ${name}\` is ${ctx.table.typeName(sig.paramTypes[i])} in a run that \`${first}\` opened as ${ctx.table.typeName(elem)}[]: the one count after a run is in elements, so every buffer of a run has the same element type; close the run with its count first`
  )
}

/**
 * WP99 S5: holds a second declaration of one C function to the first on what
 * crosses by value. `src/driver/compilation.ts` compares the types, which are
 * the same `T` whether C takes the struct or a pointer to it, so a pair that
 * differs only here would link and pass one of the two wrongly.
 */
const agreeByValue = (ctx: CheckContext, sig: FunctionSig, at: Node): void => {
  const shape = byValueShape(sig)
  const table = ctx.table
  const seen = table.byValueFunctions.get(sig.name, -1)
  if (seen < 0 || seen >= table.byValueShapes.length) {
    table.byValueFunctions.set(sig.name, table.byValueShapes.length)
    table.byValueShapes.push(shape)
  } else if (table.byValueShapes[seen] !== shape) {
    ctx.error(
      at,
      `C function \`${sig.name}\` passes ${shape} by value here and ${table.byValueShapes[seen]} in another declaration; C has one namespace, so every \`declare function\` of one name must agree on its parameter and return types`
    )
  }
}

/** What `sig` passes by value, for `agreeByValue`'s message: `parameter 1, the result`, or `nothing`. */
const byValueShape = (sig: FunctionSig): string => {
  const parts: string[] = []
  for (const index of sig.byValueParams) {
    parts.push(`parameter ${index + 1}`)
  }
  if (sig.byValueResult) {
    parts.push("the result")
  }
  return parts.length === 0 ? "nothing" : parts.join(", ")
}

/** The type name a buffer's count is named with (WP66 S5). */
const COUNTED_BY: string = "CountedBy"

/** `CountedBy` on a parameter of a function this program defines. */
const COUNTED_BY_PLACE_MESSAGE: string =
  "`CountedBy` names the count of a buffer lent to C, so it is written only on a parameter of a `declare function`"

/** `CountedBy` with other than a buffer and a string literal. */
const COUNTED_BY_FORM_MESSAGE: string =
  '`CountedBy` takes a buffer of `u8`, `u16`, `u32`, `i32` or `f32`, readonly or not, and the name of its count parameter as a string literal, e.g. `CountedBy<u8[], "len">`'

/**
 * WP66 S5: each `CountedBy<u8[], "n">` names a parameter `n` of the same
 * declaration that is the buffer's element count (WP89 S2: bytes for a
 * `u8[]`, `f32`s for an `f32[]`): `u8`, `u16`, `u32` or `u64`,
 * or an out class holding one (`foreignCountWidth`), which C reads through
 * its pointer. The call holds the count to the buffer's length as WP53 holds
 * a positional `u64` (`emitForeignBuffers` in `src/codegen/strings.ts`).
 */
const checkCountedBuffers = (ctx: CheckContext, sig: FunctionSig, decl: Node, name: string): void => {
  let k = 0
  while (k < sig.countedBuffers.length) {
    const count = sig.paramNames.indexOf(sig.countedNames[k])
    if (count < 0) {
      refuseUnknownCount(ctx, sig, decl, name, k)
    } else if (foreignCountWidth(ctx.program, ctx.table, sig.paramTypes[count]) < 0) {
      refuseCountWidth(ctx, sig, decl, name, k, count)
    }
    k = k + 1
  }
}

/**
 * The `k`th `CountedBy` of `declare function name` names no parameter. Its
 * own function, so the message's strings are released when it returns rather
 * than kept for every pass of `checkCountedBuffers`' loop (NL9011).
 */
const refuseUnknownCount = (ctx: CheckContext, sig: FunctionSig, decl: Node, name: string, k: i32): void => {
  ctx.error(
    decl,
    `\`declare function ${name}\` counts the buffer \`${sig.paramNames[sig.countedBuffers[k]]}\` by \`${sig.countedNames[k]}\`, which is not one of its parameters`
  )
}

/**
 * The `k`th `CountedBy` of `declare function name` names parameter `count`,
 * which is no unsigned scalar and no out class holding one. Its own function
 * for the reason `refuseUnknownCount` is.
 */
const refuseCountWidth = (
  ctx: CheckContext,
  sig: FunctionSig,
  decl: Node,
  name: string,
  k: i32,
  count: i32
): void => {
  ctx.error(
    decl,
    `Parameter \`${sig.paramNames[count]}\` of \`declare function ${name}\` is ${ctx.table.typeName(sig.paramTypes[count])}, and the count \`${sig.paramNames[sig.countedBuffers[k]]}\` names is a \`u8\`, \`u16\`, \`u32\` or \`u64\`, or a \`declare class\` whose one field is one`
  )
}

/**
 * A ranged integer in a `declare function` (WP31 §9). The C side never
 * promised the range, so writing it would be a claim this compiler cannot
 * check on the way in and would trust on the way out — the objection
 * `docs/wp27-ffi.md` makes to every attribute on a foreign callee. `i32` is the
 * spelling, and the value enters a range with a check once it is back.
 */
const refuseForeignRange = (ctx: CheckContext, at: Node, name: string, what: string, type: i32): void => {
  ctx.error(
    at,
    `\`declare function ${name}\` ${what} ${ctx.table.typeName(type)}, and a range is a promise the C side never made: declare it \`i32\``
  )
}

/**
 * The entry module's `export function main`, renamed to `@nish_main` so the
 * emitter's C-ABI wrapper can own `@main`. The wrapper hands an `i32` to the
 * OS, so `main` returns `void` or an `i32`-lowered number.
 */
export const markEntryMain = (ctx: CheckContext, sig: FunctionSig): void => {
  if (sig.paramTypes.length > 0) {
    // Against the first parameter, as stage0 hands `sig.decl.parameters[0]` to
    // the error (`markEntryMain` in stage0's `src/checker/declarations.ts`), not against
    // the whole declaration.
    ctx.error(
      sig.decl.children[1].children[0],
      "`main` cannot take parameters (command-line arguments are not supported yet)"
    )
  }
  if (sig.returnType !== T_VOID && sig.returnType !== T_I32 && sig.returnType !== T_ERROR) {
    const spelled = ctx.table.typeName(sig.returnType)
    const hint =
      ctx.table.typeName(sig.returnType) === "f64" ? "; under --number-mode f64 declare `main(): i32`" : ""
    ctx.error(
      sig.decl.children[2],
      `\`main\` must return void or an i32 number (the process exit code), not ${spelled}${hint}`
    )
  }
  if (ctx.errored) {
    // A rejected `main` is not the entry's `main`: stage0 throws from here and
    // never records it, so a *second* module declaring one is not yet a second
    // (`tests/link/main_in_import` in f64 mode reported both there and one
    // here).
    return
  }
  sig.name = ENTRY_MAIN_SYMBOL
  ctx.program.entryMain = sig
}

/**
 * The fix for `import type { T } from "./m"` (NL2243): delete the `type`, and
 * the blanks after it, so the names are imported as values are. What is
 * imported is the same declarations under the same names, and a name used
 * only as a type reads the same either way, to this compiler and to
 * TypeScript. Empty, so no fix, unless the import is a braces list and nothing
 * else: without `type`, `import type T from` is a default import and
 * `import type * as m from` a namespace one, each refused in its turn.
 */
const typeOnlyImportFix = (ctx: CheckContext, decl: Node, defaultName: Node | null): Edit[] => {
  const edits: Edit[] = []
  const text = ctx.source.text
  if (
    decl.children[0].kind !== NodeKind.List ||
    defaultName !== null ||
    text.substring(decl.start, decl.start + 6) !== "import"
  ) {
    return edits
  }
  const scan = new Lexer(text)
  scan.pos = decl.start + 6
  scan.skipTrivia()
  const at = scan.pos
  if (text.substring(at, at + 4) !== "type") {
    return edits
  }
  edits.push(ctx.edit(at, skipBlanks(text, at + 4), ""))
  return edits
}

/**
 * One binding per name in an `import`. Every form but `import { a, b as c }
 * from "..."` is refused first, once, in the order stage0 asked and the source
 * writes them — `export import` (NL2226), a specifier that is not a string literal (NL2212), the
 * specifier rule, a side-effect import (NL2033), `import type` (NL2243), a
 * default import (NL2190), a namespace import (NL2119), and then per name a
 * type-only one (NL2243) or `default as x`, which is the default import by
 * another spelling — so a refused import binds nothing and loads nothing.
 */
export const collectImports = (ctx: CheckContext, decl: Node): void => {
  if (isExported(decl)) {
    refuseTopLevelForm(ctx, decl)
    return
  }
  if ((decl.flags & FLAG_COMPUTED) !== 0) {
    ctx.error(decl, "Import specifier must be a string literal")
    return
  }
  const specifier = decl.text
  // Four forms are legal. `nish:` names a builtin and resolves to no file, so
  // it is let through here and validated in pass 1b, where an unknown one reads
  // as a bad module instead of a missing file; `nish/` names a standard-library
  // module, which is ordinary source resolved from beside the compiler; `./x`
  // and `../x` name a file; and since WP21 S2 a package name resolves through
  // `node_modules` and the `nish` export condition (wp21 §5b). What is left is
  // a specifier that is none of them — an absolute path, a URL scheme, a scope
  // with no package after it — and the message lists the four rather than
  // naming the one thing it refused, because the mistake is almost always a
  // form the reader thought was legal.
  if (
    !isNishSpecifier(specifier) &&
    !specifier.startsWith(STD_PREFIX) &&
    !specifier.startsWith("./") &&
    !specifier.startsWith("../") &&
    parseBareSpecifier(specifier) === null
  ) {
    ctx.errorAtSpecifier(
      decl,
      `Import specifier \`${specifier}\` must be relative (\`./x\`, \`../x\`), a package name (\`hash\`, \`@scope/hash\`), or one of ${nishModuleNames()} and ${STD_PREFIX}<module>`
    )
    return
  }
  const specs = decl.children[0]
  const defaultName: Node | null = decl.children.length > 1 ? decl.children[1] : null
  if (specs.kind === NodeKind.Empty && defaultName === null) {
    ctx.error(
      decl,
      `Side-effect imports (\`import "${specifier}"\`) are not supported; modules have no top-level code`
    )
    return
  }
  if ((decl.flags & FLAG_TYPE_ONLY) !== 0) {
    ctx.errorFix(decl, "Type-only imports are not supported", typeOnlyImportFix(ctx, decl, defaultName))
    return
  }
  if (defaultName !== null) {
    refuseDefaultImport(ctx, defaultName, defaultName.text, specifier)
    return
  }
  if (specs.kind === NodeKind.Ident) {
    ctx.error(
      specs,
      `Namespace imports (\`import * as ${specs.text}\`) are not supported; import functions by name`
    )
    return
  }
  if (specs.kind !== NodeKind.List || specs.children.length === 0) {
    ctx.error(decl, "Empty import list")
    return
  }
  for (const spec of specs.children) {
    if ((spec.flags & FLAG_TYPE_ONLY) !== 0) {
      ctx.error(spec, "Type-only imports are not supported")
      return
    }
    if (spec.children[0].kind === NodeKind.Ident && spec.children[0].text === "default") {
      refuseDefaultImport(ctx, spec, spec.text, specifier)
      return
    }
  }
  if (specifier === DYN_SPECIFIER) {
    ctx.program.importsDyn = true
    ctx.table.hasDyn = true
  }
  const pageOffWasm = ctx.pageModule && !ctx.wasmFreestanding && specifier === unsafeModule()
  for (const spec of specs.children) {
    const importedName = spec.children[0].text
    // A call is refused where the target is wasm32. An `--emit-dts` compile
    // with no `--target` emits for the host, so only its import says it here,
    // before `scripts/build.sh` meets a slot no page's runtime defines.
    if (pageOffWasm && importedName === "cErrno") {
      ctx.error(spec, "`cErrno` reaches the operating system, and a wasm32 build has none to reach")
    }
    ctx.program.imports.push(new ImportBinding(specifier, importedName, spec.text, spec, decl))
    // An imported name may be written as a type before pass 1b can say what
    // it is; `resolveType` resolves it provisionally and binding rejects the
    // ones that turn out to be functions or constants.
    ctx.program.typeNames.add(spec.text)
  }
}

/** A default import, `import d from` or `import { default as d } from`, naming the spelling that works (NL2190). */
const refuseDefaultImport = (ctx: CheckContext, at: Node, name: string, specifier: string): void => {
  ctx.error(at, `Default imports are not supported; use \`import { ${name} } from "${specifier}"\``)
}

/**
 * Refuses the `CPtr` parameters `collectParams` held back, on every function
 * of the module being checked that no call of a `declare function` registered
 * as a C callback (WP66 S6). It runs once every instantiation is checked,
 * because a function given to a function parameter is registered by the
 * instantiation that passes it on, which another module may declare.
 */
export const reportCPtrParams = (ctx: CheckContext): void => {
  const sigs = ctx.program.cptrParamSigs
  for (let i = 0; i < sigs.length; i++) {
    if (!sigs[i].callback && sigs[i].definedIn(ctx.program.source)) {
      rejectForeignPointer(
        ctx,
        T_CPTR,
        "a parameter of a function this program defines",
        ctx.program.cptrParamNodes[i]
      )
    }
  }
}
