// The capability report (docs/wp35-capabilities.md §5): the JSON
// `--emit-capabilities <file.json>` writes and the one line
// `nish run --capabilities` prints, both read off the masks and witnesses the
// attribute fixpoint settled (`FunctionFacts.caps`, `src/analysis/attributes.ts`).
//
// Nothing here decides a capability; it only lays out what the fixpoint found,
// in an order that does not depend on how the program was loaded. That order
// is the report's contract, and `tests/nish/cli.ts` checks it byte for byte:
// keys always in the same order, capability lists in the fixed order of
// `src/capabilities/capabilities.ts`, packages, modules and functions sorted, and every path
// relative to the entry's directory so the file reads the same from any
// checkout. Each function also carries its `"panics"`, the sites
// `src/analysis/panics.ts` settled for it, written with the same relative paths.
//
// Each quoted name is pushed onto the report as a piece of its own rather than
// spliced into a template: spliced, the quoted copy is garbage as soon as the
// larger string is built, and in a loop that is memory every pass leaves
// behind (the NL9011 performance warning); pushed, it is part of the report.

import { realPath, writeTextFile } from "../driver/files"
import { FactsTable, FunctionFacts } from "../analysis/attributes"
import { CLI } from "../driver/branding"
import {
  argumentCapabilities,
  builtinCapability,
  CAPABILITY_COUNT,
  capabilityIndex,
  capabilityName,
  capabilityNames,
  isDeterministic,
} from "./capabilities"
import { Compilation, ModuleUnit } from "../driver/compilation"
import { builtinNameOf } from "../codegen/util"
import { StringMap } from "../support/map"
import { ROOT_PACKAGE } from "../driver/packages"
import { isStdModule } from "../checker/std-modules"
import { dirname, relativePath, resolvePath } from "../support/paths"
import { Node, NodeKind } from "../syntax/nodes"
import { SourceFile } from "../diagnostics/diagnostics"
import { CheckedProgram, FunctionSig } from "../checker/program"
import { siteReportEntry, sitesOf } from "../analysis/panics"
import { compareStrings, jsonQuote, splitByte } from "../support/strings"

/** How the root package is named in the report: it has no name of its own. */
const ROOT_NAME: string = "<root>"

/**
 * Whether `unit` is a standard-library module, asked by where it was resolved
 * (`isStdModule`) rather than by its package name: a dependency may itself be
 * called `nish`, and nothing refuses one.
 */
const isLibrary = (compilation: Compilation, unit: ModuleUnit): boolean =>
  isStdModule(compilation.libraryRoot(), unit.name, unit.path)

/**
 * The report's name for a module: its path from the entry's directory, or,
 * for a standard-library module, the package-relative name its diagnostics
 * carry (`std/threads.ts`), which says nothing about where the compiler is
 * installed.
 */
const modulePath = (compilation: Compilation, root: string, unit: ModuleUnit): string =>
  isLibrary(compilation, unit) ? unit.name : relativePath(root, unit.path)

/**
 * Whether the report lists `sig` among `program`'s exports: a function the
 * module defines and exports. An exported `declare function` (WP89 S3b) is
 * C's symbol, lent to the modules that import it, so it is left out like an
 * unexported one; the `ffi` its callers reach is theirs
 * (`tests/link/export_declare_handle/expected.caps.json`).
 */
const listedExport = (program: CheckedProgram, sig: FunctionSig): boolean =>
  sig.exported && !sig.foreign() && sig.definedIn(program.source)

/** The facts' mask for `sig`, or 0 when the fixpoint has none for it. */
const capsOf = (facts: FactsTable, sig: FunctionSig): i32 => {
  const f = facts.get(sig.name)
  return f === null ? 0 : f.caps
}

/**
 * The program's capabilities: the entry's closure, which is `main`'s when the
 * entry declares one and the union over the entry module's exported functions
 * when it is a library (docs/wp35-capabilities.md §4).
 */
const programCapabilities = (compilation: Compilation, facts: FactsTable): i32 => {
  const entry = compilation.entry()
  const main = entry.checker.program.entryMain
  if (main !== null) {
    return capsOf(facts, main)
  }
  let mask = 0
  for (const sig of entry.checker.program.functions) {
    if (listedExport(entry.checker.program, sig)) {
      mask = mask | capsOf(facts, sig)
    }
  }
  return mask
}

/**
 * Sort `order` by `keys`, then by `ties`, moving all three lists together: an
 * insertion sort, because the lists are a program's packages, one package's
 * modules or one module's exports, and are short.
 */
const sortTogether = (keys: string[], ties: string[], order: i32[]): void => {
  let i = 1
  while (i < keys.length && i < ties.length && i < order.length) {
    let j = i
    while (j >= 1 && j < keys.length && j < ties.length && j < order.length) {
      const byKey = compareStrings(keys[j - 1], keys[j])
      if (byKey < 0 || (byKey === 0 && compareStrings(ties[j - 1], ties[j]) <= 0)) {
        break
      }
      const key = keys[j]
      keys[j] = keys[j - 1]
      keys[j - 1] = key
      const tie = ties[j]
      ties[j] = ties[j - 1]
      ties[j - 1] = tie
      const at = order[j]
      order[j] = order[j - 1]
      order[j - 1] = at
      j = j - 1
    }
    i = i + 1
  }
}

/**
 * A set's names as the inside of a JSON array, in the fixed order. The names
 * are the set's own constants, which need no escaping, so this allocates
 * nothing but what it stores.
 */
const pushNames = (out: string[], mask: i32): void => {
  let first = true
  let c = 0
  while (c < CAPABILITY_COUNT) {
    if ((mask & (1 << c)) !== 0) {
      if (!first) {
        out.push(", ")
      }
      out.push('"')
      out.push(capabilityName(c))
      out.push('"')
      first = false
    }
    c = c + 1
  }
}

