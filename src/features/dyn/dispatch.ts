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

import { FunctionSig, StructInfo, FunctionRole } from "../../checker/program"
import { Local, Scope, Storage } from "../../checker/symbols"
import { TypeTable } from "../../checker/types"
import { Builder, checkSyntheticBody, exposeMember, RefModule } from "../fnrefs/places"
import { DynPlace, walkDynPlaces } from "./places"
import { StringMap } from "../../support/map"
import { basename } from "../../support/paths"
import { Node, NodeKind } from "../../syntax/nodes"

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
 * The dispatcher of `method` (`I`'s signature) on `dynType`, defined in
 * `module` as `name`: `this` is the receiver and `$a0...` the arguments. With
 * no members its body is never checked, and the emitter writes one that traps
 * (`emitEmptyDispatcher`).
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
  const build = new Builder(module)
  const arity = method.paramTypes.length - 1
  const returnType = method.returnType
  const none: Node[] = []
  const callees: Node[] = []
  let i = 0
  while (i < members.length) {
    callees.push(build.node(NodeKind.Member, `$m${i}`, [build.node(NodeKind.This, "", none)]))
    i = i + 1
  }
  const read = build.node(NodeKind.Member, "$tag", [build.node(NodeKind.This, "", none)])
  const body = build.body(read, callees, tags, arity, returnType)
  const names: string[] = []
  i = 0
  while (i < arity) {
    names.push(`$a${i}`)
    i = i + 1
  }
  const arrow = build.arrow(names, body)
  const ctx = module.ctx
  const fn = new FunctionSig(name, name, arrow)
  fn.origin = ctx.source
  // A method of `I`: every analysis then counts the receiver of a call of it as
  // parameter 0 and the first written argument as parameter 1.
  fn.role = FunctionRole.Method
  fn.owner = owner
  fn.returnType = returnType
  fn.dynDispatcher = true
  fn.dynTags = tags
  // The arms call these (`checkDynArm`), and WP51's escape-join check judges
  // the call through them (§2.5).
  fn.refMembers = members
  const scope = new Scope(null)
  scope.declare(new Local("this", dynType, false, Storage.Param))
  fn.paramNames.push("this")
  fn.paramTypes.push(dynType)
  i = 0
  while (i < arity) {
    const param = method.paramTypes[i + 1]
    scope.declare(new Local(`$a${i}`, param, false, Storage.Param))
    fn.paramNames.push(`$a${i}`)
    fn.paramTypes.push(param)
    i = i + 1
  }
  module.growTables()
  if (members.length > 0) {
    // An arm names its member as `this.$mk`, so the body has no `$mk` to bind.
    const unbound: FunctionSig[] = []
    checkSyntheticBody(module, fn, unbound, scope)
  }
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
        const member: FunctionSig | null = reaches ? dynMethodOf(modules, module, cls, name) : null
        if (member !== null) {
          members.push(member)
          tags.push(k + 1)
          set.push(`${k + 1}`)
        }
        k = k + 1
      }
      const info = structAnywhere(modules, module, iface)
      const method = info?.signature(name) ?? null
      if (info === null || method === null) {
        c = c + 1
        continue
      }
      const key = `${m}:${iface}:${name}:${set.join(".")}`
      const at = keys.get(key, -1)
      let dispatcher: FunctionSig = method
      if (at >= 0 && at < made.length) {
        dispatcher = made[at]
      } else {
        for (const member of members) {
          exposeMember(module, member)
        }
        // With one class in the whole program the value is the class's own
        // pointer, so no dispatcher or tag stands between it and the call.
        if (table.dynSole(iface) >= 0 && members.length > 0) {
          dispatcher = members[0]
        } else {
          // With no class converted to this `Dyn<I>` no value of it exists to
          // call, so the dispatcher has no members and traps.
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
