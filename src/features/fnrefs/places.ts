// Function reference sets and dispatchers (WP51 stage 1,
// docs/wp51-function-references.md §2.2 and §2.3).
//
// Once every body has checked clean, this pass numbers the functions the
// program names in a value position, works out which of them each place can
// hold, and gives every call through a reference a dispatcher of its own set:
// a generated function whose `switch` on the tag makes the direct calls.
//
// A place is a local or parameter, a function's return, a field (by name and
// reference type), or the elements of every array, and the values of every
// `Map`, of one reference type (`m.get(k)` reads them, `m.set` stores them). A
// value flows into a place by a declaration, an assignment, an argument, a
// `return`, an array or object literal or a `for...of`; a place's set is the
// union of what flows into it, iterated until nothing moves. A value the
// pass cannot follow — a module constant, a call whose result it does not
// model — is wide: every function of its signature.

import { checkSignatureBody } from "../../checker/checker"
import { resolveDynCalls } from "../dyn/dispatch"
import { CheckContext } from "../../checker/context"
import { SourceFile } from "../../diagnostics/diagnostics"
import { referenceTypeOf } from "./fnrefs"
import { isMapOwner, withFunctionArguments } from "../../checker/generics"
import { StringMap, StringSet } from "../../support/map"
import { Node, NodeKind } from "../../syntax/nodes"
import { ParentTable } from "../../syntax/parents"
import { basename } from "../../support/paths"
import {
  CheckedProgram,
  ConstInfo,
  FunctionBindings,
  FunctionSig,
  Instantiation,
  ROLE_FUNCTION,
} from "../../checker/program"
import { Local, Scope, STORAGE_PARAM } from "../../checker/symbols"
import { T_ERROR, T_I32, T_VOID, TypeTable } from "../../checker/types"

/** Whether `op` stores a reference into its left side: `=` or a logical assignment. */
export const isRefAssignment = (op: string): boolean =>
  op === "=" || op === "??=" || op === "||=" || op === "&&="

const isIdentity = (op: string): boolean => op === "===" || op === "!==" || op === "==" || op === "!="

/** The refusal for comparing two references that may both hold one arrow. */
const identityArrowMessage = (shown: string): string =>
  `\`${shown}\` may compare two evaluations of one arrow: JavaScript makes a new function each time an arrow is ` +
  "evaluated, and a function reference holds the one function it was lifted to; compare top-level functions instead"

/** One module as the pass sees it: what it checked, its context, its tree and its parents. */
export class RefModule {
  program: CheckedProgram
  ctx: CheckContext
  file: Node
  parents: ParentTable
  nodeCount: i32

  constructor(program: CheckedProgram, ctx: CheckContext, file: Node, parents: ParentTable, nodeCount: i32) {
    this.program = program
    this.ctx = ctx
    this.file = file
    this.parents = parents
    this.nodeCount = nodeCount
    // An instantiation whose slot takes a reference checks a copy of its
    // template's body, which no module's tree holds (#3361).
    for (const sig of program.functions) {
      if (copiedBody(sig)) {
        parents.link(sig.decl)
      }
    }
  }

  /** Grow the module's node tables, and each generic instance's, to cover the nodes the pass added. */
  growTables(): void {
    this.program.growTables(this.nodeCount)
    for (const sig of this.program.functions) {
      const instance = sig.instance
      if (instance !== null) {
        instance.growTables(this.nodeCount)
      }
    }
  }
}

/** Whether `sig` is an instantiation that checks a copy of its template's body (#3361). */
export const copiedBody = (sig: FunctionSig): boolean => {
  const instance = sig.instance
  if (instance === null) {
    return false
  }
  const template = instance.template
  return template !== null && sig.decl !== template.decl
}

/** The places, the stores between them, and the calls through a reference the walk found. */
class RefPass {
  table: TypeTable
  /** Every function named in a value position, in tag order, and its reference type. */
  members: FunctionSig[]
  memberTypes: i32[]
  /** A keyed place's id; locals and call sites take an unkeyed one. */
  keys: StringMap
  placeTypes: i32[]
  placeMembers: i32[][]
  placeWide: boolean[]
  /** A store: `storeTarget` receives `storePlace`'s set, or the one member `storeMember`. */
  storeTarget: i32[]
  storePlace: i32[]
  storeMember: i32[]
  /** Where each store is written: the value stored and its module, for the diagnostics that name it. */
  storeNode: Node[]
  storeModule: i32[]
  /** The calls through a reference: the node, its table, its module, and the place its callee's value went to. */
  siteCalls: Node[]
  siteTables: (FunctionSig | null)[][]
  /** The function each site's call is written in, or `null` for a module's own code. */
  siteSigs: (FunctionSig | null)[]
  siteModules: i32[]
  sitePlaces: i32[]
  /** The place of the local each site calls through, or -1 when its callee is no local. */
  siteLocals: i32[]
  /** The identity comparisons between two references (`===`, `includes`): each side's place, the node and its module. */
  compareLeft: i32[]
  compareRight: i32[]
  compareNodes: Node[]
  compareModules: i32[]
  // The body being walked: its tables, its module, and its function (null for a module's own code).
  types: i32[]
  locals: (Local | null)[]
  constants: (ConstInfo | null)[]
  callees: (FunctionSig | null)[]
  fnRefs: (FunctionSig | null)[]
  program: CheckedProgram
  sig: FunctionSig | null
  sigCount: i32
  module: i32

  constructor(table: TypeTable, first: CheckedProgram) {
    this.table = table
    this.members = []
    this.memberTypes = []
    this.keys = new StringMap()
    this.placeTypes = []
    this.placeMembers = []
    this.placeWide = []
    this.storeTarget = []
    this.storePlace = []
    this.storeMember = []
    this.storeNode = []
    this.storeModule = []
    this.sigCount = 0
    this.siteCalls = []
    this.siteTables = []
    this.siteSigs = []
    this.siteModules = []
    this.sitePlaces = []
    this.siteLocals = []
    this.compareLeft = []
    this.compareRight = []
    this.compareNodes = []
    this.compareModules = []
    this.types = first.nodeTypes
    this.locals = first.nodeLocals
    this.constants = first.nodeConstants
    this.callees = first.nodeCallees
    this.fnRefs = first.nodeFnRefs
    this.program = first
    this.module = 0
    this.sig = null
  }

