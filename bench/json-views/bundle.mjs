// Builds bench/json-views into one self-contained directory that every
// environment runs as it is: Node (run.mjs, the droplet), Chromium (page.html)
// and a Cloudflare Worker (worker.mjs, as wrangler's module bundle).
//
//   node bench/json-views/bundle.mjs [--out <dir>] [--compiler <nish>]
//
// The directory holds strict.wasm and coerce.wasm (orders.ts with and without
// its `static readonly json = { coerce: true }` lines, both linked
// `--profile wasm-host --opt speed --cpu simd128`: every target here runs
// V8, which has had wasm SIMD since Chrome 91), the loader `--emit-dts` writes, the
// harness, six copies of sidecode.mjs (side-0.mjs .. side-5.mjs, one per
// side, so V8 keeps their inline caches apart) and the entry points.
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

import { compileArgv, compilerFrom } from "../compiler.mjs"

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, "..", "..")

/** Builds the bundle into `out` and answers it. */
export const bundle = ({ out, nishc, log = console.error }) => {
  fs.rmSync(out, { recursive: true, force: true })
  fs.mkdirSync(out, { recursive: true })
  const work = path.join(out, ".work")
  const source = fs.readFileSync(path.join(here, "orders.ts"), "utf8")
  const variants = {
    coerce: source,
    strict: source.replace(/^ *static readonly json = \{ coerce: true \}\n/gm, ""),
  }
  if (variants.strict === source)
    throw new Error("bundle: orders.ts has no `static readonly json` line to take out")
  for (const [mode, text] of Object.entries(variants)) {
    const dir = path.join(work, mode)
    fs.mkdirSync(dir, { recursive: true })
    // Named orders.ts in both, so both loaders are the same file.
    const src = path.join(dir, "orders.ts")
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
        path.join(dir, "orders.d.ts"),
      ]),
      { cwd: root, encoding: "utf8", timeout: 600000 }
    )
    if (compiled.status !== 0)
      throw new Error(`the ${mode} compile failed (exit ${compiled.status})\n${compiled.stderr}`)
    const ir = fs
      .readdirSync(path.join(dir, "ir"))
      .filter((f) => f.endsWith(".ll"))
      .sort()
      .map((f) => path.join(dir, "ir", f))
    const wasm = path.join(out, `${mode}.wasm`)
    const linked = spawnSync(
      "bash",
      [
        path.join(root, "scripts", "build.sh"),
        ...ir,
        path.join(root, "runtime", "runtime-wasm.c"),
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
    if (linked.status !== 0)
      throw new Error(`the ${mode} link failed (exit ${linked.status})\n${linked.stderr}`)
    log(`bundle: ${mode}.wasm ${fs.statSync(wasm).size} bytes`)
  }
  // The loaders differ only in the source path their comments name.
  const loaderOf = (mode) => fs.readFileSync(path.join(work, mode, "orders.mjs"), "utf8").replaceAll(path.join(work, mode, "orders.ts"), "orders.ts")
  const loader = loaderOf("coerce")
  if (loader !== loaderOf("strict")) {
    throw new Error("bundle: the strict and coerce loaders differ")
  }
  fs.writeFileSync(path.join(out, "orders.mjs"), loader)
  const sidecode = fs.readFileSync(path.join(here, "sidecode.mjs"), "utf8")
  for (let k = 0; k < 6; k++) fs.writeFileSync(path.join(out, `side-${k}.mjs`), sidecode)
  for (const f of ["harness.mjs", "cli.mjs", "browser.mjs", "page.html", "worker.mjs", "wrangler.jsonc", "cloud.mjs", "droplet.sh", ".assetsignore"]) {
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
