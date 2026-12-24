// Which classes reach each `Dyn<I>` place (WP60 §2.4).
//
// The places of stage 2 are locals, parameters and returns. This pass unions,
// flow-insensitively, the conversions stored into each, through copies, calls
// and returns, so that a call on a place switches only over the classes that
// can be there. `d.step(o)` where `d` only ever holds an `Add` or a `Mul` is
// not joined with a `Keep` converted somewhere else.
//
// **It fails closed.** A narrow set that misses a class runs the wrong class's
// method, so a place is narrow only when the pass has seen everything that
// writes it: a local whose declaration it walked, a return whose body it
// walked, a parameter every one of whose recorded calls it walked. Every other
// place, and every expression the pass does not follow, holds every class the
// program converts to that interface. Tags are dealt per interface, not per
// place, so a value crosses from one place to another unchanged.

import { CheckedProgram, FunctionSig } from "../../checker/program"
import { Local, STORAGE_PARAM } from "../../checker/symbols"
import { TypeTable } from "../../checker/types"
import { StringMap, StringSet } from "../../support/map"
import { Node, NodeKind } from "../../syntax/nodes"
import { copiedBody, RefModule } from "../fnrefs/places"

/** Whether `op` stores its right side into its left. */
const isStore = (op: string): boolean => op === "=" || op === "??=" || op === "||=" || op === "&&="

/** The classes that reach one place, each with the first conversion that brought it there. */
export class DynPlace {
  iface: i32
  /** Whether the walk saw every write of this place; until it has, the place is wide. */
  known: boolean
  /** Whether something the pass does not follow was written to it. */
  wide: boolean
  classes: i32[]
  via: Node[]
  viaModule: i32[]

  constructor(iface: i32, known: boolean) {
    this.iface = iface
    this.known = known
    this.wide = false
    this.classes = []
    this.via = []
    this.viaModule = []
  }

  /** Whether a call on it may switch over `classes` alone. */
  narrow(): boolean {
    return this.known && !this.wide && this.classes.length > 0
  }

  add(cls: i32, via: Node, module: i32): boolean {
    if (this.classes.indexOf(cls) >= 0) {
      return false
    }
    this.classes.push(cls)
    this.via.push(via)
    this.viaModule.push(module)
    return true
  }

  /** Take in all that `from` holds; whether that changed anything. */
  union(from: DynPlace): boolean {
    let moved = false
    if (!this.wide && (from.wide || !from.known)) {
      this.wide = true
      moved = true
    }
    let k = 0
    while (k < from.classes.length) {
      if (this.add(from.classes[k], from.via[k], from.viaModule[k])) {
        moved = true
      }
      k = k + 1
    }
    return moved
  }
}

/** A function with a `Dyn<I>` in its signature: its places, and the calls of it seen so far. */
class DynFunction {
  sig: FunctionSig
  returns: DynPlace | null
  /** The parameters that take a `Dyn<I>`, and the place of each. */
  params: i32[]
  places: DynPlace[]
  /** The table entries that name it, and how many of them the walk reached. */
  recorded: i32
  walked: i32

  constructor(sig: FunctionSig) {
    this.sig = sig
    this.returns = null
    this.params = []
    this.places = []
    this.recorded = 0
    this.walked = 0
  }

  widen(): void {
    for (const place of this.places) {
      place.wide = true
    }
  }

  param(index: i32): DynPlace | null {
    const at = this.params.indexOf(index)
    return at >= 0 ? this.places[at] : null
  }
}

