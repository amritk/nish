// Builds bench/json-views into one self-contained directory that Node
// (cli.mjs) and Chromium (page.html, driven by browser.mjs) run as it is.
//
//   node bench/json-views/bundle.mjs [--out <dir>] [--compiler <nish>]
//
// Each case is built twice: as written (coerce) and with its coerce options
// taken out (strict). Both are linked `--profile wasm-host --opt speed --cpu
// simd128`; every target here runs V8, which has had wasm SIMD since Chrome
// 91. The directory holds, per case, the two .wasm files, the loader
// `--emit-dts` writes, and six copies of its reader file (side-0.mjs ..
// side-5.mjs for orders, openapi-side-0.mjs .. for openapi: one per side, so
// V8 keeps their inline caches apart); then the harness and the entry points.
// The OpenAPI documents are not in it: fetch-openapi.mjs puts them in
// build/json-views-docs/.
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

import { compileArgv, compilerFrom } from "../compiler.mjs"

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, "..", "..")

/** The coerce-free text of each case, and what makes it so. */
const STRIP = {
  // orders.ts: each class has one `static readonly json = { coerce: true }` line.
  orders: (text) => text.replace(/^ *static readonly json = \{ coerce: true \}\n/gm, ""),
  // openapi.ts: `coerce: true` opens every options object, on a line of its
  // own where the object spans lines; Info's options are nothing else.
  openapi: (text) =>
    text
      .replaceAll("coerce: true, ", "")
      .replace(/^ *coerce: true,\n/gm, "")
      .replace(/^ *static readonly json = \{ coerce: true \}\n/gm, ""),
}

/**
 * Compiles and links one case in both modes into `out`, and writes its loader.
 * `extra` are C files linked in besides runtime-wasm.c.
 */
const buildCase = ({ name, out, work, nishc, extra = [], log }) => {
  const source = fs.readFileSync(path.join(here, `${name}.ts`), "utf8")
  const variants = { coerce: source, strict: STRIP[name](source) }
  // The comments may still say "coerce"; no option may.
  if (/coerce: true/.test(variants.strict.replace(/\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, ""))) {
    throw new Error(`bundle: ${name}.ts still has a coerce option after stripping`)
  }
  if (variants.strict === source) {
    throw new Error(`bundle: ${name}.ts has no coerce option to take out`)
  }
  const files = {}
  for (const [mode, text] of Object.entries(variants)) {
    const dir = path.join(work, name, mode)
    fs.mkdirSync(dir, { recursive: true })
    // The same file name in both, so both loaders are the same file.
    const src = path.join(dir, `${name}.ts`)
    fs.writeFileSync(src, text)
    const compiled = spawnSync(
      nishc.cmd,
      compileArgv(nishc, [
        src,
        "--target",
        "wasm32",
        "-o",
        `${path.join(dir, "ir")}${path.sep}`,
        "--emit-dts",
        path.join(dir, `${name}.d.ts`),
      ]),
      { cwd: root, encoding: "utf8", timeout: 600000 }
    )
    if (compiled.status !== 0) {
      throw new Error(`the ${name} ${mode} compile failed (exit ${compiled.status})\n${compiled.stderr}`)
    }
    const ir = fs
      .readdirSync(path.join(dir, "ir"))
      .filter((f) => f.endsWith(".ll"))
      .sort()
      .map((f) => path.join(dir, "ir", f))
    const wasm = path.join(out, name === "orders" ? `${mode}.wasm` : `${name}-${mode}.wasm`)
    const linked = spawnSync(
      "bash",
      [
        path.join(root, "scripts", "build.sh"),
        ...ir,
        path.join(root, "runtime", "runtime-wasm.c"),
        ...extra.map((f) => path.join(here, f)),
        "-o",
        wasm,
        "--profile",
        "wasm-host",
        "--opt",
        "speed",
        "--cpu",
        "simd128",
      ],
      { cwd: root, encoding: "utf8", timeout: 600000 }
    )
    if (linked.status !== 0) {
      throw new Error(`the ${name} ${mode} link failed (exit ${linked.status})\n${linked.stderr}`)
    }
    log(`bundle: ${path.basename(wasm)} ${fs.statSync(wasm).size} bytes`)
    // The loaders differ only in the source path their comments name.
    files[mode] = fs.readFileSync(path.join(dir, `${name}.mjs`), "utf8").replaceAll(src, `${name}.ts`)
  }
  if (files.coerce !== files.strict) {
    throw new Error(`bundle: the ${name} strict and coerce loaders differ`)
  }
  fs.writeFileSync(path.join(out, `${name}.mjs`), files.coerce)
}

/** Builds the bundle into `out` and answers it. */
export const bundle = ({ out, nishc, log = console.error }) => {
  fs.rmSync(out, { recursive: true, force: true })
  fs.mkdirSync(out, { recursive: true })
  const work = path.join(out, ".work")
  buildCase({ name: "orders", out, work, nishc, log })
  // openapi.ts holds `Map<string, V>`s, whose hash key the wasm-host runtime lacks.
  buildCase({ name: "openapi", out, work, nishc, extra: ["hashkey-wasm.c"], log })
  for (const [from, to] of [
    ["sidecode.mjs", "side"],
    ["openapi-side.mjs", "openapi-side"],
  ]) {
    const text = fs.readFileSync(path.join(here, from), "utf8")
    for (let k = 0; k < 6; k++) {
      fs.writeFileSync(path.join(out, `${to}-${k}.mjs`), text)
    }
  }
  for (const f of ["harness.mjs", "cli.mjs", "browser.mjs", "page.html"]) {
    fs.copyFileSync(path.join(here, f), path.join(out, f))
  }
  fs.rmSync(work, { recursive: true, force: true })
  return out
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const nishc = compilerFrom(process.argv.slice(2))
  const at = nishc.rest.indexOf("--out")
  const out = path.resolve(at >= 0 ? nishc.rest[at + 1] : path.join(root, "build", "json-views"))
  try {
    bundle({ out, nishc })
    console.log(out)
  } catch (e) {
    console.error(e.message)
    process.exit(1)
  }
}
