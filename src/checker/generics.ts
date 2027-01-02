// WP18: generics by monomorphisation, for stage1 (stage0's `src/checker/generics.ts`).
//
// A generic function is a *template*: its body is never checked and never
// emitted. Every call the checker resolves picks a tuple of concrete type
// arguments, and the pair (template, tuple) names one ordinary function —
// `identity$i32` — whose signature, body, side tables, attribute facts and IR
// are indistinguishable from the monomorphic twin somebody would have written
// by hand.
//
// Three things here are worth reading before the code, and they are the same
// three stage0's header names, because the two are one compiler:
//
//   - **A type parameter is never a type.** The template's annotations stay as
//     syntax and are resolved once per instantiation with `T` bound in
//     `ctx.typeBindings`, which `resolveReference` consults — so the
//     `TypeTable` never holds a type variable and no pass below the signature
//     level has one to handle.
//   - **One AST, N type assignments.** `identity`'s `return x;` is one node
//     with two types, so each instantiation owns a copy of the node-keyed side
//     tables and every pass that walks a body installs them first
//     (`CheckedProgram.enterInstance`).
//   - **Termination is a rule, not a number.** An instantiation that asks for
//     one of the same template whose type argument strictly *contains* its own
//     is the shape that cannot terminate (`grow<T>` asking for `grow<T[]>`),
//     and it is refused by name. The caps are the backstop for anything the
//     rule does not see, and they say they are a limit rather than a rule.

import { isNishSourceModule } from "./nish-modules"
import { isCReservedSymbol } from "../capabilities/c-symbols"
import { jsonRefusal, jsonRouteCallees, jsonRouteOf, jsonRouteRole } from "../features/json/typed"
import { refuseUnawaitedCall } from "../features/async/check"
import {
  ASYNC_RETURN_MESSAGE,
  namesRegion,
  isGenericAlias,
  promiseArgument,
  resolveType,
} from "./annotations"
import { LANGUAGE } from "../driver/branding"
import { rejectStored } from "../features/dyn/refuse"
import { rejectForeignPointer } from "./annotations"
import { rejectHandleArgument } from "../features/handles/handles"
import { CheckContext } from "./context"
import { Edit, SourceFile } from "../diagnostics/diagnostics"
import { checkSignatureBody } from "./checker"
import { collectFunctionSignature, fitTemplateArguments } from "./declarations"
import { internalErrorFor } from "../support/ice"
import {
  checkExpression,
  enterMember,
  linkedParent,
  recordCoercion,
  recordMemberEntry,
  recordRangeEntry,
  WANT_RANGE,
} from "./expressions"
import { unwrapParens } from "../codegen/util"
import {
  annotationName,
  annotationSpelling,
  peelSpelling,
  spellAnnotation,
  typedArraySpelling,
} from "./arrays"
import { isWithRecordTemplate } from "../features/shm-window/window"
import { StringMap, StringSet } from "../support/map"
import { moduleSymbolQualifier } from "../driver/packages"
import {
  CAPTURE_CALL,
  CAPTURE_NONE,
  CAPTURE_PARALLEL,
  CAPTURE_TASK,
  CAPTURE_REGION,
  CAPTURE_VALUE,
  assignsName,
  capturesNothing,
  callLetCaptureMessage,
  callThisCaptureMessage,
  captureTypeMessage,
  capturesOf,
  functionParamCaptureMessage,
  isParallelEntry,
  isSpawnTemplate,
  isVoidSpawnTemplate,
  letCaptureEdits,
  letCaptureMessage,
  nestedCaptureMessage,
  parallelRole,
  recordParallelCall,
  reduceElementMessage,
  taskLetCaptureMessage,
  taskThisCaptureMessage,
  thisCaptureMessage,
  valueLetCaptureMessage,
  valueThisCaptureMessage,
} from "../features/parallel/parallel"
import { isRegionRunner, isRunnerRole, regionRoleOf } from "../features/region/check"
import { recordRegionCall } from "../features/region/rules"
import {
  isExposeTemplate,
  isSecretPayload,
  isSecretTemplate,
  recordExposeCall,
  SecretCall,
  secretArgumentRefusal,
  secretArgumentShapeMessage,
  secretRoleOf,
  secretShapeMessage,
} from "../features/secret/secret"
import {
  collectMethodSignature,
  collectStructMembers,
  noteStructTypes,
  referencedStructTypes,
  rejectOpaque,
} from "./structs"
import { FLAG_ASYNC, FLAG_FOREIGN, isGatheredRest, Node, NodeKind } from "../syntax/nodes"
import {
  AliasInfo,
  CheckedProgram,
  ConstraintList,
  DeferredConstraint,
  DeferredInstance,
  FunctionBindings,
  FunctionSig,
  ImportBinding,
  Instantiation,
  JSON_NONE,
  MapCall,
  PAR_FROM,
  PAR_MAP,
  PAR_MAP_NEW,
  PAR_NONE,
  PAR_REDUCE,
  PAR_SPAWN,
  ROLE_FUNCTION,
  STRUCT_CLASS,
  STRUCT_INTERFACE,
  StructInfo,
  StructInstantiation,
  StructTemplateInfo,
  TemplateInfo,
} from "./program"
import { ParentTable } from "../syntax/parents"
import { arrayMethodOfLocal, isArrayModule, rewrittenArrayMethod } from "./std-modules"
import { Local, STORAGE_PARAM, Scope, TypeOrigin, unknownOrigin } from "./symbols"
import {
  intBits,
  isNumeric,
  K_ARRAY,
  K_NULLABLE,
  K_RESULT,
  K_STRUCT,
  R_UNKNOWN,
  T_BOOL,
  T_ERROR,
  T_F32,
  T_F64,
  T_I64,
  T_STRING,
  T_VOID,
  TypeTable,
} from "./types"

/**
 * WP32: whether `template` is the global `Map` or `Set`, the two classes
 * `std/collections.ts` declares (docs/wp32-map.md §4.2). A program's own `Map`
 * is an ordinary class and none of the rules about the global apply to it.
 */
export const isCollectionTemplate = (template: StructTemplateInfo): boolean =>
  template.home.program.isCollections() && (template.sourceName === "Map" || template.sourceName === "Set")

/**
 * WP32: why `args` cannot instantiate the global `Map` or `Set`, or `""`
 * (docs/wp32-map.md §5.1). A key is hashed and compared by value, or by
 * identity for a class instance, so it is a string, a number of any width, a
 * boolean, an enum or a class; an interface is stored inline and has no
 * identity, and an array, a nullable type and a `Result` wait for a program
 * that needs one. A value is stored as it is, so it is anything but `void` and
 * an interface, whose record would be copied in rather than shared. A function
 * reference, or an array or nullable of one, is a value like any other: the
 * reference pass tracks it as the element place of its type (WP51 stage 2).
 * As a key it fails the key rule.
 */
const collectionArgumentRefusal = (ctx: CheckContext, template: StructTemplateInfo, args: i32[]): string => {
  if (args.length !== template.typeParams.length || args.length === 0) {
    return ""
  }
  const table = ctx.table
  const shown = instanceDisplayName(table, template.sourceName, args)
  const key = args[0]
  if (key !== T_ERROR && !isCollectionKey(ctx, key)) {
    return (
      `\`${table.typeName(key)}\` cannot be the key type of \`${shown}\`: a key is hashed and compared by value, or by identity for a class instance, ` +
      "so it is a string, a number of any width, a boolean, an enum or a class, and not an interface, an array, a nullable type or a `Result`"
    )
  }
  if (args.length < 2) {
    return ""
  }
  const value = args[1]
  if (value === T_VOID || isInterfaceType(ctx, value)) {
    return (
      `\`${table.typeName(value)}\` cannot be the value type of \`${shown}\`: a value is stored in the table as it is, ` +
      "so it may not be `void`, nor an interface, whose record would be copied in rather than shared (use a class)"
    )
  }
  return ""
}

/** A key type of §5.1: a string, a scalar, an enum or its member type, or a class held by identity. */
export const isCollectionKey = (ctx: CheckContext, type: i32): boolean => {
  const table = ctx.table
  if (
    type === T_STRING ||
    type === T_BOOL ||
    type === T_F32 ||
    type === T_F64 ||
    intBits(type) > 0 ||
    table.enumBase(type) >= 0
  ) {
    return true
  }
  if (!table.isStruct(type)) {
    return false
  }
  const info = ctx.program.structByType(type)
  return info !== null && info.kind === STRUCT_CLASS
}

/** Whether `type` is an interface: a record stored inline wherever it is held. */
const isInterfaceType = (ctx: CheckContext, type: i32): boolean => {
  if (!ctx.table.isStruct(type)) {
    return false
  }
  const info = ctx.program.structByType(type)
  return info !== null && info.kind !== STRUCT_CLASS
}

/**
 * WP32: the `MapCall` role of an instantiation of `template`: `hashKey`,
 * `sameKey` and `storedKey` in `std/collections.ts`, and `reserve` and
 * `getOrInsert` in `std/map.ts`, are lowered in place by the emitter
 * (`src/features/collections/emit.ts`), and every other template is what it says.
 */
const mapIntrinsicRole = (template: TemplateInfo): MapCall => {
  if (template.owner === null && template.home.program.isMapExtras()) {
    // WP32 S5: `nish/map`'s two, whose bodies are what Node runs (§9.2).
    if (template.sourceName === "reserve") {
      return MapCall.Reserve
    }
    return template.sourceName === "getOrInsert" ? MapCall.GetOrInsert : MapCall.None
  }
  if (template.owner !== null || !template.home.program.isCollections()) {
    return MapCall.None
  }
  if (template.sourceName === "hashKey") {
    return MapCall.HashKey
  }
  if (template.sourceName === "storedKey") {
    return MapCall.StoredKey
  }
  return template.sourceName === "sameKey" ? MapCall.SameKey : MapCall.None
}

/** Whether an instantiated struct is an instance of the global `Map`, rather than of `Set` or of anything else. */
export const isMapOwner = (info: StructInfo): boolean => {
  const instance = info.instance
  return instance !== null && instance.template.sourceName === "Map"
}

/** The same question about an instantiated struct: `Map$str$i32` is one, and so is `Set$i32`. */
export const isCollectionStruct = (info: StructInfo): boolean => {
  const instance = info.instance
  return instance !== null && isCollectionTemplate(instance.template)
}

/**
 * This compiler's instantiation limits. They are a backstop for a program that
 * asks for an absurd number of specialisations without tripping the termination
 * rule, not a statement about the language, and the diagnostic says so.
 */
const MAX_INSTANTIATIONS_PER_TEMPLATE: i32 = 256
const MAX_INSTANTIATIONS: i32 = 4096

/** The ancestor a request grows out of, and which of its type arguments grew. */
class Expansion {
  ancestor: Instantiation
  index: i32

  constructor(ancestor: Instantiation, index: i32) {
    this.ancestor = ancestor
    this.index = index
  }
}

/** The same pair for the struct half of the rule (WP18 G5). */
class StructExpansion {
  ancestor: StructInstantiation
  index: i32

  constructor(ancestor: StructInstantiation, index: i32) {
    this.ancestor = ancestor
    this.index = index
  }
}

/** The type parameter list of a `NodeKind.FunctionDecl`: its fifth child (WP18). */
const typeParameterList = (decl: Node): Node =>
  decl.children.length > 4 ? decl.children[4] : decl.children[0]

/**
 * The type parameter list of a `NodeKind.Class` (fifth child) or a `NodeKind.Interface`
 * (third), both appended by WP18 G5 so the children that were there keep their
 * positions. The guard is the same one `typeParameterList` carries: a node
 * built before the list existed answers with something harmless rather than
 * reading past its own children.
 */
const structTypeParameterList = (decl: Node): Node => {
  const at = decl.kind === NodeKind.Class ? 4 : 2
  return decl.children.length > at ? decl.children[at] : decl.children[0]
}

/** Whether a class or interface declaration carries `<T, ...>`. */
export const isGenericStruct = (decl: Node): boolean => {
  const list = structTypeParameterList(decl)
  return list.kind === NodeKind.List && list.children.length > 0
}

/** A struct template's declared type parameter names, in order. */
export const collectStructTypeParamNames = (decl: Node): string[] => {
  const names: string[] = []
  for (const node of structTypeParameterList(decl).children) {
    if (node.kind === NodeKind.Ident) {
      names.push(node.text)
    }
  }
  return names
}

/** Whether a function declaration carries `<T, ...>`. */
export const isGenericFunction = (decl: Node): boolean => {
  const list = typeParameterList(decl)
  return list.kind === NodeKind.List && list.children.length > 0
}

/**
 * The LLVM symbol for one instantiation: the template's name, then `$` and the
 * mangling of each type argument in order (`docs/wp18-generics.md` §3c). The
 * mangling is prefix-coded, so the arguments are self-delimiting and the whole
 * name splits again at the first `$` — which is why `$` may not appear in a
 * declared name. The base is the template's own symbol (`templateSymbol`), so
 * a private template WP57 S1 qualified carries its `$.` too (`helper$.id$i32`);
 * the base symbols are already distinct, so the instances are as well.
 */
const instanceSymbol = (table: TypeTable, base: string, args: i32[]): string => {
  let out = base
  for (const arg of args) {
    out = `${out}$${table.mangle(arg)}`
  }
  return out
}

/** Whether `sig` is a free function `source` defines: no member, instantiation, import or `declare function`. */
const definesFree = (sig: FunctionSig, source: SourceFile): boolean =>
  sig.owner === null && sig.instance === null && !sig.foreign() && sig.definedIn(source)

/**
 * The names the modules of `peers` declare more than one free function or
 * function template by, whatever their packages. A private name outside it
 * clashes with nothing but the entry wrapper, so `qualifiesClashing` asks each
 * module only about a name inside it: asking every module about every private
 * name costs the product of the two.
 */
export const sharedFunctionNames = (peers: CheckContext[]): StringSet => {
  const seen = new StringSet()
  const shared = new StringSet()
  for (const peer of peers) {
    for (const sig of peer.program.functions) {
      if (definesFree(sig, peer.source) && !seen.add(sig.sourceName)) {
        shared.add(sig.sourceName)
      }
    }
    for (const template of peer.program.templateList) {
      if (template.owner === null && !seen.add(template.sourceName)) {
        shared.add(template.sourceName)
      }
    }
  }
  return shared
}

/**
 * Whether the free function or function template `name` that `home` declares
 * takes a module-qualified symbol (WP57 S1, `docs/wp57-module-scoped-names.md`
 * §4): it is private, the build keeps `--strict-exports`, and another free
 * function or template of its package -- or, for a `main` outside the entry,
 * the entry wrapper `@main` -- would take the same bare symbol. Every private
 * party to such a clash is qualified and an exported one keeps its name, so an
 * exported symbol never moves.
 *
 * Decided from source names and each module's own lookups, which renaming a
 * signature leaves alone, so `Compilation.qualifyClashingSymbols` (which
 * renames the functions before imports are bound) and `instantiate` (which
 * names a template's instantiations whenever pass 2 or 3 asks for one) reach
 * one answer. `peers` is every module, entry first; empty, nothing qualifies.
 */
export const qualifiesClashing = (
  peers: CheckContext[],
  home: CheckContext,
  name: string,
  exported: boolean
): boolean => {
  if (exported || !home.strictExports || peers.length === 0) {
    return false
  }
  const entry = peers[0]
  if (home === entry && name === "main") {
    return false
  }
  // The entry wrapper is a party to `main` that no module declares.
  if (name !== "main" && !home.sharedNames.has(name)) {
    return false
  }
  const prefix = home.program.symbolPrefix
  let parties = 0
  if (name === "main" && prefix.length === 0 && entry.program.entryMain !== null) {
    parties = 1
  }
  for (const peer of peers) {
    if (peer.program.symbolPrefix !== prefix) {
      continue
    }
    const sig = peer.signature(name)
    if (sig !== null && definesFree(sig, peer.source) && !(peer === entry && name === "main")) {
      parties = parties + 1
    }
    const template = peer.template(name)
    if (template !== null && template.owner === null && template.origin === peer.source) {
      parties = parties + 1
    }
  }
  return parties > 1
}

/**
 * The symbol a free function template's instantiations build on: its
 * package's prefix and name, `pkg.identity`, or with its module's qualifier
 * between them when `qualifiesClashing` says so, `pkg.lib_util$.identity`.
 */
export const templateSymbol = (peers: CheckContext[], template: TemplateInfo): string => {
  const home = template.home
  const prefix = home.program.symbolPrefix
  if (!qualifiesClashing(peers, home, template.sourceName, template.exported)) {
    return `${prefix}${template.sourceName}`
  }
  const qualifier = moduleSymbolQualifier(home.source.path, peers[0].source.path)
  return `${prefix}${qualifier}$.${template.sourceName}`
}

/** `identity<i32>`: the source spelling, for diagnostics and the dump. It is kept, so it names no module. */
const instanceDisplayName = (table: TypeTable, base: string, args: i32[]): string => {
  let out = ""
  let i = 0
  while (i < args.length) {
    out = i === 0 ? table.plainTypeName(args[i]) : `${out}, ${table.plainTypeName(args[i])}`
    i = i + 1
  }
  return `${base}<${out}>`
}

/**
 * The struct id of one class instantiation, with its source spelling recorded
 * beside it (WP18 §6.7): `Box$i32` to LLVM, `Box<i32>` to `typeName`. `symbol`
 * is the template's symbol and `base` its source name (WP57 S3d). Every
 * place that mints an instantiated struct id goes through here, so the id never
 * exists without its display name.
 */
const instanceStructType = (table: TypeTable, symbol: string, base: string, args: i32[]): i32 => {
  const type = table.structOf(instanceSymbol(table, symbol, args))
  table.setDisplayName(type, instanceDisplayName(table, base, args))
  table.setStructArgs(type, args)
  table.manglesSource = true
  const source = instanceSymbol(table, base, args)
  table.manglesSource = false
  table.setSourceName(type, source)
  return type
}

/**
 * The canonical form of an inferred type argument: a `Result` narrowed to one
 * arm is the same type as the un-narrowed one, and the mangling already ignores
 * the proof, so the tuple has to as well or two ids would ask for one symbol.
 */
const canonicalArgument = (table: TypeTable, type: i32): i32 =>
  table.isResult(type) ? table.withState(type, R_UNKNOWN) : type

/**
 * Whether `inner` occurs as a subterm of `outer`. The termination rule is
 * stated over this: an instantiation that asks for one of the same template
 * with an argument that *contains* its own has put that argument under a type
 * constructor, and the chain it starts has no end.
 */
const containsType = (ctx: CheckContext, inner: i32, outer: i32): boolean => {
  if (inner === outer) {
    return true
  }
  const table = ctx.table
  const kind = table.kindOf(outer)
  if (kind === K_ARRAY || kind === K_NULLABLE) {
    return containsType(ctx, inner, table.refOf(outer))
  }
  if (kind === K_RESULT) {
    return containsType(ctx, inner, table.okOf(outer)) || containsType(ctx, inner, table.errOf(outer))
  }
  if (kind === K_STRUCT) {
    // An instantiated class is an ordinary struct and carries no arguments of
    // its own, so they are read back out of the instantiation its mangled name
    // belongs to. Without this, `grow<T>` asking for `grow<Box<T>>` would look
    // like a request for an unrelated named type and would not terminate.
    const instance = ctx.program.structArguments(outer)
    if (instance !== null) {
      for (const arg of instance.typeArgs) {
        if (containsType(ctx, inner, arg)) {
          return true
        }
      }
    }
  }
  return false
}

/**
 * Which type argument of `previous` this request puts under a type constructor,
 * or -1 when none of them grew. Shared by the function and the struct halves of
 * the rule, because both say the same thing about the same tuples.
 */
const growingArgument = (ctx: CheckContext, previous: i32[], args: i32[]): i32 => {
  let i = 0
  while (i < args.length && i < previous.length) {
    if (previous[i] !== args[i] && containsType(ctx, previous[i], args[i])) {
      return i
    }
    i = i + 1
  }
  return -1
}

/**
 * `growingArgument` with `chainArguments(template, previous)` as the earlier
 * tuple, read in place rather than built: the receiver's type arguments, then
 * `previous`. `expandingAncestor` asks it once per link of a chain no count
 * bounds, so a tuple built per link would pile up until its caller returns.
 */
const growingChainArgument = (
  ctx: CheckContext,
  template: TemplateInfo,
  previous: i32[],
  args: i32[]
): i32 => {
  let i = 0
  const receiver = receiverOf(template)
  if (receiver !== null) {
    for (const before of receiver.typeArgs) {
      if (i >= args.length) {
        return -1
      }
      if (before !== args[i] && containsType(ctx, before, args[i])) {
        return i
      }
      i = i + 1
    }
  }
  for (const before of previous) {
    if (i >= args.length) {
      return -1
    }
    if (before !== args[i] && containsType(ctx, before, args[i])) {
      return i
    }
    i = i + 1
  }
  return -1
}

