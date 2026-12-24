// `Dyn<I>` dispatchers (WP60 S2, `docs/wp60-dyn-dispatch.md` §2.3).
//
// Once every body has checked clean, every method call on a `Dyn<I>` is given
// the dispatcher for its module, interface, method and set: a generated
// function whose `switch` on the value's tag makes the direct call of each
// member class's method, the last member as the `default` arm.
//
// The set is the classes that reach the call's own place (`places.ts`), so a
// class converted somewhere else is neither an arm here nor a reason to refuse
// the call. The *tags* are dealt per interface, in the order the program
// declares its classes (`TypeTable.addDynMember`): a `Dyn<I>` is then one value
// wherever it flows, and copying it between places converts nothing. A program
// that converts one class to an interface has no tag at all, and calls it
// directly.

import { FunctionSig, ROLE_METHOD, StructInfo } from "../../checker/program"
import { Local, Scope, STORAGE_PARAM } from "../../checker/symbols"
import { T_VOID, TypeTable } from "../../checker/types"
import { checkSyntheticBody, RefModule } from "../fnrefs/places"
import { DynPlace, walkDynPlaces } from "./places"
import { StringMap } from "../../support/map"
import { basename } from "../../support/paths"
import { Node, NodeKind } from "../../syntax/nodes"

/** Builds a dispatcher's tree, numbering each node in its module's id space. */
class DynBuilder {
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

  /** The dispatcher's receiver. */
  receiver(): Node {
    const none: Node[] = []
    return this.node(NodeKind.This, "", none)
  }

  /** `return this.$mk($a0, ...)`, or the call and a bare `return` when the result is `void`. */
  arm(k: i32, arity: i32, returnType: i32): Node {
    const args: Node[] = []
    let i = 0
    while (i < arity) {
      args.push(this.ident(`$a${i}`))
      i = i + 1
    }
    const callee = this.node(NodeKind.Member, `$m${k}`, [this.receiver()])
    const call = this.node(NodeKind.Call, "", [callee, this.node(NodeKind.List, "", args)])
    if (returnType === T_VOID) {
      return this.node(NodeKind.Block, "", [
        this.node(NodeKind.ExprStmt, "", [call]),
        this.node(NodeKind.Return, "", [this.empty()]),
      ])
    }
    return this.node(NodeKind.Block, "", [this.node(NodeKind.Return, "", [call])])
  }
}

/** The struct `type` as the first module that registers it has it, `program`'s own first. */
const structAnywhere = (modules: RefModule[], first: RefModule, type: i32): StructInfo | null => {
  const own = first.program.structByType(type)
  if (own !== null) {
    return own
  }
  for (const module of modules) {
    const info = module.program.structByType(type)
    if (info !== null) {
      return info
    }
  }
  return null
}

/**
 * A member another module defines is declared in this one, and one that
 * module does not export is given a symbol the link can reach, as WP51's
 * members are (`refHidden`).
 */