/**
 * Every function the program defines, by symbol, with the report's path of
 * the module it is defined in: what a witness chain is followed through, since
 * a chain names its next hop by symbol. `moduleMasks` is each module's set,
 * the union over the functions defined in it, in `modules` order, and
 * `moduleStarts` where its functions begin in `sigs`: a module's functions
 * are pushed together, so they run to the next module's start.
 */
export class FunctionIndex {
  bySymbol: StringMap
  sigs: FunctionSig[]
  sigModules: i32[]
  paths: string[]
  moduleMasks: i32[]
  moduleStarts: i32[]

  constructor() {
    this.bySymbol = new StringMap()
    this.sigs = []
    this.sigModules = []
    this.paths = []
    this.moduleMasks = []
    this.moduleStarts = []
  }
}

export const functionIndex = (compilation: Compilation, facts: FactsTable): FunctionIndex => {
  const index = new FunctionIndex()
  const root = dirname(compilation.entry().path)
  let m = 0
  for (const unit of compilation.modules) {
    const program = unit.checker.program
    let mask = 0
    index.moduleStarts.push(index.sigs.length)
    for (const sig of program.functions) {
      if (sig.definedIn(program.source)) {
        mask = mask | capsOf(facts, sig)
        if (index.bySymbol.get(sig.name, -1) < 0) {
          index.bySymbol.set(sig.name, index.sigs.length)
          index.sigs.push(sig)
          index.sigModules.push(m)
        }
      }
    }
    index.paths.push(modulePath(compilation, root, unit))
    index.moduleMasks.push(mask)
    m = m + 1
  }
  return index
}

/**
 * One call of a witness chain: the function that makes it, where, and what it
 * calls, as the report prints them. `source` and `site` are the call itself,
 * which is where a refusal for the capability is spanned
 * (`Compilation.refuseCapabilities`); null only when the facts have no site.
 */
export class WitnessHop {
  caller: string
  at: string
  calls: string
  source: SourceFile | null
  site: Node | null

  constructor(caller: string, at: string, calls: string, source: SourceFile | null, site: Node | null) {
    this.caller = caller
    this.at = at
    this.calls = calls
    this.source = source
    this.site = site
  }
}

/**
 * The witness chain of capability `c` from `sig`, one call per hop: each hop
 * is one call nearer the builtin, so it ends within `dist` hops, and the bound
 * only guards that promise. The last hop calls the builtin, or the
 * `declare function`, itself. Empty when `sig` does not reach `c`.
 */
export const witnessChain = (
  index: FunctionIndex,
  facts: FactsTable,
  sig: FunctionSig,
  c: i32
): WitnessHop[] => {
  const chain: WitnessHop[] = []
  const f = facts.get(sig.name)
  if (f === null || (f.caps & (1 << c)) === 0) {
    return chain
  }
  let current: FunctionFacts | null = f
  let hopSig: FunctionSig = sig
  const limit = c < f.capDist.length ? f.capDist[c] + 1 : 0
  while (current !== null && chain.length < limit && c < current.capDist.length) {
    const site: Node | null = c < current.capSite.length ? current.capSite[c] : null
    const via: string = c < current.capVia.length ? current.capVia[c] : ""
    const dist: i32 = current.capDist[c]
    const home = index.bySymbol.get(hopSig.name, -1)
    const origin = hopSig.origin
    let where = ""
    if (site !== null && origin !== null && home >= 0 && home < index.sigModules.length) {
      const hm = index.sigModules[home]
      const hopPath = hm >= 0 && hm < index.paths.length ? index.paths[hm] : ""
      where = `${hopPath}:${origin.lineOf(site.start)}:${origin.columnOf(site.start)}`
    }
    const callee: i32 = dist > 0 ? index.bySymbol.get(via, -1) : -1
    const next: FunctionFacts | null = callee >= 0 ? facts.get(via) : null
    const nextSig = callee >= 0 && callee < index.sigs.length ? index.sigs[callee] : hopSig
    chain.push(new WitnessHop(hopSig.sourceName, where, callee >= 0 ? nextSig.sourceName : via, origin, site))
    current = next
    hopSig = nextSig
  }
  return chain
}

/**
 * The capabilities a dependency reaches only when the root package grants
 * them (docs/wp40-dependency-capabilities.md): the ones that step outside
 * what the language checks, that reach another machine or program, or that
 * read or change the files. Every other capability a dependency reaches
 * without a word.
 */
export const gatedCapabilities = (): i32 =>
  (1 << capabilityIndex("ffi")) |
  (1 << capabilityIndex("fs.read")) |
  (1 << capabilityIndex("fs.write")) |
  (1 << capabilityIndex("net")) |
  (1 << capabilityIndex("process.spawn")) |
  (1 << capabilityIndex("unsafe"))

/**
 * The program's dependencies -- every package but the root and the standard
 * library, asked by where a module was resolved (`isLibrary`) -- in name
 * order, then by directory. A dependency is a directory and not a name: two
 * packages of one name are two, and `dirs` holds each one's real directory
 * (`ModuleUnit.packageDir`). `packageOf` is each module's place in `names`, in `modules` order,
 * or -1 for one of the root's or the library's. `masks` is each one's set
 * once `dependencyMasks` has filled it in. `outside` is what each package uses
 * of the modules that are in no package, and `outsideOf` whether a module is
 * one of those, in `modules` order.
 */
export class DependencyReach {
  names: string[]
  dirs: string[]
  masks: i32[]
  packageOf: i32[]
  outside: OutsideReach[]
  outsideOf: boolean[]

  constructor() {
    this.names = []
    this.dirs = []
    this.masks = []
    this.packageOf = []
    this.outside = []
    this.outsideOf = []
  }
}