  /**
   * The reference type `node`'s value holds: its own, or the one under a
   * nullable or a maybe such as `Map.get`'s `Op | undefined`; -1 for any
   * other value. A nullable reference is followed as the reference it holds,
   * so a place it reaches is not left empty, through every layer: a
   * `Map<K, F | null>`'s `get` gives `(F | null) | undefined` (WP51 stage 2).
   */
  refType(node: Node): i32 {
    // An assignment used as a value, `k(r = plus1)`, is the value it stores.
    const typed = node.kind === NodeKind.Binary && isRefAssignment(node.text) ? node.children[1] : node
    const type = this.stripType(this.typeOf(typed))
    return this.table.isFnRef(type) ? type : -1
  }

  /** `type` without its `| null` or `| undefined` layers. */
  stripType(type: i32): i32 {
    let inner = type
    while (this.table.isNullable(inner) || this.table.isMaybe(inner)) {
      inner = this.table.refOf(inner)
    }
    return inner
  }

  isRef(node: Node): boolean {
    return this.refType(node) >= 0
  }

  typeOf(node: Node): i32 {
    // A node the checker gave no type, such as `console` in `console.log`,
    // reads as the error type: every table predicate answers false for it.
    const type = node.id >= 0 && node.id < this.types.length ? this.types[node.id] : -1
    return type < 0 ? T_ERROR : type
  }

  newPlace(type: i32): i32 {
    const members: i32[] = []
    this.placeTypes.push(type)
    this.placeMembers.push(members)
    this.placeWide.push(false)
    return this.placeTypes.length - 1
  }

  keyed(key: string, type: i32): i32 {
    const found = this.keys.get(key, -1)
    if (found >= 0) {
      return found
    }
    const place = this.newPlace(type)
    this.keys.set(key, place)
    return place
  }

  sigPlace(sig: FunctionSig): i32 {
    if (sig.refPlace < 0) {
      sig.refPlace = this.sigCount
      this.sigCount = this.sigCount + 1
    }
    return sig.refPlace
  }

  returnPlace(sig: FunctionSig, type: i32): i32 {
    return this.keyed(`r${this.sigPlace(sig)}`, type)
  }

  paramPlace(sig: FunctionSig, index: i32, type: i32): i32 {
    return this.keyed(`p${this.sigPlace(sig)}.${index}`, type)
  }

  fieldPlace(name: string, type: i32): i32 {
    return this.keyed(`f${name}.${type}`, type)
  }

  elementPlace(type: i32): i32 {
    return this.keyed(`e${type}`, type)
  }

  /**
   * A local's place: a parameter's is its function's, a capture's the local it
   * was made from. A captured parameter belongs to a function around the arrow
   * being walked, so it is looked up from the arrow's host outwards: the
   * arrow's own copy of it is a parameter no store reaches.
   */
  localPlace(local: Local, type: i32): i32 {
    let source = local
    let sig = this.sig
    let outer = local.captureOf
    while (outer !== null) {
      source = outer
      outer = outer.captureOf
      if (sig !== null) {
        sig = sig.captureHost
      }
    }
    if (source.storage === STORAGE_PARAM) {
      while (sig !== null) {
        const written = sig.paramNames.length - sig.captures.length
        let i = 0
        while (i < written) {
          if (sig.paramNames[i] === source.name) {
            return this.paramPlace(sig, i, type)
          }
          i = i + 1
        }
        sig = sig.captureHost
      }
    }
    if (source.place < 0) {
      source.place = this.newPlace(type)
    }
    return source.place
  }

  storeFrom(target: i32, place: i32, node: Node): void {
    this.storeTarget.push(target)
    this.storePlace.push(place)
    this.storeMember.push(-1)
    this.storeNode.push(node)
    this.storeModule.push(this.module)
  }

  storeOne(target: i32, sig: FunctionSig, node: Node): void {
    let k = 0
    while (k < this.members.length) {
      if (this.members[k] === sig) {
        this.storeTarget.push(target)
        this.storePlace.push(-1)
        this.storeMember.push(k)
        this.storeNode.push(node)
        this.storeModule.push(this.module)
        return
      }
      k = k + 1
    }
  }

  /**
   * The store that first names member `k` in a place whose set flows into
   * `place`, or -1 when `k` came in only by widening.
   */
  storeOf(place: i32, k: i32): i32 {
    const into: boolean[] = []
    while (into.length < this.placeTypes.length) {
      into.push(false)
    }
    into[place] = true
    let moved = true
    while (moved) {
      moved = false
      let s = 0
      while (s < this.storeTarget.length) {
        const from = this.storePlace[s]
        if (from >= 0 && from < into.length && into[this.storeTarget[s]] && !into[from]) {
          into[from] = true
          moved = true
        }
        s = s + 1
      }
    }
    let s = 0
    while (s < this.storeTarget.length) {
      if (this.storeMember[s] === k && into[this.storeTarget[s]]) {
        return s
      }
      s = s + 1
    }
    return -1
  }