const exposeMember = (module: RefModule, sig: FunctionSig): void => {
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
 * The dispatcher of `method` (`I`'s signature) on `dynType`, defined in
 * `module` as `name`: `this` is the receiver and `$a0...` the arguments.
 */
const makeDynDispatcher = (
  module: RefModule,
  name: string,
  dynType: i32,
  owner: StructInfo,
  method: FunctionSig,
  members: FunctionSig[],
  tags: i32[]
): FunctionSig => {
  const build = new DynBuilder(module)
  const arity = method.paramTypes.length - 1
  const returnType = method.returnType
  const paramNodes: Node[] = []
  let i = 0
  while (i < arity) {
    paramNodes.push(build.node(NodeKind.Param, "", [build.ident(`$a${i}`), build.empty()]))
    i = i + 1
  }
  let statements: Node[] = []
  if (members.length === 1) {
    statements = build.arm(0, arity, returnType).children
  } else {
    const clauses: Node[] = []
    let k = 0
    for (const tag of tags) {
      const arm = build.arm(k, arity, returnType)
      if (k === tags.length - 1) {
        clauses.push(build.node(NodeKind.Default, "", [arm]))
      } else {
        const none: Node[] = []
        const label = build.node(NodeKind.Number, `${tag}`, none)
        clauses.push(build.node(NodeKind.Case, "", [label, arm]))
      }
      k = k + 1
    }
    const read = build.node(NodeKind.Member, "$tag", [build.receiver()])
    statements.push(build.node(NodeKind.Switch, "", [read, build.node(NodeKind.List, "", clauses)]))
  }
  const typeParams: Node[] = []
  const arrow = build.node(NodeKind.Arrow, "", [
    build.empty(),
    build.node(NodeKind.List, "", paramNodes),
    build.empty(),
    build.node(NodeKind.Block, "", statements),
    build.node(NodeKind.List, "", typeParams),
  ])
  const ctx = module.ctx
  const fn = new FunctionSig(name, name, arrow)
  fn.origin = ctx.source
  // A method of `I`: every analysis then counts the receiver of a call of it as
  // parameter 0 and the first written argument as parameter 1.
  fn.role = ROLE_METHOD
  fn.owner = owner
  fn.returnType = returnType
  fn.dynDispatcher = true
  fn.dynMembers = members
  fn.dynTags = tags
  // WP51's escape-join check judges the call through the members it reaches (§2.5).
  fn.refMembers = members
  const scope = new Scope(null)
  scope.declare(new Local("this", dynType, false, STORAGE_PARAM))
  fn.paramNames.push("this")
  fn.paramTypes.push(dynType)
  i = 0
  while (i < arity) {
    const param = method.paramTypes[i + 1]
    scope.declare(new Local(`$a${i}`, param, false, STORAGE_PARAM))
    fn.paramNames.push(`$a${i}`)
    fn.paramTypes.push(param)
    i = i + 1
  }
  module.growTables()
  checkSyntheticBody(module, fn, members, scope)
  module.program.functions.push(fn)
  return fn
}

/**
 * Hand a `Dyn<I>` call to WP51's escape-join check (§2.5) as a reference site:
 * a stand-in call whose arguments are the dispatcher's, receiver first, so the
 * check's parameter `i` is the members' parameter `i` with `this` at 0. The
 * site is named and placed at the call as written, and each member's `via` is
 * the conversion that brought its class to the call's place.
 */
const recordDynSite = (
  table: TypeTable,
  modules: RefModule[],
  module: RefModule,
  call: Node,
  dispatcher: FunctionSig,
  iface: i32,
  place: DynPlace | null
): void => {
  const program = module.program
  const callee = call.children[0]
  const args: Node[] = [callee, callee.children[0]]
  // An append to the two leading values, which no `map` spells.
  const given = call.children[1].children
  let i = 0
  while (i < given.length) {
    args.push(given[i])
    i = i + 1
  }
  const list = new Node(NodeKind.List, call.start, call.end)
  list.children = args
  const site = new Node(NodeKind.Call, call.start, call.end)
  site.children = [callee, list]
  const classes = table.dynMembersOf(iface)
  const via = dispatcher.dynTags.map((tag: i32): string => viaText(modules, iface, classes[tag - 1], place))
  program.refSites.push(site)
  program.refSiteCallees.push(callee)
  program.refSiteDispatchers.push(dispatcher)
  program.refSiteVia.push(via)
  program.refSiteShown.push(program.source.text.substring(callee.start, callee.end))
  program.refSiteAt.push(call)
  program.refSiteAtSource.push(program.source)
}

/**
 * The conversion `node`, as a diagnostic names it: its statement and line,
 * `` `const d: Dyn<I> = new C()` (main.ts:12) ``.
 */
const conversionText = (module: RefModule, conversion: Node): string => {
  let node = conversion
  let up = module.parents.parentOf(node)
  while (up !== null && up.kind !== NodeKind.Block && up.kind !== NodeKind.ExprStmt) {
    node = up
    up = module.parents.parentOf(up)
  }
  const source = module.program.source
  let text = source.text.substring(node.start, node.end)
  if (text.indexOf("\n") >= 0) {
    node = conversion
    text = source.text.substring(node.start, node.end)
  }
  if (text.endsWith(";")) {
    text = text.substring(0, text.length - 1)
  }
  return `\`${text}\` (${basename(source.path)}:${source.lineOf(node.start)})`
}

/**
 * How class `cls` comes to a call on `place`: the conversion that reaches it,
 * or, where the place may hold every class (`null`), the program's first
 * conversion of the class. Empty when there is none.
 */
const viaText = (modules: RefModule[], iface: i32, cls: i32, place: DynPlace | null): string => {
  if (place !== null) {
    const at = place.classes.indexOf(cls)
    if (at >= 0) {
      return conversionText(modules[place.viaModule[at]], place.via[at])
    }
  }
  for (const module of modules) {
    const program = module.program
    let k = 0
    while (k < program.dynConversions.length) {
      if (program.dynConversionIfaces[k] === iface && program.dynConversionClasses[k] === cls) {
        return conversionText(module, program.dynConversions[k])
      }
      k = k + 1
    }
  }
  return ""
}

/** The method `name` of class `type`, wherever it is registered. */
const dynMethodOf = (modules: RefModule[], first: RefModule, type: i32, name: string): FunctionSig | null => {
  const owner = structAnywhere(modules, first, type)
  return owner?.method(name) ?? null
}

/**
 * Point every method call on a `Dyn<I>` at its dispatcher, made the first time
 * a module calls that interface's method over that set of classes.
 *
 * @param table The program's type table.
 * @param modules Every module of the program, in compile order.
 * @returns Whether any call was given one, so the modules grew nodes.
 */
export const resolveDynCalls = (table: TypeTable, modules: RefModule[]): boolean => {
  let calls = false
  for (const module of modules) {
    calls = calls || module.program.dynCalls.length > 0
  }
  if (!calls) {
    return false
  }
  const places = walkDynPlaces(table, modules)
  for (const module of modules) {
    const program = module.program
    let c = 0
    while (c < program.dynCalls.length) {
      // A dispatcher hands its arguments to every member's method.
      for (const cls of table.dynMembersOf(table.dynInterface(program.dynCallTypes[c]))) {
        const member = dynMethodOf(modules, module, cls, program.dynCalls[c].children[0].text)
        if (member !== null) {
          places.widenParams(member)
        }
      }
      c = c + 1
    }
  }
  places.settleParams()
  places.solve()
  const keys = new StringMap()
  const made: FunctionSig[] = []
  let any = false
  let m = 0
  while (m < modules.length) {
    const module = modules[m]
    const program = module.program
    let c = 0
    while (c < program.dynCalls.length) {
      const call = program.dynCalls[c]
      const dynType = program.dynCallTypes[c]
      const iface = table.dynInterface(dynType)
      const name = call.children[0].text
      const place = places.receiver(program.dynCallTables[c], call)
      const classes = table.dynMembersOf(iface)
      const members: FunctionSig[] = []
      const tags: i32[] = []
      const set: string[] = []
      let k = 0
      for (const cls of classes) {
        const reaches = place === null || place.classes.indexOf(cls) >= 0
        const member = dynMethodOf(modules, module, cls, name)
        if (reaches && member !== null) {
          members.push(member)
          tags.push(k + 1)
          set.push(`${k + 1}`)
        }
        k = k + 1
      }
      const info = structAnywhere(modules, module, iface)
      const method = info?.signature(name) ?? null
      if (info === null || method === null || members.length === 0) {
        // No class was ever converted to this `Dyn<I>`, so no value of it
        // exists to call: the call stays unresolved and the emitter traps.
        c = c + 1
        continue
      }
      const key = `${m}:${iface}:${name}:${set.join(".")}`
      const at = keys.get(key, -1)
      let dispatcher: FunctionSig = members[0]
      if (at >= 0 && at < made.length) {
        dispatcher = made[at]
      } else {
        for (const member of members) {
          exposeMember(module, member)
        }
        // With one class in the whole program the value is the class's own
        // pointer, so no dispatcher or tag stands between it and the call.
        if (classes.length > 1) {
          dispatcher = makeDynDispatcher(
            module,
            `$dyn.${m}.${table.symbolOf(iface)}.${name}.${made.length}`,
            dynType,
            info,
            method,
            members,
            tags
          )
        }
        keys.set(key, made.length)
        made.push(dispatcher)
      }
      module.growTables()
      program.dynCallTables[c][call.id] = dispatcher
      if (dispatcher.dynDispatcher) {
        recordDynSite(table, modules, module, call, dispatcher, iface, place)
      }
      any = true
      c = c + 1
    }
    m = m + 1
  }
  if (!any) {
    return false
  }
  for (const module of modules) {
    const none: Node | null = null
    while (module.parents.parents.length < module.nodeCount) {
      module.parents.parents.push(none)
    }
    for (const sig of module.program.functions) {
      if (sig.dynDispatcher && sig.definedIn(module.program.source)) {
        module.parents.link(sig.decl)
      }
    }
  }
  return true
}
