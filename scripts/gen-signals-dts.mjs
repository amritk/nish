#!/usr/bin/env node
// Writes runtime/signals.d.ts, the types a page's TypeScript reads for
// `nish/signals`, from std/signals.ts.
//
//   node scripts/gen-signals-dts.mjs           rewrite runtime/signals.d.ts
//   node scripts/gen-signals-dts.mjs --check   exit 1 when it is not what this would write
//
// A page that imports a store class has TypeScript read the Nish module the
// class is in, and through it `nish/signals`. The source of that module does
// not hold under every strict flag a page may set, and a page's own flags are
// checked against any `.ts` file it reaches; a declaration file it can skip.
// The compiler does not read this file: it finds `nish/signals` in std/.
import fs from "node:fs"
import path from "node:path"
import ts from "typescript"

const root = path.join(import.meta.dirname, "..")
const source = path.join(root, "std/signals.ts")
const target = path.join(root, "runtime/signals.d.ts")

const shown = (diagnostics) =>
  ts.formatDiagnostics(diagnostics, {
    getCanonicalFileName: (name) => name,
    getCurrentDirectory: () => root,
    getNewLine: () => "\n",
  })

const options = {
  declaration: true,
  emitDeclarationOnly: true,
  strict: true,
  target: ts.ScriptTarget.ES2022,
  lib: ["lib.es2022.d.ts"],
  types: [],
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  newLine: ts.NewLineKind.LineFeed,
  paths: { "nish/*": [path.join(root, "std/*")] },
}
const program = ts.createProgram([path.join(root, "runtime/nish.d.ts"), source], options)
let declarations = ""
const emitted = program.emit(
  program.getSourceFile(source),
  (_file, text) => {
    declarations = text
  },
  undefined,
  true
)
const problems = [...ts.getPreEmitDiagnostics(program), ...emitted.diagnostics]
if (problems.length > 0 || declarations === "") {
  console.error(`gen-signals-dts: no declarations for std/signals.ts\n${shown(problems)}`)
  process.exit(1)
}
const wanted = `// Written by scripts/gen-signals-dts.mjs from std/signals.ts. Do not edit.
/// <reference path="./nish.d.ts" />
${declarations}`

if (!process.argv.includes("--check")) {
  fs.writeFileSync(target, wanted)
} else if (!fs.existsSync(target) || fs.readFileSync(target, "utf8") !== wanted) {
  console.error("runtime/signals.d.ts is stale: run `node scripts/gen-signals-dts.mjs`")
  process.exit(1)
}