  /** `node`'s value flows into `target` (-1: nowhere the pass follows); its parts are walked. */
  flow(node: Node, target: i32): void {
    if (target < 0 || !this.isRef(node)) {
      this.scan(node)
      return
    }
    const type = this.refType(node)
    switch (node.kind) {
      case NodeKind.Paren:
      case NodeKind.As:
        this.flow(node.children[0], target)
        return
      case NodeKind.Conditional:
        this.scan(node.children[0])
        this.flow(node.children[1], target)
        this.flow(node.children[2], target)
        return
      case NodeKind.Binary:
        if (node.text === "??" || node.text === "||" || node.text === "&&") {
          this.flow(node.children[0], target)
          this.flow(node.children[1], target)
          return
        }
        if (isRefAssignment(node.text)) {
          // `k(r = plus1)`: the value stored is the value passed on. Its
          // target carries no type of its own, so the stored value goes
          // through one place into both. `r ??= plus1` may keep what `r`
          // held, so that is in the value too.
          const value = this.newPlace(type)
          this.flow(node.children[1], value)
          const stored = this.target(node.children[0], type)
          if (stored >= 0) {
            this.storeFrom(stored, value, node)
            if (node.text !== "=") {
              this.storeFrom(value, stored, node)
            }
          }
          this.storeFrom(target, value, node)
          return
        }
        break
      case NodeKind.Null:
        return
      case NodeKind.Arrow: {
        // WP51 stage 3: a capture-free arrow is its lifted function; its body
        // is walked as a function of its own.
        const lifted = this.fnRefs[node.id]
        if (lifted !== null) {
          this.storeOne(target, lifted, node)
        }
        return
      }
      case NodeKind.Ident: {
        const named = this.fnRefs[node.id]
        if (named !== null) {
          this.storeOne(target, named, node)
          return
        }
        const local = this.locals[node.id]
        if (local !== null) {
          this.storeFrom(target, this.localPlace(local, type), node)
          return
        }
        if (node.text === "undefined") {
          // `g !== undefined` reads no function: like `null`, it is the 0 tag.
          return
        }
        break
      }
      case NodeKind.Member:
        this.scan(node.children[0])
        this.storeFrom(target, this.fieldPlace(node.text, type), node)
        return
      case NodeKind.Index:
        this.scan(node.children[0])
        this.scan(node.children[1])
        this.storeFrom(target, this.elementPlace(type), node)
        return
      case NodeKind.Call: {
        const site = this.scanCall(node)
        if (!site) {
          const callee = this.callees[node.id]
          // A call whose callee returns something else has no return place
          // to read: it widens. A callee returning `F | null` stores its
          // returns under `F`, as `return` does. `Map.get` lowers to a probe,
          // and reads the element place its values are stored in.
          if (callee !== null && !callee.dispatcher && this.stripType(callee.returnType) === type) {
            this.storeFrom(target, this.returnPlace(callee, type), node)
            return
          }
          if (this.arrayMethod(node, false) >= 0 || this.mapGet(node)) {
            this.storeFrom(target, this.elementPlace(type), node)
            return
          }
        }
        this.placeWide[target] = true
        return
      }
      default:
        break
    }
    this.scan(node)
    this.placeWide[target] = true
  }

  /**
   * The element type of the array a builtin method call `xs.m(...)` reads or
   * writes elements of, when they are references: `pop`/`shift`/`at`/`find`
   * yield one (`yields`), `push`/`unshift`/`fill`/`splice`/`includes`/`indexOf`
   * take one. -1 for every other call.
   */
  arrayMethod(call: Node, takes: boolean): i32 {
    const callee = call.children[0]
    if (callee.kind !== NodeKind.Member || this.callees[call.id] !== null) {
      return -1
    }
    const receiver = this.typeOf(callee.children[0])
    if (!this.table.isArray(receiver)) {
      return -1
    }
    // An array of `F | null` stores and yields `F`'s element place too: a
    // `push` into it must reach the place `hs[i]` reads.
    const element = this.stripType(this.table.refOf(receiver))
    if (!this.table.isFnRef(element)) {
      return -1
    }
    const name = callee.text
    if (takes) {
      const writes =
        name === "push" ||
        name === "unshift" ||
        name === "fill" ||
        name === "splice" ||
        name === "includes" ||
        name === "indexOf" ||
        name === "lastIndexOf"
      return writes ? element : -1
    }
    const reads =
      name === "pop" || name === "shift" || name === "at" || name === "find" || name === "findLast"
    return reads ? element : -1
  }

  /**
   * Whether `call` is `m.get(k)` on a `Map`: its value is read out of the
   * map's `entryValues`, an array of the value type, so it is the element
   * place of that type, which every `set` stores into (WP51 stage 2).
   */
  mapGet(call: Node): boolean {
    const access = call.children[0]
    const callee = this.callees[call.id]
    if (access.kind !== NodeKind.Member || access.text !== "get" || callee === null) {
      return false
    }
    const owner = callee.owner
    return owner !== null && isMapOwner(owner)
  }

  /** The place of the local `callee` names, through parentheses, or -1. */
  calleeLocal(callee: Node, type: i32): i32 {
    let node = callee
    while (node.kind === NodeKind.Paren && node.children.length > 0) {
      node = node.children[0]
    }
    if (node.kind !== NodeKind.Ident || node.id < 0 || node.id >= this.locals.length) {
      return -1
    }
    const local = this.locals[node.id]
    if (local === null) {
      return -1
    }
    return this.localPlace(local, type)
  }

  /** A call: a call through a reference is recorded; arguments flow to their parameters. Whether it was one. */
  scanCall(call: Node): boolean {
    const callee = call.children[0]
    const args = call.children[1]
    let k = 0
    while (k < this.program.refCalls.length) {
      if (this.program.refCalls[k] === call && this.program.refCallTables[k] === this.callees) {
        const type = this.program.refCallTypes[k]
        const place = this.newPlace(type)
        this.flow(callee, place)
        this.scanRefArgs(type, args)
        this.siteCalls.push(call)
        this.siteTables.push(this.callees)
        this.siteSigs.push(this.sig)
        this.siteModules.push(this.module)
        this.sitePlaces.push(place)
        this.siteLocals.push(this.calleeLocal(callee, type))
        return true
      }
      k = k + 1
    }
    this.scan(callee)
    const element = this.arrayMethod(call, true)
    const name = callee.kind === NodeKind.Member ? callee.text : ""
    if (element >= 0 && (name === "includes" || name === "indexOf" || name === "lastIndexOf")) {
      // A search compares its argument with each element by identity.
      const sought = this.newPlace(element)
      const held = this.elementPlace(element)
      for (const arg of args.children) {
        if (this.isRef(arg)) {
          this.flow(arg, sought)
          this.storeFrom(held, sought, arg)
        } else {
          this.scan(arg)
        }
      }
      this.compare(sought, held, call)
      return false
    }
    this.scanArgs(this.callees[call.id], args, element)
    return false
  }

  compare(left: i32, right: i32, node: Node): void {
    this.compareLeft.push(left)
    this.compareRight.push(right)
    this.compareNodes.push(node)
    this.compareModules.push(this.module)
  }

  /**
   * A lifted arrow both sides of comparison `c` can hold, or -1. Each
   * evaluation of an arrow is a new function in JavaScript, and one tag
   * names them all, so such a comparison is refused (WP51 stage 3).
   */
  sharedArrow(c: i32): i32 {
    for (const k of this.placeMembers[this.compareLeft[c]]) {
      if (this.members[k].lifted && this.placeMembers[this.compareRight[c]].indexOf(k) >= 0) {
        return k
      }
    }
    return -1
  }

