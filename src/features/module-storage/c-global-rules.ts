// What a C extern variable (WP99 S8) is held to once every module is loaded:
// that nothing in the program writes one while another thread may touch it,
// and that its name means one thing to the linker. Each needs the whole
// program, so `Compilation` asks after the bodies are checked and before the
// emitter names a symbol; what one declarator can say is
// `src/checker/declarations.ts`'s.

import { isCLibrarySymbol, isCLibraryVariable } from "../../capabilities/c-symbols"
import { CGlobalInfo, CheckedProgram, FunctionSig } from "../../checker/program"
import { CADDRESS_NAME, TypeTable } from "../../checker/types"
import { DiagnosticSink } from "../../diagnostics/diagnostics"
import { StringMap, StringSet } from "../../support/map"

/**
 * Whether a variable of this name would meet a function the program's start-up
 * defines, or one of the C library functions `c-symbols.ts` lists. That list is
 * what this compiler reserves, not all of libc.
 */
export const isCFunctionName = (name: string): boolean =>
  name === "main" || name === "_start" || (isCLibrarySymbol(name) && !isCLibraryVariable(name))

/** The type the declaration gives C's storage; a struct variable's own is `CPtr`, its address. */
const storageType = (info: CGlobalInfo): i32 => {
  const layout = info.layout
  return layout === null ? info.type : layout.type
}

/** The type as the declaration spells it. */
const typeSpelling = (table: TypeTable, info: CGlobalInfo): string =>
  info.address ? CADDRESS_NAME : table.typeName(storageType(info))

/**
 * A write from a program with threads. C declares nothing that says which
 * thread owns the variable, and a plain store races with any reader.
 */
const refuseThreadedWrites = (programs: CheckedProgram[], sink: DiagnosticSink): void => {
  const seen = new StringSet()
  for (const program of programs) {
    for (const write of program.cGlobalWrites) {
      // A generic body is checked once per instantiation and is one write.
      const key = `${write.source.path}:${write.at.start}`
      if (seen.has(key)) {
        continue
      }
      seen.add(key)
      sink.report(
        write.source,
        write.at.start,
        write.at.end,
        `Cannot write C variable \`${write.info.name}\` in a program with threads: another thread may be reading or writing it, so set it through a C function that takes C's own lock`
      )
    }
  }
}

/**
 * A second declaration of one variable, which must give it the first one's
 * type. Ids are compared, not names: two modules may each have a private class
 * of one name, and the message then says which module's each is.
 */
const refuseSecondType = (
  table: TypeTable,
  info: CGlobalInfo,
  first: CGlobalInfo,
  sink: DiagnosticSink
): void => {
  if (storageType(info) === storageType(first) && info.address === first.address) {
    return
  }
  const viewer = table.viewer
  table.viewer = info.origin.path
  const here = typeSpelling(table, info)
  const there = typeSpelling(table, first)
  table.viewer = viewer
  const name = info.decl.children[0]
  sink.report(
    info.origin,
    name.start,
    name.end,
    `C variable \`${info.name}\` is declared as ${here} here and as ${there} in ${first.origin.path}; C has one variable of a name, so every declaration of it must agree on the type`
  )
}

/**
 * Whether `sig` is `internal` in its module (`emitFunction` in
 * `src/codegen/emit.ts`) and that module names no C variable the same, so the
 * two never meet: an import under another name still emits the C one. A
 * `hidden` function is not asked about, because `spellCSymbolsApart` has given
 * it a `$` that no C variable's name holds.
 */
const isApart = (program: CheckedProgram, sig: FunctionSig, strictExports: boolean): boolean => {
  if (!strictExports || sig.exported || sig.refHidden) {
    return false
  }
  for (const info of program.cGlobalList) {
    if (info.name === sig.name) {
      return false
    }
  }
  return true
}

/** One C name, one meaning: a variable of one type, and no function the linker sees. */
const refuseClashes = (
  programs: CheckedProgram[],
  table: TypeTable,
  strictExports: boolean,
  sink: DiagnosticSink
): void => {
  const at = new StringMap()
  const declared: CGlobalInfo[] = []
  for (const program of programs) {
    for (const info of program.cGlobalList) {
      if (info.origin !== program.source) {
        continue // an import, which its own module answers for
      }
      const name = info.decl.children[0]
      if (isCFunctionName(info.name)) {
        sink.report(
          info.origin,
          name.start,
          name.end,
          `C variable \`${info.name}\` has the name of a function the C library or the program's own start-up defines, so no variable of that name can be linked`
        )
        continue
      }
      const before = at.get(info.name, -1)
      if (before >= 0 && before < declared.length) {
        refuseSecondType(table, info, declared[before], sink)
      } else {
        at.set(info.name, declared.length)
        declared.push(info)
      }
    }
  }
  if (declared.length === 0) {
    return
  }
  for (const program of programs) {
    for (const sig of program.functions) {
      const variable = at.get(sig.name, -1)
      if (variable < 0 || variable >= declared.length || !sig.definedIn(program.source)) {
        continue
      }
      if (isApart(program, sig, strictExports)) {
        continue
      }
      const name = sig.decl.children[0]
      sink.report(
        program.source,
        name.start,
        name.end,
        `Function \`${sig.name}\` has the name of a C variable declared in ${declared[variable].origin.path}; the linker has one symbol of a name, so rename the function or correct the declaration`
      )
    }
  }
}

/** Reports every C variable the linked program could not use as declared. */
export const refuseCGlobals = (
  programs: CheckedProgram[],
  table: TypeTable,
  strictExports: boolean,
  threads: boolean,
  sink: DiagnosticSink
): void => {
  if (threads) {
    refuseThreadedWrites(programs, sink)
  }
  refuseClashes(programs, table, strictExports, sink)
}