/**
 * The ancestor instantiation of the same template whose type arguments this
 * request grows, or `null` when the request is finite by §4's rule.
 *
 * Walking the whole chain rather than only the immediate parent is what covers
 * mutual recursion: `f<T>` asking for `g<T>` asking for `f<T[]>` expands, and
 * neither of its two edges does so on its own.
 */
const expandingAncestor = (
  ctx: CheckContext,
  from: Instantiation | null,
  template: TemplateInfo,
  args: i32[]
): Expansion | null => {
  const wanted = chainArguments(template, args)
  let at = from
  while (at !== null) {
    // A member of an instantiated class carries no function template, so the
    // narrowing is also the test that this link of the chain is one of ours.
    //
    // WP18 G8: "ours" is the same *declaration*, not the same template object.
    // A generic method is minted once per receiver, so a chain that changes
    // the receiver as it recurses (`Box<T>`'s `m<U>` asking for
    // `Box<U>.m<U[]>`) meets a different template at every step; comparing the
    // declaration and the receiver's arguments followed by the method's is
    // what sees it grow. For a function the two tests are one, because a
    // function template is one object per declaration.
    const owner = at.template
    if (owner !== null && owner.decl === template.decl) {
      const index = growingChainArgument(ctx, owner, at.typeArgs, wanted)
      if (index >= 0) {
        return new Expansion(at, index)
      }
    }
    at = at.from
  }
  return null
}

/**
 * The tuple the termination rule compares for one request of `template` at
 * `args`: `args` for a generic function, and for a generic method the
 * receiver's type arguments followed by the method's (WP18 G8), because the
 * receiver is part of what an instantiation of a method is.
 */
const chainArguments = (template: TemplateInfo, args: i32[]): i32[] => {
  const receiver = receiverOf(template)
  if (receiver === null) {
    return args
  }
  const out: i32[] = []
  for (const arg of receiver.typeArgs) {
    out.push(arg)
  }
  for (const arg of args) {
    out.push(arg)
  }
  return out
}

/**
 * The instantiated class a generic method's receiver is (WP18 G8), whose
 * parameters are bound in the method's body; `null` for a function and for a
 * method of a declared class.
 */
const receiverOf = (template: TemplateInfo): StructInstantiation | null => {
  const owner = template.owner
  return owner === null ? null : owner.instance
}

/** The type parameter names `chainArguments` lines up with, in the same order. */
const chainParameters = (template: TemplateInfo): string[] => {
  const receiver = receiverOf(template)
  if (receiver === null) {
    return template.typeParams
  }
  const out: string[] = []
  for (const name of receiver.template.typeParams) {
    out.push(name)
  }
  for (const name of template.typeParams) {
    out.push(name)
  }
  return out
}

/**
 * The struct half of the same rule (WP18 G5). A field's type is resolved while
 * the struct is being collected rather than while a body runs, so the chain
 * this walks is the one `ctx.currentStructInstance` maintains: the struct whose
 * members are being collected, or the struct whose method body is being
 * checked. `class Nest<T> { inner: Nest<T[]> | null }` is the shape it exists
 * for, and `reject_generic_expanding_field` is its case.
 *
 * The ancestor is also the answer, in the half of that chain where the request
 * is a declaration's: a field or a member signature refused while the struct
 * is being collected is handed `ancestor.info` rather than nothing, so the
 * class the programmer did write keeps its field and its layout. A request
 * from a method *body* is an expression's and keeps the refusal's throw. §4a
 * of `docs/wp18-generics.md` is the argument for that and what it costs.
 */
const expandingStructAncestor = (
  ctx: CheckContext,
  from: StructInstantiation | null,
  template: StructTemplateInfo,
  args: i32[]
): StructExpansion | null => {
  let at = from
  while (at !== null) {
    if (at.template === template) {
      const index = growingArgument(ctx, at.typeArgs, args)
      if (index >= 0) {
        return new StructExpansion(at, index)
      }
    }
    at = at.from
  }
  return null
}

/**
 * Bind the template's type parameters by matching one declared parameter
 * annotation against the type of the argument written for it. Only the *shape*
 * of the annotation is read, so nothing here resolves a type: `T[]` against
 * `i32[]` binds `T := i32` without either side becoming a type for `T`.
 *
 * First binding wins. A second, incompatible occurrence is not reported here —
 * the ordinary argument check against the instantiated signature reports it,
 * naming both types the way every other argument mismatch does.
 */
const unifyAnnotation = (
  ctx: CheckContext,
  home: CheckContext,
  annotation: Node,
  arg: i32,
  names: StringSet,
  bindings: StringMap
): void => {
  const table = ctx.table
  if (annotation.kind === NodeKind.TypeParen) {
    unifyAnnotation(ctx, home, annotation.children[0], arg, names, bindings)
    return
  }
  if (annotation.kind === NodeKind.TypeArray) {
    if (table.kindOf(arg) === K_ARRAY) {
      unifyAnnotation(ctx, home, annotation.children[0], table.refOf(arg), names, bindings)
    }
    return
  }
  if (annotation.kind === NodeKind.TypeReadonly) {
    // The modifier changes who may write through the array, not its shape.
    unifyAnnotation(ctx, home, annotation.children[0], arg, names, bindings)
    return
  }
  if (annotation.kind === NodeKind.TypeUnion) {
    // `T | null` against a nullable argument binds `T` to the inner type, and
    // against a plain pointer binds it to the argument itself, because `T` is
    // assignable into `T | null` and the call would have been legal.
    let member: Node | null = null
    let count = 0
    for (const part of annotation.children) {
      if (part.kind !== NodeKind.TypeNull) {
        member = part
        count = count + 1
      }
    }
    if (count === 1 && member !== null) {
      unifyAnnotation(ctx, home, member, table.stripNull(arg), names, bindings)
    }
    return
  }
  if (annotation.kind === NodeKind.TypeFunction) {
    // WP93 S1: a function type against a reference, reached through a generic
    // alias's body. A parameter count that differs binds nothing, and the
    // argument check against the instantiated signature refuses it.
    const wanted = annotation.children[0].children
    if (table.isFnRef(arg) && table.fnRefParamsOf(arg).length === wanted.length) {
      const params = table.fnRefParamsOf(arg)
      let k = 0
      while (k < wanted.length && k < params.length) {
        unifyAnnotation(ctx, home, wanted[k].children[1], params[k], names, bindings)
        k = k + 1
      }
      unifyAnnotation(ctx, home, annotation.children[1], table.fnRefResultOf(arg), names, bindings)
    }
    return
  }
  if (annotation.kind !== NodeKind.TypeRef) {
    return
  }
  const name = annotation.text
  const list = annotation.children[0]
  const argc = list.kind === NodeKind.List ? list.children.length : 0
  if (argc === 0) {
    if (names.has(name) && bindings.get(name, -1) < 0) {
      bindings.set(name, canonicalArgument(table, arg))
    }
    return
  }
  const alias = home.program.alias(name)
  if (alias !== null && isGenericAlias(alias)) {
    unifyAlias(ctx, home, alias, list, arg, names, bindings)
    return
  }
  if ((name === "Array" || name === "ReadonlyArray") && argc === 1 && table.kindOf(arg) === K_ARRAY) {
    unifyAnnotation(ctx, home, list.children[0], table.refOf(arg), names, bindings)
    return
  }
  // `nish:region`'s `Region<T>` against a handle binds `T` to its root. A name
  // that spells some other class still meets the argument check, which refuses.
  if (argc === 1 && table.isRegion(arg) && (name === "Region" || namesRegion(ctx, name))) {
    unifyAnnotation(ctx, home, list.children[0], table.refOf(arg), names, bindings)
    return
  }
  if (name === "Result" && argc === 2 && table.isResult(arg)) {
    unifyAnnotation(ctx, home, list.children[0], table.okOf(arg), names, bindings)
    unifyAnnotation(ctx, home, list.children[1], table.errOf(arg), names, bindings)
    return
  }
  // A user generic: `Box<T>` against a `Box$i32` argument binds `T := i32`. The
  // argument's own type carries no type arguments, because an instantiated
  // class is an ordinary struct, so they are read back out of the instantiation
  // the mangled name belongs to.
  if (table.kindOf(arg) === K_STRUCT) {
    const instance = ctx.program.structArguments(arg)
    const template = home.program.structTemplate(name)
    if (
      instance !== null &&
      template !== null &&
      instance.template === template &&
      instance.typeArgs.length === argc
    ) {
      let i = 0
      while (i < argc) {
        unifyAnnotation(ctx, home, list.children[i], instance.typeArgs[i], names, bindings)
        i = i + 1
      }
    }
  }
}

/**
 * WP93 S1: `Derive<C, T>` written for an argument of type `arg`. The alias's
 * body is matched against the argument with the alias's own parameters as the
 * names to bind, in the module that declares it, and each one it binds is
 * matched against the type argument written for it: so `Derive<C, T>` over
 * `(ctx: C) => T` against a `(t: Todo) => string` binds `C := Todo` and
 * `T := string`.
 */
const unifyAlias = (
  ctx: CheckContext,
  home: CheckContext,
  alias: AliasInfo,
  written: Node,
  arg: i32,
  names: StringSet,
  bindings: StringMap
): void => {
  const params = alias.decl.children[2].children
  if (params.length !== written.children.length) {
    return
  }
  const own = new StringSet()
  for (const param of params) {
    own.add(param.text)
  }
  const found = new StringMap()
  const declaring = alias.home
  unifyAnnotation(ctx, declaring, alias.decl.children[1], arg, own, found)
  let i = 0
  while (i < params.length) {
    const bound = found.get(params[i].text, -1)
    if (bound >= 0) {
      unifyAnnotation(ctx, home, written.children[i], bound, names, bindings)
    }
    i = i + 1
  }
}

/**
 * WP93 S1: for `annotation` written as a generic alias, `Tagged<C, T>`, the
 * name of the alias's own parameter whose type argument mentions one of
 * `names` but which the alias's function type never uses, or "" when there is
 * none or the annotation is not a generic alias.
 */
const unusedAliasParameter = (home: CheckContext, annotation: Node, names: StringSet): string => {
  if (annotation.kind !== NodeKind.TypeRef) {
    return ""
  }
  const written = annotation.children[0]
  if (written.kind !== NodeKind.List || written.children.length === 0) {
    return ""
  }
  const alias = home.program.alias(annotation.text)
  if (alias === null || !isGenericAlias(alias)) {
    return ""
  }
  const params = alias.decl.children[2].children
  if (params.length !== written.children.length) {
    return ""
  }
  let i = 0
  for (const param of params) {
    if (i < written.children.length && mentionsTypeParam(written.children[i], names)) {
      const own = new StringSet()
      own.add(param.text)
      if (!mentionsTypeParam(alias.decl.children[1], own)) {
        return param.text
      }
    }
    i = i + 1
  }
  return ""
}

/** Whether an annotation mentions one of `names`, i.e. whether it needs an instantiation to resolve. */
const mentionsTypeParam = (annotation: Node, names: StringSet): boolean => {
  if (annotation.kind === NodeKind.TypeRef) {
    const list = annotation.children[0]
    const argc = list.kind === NodeKind.List ? list.children.length : 0
    // A bare parameter cannot take type arguments, so the name alone decides.
    if (argc === 0 && names.has(annotation.text)) {
      return true
    }
  }
  for (const child of annotation.children) {
    if (mentionsTypeParam(child, names)) {
      return true
    }
  }
  return false
}

/** The set of a template's type parameter names, for `unifyAnnotation` and `mentionsTypeParam`. */
const typeParamSet = (template: TemplateInfo): StringSet => {
  const names = new StringSet()
  for (const name of template.typeParams) {
    names.add(name)
  }
  return names
}

/**
 * The message for a request that would not terminate. It names the type
 * argument that grew and the two shapes the rule accepts, never a number: a
 * user who sees it has to change the call, not raise a limit.
 */
const nonTerminatingMessage = (
  table: TypeTable,
  template: TemplateInfo,
  ancestor: Instantiation,
  args: i32[],
  index: i32
): string => {
  // A generic method's two ends may have different receivers (WP18 G8), so
  // each is spelled from its own template; for a function both are one.
  let earlier = template
  const own = ancestor.template
  if (own !== null) {
    earlier = own
  }
  const from = instanceDisplayName(table, earlier.sourceName, ancestor.typeArgs)
  const to = instanceDisplayName(table, template.sourceName, args)
  const grew = table.typeName(chainArguments(earlier, ancestor.typeArgs)[index])
  return (
    `Monomorphising \`${earlier.sourceName}\` would not terminate: \`${from}\` asks for \`${to}\`, which puts ` +
    `\`${grew}\` under a type constructor instead of passing it on, so the chain has no end; pass ` +
    `\`${chainParameters(template)[index]}\` itself, or a type that does not mention it`
  )
}

/**
 * The message for a field or annotation whose instantiation would not
 * terminate. A field, not a call, is what names the next one, so the sentence
 * says "names" where the function half's says "asks for"; everything else about
 * it is the same, including that it quotes the concrete chain, never a depth.
 */
const nonTerminatingStructMessage = (
  table: TypeTable,
  template: StructTemplateInfo,
  ancestor: StructInstantiation,
  args: i32[],
  index: i32
): string => {
  const from = instanceDisplayName(table, template.sourceName, ancestor.typeArgs)
  const to = instanceDisplayName(table, template.sourceName, args)
  const grew = table.typeName(ancestor.typeArgs[index])
  return (
    `Monomorphising \`${template.sourceName}\` would not terminate: \`${from}\` names \`${to}\`, which puts ` +
    `\`${grew}\` under a type constructor instead of passing it on, so the chain has no end; name ` +
    `\`${template.typeParams[index]}\` itself, or a type that does not mention it`
  )
}

/**
 * Write down a request for an imported template and answer the type it will
 * resolve to (WP18 G7).
 *
 * The arguments are resolved here, in the scope the annotation sits in, exactly
 * as a local template's are; only the request itself waits, because the module
 * that answers it has not bound its own imports yet. The name it answers with
 * is the one the request is going to mint, so the annotation is already right
 * and nothing has to be patched up afterwards.
 */
export const deferInstantiation = (ctx: CheckContext, imp: ImportBinding, written: Node, at: Node): i32 => {
  const args: i32[] = []
  if (written.kind === NodeKind.List) {
    for (const node of written.children) {
      args.push(resolveType(node, ctx))
    }
  }
  ctx.program.deferredInstances.push(new DeferredInstance(imp, args, at))
  const type = instanceStructType(ctx.table, imp.importedName, imp.importedName, args)
  // `nish:secret`: the id is a `Secret` from the moment it is written, so a
  // signature's `Secret<u8[]>[]` is refused before the request is answered.
  if (isNishSourceModule(imp.specifier) && imp.importedName === "Secret" && args.length === 1) {
    ctx.table.markSecret(type, args[0])
  }
  return type
}

/**
 * The struct one written type-argument list names (WP18 G5). All three
 * positions that may carry one go through here — an annotation (`Box<i32>`),
 * `new Box<i32>(v)` and an `implements Container<T>` clause — so the arity rule
 * is stated once and a reader is told the same thing wherever the mistake was
 * made. The arguments are resolved in the scope the list sits in, which is what
 * makes `Box<T>` inside another template and `Box<Box<i32>>` work with no case
 * of their own.
 */
export const instantiateWritten = (
  ctx: CheckContext,
  template: StructTemplateInfo,
  written: Node,
  at: Node
): StructInfo | null => {
  const count = written.kind === NodeKind.List ? written.children.length : 0
  if (count !== template.typeParams.length) {
    let example = ""
    let i = 0
    while (i < template.typeParams.length) {
      example = i === 0 ? "number" : `${example}, number`
      i = i + 1
    }
    ctx.error(
      at,
      `\`${template.sourceName}\` is generic: it must be written with its type arguments, e.g. ` +
        `\`${template.sourceName}<${example}>\``
    )
    return null
  }
  const args: i32[] = []
  let i = 0
  while (i < count) {
    args.push(resolveType(written.children[i], ctx))
    i = i + 1
  }
  return instantiateStruct(ctx, template, args, at)
}

/**
 * Where a request was written, as the module that answers it needs it (WP18 G7).
 *
 * A template is instantiated in the scope it was *declared* in, so the work
 * crosses a module boundary while the mistake a user can make with it does not:
 * a termination refusal or a cap is about this call, in this file, inside
 * whichever instantiation's body was being checked when it was made. All three
 * therefore travel with the request rather than being read off the answering
 * module, whose own cursors are about its own work.
 */
class RequestSite {
  /** The module the request was written in; every refusal about it is reported there. */
  asker: CheckContext
  /** The instantiation whose body made the request, or `null` for ordinary code. */
  fromFunction: Instantiation | null
  /** The struct instantiation whose members or method body made it, if one did. */
  fromStruct: StructInstantiation | null

  constructor(asker: CheckContext) {
    this.asker = asker
    this.fromFunction = asker.currentInstance
    this.fromStruct = asker.currentStructInstance
  }
}

/**
 * Register `info` here as a layout this module can hold values of but does not
 * define (WP18 G7), and answer whether it was new.
 *
 * It is `closeReachableStructs` for one struct. `symbols` is what the two
 * directions of a forwarded request disagree about: an instantiated class
 * coming *back* brings its constructor and methods, which the module that asked
 * for it calls, while a type argument going *out* brings only a layout — the
 * language has no way to call a member of a type parameter, so the template's
 * module never emits a call to one, and declaring the symbols anyway would put
 * a `declare` in front of a definition `--strict-exports` made `internal` in
 * the module it came from. Neither direction touches `typeNames`: nobody may
 * write `Box$i32`, and `identity<Point>` does not put `Point` in scope in the
 * module that declares `identity`.
 *
 * A layout already held here is not new, and answers false, but a request with
 * `symbols` still pushes it onto `reachableStructs` through
 * `reachForeignSymbols`: a type argument may have registered it layout-only
 * before a call answered it, and the methods that call brings are owed all the
 * same (#613).
 */
const reachForeignLayout = (ctx: CheckContext, info: StructInfo, symbols: boolean): boolean => {
  const held = ctx.program.structByType(info.type)
  if (held !== null) {
    if (symbols) {
      reachForeignSymbols(ctx, held)
    }
    return false
  }
  if (symbols) {
    ctx.program.reachableStructs.push(ctx.program.structList.length)
  }
  // Under its symbol: a layout another module declares is reached by its
  // identity, and a qualified symbol (WP57 S3d) never meets a source name.
  ctx.program.addReachedStruct(info)
  return true
}

/**
 * Give a layout this module already holds the `declare`s for its constructor
 * and methods, when another module defines it.
 *
 * The first registration decides nothing about what comes later: a type
 * argument going out registers `Box$i32` layout-only, and a call this module
 * later makes to `box(9)` hands it a value whose methods it calls. Without the
 * upgrade `b.get()` names a symbol nothing declares, and `llvm-as` refuses the
 * module (#613). A struct this module defines itself is never upgraded, and one
 * already in `reachableStructs` is not pushed twice.
 */
const reachForeignSymbols = (ctx: CheckContext, held: StructInfo): void => {
  const program = ctx.program
  const index = program.structIndex(held)
  if (index < 0 || held.origin === program.source) {
    return
  }
  for (const reached of program.reachableStructs) {
    if (reached === index) {
      return
    }
  }
  program.reachableStructs.push(index)
}

/**
 * `reachForeignLayout` for `info`, queueing it on `pending` when its members
 * have to be walked: when it is new here, or when a request with `symbols`
 * meets a layout another module defines, which an earlier request may have
 * registered layout-only along with every struct its fields reach (#613).
 * `walked` stops the second walk at a cycle.
 */
const reachForeignMember = (
  ctx: CheckContext,
  info: StructInfo,
  symbols: boolean,
  walked: StringSet,
  pending: StructInfo[]
): void => {
  if (!walked.add(info.symbol)) {
    return
  }
  if (reachForeignLayout(ctx, info, symbols) || (symbols && info.origin !== ctx.program.source)) {
    pending.push(info)
  }
}

/**
 * `reachForeignLayout` over `root` and everything its members reach, in `from`'s registry.
 *
 * What a module is owed does not depend on which request reached a layout
 * first: a request with `symbols` reaches the whole closure, so `Wrap$i32`'s
 * `Box$i32` gains its `declare`s although a type argument registered both
 * layout-only before.
 */
const registerForeignLayouts = (
  ctx: CheckContext,
  root: StructInfo,
  from: CheckContext,
  symbols: boolean
): void => {
  const pending: StructInfo[] = []
  const walked = new StringSet()
  reachForeignMember(ctx, root, symbols, walked, pending)
  // A cursor rather than `pop()`, and stage0's `src/` walks it the same way so the two
  // registries end up in the same order: `pop()` answers `T` in this language
  // and `T | undefined` in `lib.es5`, which is the one divergence
  // `runtime/nish.d.ts` documents, and the suite's `tsc` pass over `src/`
  // tolerates it in exactly one file. Breadth-first is no worse than
  // depth-first here — everything reachable is registered either way — and it
  // costs one `i32`.
  let at = 0
  while (at < pending.length) {
    const info = pending[at]
    at = at + 1
    const types: i32[] = []
    referencedStructTypes(ctx.table, info, types)
    for (const type of types) {
      const next = from.program.structByType(type)
      if (next !== null) {
        reachForeignMember(ctx, next, symbols, walked, pending)
      }
    }
  }
}