  /**
   * The arguments of a call through a reference of type `type`: a reference
   * argument may reach the parameter of any function of that type, so it
   * flows to that parameter of every one. Wider than the call's own set, never
   * narrower, since the set is not known until `solve`.
   */
  scanRefArgs(type: i32, args: Node): void {
    let i = 0
    while (i < args.children.length) {
      const arg = args.children[i]
      if (this.isRef(arg)) {
        const from = this.newPlace(this.refType(arg))
        this.flow(arg, from)
        let k = 0
        while (k < this.members.length) {
          const member = this.members[k]
          if (this.memberTypes[k] === type && i < member.writtenArity()) {
            this.storeFrom(this.paramPlace(member, i, this.refType(arg)), from, arg)
          }
          k = k + 1
        }
      } else {
        this.scan(arg)
      }
      i = i + 1
    }
  }

  scanArgs(sig: FunctionSig | null, args: Node, element: i32): void {
    // A method's or a constructor's `this` is its parameter 0, so argument `i` is its parameter `i + 1`.
    let self = 0
    if (sig !== null && sig.owner !== null) {
      self = 1
    }
    let i = 0
    while (i < args.children.length) {
      const arg = args.children[i]
      const at = i + self
      if (this.isRef(arg)) {
        if (sig !== null && !sig.dispatcher && at < sig.writtenArity() && !sig.isCompileTime(at)) {
          this.flow(arg, this.paramPlace(sig, at, this.refType(arg)))
        } else if (element >= 0) {
          this.flow(arg, this.elementPlace(element))
        } else {
          this.scan(arg)
        }
      } else {
        this.scan(arg)
      }
      i = i + 1
    }
  }

  /** The place an assignment's left side names, or -1. */
  target(node: Node, type: i32): i32 {
    switch (node.kind) {
      case NodeKind.Paren:
        return this.target(node.children[0], type)
      case NodeKind.Ident: {
        const local = this.locals[node.id]
        return local === null ? -1 : this.localPlace(local, type)
      }
      case NodeKind.Member:
        this.scan(node.children[0])
        return this.fieldPlace(node.text, type)
      case NodeKind.Index:
        this.scan(node.children[0])
        this.scan(node.children[1])
        return this.elementPlace(type)
      default:
        this.scan(node)
        return -1
    }
  }

  /** Walk a statement or an expression whose value goes nowhere the pass follows. */
  scan(node: Node): void {
    switch (node.kind) {
      case NodeKind.Arrow:
        // A lifted arrow is a function of its own, walked as one.
        return
      case NodeKind.VarDecl: {
        const init = node.children[2]
        const local = this.locals[node.id]
        if (init.kind !== NodeKind.Empty && local !== null && this.isRef(init)) {
          this.flow(init, this.localPlace(local, this.refType(init)))
        } else {
          this.scan(init)
        }
        return
      }
      case NodeKind.Binary: {
        const op = node.text
        if (isRefAssignment(op) && this.isRef(node.children[1])) {
          const place = this.target(node.children[0], this.refType(node.children[1]))
          this.flow(node.children[1], place)
          return
        }
        if (isIdentity(op) && this.isRef(node.children[0]) && this.isRef(node.children[1])) {
          const left = this.newPlace(this.refType(node.children[0]))
          const right = this.newPlace(this.refType(node.children[1]))
          this.flow(node.children[0], left)
          this.flow(node.children[1], right)
          this.compare(left, right, node)
          return
        }
        break
      }
      case NodeKind.Call:
        this.scanCall(node)
        return
      case NodeKind.New:
        this.scan(node.children[0])
        this.scanArgs(this.callees[node.id], node.children[2], -1)
        return
      case NodeKind.Return: {
        const sig = this.sig
        const value = node.children.length > 0 ? node.children[0] : node
        if (sig !== null && value !== node && this.isRef(value)) {
          this.flow(value, this.returnPlace(sig, this.refType(value)))
          return
        }
        break
      }
      case NodeKind.Array:
        for (const element of node.children) {
          if (element.kind === NodeKind.Spread) {
            this.scan(element)
          } else if (this.isRef(element)) {
            this.flow(element, this.elementPlace(this.refType(element)))
          } else {
            this.scan(element)
          }
        }
        return
      case NodeKind.Property:
        if (node.children.length > 0 && this.isRef(node.children[0])) {
          this.flow(node.children[0], this.fieldPlace(node.text, this.refType(node.children[0])))
          return
        }
        break
      case NodeKind.ForOf: {
        const head = node.children[0]
        if (head.kind === NodeKind.Var && head.children.length > 0 && head.children[0].children.length > 0) {
          const decl = head.children[0].children[0]
          const local = this.locals[decl.id]
          const type = local === null ? -1 : this.stripType(local.type)
          if (local !== null && this.table.isFnRef(type)) {
            this.storeFrom(this.localPlace(local, type), this.elementPlace(type), node)
          }
        }
        this.scan(node.children[1])
        this.scan(node.children[2])
        return
      }
      default:
        break
    }
    for (const child of node.children) {
      this.scan(child)
    }
  }

  /** Enter one body's tables. */
  enter(program: CheckedProgram, module: i32, sig: FunctionSig | null): void {
    this.program = program
    this.module = module
    this.sig = sig
    this.fnRefs = program.nodeFnRefs
    let instance: Instantiation | null = null
    if (sig !== null) {
      instance = sig.instance
    }
    if (instance !== null) {
      this.types = instance.nodeTypes
      this.locals = instance.nodeLocals
      this.constants = instance.nodeConstants
      this.callees = instance.nodeCallees
    } else {
      this.types = program.nodeTypes
      this.locals = program.nodeLocals
      this.constants = program.nodeConstants
      this.callees = program.nodeCallees
    }
  }