/**
 * One top-level declaration of a module that is in no package
 * (`ModuleUnit.outside`), charged to a package that uses it: `pkg` is the
 * package's place in `DependencyReach.names`, or -1 for the root's, `module`
 * the module's place in `modules`, `file` its tree and `node` the declaration.
 */
export class OutsideReach {
  pkg: i32
  module: i32
  file: Node
  node: Node

  constructor(pkg: i32, module: i32, file: Node, node: Node) {
    this.pkg = pkg
    this.module = module
    this.file = file
    this.node = node
  }
}

/** What `chargeOutside` walks: each outside module's declarations, and the names every module can use them by. */
class OutsideNames {
  /** Every outside module's declarations, with the module of each and the package it was last charged to. */
  nodes: Node[]
  modules: i32[]
  chargedTo: i32[]
  /**
   * Per module, what a name in it stands for: a place in `nodes`, or
   * `-2 - module` for a name that outside module does not declare, which
   * stands for all of it.
   */
  tables: StringMap[]

  constructor() {
    this.nodes = []
    this.modules = []
    this.chargedTo = []
    this.tables = []
  }
}

/** Set every name the top-level declaration `node` declares to `place`. */
const nameDeclaration = (table: StringMap, node: Node, place: i32): void => {
  if (node.children.length === 0) {
    return
  }
  const first = node.children[0]
  if (first.kind === NodeKind.Ident) {
    table.set(first.text, place)
    return
  }
  for (const declared of first.children) {
    if (declared.children.length > 0) {
      table.set(declared.children[0].text, place)
    }
  }
}

const outsideNames = (compilation: Compilation): OutsideNames => {
  const names = new OutsideNames()
  let m = 0
  for (const unit of compilation.modules) {
    const table = new StringMap()
    if (unit.outside) {
      for (const node of unit.file.children) {
        if (node.kind !== NodeKind.Import) {
          nameDeclaration(table, node, names.nodes.length)
          names.nodes.push(node)
          names.modules.push(m)
          names.chargedTo.push(-2)
        }
      }
    }
    names.tables.push(table)
    m = m + 1
  }
  m = 0
  while (m < compilation.modules.length && m < names.tables.length) {
    const unit = compilation.modules[m]
    const table = names.tables[m]
    for (const imp of unit.checker.program.imports) {
      const from = unit.resolved.get(imp.specifier, -1)
      if (from >= 0 && from < compilation.modules.length && from < names.tables.length) {
        if (compilation.modules[from].outside) {
          const place = names.tables[from].get(imp.importedName, -1)
          table.set(imp.localName, place >= 0 ? place : -2 - from)
        }
      }
    }
    m = m + 1
  }
  return names
}

/**
 * Charge the modules that are in no package to the packages that use them
 * (docs/LANGUAGE.md, "A dependency's capabilities"): a package is charged for
 * every top-level declaration it names, whether it calls it, constructs it or
 * hands it on, and for each one that declaration names in turn. Only names are
 * read, so a local variable that shadows one is charged as if it were the
 * declaration, and the answer does not depend on the order of the imports.
 */
const chargeOutside = (compilation: Compilation, reach: DependencyReach): void => {
  if (reach.outsideOf.indexOf(true) < 0) {
    return
  }
  const names = outsideNames(compilation)
  const todo: Node[] = []
  const todoModules: i32[] = []
  let p = -1
  while (p < reach.names.length) {
    let m = 0
    while (m < compilation.modules.length && m < reach.packageOf.length) {
      const unit = compilation.modules[m]
      if (reach.packageOf[m] === p && !unit.outside && !isLibrary(compilation, unit)) {
        todo.push(unit.file)
        todoModules.push(m)
      }
      m = m + 1
    }
    while (todo.length > 0 && todoModules.length > 0) {
      const node = todo[todo.length - 1]
      const at = todoModules[todoModules.length - 1]
      todo.pop()
      todoModules.pop()
      if (node.kind === NodeKind.Import) {
        continue
      }
      for (const child of node.children) {
        todo.push(child)
        todoModules.push(at)
      }
      if (
        (node.kind === NodeKind.Ident || node.kind === NodeKind.TypeRef) &&
        at >= 0 &&
        at < names.tables.length
      ) {
        const place = names.tables[at].get(node.text, -1)
        const whole = -2 - place
        let d = place >= 0 ? place : 0
        const others = place === -1 ? 0 : names.nodes.length
        const end = place >= 0 ? place + 1 : others
        while (
          d >= 0 &&
          d < end &&
          d < names.nodes.length &&
          d < names.modules.length &&
          d < names.chargedTo.length
        ) {
          const from = names.modules[d]
          if (
            names.chargedTo[d] !== p &&
            (place >= 0 || from === whole) &&
            from >= 0 &&
            from < compilation.modules.length
          ) {
            names.chargedTo[d] = p
            const declaration = names.nodes[d]
            reach.outside.push(new OutsideReach(p, from, compilation.modules[from].file, declaration))
            todo.push(declaration)
            todoModules.push(from)
          }
          d = d + 1
        }
      }
    }
    p = p + 1
  }
}

const containsNode = (node: Node, decl: Node): boolean => decl.start >= node.start && decl.end <= node.end

/**
 * Whether package `p` (-1 for the root's) is charged for function `k`, of a
 * module in no package: it is in a declaration the package is charged for, or
 * it is in none of the module's and the package uses the module. A dispatcher
 * (`FunctionSig.dispatcher`) is no function of the source, and what calls one
 * is charged for its members already.
 */
