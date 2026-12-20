// The `--emit-checked` dump: the side tables stage1's checker filled in, in
// exactly the format `nish --emit-checked` prints them (stage0's `src/dump/dump.ts`).
//
// It lives apart from the two programs that print it because both do: the
// `src/compile.ts` driver writes it for `--emit-checked`, and
// `src/dump/checked.ts` is the one-file entry `tests/self/checked_oracle.js`
// spawns. One module means one format, which is the whole point of a dump that
// is compared byte for byte with stage0's.
//
// A *whole program*, not one module: the entry is loaded together with
// everything it imports through `src/driver/compilation.ts` (the S5 driver), checked
// as one program, and every module is dumped in load order, exactly as
// `dumpChecked(compilation)` walks `compilation.modules`. So an `import` line
// names what pass 1b bound it to — a function, a struct or a constant — and
// each module lists only the constants, structs and functions it declares
// itself.
//
// The lines stage0 prints that the checker is not responsible for — the
// attribute pass's facts, escape sets and stack sites — are printed here too,
// which means running the whole-program fixpoint before the dump exactly as
// `dumpChecked` does (`compilation.analyze()`). They used to be left out and
// filtered away by the oracle, and WP19's `--parity` counted that as the
// biggest single difference between the two compilers: 193 of its 206 rows.

import { FactsTable, FunctionFacts } from "../analysis/attributes"
import { compatCheckedLine } from "../features/compat/compat"
import { Compilation, isUnusedArrayImport, ModuleUnit } from "../driver/compilation"
import { SourceFile } from "../diagnostics/diagnostics"
import { EFFECT_READ, EFFECT_WRITE } from "../codegen/runtime"
import { StringSet } from "../support/map"
import { compareStrings, jsonQuote } from "../support/strings"
import { Node, NodeKind } from "../syntax/nodes"
import {
  CheckedProgram,
  ConstInfo,
  FunctionSig,
  ROLE_CONSTRUCTOR,
  ROLE_METHOD,
  STRUCT_CLASS,
  StructInfo,
} from "../checker/program"
import { T_BOOL, T_F32, T_F64, T_STRING, TypeTable } from "../checker/types"

/** A boolean as the dump spells it; the language does not interpolate one. */
const flag = (value: boolean): string => (value ? "true" : "false")

/** The strings in byte order, which is what `[...set].sort()` gives stage0. */
const sortedStrings = (set: StringSet): string[] => {
  const out: string[] = []
  let i = 0
  while (i < set.size()) {
    out.push(set.at(i))
    i = i + 1
  }
  // Insertion sort: these are a function's parameter names and its callees, so
  // the lists are short and the constant matters more than the exponent.
  // `b` is the hole the key goes into and `prev` the slot before it, both
  // plain locals the bounds proof follows.
  let a = 1
  while (a < out.length) {
    const key = out[a]
    let b = a
    while (b > 0) {
      const prev = b - 1
      if (compareStrings(out[prev], key) <= 0) {
        break
      }
      out[b] = out[prev]
      b = b - 1
    }
    // `b` stops at 0 at the latest, which the proof cannot carry out of a
    // loop that counts down: this says so, and is what proves the store.
    if (b < 0) {
      panic("sortedStrings: the hole left the list")
    }
    out[b] = key
    a = a + 1
  }
  return out
}

/**
 * The attribute pass's facts for one function, in the `factsText` of stage0's `src/dump/dump.ts`:
 * its format and order. Every field is printed the way stage0 prints it, including
 * the two lists it sorts and the `returnDeref` it omits for a function that
 * does not return a struct, because `checked_oracle.js` compares these lines
 * byte for byte like all the others.
 */
