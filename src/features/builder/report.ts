// WP56: the `--emit-arena` report's list of the scopes that bracket the builder
// stack beside the arena, read from the same facts the emitter reads.

import { FactsTable, FunctionFacts } from "../../analysis/attributes"
import { isArenaUsing, loopScopeOf, makesBuildersIn } from "../../analysis/escape"
import { CheckedProgram } from "../../checker/program"
import { TypeTable } from "../../checker/types"
import { Node, NodeKind } from "../../syntax/nodes"

/** `{"scope","line","column"}` of `node`, a scope that frees the builders made in it. */
const bracketEntry = (program: CheckedProgram, scope: string, node: Node): string => {
  const source = program.source
  return `{"scope":"${scope}","line":${source.lineOf(node.start)},"column":${source.columnOf(node.start)}}`
}

const collectBrackets = (
  program: CheckedProgram,
  table: TypeTable,
  facts: FactsTable,
  f: FunctionFacts,
  node: Node,
  found: string[]
): void => {
  if (node.kind === NodeKind.Arrow) {
    return
  }
  const loop = loopScopeOf(f, node)
  if (loop !== null && loop.scoped && loop.makesBuilders) {
    found.push(bracketEntry(program, "pass", node))
  }
  for (const child of node.children) {
    if (
      node.kind === NodeKind.Block &&
      isArenaUsing(program, child) &&
      makesBuildersIn(program, table, facts, node)
    ) {
      found.push(bracketEntry(program, "block", child))
    }
    collectBrackets(program, table, facts, f, child, found)
  }
}

/**
 * The `"builders"` key of a function's `--emit-arena` record, with its leading
 * comma: the scopes that free the builders made in them, the function's own
 * first and the rest in source order. `""` when there are none, so the record
 * of a function that makes no builders is what it was before builders.
 */
export const buildersJson = (
  program: CheckedProgram,
  table: TypeTable,
  facts: FactsTable,
  f: FunctionFacts,
  decl: Node,
  body: Node
): string => {
  if (!f.makesBuilders) {
    return ""
  }
  const found: string[] = []
  if (f.builderScope) {
    found.push(bracketEntry(program, "function", decl))
  }
  collectBrackets(program, table, facts, f, body, found)
  return found.length === 0 ? "" : `,"builders":[${found.join(",")}]`
}