const chargedFor = (reach: DependencyReach, index: FunctionIndex, k: i32, p: i32): boolean => {
  if (k < 0 || k >= index.sigs.length || k >= index.sigModules.length || index.sigs[k].dispatcher) {
    return false
  }
  const decl = index.sigs[k].decl
  const m = index.sigModules[k]
  let file: Node | null = null
  for (const use of reach.outside) {
    if (use.pkg === p && use.module === m) {
      if (containsNode(use.node, decl)) {
        return true
      }
      file = use.file
    }
  }
  if (file === null) {
    return false
  }
  for (const node of file.children) {
    if (containsNode(node, decl)) {
      return false
    }
  }
  return true
}

/** Whether module `m` is in no package. */
const isOutside = (reach: DependencyReach, m: i32): boolean =>
  m >= 0 && m < reach.outsideOf.length && reach.outsideOf[m]

/** The program's dependencies, with no set yet: read off the modules alone, so asking costs no analysis. */
export const dependencyPackages = (compilation: Compilation): DependencyReach => {
  const reach = new DependencyReach()
  const order: i32[] = []
  for (const unit of compilation.modules) {
    if (
      !isLibrary(compilation, unit) &&
      unit.packageName !== ROOT_PACKAGE &&
      reach.dirs.indexOf(unit.packageDir) < 0
    ) {
      order.push(reach.names.length)
      reach.names.push(unit.packageName)
      reach.dirs.push(unit.packageDir)
      reach.masks.push(0)
    }
  }
  sortTogether(reach.names, reach.dirs, order)
  for (const unit of compilation.modules) {
    const own = isLibrary(compilation, unit) || unit.packageName === ROOT_PACKAGE
    reach.packageOf.push(own ? -1 : reach.dirs.indexOf(unit.packageDir))
    reach.outsideOf.push(unit.outside)
  }
  if (reach.names.length > 0) {
    chargeOutside(compilation, reach)
  }
  return reach
}

/**
 * Each dependency's set: the union over every function its modules define,
 * so what it reaches through the standard library or another dependency is
 * its own, and over what it is charged for of the modules in no package.
 */
export const dependencyMasks = (reach: DependencyReach, index: FunctionIndex, facts: FactsTable): void => {
  let m = 0
  while (m < reach.packageOf.length && m < index.moduleMasks.length) {
    const p = reach.packageOf[m]
    if (p >= 0 && p < reach.masks.length) {
      reach.masks[p] = reach.masks[p] | index.moduleMasks[m]
    }
    m = m + 1
  }
  if (reach.outside.length === 0) {
    return
  }
  let k = 0
  while (k < index.sigs.length && k < index.sigModules.length) {
    const caps = isOutside(reach, index.sigModules[k]) ? capsOf(facts, index.sigs[k]) : 0
    let q = 0
    while (caps !== 0 && q < reach.masks.length) {
      if (chargedFor(reach, index, k, q)) {
        reach.masks[q] = reach.masks[q] | caps
      }
      q = q + 1
    }
    k = k + 1
  }
}

/**
 * The witness chain of capability `c` from the first function of dependency
 * `p`, in source order (its modules by path, each one's functions as
 * declared), that reaches it: what a refusal of the dependency is spanned at
 * and names. A function it is charged for of a module in no package comes
 * after all of its own. Empty when none does.
 */
export const dependencyWitness = (
  index: FunctionIndex,
  facts: FactsTable,
  reach: DependencyReach,
  p: i32,
  c: i32
): WitnessHop[] => {
  const own = witnessIn(index, facts, reach, p, c, false)
  return own.length > 0 || reach.outside.length === 0 ? own : witnessIn(index, facts, reach, p, c, true)
}

/** `dependencyWitness` over the dependency's own modules, or over the ones in no package. */
const witnessIn = (
  index: FunctionIndex,
  facts: FactsTable,
  reach: DependencyReach,
  p: i32,
  c: i32,
  outside: boolean
): WitnessHop[] => {
  const paths: string[] = []
  const ties: string[] = []
  const order: i32[] = []
  let m = 0
  while (m < reach.packageOf.length && m < index.paths.length) {
    if (outside ? isOutside(reach, m) : reach.packageOf[m] === p) {
      paths.push(index.paths[m])
      ties.push("")
      order.push(m)
    }
    m = m + 1
  }
  sortTogether(paths, ties, order)
  for (const at of order) {
    let k = at < index.moduleStarts.length ? index.moduleStarts[at] : index.sigs.length
    const end = at + 1 < index.moduleStarts.length ? index.moduleStarts[at + 1] : index.sigs.length
    while (k < end && k < index.sigs.length) {
      const asked = !outside || chargedFor(reach, index, k, p)
      const chain: WitnessHop[] = asked ? witnessChain(index, facts, index.sigs[k], c) : []
      if (chain.length > 0 && chain[0].source !== null && chain[0].site !== null) {
        return chain
      }
      k = k + 1
    }
  }
  return []
}

/**
 * A string literal a dependency hands a builtin where the compiler can read
 * what the call reaches: a file builtin's path, a spawn's program (the first
 * element of its `argv` literal) or a `nish:net` call's host. `cap` is the
 * builtin's capability, `module` the module's place in `modules`, `pkg` the
 * dependency's in `DependencyReach.names`, and `site` the literal, which a
 * refusal is spanned at.
 */
export class LiteralReach {
  value: string
  builtin: string
  site: Node
  cap: i32
  module: i32
  pkg: i32

  constructor(cap: i32, value: string, builtin: string, module: i32, pkg: i32, site: Node) {
    this.pkg = pkg
    this.cap = cap
    this.value = value
    this.builtin = builtin
    this.module = module
    this.site = site
  }
}

/**
 * Which arguments of builtin `name`, whose capability is `c`, name what it
 * reaches, a bit per position: a file builtin's path (both of `renameSync`'s),
 * a spawn's `argv`, and a `nish:net` call's host or socket path. `kill`,
 * `waitPid` and the priority calls name no program, so they have none.
 */
