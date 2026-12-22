// What a C extern variable (WP99 S8) is held to once every module is loaded:
// that nothing in the program writes one while another thread may touch it,
// and that its name means one thing to the linker. Each needs the whole
// program, so `Compilation` asks after the bodies are checked and before the
// emitter names a symbol; what one declarator can say is
// `src/checker/declarations.ts`'s.

import { isCLibrarySymbol } from "../../capabilities/c-symbols"
import { CGlobalInfo, CheckedProgram } from "../../checker/program"
import { TypeTable } from "../../checker/types"
import { DiagnosticSink } from "../../diagnostics/diagnostics"
import { StringMap, StringSet } from "../../support/map"

/**
 * The variables `isCLibrarySymbol` lists among its functions, because a Nish
 * definition of either would replace C's. Binding one is what a `declare
 * const` is for.
 */
const isCLibraryVariable = (name: string): boolean =>
  name === "environ" ||
  name === "stderr" ||
  name === "__stderrp" ||
  name === "program_invocation_name" ||
  name === "program_invocation_short_name"

/** The type as the declaration wrote it; a struct variable's own is `CPtr`, its address. */
const typeText = (table: TypeTable, info: CGlobalInfo): string => {
  const layout = info.layout
  return layout === null ? table.typeName(info.type) : layout.name
}

/** Two packages may each declare a class `Point`, so a struct is compared by its fields as well as its name. */
const sameVariable = (table: TypeTable, a: CGlobalInfo, b: CGlobalInfo): boolean => {
  if (typeText(table, a) !== typeText(table, b)) {
    return false
  }
  const left = a.layout
  const right = b.layout
  if (left === null || right === null) {
    return left === null && right === null
  }
  if (left.fields.length !== right.fields.length) {
    return false
  }
  for (let i: i32 = 0; i < left.fields.length && i < right.fields.length; i++) {
    if (left.fields[i].name !== right.fields[i].name || left.fields[i].type !== right.fields[i].type) {
      return false
    }
  }
  return true
}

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

/** One C name, one meaning: a variable of one type, and no function. */
const refuseClashes = (programs: CheckedProgram[], table: TypeTable, sink: DiagnosticSink): void => {
  const at = new StringMap()
  const declared: CGlobalInfo[] = []
  for (const program of programs) {
    for (const info of program.cGlobalList) {
      if (info.origin !== program.source) {
        continue // an import, which its own module answers for
      }
      const name = info.decl.children[0]
      if (info.name === "main" || (isCLibrarySymbol(info.name) && !isCLibraryVariable(info.name))) {
        sink.report(
          info.origin,
          name.start,
          name.end,
          `C variable \`${info.name}\` has the name of a function the C library or the program's own start-up defines, so no variable of that name can be linked`
        )
        continue
      }
      const before = at.get(info.name, -1)
      if (before < 0 || before >= declared.length) {
        at.set(info.name, declared.length)
        declared.push(info)
      } else if (!sameVariable(table, info, declared[before])) {
        sink.report(
          info.origin,
          name.start,
          name.end,
          `C variable \`${info.name}\` is declared as ${typeText(table, info)} here and as ${typeText(table, declared[before])} in ${declared[before].origin.path}; C has one variable of a name, so every declaration of it must agree on the type`
        )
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
  threads: boolean,
  sink: DiagnosticSink
): void => {
  if (threads) {
    refuseThreadedWrites(programs, sink)
  }
  refuseClashes(programs, table, sink)
}
