// Builds the table prototype into build/json-views-table/: the wasm module of
// openapi-table.ts, its loader, copies of the view code (one per side, so V8
// keeps their inline caches apart), run.mjs and ../harness.mjs.
//
//   node bench/json-views/table/build.mjs [--compiler <nish>]
//
// run.mjs and check.mjs also need ../bundle.mjs's build/json-views/ for the
// typed decoder they compare with, and ../fetch-openapi.mjs's documents.
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

import { compileArgv, compilerFrom } from "../../compiler.mjs"

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, "..", "..", "..")
const out = path.join(root, "build", "json-views-table")

/** Replaces the one place `from` stands at, or stops the build. */
const once = (text, from, to) => {
  if (text.split(from).length !== 2) {
    throw new Error(`build: ${JSON.stringify(from)} is not in its file once`)
  }
  return text.replace(from, () => to)
}

/** std/json-typed.ts's JsonDecoder with the span readers added. The generic
 * functions after it are cut: a wasm32 build refuses to export them. */
const spans = () => {
  const std = fs.readFileSync(path.join(root, "std", "json-typed.ts"), "utf8")
  const added = fs.readFileSync(path.join(here, "json-typed-spans.txt"), "utf8")
  const before = "  /**\n   * The next value as a string: `cur` itself when"
  const after = "/**\n * Decodes the JSON object `d` holds, the whole input, into `out`."
  const text = once(std, before, `${added}${before}`)
  if (!text.includes(after)) {
    throw new Error("build: std/json-typed.ts has no jsonDecode to cut at")
  }
  return `import { bitmask, ge, loadU8x16, splatU8x16 } from "nish:simd"\n${text.slice(0, text.indexOf(after))}`
}

const run = (cmd, args) => {
  const done = spawnSync(cmd, args, { cwd: root, encoding: "utf8", timeout: 600000 })
  if (done.status !== 0) {
    throw new Error(`build: ${cmd} failed (exit ${done.status})\n${done.stderr}`)
  }
}

const build = (nishc) => {
  fs.rmSync(out, { recursive: true, force: true })
  const ir = path.join(out, "ir")
  fs.mkdirSync(ir, { recursive: true })
  const source = path.join(out, "openapi-table.ts")
  const decoder = fs.readFileSync(path.join(here, "openapi-table.ts"), "utf8")
  fs.writeFileSync(source, once(decoder, `"nish/json-typed"`, `"./json-typed-spans"`))
  fs.writeFileSync(path.join(out, "json-typed-spans.ts"), spans())
  const dts = path.join(out, "openapi-table.d.ts")
  const flags = ["--target", "wasm32", "--allow-panics", "-o", `${ir}${path.sep}`, "--emit-dts", dts]
  run(nishc.cmd, compileArgv(nishc, [source, ...flags]))
  const units = fs.readdirSync(ir).filter((f) => f.endsWith(".ll"))
  const link = ["--profile", "wasm-host", "--opt", "speed", "--cpu", "simd128"]
  run("bash", [
    path.join(root, "scripts", "build.sh"),
    ...units.sort().map((f) => path.join(ir, f)),
    path.join(root, "runtime", "runtime-wasm.c"),
    path.join(here, "..", "hashkey-wasm.c"),
    "-o",
    path.join(out, "openapi-table.wasm"),
    ...link,
  ])
  const side = fs
    .readFileSync(path.join(here, "..", "openapi-side.mjs"), "utf8")
    .replaceAll("m instanceof FlatMap", "(m instanceof FlatMap || m instanceof EMap)")
  const views = fs.readFileSync(path.join(here, "views.mjs"), "utf8")
  for (const k of [0, 1, 2]) {
    fs.writeFileSync(path.join(out, `side-${k}.mjs`), `${side}\n${views}`)
  }
  fs.copyFileSync(path.join(here, "..", "harness.mjs"), path.join(out, "harness.mjs"))
  fs.copyFileSync(path.join(here, "run.mjs"), path.join(out, "run.mjs"))
}

try {
  build(compilerFrom(process.argv.slice(2)))
  console.log(out)
} catch (e) {
  console.error(e.message)
  process.exit(1)
}