  /** A module's own code: its constants' initialisers and its classes' field initialisers. */
  walkModule(file: Node): void {
    for (const decl of file.children) {
      if (decl.kind === NodeKind.ModuleConst) {
        this.scan(decl)
      } else if (decl.kind === NodeKind.Class) {
        for (const member of decl.children[3].children) {
          if (member.kind === NodeKind.Field && member.children[2].kind !== NodeKind.Empty) {
            const init = member.children[2]
            if (this.isRef(init)) {
              this.flow(init, this.fieldPlace(member.children[0].text, this.refType(init)))
            } else {
              this.scan(init)
            }
          }
        }
      }
    }
  }

  walkFunction(sig: FunctionSig): void {
    const body = sig.body()
    if (body === null) {
      return
    }
    if (body.kind === NodeKind.Block) {
      this.scan(body)
    } else if (this.isRef(body)) {
      this.flow(body, this.returnPlace(sig, this.refType(body)))
    } else {
      this.scan(body)
    }
  }

  /** Union every store until nothing moves; then a wide place holds every function of its type. */
  solve(): void {
    let moved = true
    while (moved) {
      moved = false
      let s = 0
      while (s < this.storeTarget.length) {
        const target = this.storeTarget[s]
        const from = this.storePlace[s]
        if (from >= 0) {
          if (this.placeWide[from] && !this.placeWide[target]) {
            this.placeWide[target] = true
            moved = true
          }
          for (const member of this.placeMembers[from]) {
            if (this.addMember(target, member)) {
              moved = true
            }
          }
        } else if (this.addMember(target, this.storeMember[s])) {
          moved = true
        }
        s = s + 1
      }
    }
    let p = 0
    while (p < this.placeTypes.length) {
      if (this.placeWide[p]) {
        let k = 0
        while (k < this.members.length) {
          if (this.memberTypes[k] === this.placeTypes[p]) {
            this.addMember(p, k)
          }
          k = k + 1
        }
      }
      p = p + 1
    }
  }

  addMember(place: i32, member: i32): boolean {
    const list = this.placeMembers[place]
    for (const held of list) {
      if (held === member) {
        return false
      }
    }
    // Kept in tag order, which is member order.
    let at = list.length
    list.push(member)
    while (at > 0 && at < list.length && list[at - 1] > member) {
      list[at] = list[at - 1]
      at = at - 1
    }
    list[at] = member
    return true
  }
}

/**
 * Where store `s` is written, as a diagnostic names it: the statement around
 * the stored value and its file and line, `` `k.f = u3` (main.ts:12) ``.
 */
const storeText = (pass: RefPass, modules: RefModule[], s: i32): string => {
  const module = modules[pass.storeModule[s]]
  let node = pass.storeNode[s]
  const value = node
  let up = module.parents.parentOf(node)
  while (
    up !== null &&
    up.kind !== NodeKind.Block &&
    up.kind !== NodeKind.ExprStmt &&
    up.kind !== NodeKind.Arrow
  ) {
    const above = module.parents.parentOf(up)
    if (
      above === null ||
      (up.kind === NodeKind.List && above.kind !== NodeKind.Call && above.kind !== NodeKind.New)
    ) {
      break
    }
    node = up
    up = above
  }
  const source = module.program.source
  let text = source.text.substring(node.start, node.end)
  if (text.indexOf("\n") >= 0) {
    node = value
    text = source.text.substring(node.start, node.end)
  }
  if (text.endsWith(";")) {
    text = text.substring(0, text.length - 1)
  }
  const file = basename(source.path)
  return `\`${text}\` (${file}:${source.lineOf(node.start)})`
}

/** Number the functions named in a value position: by module, then by where each is declared. */
const numberMembers = (pass: RefPass, modules: RefModule[]): void => {
  for (const module of modules) {
    const found: FunctionSig[] = []
    for (const other of modules) {
      for (const sig of other.program.nodeFnRefs) {
        if (sig !== null && sig.definedIn(module.program.source)) {
          let seen = false
          for (const held of found) {
            if (held === sig) {
              seen = true
            }
          }
          if (!seen) {
            let at = found.length
            found.push(sig)
            while (at > 0 && at < found.length && found[at - 1].decl.start > sig.decl.start) {
              found[at] = found[at - 1]
              at = at - 1
            }
            if (at >= 0 && at < found.length) {
              found[at] = sig
            }
          }
        }
      }
    }
    for (const sig of found) {
      pass.members.push(sig)
      pass.memberTypes.push(referenceTypeOf(pass.table, sig))
    }
  }
  // A tag is the position among the functions of one signature, from 1.
  let k = 0
  while (k < pass.members.length) {
    let tag = 1
    let j = 0
    while (j < k) {
      if (pass.memberTypes[j] === pass.memberTypes[k]) {
        tag = tag + 1
      }
      j = j + 1
    }
    pass.members[k].refTag = tag
    pass.table.fnRefMembers[pass.table.refOf(pass.memberTypes[k])].push(pass.members[k].sourceName)
    k = k + 1
  }
}

/** Builds a dispatcher's tree, numbering each node in its module's id space. */
export class Builder {
  module: RefModule

  constructor(module: RefModule) {
    this.module = module
  }

  node(kind: NodeKind, text: string, children: Node[]): Node {
    const made = new Node(kind, 0, 0)
    made.id = this.module.nodeCount
    this.module.nodeCount = this.module.nodeCount + 1
    made.text = text
    made.children = children
    return made
  }

  empty(): Node {
    const none: Node[] = []
    return this.node(NodeKind.Empty, "", none)
  }

  ident(name: string): Node {
    const none: Node[] = []
    return this.node(NodeKind.Ident, name, none)
  }

  /** `return callee($a0, ...)`, or the call and a bare `return` when the result is `void`. */
  arm(callee: Node, arity: i32, returnType: i32): Node {
    const args: Node[] = []
    let i = 0
    while (i < arity) {
      args.push(this.ident(`$a${i}`))
      i = i + 1
    }
    const call = this.node(NodeKind.Call, "", [callee, this.node(NodeKind.List, "", args)])
    if (returnType === T_VOID) {
      return this.node(NodeKind.Block, "", [
        this.node(NodeKind.ExprStmt, "", [call]),
        this.node(NodeKind.Return, "", [this.empty()]),
      ])
    }
    return this.node(NodeKind.Block, "", [this.node(NodeKind.Return, "", [call])])
  }