const factsText = (
  source: SourceFile,
  table: TypeTable,
  sig: FunctionSig,
  facts: FunctionFacts,
  out: string[]
): void => {
  let effect = "none"
  if (facts.effect === EFFECT_READ) {
    effect = "read"
  } else if (facts.effect === EFFECT_WRITE) {
    effect = "write"
  }
  const flags: string[] = [
    `effect=${effect}`,
    `willReturn=${flag(facts.willReturn)}`,
    `hasLoops=${flag(facts.hasLoops)}`,
    `loopsBounded=${flag(facts.loopsBounded)}`,
    `readsMemory=${flag(facts.readsMemory)}`,
    `hasTrap=${flag(facts.hasTrap)}`,
    `callsNoReturn=${flag(facts.callsNoReturn)}`,
    `allocates=${flag(facts.allocates)}`,
    `arenaScope=${flag(facts.arenaScope)}`,
    `freshThis=${flag(facts.freshThis)}`,
    `sharedWrite=${flag(facts.sharedWrite)}`,
  ]
  // stage0 leaves the field undefined unless the return type has a size to
  // dereference, which is a struct or a `Result` (`structSize` in
  // stage0's `src/codegen/attributes.ts`); stage1 stores 0 for the same thing, so the
  // condition is the type and not the number.
  const returns = sig.returnType
  if (table.isStruct(returns) || table.isResult(returns)) {
    flags.push(`returnDeref=${facts.returnDeref}`)
  }
  out.push(`  facts: ${flags.join(" ")}`)
  // WP29 P1: what denies the function purity, which is what a data-parallel
  // call will name when it refuses a body. A foreign function has neither a
  // site nor a callee, only a C body nobody looked into.
  const site = facts.writeSite
  if (site !== null) {
    out.push(`  sharedWrite: ${position(source, site.start)}`)
  } else if (facts.writeVia.length > 0) {
    out.push(`  sharedWrite: via ${facts.writeVia}`)
  } else if (facts.sharedWrite) {
    out.push("  sharedWrite: foreign")
  }
  const escaping = sortedStrings(facts.escaping)
  if (escaping.length > 0) {
    out.push(`  escaping: ${escaping.join(" ")}`)
  }
  const callees = sortedStrings(facts.callees)
  if (callees.length > 0) {
    out.push(`  calls: ${callees.join(" ")}`)
  }
  // Signature order on both sides: stage0 walks a `Map` it filled in that
  // order and stage1 an array it pushed in that order.
  for (const p of facts.pointerParams) {
    const passed: string[] = []
    let i = 0
    while (i < p.passedToCallees.length) {
      passed.push(`${p.passedToCallees[i]}#${p.passedToIndices[i]}`)
      i = i + 1
    }
    const to = passed.length > 0 ? ` passedTo=${passed.join(" ")}` : ""
    out.push(
      `  pointer ${p.name}: size=${p.size} writesThrough=${flag(p.writesThrough)} captured=${flag(p.captured)}${to}`
    )
  }
  let sites = 0
  for (const stackSite of facts.stackSites) {
    if (stackSite) {
      sites = sites + 1
    }
  }
  out.push(`  stackSites=${sites} stackLocals=${facts.stackLocals.length}`)
}

/**
 * `before`, then `name(a: i32, b: string): void` (the signature as stage0's
 * `src/dump/dump.ts` writes it), then `after`, as one line. The dump pushes one per
 * function in a loop, and built here the signature is scratch the call
 * reclaims rather than a string left under every line the dump keeps.
 */
const signatureLine = (table: TypeTable, sig: FunctionSig, before: string, after: string): string => {
  const params: string[] = []
  let i = 0
  while (i < sig.paramNames.length) {
    params.push(`${sig.paramNames[i]}: ${table.typeName(sig.paramTypes[i])}`)
    i = i + 1
  }
  return `${before}${sig.sourceName}(${params.join(", ")}): ${table.typeName(sig.returnType)}${after}`
}

const structText = (table: TypeTable, info: StructInfo, out: string[]): void => {
  const kind = info.kind === STRUCT_CLASS ? "class" : "interface"
  const exported = info.exported ? " exported" : ""
  out.push(`struct ${table.typeName(info.type)} (${kind}) size=${info.size} align=${info.align}${exported}`)
  if (info.implementsNames.length > 0) {
    // `implementsNames` holds the mangled names the checker compares; the dump
    // spells them the way a diagnostic does (`Container<i32>`, WP18 §6.7).
    const spelled: string[] = []
    for (const name of info.implementsNames) {
      spelled.push(table.typeName(table.structOf(name)))
    }
    out.push(`  implements ${spelled.join(", ")}`)
  }
  for (const field of info.fields) {
    const parts: string[] = []
    if (field.readonly) {
      parts.push("readonly")
    }
    if (field.initializer !== null) {
      parts.push("initialized")
    }
    if (field.inline()) {
      parts.push(`inline=${field.inlineCapacity}`)
    }
    if (field.boxed) {
      parts.push("boxed")
    }
    const extras = parts.length > 0 ? ` ${parts.join(" ")}` : ""
    out.push(
      `  field ${field.name}: ${table.typeName(field.type)} index=${field.index} offset=${field.offset}${extras}`
    )
  }
  const ctor = info.ctor
  if (ctor !== null) {
    out.push(`  constructor -> @${ctor.name}`)
  }
  let i = 0
  while (i < info.methodSigs.length) {
    out.push(`  method ${info.methodIndex.keyAt(i)} -> @${info.methodSigs[i].name}`)
    i = i + 1
  }
}