/**
 * Make every layout a type argument mentions visible in the answering module
 * (WP18 G7).
 *
 * A template is monomorphised in its own module, so `identity<Point>` puts a
 * `%struct.Point` — and a `getelementptr` through its fields — into a module
 * that may never have heard of `Point`. The layout comes from the module that
 * made the request, which had to have it to write the request down.
 */
const adoptArgumentLayouts = (ctx: CheckContext, args: i32[], site: RequestSite): void => {
  if (site.asker === ctx) {
    return
  }
  const types: i32[] = []
  for (const arg of args) {
    noteStructTypes(ctx.table, arg, types)
  }
  for (const type of types) {
    const info = site.asker.program.structByType(type)
    if (info !== null) {
      registerForeignLayouts(ctx, info, site.asker, false)
    }
  }
}

/**
 * One instantiation this module calls and another module defines. Recorded once
 * per symbol, in request order, so the `declare`s the emitter writes are in the
 * order the calls were checked in.
 */
const useExternalInstance = (ctx: CheckContext, sig: FunctionSig): void => {
  if (ctx.program.externalInstanceNames.add(sig.name)) {
    ctx.program.externalInstances.push(sig)
  }
}

/**
 * The struct instantiation request (WP18 G5). Answers the ordinary `StructInfo`
 * one (struct template, type-argument tuple) names, creating it the first time
 * it is asked for — and collecting its members immediately rather than queueing
 * them, because the answer is a *type*, and a type has to have a layout the
 * moment an annotation resolves to it.
 *
 * What is queued instead is each method's and the constructor's *body*, on the
 * same worklist a generic function's body goes on. That is the whole of why an
 * instantiated class costs so little: `info` is an ordinary struct, its members
 * are ordinary signatures, and the only new thing about them is the side-table
 * overlay every specialised body already needed.
 */
export const instantiateStruct = (
  ctx: CheckContext,
  template: StructTemplateInfo,
  args: i32[],
  at: Node
): StructInfo | null => {
  const home = template.home
  const info = instantiateStructHere(home, template, args, at, new RequestSite(ctx))
  // The layout and its members are the declaring module's; this module holds
  // values of the type, so it needs the `%struct` declaration and the
  // `declare`s for its constructor and methods — which is exactly what an
  // imported *declared* class gets through `reachableStructs`.
  if (info !== null && home !== ctx) {
    registerForeignLayouts(ctx, info, home, true)
  }
  return info
}

/** The answering half of `instantiateStruct`: this module declares `template`. */
const instantiateStructHere = (
  ctx: CheckContext,
  template: StructTemplateInfo,
  args: i32[],
  at: Node,
  site: RequestSite
): StructInfo | null => {
  // WP32: the global `Map` and `Set` hold a key a probe can hash and compare,
  // and a value it can store as it is. Refused where the type was written,
  // before the template's own body could refuse it in words about its fields.
  if (isCollectionTemplate(template) && !site.asker.program.isCollections()) {
    const refusal = collectionArgumentRefusal(site.asker, template, args)
    if (refusal.length > 0) {
      site.asker.error(at, refusal)
      return null
    }
  }
  // `nish:secret`: what a `Secret` may hold, and that no other class may hold
  // one, are both asked of the arguments where the type was written.
  if (isSecretTemplate(template)) {
    if (args.length === 1 && args[0] !== T_ERROR && !isSecretPayload(site.asker, args[0])) {
      site.asker.error(at, secretShapeMessage(ctx.table, args[0]))
      return null
    }
  } else {
    const holding = secretArgumentRefusal(ctx.table, template.sourceName, args)
    if (holding.length > 0) {
      site.asker.error(at, holding)
      return null
    }
  }
  adoptArgumentLayouts(ctx, args, site)
  // WP18 G6: before the tuple is looked up, so every request is held to the
  // constraint where it was written, not only the first one to name the tuple.
  if (!checkStructConstraints(ctx, template, args, at, site.asker)) {
    return null
  }
  // WP27 S2, as `instantiate` below has it for a function template: a class
  // at `CPtr` would hold a foreign address however its members spell `T`,
  // `class Empty<T> { n: i32 = 0; }` included. WP53 §4d: and a handle class
  // is never a type argument, which would name it outside a parameter.
  for (const arg of args) {
    if (rejectForeignPointer(site.asker, arg, `a type argument of \`${template.sourceName}\``, at)) {
      return null
    }
    if (rejectOpaque(site.asker, arg, `a type argument of \`${template.sourceName}\``, at)) {
      return null
    }
    if (rejectStored(site.asker, arg, `a type argument of \`${template.sourceName}\``, at)) {
      return null
    }
    if (rejectHandleArgument(site.asker, arg, at)) {
      return null
    }
  }
  const symbol = instanceSymbol(ctx.table, template.symbol, args)
  const existing = ctx.program.structInstance(symbol)
  if (existing !== null) {
    return existing.info
  }

  // Termination, the struct half. A field whose type puts one of the struct's
  // own type arguments under a constructor starts a chain with no end, and it
  // is refused by name rather than by a depth count.
  const growing = expandingStructAncestor(ctx, site.fromStruct, template, args)
  if (growing !== null) {
    const asker = site.asker
    const wasErrored = asker.errored
    asker.error(at, nonTerminatingStructMessage(ctx.table, template, growing.ancestor, args, growing.index))
    // WP18 §4a: the recovery is a *declaration's*, and this is where that is
    // decided. `collectInstanceMembers` is the one caller that clears
    // `ctx.currentInstance` while `ctx.currentStructInstance` is set, so a
    // null one here means the struct's own members are being laid out: the
    // field has to resolve to something or the class the programmer did write
    // loses it, and the ancestor is the something. `ctx.error` does two things
    // — report, and set `errored` so the rest of the statement is silent — and
    // only the first is wanted here, because stage0 reports this one through
    // `report` rather than `error` and carries on collecting the members after
    // it. Silencing them would be a difference `--parity` finds.
    if (site.fromFunction === null) {
      asker.errored = wasErrored
      return growing.ancestor.info
    }
    // Anywhere else the request came from an expression in a body, where the
    // answer is a value's type rather than a layout, and a substitute would be
    // consumed by the statement around it — `const z: string = new Nest<T[]>()`
    // would report the refusal and then a mismatch against `Nest$i32`, a symbol
    // nobody wrote. So `errored` stays set, which is this compiler's mirror of
    // the throw stage0 keeps there, and the statement ends with one diagnostic.
    return null
  }
  // The caps answer with nothing, for the reason `instantiate` below says.
  if (template.count >= MAX_INSTANTIATIONS_PER_TEMPLATE) {
    site.asker.error(
      at,
      `\`${template.sourceName}\` has been instantiated ${MAX_INSTANTIATIONS_PER_TEMPLATE} times, which is ` +
        "this compiler's limit rather than a rule of the language"
    )
    return null
  }
  if (
    ctx.program.instantiationList.length + ctx.program.structInstantiationList.length >=
    MAX_INSTANTIATIONS
  ) {
    site.asker.error(
      at,
      `This module has reached ${MAX_INSTANTIATIONS} generic instantiations, which is this compiler's limit ` +
        "rather than a rule of the language"
    )
    return null
  }

  const bindings = new StringMap()
  let i = 0
  while (i < template.typeParams.length) {
    bindings.set(template.typeParams[i], args[i])
    i = i + 1
  }
  const type = instanceStructType(ctx.table, template.symbol, template.sourceName, args)
  if (template.clashes) {
    ctx.table.setHome(type, template.origin.path)
  }
  const info = new StructInfo(
    ctx.table.sourceNameOf(type),
    template.kind,
    type,
    template.decl,
    template.origin
  )
  info.symbol = symbol
  info.qualified = template.qualified()
  info.exported = template.exported
  const instance = new StructInstantiation(template, args, info, bindings)
  instance.from = site.fromStruct
  if (isSecretTemplate(template) && args.length === 1) {
    ctx.table.markSecret(type, args[0])
  }
  template.count = template.count + 1
  // Registered before the members are collected, so a field that mentions the
  // struct's own instantiation (`next: Node<i32> | null`) finds it rather than
  // asking for it a second time.
  info.instance = instance
  ctx.program.addStruct(symbol, info)
  ctx.program.addStructInstance(symbol, instance)
  collectInstanceMembers(ctx, instance)
  return info
}

/**
 * The fields, layout and member signatures of one instantiated struct, with its
 * type parameters bound — and one queued body per method and constructor, each
 * with side tables of its own.
 */
const collectInstanceMembers = (ctx: CheckContext, instance: StructInstantiation): void => {
  const savedBindings = ctx.typeBindings
  const savedStruct = ctx.currentStructInstance
  const savedInstance = ctx.currentInstance
  const savedErrored = ctx.errored
  ctx.typeBindings = instance.bindings
  ctx.currentStructInstance = instance
  // A request made while collecting these members belongs to *this* struct's
  // chain, not to whichever function body happened to name it first.
  ctx.currentInstance = null
  const before = ctx.program.functions.length
  collectStructMembers(ctx, instance.info)
  ctx.currentInstance = savedInstance
  ctx.currentStructInstance = savedStruct
  ctx.typeBindings = savedBindings
  ctx.errored = savedErrored
  // WP18 G7: the *template's* package, not this module's. They are the same one
  // whenever this module declares the template — which is always, because
  // `instantiateStruct` forwards a foreign request to the module that does —
  // and reading it from the template is what keeps that true by construction
  // rather than by a refusal somewhere else.
  // A qualified struct's symbol starts with it already (WP57 S3d).
  const prefix = instance.info.qualified ? "" : instance.template.home.program.symbolPrefix
  let i = before
  while (i < ctx.program.functions.length) {
    const sig = ctx.program.functions[i]
    i = i + 1
    // A nested instantiation's member: collecting the fields above asked for
    // another struct, and that struct's own call here has already qualified and
    // queued its members.
    if (sig.instance !== null) {
      continue
    }
    // WP21 S1: an instantiation's symbol is complete from the moment it is
    // minted, because `qualifySymbols` runs once at the end of pass 1 (and
    // `qualifyClashing`, WP57 S1, once per module after it) while an
    // instantiation may be created on either side of either.
    sig.name = `${prefix}${sig.name}`
    const member = new Instantiation(
      null,
      instance.typeArgs,
      sig,
      instance.bindings,
      ctx.program.nodeTypes.length
    )
    member.owner = instance
    member.from = savedInstance
    sig.instance = member
    ctx.pending.push(member)
  }
  ctx.pendingFinish.push(instance.info)
}

/**
 * The instantiation request. Answers the specialised signature for one
 * (template, type-argument tuple), creating and queueing it the first time it
 * is asked for — so a tuple seen twice is one `define`, and the FIFO queue
 * makes the enumeration order the discovery order in both compilers.
 */
const instantiate = (
  ctx: CheckContext,
  template: TemplateInfo,
  args: i32[],
  functions: FunctionSig[],
  at: Node
): FunctionSig | null => {
  const home = template.home
  const sig = instantiateHere(home, template, args, functions, at, new RequestSite(ctx))
  // The definition is the declaring module's; this module links against it.
  // WP32 S5: except `nish/map`'s two, which are lowered at every call and
  // never called, so there is nothing to link against or declare.
  // Typed JSON: so are `nish/json-typed`'s two (`src/features/json/emit.ts`).
  if (
    sig !== null &&
    home !== ctx &&
    mapIntrinsicRole(template) === MapCall.None &&
    jsonRouteRole(template) === JSON_NONE
  ) {
    useExternalInstance(ctx, sig)
  }
  if (sig !== null && home !== ctx) {
    adoptInstanceLayouts(ctx, home, sig)
  }
  return sig
}

/**
 * Register every layout `sig`'s instantiated signature names here (#613).
 *
 * `const b = box(7)` names `Box<i32>` nowhere in this module, so no annotation
 * reaches `instantiateStruct`: the `Box$i32` the declaring module minted for
 * `box`'s result arrives through the call alone, and this module holds a value
 * of it all the same. It comes back with its constructor and methods, as an
 * annotation's would (`symbols`), which a library copy's emitter skips
 * declaring because it defines them (`Emitter.declareAll`).
 */
const adoptInstanceLayouts = (ctx: CheckContext, home: CheckContext, sig: FunctionSig): void => {
  const types: i32[] = []
  noteStructTypes(ctx.table, sig.returnType, types)
  for (const type of sig.paramTypes) {
    noteStructTypes(ctx.table, type, types)
  }
  for (const type of types) {
    const info = home.program.structByType(type)
    if (info !== null) {
      registerForeignLayouts(ctx, info, home, true)
    }
  }
}

/**
 * The answering half of `instantiate`: this module declares `template`, so this
 * is where the specialised signature is created and queued the first time a
 * tuple is asked for.
 */
const instantiateHere = (
  ctx: CheckContext,
  template: TemplateInfo,
  args: i32[],
  functions: FunctionSig[],
  at: Node,
  site: RequestSite
): FunctionSig | null => {
  adoptArgumentLayouts(ctx, args, site)
  // WP29: an arrow's captures are parameters of the instance too, so their
  // layouts are the answering module's business as a type argument's are.
  const captured: i32[] = []
  for (const fn of functions) {
    for (const slot of capturesOf(fn)) {
      captured.push(slot.type())
    }
  }
  adoptArgumentLayouts(ctx, captured, site)
  // WP21 S1: inside the package that declares the template, which since G7 is
  // not necessarily the package that asked. `qualifySymbols` runs at the end of
  // pass 1 and instantiations are appended during pass 2, so an instantiation
  // never passes through it -- the prefix has to be part of the symbol from the
  // moment it is minted, or a generic would be the one declaration in the
  // language whose symbol escaped its package. It is read off the *template*
  // rather than off `ctx.program` so that the two cannot drift apart again if
  // the forwarding above ever changes shape.
  // WP18 G6, the function half: a call's type arguments are inferred, so the
  // request site is the call, which is where the user implied them. The
  // constraints were resolved when the template was registered, in pass 1,
  // and a call is never checked before pass 2.
  if (
    !checkConstraints(
      site.asker,
      ctx,
      template.sourceName,
      template.typeParams,
      template.constraints,
      args,
      at
    )
  ) {
    return null
  }
  // A generic method's symbol builds on its receiver's method symbol,
  // `Box$i32.pick` (WP18 G8, §15.8).
  const owner = template.owner
  const home = template.home
  if (owner === null && home.peers.length === 0) {
    process.exit(
      internalErrorFor(
        `generics: \`${template.sourceName}\` was instantiated before the modules were known`,
        ctx.table.json
      )
    )
  }
  const base =
    owner === null
      ? templateSymbol(home.peers, template)
      : `${owner.qualified ? "" : home.program.symbolPrefix}${owner.symbol}.${template.decl.children[0].text}`
  // WP29: a callee another module defines has to be callable from this one.
  for (const fn of functions) {
    if (fn.refSlotType < 0) {
      exposeTo(ctx, fn)
    }
  }
  const typed = instanceSymbol(ctx.table, base, args)
  const symbol = withFunctionArguments(typed, functions)
  const existing = ctx.program.instantiation(symbol)
  if (existing !== null) {
    // One symbol is one (template, tuple): the mangling is injective because
    // no declared name that becomes a symbol holds a `$` (§3c, §15.8). If that
    // ever stops holding, answering with another template's signature is a
    // silent miscompile, so it is an internal error instead.
    const minted = existing.template
    if (minted === null || minted !== template) {
      process.exit(
        internalErrorFor(
          `generics: \`${symbol}\` was minted by two templates (\`${template.sourceName}\`)`,
          ctx.table.json
        )
      )
    }
    return existing.sig
  }
  // WP27 S2. A template's parameters and return type are checked against its
  // *type parameters*, so the rule that keeps a foreign pointer out of a
  // function this program defines cannot be applied where the other ones are —
  // an instantiation is the first point at which `T` is known to be one. The
  // message is the same, because it is the same rule.
  for (const arg of args) {
    if (rejectForeignPointer(site.asker, arg, `a type argument of \`${template.sourceName}\``, at)) {
      return null
    }
    if (rejectOpaque(site.asker, arg, `a type argument of \`${template.sourceName}\``, at)) {
      return null
    }
    if (rejectStored(site.asker, arg, `a type argument of \`${template.sourceName}\``, at)) {
      return null
    }
    if (rejectHandleArgument(site.asker, arg, at)) {
      return null
    }
  }
  // Termination: a request that puts one of its own type arguments under a
  // constructor is the shape whose chain has no end, refused by name rather
  // than by a depth count.
  //
  // This half always answers with nothing, and on purpose: a request for a
  // generic *function* is only ever made from an expression, and §4a's
  // recovery is a declaration's. `grow<i32[]>` is asked for from inside
  // `grow<i32>`'s own body, so handing the caller `grow<i32>`'s signature
  // would check `[x]` against `x: i32` and produce exactly the second
  // diagnostic about a mistake nobody made that §4a exists to stop. The struct
  // half spans both and chooses there; the caps below have nothing to choose,
  // because a cap refusal has no ancestor to hand back.
  const growing = expandingAncestor(ctx, site.fromFunction, template, args)
  if (growing !== null) {
    site.asker.error(at, nonTerminatingMessage(ctx.table, template, growing.ancestor, args, growing.index))
    return null
  }
  if (template.count >= MAX_INSTANTIATIONS_PER_TEMPLATE) {
    site.asker.error(
      at,
      `\`${template.sourceName}\` has been instantiated ${MAX_INSTANTIATIONS_PER_TEMPLATE} times, which is ` +
        "this compiler's limit rather than a rule of the language"
    )
    return null
  }
  if (ctx.program.instantiationList.length >= MAX_INSTANTIATIONS) {
    site.asker.error(
      at,
      `This module has reached ${MAX_INSTANTIATIONS} generic instantiations, which is this compiler's limit ` +
        "rather than a rule of the language"
    )
    return null
  }

  // WP18 G8: a generic method of an instantiated class sees the class's
  // parameters too, bound by the receiver, and its own beside them — the
  // shadowing rule keeps the two sets of names apart.
  const bindings = new StringMap()
  const names = chainParameters(template)
  const bound = chainArguments(template, args)
  let i = 0
  while (i < names.length) {
    bindings.set(names[i], bound[i])
    i = i + 1
  }
  // The template's own annotations, resolved once with its parameters bound:
  // the signature collector a monomorphic declaration goes through, over a
  // resolver that now answers `T`.
  const display = functionInstanceDisplayName(ctx.table, template.sourceName, args, functions)
  const saved = ctx.typeBindings
  ctx.typeBindings = bindings
  const decl = takesReference(functions) ? copyBody(ctx.program, template.decl) : template.decl
  const sig =
    owner === null
      ? collectFunctionSignature(ctx, decl)
      : collectMethodSignature(ctx, owner, decl, symbol, display)
  ctx.typeBindings = saved
  sig.name = symbol
  sig.sourceName = display
  sig.exported = template.exported
  const info = new Instantiation(template, args, sig, bindings, ctx.program.nodeTypes.length)
  info.owner = receiverOf(template)
  info.from = site.fromFunction
  info.functionArgs = functions
  info.functionBindings = bindFunctionParameters(template.decl, functions)
  takeReferenceSlots(sig, info, functions)
  info.refBase = typed
  info.parallel = parallelRole(template)
  info.mapIntrinsic = mapIntrinsicRole(template)
  info.jsonRoute = jsonRouteRole(template)
  sig.instance = info
  template.count = template.count + 1
  ctx.program.addInstantiation(symbol, info)
  ctx.pending.push(info)
  return sig
}

/**
 * A call whose callee is a generic template. The type arguments are inferred
 * from the argument types and are never written here (§2a: one token of
 * lookahead cannot tell `f<i32>(x)` from `(f < i32) > (x)`), so the whole of
 * the resolution is: check the arguments, unify, request the instantiation, and
 * then check the arguments *again* against the signature that came back — which
 * is the ordinary monomorphic check and reports the ordinary message.
 *
 * WP29 puts a second phase between the unification and the request. A
 * function-typed parameter's argument is not a value to check: it is a name or
 * an arrow, resolved once the value arguments have bound what they can, so an
 * arrow's parameters can take their types from `xs` and its body can bind `U`.
 * What it resolves to is part of the request, beside the type arguments.
 */
export const checkGenericCall = (ctx: CheckContext, expr: Node, template: TemplateInfo, scope: Scope): i32 =>
  checkGenericCallBound(ctx, expr, template, scope, "", -1)

/**
 * `checkGenericCall` with the type parameter `preset` bound to `presetType` before
 * any argument is unified, or with nothing bound where `preset` is empty: the
 * one way a call's type argument comes from somewhere other than its
 * arguments, which WP67's `findCause` takes from the declared type at its use
 * (`checkFindCause` in `src/features/failure/failure.ts`).
 */