  /**
   * A dispatcher's body: a `switch` on `read` that calls `callees[k]` for tag
   * `tags[k]`, the last as its `default`, so it has no way out but a call
   * (WP51 §2.3). One callee is its call alone, and none is no statement.
   */
  body(read: Node, callees: Node[], tags: i32[], arity: i32, returnType: i32): Node {
    if (callees.length === 1) {
      return this.arm(callees[0], arity, returnType)
    }
    const statements: Node[] = []
    const clauses: Node[] = []
    let k = 0
    while (k < callees.length && k < tags.length) {
      const tag = tags[k]
      const arm = this.arm(callees[k], arity, returnType)
      if (k === callees.length - 1) {
        clauses.push(this.node(NodeKind.Default, "", [arm]))
      } else {
        const none: Node[] = []
        const label = this.node(NodeKind.Number, `${tag}`, none)
        clauses.push(this.node(NodeKind.Case, "", [label, arm]))
      }
      k = k + 1
    }
    if (clauses.length > 0) {
      statements.push(this.node(NodeKind.Switch, "", [read, this.node(NodeKind.List, "", clauses)]))
    }
    return this.node(NodeKind.Block, "", statements)
  }

  /** The dispatcher itself: an arrow of `body` over untyped parameters named `names`. */
  arrow(names: string[], body: Node): Node {
    const params: Node[] = []
    let i = 0
    while (i < names.length) {
      params.push(this.node(NodeKind.Param, "", [this.ident(names[i]), this.empty()]))
      i = i + 1
    }
    const typeParams: Node[] = []
    return this.node(NodeKind.Arrow, "", [
      this.empty(),
      this.node(NodeKind.List, "", params),
      this.empty(),
      body,
      this.node(NodeKind.List, "", typeParams),
    ])
  }
}

/**
 * The dispatcher for `members` (tag order) of reference type `type`, defined
 * in `module`: `$t` is the tag, `$a0...` the arguments. Each member is an arm
 * of a `switch` on the tag and the last is its `default`, so the switch has no
 * way out but a call (§2.3); a set of one is the call alone. An empty set — a
 * call through a place nothing was ever stored in — has no body to check, and
 * the emitter makes it a trap.
 */
const makeDispatcher = (
  table: TypeTable,
  module: RefModule,
  name: string,
  type: i32,
  members: FunctionSig[]
): FunctionSig => {
  const build = new Builder(module)
  const params = table.fnRefParamsOf(type)
  const returnType = table.fnRefResultOf(type)
  const callees: Node[] = []
  let i = 0
  while (i < members.length) {
    callees.push(build.ident(`$m${i}`))
    i = i + 1
  }
  const tags = members.map((member: FunctionSig): i32 => member.refTag)
  const body = build.body(build.ident("$t"), callees, tags, params.length, returnType)
  const names: string[] = ["$t"]
  i = 0
  while (i < params.length) {
    names.push(`$a${i}`)
    i = i + 1
  }
  const arrow = build.arrow(names, body)
  const ctx = module.ctx
  const fn = new FunctionSig(name, name, arrow)
  fn.origin = ctx.source
  fn.role = ROLE_FUNCTION
  fn.returnType = returnType
  fn.dispatcher = true
  for (const member of members) {
    fn.refMembers.push(member)
  }
  const scope = new Scope(null)
  const tag = new Local("$t", T_I32, false, STORAGE_PARAM)
  scope.declare(tag)
  fn.paramNames = names
  // A reference type that holds a closure passes its tag and environment
  // together; the emitter takes the tag out for the switch (WP93 S4).
  fn.paramTypes.push(table.fnRefWidth(type) > 0 ? type : T_I32)
  i = 0
  while (i < params.length) {
    const param = params[i]
    const local = new Local(`$a${i}`, param, false, STORAGE_PARAM)
    scope.declare(local)
    fn.paramTypes.push(param)
    i = i + 1
  }
  module.growTables()
  if (members.length > 0) {
    checkSyntheticBody(module, fn, members, scope)
  }
  module.program.functions.push(fn)
  return fn
}

/**
 * Checks the body of `fn`, a dispatcher the compiler wrote, with `$m0...`
 * bound to `members` and the checker's per-function state saved around it.
 */
export const checkSyntheticBody = (
  module: RefModule,
  fn: FunctionSig,
  members: FunctionSig[],
  scope: Scope
): void => {
  const ctx = module.ctx
  const bindings = new FunctionBindings()
  let k = 0
  while (k < members.length) {
    bindings.add(`$m${k}`, members[k])
    k = k + 1
  }
  const savedCurrent = ctx.current
  const savedFunctions = ctx.functionBindings
  const savedErrored = ctx.errored
  const savedLoopKinds = ctx.loopKinds
  const savedLoopBreaks = ctx.loopBreaks
  const savedLoopLabels = ctx.loopLabels
  const savedLoopFrames = ctx.loopFrames
  const savedFlowFrames = ctx.flowFrames
  const savedStatement = ctx.statementExpression
  const savedAwaitStatement = ctx.awaitStatement
  ctx.current = fn
  ctx.functionBindings = bindings
  ctx.errored = false
  ctx.loopKinds = []
  ctx.loopBreaks = []
  ctx.loopLabels = []
  ctx.loopFrames = []
  ctx.flowFrames = []
  ctx.statementExpression = null
  ctx.awaitStatement = null
  checkSignatureBody(ctx, fn, scope, false)
  ctx.current = savedCurrent
  ctx.functionBindings = savedFunctions
  ctx.errored = savedErrored
  ctx.loopKinds = savedLoopKinds
  ctx.loopBreaks = savedLoopBreaks
  ctx.loopLabels = savedLoopLabels
  ctx.loopFrames = savedLoopFrames
  ctx.flowFrames = savedFlowFrames
  ctx.statementExpression = savedStatement
  ctx.awaitStatement = savedAwaitStatement
}

/**
 * The dispatcher `key` names in `made`, made under `name` the first time the
 * key is asked for, with each member exposed to the module that calls it.
 */
const dispatcherFor = (
  table: TypeTable,
  module: RefModule,
  dispatchers: StringMap,
  made: FunctionSig[],
  key: string,
  name: string,
  type: i32,
  members: FunctionSig[]
): FunctionSig => {
  const index = dispatchers.get(key, -1)
  if (index >= 0 && index < made.length) {
    return made[index]
  }
  for (const member of members) {
    exposeMember(module, member)
  }
  const dispatcher = makeDispatcher(table, module, name, type, members)
  dispatchers.set(key, made.length)
  made.push(dispatcher)
  return dispatcher
}