/** The folded value in source syntax, so a dump can be pasted back into a program. */
const constantSyntax = (table: TypeTable, info: ConstInfo): string => {
  if (info.storage) {
    // Module storage folds to its length; its elements are zero-filled.
    return `new Array<${table.typeName(info.storageElem)}>(${info.intValue})`
  }
  if (info.table) {
    // A constant table folds to its elements, written back as the literal.
    const parts: string[] = []
    for (const v of info.tableInts) {
      parts.push(`${v}`)
    }
    for (const v of info.tableFloats) {
      parts.push(`${v}`)
    }
    return `[${parts.join(", ")}]`
  }
  if (info.type === T_STRING) {
    return jsonQuote(info.textValue)
  }
  if (info.type === T_F64 || info.type === T_F32) {
    return `${info.floatValue}`
  }
  if (info.type === T_BOOL) {
    return info.intValue === toI64(0) ? "false" : "true"
  }
  return info.intIsExact() ? `${info.intValue}` : `${toU64(info.intValue)}`
}

/**
 * `line:col`, as stage0's `src/dump/dump.ts` writes a position — in UTF-16 code units,
 * because that is what its `getLineAndCharacterOfPosition` counts. The two
 * counts only differ on a line with a non-ASCII character before the position,
 * which is why `checked_oracle.js` never saw this one.
 */
const position = (source: SourceFile, offset: i32): string =>
  `${source.lineOf(offset)}:${source.columnOf(offset)}`

/**
 * The locals and callees of one body, in source order, read back out of the
 * side tables. This is the half of the dump that pass 2 fills in, so it is
 * also the half that says whether pass 2 bound the same things stage0 did.
 */
const bodyTables = (
  program: CheckedProgram,
  source: SourceFile,
  table: TypeTable,
  sig: FunctionSig,
  out: string[]
): void => {
  const body = sig.decl.kind === NodeKind.Constructor ? sig.decl.children[1] : sig.decl.children[3]
  // Any body, not just a block: a concise arrow body is the expression it
  // returns, and a call inside it is a callee like any other.
  if (body.kind !== NodeKind.Empty) {
    walkBody(program, source, table, body, out)
  }
}

const walkBody = (
  program: CheckedProgram,
  source: SourceFile,
  table: TypeTable,
  node: Node,
  out: string[]
): void => {
  if (node.kind === NodeKind.VarDecl) {
    const local = program.nodeLocals[node.id]
    if (local !== null) {
      const kind = local.mutable ? "let" : "const"
      out.push(
        `  local ${position(source, node.start)} ${program.localText(local)}: ${table.typeName(local.type)} (${kind})`
      )
    }
  } else if (node.kind === NodeKind.Call) {
    const callee = program.nodeCallees[node.id]
    if (callee !== null) {
      out.push(`  callee ${position(source, node.start)} ${callee.sourceName} -> @${callee.name}`)
    }
  } else if (node.kind === NodeKind.New) {
    // `checkNew` records the constructor it binds, a generic class's
    // instantiation included; a class with no constructor records none. The
    // class is the constructor's owner, not the node's type, which is the
    // interface a class converts to where one is wanted.
    const ctor = program.nodeCallees[node.id]
    if (ctor !== null) {
      const owner = ctor.owner
      if (owner !== null) {
        out.push(
          `  callee ${position(source, node.start)} new ${table.typeName(owner.type)} -> @${ctor.name}`
        )
      }
    }
  }
  for (const child of node.children) {
    walkBody(program, source, table, child, out)
  }
}

/**
 * One module of a checked program, in the order stage0's `src/dump/dump.ts` writes it: the
 * module line, what each import bound to, then the constants, structs and
 * functions *this* module declares. An imported constant, struct or signature
 * belongs to the section of the module that defines it, which is why each list
 * is filtered by origin rather than printed as the checker's table holds it —
 * pass 1b adds every imported name to the importer's tables too.
 */