export class DynPlaces {
  table: TypeTable
  functions: DynFunction[]
  /** The index in `functions` of the last one with a given symbol, and the one before it in `sameName`. */
  byName: StringMap
  sameName: i32[]
  locals: Local[]
  localPlaces: DynPlace[]
  /** The copies between places: `edgeFrom[e]` is stored into `edgeInto[e]`. */
  edgeFrom: DynPlace[]
  edgeInto: DynPlace[]
  /** Every callee table: the modules' own, then the instances'. */
  tables: (FunctionSig | null)[][]
  /** Each dispatched call's receiver, and its index by `table.node`. */
  receivers: DynPlace[]
  sites: StringMap
  /** The calls already counted, `table.node`: a body two walks reach is still one entry. */
  counted: StringSet
  /** Set when a write went to a place the pass could not name: then no place is narrow. */
  lost: boolean
  // The body being walked: its tables, its function (null for a module's own code) and its module.
  types: i32[]
  coercions: i32[]
  nodeLocals: (Local | null)[]
  callees: (FunctionSig | null)[]
  tableAt: i32
  sig: FunctionSig | null
  module: i32
  /**
   * Whether the places of this body may be narrow. Not in an instantiation
   * made for a function reference: `shareSetInstances` may later keep one such
   * body for several, whose places differ.
   */
  narrowing: boolean

  constructor(table: TypeTable, first: CheckedProgram) {
    this.table = table
    this.functions = []
    this.byName = new StringMap()
    this.sameName = []
    this.locals = []
    this.localPlaces = []
    this.edgeFrom = []
    this.edgeInto = []
    this.tables = []
    this.receivers = []
    this.sites = new StringMap()
    this.counted = new StringSet()
    this.lost = false
    this.types = first.nodeTypes
    this.coercions = first.nodeCoercions
    this.nodeLocals = first.nodeLocals
    this.callees = first.nodeCallees
    this.tableAt = 0
    this.sig = null
    this.module = 0
    this.narrowing = true
  }

  /** The interface of a `Dyn<I>` type, or -1 for any other type. */
  ifaceOf(type: i32): i32 {
    return type >= 0 && this.table.isDyn(type) ? this.table.dynInterface(type) : -1
  }

  /** The record of `sig`, or `null` when there is none or no `Dyn<I>` is in its signature. */
  functionOf(sig: FunctionSig | null): DynFunction | null {
    if (sig === null) {
      return null
    }
    let at = this.byName.get(sig.name, -1)
    while (at >= 0) {
      if (this.functions[at].sig === sig) {
        return this.functions[at]
      }
      at = this.sameName[at]
    }
    const made = new DynFunction(sig)
    const result = this.ifaceOf(sig.returnType)
    if (result >= 0) {
      made.returns = new DynPlace(result, false)
    }
    let i = 0
    while (i < sig.paramTypes.length) {
      const iface = this.ifaceOf(sig.paramTypes[i])
      if (iface >= 0) {
        made.params.push(i)
        made.places.push(new DynPlace(iface, false))
      }
      i = i + 1
    }
    if (made.returns === null && made.params.length === 0) {
      return null
    }
    this.sameName.push(this.byName.get(sig.name, -1))
    this.byName.set(sig.name, this.functions.length)
    this.functions.push(made)
    return made
  }

  /** The place of what `sig` returns, or `null` when that is no `Dyn<I>`. */
  returnsOf(sig: FunctionSig | null): DynPlace | null {
    const owner = this.functionOf(sig)
    return owner?.returns ?? null
  }