const reachArguments = (name: string, c: i32): i32 => {
  if (c === capabilityIndex("fs.read") || c === capabilityIndex("fs.write")) {
    return name === "renameSync" ? 3 : 1
  }
  if (c === capabilityIndex("process.spawn")) {
    return name === "spawnSync" ||
      name === "spawnSyncTo" ||
      name === "spawn" ||
      name === "spawnPiped" ||
      name === "spawnPipedWithin" ||
      name === "spawnWithFds"
      ? 1
      : 0
  }
  if (c === capabilityIndex("net")) {
    if (name === "netAddress") {
      return 2
    }
    return name === "tcpListen" ||
      name === "tcpListenFlags" ||
      name === "udpBind" ||
      name === "unixListen" ||
      name === "unixListenMode" ||
      name === "unixConnect"
      ? 1
      : 0
  }
  return 0
}

/**
 * Every literal a module of a dependency hands a builtin that reaches an
 * argument capability (`LiteralReach`), in source order, module by module,
 * then every one in what it is charged for of a module in no package. A
 * builtin call is found as the attribute pass finds one: a plain identifier
 * no user function of that name answers. A computed argument, or a template,
 * is nothing the compiler can read, and is left to the sandbox.
 */
export const literalReaches = (compilation: Compilation, reach: DependencyReach): LiteralReach[] => {
  const out: LiteralReach[] = []
  let m = 0
  while (m < compilation.modules.length && m < reach.packageOf.length) {
    if (reach.packageOf[m] >= 0) {
      literalsUnder(compilation.modules[m], m, reach.packageOf[m], compilation.modules[m].file, out)
    }
    m = m + 1
  }
  for (const use of reach.outside) {
    if (use.pkg >= 0 && use.module >= 0 && use.module < compilation.modules.length) {
      literalsUnder(compilation.modules[use.module], use.module, use.pkg, use.node, out)
    }
  }
  return out
}

/** Push onto `out` each literal `literalReaches` lists that is under `top`, in module `m`, for dependency `pkg`. */
const literalsUnder = (unit: ModuleUnit, m: i32, pkg: i32, top: Node, out: LiteralReach[]): void => {
  const args = argumentCapabilities()
  const program = unit.checker.program
  const stack: Node[] = [top]
  while (stack.length > 0) {
    const node = stack[stack.length - 1]
    stack.pop()
    let k = node.children.length - 1
    while (k >= 0) {
      stack.push(node.children[k])
      k = k - 1
    }
    if (
      node.kind === NodeKind.Call &&
      node.children[0].kind === NodeKind.Ident &&
      program.nodeCallees[node.id] === null
    ) {
      const name = builtinNameOf(program, node)
      const c = builtinCapability(name)
      const positions = c >= 0 && (args & (1 << c)) !== 0 ? reachArguments(name, c) : 0
      const given = node.children[1].children
      let a = 0
      while (a < given.length && a < 2) {
        if ((positions & (1 << a)) !== 0) {
          let literal = given[a]
          if (c === capabilityIndex("process.spawn")) {
            literal =
              literal.kind === NodeKind.Array && literal.children.length > 0 ? literal.children[0] : literal
          }
          if (literal.kind === NodeKind.String) {
            out.push(new LiteralReach(c, literal.text, name, m, pkg, literal))
          }
        }
        a = a + 1
      }
    }
  }
}

/**
 * Whether `host` is an address `nish:net` takes as it is (`netAddress`): four
 * dotted decimal parts of at most 255, or an IPv6 address, which is hex
 * digits, colons and, for a mapped IPv4 tail, dots, with two colons at least.
 */
export const numericHost = (host: string): boolean => {
  if (host.indexOf(":") >= 0) {
    let colons = 0
    let i = 0
    while (i < host.length) {
      const code = host.charCodeAt(i)
      const hex = (code >= 48 && code <= 57) || (code >= 97 && code <= 102) || (code >= 65 && code <= 70)
      if (!hex && code !== 58 && code !== 46) {
        return false
      }
      colons = colons + (code === 58 ? 1 : 0)
      i = i + 1
    }
    return colons >= 2
  }
  const parts = splitByte(host, 46)
  if (parts.length !== 4) {
    return false
  }
  for (const part of parts) {
    if (part.length === 0 || part.length > 3) {
      return false
    }
    let value = 0
    let i = 0
    while (i < part.length) {
      const code = part.charCodeAt(i)
      if (code < 48 || code > 57) {
        return false
      }
      value = value * 10 + (code - 48)
      i = i + 1
    }
    if (value > 255) {
      return false
    }
  }
  return true
}

/**
 * The real path of the program `name` names, as `posix_spawnp` would find it
 * when the build runs, or null: a name with a `/` is a path from `base`, and
 * a bare one the first executable file of that name in a `PATH` directory
 * (an empty entry is the working directory, as POSIX has it).
 */
export const findProgram = (name: string, base: string): string | null => {
  if (name.indexOf("/") >= 0) {
    return executableFile(resolvePath(base, name))
  }
  const path = getenv("PATH")
  for (const dir of splitByte(path ?? "/usr/bin:/bin", 58)) {
    const found = executableFile(`${dir.length === 0 ? "." : dir}/${name}`)
    if (found !== null) {
      return found
    }
  }
  return null
}

/**
 * The real path of `path` when it is an executable file, or null. The
 * question goes to `/bin/sh` running `test -x`, as `distrustOf` in compile.ts
 * asks its own, rather than to `isExecutableSync`: that builtin is refused on
 * a wasm32 build, and `src/` is also the web compiler. The shell is named by
 * absolute path and `real` reaches it as an operand, never as script text; a
 * probe that cannot start answers null.
 */
const executableFile = (path: string): string | null => {
  const real = realPath(path)
  if (real === null || isDirectorySync(real)) {
    return null
  }
  const probe: string[] = ["/bin/sh", "-c", 'test -x "$1"', "sh", real]
  return spawnSyncTo(probe, "/dev/null", "/dev/null") === 0 ? real : null
}