export const checkGenericCallBound = (
  ctx: CheckContext,
  expr: Node,
  template: TemplateInfo,
  scope: Scope,
  preset: string,
  presetType: i32
): i32 => {
  if (refuseUnawaitedCall(ctx, expr, (template.decl.flags & FLAG_ASYNC) !== 0)) {
    return T_ERROR
  }
  const parameters = template.decl.children[1]
  const args = expr.children[1]
  if (!fitTemplateArguments(ctx, expr, args, parameters, template.sourceName)) {
    return T_ERROR
  }
  // A generic method has no function parameter — its signature collector
  // refuses one, so its arguments are all values and are checked as values —
  // except `nish/threads`'s `spawn`, whose task is one (WP29 P2), and
  // `nish/sqlite`'s `Cursor.withRecord`, whose reader is one.
  const functional = template.owner === null || isSpawnTemplate(template) || isWithRecordTemplate(template)
  const names = typeParamSet(template)
  const bindings = new StringMap()
  if (preset.length > 0) {
    bindings.set(preset, presetType)
  }
  let argTypes: i32[] = []
  // Which arguments are checked after the others: a function argument, and a
  // literal that takes its type from what the others bind. An enum member's
  // constant is one of those literals, so `first(Kind.Array, xs)` over a
  // `Kind.Array[]` binds `T` to the member type, and the constant is the enum
  // only where nothing else binds it; it is known only once it is checked.
  const later: boolean[] = []
  let i = 0
  while (i < args.children.length && i < parameters.children.length) {
    // A rest parameter's gathered arguments take their element type from
    // what the others bind, as a literal does, and so does a `null` handed
    // where a type parameter is bound beforehand (`findCause`'s witness).
    const deferred =
      (functional && isFunctionParameter(parameters.children[i])) ||
      isContextualLiteral(unwrapParens(args.children[i])) ||
      isGatheredRest(args.children[i]) ||
      (preset.length > 0 && args.children[i].kind === NodeKind.Null)
    // WP31 §7: an argument keeps its range, so `identity(r)` binds `T` to it.
    const type = deferred ? T_VOID : checkExpression(ctx, args.children[i], scope, WANT_RANGE)
    const constant =
      !deferred && type !== T_ERROR && ctx.program.isEnumMember(ctx.table, unwrapParens(args.children[i]))
    later.push(deferred || constant)
    argTypes.push(constant ? T_VOID : type)
    i = i + 1
  }
  i = 0
  while (i < parameters.children.length && i < later.length && i < argTypes.length) {
    const annotation = parameters.children[i].children[1]
    if (!later[i] && annotation.kind !== NodeKind.Empty) {
      unifyAnnotation(ctx, template.home, annotation, argTypes[i], names, bindings)
    }
    i = i + 1
  }
  // A bare numeric literal takes its type from its context, so one written
  // for a parameter the other arguments have already bound is checked against
  // that binding: `reduce(xs, add, 0.0)` over an `f64[]` is an `f64` zero in
  // either number mode, as it would be with the type written out. One that no
  // other argument binds is checked as a `number` and binds the parameter
  // itself, which is what it did before (WP29, for an identity argument).
  const settled: i32[] = []
  i = 0
  while (
    i < args.children.length &&
    i < parameters.children.length &&
    i < later.length &&
    i < argTypes.length
  ) {
    const param = parameters.children[i]
    const arg = args.children[i]
    const annotation = param.children[1]
    const early = argTypes[i]
    if (later[i] && !(functional && isFunctionParameter(param))) {
      let want = -1
      if (annotation.kind !== NodeKind.Empty && functional && !mentionsUnbound(annotation, names, bindings)) {
        want = resolveInTemplate(template, annotation, bindings)
      }
      const type = checkExpression(ctx, arg, scope, want)
      if (annotation.kind !== NodeKind.Empty) {
        unifyAnnotation(ctx, template.home, annotation, type, names, bindings)
      }
      settled.push(type)
    } else {
      settled.push(early)
    }
    i = i + 1
  }
  argTypes = settled
  if (isReduceTemplate(template)) {
    const accumulator = bindings.get(REDUCE_ACCUMULATOR, T_ERROR)
    if (accumulator !== T_BOOL && !isNumeric(accumulator)) {
      // The first value is the last argument, whether the call was written
      // `xs.reduce(f, init)` or `reduce(xs, f, init)`.
      ctx.error(
        args.children[args.children.length - 1],
        reduceAccumulatorText(`\`${ctx.table.typeName(accumulator)}\``)
      )
      return T_ERROR
    }
  }
  const functions: FunctionSig[] = []
  i = 0
  while (i < parameters.children.length && i < args.children.length) {
    if (functional && isFunctionParameter(parameters.children[i])) {
      const fn = resolveFunctionArgument(ctx, expr, template, i, args.children[i], names, bindings, scope)
      if (fn === null) {
        return T_ERROR
      }
      functions.push(fn)
      if (fn.refSlotType >= 0 && i < argTypes.length) {
        // A reference is passed as the value it is (#3361).
        argTypes[i] = fn.refSlotType
      }
    }
    i = i + 1
  }
  const tuple: i32[] = []
  for (const name of template.typeParams) {
    const bound = bindings.get(name, -1)
    if (bound < 0) {
      // Every parameter that mentions `name` failed to match its argument's
      // shape, so the message points at the first of them rather than at the
      // whole call: that is the argument the programmer has to change.
      // Only a parameter that mentions `name` itself can bind it: one that
      // mentions another type parameter matched and is not the one to change.
      const only = new StringSet()
      only.add(name)
      let at = -1
      let k = 0
      while (k < parameters.children.length) {
        const annotation = parameters.children[k].children[1]
        if (at < 0 && annotation.kind !== NodeKind.Empty && mentionsTypeParam(annotation, only)) {
          at = k
        }
        k = k + 1
      }
      const named = at < 0 ? 0 : at
      // The annotation is the template's, so its text is in the module that declares it.
      const shown = at < 0 ? "T" : template.home.textOf(parameters.children[named].children[1])
      const got = ctx.table.typeName(argTypes[named])
      const where = at < 0 ? expr : args.children[named]
      // WP93 S1: a generic alias whose function type never uses the parameter
      // written for `name` binds it from nothing any call passes, and annotating
      // the argument through the alias does not help, so the message names the
      // alias's unused parameter instead of the argument's shape.
      const unused =
        at < 0 ? "" : unusedAliasParameter(template.home, parameters.children[named].children[1], only)
      if (unused.length > 0) {
        return ctx.errorType(
          where,
          `Cannot infer \`${name}\` for \`${template.sourceName}\`: \`${unused}\` appears nowhere in the function ` +
            `type of the alias \`${shown}\`; give it a place there or drop the parameter`
        )
      }
      return ctx.errorType(
        where,
        `Cannot infer \`${name}\` for \`${template.sourceName}\`: argument ${at + 1} is ${got}, ` +
          `which does not match the declared \`${shown}\``
      )
    }
    tuple.push(bound)
  }
  if (!matchFunctionArguments(ctx, expr, template, bindings, functions, args)) {
    return T_ERROR
  }
  // WP29 P1: a reduce over a string or a class is refused at this call, before
  // `nish/threads` is instantiated for an element its body cannot hold.
  const refused = reduceElementMessage(ctx.program, ctx.table, template, functions, tuple, expr)
  if (refused.length > 0) {
    return ctx.errorType(expr, refused)
  }
  // `nish:secret`: what `secret` may wrap and what `wipe` can zero, said at the
  // argument rather than inside the instance the call would have made.
  const secretRefusal = secretArgumentShapeMessage(ctx, template, tuple)
  if (secretRefusal.length > 0) {
    return ctx.errorType(args.children[0], secretRefusal)
  }
  const sig = instantiate(ctx, template, tuple, functions, expr)
  if (sig === null) {
    return T_ERROR
  }
  // Typed JSON: the class the call binds is checked here, at the argument,
  // over every class the written code reaches (`src/features/json/typed.ts`).
  const route = jsonRouteOf(sig)
  if (route !== JSON_NONE) {
    const refusal = jsonRefusal(template.home.program, ctx.table, template.sourceName, route, tuple[0])
    if (refusal.length > 0) {
      return ctx.errorType(args.children[args.children.length - 1], refusal)
    }
    noteJsonRoute(ctx, template.home, sig)
  }
  // A generic method's signature starts with `this` (WP18 G8).
  const offset = template.owner === null ? 0 : 1
  // The first argument its parameter refuses, reported after the loop so a
  // pass allocates nothing.
  let bad = -1
  i = 0
  while (bad < 0 && i < args.children.length && i < argTypes.length) {
    if (
      !sig.isCompileTime(i + offset) &&
      argTypes[i] !== T_ERROR &&
      !recordRangeEntry(ctx, args.children[i], argTypes[i], sig.paramTypes[i + offset]) &&
      !recordMemberEntry(ctx, args.children[i], argTypes[i], sig.paramTypes[i + offset]) &&
      !ctx.table.assignable(argTypes[i], sig.paramTypes[i + offset]) &&
      !recordCoercion(ctx, args.children[i], argTypes[i], sig.paramTypes[i + offset])
    ) {
      bad = i
    }
    i = i + 1
  }
  if (bad >= 0) {
    const param = sig.paramTypes[bad + offset]
    if (ctx.table.isEnumMemberType(param)) {
      enterMember(ctx, args.children[bad], argTypes[bad], param)
      return T_ERROR
    }
    const want = ctx.table.typeName(param)
    ctx.error(
      args.children[bad],
      `${argumentLead(expr, sig.sourceName, bad)}: expected ${want}, got ${ctx.table.typeName(argTypes[bad])}`
    )
    return T_ERROR
  }
  ctx.program.nodeCallees[expr.id] = sig
  const instance = sig.instance
  if (instance !== null && instance.refSlots.length > 0) {
    // A merge of instantiations that share a set repoints this call.
    instance.refCalls.push(expr)
    instance.refTables.push(ctx.program.nodeCallees)
  }
  // WP29 P1: whether the body may run on several threads at once is a
  // question about the whole program, so it is asked once the fixpoint has an
  // answer (`Compilation.checkParallel`); the call is where it will be told.
  // `parallelMap`'s own call of `parallelMapInto` is the user's call, already
  // judged where it was written.
  const caller = ctx.current
  if (caller === null || !isParallelEntry(caller)) {
    recordParallelCall(ctx.program, expr, sig)
  }
  // `nish:secret`: an `expose` is judged once the facts are in (`Compilation.checkSecrets`).
  const role = secretRoleOf(sig)
  if (role === SecretCall.Expose || role === SecretCall.ExposeWith) {
    recordExposeCall(ctx.program, expr, sig)
  }
  // `nish:region`: so is the function a region runs (`Compilation.checkRegions`).
  const regionRole = regionRoleOf(sig)
  if (isRunnerRole(regionRole)) {
    recordRegionCall(ctx.program.regionCalls, expr, sig)
  }
  return sig.returnType
}

// ---- Compile-time function parameters (WP29) ------------------------------------------
//
// docs/wp23-language-surface.md §6, built for a callee the checker can name and
// for no other kind. A parameter annotated with a function type makes its
// function a template even with no type parameters, and each call names the
// function it passes — a top-level function by name, or an arrow written right
// there, which is lifted into a function of its own. The instantiation key
// gains that function as a third component and the symbol a segment for it, so
// `apply(square, 3)` and `apply(cube, 3)` are two `define`s, each with a direct
// call in it. There is no function pointer anywhere: the parameter has no LLVM
// parameter, no local and no value, and the only things a body can do with it
// are call it and pass it on to another such parameter.

/** An annotation with its parentheses taken off, which is where a function type is recognised. */
const unwrapTypeParens = (node: Node): Node =>
  node.kind === NodeKind.TypeParen ? unwrapTypeParens(node.children[0]) : node

/** Whether a declared parameter is annotated with a function type (WP29). */
export const isFunctionParameter = (param: Node): boolean =>
  param.kind === NodeKind.Param &&
  param.children.length > 1 &&
  unwrapTypeParens(param.children[1]).kind === NodeKind.TypeFunction

/** Whether any parameter of a function declaration is annotated with a function type (WP29). */
export const hasFunctionParameter = (decl: Node): boolean => {
  if (decl.children.length < 2 || decl.children[1].kind !== NodeKind.List) {
    return false
  }
  for (const param of decl.children[1].children) {
    if (isFunctionParameter(param)) {
      return true
    }
  }
  return false
}

/**
 * Whether a top-level function declaration is a template: it has type
 * parameters (WP18), or a function-typed parameter (WP29). A `declare
 * function` is never one; its collector refuses the function type instead.
 */
export const isTemplateFunction = (decl: Node): boolean =>
  isGenericFunction(decl) || ((decl.flags & FLAG_FOREIGN) === 0 && hasFunctionParameter(decl))

/**
 * The refusal for a function type written where a parameter may not take one,
 * shared by every such position, which `what` names.
 */
export const functionTypeHereMessage = (name: string, what: string): string =>
  `\`${name}\` cannot have a function type here: a function type may only annotate a parameter of a ` +
  `top-level function, which is monomorphised for each function it is given, and this is a parameter of ${what}`

/**
 * A function type inside a function type — a callee that itself takes a
 * function — is refused once, against the declaration. Such a parameter would
 * need its argument's own function argument at the same call, which is a
 * function value by another name.
 */
export const refuseNestedFunctionTypes = (ctx: CheckContext, decl: Node): boolean => {
  for (const param of decl.children[1].children) {
    if (!isFunctionParameter(param)) {
      continue
    }
    const fnType = unwrapTypeParens(param.children[1])
    for (const inner of fnType.children[0].children) {
      if (inner.children.length > 1 && unwrapTypeParens(inner.children[1]).kind === NodeKind.TypeFunction) {
        ctx.error(inner.children[1], functionTypeHereMessage(inner.children[0].text, "a function type"))
        return true
      }
    }
  }
  return false
}

/**
 * One segment per function argument, after the type arguments' (WP29). It is
 * prefix-coded like theirs — `fn.` and the symbol's length, then the symbol —
 * so a symbol that holds a `$` of its own cannot run into the next segment, and
 * no type mangles to anything starting `fn.`, so the encoding stays injective.
 */
export const withFunctionArguments = (symbol: string, functions: FunctionSig[]): string => {
  const parts: string[] = [symbol]
  for (const fn of functions) {
    // A reference's stand-in is no symbol: `ref.` cannot start a length (#3361).
    parts.push(fn.refSlotType >= 0 ? `fn.ref.${fn.name}` : `fn.${fn.name.length}.${fn.name}`)
  }
  return parts.join("$")
}

/** Whether a function argument is a reference's stand-in (#3361). */
const takesReference = (functions: FunctionSig[]): boolean => {
  for (const fn of functions) {
    if (fn.refSlotType >= 0) {
      return true
    }
  }
  return false
}

/**
 * A copy of a template's declaration for an instantiation whose slot takes a
 * reference (#3361). A call through the slot is rewritten to call the set's
 * dispatcher once every body is checked, and the template's own nodes are
 * also the body of every instantiation given a function at compile time,
 * which calls it directly: the copy keeps the rewrite to this one.
 */
const copyBody = (program: CheckedProgram, decl: Node): Node => {
  const made = copyTree(program, decl)
  program.grewNodes()
  return made
}

const copyTree = (program: CheckedProgram, node: Node): Node => {
  const children: Node[] = []
  for (const child of node.children) {
    children.push(copyTree(program, child))
  }
  const made = program.newNode(node.kind, node.start, node.end, node.text, children)
  made.flags = node.flags
  return made
}

/**
 * Each function parameter given a reference's stand-in takes the reference
 * at run time (#3361): its slot is a parameter of the reference's type, no
 * longer compile-time, and its calls go through the set's dispatcher.
 */
const takeReferenceSlots = (sig: FunctionSig, info: Instantiation, functions: FunctionSig[]): void => {
  let k = 0
  let i = 0
  for (const fn of functions) {
    while (i < sig.compileTime.length && !sig.compileTime[i]) {
      i = i + 1
    }
    if (i >= sig.compileTime.length) {
      break
    }
    if (i < sig.paramTypes.length && fn.refSlotType >= 0) {
      sig.paramTypes[i] = fn.refSlotType
      sig.compileTime[i] = false
      info.refSlots.push(i)
      info.refStandIns.push(fn)
      info.refArgs.push(k)
    }
    k = k + 1
    i = i + 1
  }
  if (sig.compileTime.indexOf(true) < 0) {
    sig.compileTime = []
  }
}

/** `apply<i32, square>`: the source spelling of a request that takes functions (WP29). */
const functionInstanceDisplayName = (
  table: TypeTable,
  base: string,
  args: i32[],
  functions: FunctionSig[]
): string => {
  if (functions.length === 0) {
    return instanceDisplayName(table, base, args)
  }
  const parts: string[] = []
  for (const arg of args) {
    parts.push(table.plainTypeName(arg))
  }
  for (const fn of functions) {
    parts.push(fn.sourceName)
  }
  return `${base}<${parts.join(", ")}>`
}

/** Each function-typed parameter of `decl` by name, bound to the function the request gave it. */
const bindFunctionParameters = (decl: Node, functions: FunctionSig[]): FunctionBindings => {
  const out = new FunctionBindings()
  let k = 0
  for (const param of decl.children[1].children) {
    if (isFunctionParameter(param) && k < functions.length) {
      // A reference's slot is a parameter the body reads, not a binding.
      if (functions[k].refSlotType < 0) {
        out.add(param.children[0].text, functions[k])
      }
      k = k + 1
    }
  }
  return out
}

/**
 * Make `fn` callable from `home`, which is where an instantiation that calls it
 * is being made (WP29).
 *
 * A template is monomorphised in its own module (WP18 G7), so an instantiation
 * of an imported template that was given a caller's *private* function, or an
 * arrow the caller wrote, calls a function another module defines. Such a
 * function would be `internal`, so it becomes `hidden` instead: in the final
 * link, and exported from nothing. A function's symbol is already unique across
 * the program whether or not it is exported (`rejectSymbolClashes`, which runs
 * after WP57 S1 has given a clashing private function its module-qualified
 * symbol, `helper$.add`), and a
 * lifted arrow's is its enclosing function's with a `$` no declared name can
 * spell. The module that calls it gets a `declare`, the way an instantiation it
 * calls and another module defines does.
 *
 * Unique across the program is not unique across the link, though: see
 * `spellCSymbolsApart`, which renames such a function once every body is checked.
 */
const exposeTo = (home: CheckContext, fn: FunctionSig): void => {
  if (fn.definedIn(home.source)) {
    return
  }
  // A `declare function` is C's symbol, and has no linkage of this program's.
  if (!fn.exported && !fn.foreign()) {
    fn.hidden = true
  }
  useExternalInstance(home, fn)
}

/**
 * Give a function whose symbol is not its ABI a spelling C cannot reach, when
 * the one it has C could (#610, #618): a `$` at its end, which C cannot spell,
 * no declared name holds, and no instantiation or lifted arrow ends with. A
 * package's prefix and a method's owner already put a `.` in the others.
 *
 * Two kinds of function are spelled apart. A `hidden` one, which another
 * module's instantiation calls, is global in the executable, so a task called
 * `read` was the definition the runtime's own `read(2)` bound to, and the
 * pool's first start crashed (#610): every hidden one takes the `$`, whatever
 * its name. An `internal` one -- not exported, and not made public by
 * `--no-strict-exports` -- binds nothing outside its module, but LLVM knows
 * the C library's functions by name and folds a call to one, so a private
 * `floor` called as `floor(1.5)` printed 1: an internal one takes the `$` when
 * its name is reserved to C (`isCReservedSymbol`). A `declare function` is the
 * C function itself and keeps its name; an exported function's name is its
 * ABI, and `rejectCLibrarySymbols` refuses a reserved one.
 *
 * It runs once pass 3 has drained, not when a function is exposed: a
 * diagnostic about the function, reported while bodies are still checked,
 * names it as it was written, and every instantiation it was given to is
 * keyed on the one spelling, whichever side of the exposure it was minted on.
 * Nothing reads a function's symbol between here and the end of checking but
 * that key, and everything after reads the new one.
 */
export const spellCSymbolsApart = (programs: CheckedProgram[], strictExports: boolean): void => {
  for (const program of programs) {
    for (const sig of program.functions) {
      if (sig.name.indexOf("$") >= 0 || sig.name.indexOf(".") >= 0 || sig.foreign()) {
        continue
      }
      const internal = !sig.exported && strictExports
      if (sig.hidden || (internal && isCReservedSymbol(sig.name))) {
        sig.name = `${sig.name}$`
      }
    }
  }
}

/**
 * Typed JSON: what the code written at a call of `sig` calls, made callable
 * from the module that makes the call, `ctx`. The receiver's methods and
 * `nish/json-typed`'s helpers are exported; a constructor of a class the
 * decoder makes may not be, and is `hidden` for the same reason a function
 * another module's instantiation calls is (`exposeTo`). And every layout the
 * code reaches is registered here, which a class's import alone does not do
 * for a class only its fields name.
 */
const noteJsonRoute = (ctx: CheckContext, home: CheckContext, sig: FunctionSig): void => {
  for (const fn of jsonRouteCallees(home.program, ctx.table, sig)) {
    exposeTo(ctx, fn)
  }
  const types: i32[] = []
  for (const type of sig.paramTypes) {
    noteStructTypes(ctx.table, type, types)
  }
  for (const type of types) {
    const info = home.program.structByType(type)
    if (info !== null) {
      registerForeignLayouts(ctx, info, home, false)
    }
  }
}