const dumpModule = (unit: ModuleUnit, table: TypeTable, facts: FactsTable, out: string[]): void => {
  const program = unit.checker.program
  const source = unit.source
  // The package is printed only when there is one to print (WP21 S1): the root
  // package has no name, so a single-package program's dump is the same text
  // it has always been.
  const pkg = program.packageName.length === 0 ? "" : ` [package ${program.packageName}]`
  out.push(`module ${unit.name}${unit.isEntry ? " (entry)" : ""}${pkg}`)
  for (const imp of program.imports) {
    if (isUnusedArrayImport(imp.specifier, imp.localName, imp.template)) {
      continue
    }
    const struct = imp.struct
    const constant = imp.constant
    const builtin = imp.builtin
    const sig = imp.sig
    const template = imp.template
    const structTemplate = imp.structTemplate
    let what = "unbound"
    if (struct !== null) {
      what = `struct ${struct.name}`
    } else if (constant !== null) {
      what = `const ${constant.name}`
    } else if (builtin !== null) {
      what = `builtin ${builtin.canonical}`
    } else if (sig !== null) {
      what = `function @${sig.name}`
    } else if (structTemplate !== null) {
      // WP18 G7: a template binds to no symbol at all. One import becomes one
      // `define` per distinct type-argument tuple, in the module that declares
      // it, so what the dump can name is the template rather than a name the
      // linker will see.
      const kindWord = structTemplate.kind === STRUCT_CLASS ? "class" : "interface"
      what = `generic ${kindWord} ${structTemplate.sourceName}`
    } else if (template !== null) {
      what = `generic function ${template.sourceName}`
    }
    out.push(`import ${imp.localName} from ${jsonQuote(imp.specifier)} -> ${what}`)
  }
  // The `nish:unsafe` facts (`CheckedProgram.unsafeImports`, `unsafeCalls`):
  // where the module opts out of a check or into a wrap, printed only where it
  // does, so a module that imports nothing from there dumps as it always has.
  // Written inline rather than through `position` and `jsonQuote`: the
  // specifier is always `nish:unsafe`, and a call per line in this loop would
  // leave its string in the arena on every pass (NL9011).
  for (const imp of program.unsafeImports) {
    const local = imp.localName === imp.importedName ? "" : ` as ${imp.localName}`
    const at = imp.node.start
    out.push(
      `unsafe import ${source.lineOf(at)}:${source.columnOf(at)} ${imp.importedName}${local} from "${imp.specifier}"`
    )
  }
  for (const call of program.unsafeCalls) {
    out.push(`unsafe call ${call.line}:${call.column} ${call.name} (node ${call.node})`)
  }
  for (const info of program.constantList) {
    if (info.origin !== source) {
      continue // imported: listed by its own module
    }
    const tag = info.exported ? " [exported]" : ""
    out.push(`const ${info.name}: ${table.typeName(info.type)} = ${constantSyntax(table, info)}${tag}`)
  }
  for (const info of program.structList) {
    if (info.origin === source) {
      structText(table, info, out)
    }
  }
  const entry = program.entryMain
  for (const sig of program.functions) {
    if (!sig.definedIn(source)) {
      continue // imported: listed by the module that defines it
    }
    const tags: string[] = []
    if (sig.exported) {
      tags.push("exported")
    }
    if (sig.role === ROLE_METHOD) {
      tags.push("method")
    } else if (sig.role === ROLE_CONSTRUCTOR) {
      tags.push("constructor")
    }
    if (entry !== null && entry === sig) {
      tags.push("entry")
    }
    // WP18: the instantiation set, printed in discovery order with the rest of
    // the functions, so a divergence in *which* instantiations exist is caught
    // by `tests/self/checked_oracle.js` before any IR is compared.
    const instance = sig.instance
    if (instance !== null) {
      tags.push("instance")
    }
    const suffix = tags.length > 0 ? ` [${tags.join(" ")}]` : ""
    out.push(signatureLine(table, sig, "function ", ` -> @${sig.name}${suffix}`))
    const f = facts.get(sig.name)
    if (f !== null) {
      factsText(source, table, sig, f, out)
    }
    if (instance !== null) {
      program.enterInstance(instance)
    }
    bodyTables(program, source, table, sig, out)
    if (instance !== null) {
      program.leaveInstance()
    }
  }
}

/**
 * The `--emit-checked` dump of a whole checked program: every module in load
 * order, in the format stage0's `src/dump/dump.ts` writes it. `src/compile.ts` prints this
 * for `--emit-checked` and this file's `main` prints it for the oracle, so the
 * two can never drift into two spellings of the same dump.
 */
export const checkedText = (compilation: Compilation): string => {
  // The dump prints the attribute pass's facts, so the fixpoint has to have
  // run: `dumpChecked` in stage0's `src/dump/dump.ts` opens with the same call, and it is
  // memoised there and here so a compile that also emits does not pay twice.
  const facts = compilation.analyze()
  const out: string[] = []
  // WP28: the dialect, for a compat build alone, so a strict dump is the one it was.
  if (compilation.opts.compat) {
    out.push(compatCheckedLine(compilation.opts))
  }
  for (const unit of compilation.modules) {
    if (compilation.isUnusedArrayModule(unit)) {
      continue
    }
    dumpModule(unit, compilation.table, facts, out)
  }
  return `${out.join("\n")}\n`
}
