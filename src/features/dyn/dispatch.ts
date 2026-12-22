// `Dyn<I>` dispatchers (WP60 S2, `docs/wp60-dyn-dispatch.md` §2.3).
//
// Once every body has checked clean, every method call on a `Dyn<I>` is given
// the dispatcher for its module, interface and method: a generated function
// whose `switch` on the value's tag makes the direct call of each member
// class's method, the last member as the `default` arm. A set of one is the
// direct call alone.
//
// A set is every class the program converts to `Dyn<I>` (`TypeTable.addDynMember`),
// not the classes that reach the call's own place: one tag numbering per
// interface keeps a `Dyn<I>` one value wherever it flows, so a conversion
// needs no place analysis and a dispatcher is one per (module, interface,
// method).

import { FunctionSig, ROLE_FUNCTION, StructInfo } from "../../checker/program"
import { Local, Scope, STORAGE_PARAM } from "../../checker/symbols"
import { T_VOID, TypeTable } from "../../checker/types"
import { checkSyntheticBody, RefModule } from "../fnrefs/places"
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

  /** `return $mk($d, $a0, ...)`, or the call and a bare `return` when the result is `void`. */
  arm(k: i32, arity: i32, returnType: i32): Node {
    const args: Node[] = [this.ident("$d")]
    let i = 0
    while (i < arity) {
      args.push(this.ident(`$a${i}`))
      i = i + 1
    }
    const call = this.node(NodeKind.Call, "", [this.ident(`$m${k}`), this.node(NodeKind.List, "", args)])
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
 * `module` as `name`: `$d` is the receiver and `$a0...` the arguments.
 */
const makeDynDispatcher = (
  module: RefModule,
  name: string,
  dynType: i32,
  method: FunctionSig,
  members: FunctionSig[],
  tags: i32[]
): FunctionSig => {
  const build = new DynBuilder(module)
  const arity = method.paramTypes.length - 1
  const returnType = method.returnType
  const paramNodes: Node[] = [build.node(NodeKind.Param, "", [build.ident("$d"), build.empty()])]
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
    while (k < members.length) {
      const arm = build.arm(k, arity, returnType)
      if (k === members.length - 1) {
        clauses.push(build.node(NodeKind.Default, "", [arm]))
      } else {
        const none: Node[] = []
        const label = build.node(NodeKind.Number, `${tags[k]}`, none)
        clauses.push(build.node(NodeKind.Case, "", [label, arm]))
      }
      k = k + 1
    }
    const tag = build.node(NodeKind.Member, "$tag", [build.ident("$d")])
    statements.push(build.node(NodeKind.Switch, "", [tag, build.node(NodeKind.List, "", clauses)]))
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
  fn.role = ROLE_FUNCTION
  fn.returnType = returnType
  fn.dynDispatcher = true
  fn.dynMembers = members
  fn.dynTags = tags
  // WP51's escape-join check judges the call through the members it reaches (§2.5).
  fn.refMembers = members
  const scope = new Scope(null)
  scope.declare(new Local("$d", dynType, false, STORAGE_PARAM))
  fn.paramNames.push("$d")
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
 * the first conversion of its class to the interface.
 */
const recordDynSite = (
  table: TypeTable,
  modules: RefModule[],
  module: RefModule,
  call: Node,
  dispatcher: FunctionSig,
  iface: i32
): void => {
  const program = module.program
  const callee = call.children[0]
  const args: Node[] = [callee, callee.children[0]]
  // An append to the two leading values, which no `map` spells.
  const given = call.children[1].children
  const count = given.length
  for (let i = 0; i < count; i = i + 1) {
    args.push(given[i])
  }
  const list = new Node(NodeKind.List, call.start, call.end)
  list.children = args
  const site = new Node(NodeKind.Call, call.start, call.end)
  site.children = [callee, list]
  const classes = table.dynMembersOf(iface)
  const via = dispatcher.dynTags.map((tag: i32): string => conversionText(modules, iface, classes[tag - 1]))
  program.refSites.push(site)
  program.refSiteCallees.push(callee)
  program.refSiteDispatchers.push(dispatcher)
  program.refSiteVia.push(via)
  program.refSiteShown.push(program.source.text.substring(callee.start, callee.end))
  program.refSiteAt.push(call)
  program.refSiteAtSource.push(program.source)
}

/**
 * Where class `cls` was first converted to `Dyn<iface>`, as a diagnostic names
 * it: `` `const d: Dyn<I> = new C()` (main.ts:12) ``; empty when none is found.
 */
const conversionText = (modules: RefModule[], iface: i32, cls: i32): string => {
  for (const module of modules) {
    const program = module.program
    let k = 0
    while (k < program.dynConversions.length) {
      if (program.dynConversionIfaces[k] === iface && program.dynConversionClasses[k] === cls) {
        let node = program.dynConversions[k]
        let up = module.parents.parentOf(node)
        while (up !== null && up.kind !== NodeKind.Block && up.kind !== NodeKind.ExprStmt) {
          node = up
          up = module.parents.parentOf(up)
        }
        const source = program.source
        let text = source.text.substring(node.start, node.end)
        if (text.indexOf("\n") >= 0) {
          node = program.dynConversions[k]
          text = source.text.substring(node.start, node.end)
        }
        if (text.endsWith(";")) {
          text = text.substring(0, text.length - 1)
        }
        return `\`${text}\` (${basename(source.path)}:${source.lineOf(node.start)})`
      }
      k = k + 1
    }
  }
  return ""
}

/**
 * Point every method call on a `Dyn<I>` at its dispatcher, made the first time
 * a module calls that interface's method.
 *
 * @param table The program's type table.
 * @param modules Every module of the program, in compile order.
 * @returns Whether any call was given one, so the modules grew nodes.
 */
export const resolveDynCalls = (table: TypeTable, modules: RefModule[]): boolean => {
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
      const key = `${m}:${iface}:${name}`
      let at = keys.get(key, -1)
      if (at < 0) {
        const info = structAnywhere(modules, module, iface)
        const method = info?.signature(name) ?? null
        const classes = table.dynMembersOf(iface)
        const members: FunctionSig[] = []
        const tags: i32[] = []
        let k = 0
        while (k < classes.length) {
          const owner = structAnywhere(modules, module, classes[k])
          const member = owner?.method(name) ?? null
          if (member !== null) {
            exposeMember(module, member)
            members.push(member)
            tags.push(k + 1)
          }
          k = k + 1
        }
        if (method === null || members.length === 0) {
          // No class was ever converted to this `Dyn<I>`, so no value of it
          // exists to call: the call stays unresolved and the emitter traps.
          c = c + 1
          continue
        }
        // A set of one is the direct call (§2.3): its value is the member's
        // own pointer, so no dispatcher or tag stands between them.
        const dispatcher =
          classes.length === 1
            ? members[0]
            : makeDynDispatcher(
                module,
                `$dyn.${m}.${table.typeName(iface)}.${name}.${made.length}`,
                dynType,
                method,
                members,
                tags
              )
        at = made.length
        keys.set(key, at)
        made.push(dispatcher)
      }
      module.growTables()
      program.dynCallTables[c][call.id] = made[at]
      if (made[at].dynDispatcher) {
        recordDynSite(table, modules, module, call, made[at], iface)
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