/**
 * `(x: i32) => i64`: a function's signature spelled as the function type it
 * would have to match, for the message that says it does not.
 */
const functionTypeText = (table: TypeTable, names: string[], types: i32[], returnType: i32): string => {
  const parts: string[] = []
  let i = 0
  while (i < names.length && i < types.length) {
    parts.push(`${names[i]}: ${table.typeName(types[i])}`)
    i = i + 1
  }
  return `(${parts.join(", ")}) => ${table.typeName(returnType)}`
}

/** The parameter names a call of `fn` writes: an arrow's own, without the captures appended after them. */
const writtenNames = (fn: FunctionSig): string[] => {
  const out: string[] = []
  let i = 0
  while (i < fn.writtenArity() && i < fn.paramNames.length) {
    out.push(fn.paramNames[i])
    i = i + 1
  }
  return out
}

/**
 * How a refusal names argument `index` of a call of the function `name`. A call
 * written `xs.map(f)` arrives rewritten to a std template called on `xs`
 * (`arrays.ts`), so it is named as written: the method, counting the arguments
 * after the receiver. The receiver itself is never refused here: the rewrite
 * happens only on an array, which always matches the template's `T[]`.
 */
const argumentOf = (call: Node, name: string, index: i32): string => argumentWords(call, name, index, false)

/** The name a call spells its callee with, `spawn` for `s.spawn(...)`; the template's own name otherwise. */
const calleeSpelling = (call: Node, template: TemplateInfo): string => {
  const callee = call.children[0]
  return callee.kind === NodeKind.Member || callee.kind === NodeKind.Ident ? callee.text : template.sourceName
}

/** `argumentOf` at the start of a sentence. */
const argumentLead = (call: Node, name: string, index: i32): string => argumentWords(call, name, index, true)

const argumentWords = (call: Node, name: string, index: i32, capital: boolean): string => {
  const callee = call.children[0]
  const method = callee.kind === NodeKind.Ident ? rewrittenArrayMethod(callee.text) : ""
  if (method === "") {
    return `${capital ? "A" : "a"}rgument ${index + 1} of \`${name}\``
  }
  return `${capital ? "A" : "a"}rgument ${index} of \`${method}\``
}

/**
 * The refusal for a function argument whose signature is not its parameter's
 * function type, `wanted` spelled as the caller has it: as written while a
 * type parameter may still be unbound, and resolved once every one is.
 */
const mismatchMessage = (
  table: TypeTable,
  lead: string,
  fn: FunctionSig,
  param: Node,
  wanted: string
): string =>
  `${lead}: \`${fn.sourceName}\` is ` +
  `\`${functionTypeText(table, writtenNames(fn), fn.paramTypes, fn.returnType)}\`, and \`${param.children[0].text}\` is ` +
  `\`${wanted}\`; a function argument must have exactly its parameter's type`

/**
 * Resolve an annotation written in `template`'s declaration, with `bindings`
 * standing for its type parameters: in the template's own module, whose names
 * the annotation uses, exactly as an instantiation's signature is resolved.
 */
const resolveInTemplate = (template: TemplateInfo, annotation: Node, bindings: StringMap): i32 => {
  const home = template.home
  const saved = home.typeBindings
  home.typeBindings = bindings
  const type = resolveType(annotation, home)
  home.typeBindings = saved
  return type
}

/** Whether `annotation` mentions a type parameter of `names` that `bindings` has not bound yet. */
const mentionsUnbound = (annotation: Node, names: StringSet, bindings: StringMap): boolean => {
  const unbound = new StringSet()
  let i = 0
  while (i < names.size()) {
    const name = names.at(i)
    if (bindings.get(name, -1) < 0) {
      unbound.add(name)
    }
    i = i + 1
  }
  return unbound.size() > 0 && mentionsTypeParam(annotation, unbound)
}

/**
 * The refusal for a local passed for a function-typed parameter that holds no
 * function reference: it names the local's type. A reference written in an
 * arrow, outside the arrow's own scope, is a capture an arrow cannot make.
 */
const notFunctionLocal = (ctx: CheckContext, lead: string, name: string, type: i32): string =>
  ctx.table.isFnRef(ctx.table.stripNull(type))
    ? nestedCaptureMessage(name)
    : `${lead}; \`${name}\` is \`${ctx.table.typeName(type)}\`, which is not a function`

/**
 * The function a call gives the function-typed parameter at `index`, or
 * `null` once it has been refused: the name of a top-level function (or of a
 * function parameter of the body being checked, which passes its callee on),
 * or an arrow written right there. What it binds is unified into `bindings`,
 * so a type parameter that only the callee mentions is inferred from it.
 */
const resolveFunctionArgument = (
  ctx: CheckContext,
  call: Node,
  template: TemplateInfo,
  index: i32,
  arg: Node,
  names: StringSet,
  bindings: StringMap,
  scope: Scope
): FunctionSig | null => {
  const param = template.decl.children[1].children[index]
  const fnType = unwrapTypeParens(param.children[1])
  // The argument is no value, and the walks after this one read a type off
  // every node they visit; `void` is the one that says so.
  let written = arg
  ctx.program.nodeTypes[written.id] = T_VOID
  while (written.kind === NodeKind.Paren) {
    written = written.children[0]
    ctx.program.nodeTypes[written.id] = T_VOID
  }
  if (written.kind === NodeKind.Arrow) {
    return liftArrowArgument(ctx, call, template, index, written, names, bindings, scope)
  }
  const lead = `${argumentLead(call, template.sourceName, index)} must be the name of a top-level function or an arrow written at the call, because \`${param.children[0].text}\` is a function parameter, resolved at compile time`
  // WP51 (#3361): a reference held in a local, a field or an element is
  // passed as its tag, read once at its place among the arguments as
  // JavaScript reads it (#3362), and the template is instantiated once per
  // set of the slot's place, calling it through that set's dispatcher.
  let inLocal: Local | null = null
  if (written.kind === NodeKind.Ident) {
    inLocal = scope.lookup(written.text)
  }
  if (
    (inLocal !== null && ctx.table.isFnRef(ctx.table.stripNull(inLocal.type))) ||
    ((written.kind === NodeKind.Member || written.kind === NodeKind.Index) && rootedInLocal(written, scope))
  ) {
    const type = inLocal !== null ? scope.typeOf(inLocal) : checkExpression(ctx, written, scope, -1)
    if (type === T_ERROR) {
      return null
    }
    // A runner that checks the body it is handed takes no reference at all
    // (NL2734), whatever place the reference is read from.
    const runsAtCall = captureMode(template) === CAPTURE_CALL && !promisesAnswer(fnType)
    if (!runsAtCall && ctx.table.isFnRef(ctx.table.stripNull(type))) {
      return referenceArgument(ctx, call, template, index, arg, written, type, names, bindings, scope)
    }
    if (ctx.table.isFnRef(type)) {
      return referenceArgument(ctx, call, template, index, arg, written, type, names, bindings, scope)
    }
    if (inLocal !== null) {
      // A nullable reference is called only once narrowed.
      refuseOnce(
        ctx,
        arg,
        `\`${written.text}\` may be \`null\`, and \`${calleeSpelling(call, template)}\` calls it: pass it once a test such as \`${written.text} !== null\` has narrowed it`
      )
      return null
    }
    if (ctx.table.isFnRef(ctx.table.stripNull(type))) {
      // A test narrows a variable, not a field or an element, so a nullable
      // one is narrowed through a `const` that holds it.
      refuseOnce(
        ctx,
        arg,
        `\`${ctx.source.text.slice(written.start, written.end)}\` may be \`null\`, and \`${calleeSpelling(call, template)}\` calls it: pass it once a test such as \`f !== null\` has narrowed it, after \`const f = ${ctx.source.text.slice(written.start, written.end)}\``
      )
      return null
    }
    refuseOnce(
      ctx,
      arg,
      `${lead}; \`${ctx.source.text.slice(written.start, written.end)}\` is \`${ctx.table.typeName(type)}\`, which is not a function`
    )
    return null
  }
  if (written.kind !== NodeKind.Ident) {
    refuseOnce(
      ctx,
      arg,
      `${lead}; a function parameter is bound to a callee, not a value computed at run time`
    )
    return null
  }
  const name = written.text
  const inScope = scope.lookup(name)
  if (inScope !== null) {
    refuseOnce(ctx, arg, notFunctionLocal(ctx, lead, name, scope.typeOf(inScope)))
    return null
  }
  if (ctx.capturesOuter(name)) {
    let outer: Local | null = null
    if (ctx.arrowOuterScopes.length > 0) {
      outer = ctx.arrowOuterScopes[0].lookup(name)
    }
    if (outer !== null && !capturesNothing(ctx.arrowMode())) {
      refuseOnce(ctx, arg, notFunctionLocal(ctx, lead, name, ctx.arrowOuterScopes[0].typeOf(outer)))
    } else {
      refuseOnce(ctx, arg, outerFunctionMessage(ctx, name, false))
    }
    return null
  }
  const bound = ctx.functionBindings.get(name)
  const fn = bound ?? ctx.signature(name)
  if (fn === null) {
    if (ctx.template(name) !== null) {
      refuseOnce(
        ctx,
        arg,
        `\`${name}\` is generic, so it names no one function to pass as ${argumentOf(call, template.sourceName, index)}; ` +
          `pass an arrow that calls it, such as \`(x) => ${name}(x)\``
      )
      return null
    }
    if (ctx.program.constant(name) !== null) {
      refuseOnce(ctx, arg, `${lead}; \`${name}\` is a constant, and a constant is never a function`)
      return null
    }
    refuseOnce(ctx, arg, `Unknown function \`${name}\``)
    return null
  }
  if (fn.variadic) {
    // Its call lists its arguments' types, which a function parameter's fixed
    // list does not have.
    refuseOnce(
      ctx,
      arg,
      `${argumentLead(call, template.sourceName, index)}: \`${name}\` is a variadic C function, which only a call that names it reaches; pass an arrow that calls it`
    )
    return null
  }
  if (fn.restIndex >= 0) {
    // Called through the parameter, the gathered array would be one argument
    // where Node gathers every argument into the rest.
    refuseOnce(
      ctx,
      arg,
      `${argumentLead(call, template.sourceName, index)}: \`${name}\` has a rest parameter, which a call through a function parameter does not gather; declare it \`${fn.paramNames[fn.restIndex]}: T[]\` to pass it here`
    )
    return null
  }
  const wanted = fnType.children[0].children
  if (fn.writtenArity() !== wanted.length) {
    // Said now, in the words of the exact-type rule, rather than as a type
    // parameter the callee failed to bind.
    refuseOnce(
      ctx,
      arg,
      mismatchMessage(
        ctx.table,
        argumentLead(call, template.sourceName, index),
        fn,
        param,
        template.home.textOf(fnType)
      )
    )
    return null
  }
  let k = 0
  while (k < wanted.length && k < fn.writtenArity()) {
    unifyAnnotation(ctx, template.home, wanted[k].children[1], fn.paramTypes[k], names, bindings)
    k = k + 1
  }
  if (fn.isAsync() !== promisesAnswer(fnType)) {
    refuseOnce(
      ctx,
      arg,
      asyncArgumentMessage(argumentLead(call, template.sourceName, index), param, fn.isAsync())
    )
    return null
  }
  unifyAnnotation(ctx, template.home, answerAnnotation(fnType), fn.returnType, names, bindings)
  return fn
}

/**
 * Whether the field or element read `expr` starts from a local or `this`, so
 * it is a place that may hold a function reference. A member of a builtin
 * namespace or a module, such as `Math.abs`, starts from neither and is left
 * to the refusal of a function argument that names no function (NL2339).
 */
const rootedInLocal = (expr: Node, scope: Scope): boolean => {
  let root = expr
  while (root.kind === NodeKind.Member || root.kind === NodeKind.Index || root.kind === NodeKind.Paren) {
    root = root.children[0]
  }
  return root.kind === NodeKind.This || (root.kind === NodeKind.Ident && scope.lookup(root.text) !== null)
}

/** Whether an argument of `call` after `arg` assigns the local `name`. */
const laterArgumentAssigns = (call: Node, arg: Node, name: string): boolean => {
  for (const child of call.children) {
    if (child.kind === NodeKind.List) {
      let after = false
      for (const each of child.children) {
        if (after && assignsName(each, name)) {
          return true
        }
        if (each === arg) {
          after = true
        }
      }
    }
  }
  return false
}

/**
 * WP51 stage 2: the reference `written` (a local, field or element of
 * reference type `type`) given for the function parameter at `index`, passed
 * as a value: the call reads it once, at its place among the arguments, and
 * the instance takes it in a reference slot (`referenceStandIn`, #3361). Each
 * call through the slot is a call through a reference, resolved over its
 * place's set like any other (`src/features/fnrefs/places.ts`). A form that runs its function away
 * from the call — on another thread, in a task, a region or over a secret —
 * takes no reference: its arrow captures by its own rules, and a reference
 * call is no part of them (NL2734).
 */
const referenceArgument = (
  ctx: CheckContext,
  call: Node,
  template: TemplateInfo,
  index: i32,
  arg: Node,
  written: Node,
  type: i32,
  names: StringSet,
  bindings: StringMap,
  scope: Scope
): FunctionSig | null => {
  const param = template.decl.children[1].children[index]
  const fnType = unwrapTypeParens(param.children[1])
  const shown = ctx.source.text.slice(written.start, written.end)
  if (captureMode(template) !== CAPTURE_CALL || promisesAnswer(fnType)) {
    refuseOnce(
      ctx,
      arg,
      `\`${shown}\` is a function reference: \`${calleeSpelling(call, template)}\` takes a top-level function or an arrow named at the call`
    )
    return null
  }
  if (written.kind === NodeKind.Ident && laterArgumentAssigns(call, arg, written.text)) {
    // The arrow's capture of the local is read once every argument has run,
    // where JavaScript reads the argument at its own position.
    refuseOnce(
      ctx,
      arg,
      `\`${shown}\` is assigned by a later argument of \`${calleeSpelling(call, template)}\`, and the call reads it after its arguments where JavaScript reads it before them: read it into a \`const\` first and pass the \`const\``
    )
    return null
  }
  const wanted = fnType.children[0].children
  const params = ctx.table.fnRefParamsOf(type)
  if (params.length !== wanted.length) {
    refuseOnce(
      ctx,
      arg,
      `${argumentLead(call, template.sourceName, index)}: \`${shown}\` is \`${ctx.table.typeName(type)}\`, ` +
        `and \`${param.children[0].text}\` is \`${template.home.textOf(fnType)}\`; a function argument must have exactly its parameter's type`
    )
    return null
  }
  let k = 0
  while (k < wanted.length && k < params.length) {
    unifyAnnotation(ctx, template.home, wanted[k].children[1], params[k], names, bindings)
    k = k + 1
  }
  unifyAnnotation(
    ctx,
    template.home,
    answerAnnotation(fnType),
    ctx.table.fnRefResultOf(type),
    names,
    bindings
  )
  // The reference is a value: the call passes it, read once at its place
  // among the arguments, and the instance calls it through its slot's set.
  let paren = arg
  ctx.program.nodeTypes[paren.id] = -1
  while (paren.kind === NodeKind.Paren) {
    paren = paren.children[0]
    ctx.program.nodeTypes[paren.id] = -1
  }
  if (checkExpression(ctx, arg, scope, -1) === T_ERROR) {
    return null
  }
  return referenceStandIn(ctx, written, type)
}

/**
 * The stand-in `functionArgs` holds for a reference passed to a function
 * parameter (#3361): a signature of the reference's type, named apart from
 * every other, which the instantiation keys and mangles as `fn.ref.<name>`
 * and `src/features/fnrefs/places.ts` renames for the set the slot holds. A slot of
 * the instance being checked passes on its own stand-in, so a template that
 * passes its reference to itself, or round a cycle of templates, makes no
 * new instantiation each time.
 */
const referenceStandIn = (ctx: CheckContext, written: Node, type: i32): FunctionSig => {
  const instance = ctx.currentInstance
  if (instance !== null && written.kind === NodeKind.Ident) {
    let k = 0
    const names = instance.sig.paramNames
    const types = instance.sig.paramTypes
    while (k < instance.refSlots.length && k < instance.refStandIns.length) {
      const slot = instance.refSlots[k]
      if (
        slot >= 0 &&
        slot < names.length &&
        slot < types.length &&
        names[slot] === written.text &&
        types[slot] === type
      ) {
        return instance.refStandIns[k]
      }
      k = k + 1
    }
  }
  const counter = ctx.peers.length > 0 ? ctx.peers[0].program : ctx.program
  const fn = new FunctionSig(
    `s${counter.refSlotCount}`,
    ctx.source.text.slice(written.start, written.end),
    written
  )
  counter.refSlotCount = counter.refSlotCount + 1
  fn.refSlotType = type
  fn.origin = ctx.source
  fn.returnType = ctx.table.fnRefResultOf(type)
  const params = ctx.table.fnRefParamsOf(type)
  let i = 0
  for (const param of params) {
    fn.paramNames.push(`$a${i}`)
    fn.paramTypes.push(param)
    i = i + 1
  }
  return fn
}

/**
 * WP49: what a function type answers — `T` of a `(...) => Promise<T>`, which
 * is the type an async function's signature carries, or the return as
 * written. Only a function-typed parameter spells a promise in a function
 * type, and only an async function or arrow is passed for one.
 */
const answerAnnotation = (fnType: Node): Node => {
  const promised = promiseArgument(fnType.children[1])
  return promised ?? fnType.children[1]
}

/** `(...) => Promise<T>`: a function type only an async function fits. */
const promisesAnswer = (fnType: Node): boolean => promiseArgument(fnType.children[1]) !== null

/** An async function passed where the parameter is not `=> Promise<T>`, or the other way. */
const asyncArgumentMessage = (lead: string, param: Node, isAsync: boolean): string => {
  const name = param.children[0].text
  return isAsync
    ? `${lead} is \`async\`, and \`${name}\` does not return a \`Promise<T>\`: an async function is passed only where the function type says it is awaited`
    : `${lead} is not \`async\`, and \`${name}\` returns a \`Promise<T>\`: only an async function or an \`async\` arrow is passed where the function type is awaited`
}

/**
 * An arrow given for the function-typed parameter at `index`: its parameters'
 * types — as written, or as the function type says once the value arguments
 * have bound what it mentions — and then its body, checked where it stands.
 * A result type the function type leaves to a type parameter nothing else has
 * bound is inferred from a concise body; a block body has many `return`s and
 * has to say.
 */
const liftArrowArgument = (
  ctx: CheckContext,
  call: Node,
  template: TemplateInfo,
  index: i32,
  arrow: Node,
  names: StringSet,
  bindings: StringMap,
  scope: Scope
): FunctionSig | null => {
  const param = template.decl.children[1].children[index]
  const fnType = unwrapTypeParens(param.children[1])
  const wanted = fnType.children[0].children
  const returns = answerAnnotation(fnType)
  const params = arrow.children[1].children
  const isAsync = (arrow.flags & FLAG_ASYNC) !== 0
  if (isAsync !== promisesAnswer(fnType)) {
    refuseOnce(
      ctx,
      arrow,
      asyncArgumentMessage(argumentLead(call, template.sourceName, index), param, isAsync)
    )
    return null
  }
  if (params.length !== wanted.length) {
    refuseOnce(
      ctx,
      arrow,
      `The arrow passed as ${argumentOf(call, template.sourceName, index)} takes ${params.length} ` +
        `parameter(s), and \`${param.children[0].text}\` is \`${template.home.textOf(fnType)}\``
    )
    return null
  }
  const types: i32[] = []
  // Each element is read into a local before anything is called, which is
  // what keeps the bounds proof: a call may reach an array, so a length fact
  // does not survive one.
  let k = 0
  while (k < params.length && k < wanted.length) {
    const written = params[k]
    const expected = wanted[k].children[1]
    const annotation = written.children[1]
    if (annotation.kind === NodeKind.Empty) {
      types.push(-1)
    } else if (unwrapTypeParens(annotation).kind === NodeKind.TypeFunction) {
      refuseOnce(ctx, annotation, functionTypeHereMessage(written.children[0].text, "an arrow"))
      return null
    } else {
      const type = resolveType(annotation, ctx)
      if (type === T_ERROR) {
        return null
      }
      unifyAnnotation(ctx, template.home, expected, type, names, bindings)
      types.push(type)
    }
    k = k + 1
  }
  const resolved: i32[] = []
  k = 0
  while (k < params.length && k < wanted.length && k < types.length) {
    const written = params[k]
    const expected = wanted[k].children[1]
    const given = types[k]
    if (given >= 0) {
      resolved.push(given)
    } else if (mentionsUnbound(expected, names, bindings)) {
      refuseOnce(
        ctx,
        written,
        `Cannot infer the type of \`${written.children[0].text}\` in the arrow passed to ` +
          `\`${template.sourceName}\`: \`${template.home.textOf(expected)}\` mentions a type parameter no ` +
          "other argument binds; annotate the parameter"
      )
      return null
    } else {
      const type = resolveInTemplate(template, expected, bindings)
      if (type === T_ERROR) {
        return null
      }
      resolved.push(type)
    }
    k = k + 1
  }
  let returnType = -1
  let annotated = arrow.children[2]
  if (isAsync && annotated.kind !== NodeKind.Empty) {
    const promised = promiseArgument(annotated)
    if (promised === null) {
      refuseOnce(ctx, annotated, ASYNC_RETURN_MESSAGE)
      return null
    }
    annotated = promised
  }
  if (annotated.kind !== NodeKind.Empty) {
    returnType = resolveType(annotated, ctx)
    if (returnType === T_ERROR) {
      return null
    }
  } else if (!mentionsUnbound(returns, names, bindings)) {
    returnType = resolveInTemplate(template, returns, bindings)
    if (returnType === T_ERROR) {
      return null
    }
  } else if (arrow.children[3].kind === NodeKind.Block && isVoidSpawnTemplate(template)) {
    // A task with no destination answers nothing, so a block body is `void`.
    returnType = T_VOID
  } else if (arrow.children[3].kind === NodeKind.Block) {
    refuseOnce(
      ctx,
      arrow,
      `The arrow passed to \`${template.sourceName}\` needs a return type annotation: its result is ` +
        `\`${template.home.textOf(returns)}\`, which only its body could bind, and a block body's type is not inferred`
    )
    return null
  }
  const callee = call.children[0]
  const forEach = callee.kind === NodeKind.Ident && rewrittenArrayMethod(callee.text) === "forEach"
  const fn = liftArrow(ctx, arrow, resolved, returnType, scope, captureMode(template), forEach)
  if (fn === null) {
    return null
  }
  unifyAnnotation(ctx, template.home, returns, fn.returnType, names, bindings)
  return fn
}