/** The little-endian unsigned value of `count` bytes of `bytes` at `at`, or -1 past the end. */
const littleEndian = (bytes: u8[], at: i32, count: i32): i32 => {
  if (at < 0 || at + count > bytes.length) {
    return -1
  }
  let value = 0
  let k = count - 1
  while (k >= 0) {
    value = value * 256 + toI32(bytes[at + k])
    k = k - 1
  }
  return value
}

/**
 * The real path of the file the kernel runs `program` through, or null when
 * there is none: a 64-bit ELF's `PT_INTERP`, the dynamic loader, or a
 * script's `#!` line's program. An exec allowlist holds both, since the
 * kernel opens that file for execution too (docs/wp37-os-sandbox.md §2a).
 */
export const programInterpreter = (program: string): string | null => {
  const read = readBytesSync(program)
  if (read.isErr()) {
    return null
  }
  const bytes = read.value
  if (bytes.length < 4) {
    return null
  }
  if (bytes[0] === 35 && bytes[1] === 33) {
    let at = 2
    while (at < bytes.length && (bytes[at] === 32 || bytes[at] === 9)) {
      at = at + 1
    }
    const from = at
    while (at < bytes.length && bytes[at] !== 32 && bytes[at] !== 9 && bytes[at] !== 10) {
      at = at + 1
    }
    return at > from ? executableFile(String.fromBytes(bytes, from, at)) : null
  }
  if (
    bytes[0] !== 127 ||
    bytes[1] !== 69 ||
    bytes[2] !== 76 ||
    bytes[3] !== 70 ||
    littleEndian(bytes, 4, 2) !== 258
  ) {
    return null
  }
  const table = littleEndian(bytes, 32, 4)
  const size = littleEndian(bytes, 54, 2)
  const count = littleEndian(bytes, 56, 2)
  let k = 0
  while (table >= 0 && size > 0 && k < count) {
    const header = table + k * size
    if (littleEndian(bytes, header, 4) === 3) {
      const from = littleEndian(bytes, header + 8, 4)
      const length = littleEndian(bytes, header + 32, 4)
      if (from < 0 || length <= 1 || from + length > bytes.length) {
        return null
      }
      return realPath(String.fromBytes(bytes, from, from + length - 1))
    }
    k = k + 1
  }
  return null
}

/** The capabilities `f` exercises itself, through no call. */
const directCaps = (f: FunctionFacts): i32 => {
  let mask = 0
  let c = 0
  while (c < CAPABILITY_COUNT && c < f.capDist.length) {
    if ((f.caps & (1 << c)) !== 0 && f.capDist[c] === 0) {
      mask = mask | (1 << c)
    }
    c = c + 1
  }
  return mask
}

/** Whether function `k` of `index` is in one of the root package's own files. */
const isRootFile = (
  compilation: Compilation,
  index: FunctionIndex,
  reach: DependencyReach,
  k: i32
): boolean => {
  if (k < 0 || k >= index.sigModules.length) {
    return false
  }
  const m = index.sigModules[k]
  return (
    m >= 0 &&
    m < compilation.modules.length &&
    m < reach.packageOf.length &&
    reach.packageOf[m] < 0 &&
    !isOutside(reach, m) &&
    !isLibrary(compilation, compilation.modules[m])
  )
}

/** Whether `program` keeps state between calls: a module storage (docs/LANGUAGE.md, "Module storage"). */
const keepsState = (program: CheckedProgram): boolean =>
  program.constantList.some((constant) => constant.storage)

/**
 * What the values in `handed` reach: declarations of modules in no package
 * that a call in the root's own files calls without naming them. No call is
 * followed into a dependency. The caller takes away what a dependency, a
 * library function or a method call may be what uses, and here nothing is
 * answered once the walk meets a module in no package that keeps state: what
 * the value then does is not decided by the call alone, so it is not known
 * to be the root's. The same goes for a value that carries captures, which is
 * never in `handed`.
 */
const handedReach = (
  compilation: Compilation,
  facts: FactsTable,
  index: FunctionIndex,
  reach: DependencyReach,
  handed: FunctionSig[]
): i32 => {
  const seen = new StringMap()
  let mask = 0
  while (handed.length > 0) {
    const sig = handed[handed.length - 1]
    handed.pop()
    const at = index.bySymbol.get(sig.name, -1)
    const m = at >= 0 && at < index.sigModules.length ? index.sigModules[at] : -1
    const f = facts.get(sig.name)
    if (f === null || m < 0 || m >= compilation.modules.length || m >= reach.packageOf.length) {
      continue
    }
    if (seen.get(sig.name, 0) !== 0 || reach.packageOf[m] >= 0) {
      continue
    }
    seen.set(sig.name, 1)
    if (isOutside(reach, m) && keepsState(compilation.modules[m].checker.program)) {
      return 0
    }
    mask = mask | directCaps(f)
    for (const callee of f.capCallees) {
      const k = index.bySymbol.get(callee, -1)
      if (k >= 0 && k < index.sigs.length) {
        if (sig.dispatcher && index.sigs[k].captures.length > 0) {
          return 0
        }
        handed.push(index.sigs[k])
      }
    }
  }
  return mask
}

/**
 * What the root package reaches itself (WP40 §2a): the union of the
 * capabilities its functions, and the library functions they call, exercise
 * directly, following no call into a dependency, nor into a declaration of a
 * module in no package that the root's own files do not lead to. A capability
 * the root does not reach itself is reached only through the dependencies, so
 * their argument grants are all the sandbox has to allow of it.
 *
 * A declaration of such a module may also be handed to the root as a value,
 * which a call in the root's own files then calls without naming it. What it
 * reaches is the root's where nothing else in the program can be what uses it
 * (`handedReach`).
 */