/** The dispatchers of a program, one per module and member set. */
class RefSets {
  table: TypeTable
  pass: RefPass
  modules: RefModule[]
  keys: StringMap
  made: FunctionSig[]

  constructor(table: TypeTable, pass: RefPass, modules: RefModule[]) {
    this.table = table
    this.pass = pass
    this.modules = modules
    this.keys = new StringMap()
    this.made = []
  }

  /** The dispatcher over the set `place` holds, in module `m`. */
  dispatcher(place: i32, m: i32): FunctionSig {
    const pass = this.pass
    const type = pass.placeTypes[place]
    const members: FunctionSig[] = []
    const parts: string[] = [`${m}`, `${type}`]
    for (const k of pass.placeMembers[place]) {
      members.push(pass.members[k])
      parts.push(`${k}`)
    }
    const name = `$ref.${m}.${this.table.fnRefMangle(type)}.${this.made.length}`
    return dispatcherFor(
      this.table,
      this.modules[m],
      this.keys,
      this.made,
      parts.join(":"),
      name,
      type,
      members
    )
  }
}

/**
 * One instantiation per reference set (#3361). A template given a reference
 * is instantiated once per call, each with a stand-in of its own in the slot
 * (`referenceStandIn`); now the sets are known, each is named for the set its
 * slot holds, and those that come out the same are one: the first is kept,
 * every call of the others calls it, and the others are dropped. Each slot's
 * entry in `functionArgs` becomes the set's dispatcher, which is the function
 * a call through the slot runs.
 *
 * @returns The dropped instantiations' signatures, whose sites are not the
 *   program's any more.
 */
const shareSetInstances = (sets: RefSets): FunctionSig[] => {
  const pass = sets.pass
  const modules = sets.modules
  const dropped: FunctionSig[] = []
  const droppedInto: FunctionSig[] = []
  const keptBy = new StringMap()
  const kept: FunctionSig[] = []
  let m = 0
  while (m < modules.length) {
    const program = modules[m].program
    const keep: boolean[] = []
    let any = false
    for (const info of program.instantiationList) {
      keep.push(true)
      if (info.refSlots.length === 0) {
        continue
      }
      any = true
      const sig = info.sig
      const functions: FunctionSig[] = []
      for (const fn of info.functionArgs) {
        functions.push(fn)
      }
      let k = 0
      while (k < info.refSlots.length && k < info.refArgs.length) {
        const slot = info.refSlots[k]
        const at = info.refArgs[k]
        if (slot >= 0 && slot < sig.paramTypes.length) {
          const dispatcher = sets.dispatcher(pass.paramPlace(sig, slot, sig.paramTypes[slot]), m)
          const named = new FunctionSig(
            `${sets.made.indexOf(dispatcher)}`,
            dispatcher.sourceName,
            dispatcher.decl
          )
          named.refSlotType = sig.paramTypes[slot]
          if (at >= 0 && at < functions.length) {
            functions[at] = named
          }
          if (at >= 0 && at < info.functionArgs.length) {
            info.functionArgs[at] = dispatcher
          }
        }
        k = k + 1
      }
      const symbol = withFunctionArguments(info.refBase, functions)
      const first = keptBy.get(symbol, -1)
      if (first < 0 || first >= kept.length) {
        keptBy.set(symbol, kept.length)
        kept.push(sig)
        sig.name = symbol
        continue
      }
      const into = kept[first]
      const intoInfo = into.instance
      let c = 0
      while (c < info.refCalls.length && c < info.refTables.length) {
        const table = info.refTables[c]
        const id = info.refCalls[c].id
        if (id >= 0 && id < table.length) {
          table[id] = into
        }
        if (intoInfo !== null) {
          intoInfo.refCalls.push(info.refCalls[c])
          intoInfo.refTables.push(info.refTables[c])
        }
        c = c + 1
      }
      dropped.push(sig)
      droppedInto.push(into)
      keep[keep.length - 1] = false
    }
    if (any) {
      program.refileInstantiations(keep)
    }
    m = m + 1
  }
  if (dropped.length === 0) {
    return dropped
  }
  for (const module of modules) {
    const program = module.program
    const functions: FunctionSig[] = []
    for (const fn of program.functions) {
      if (dropped.indexOf(fn) < 0) {
        functions.push(fn)
      }
    }
    program.functions = functions
    const external: FunctionSig[] = program.externalInstances
    program.externalInstances = []
    program.externalInstanceNames = new StringSet()
    for (const fn of external) {
      const at = dropped.indexOf(fn)
      const use = at >= 0 && at < droppedInto.length ? droppedInto[at] : fn
      if (program.externalInstanceNames.add(use.name)) {
        program.externalInstances.push(use)
      }
    }
  }
  return dropped
}

/**
 * The stand-in of the reference slot of `sig`'s instantiation whose
 * parameter's place is `place`, the argument its first caller passed (#3361),
 * or null when the place is no slot's.
 */
const slotStandIn = (pass: RefPass, sig: FunctionSig, place: i32): FunctionSig | null => {
  if (place < 0) {
    return null
  }
  const info = sig.instance
  if (info === null) {
    return null
  }
  let k = 0
  while (k < info.refSlots.length && k < info.refStandIns.length) {
    const slot = info.refSlots[k]
    if (
      slot >= 0 &&
      slot < sig.paramTypes.length &&
      pass.paramPlace(sig, slot, sig.paramTypes[slot]) === place
    ) {
      return info.refStandIns[k]
    }
    k = k + 1
  }
  return null
}

/**
 * A member another module defines is declared in this one, and one that
 * module does not export is given a symbol the link can reach (`refHidden`),
 * which keeps its entry facts, unlike a `hidden` instantiation's (§2.3).
 */
export const exposeMember = (module: RefModule, sig: FunctionSig): void => {
  if (sig.definedIn(module.program.source)) {
    return
  }
  if (!sig.exported && !sig.foreign()) {
    sig.refHidden = true
  }
  if (module.program.externalInstanceNames.add(sig.name)) {
    module.program.externalInstances.push(sig)
  }
}