/**
 * The `CAPTURE_*` mode of an arrow given to an instantiation of `template`. A
 * data-parallel form's arrow and a scope's task capture by their own rules;
 * `expose` and `exposeWith` keep theirs capturing nothing, so a secret's
 * plaintext has no way out but the result (`docs/security/secret.md`), and so
 * do `nish/threads`'s own helpers, which only forward what a form was given.
 * Every other function runs the arrow, if at all, before its call returns.
 */
const captureMode = (template: TemplateInfo): i32 => {
  const role = parallelRole(template)
  if (role === PAR_SPAWN) {
    return CAPTURE_TASK
  }
  if (role === PAR_MAP || role === PAR_REDUCE || role === PAR_MAP_NEW || role === PAR_FROM) {
    return CAPTURE_PARALLEL
  }
  if (isRegionRunner(template)) {
    return CAPTURE_REGION
  }
  return role !== PAR_NONE || isExposeTemplate(template) ? CAPTURE_NONE : CAPTURE_CALL
}

/** The type parameter of `std/array.ts`'s `reduce` and `reduceIndexed` that is the accumulator. */
export const REDUCE_ACCUMULATOR: string = "A"

/** The refusal of a `reduce` whose accumulator is `spelling`, which is neither a number nor a boolean. */
export const reduceAccumulatorText = (spelling: string): string =>
  `The accumulator of \`reduce\` is a number or a boolean, not ${spelling}: every step would build a new one, so build the answer in a \`for\` loop that pushes or assigns, or \`join\` an array to build a string`

/** Whether `template` is one of the two folds of `std/array.ts`, under whatever name it was imported. */
const isReduceTemplate = (template: TemplateInfo): boolean => {
  if (template.sourceName !== "reduce" && template.sourceName !== "reduceIndexed") {
    return false
  }
  const home = template.home.program
  return isArrayModule(home.packageName, home.source.path)
}

/**
 * What a refusal of the types `left` and `right` together adds inside a
 * callback of `reduce`, or `""` where neither is the accumulator's. The
 * accumulator's type comes from the first value alone, so a bare `0` over an
 * array of records is an `i32` however the callback sums, and the fix is at
 * the other end of the call from the error. A narrow or unsigned type gets
 * no advice, since a sum in it would wrap where Node's does not.
 */
export const reduceStartHint = (ctx: CheckContext, left: i32, right: i32): string => {
  const current = ctx.current
  if (current === null) {
    return ""
  }
  const accumulator = current.returnType
  const other = left === accumulator ? right : left
  if ((left !== accumulator && right !== accumulator) || !isFoldStart(other)) {
    return ""
  }
  const parents = new ParentTable(ctx.program.file, ctx.program.nodeTypes.length)
  let args = linkedParent(parents, current.decl)
  while (args !== null && args.kind === NodeKind.Paren) {
    args = linkedParent(parents, args)
  }
  const call: Node | null = args === null ? null : linkedParent(parents, args)
  if (call === null) {
    return ""
  }
  return arrayMethodOfLocal(call.children[0].text) === "reduce" ? foldStartText(ctx.table, other) : ""
}

/** Whether `reduceStartHint` may name `type` as the accumulator to start from. */
const isFoldStart = (type: i32): boolean => type === T_F64 || type === T_F32 || type === T_I64

/** The advice itself: declare the first value with the type the fold works in. */
const foldStartText = (table: TypeTable, type: i32): string => {
  const name = table.typeName(type)
  return `; the accumulator of \`reduce\` has the type of its first value, so pass a typed one, \`const zero: ${name} = 0\`, as the second argument`
}

/** A numeric literal, negated or not, whose type is whatever its context says it is. */
export const isContextualLiteral = (arg: Node): boolean =>
  arg.kind === NodeKind.Number ||
  (arg.kind === NodeKind.Unary && arg.text === "-" && arg.children[0].kind === NodeKind.Number)

/** `(a, b) => ...`: how a lifted arrow is named in a diagnostic and in an instantiation's display name. */
const arrowDisplayName = (arrow: Node): string => {
  const names: string[] = []
  for (const param of arrow.children[1].children) {
    names.push(param.children[0].text)
  }
  return `(${names.join(", ")}) => ...`
}

/**
 * Lift an arrow argument into a function of its own and check its body now,
 * where it was written (WP29).
 *
 * The body is checked into the enclosing function's side tables — its nodes
 * are the enclosing function's nodes, and the enclosing body is checked once
 * per instantiation, so each node still has exactly one answer — and an arrow
 * inside an instantiation's body shares that instantiation's tables for the
 * passes after this one. It sees its parameters and the module's top-level
 * names, and a name of the function around it is a capture (`capturesOuter`):
 * read as `mode` allows, which for every arrow but one given to `expose` or
 * `exposeWith` is a `const` local or a parameter (`captureOuter`).
 *
 * The symbol is the enclosing function's and a counter, behind a `$`, which is
 * unique in the module because the enclosing symbol is. `returnType` is -1 when
 * the concise body's own type is the result.
 */
const liftArrow = (
  ctx: CheckContext,
  arrow: Node,
  types: i32[],
  returnType: i32,
  outer: Scope,
  mode: i32,
  forEach: boolean
): FunctionSig | null => {
  // Checked twice in one body (a caller that re-checks an argument): the arrow
  // is lifted once, and the call node's table slot for it says which.
  const existing = ctx.program.nodeCallees[arrow.id]
  if (existing !== null) {
    return existing
  }
  const enclosing = ctx.current
  if (enclosing === null) {
    refuseOnce(ctx, arrow, arrowElsewhereMessage())
    return null
  }
  const fn = new FunctionSig(`${enclosing.name}$arrow${enclosing.arrowCount}`, arrowDisplayName(arrow), arrow)
  enclosing.arrowCount = enclosing.arrowCount + 1
  fn.origin = ctx.source
  fn.role = ROLE_FUNCTION
  fn.lifted = true
  fn.returnType = returnType < 0 ? T_ERROR : returnType
  fn.returnSpelling = annotationSpelling(ctx, true, arrow.children[2])
  const scope = new Scope(null)
  let k = 0
  for (const param of arrow.children[1].children) {
    const name = param.children[0].text
    const type = k < types.length ? types[k] : T_ERROR
    const local = new Local(name, type, false, STORAGE_PARAM)
    // Inside an instantiation an arrow's parameter may be a `T`, and the rule
    // that a `T` has only its constraint's members has to see it; where it
    // came from is not followed through a lifted arrow, so it fails closed.
    local.origin = ctx.typeBindings.size() === 0 ? null : unknownOrigin(param)
    local.typedArray = annotationSpelling(ctx, true, param.children[1])
    if (!scope.declare(local)) {
      refuseOnce(ctx, param, `Duplicate parameter \`${name}\``)
      return null
    }
    fn.paramNames.push(name)
    fn.paramTypes.push(type)
    k = k + 1
  }
  const enclosingInstance = enclosing.instance
  if (enclosingInstance !== null) {
    const shared = new Instantiation(null, enclosingInstance.typeArgs, fn, enclosingInstance.bindings, 0)
    shared.shareTablesOf(enclosingInstance)
    shared.owner = enclosingInstance.owner
    shared.from = enclosingInstance
    fn.instance = shared
  }
  ctx.program.nodeCallees[arrow.id] = fn

  const savedErrored = ctx.errored
  const savedLoopKinds = ctx.loopKinds
  const savedLoopBreaks = ctx.loopBreaks
  const savedLoopLabels = ctx.loopLabels
  const savedLoopFrames = ctx.loopFrames
  const savedFlowFrames = ctx.flowFrames
  const savedStatement = ctx.statementExpression
  const savedAwaitStatement = ctx.awaitStatement
  const savedFunctions = ctx.functionBindings
  ctx.arrowOuterScopes.push(outer)
  ctx.arrowOuterFunctions.push(savedFunctions)
  ctx.arrowFns.push(fn)
  ctx.arrowScopes.push(scope)
  ctx.arrowModes.push(mode)
  fn.captureHost = enclosing
  fn.capturesForCall = mode === CAPTURE_CALL
  fn.forEachCallback = forEach
  ctx.functionBindings = new FunctionBindings()
  ctx.current = fn
  ctx.errored = false
  ctx.loopKinds = []
  ctx.loopBreaks = []
  ctx.loopLabels = []
  ctx.loopFrames = []
  ctx.flowFrames = []
  ctx.statementExpression = null
  // WP49: the arrow's body is not the statement it is written in, so an
  // `await` there stands at the top of its own statement or nowhere.
  ctx.awaitStatement = null
  checkSignatureBody(ctx, fn, scope, returnType < 0)
  ctx.current = enclosing
  ctx.awaitStatement = savedAwaitStatement
  ctx.loopKinds = savedLoopKinds
  ctx.loopBreaks = savedLoopBreaks
  ctx.loopLabels = savedLoopLabels
  ctx.loopFrames = savedLoopFrames
  ctx.flowFrames = savedFlowFrames
  ctx.statementExpression = savedStatement
  ctx.functionBindings = savedFunctions
  ctx.arrowOuterScopes.pop()
  ctx.arrowOuterFunctions.pop()
  ctx.arrowFns.pop()
  ctx.arrowScopes.pop()
  ctx.arrowModes.pop()
  if (fn.poisoned) {
    // The arrow's own diagnostic stands for the call around it.
    ctx.errored = true
    return null
  }
  ctx.errored = savedErrored
  ctx.program.functions.push(fn)
  return fn
}

/**
 * An arrow in a value position (WP51 stage 3), lifted capturing what a stored
 * arrow may (WP93 S4, `CAPTURE_VALUE`): the generated function a reference to
 * it names, or null after a refusal.
 *
 * @param ctx The checking context, inside the function the arrow is written in.
 * @param arrow The arrow.
 * @param types Its parameters' types.
 * @param returnType Its result type, or -1 when its concise body's type is.
 * @param outer The scope the arrow is written in.
 * @returns The lifted function, or null.
 */
export const liftValueArrow = (
  ctx: CheckContext,
  arrow: Node,
  types: i32[],
  returnType: i32,
  outer: Scope
): FunctionSig | null => liftArrow(ctx, arrow, types, returnType, outer, CAPTURE_VALUE, false)

/**
 * Report a refusal about a function argument once per node (WP29). The call
 * that makes it may sit in a template's body, which is checked once per
 * instantiation, and a mistake written once is reported once: the same rule
 * `refuseParameterMember` follows (`CheckContext.errorOnce`).
 */
export const refuseOnce = (ctx: CheckContext, node: Node, message: string): void => {
  ctx.errorOnce(node, node.start, message)
}

/**
 * The refusal for an arrow written outside any function body: WP51 stage 3
 * lifts a capture-free arrow from the function it is written in, and there is
 * none.
 */
export const arrowElsewhereMessage = (): string =>
  "an arrow outside a function has no body to be lifted from: declare it as a top-level function and name it"

/** The refusal for an arrow given to `expose` or `exposeWith` that reads a name of the function it is written in. */
const capturedMessage = (name: string): string =>
  `The arrow reads \`${name}\`, which belongs to the function it is written in: an arrow given to \`expose\` or ` +
  "`exposeWith` reads only its own parameters and the module's top-level names, so nothing it computes from the " +
  "plaintext leaves but its result; pass what it needs as `exposeWith`'s argument"

/**
 * WP46: an arrow given to `region`, `regionWith`, `enter`, `enterWith`, `child`
 * or `childWith` uses `name`, a local or parameter of the function it is
 * written in. Such an arrow allocates in the region, and a capture would put
 * memory outside the region within its reach. A read and a write are both
 * refused here, so the remedy covers both.
 */
const regionCapturedMessage = (name: string): string =>
  `The arrow uses \`${name}\`, which belongs to the function it is written in: an arrow given to \`region\`, ` +
  "`regionWith`, `enter`, `enterWith`, `child` or `childWith` reads only its own parameters and the module's " +
  "top-level names, so nothing of the function around it is captured; a value can come in as `regionWith`'s, " +
  "`enterWith`'s or `childWith`'s argument, a function can be declared at the top level, and a result can leave " +
  "as what `enter` or `enterWith` answers, within the rules under Regions in docs/LANGUAGE.md"

/** The refusal for an arrow of mode `mode`, which captures nothing, reading `name`. */
const noCaptureMessage = (mode: i32, name: string): string =>
  mode === CAPTURE_REGION ? regionCapturedMessage(name) : capturedMessage(name)

/**
 * What an arrow given to one of the six region calls is told about `name`, a
 * function parameter of a function around it, before `rest` says what can be
 * done. It is refused as a local is, but the local's remedy, handing it in as
 * the argument, would not compile: a function parameter is not a value.
 */
const regionFunctionMessage = (name: string, rest: string): string =>
  `The arrow uses \`${name}\`, a function parameter of the function it is written in: an arrow given to \`region\`, ` +
  "`regionWith`, `enter`, `enterWith`, `child` or `childWith` reads only its own parameters and the module's " +
  "top-level names, so nothing of the function around it is captured, and a function parameter is not a value " +
  `\`regionWith\`, \`enterWith\` or \`childWith\` can take as its argument; ${rest}`

/**
 * What to do about `name`, bound to `fn`, instead of using it in a region
 * arrow. Only a direct call has a fix, and only where its answer is copied
 * into the region: region memory may not keep outer memory. A nested arrow is
 * told of none, because the arrow around it cannot call `name` either. Nor is a
 * generic function's: `fn` is this instantiation's, so an answer written `T`
 * cannot be told from one written `i32`, and the diagnostic stands for every
 * instantiation, where another `T` may not be copied.
 */
const regionFunctionRemedy = (ctx: CheckContext, name: string, fn: FunctionSig, called: boolean): string => {
  const answer = ctx.table.baseOf(fn.returnType)
  const copied = isNumeric(answer) || answer === T_BOOL || ctx.table.isEnum(answer)
  return called && copied && ctx.arrowFns.length === 1 && ctx.typeBindings.size() === 0
    ? `a call of \`${name}\` can be made outside the arrow instead, when its arguments exist there and it makes no ` +
        "child region, and its answer handed in as `regionWith`'s or `enterWith`'s argument; " +
        `any other use of \`${name}\` has to stay outside the arrow`
    : `whatever uses \`${name}\` has to be done in the function it belongs to, outside the arrow`
}

/** What `name`, a function parameter of a function around the region arrow being checked, is bound to, or `null`. */
export const regionOuterFunction = (ctx: CheckContext, name: string): FunctionSig | null =>
  ctx.arrowMode() === CAPTURE_REGION ? ctx.outerFunction(name) : null

/** The refusal for an arrow that captures nothing using `name` of a function around it, other than to assign it. */
const uncapturedMessage = (ctx: CheckContext, name: string, called: boolean): string => {
  const fn = regionOuterFunction(ctx, name)
  return fn === null
    ? noCaptureMessage(ctx.arrowMode(), name)
    : regionFunctionMessage(name, regionFunctionRemedy(ctx, name, fn, called))
}

/** The refusal for an arrow that captures nothing assigning `name` of a function around it. */
export const uncapturedWriteMessage = (ctx: CheckContext, name: string): string =>
  regionOuterFunction(ctx, name) !== null
    ? regionFunctionMessage(name, "a function parameter cannot be assigned, inside the arrow or outside it")
    : noCaptureMessage(ctx.arrowMode(), name)

/** The refusal for `this` in an arrow argument, by the arrow's `CAPTURE_*` mode. */
export const thisCaptureMessageFor = (mode: i32): string => {
  if (mode === CAPTURE_TASK) {
    return taskThisCaptureMessage()
  }
  if (mode === CAPTURE_PARALLEL) {
    return thisCaptureMessage()
  }
  if (mode === CAPTURE_VALUE) {
    return valueThisCaptureMessage()
  }
  return mode === CAPTURE_CALL ? callThisCaptureMessage() : noCaptureMessage(mode, "this")
}

/**
 * The refusal for a function parameter of the function around an arrow that
 * the arrow names: `expose`'s arrow is told it captures nothing, any other the
 * reason a function parameter is out of its reach. `called` says the arrow
 * calls it, rather than passing it on, which decides what a region arrow is told.
 */
export const outerFunctionMessage = (ctx: CheckContext, name: string, called: boolean): string =>
  capturesNothing(ctx.arrowMode()) ? uncapturedMessage(ctx, name, called) : functionParamCaptureMessage(name)

/**
 * WP29: `expr` names `name` in a function an arrow argument is written inside
 * (`capturesOuter` has said so). An arrow argument reads a `const` local or a
 * parameter of the function it is written directly in, unless it is given to
 * `expose` or `exposeWith`: the local becomes a parameter of the arrow,
 * declared in its parameter scope so that every later read of the name finds
 * it, and appended to its signature after the parameters it wrote, with the
 * outer local remembered in `captures` for the call to pass. Anything else is
 * refused, with the reason the arrow's mode gives. Answers the parameter, or
 * `null` once it has refused.
 */
export const captureOuter = (ctx: CheckContext, expr: Node, name: string): Local | null => {
  const depth = ctx.arrowFns.length
  const mode = ctx.arrowMode()
  if (
    depth === 0 ||
    depth > ctx.arrowScopes.length ||
    depth > ctx.arrowModes.length ||
    capturesNothing(mode)
  ) {
    refuseOnce(ctx, expr, uncapturedMessage(ctx, name, false))
    return null
  }
  if (depth > 1 || ctx.arrowOuterScopes.length !== 1) {
    refuseOnce(ctx, expr, nestedCaptureMessage(name))
    return null
  }
  const outer = ctx.arrowOuterScopes[0].lookup(name)
  if (outer === null) {
    // A compile-time function parameter of the function around the arrow.
    refuseOnce(ctx, expr, functionParamCaptureMessage(name))
    return null
  }
  // A scope's task is told about itself: it runs when the scope joins.
  const task = mode === CAPTURE_TASK
  if (name === "this") {
    refuseOnce(ctx, expr, thisCaptureMessageFor(mode))
    return null
  }
  if (outer.mutable) {
    let message = letCaptureMessage(name)
    if (task) {
      message = taskLetCaptureMessage(name)
    } else if (mode === CAPTURE_CALL) {
      message = callLetCaptureMessage(name)
    } else if (mode === CAPTURE_VALUE) {
      message = valueLetCaptureMessage(name)
    }
    // The fix binds the value to a `const`, which only a capture the rule then admits makes progress.
    const host = ctx.arrowFns[0].captureHost
    const kept = captureTypeMessage(ctx.program, ctx.table, name, ctx.arrowOuterScopes[0].typeOf(outer), mode)
    const edits: Edit[] =
      host === null || kept.length > 0
        ? []
        : letCaptureEdits(ctx.source.text, host.decl, ctx.arrowFns[0].decl, name)
    if (edits.length > 0) {
      ctx.errorOnceFix(expr, message, edits)
    } else {
      refuseOnce(ctx, expr, message)
    }
    return null
  }
  // A `const` cannot change, so a narrowing in force at the call holds for
  // as long as the body runs: `if (p !== null)` around the call is enough.
  const type = ctx.arrowOuterScopes[0].typeOf(outer)
  const why = captureTypeMessage(ctx.program, ctx.table, name, type, mode)
  if (why.length > 0) {
    refuseOnce(ctx, expr, why)
    return null
  }
  const fn = ctx.arrowFns[depth - 1]
  const inner = new Local(name, type, false, STORAGE_PARAM)
  inner.origin = outer.origin
  inner.typedArray = outer.typedArray
  inner.captureOf = outer
  if (!ctx.arrowScopes[depth - 1].declare(inner)) {
    refuseOnce(ctx, expr, capturedMessage(name))
    return null
  }
  fn.paramNames.push(name)
  fn.paramTypes.push(type)
  fn.captures.push(outer)
  return inner
}