export const rootReach = (
  compilation: Compilation,
  facts: FactsTable,
  index: FunctionIndex,
  reach: DependencyReach
): i32 => {
  const seen = new StringMap()
  const todo: FunctionSig[] = []
  let k = 0
  while (k < index.sigs.length && k < index.sigModules.length) {
    const m = index.sigModules[k]
    if (
      m < compilation.modules.length &&
      compilation.modules[m].packageName === ROOT_PACKAGE &&
      reach.packageOf[m] < 0
    ) {
      const own = !isOutside(reach, m) || chargedFor(reach, index, k, -1)
      if (own && !isLibrary(compilation, compilation.modules[m])) {
        seen.set(index.sigs[k].name, 1)
        todo.push(index.sigs[k])
      }
    }
    k = k + 1
  }
  const handed: FunctionSig[] = []
  let others = 0
  let mask = 0
  while (todo.length > 0) {
    const sig = todo[todo.length - 1]
    todo.pop()
    const f = facts.get(sig.name)
    if (f === null) {
      continue
    }
    mask = mask | directCaps(f)
    const inRoot = isRootFile(compilation, index, reach, index.bySymbol.get(sig.name, -1))
    for (const callee of f.capCallees) {
      const at = index.bySymbol.get(callee, -1)
      if (at >= 0 && at < index.sigs.length && at < index.sigModules.length && seen.get(callee, 0) === 0) {
        const m = index.sigModules[at]
        const own = !isOutside(reach, m) || index.sigs[at].dispatcher || chargedFor(reach, index, at, -1)
        if (own && m < reach.packageOf.length && reach.packageOf[m] < 0) {
          seen.set(callee, 1)
          todo.push(index.sigs[at])
        } else if (!own && inRoot && sig.dispatcher && index.sigs[at].captures.length === 0) {
          handed.push(index.sigs[at])
        } else if (!own) {
          others = others | capsOf(facts, index.sigs[at])
        }
      }
    }
  }
  let d = 0
  while (d < reach.packageOf.length && d < index.moduleMasks.length) {
    if (reach.packageOf[d] >= 0) {
      others = others | index.moduleMasks[d]
    }
    d = d + 1
  }
  return mask | (handedReach(compilation, facts, index, reach, handed) & ~others)
}

/**
 * Write the whole report for a compilation that has checked to `file`. It runs
 * the attribute fixpoint if nothing has yet (`analyze` is memoised, so the emit
 * that follows does not run it again). The caller has made the directory.
 *
 * `cpu` is the `--cpu` level, or the empty string for the baseline. A level
 * adds a `"cpu"` key after `"entry"`, so a reader of the report knows the
 * binary needs that CPU; a baseline report has no key and stays byte for byte
 * what it was before the flag existed (docs/LANGUAGE.md, "The CPU level").
 */