/**
 * Puts every reference call of `program` back in the shape it was written in
 * (`written`), with the reference as its callee, or in the shape the emitter
 * reads, with the dispatcher as its callee and the reference as its first
 * argument. `--emit-ts` writes the program as written, so it reads the calls
 * in the first shape and leaves them in the second. A generic body's call is
 * one node listed once per instance, so each node moves only from the shape
 * it is in.
 */
export const shapeReferenceCalls = (program: CheckedProgram, written: boolean): void => {
  let s = 0
  while (s < program.refSites.length) {
    const call = program.refSites[s]
    const dispatcher = program.refSiteCallees[s]
    const list = call.children[1]
    // A `Dyn<I>` call's site is a stand-in the tree never holds, so it has no shape to move.
    const dyn = program.refSiteDispatchers[s].dynDispatcher
    if (dyn) {
      s = s + 1
      continue
    }
    if (written && call.children[0] === dispatcher) {
      call.children[0] = list.children[0]
      const args: Node[] = []
      let i = 1
      while (i < list.children.length) {
        args.push(list.children[i])
        i = i + 1
      }
      list.children = args
    } else if (!written && call.children[0] !== dispatcher) {
      const args: Node[] = [call.children[0]]
      for (const arg of list.children) {
        args.push(arg)
      }
      call.children[0] = dispatcher
      list.children = args
    }
    s = s + 1
  }
}

/**
 * Resolve every function reference of the program: number the functions named
 * as values, walk each module for the places references reach, solve those
 * places, and rewrite each call through a reference into a call of the
 * dispatcher for its module and member set.
 *
 * @param table The program's type table.
 * @param modules Every module of the program, in compile order.
 * @returns Whether any reference exists, so dispatchers were made.
 */
export const resolveReferences = (table: TypeTable, modules: RefModule[]): boolean => {
  // `Dyn<I>` calls get their dispatchers first, so this pass walks them as
  // ordinary functions (WP60 S2).
  const dyn = resolveDynCalls(table, modules)
  let any = false
  for (const module of modules) {
    if (module.program.refCalls.length > 0) {
      any = true
    }
    for (const sig of module.program.nodeFnRefs) {
      if (sig !== null) {
        any = true
      }
    }
  }
  if (!any || modules.length === 0) {
    return dyn
  }
  const pass = new RefPass(table, modules[0].program)
  numberMembers(pass, modules)
  let m = 0
  while (m < modules.length) {
    const module = modules[m]
    pass.enter(module.program, m, null)
    pass.walkModule(module.file)
    // A function is walked by the module that defines it, in its own tables.
    for (const sig of module.program.functions) {
      if (sig.definedIn(module.program.source) && !sig.dispatcher) {
        pass.enter(module.program, m, sig)
        pass.walkFunction(sig)
      }
    }
    m = m + 1
  }
  pass.solve()
  let c = 0
  while (c < pass.compareNodes.length) {
    if (pass.sharedArrow(c) >= 0) {
      const module = modules[pass.compareModules[c]]
      const node = pass.compareNodes[c]
      const shown = module.program.source.text.substring(node.start, node.end)
      module.ctx.sink.report(module.program.source, node.start, node.end, identityArrowMessage(shown))
    }
    c = c + 1
  }
  // One dispatcher per module and member set.
  const sets = new RefSets(table, pass, modules)
  const dropped = shareSetInstances(sets)
  const rewritten: Node[] = []
  let s = 0
  while (s < pass.siteCalls.length) {
    const sig = pass.siteSigs[s]
    if (sig !== null && dropped.indexOf(sig) >= 0) {
      // Merged into the instantiation of the same set, which has the site.
      s = s + 1
      continue
    }
    const call = pass.siteCalls[s]
    const module = modules[pass.siteModules[s]]
    const place = pass.sitePlaces[s]
    const dispatcher = sets.dispatcher(place, pass.siteModules[s])
    // A generic body checked once per instantiation is one site per instance
    // but one node: it is rewritten once, and each instance's table names its
    // own dispatcher.
    if (rewritten.indexOf(call) < 0) {
      rewritten.push(call)
      const build = new Builder(module)
      const callee = build.ident(dispatcher.name)
      const args: Node[] = [call.children[0]]
      for (const arg of call.children[1].children) {
        args.push(arg)
      }
      call.children[0] = callee
      call.children[1].children = args
    }
    module.growTables()
    pass.siteTables[s][call.id] = dispatcher
    // What the diagnostics after the attribute fixpoint name (§2.2): the
    // callee as written and where each member came into its place.
    const via: string[] = []
    for (const k of pass.placeMembers[place]) {
      const store = pass.storeOf(place, k)
      via.push(store >= 0 ? storeText(pass, modules, store) : "")
    }
    const shown = call.children[1].children[0]
    module.program.refSites.push(call)
    module.program.refSiteCallees.push(call.children[0])
    module.program.refSiteDispatchers.push(dispatcher)
    module.program.refSiteVia.push(via)
    // A call through a reference slot is the caller's call through the
    // reference it passed, so it is named and placed where that was written.
    let standIn: FunctionSig | null = null
    if (sig !== null) {
      let local = -1
      if (s < pass.siteLocals.length) {
        local = pass.siteLocals[s]
      }
      standIn = slotStandIn(pass, sig, local)
    }
    let from: SourceFile | null = null
    if (standIn !== null) {
      from = standIn.origin
    }
    if (standIn !== null && from !== null) {
      module.program.refSiteShown.push(standIn.sourceName)
      module.program.refSiteAt.push(standIn.decl)
      module.program.refSiteAtSource.push(from)
    } else {
      module.program.refSiteShown.push(module.program.source.text.substring(shown.start, shown.end))
      module.program.refSiteAt.push(call)
      module.program.refSiteAtSource.push(module.program.source)
    }
    s = s + 1
  }
  // The parents of every new node, and of the arguments that moved.
  for (const module of modules) {
    const none: Node | null = null
    while (module.parents.parents.length < module.nodeCount) {
      module.parents.parents.push(none)
    }
    module.parents.link(module.file)
    for (const sig of module.program.functions) {
      if ((sig.dispatcher && sig.definedIn(module.program.source)) || copiedBody(sig)) {
        module.parents.link(sig.decl)
      }
    }
  }
  return true
}