/**
 * Refuse `fn` against its parameter's function type once every type parameter
 * is bound, and answer `false` for the caller to return. The message is built
 * here rather than in `matchFunctionArguments`'s loop because it is built once,
 * on the way out of that loop: the diagnostic keeps it, and no pass continues
 * after it, so there is nothing for a pass to leave behind. `foldStart` asks
 * for `foldStartText`'s advice on the end of it.
 */
const refuseResolvedMismatch = (
  ctx: CheckContext,
  arg: Node,
  lead: string,
  fn: FunctionSig,
  param: Node,
  names: string[],
  types: i32[],
  returnType: i32,
  foldStart: boolean
): boolean => {
  const hint = foldStart ? foldStartText(ctx.table, fn.returnType) : ""
  const wanted = functionTypeText(ctx.table, names, types, returnType)
  refuseOnce(ctx, arg, `${mismatchMessage(ctx.table, lead, fn, param, wanted)}${hint}`)
  return false
}

/**
 * Every function argument of a request against the function type its
 * parameter has once every type parameter is bound (WP29). They must agree
 * exactly — the body calls the callee with the parameter's types and reads
 * the parameter's result type — so the check is here, at the call that chose
 * the callee, rather than as an error inside the template's body.
 */
const matchFunctionArguments = (
  ctx: CheckContext,
  call: Node,
  template: TemplateInfo,
  bindings: StringMap,
  functions: FunctionSig[],
  args: Node
): boolean => {
  const table = ctx.table
  let k = 0
  let i = 0
  for (const param of template.decl.children[1].children) {
    if (isFunctionParameter(param) && k < functions.length) {
      const fn = functions[k]
      const fnType = unwrapTypeParens(param.children[1])
      const wanted = fnType.children[0].children
      const names: string[] = []
      const types: i32[] = []
      for (const inner of wanted) {
        names.push(inner.children[0].text)
        const type = resolveInTemplate(template, inner.children[1], bindings)
        if (type === T_ERROR) {
          return false
        }
        types.push(type)
      }
      const returnType = resolveInTemplate(template, answerAnnotation(fnType), bindings)
      if (returnType === T_ERROR || fn.isAsync() !== promisesAnswer(fnType)) {
        return false
      }
      // WP29: an arrow's captures follow the parameters it wrote, and are no
      // part of the function type it is matched against.
      let same = fn.writtenArity() === types.length
      let j = 0
      while (same && j < types.length && j < fn.paramTypes.length) {
        const got = fn.paramTypes[j]
        const want = types[j]
        same = canonicalArgument(table, got) === canonicalArgument(table, want)
        j = j + 1
      }
      same = same && canonicalArgument(table, fn.returnType) === canonicalArgument(table, returnType)
      if (!same) {
        return refuseResolvedMismatch(
          ctx,
          args.children[i],
          argumentLead(call, template.sourceName, i),
          fn,
          param,
          names,
          types,
          returnType,
          isReduceTemplate(template) && isFoldStart(fn.returnType) && fn.returnType !== returnType
        )
      }
      k = k + 1
    }
    i = i + 1
  }
  return true
}

/**
 * `$` separates a generic's name from its type arguments in every symbol the
 * compiler emits, so a *declared* name may not contain one — a class literally
 * called `Box$i32` would be the same symbol as `Box<i32>`. Locals, parameters
 * and fields keep it; only names that become symbols are restricted, which is
 * what makes the encoding injective.
 */
export const rejectDollarInSymbolName = (
  ctx: CheckContext,
  name: string,
  what: string,
  node: Node
): boolean => {
  if (name.indexOf("$") < 0) {
    return false
  }
  ctx.error(
    node,
    `\`${name}\` cannot be the name of ${what === "interface" ? "an" : "a"} ${what} in ${LANGUAGE}: \`$\` separates a generic's name from its ` +
      "type arguments in the symbols the compiler emits"
  )
  return true
}

/**
 * The rules about a class's generic methods that belong to the *declaration*
 * (WP18 G8), run once per class in pass 1 whether the class is generic or not:
 * a generic class's members are collected once per instantiation, and a mistake
 * in a method's type parameter list is one mistake, not one per receiver.
 *
 *   - A method type parameter may not share a name with one of its class's
 *     (NL2331): both are in scope in the body, and a diagnostic, a constraint
 *     or an origin that names `T` has to mean one of them.
 *   - One that no parameter mentions can never be inferred, and is refused here
 *     in the words a generic function's is.
 *   - A method name with a `$` is refused where it could spell an
 *     instantiation's symbol, which is when the part before the `$` names a
 *     generic method of the same class (`pick$i32` beside `pick<T>`); §3c's
 *     rule, applied only where it is needed so no program that compiled before
 *     stops compiling.
 *   - The constraints are resolved, once, into the list every receiver shares.
 */
export const declareMethodTypeParameters = (ctx: CheckContext, classDecl: Node): void => {
  if (classDecl.kind !== NodeKind.Class) {
    return
  }
  const className = classDecl.children[0].text
  const classParams = collectStructTypeParamNames(classDecl)
  const members = classDecl.children[3].children
  for (const member of members) {
    if (member.kind !== NodeKind.Method) {
      continue
    }
    ctx.errored = false
    const methodName = member.children[0].text
    // A generic method's own name becomes the base of every instantiation's
    // symbol, so it may hold no `$` at all, exactly as a generic function's
    // may not: `pick$i32<V>` at `i32` would be `pick<U1, U2>` at `i32, i32`.
    if (
      isGenericFunction(member) &&
      rejectDollarInSymbolName(ctx, methodName, "method", member.children[0])
    ) {
      continue
    }
    if (!isGenericFunction(member)) {
      if (methodName.indexOf("$") >= 0 && spellsGenericInstance(members, methodName)) {
        rejectDollarInSymbolName(ctx, methodName, "method", member.children[0])
      }
      continue
    }
    const list = typeParameterList(member)
    const own = collectTypeParamNames(member)
    let refused = false
    for (const param of list.children) {
      if (param.kind === NodeKind.Ident && indexOfName(classParams, param.text) >= 0) {
        ctx.error(
          param,
          `Type parameter \`${param.text}\` of \`${className}.${methodName}\` shadows \`${className}\`'s own ` +
            `\`${param.text}\`: a class's type parameters are in scope in its methods, and a diagnostic that names ` +
            `\`${param.text}\` has to mean one of them; give the method's another name`
        )
        refused = true
      }
    }
    if (refused) {
      continue
    }
    if (refuseUninferable(ctx, member, own, `${className}.${methodName}`)) {
      continue
    }
    // Resolved with the class's parameters counted as parameters, so a
    // constraint that mentions one is NL2326's refusal: the list is resolved
    // once for every receiver, which is the reason that rule gives.
    const all: string[] = []
    for (const name of classParams) {
      all.push(name)
    }
    for (const name of own) {
      all.push(name)
    }
    resolveConstraints(ctx, ctx.program.methodConstraintList(member), list, all)
  }
  ctx.errored = false
}

/**
 * A type parameter is inferred from the arguments and from nothing else, so one
 * that appears in no parameter of `decl` — a function's or a method's — can
 * never be bound and the declaration could never be called. Reported once,
 * against the declaration's name rather than against every call, and answers
 * whether it was.
 */
export const refuseUninferable = (
  ctx: CheckContext,
  decl: Node,
  typeParams: string[],
  shown: string
): boolean => {
  const parameters = decl.children[1]
  for (const param of typeParams) {
    const names = new StringSet()
    names.add(param)
    let mentioned = false
    for (const declared of parameters.children) {
      const annotation = declared.children[1]
      if (annotation.kind !== NodeKind.Empty && mentionsTypeParam(annotation, names)) {
        mentioned = true
      }
    }
    if (!mentioned) {
      ctx.error(
        decl.children[0],
        `Cannot infer \`${param}\` for \`${shown}\`: a type parameter is inferred from the arguments, and ` +
          `\`${param}\` appears in none of them; give \`${shown}\` a parameter that mentions \`${param}\``
      )
      return true
    }
  }
  return false
}

/**
 * Whether `name` starts with the name of a generic method of `members` and a
 * `$`, which is how an instantiation of that method's symbol continues.
 */
const spellsGenericInstance = (members: Node[], name: string): boolean => {
  for (const member of members) {
    if (
      member.kind === NodeKind.Method &&
      isGenericFunction(member) &&
      name.startsWith(`${member.children[0].text}$`)
    ) {
      return true
    }
  }
  return false
}

/** A template's declared type parameter names, in order, from its fifth child. */
export const collectTypeParamNames = (decl: Node): string[] => {
  const names: string[] = []
  for (const node of typeParameterList(decl).children) {
    if (node.kind === NodeKind.Ident) {
      names.push(node.text)
    }
  }
  return names
}

// ---- Constraints (WP18 G6) ------------------------------------------------------------
//
// `<T extends Shape>` says two things, and they are checked in two places.
// What a template may do with a `T` — read and call exactly `Shape`'s members —
// is judged while each instantiation's body is checked, against the constraint
// and never against the concrete type the instantiation happens to have. What
// a type argument must be — `Shape` itself, or a class that `implements Shape`
// — is judged at each request, where the argument was written or inferred.
// Neither changes the lowering: `T` at `Circle` is `%struct.Circle`, and a
// member read through it is the read a hand-written `Circle` would make.

/**
 * Resolve one template's constraints, once, in the module that declares it and
 * with no type parameter bound (WP18 G6).
 *
 * The bindings and both instantiation cursors are cleared for the duration,
 * because the first request for a template may arrive from inside some other
 * instantiation's body, and a constraint means the same thing whoever asks.
 * `errored` is cleared too, or a refused constraint met from inside a
 * statement that had already failed would never be reported at all — and the
 * list is only ever resolved once.
 */
const resolveConstraints = (
  home: CheckContext,
  constraints: ConstraintList,
  list: Node,
  typeParams: string[]
): void => {
  if (constraints.resolved || constraints.resolving) {
    return
  }
  constraints.resolving = true
  const savedBindings = home.typeBindings
  const savedInstance = home.currentInstance
  const savedStruct = home.currentStructInstance
  const savedErrored = home.errored
  home.typeBindings = new StringMap()
  home.currentInstance = null
  home.currentStructInstance = null
  const names = new StringSet()
  for (const name of typeParams) {
    names.add(name)
  }
  const types: i32[] = []
  for (const param of list.children) {
    if (param.kind === NodeKind.Ident) {
      home.errored = false
      types.push(param.children.length > 0 ? resolveConstraint(home, param, names) : -1)
    }
  }
  home.typeBindings = savedBindings
  home.currentInstance = savedInstance
  home.currentStructInstance = savedStruct
  home.errored = savedErrored
  constraints.types = types
  constraints.resolved = true
  constraints.resolving = false
}

/**
 * One `T extends X`: the struct type `X` names, or -1 once it has been refused.
 * A constraint is resolved once for every instantiation, so it may not depend
 * on one: that rules out a type parameter, and an instantiation that mentions
 * one, which is where an F-bounded or parameter-dependent bound would start.
 */
const resolveConstraint = (ctx: CheckContext, param: Node, names: StringSet): i32 => {
  const node = param.children[0]
  // WP33 R1: a `keyof` in it was refused by the pass 1 sweep, which reads
  // the constraint where the source has it (`refuseUnsupportedForms`).
  if (holdsTypeOperator(node)) {
    return -1
  }
  if (mentionsTypeParam(node, names)) {
    ctx.error(
      node,
      `\`${param.text} extends ${ctx.textOf(node)}\` is not supported: a constraint cannot mention a type ` +
        "parameter, because it is resolved once for the template rather than once per instantiation; name a " +
        "class or interface, with any type arguments written out"
    )
    return -1
  }
  const type = resolveType(node, ctx)
  if (type === T_ERROR) {
    return -1
  }
  if (!ctx.table.isStruct(type)) {
    ctx.error(
      node,
      `\`${param.text} extends ${ctx.table.typeName(type)}\` is not supported: a constraint must be a declared ` +
        "class or interface, because the members a type parameter has are its constraint's"
    )
    return -1
  }
  return type
}

/** Whether a type annotation holds a type operator anywhere (`keyof T`, NodeKind.TypeOperator). */
const holdsTypeOperator = (node: Node): boolean => {
  if (node.kind === NodeKind.TypeOperator) {
    return true
  }
  for (const child of node.children) {
    if (holdsTypeOperator(child)) {
      return true
    }
  }
  return false
}

/** `resolveConstraints` for a generic function, in its home module. */
export const resolveTemplateConstraints = (template: TemplateInfo): void => {
  resolveConstraints(
    template.home,
    template.constraints,
    typeParameterList(template.decl),
    template.typeParams
  )
}

/** `resolveConstraints` for a generic class or interface, in its home module. */
export const resolveStructTemplateConstraints = (template: StructTemplateInfo): void => {
  resolveConstraints(
    template.home,
    template.constraints,
    structTypeParameterList(template.decl),
    template.typeParams
  )
}

/**
 * Whether `arg` satisfies `constraint`: it is the constraint, or it is a class
 * that `implements` it. There is no inheritance (WP25), so those are the only
 * two ways a type has a struct's members at the offsets the struct has them.
 * `arg`'s own layout is read from `asker`, the module that asked for it, and
 * the constraint's from `home`, the template's module, which resolved it.
 *
 * Both are held to the *declaration*, not the name (#161): an `implements
 * Shape` written against a module's own `interface Shape` says nothing about
 * another module's. A `StructInfo` is one object per declaration, shared by
 * every module that imports or reaches it, so identity is an object compare.
 */
const satisfiesConstraint = (asker: CheckContext, home: CheckContext, arg: i32, constraint: i32): boolean => {
  if (!asker.table.isStruct(arg)) {
    return false
  }
  const info = asker.program.structByType(arg)
  const want = home.program.structByType(constraint)
  if (info === null || want === null) {
    return false
  }
  return info === want || implementsDeclaration(info, want)
}

/**
 * Whether `cls`'s `implements` clause names the declaration `iface`: the one
 * test of "implements" in the checker, shared by a constraint here and by the
 * implicit class-to-interface conversion (`coercesTo` in `structs.ts`, #173).
 * A `StructInfo` is one object per declaration, and one per instantiation,
 * across the program, so this is an object compare and an interface another
 * module declares under the same name never answers.
 */
export const implementsDeclaration = (cls: StructInfo, iface: StructInfo): boolean =>
  cls.implementsInfos.indexOf(iface) >= 0

/**
 * Every type argument of one request against its parameter's constraint,
 * reporting the first that fails in `asker` at `at` — the request site, which
 * is where the user wrote or implied the argument (WP18 §6.5). `home` is the
 * template's module, which is where the constraint's own layout is known.
 */
const checkConstraints = (
  asker: CheckContext,
  home: CheckContext,
  templateName: string,
  typeParams: string[],
  constraints: ConstraintList,
  args: i32[],
  at: Node
): boolean => {
  let i = 0
  while (i < args.length) {
    const want = constraints.at(i)
    const arg = args[i]
    if (want >= 0 && !satisfiesConstraint(asker, home, arg, want)) {
      const bound = home.table.typeName(want)
      const info = home.program.structByType(want)
      // A class constraint is met by the class and nothing else, because a
      // class can only `implements` an interface; so the fix names the class
      // rather than sending the reader after a clause they cannot write.
      const fix =
        info !== null && info.kind === STRUCT_CLASS
          ? `pass \`${bound}\` itself, because a class constraint is satisfied by that class alone`
          : `pass a class or interface that declares \`implements ${bound}\``
      asker.error(
        at,
        `\`${typeParams[i]}\` of \`${templateName}\` requires \`${typeParams[i]} extends ${bound}\`, and ` +
          `\`${asker.table.typeName(arg)}\` does not implement it; ${fix}`
      )
      return false
    }
    if (want >= 0 && isMethodBearingSelf(asker, home, arg, want)) {
      reportMethodBearingSelf(asker, home, i < typeParams.length ? typeParams[i] : "T", want, at)
      return false
    }
    i = i + 1
  }
  return true
}

/** NL2906, out of `checkConstraints`'s loop: it is reported once, and returns. */
const reportMethodBearingSelf = (
  asker: CheckContext,
  home: CheckContext,
  param: string,
  want: i32,
  at: Node
): void => {
  const bound = home.table.typeName(want)
  asker.error(
    at,
    `\`${bound}\` cannot be \`${param}\` in \`<${param} extends ${bound}>\`: \`${bound}\` declares methods, ` +
      `and a call through \`${param}\` runs a class's method, so \`${param}\` is a class that declares \`implements ${bound}\``
  )
}

/**
 * WP60: an interface that declares methods is no type argument for its own
 * constraint. A call through `T` is a direct call to the bound class's method,
 * and a plain `Shape` names no class whose method that would be.
 */
const isMethodBearingSelf = (asker: CheckContext, home: CheckContext, arg: i32, constraint: i32): boolean => {
  const want = home.program.structByType(constraint)
  if (want === null || want.kind !== STRUCT_INTERFACE || want.signatures.length === 0) {
    return false
  }
  const got = asker.program.structByType(arg)
  return got !== null && got === want
}

/**
 * The struct half of the check, which may have to wait: see
 * `DeferredConstraint` for why a pass-1 request is written down instead.
 */
const checkStructConstraints = (
  home: CheckContext,
  template: StructTemplateInfo,
  args: i32[],
  at: Node,
  asker: CheckContext
): boolean => {
  resolveStructTemplateConstraints(template)
  if (asker.constraintsDeferred) {
    asker.deferredConstraints.push(new DeferredConstraint(template, args, at))
    return true
  }
  return checkConstraints(
    asker,
    home,
    template.sourceName,
    template.typeParams,
    template.constraints,
    args,
    at
  )
}

/** The pass-1b end of `checkStructConstraints`: every request pass 1 wrote down. */
export const checkDeferredConstraints = (ctx: CheckContext): void => {
  ctx.constraintsDeferred = false
  for (const request of ctx.deferredConstraints) {
    ctx.errored = false
    const template = request.template
    checkConstraints(
      ctx,
      template.home,
      template.sourceName,
      template.typeParams,
      template.constraints,
      request.args,
      request.at
    )
  }
  ctx.errored = false
  ctx.deferredConstraints = []
}

/** The origin an element of `iterable` starts with in `for...of`, or `null` outside an instantiation. */
export const elementOrigin = (ctx: CheckContext, iterable: Node, scope: Scope): TypeOrigin | null => {
  if (ctx.typeBindings.size() === 0) {
    return null
  }
  return originElement(originOf(ctx, iterable, scope))
}

/**
 * Whether the value of `expr`, in the instantiation whose body is being
 * checked, is a `T` as the template wrote it: `items.pop()` on `items: T[]`,
 * `identity(x)` on `x: T`. The must-handle rule (#233) judges a discarded
 * value by that declared type, as Rust's `must_use` does, so a template that
 * drops a `T` is not refused at `T = Result`, and one that drops a
 * `Result<T, E>` still is.
 *
 * Unlike `originParameter`, an unknown origin answers false: here failing
 * closed means refusing the discard, not waving it through.
 */
export const isParameterValue = (ctx: CheckContext, expr: Node, scope: Scope): boolean => {
  if (ctx.typeBindings.size() === 0) {
    return false
  }
  const at = substituted(originOf(ctx, expr, scope))
  if (at === null || at.unknown || at.names.length > 0) {
    return false
  }
  const node = unwrapOrigin(at.annotation)
  return isBareName(node) && ctx.typeBindings.has(node.text)
}

/**
 * WP33 R2 (#347): the typed-array name a call of a generic function gives
 * its result, or `""`: the return type is spelled with each type parameter
 * standing for the spelling of the argument that binds it, so `first(rows)`
 * over `rows: Float64Array[]`, with `first<T>(xs: T[]): T`, is a
 * `Float64Array` to TypeScript and has no `pop`. It is the call site's
 * spelling, not the instantiation's, because a `Float64Array[]` and an
 * `f64[][]` argument are one type and so share one instantiation. A
 * parameter whose annotation is not a bare `T` behind its levels binds
 * nothing here, which leaves its `T` unspelled.
 */