export const writeCapabilityReport = (compilation: Compilation, file: string, cpu: string): void => {
  const facts = compilation.analyze()
  const root = dirname(compilation.entry().path)
  const modules = compilation.modules

  const index = functionIndex(compilation, facts)
  const paths = index.paths
  const moduleMasks = index.moduleMasks

  // Packages, sorted with the root first and the rest by name. A module's
  // group is its package, except that the standard library is a group of its
  // own whatever a dependency calls itself: ` nish/` is no package's name,
  // because npm puts a `/` only in a scoped name, which starts with `@`. Two
  // packages of one name are two groups, so a group is a place in `reach` and
  // not a name: -1 is the root package and -2 the library.
  const reach = dependencyPackages(compilation)
  dependencyMasks(reach, index, facts)
  const unitGroups: i32[] = []
  let m = 0
  while (m < modules.length && m < reach.packageOf.length) {
    const own = isLibrary(compilation, modules[m]) ? -2 : -1
    unitGroups.push(reach.packageOf[m] >= 0 ? reach.packageOf[m] : own)
    m = m + 1
  }
  const groups: i32[] = []
  const packageKeys: string[] = []
  const packageTies: string[] = []
  const packageNames: string[] = []
  const packageOrder: i32[] = []
  for (const group of unitGroups) {
    if (groups.indexOf(group) < 0) {
      packageOrder.push(groups.length)
      groups.push(group)
      if (group >= 0 && group < reach.names.length && group < reach.dirs.length) {
        packageNames.push(reach.names[group])
        packageKeys.push(` ${reach.names[group]}`)
        packageTies.push(reach.dirs[group])
      } else {
        packageNames.push(group === -2 ? CLI : ROOT_PACKAGE)
        packageKeys.push(group === -2 ? ` ${CLI}/` : "")
        packageTies.push("")
      }
    }
  }
  sortTogether(packageKeys, packageTies, packageOrder)

  const program = programCapabilities(compilation, facts)
  const out: string[] = []
  out.push("{\n")
  out.push('  "version": 1,\n')
  out.push('  "entry": ')
  out.push(jsonQuote(modulePath(compilation, root, compilation.entry())))
  out.push(",\n")
  if (cpu.length > 0) {
    out.push('  "cpu": ')
    out.push(jsonQuote(cpu))
    out.push(",\n")
  }
  out.push(`  "deterministic": ${isDeterministic(program) ? "true" : "false"},\n`)
  out.push('  "capabilities": [')
  pushNames(out, program)
  out.push("],\n")
  out.push('  "packages": [\n')
  let p = 0
  while (p < packageOrder.length) {
    const at = packageOrder[p]
    const name = at >= 0 && at < packageNames.length ? packageNames[at] : ""
    const group = at >= 0 && at < groups.length ? groups[at] : -1
    // This package's modules, by path.
    const inPackage: i32[] = []
    const modulePaths: string[] = []
    const pathTies: string[] = []
    let packageMask = group >= 0 && group < reach.masks.length ? reach.masks[group] : 0
    let k = 0
    while (k < unitGroups.length && k < paths.length && k < moduleMasks.length) {
      // Read before the pushes below, which end what the loop's test proved.
      const inThis = unitGroups[k] === group
      const path = paths[k]
      const mask = moduleMasks[k]
      if (inThis) {
        inPackage.push(k)
        modulePaths.push(path)
        pathTies.push("")
        packageMask = packageMask | mask
      }
      k = k + 1
    }
    sortTogether(modulePaths, pathTies, inPackage)
    out.push("    {\n")
    out.push('      "name": ')
    out.push(jsonQuote(name === ROOT_PACKAGE ? ROOT_NAME : name))
    out.push(",\n")
    out.push('      "capabilities": [')
    pushNames(out, packageMask)
    out.push("],\n")
    out.push('      "modules": [\n')
    const units: ModuleUnit[] = []
    const unitMasks: i32[] = []
    for (const mi of inPackage) {
      if (mi >= 0 && mi < modules.length && mi < moduleMasks.length) {
        const mask = moduleMasks[mi]
        units.push(modules[mi])
        unitMasks.push(mask)
      }
    }
    let q = 0
    while (q < units.length && q < unitMasks.length && q < modulePaths.length) {
      const unitProgram = units[q].checker.program
      const unitPath = modulePaths[q]
      const unitMask = unitMasks[q]
      // This module's exports, every instantiation of one included, by name.
      const listed: FunctionSig[] = []
      const names: string[] = []
      const symbols: string[] = []
      const order: i32[] = []
      for (const sig of unitProgram.functions) {
        if (listedExport(unitProgram, sig)) {
          order.push(listed.length)
          listed.push(sig)
          names.push(sig.sourceName)
          symbols.push(sig.name)
        }
      }
      sortTogether(names, symbols, order)
      const sorted: FunctionSig[] = []
      for (const si of order) {
        if (si >= 0 && si < listed.length) {
          sorted.push(listed[si])
        }
      }
      out.push("        {\n")
      out.push('          "path": ')
      out.push(jsonQuote(unitPath))
      out.push(",\n")
      out.push('          "capabilities": [')
      pushNames(out, unitMask)
      out.push("],\n")
      out.push(sorted.length === 0 ? '          "functions": []\n' : '          "functions": [\n')
      let s = 0
      while (s < sorted.length) {
        const sig = sorted[s]
        const f = facts.get(sig.name)
        const mask = f === null ? 0 : f.caps
        out.push("            {\n")
        out.push('              "name": ')
        out.push(jsonQuote(sig.sourceName))
        out.push(",\n")
        out.push(`              "exported": ${sig.exported ? "true" : "false"},\n`)
        out.push('              "capabilities": [')
        pushNames(out, mask)
        out.push("],\n")
        if (f === null || mask === 0) {
          out.push('              "witnesses": {},\n')
        } else {
          out.push('              "witnesses": {\n')
          let first = true
          let c = 0
          while (c < CAPABILITY_COUNT) {
            if ((mask & (1 << c)) !== 0) {
              out.push(first ? "                " : ",\n                ")
              out.push(`"${capabilityName(c)}": [\n`)
              first = false
              const chain = witnessChain(index, facts, sig, c)
              let h = 0
              for (const hop of chain) {
                out.push('                  { "function": ')
                out.push(jsonQuote(hop.caller))
                out.push(', "at": ')
                out.push(jsonQuote(hop.at))
                out.push(', "calls": ')
                out.push(jsonQuote(hop.calls))
                out.push(h < chain.length - 1 ? " },\n" : " }\n")
                h = h + 1
              }
              out.push("                ]")
            }
            c = c + 1
          }
          out.push("\n              },\n")
        }
        pushPanics(out, unitProgram, sig, unitPath, facts)
        out.push(s < sorted.length - 1 ? "            },\n" : "            }\n")
        s = s + 1
      }
      if (sorted.length > 0) {
        out.push("          ]\n")
      }
      out.push(q < units.length - 1 ? "        },\n" : "        }\n")
      q = q + 1
    }
    out.push("      ]\n")
    out.push(p < packageOrder.length - 1 ? "    },\n" : "    }\n")
    p = p + 1
  }
  out.push("  ]\n")
  out.push("}\n")
  writeTextFile(file, out.join(""))
}

/**
 * A function's panic sites (docs/LANGUAGE.md, "Panic sites"), one per line,
 * from the list `Compilation.check` settled: what the function can stop the
 * program at, beside what it can reach.
 */
const pushPanics = (
  out: string[],
  program: CheckedProgram,
  sig: FunctionSig,
  path: string,
  facts: FactsTable
): void => {
  const sites = sitesOf(program, sig.name)
  if (sites.length === 0) {
    out.push('              "panics": []\n')
    return
  }
  out.push('              "panics": [\n')
  let k = 0
  for (const site of sites) {
    out.push("                ")
    out.push(siteReportEntry(site, path, facts))
    out.push(k < sites.length - 1 ? ",\n" : "\n")
    k = k + 1
  }
  out.push("              ]\n")
}

/**
 * The one line `--capabilities` prints on stderr: the program's set in the
 * fixed order, or `none`, and whether that set is deterministic.
 */
export const capabilitySummary = (compilation: Compilation): string => {
  const program = programCapabilities(compilation, compilation.analyze())
  const names = capabilityNames(program)
  const listed = names.length === 0 ? "none" : names.join(", ")
  return `capabilities: ${listed} (${isDeterministic(program) ? "deterministic" : "not deterministic"})`
}

/** Whether the program can use the network, from the set `capabilitySummary` lists. */
export const programUsesNet = (compilation: Compilation): boolean =>
  ((programCapabilities(compilation, compilation.analyze()) >> capabilityIndex("net")) & 1) === 1
