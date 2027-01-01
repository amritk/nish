// `nish c-import --sync` (WP99 S12): the modules a build would write for the
// `c:` imports of the package the command is run in, and the `tsconfig.json`
// entry that lets `tsc` and an editor find them. A build writes and checks
// its own, so nothing here is read by one.

import { Style } from "../../../std/cli"
import { CLI } from "../../driver/branding"
import { Compilation } from "../../driver/compilation"
import { writeTextFile } from "../../driver/files"
import { Options } from "../../driver/options"
import { joinPath } from "../../support/paths"
import { SYNC_USAGE } from "./c-import"
import { C_PATHS_ENTRY, withCPaths } from "./tsconfig"

/** Adds the `paths` entry to the `tsconfig.json` in `dir`, and answers the exit status. */
const syncTsconfig = (dir: string): i32 => {
  const path = joinPath([dir, "tsconfig.json"])
  const read = readFileSync(path)
  if (read.isErr()) {
    console.error(`c-import: there is no ${path}. An editor finds the modules once one has, in "paths":`)
    console.error(`  ${C_PATHS_ENTRY}`)
    return 1
  }
  const edit = withCPaths(read.value)
  if (edit.problem.length > 0) {
    console.error(`c-import: ${path} is left as it is, because ${edit.problem}. Add this to "paths":`)
    console.error(`  ${C_PATHS_ENTRY}`)
    return 1
  }
  if (edit.text.length > 0) {
    writeTextFile(path, edit.text)
    console.log(`${path}: ${C_PATHS_ENTRY}`)
  }
  return 0
}

/**
 * `nish c-import --sync`.
 *
 * @param argv - the process arguments, `--sync` at index 2.
 * @param recordRoot - the private directory the cache's records are in, or empty.
 * @param style - how a refusal is painted.
 * @returns the exit status: 0 done, 1 refused, 2 a usage error.
 */
export const cImportSync = (argv: string[], recordRoot: string, style: Style): i32 => {
  if (argv.length > 3) {
    console.error("c-import: --sync takes nothing else: package.json names the headers")
    console.error(`usage: ${CLI} ${SYNC_USAGE}`)
    return 2
  }
  const compilation = new Compilation(new Options())
  compilation.cRecordRoot = recordRoot
  const dir = compilation.manifestDirAbove("package.json")
  if (dir === null) {
    console.error("c-import: no package.json here or above")
    return 1
  }
  const written = compilation.syncCImports(dir)
  if (compilation.sink.hasErrors()) {
    console.error(compilation.sink.styledFormat(20, style))
    return 1
  }
  if (written === 0) {
    console.error(`c-import: ${joinPath([dir, "package.json"])} names no \`cImports\``)
    return 1
  }
  return syncTsconfig(dir)
}