export const genericCallSpelling = (
  ctx: CheckContext,
  call: Node,
  callee: FunctionSig,
  scope: Scope
): string => {
  const decl = callee.decl
  if (callee.instance === null || decl.kind === NodeKind.Constructor) {
    return ""
  }
  const names = collectTypeParamNames(decl)
  // A return type that is not a type parameter behind its levels has no
  // spelling to bind, so its arguments are not worth spelling.
  const returned = annotationName(decl.children[2], [])
  if (returned === null || indexOfName(names, returned.text) < 0) {
    return ""
  }
  const spellings: string[] = []
  while (spellings.length < names.length) {
    spellings.push("")
  }
  const params = decl.children[1].children
  const args = call.children[1].children
  let i = 0
  while (i < params.length && i < args.length) {
    // Read before the calls below, which drop what the loop test proved.
    const param = params[i]
    const arg = args[i]
    const levels: string[] = []
    const at = annotationName(param.children[1], levels)
    const k = at === null ? -1 : indexOfName(names, at.text)
    if (k >= 0 && k < spellings.length && spellings[k].length === 0) {
      let spelled = typedArraySpelling(ctx, arg, scope)
      for (const level of levels) {
        spelled = peelSpelling(spelled, level)
      }
      if (k < spellings.length) {
        spellings[k] = spelled
      }
    }
    i = i + 1
  }
  return spellAnnotation(ctx, null, decl.children[2], names, spellings)
}

/** The position of `name` in `names`, or -1. */
export const indexOfName = (names: string[], name: string): i32 => {
  let i = 0
  while (i < names.length) {
    if (names[i] === name) {
      return i
    }
    i = i + 1
  }
  return -1
}

/**
 * The constraint of the type parameter `name` of the instantiation whose body
 * is being checked, or -1 when it has none. A method of an instantiated class
 * answers from the class's parameter list, because those are its parameters.
 * Every template's list is resolved by the end of pass 1, before any body.
 */
const constraintInScope = (ctx: CheckContext, name: string): i32 => {
  const instance = ctx.currentInstance
  if (instance === null) {
    return -1
  }
  const template = instance.template
  if (template !== null) {
    const at = indexOfName(template.typeParams, name)
    // A generic method of a generic class has both lists in scope (WP18 G8):
    // its own first, and the class's for a name that is not one of them.
    if (at >= 0 || instance.owner === null) {
      return template.constraints.at(at)
    }
  }
  const owner = instance.owner
  if (owner === null) {
    return -1
  }
  return owner.template.constraints.at(indexOfName(owner.template.typeParams, name))
}

/** `(T)`, `readonly T[]` and `T | null` are `T`, `T[]` and `T` for the question of where a value came from. */
const unwrapOrigin = (annotation: Node): Node => {
  if (annotation.kind === NodeKind.TypeParen || annotation.kind === NodeKind.TypeReadonly) {
    return unwrapOrigin(annotation.children[0])
  }
  if (annotation.kind === NodeKind.TypeUnion) {
    for (const part of annotation.children) {
      if (part.kind !== NodeKind.TypeNull) {
        return unwrapOrigin(part)
      }
    }
  }
  return annotation
}

/**
 * Whether an annotation is a bare name with no type arguments. A type
 * parameter's own `IDENT` counts: it is what `this`'s origin names its
 * class's parameters with.
 */
const isBareName = (annotation: Node): boolean =>
  annotation.kind === NodeKind.Ident ||
  (annotation.kind === NodeKind.TypeRef && annotation.children[0].children.length === 0)

/**
 * Follow an origin through the names it substitutes, to the one whose
 * annotation says something about shape: `value: T` read through `Box<U[]>`
 * is `U[]`, as written in the body being checked.
 */
const substituted = (origin: TypeOrigin | null): TypeOrigin | null => {
  let at = origin
  while (at !== null && !at.unknown && at.names.length > 0) {
    const node = unwrapOrigin(at.annotation)
    if (!isBareName(node)) {
      return at
    }
    const index = indexOfName(at.names, node.text)
    if (index < 0) {
      return at
    }
    at = at.args[index]
  }
  return at
}

/**
 * The type parameter of the body being checked that `origin` is, once it is
 * unwrapped and substituted, or "" when it is anything else — a class, an
 * array, a type that mentions no parameter.
 *
 * An unknown origin (`TypeOrigin.unknown`) is answered from `type`, the
 * receiver's concrete type: it is a parameter's when some parameter in scope
 * is bound to exactly that type. That is the test the header of `originOf`
 * says is *not* a test for "came from `T`" — it refuses too much — and it is
 * used here for exactly that reason: an expression this module does not know
 * how to follow is refused rather than waved through.
 */
const originParameter = (ctx: CheckContext, origin: TypeOrigin | null, type: i32): string => {
  const at = substituted(origin)
  if (at === null) {
    return ""
  }
  if (at.unknown) {
    let i = 0
    while (i < ctx.typeBindings.size()) {
      const name = ctx.typeBindings.keyAt(i)
      if (ctx.typeBindings.get(name, -1) === type) {
        return name
      }
      i = i + 1
    }
    return ""
  }
  const node = unwrapOrigin(at.annotation)
  if (at.names.length > 0 || !isBareName(node)) {
    return ""
  }
  return ctx.typeBindings.has(node.text) ? node.text : ""
}

/**
 * The origin of an element of an array whose origin is `origin`: `T` for
 * `T[]`, `Array<T>` and `new Array<T>(n)`, and the elements' own origin for an
 * array literal. An element of an unknown array is unknown.
 */
const originElement = (origin: TypeOrigin | null): TypeOrigin | null => {
  const at = substituted(origin)
  if (at === null || at.unknown) {
    return at
  }
  const node = unwrapOrigin(at.annotation)
  if (node.kind === NodeKind.TypeArray) {
    return new TypeOrigin(node.children[0], at.names, at.args)
  }
  if (node.kind === NodeKind.Array) {
    return at.args.length > 0 ? at.args[0] : null
  }
  const isArrayRef =
    node.kind === NodeKind.TypeRef && (node.text === "Array" || node.text === "ReadonlyArray")
  const isArrayNew = node.kind === NodeKind.New && node.children[0].text === "Array"
  if (isArrayRef || isArrayNew) {
    const list = node.kind === NodeKind.New ? node.children[1] : node.children[0]
    if (list.kind === NodeKind.List && list.children.length === 1) {
      return new TypeOrigin(list.children[0], at.names, at.args)
    }
  }
  return null
}

/**
 * A member's declared type in a generic class or interface: a field's
 * annotation, or a method's return type. Found in the declaration rather than
 * in an instantiated layout, because the layout has only concrete types.
 */
const memberAnnotation = (decl: Node, name: string, method: boolean): Node | null => {
  const members = decl.kind === NodeKind.Class ? decl.children[3] : decl.children[1]
  for (const member of members.children) {
    if (member.children.length === 0 || member.children[0].text !== name) {
      continue
    }
    if (method && member.kind === NodeKind.Method) {
      return member.children[2]
    }
    if (!method && member.kind === NodeKind.Field) {
      return member.children[1]
    }
  }
  return null
}

/**
 * The generic class or interface an origin is an instantiation of, with the
 * origin of each type argument pushed onto `args`, or `null` when it is not
 * one. Three spellings reach here: an annotation `Box<U>`, an expression
 * `new Box<U>(u)` — the same written list, one position over — and the
 * declaration itself, which is `this`'s origin inside an instantiated class's
 * method, whose arguments are its own parameters.
 */
const structShape = (
  ctx: CheckContext,
  at: TypeOrigin,
  args: (TypeOrigin | null)[]
): StructTemplateInfo | null => {
  const node = unwrapOrigin(at.annotation)
  if (node.kind === NodeKind.Class || node.kind === NodeKind.Interface) {
    const owner = ctx.currentStructInstance
    if (owner === null || owner.template.decl !== node) {
      return null
    }
    for (const param of structTypeParameterList(node).children) {
      args.push(new TypeOrigin(param, [], []))
    }
    return owner.template
  }
  let name = ""
  let written: Node | null = null
  if (node.kind === NodeKind.TypeRef) {
    name = node.text
    written = node.children[0]
  } else if (node.kind === NodeKind.New) {
    name = node.children[0].text
    written = node.children[1]
  }
  if (written === null || written.children.length === 0) {
    return null
  }
  const template = ctx.program.structTemplate(name)
  if (template === null) {
    return null
  }
  for (const arg of written.children) {
    args.push(new TypeOrigin(arg, at.names, at.args))
  }
  return template
}

/** Whether a `Result` member hands back the ok payload: `value`, and the three methods that unwrap. */
const unwrapsOk = (name: string, method: boolean): boolean =>
  method ? name === "orReturn" || name === "unwrapOr" || name === "expect" : name === "value"

/**
 * The origin of `receiver.name` (or of `receiver.name(...)`'s result): the
 * member's annotation in a generic class or interface, with the class's
 * parameters standing for its type arguments' origins; the payload of a
 * `Result`; the element `pop()` hands back. A member of anything else has a
 * declared, concrete type, and a member of an unknown value is unknown.
 */
const originOfMember = (
  ctx: CheckContext,
  receiver: Node,
  name: string,
  method: boolean,
  scope: Scope
): TypeOrigin | null => {
  const at = substituted(originOf(ctx, receiver, scope))
  if (at === null || at.unknown) {
    return at
  }
  if (method && name === "pop") {
    return originElement(at)
  }
  const node = unwrapOrigin(at.annotation)
  if (node.kind === NodeKind.TypeRef && node.text === "Result" && node.children[0].children.length === 2) {
    const list = node.children[0]
    if (unwrapsOk(name, method)) {
      return new TypeOrigin(list.children[0], at.names, at.args)
    }
    return !method && name === "error" ? new TypeOrigin(list.children[1], at.names, at.args) : null
  }
  const args: (TypeOrigin | null)[] = []
  const template = structShape(ctx, at, args)
  if (template === null) {
    return null
  }
  const annotation = memberAnnotation(template.decl, name, method)
  return annotation === null ? null : new TypeOrigin(annotation, template.typeParams, args)
}

/**
 * The origin of a call to a generic function or a generic method: its declared
 * return type, with each of its type parameters standing for the argument it
 * was inferred from — `identity(p)` is whatever `p` is, and `first(xs)` is an
 * element of `xs`. A parameter inferred through any other shape stands for
 * nothing, which is the answer for a type that did not come from one of ours.
 *
 * A generic method of an instantiated class (WP18 G8) has the class's
 * parameters in scope too, and they stand for what the receiver's origin says
 * its type arguments are — `this` in a generic class is the class at its own
 * parameters, an annotated `Box<U>` is `U` — and a receiver that says nothing
 * makes them stand for nothing.
 */
const originOfGenericCall = (
  ctx: CheckContext,
  call: Node,
  template: TemplateInfo,
  scope: Scope
): TypeOrigin => {
  const args: (TypeOrigin | null)[] = []
  const receiver = receiverOf(template)
  if (receiver !== null) {
    const at = substituted(originOf(ctx, call.children[0].children[0], scope))
    const shape: (TypeOrigin | null)[] = []
    let shaped: StructTemplateInfo | null = null
    if (at !== null && !at.unknown) {
      shaped = structShape(ctx, at, shape)
    }
    let k = 0
    while (k < receiver.template.typeParams.length) {
      if (shaped !== null && k < shape.length) {
        args.push(shape[k])
      } else if (at !== null && at.unknown) {
        args.push(at)
      } else {
        args.push(null)
      }
      k = k + 1
    }
  }
  const parameters = template.decl.children[1]
  const written = call.children[1]
  for (const name of template.typeParams) {
    let found: TypeOrigin | null = null
    let k = 0
    while (found === null && k < parameters.children.length && k < written.children.length) {
      const annotation = unwrapOrigin(parameters.children[k].children[1])
      if (isBareName(annotation) && annotation.text === name) {
        found = originOf(ctx, written.children[k], scope)
      } else if (annotation.kind === NodeKind.TypeArray && isBareName(unwrapOrigin(annotation.children[0]))) {
        if (unwrapOrigin(annotation.children[0]).text === name) {
          found = originElement(originOf(ctx, written.children[k], scope))
        }
      }
      k = k + 1
    }
    args.push(found)
  }
  return new TypeOrigin(template.decl.children[2], chainParameters(template), args)
}

/**
 * The return annotation of the function type of the parameter `name` of the
 * instantiation whose body is being checked, or `null` when `name` is not one
 * of its function parameters (WP29).
 */
const functionParameterReturn = (ctx: CheckContext, name: string): Node | null => {
  if (ctx.functionBindings.get(name) === null) {
    return null
  }
  const instance = ctx.currentInstance
  const template: TemplateInfo | null = instance?.template ?? null
  if (template === null) {
    return null
  }
  for (const param of template.decl.children[1].children) {
    if (isFunctionParameter(param) && param.children[0].text === name) {
      return unwrapTypeParens(param.children[1]).children[1]
    }
  }
  return null
}

/** An array literal's origin: the literal, standing for its first element that came from somewhere. */
const originOfArrayLiteral = (ctx: CheckContext, expr: Node, scope: Scope): TypeOrigin | null => {
  for (const element of expr.children) {
    const found = originOf(ctx, element, scope)
    if (found !== null) {
      const elements: (TypeOrigin | null)[] = []
      elements.push(found)
      return new TypeOrigin(expr, [], elements)
    }
  }
  return null
}

/**
 * Where an expression's value came from, as the template wrote it, or `null`
 * when nothing about it mentions a type parameter (WP18 G6).
 *
 * This is the whole of how "the receiver came from `T`" is told apart from
 * "the receiver's type is `Point`, which is `T`'s binding" — the second is not
 * a test for the first, because `<T>(p: T, q: Point)` at `T = Point` gives `p`
 * and `q` one type.
 *
 * Every expression kind of `src/syntax/nodes.ts` has a case, and each one either
 * follows the value or says why it cannot be a `T`. The `default` fails
 * closed: a kind added later answers "unknown", and an unknown receiver is
 * refused whenever its type is some parameter's binding, so a construct this
 * switch has not been taught about over-refuses in a test rather than letting
 * a member of `T` through in silence (`docs/wp18-generics.md` §15.6).
 */
const originOf = (ctx: CheckContext, expr: Node, scope: Scope): TypeOrigin | null => {
  switch (expr.kind) {
    case NodeKind.Ident: {
      // A module constant or a builtin import is a scalar, a string or an
      // array of them, declared outside every template.
      const local = scope.lookup(expr.text)
      return local === null ? null : local.origin
    }
    case NodeKind.This: {
      // In an instantiated class's method, `this` is the class at its own
      // parameters; anywhere else it is a declared class.
      const owner = ctx.currentStructInstance
      return owner === null ? null : new TypeOrigin(owner.template.decl, [], [])
    }
    case NodeKind.Paren:
      return originOf(ctx, expr.children[0], scope)
    case NodeKind.Conditional: {
      const whenTrue = originOf(ctx, expr.children[1], scope)
      return whenTrue ?? originOf(ctx, expr.children[2], scope)
    }
    case NodeKind.Binary:
      // An operator answers a type of its own — a number, a boolean, a
      // concatenated string — which is its result, not the operand's.
      // `??` answers one of its operands, the left one read out of a map: where
      // that came from is not followed, so it fails closed (WP32).
      return expr.text === "??" ? unknownOrigin(expr) : null
    case NodeKind.Index:
      return originElement(originOf(ctx, expr.children[0], scope))
    case NodeKind.Member:
      return originOfMember(ctx, expr.children[0], expr.text, false, scope)
    case NodeKind.Call: {
      const callee = expr.children[0]
      if (callee.kind === NodeKind.Member) {
        // A generic method's call was resolved to its instantiation when it was
        // checked, which is before anybody asks where its value came from.
        const sig = ctx.program.nodeCallees[expr.id]
        const instance: Instantiation | null = sig === null ? null : sig.instance
        const template: TemplateInfo | null = instance === null ? null : instance.template
        if (template !== null && template.owner !== null) {
          return originOfGenericCall(ctx, expr, template, scope)
        }
        return originOfMember(ctx, callee.children[0], callee.text, true, scope)
      }
      if (callee.kind === NodeKind.Ident && scope.lookup(callee.text) === null) {
        // WP29: a call through a function parameter answers what its function
        // type says it does, as the template wrote it: `f(x)` with
        // `f: (a: T) => T` is a `T`, whatever the callee's declared type is.
        const returns = functionParameterReturn(ctx, callee.text)
        if (returns !== null) {
          return new TypeOrigin(returns, [], [])
        }
        const template = ctx.program.template(callee.text)
        if (template !== null) {
          return originOfGenericCall(ctx, expr, template, scope)
        }
      }
      // A plain function's return type is declared outside every template,
      // and no builtin hands back its argument's type but `Math.abs`,
      // `Math.min` and `Math.max`, whose values are numbers.
      return null
    }
    case NodeKind.New:
      // `new Box<U>(u)` is an instantiation written out, exactly as an
      // annotation `Box<U>` is; a class with no type arguments is declared.
      return expr.children[1].children.length > 0 ? new TypeOrigin(expr, [], []) : null
    case NodeKind.Array:
      return originOfArrayLiteral(ctx, expr, scope)
    case NodeKind.Unary:
      // `-`, `+`, `!`, `~`, `++` and `--` answer a number or a boolean.
      return null
    case NodeKind.Object:
      // An object literal takes its type from its context, which is an
      // annotation, and the annotation is what a declaration records.
      return null
    case NodeKind.Number:
    case NodeKind.Bigint:
    case NodeKind.String:
    case NodeKind.Template:
    case NodeKind.True:
    case NodeKind.False:
    case NodeKind.Null:
      // A literal has the type it spells.
      return null
    case NodeKind.Super:
      // Refused wherever it is written (WP25).
      return null
    default:
      return unknownOrigin(expr)
  }
}

/**
 * The origin a local declared in an instantiation's body starts with: its
 * annotation when it has one, else its initialiser's. `null` outside an
 * instantiation, where no annotation can mention a type parameter.
 */
export const declaredOrigin = (
  ctx: CheckContext,
  annotation: Node,
  initializer: Node,
  scope: Scope
): TypeOrigin | null => {
  if (ctx.typeBindings.size() === 0) {
    return null
  }
  if (annotation.kind !== NodeKind.Empty) {
    return new TypeOrigin(annotation, [], [])
  }
  return initializer.kind === NodeKind.Empty ? null : originOf(ctx, initializer, scope)
}

/** The origin of parameter `index` of `sig` (after `this`, for a method), or `null` outside an instantiation. */
export const parameterOrigin = (ctx: CheckContext, sig: FunctionSig, index: i32): TypeOrigin | null => {
  if (ctx.typeBindings.size() === 0) {
    return null
  }
  const list = sig.decl.kind === NodeKind.Constructor ? sig.decl.children[0] : sig.decl.children[1]
  const at = sig.owner !== null ? index - 1 : index
  if (at < 0 || at >= list.children.length) {
    return null
  }
  return new TypeOrigin(list.children[at].children[1], [], [])
}

/**
 * WP18 G6: a member read, written or called through a value that came from a
 * type parameter is answered by the parameter's constraint, never by the type
 * the instantiation bound it to. Answers true when the access was refused,
 * after reporting it once for the template (`errorOnce`).
 *
 * An unconstrained parameter has no members at all (§8, message 8). A
 * constrained one has its constraint's, and nothing else — a member the
 * concrete type has and the constraint lacks is refused, or the constraint
 * would be decoration. Everything past this check is the ordinary lookup on
 * the concrete type, which finds the same member at the same index: an
 * implementer's first fields are its interface's.
 */
export const refuseParameterMember = (
  ctx: CheckContext,
  receiver: Node,
  receiverType: i32,
  member: Node,
  verb: string,
  method: boolean,
  scope: Scope
): boolean => {
  if (ctx.typeBindings.size() === 0) {
    return false
  }
  const param = originParameter(ctx, originOf(ctx, receiver, scope), receiverType)
  if (param.length === 0) {
    return false
  }
  const at = member.end - member.text.length
  const constraint = constraintInScope(ctx, param)
  if (constraint < 0) {
    // The fix names the type this instantiation bound, which is the one the
    // author had in mind. A constraint can only be a class or interface, so
    // for anything else the honest fix is to stop being generic over it.
    const bound = ctx.typeBindings.get(param, -1)
    const spelled = ctx.table.typeName(bound)
    const fix = ctx.table.isStruct(bound)
      ? `say which ones it has with \`<${param} extends ${spelled}>\``
      : `\`${param}\` is \`${spelled}\` here, and only a class or interface can be a constraint, so take a ` +
        `\`${spelled}\` rather than a \`${param}\``
    ctx.errorOnce(
      member,
      at,
      `Cannot ${verb} \`${member.text}\` of \`${param}\`: an unconstrained type parameter has no members; ${fix}`
    )
    return true
  }
  const info = ctx.program.structByType(constraint)
  if (info === null) {
    return false
  }
  // WP60: an interface's method signature is a member too, and a call
  // through it runs the bound class's method, whose signature `implements`
  // already held to it (NL2778).
  const found = method
    ? info.method(member.text) !== null || info.signature(member.text) !== null
    : info.field(member.text) !== null
  if (found) {
    return false
  }
  const kind = info.kind === STRUCT_CLASS ? "class" : "interface"
  ctx.errorOnce(
    member,
    at,
    `Unknown ${method ? "method" : "field"} \`${member.text}\` on ${kind} \`${ctx.table.typeName(info.type)}\`, ` +
      `the constraint of \`${param}\`: a constrained type parameter has only the members its constraint declares`
  )
  return true
}