  /**
   * The place of a local. A captured one is the local or the parameter it was
   * captured from, looked up from the arrow being walked outwards.
   */
  localPlace(local: Local, iface: i32): DynPlace {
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
        const index = sig.paramNames.indexOf(source.name)
        if (index >= 0 && index < written) {
          const place = this.functionOf(sig)?.param(index) ?? null
          if (place !== null) {
            return place
          }
        }
        sig = sig.captureHost
      }
      this.lost = true
      return new DynPlace(iface, false)
    }
    let i = 0
    while (i < this.locals.length) {
      if (this.locals[i] === source) {
        return this.localPlaces[i]
      }
      i = i + 1
    }
    const made = new DynPlace(iface, false)
    this.locals.push(source)
    this.localPlaces.push(made)
    return made
  }

  copy(from: DynPlace, into: DynPlace): void {
    this.edgeFrom.push(from)
    this.edgeInto.push(into)
  }

  /** The interface of the `Dyn<I>` local `node` names or declares, or -1. */
  localIface(node: Node): i32 {
    const local = this.nodeLocals[node.id]
    return local === null ? -1 : this.ifaceOf(local.type)
  }

  /** Store what the expression `node` evaluates to into `place`; what is not followed makes it wide. */
  flow(node: Node, place: DynPlace): void {
    const from = this.coercions[node.id]
    if (from >= 0) {
      if (
        this.ifaceOf(this.types[node.id]) === place.iface &&
        this.table.dynMembersOf(place.iface).indexOf(from) >= 0
      ) {
        place.add(from, node, this.module)
      } else {
        place.wide = true
      }
      return
    }
    switch (node.kind) {
      case NodeKind.Paren:
        this.flow(node.children[0], place)
        return
      case NodeKind.Conditional:
        this.flow(node.children[1], place)
        this.flow(node.children[2], place)
        return
      case NodeKind.Ident: {
        const local = this.nodeLocals[node.id]
        if (local !== null && this.localIface(node) === place.iface) {
          this.copy(this.localPlace(local, place.iface), place)
          return
        }
        break
      }
      case NodeKind.Call: {
        const returns = this.returnsOf(this.callees[node.id])
        if (returns !== null && returns.iface === place.iface) {
          this.copy(returns, place)
          return
        }
        break
      }
      default:
        break
    }
    place.wide = true
  }

  /** A call or a `new`: each `Dyn<I>` argument in the list `given` is stored into its parameter. */
  scanArgs(node: Node, given: Node): void {
    const owner = this.functionOf(this.callees[node.id])
    if (owner === null) {
      return
    }
    if (this.counted.add(`${this.tableAt}.${node.id}`)) {
      owner.walked = owner.walked + 1
    }
    const args = given.children
    // A method's or constructor's `this` is its parameter 0.
    const self = owner.sig.paramNames.length > 0 && owner.sig.paramNames[0] === "this" ? 1 : 0
    let k = 0
    while (k < owner.params.length) {
      const at = owner.params[k] - self
      const place = owner.places[k]
      let written = at >= 0 && at < args.length
      let i = 0
      while (i < args.length) {
        // After a spread, an argument's position is not its parameter's.
        written = written && args[i].kind !== NodeKind.Spread
        i = i + 1
      }
      if (written) {
        this.flow(args[at], place)
      } else {
        place.wide = true
      }
      k = k + 1
    }
  }

  walk(node: Node): void {
    switch (node.kind) {
      case NodeKind.Arrow:
        // A lifted arrow is a function of its own, walked as one.
        return
      case NodeKind.VarDecl: {
        const local = this.nodeLocals[node.id]
        // A `for...of` head has no initialiser, so what it binds stays wide.
        if (local !== null && this.localIface(node) >= 0 && node.children[2].kind !== NodeKind.Empty) {
          const place = this.localPlace(local, this.localIface(node))
          place.known = this.narrowing
          this.flow(node.children[2], place)
        }
        break
      }
      case NodeKind.Binary: {
        let target = node.children[0]
        while (target.kind === NodeKind.Paren) {
          target = target.children[0]
        }
        if (isStore(node.text) && target.kind === NodeKind.Ident) {
          const local = this.nodeLocals[target.id]
          if (local !== null && this.localIface(target) >= 0) {
            this.flow(node.children[1], this.localPlace(local, this.localIface(target)))
          }
        }
        break
      }
      case NodeKind.Return:
        if (node.children.length > 0) {
          this.returned(node.children[0])
        }
        break
      case NodeKind.New:
        this.scanArgs(node, node.children[2])
        break
      case NodeKind.Call: {
        this.scanArgs(node, node.children[1])
        const callee = node.children[0]
        const iface = callee.kind === NodeKind.Member ? this.ifaceOf(this.types[callee.children[0].id]) : -1
        if (iface >= 0) {
          const receiver = new DynPlace(iface, this.narrowing)
          this.flow(callee.children[0], receiver)
          this.sites.set(`${this.tableAt}.${node.id}`, this.receivers.length)
          this.receivers.push(receiver)
        }
        break
      }
      default:
        break
    }
    for (const child of node.children) {
      this.walk(child)
    }
  }

  /** `value` is an answer of the function being walked. */
  returned(value: Node): void {
    const returns = this.returnsOf(this.sig)
    if (returns !== null) {
      this.flow(value, returns)
    }
  }

  /** The index of a callee table, added on first sight. */
  tableIndex(callees: (FunctionSig | null)[]): i32 {
    let i = 0
    while (i < this.tables.length) {
      if (this.tables[i] === callees) {
        return i
      }
      i = i + 1
    }
    this.tables.push(callees)
    return i
  }

  enter(program: CheckedProgram, module: i32, sig: FunctionSig | null): void {
    this.module = module
    this.sig = sig
    this.narrowing = sig === null || !copiedBody(sig)
    const instance = sig?.instance ?? null
    if (instance !== null) {
      this.types = instance.nodeTypes
      this.coercions = instance.nodeCoercions
      this.nodeLocals = instance.nodeLocals
      this.callees = instance.nodeCallees
    } else {
      this.types = program.nodeTypes
      this.coercions = program.nodeCoercions
      this.nodeLocals = program.nodeLocals
      this.callees = program.nodeCallees
    }
    this.tableAt = this.tableIndex(this.callees)
  }

  /** A module's own code: its classes' field initialisers. A module constant calls nothing. */
  walkModule(file: Node): void {
    for (const decl of file.children) {
      if (decl.kind === NodeKind.Class) {
        for (const member of decl.children[3].children) {
          if (member.kind === NodeKind.Field) {
            this.walk(member.children[2])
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
    const returns = this.returnsOf(sig)
    if (returns !== null) {
      returns.known = this.narrowing
    }
    if (body.kind !== NodeKind.Block) {
      this.returned(body)
    }
    this.walk(body)
  }

  /** Every parameter of `sig` may be given any class: something other than a written call calls it. */
  widenParams(sig: FunctionSig): void {
    const owner = this.functionOf(sig)
    if (owner !== null) {
      owner.widen()
    }
  }

  /** A parameter is known once every table entry that names its function was walked as a call of it. */
  settleParams(): void {
    for (const callees of this.tables) {
      for (const sig of callees) {
        const owner = this.functionOf(sig)
        if (owner !== null) {
          owner.recorded = owner.recorded + 1
        }
      }
    }
    let f = 0
    while (f < this.functions.length) {
      const owner = this.functions[f]
      const sig = owner.sig
      const known =
        owner.recorded > 0 &&
        owner.recorded === owner.walked &&
        !sig.lifted &&
        !copiedBody(sig) &&
        sig.name !== ""
      // Two signatures of one symbol are one body, called through both.
      const alone = this.sameName[f] < 0 && this.byName.get(sig.name, -1) === f
      for (const place of owner.places) {
        place.known = known && alone
      }
      f = f + 1
    }
  }

  solve(): void {
    let moved = true
    while (moved) {
      moved = false
      let e = 0
      while (e < this.edgeFrom.length) {
        if (this.edgeInto[e].union(this.edgeFrom[e])) {
          moved = true
        }
        e = e + 1
      }
    }
  }

  /** The place of the receiver of `call` in the body `callees` belongs to, or `null` when it may hold any class. */
  receiver(callees: (FunctionSig | null)[], call: Node): DynPlace | null {
    const at = this.sites.get(`${this.tableIndex(callees)}.${call.id}`, -1)
    if (this.lost || at < 0 || !this.receivers[at].narrow()) {
      return null
    }
    return this.receivers[at]
  }
}

/** Walk every body of the program and collect what is stored into each place. The caller widens what a dispatcher calls, then settles and solves. */
export const walkDynPlaces = (table: TypeTable, modules: RefModule[]): DynPlaces => {
  const places = new DynPlaces(table, modules[0].program)
  let m = 0
  while (m < modules.length) {
    const program = modules[m].program
    places.enter(program, m, null)
    places.walkModule(modules[m].file)
    for (const sig of program.functions) {
      // A function is walked by the module that defines it, in its own tables.
      if (sig.definedIn(program.source) && !sig.dispatcher) {
        places.enter(program, m, sig)
        places.walkFunction(sig)
      }
    }
    for (const sig of program.nodeFnRefs) {
      if (sig !== null) {
        places.widenParams(sig)
      }
    }
    m = m + 1
  }
  return places
}
