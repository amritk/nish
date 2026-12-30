#!/usr/bin/env node
// Builds the scene twice, with Box3D's C in both: a page, and a native program
// to compare it with.
//
//   node examples/box3d-page/build.mjs                   build both, into examples/box3d-page/build/
//   node examples/box3d-page/build.mjs --nish <compiler> with this compiler, not build/nish
//   node examples/box3d-page/build.mjs --page            also build/site/, which draws the boxes in a browser
//
// It needs clang, wasm-ld, curl and tar, and a WASI sysroot. On Debian and
// Ubuntu that is `apt install clang lld wasi-libc libclang-rt-18-dev-wasm32`
// with WASI_SYSROOT=/usr, and docs/INSTALL.md has the others.
import { execFile, spawnSync } from "node:child_process"
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { promisify } from "node:util"
import { gzipSync } from "node:zlib"

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, "../..")
const out = path.join(here, "build")

/** Says what is wrong and stops. */
const fail = (message) => {
  process.stderr.write(`box3d-page: ${message}\n`)
  process.exit(1)
}

let compiler = path.join(root, "build/nish")
let drawn = false
for (const args = process.argv.slice(2); args.length > 0; ) {
  const flag = args.shift()
  if (flag === "--page") {
    drawn = true
  } else if (flag === "--nish" && args.length > 0) {
    compiler = args.shift()
  } else {
    fail("usage: build.mjs [--nish <compiler>] [--page]")
  }
}
const nish = path.resolve(compiler)
if (!existsSync(nish)) {
  fail(`there is no compiler at ${nish}: run \`npm run build\`, or name one with --nish`)
}

/** The sysroot scripts/build.sh links the page against, which looks in the same places. */
const found =
  process.env.WASI_SYSROOT ||
  ["/usr/lib/wasi-sysroot", "/opt/wasi-sdk/share/wasi-sysroot", "/usr/share/wasi-sysroot"].find((dir) =>
    existsSync(dir)
  )
if (found === undefined) {
  fail("no WASI sysroot was found: install wasi-libc and libclang-rt-18-dev-wasm32, and set WASI_SYSROOT")
}
const sysroot = path.resolve(found)

const start = promisify(execFile)

/** Runs a program to its end, and throws with what it printed if it fails. */
const run = async (command, args) => {
  try {
    await start(command, args, {
      cwd: here,
      env: { ...process.env, WASI_SYSROOT: sysroot },
      maxBuffer: 64 * 1024 * 1024,
    })
  } catch (error) {
    throw new Error(
      `${path.basename(command)} failed\n${(error.stdout ?? "") + (error.stderr ?? "") || error.message}`
    )
  }
}

const include = path.join(out, "box3d/include")

/** Writes scene.ts for one target into `dir`, below the bindings for that target. */
const bind = async (dir, target) => {
  rmSync(dir, { recursive: true, force: true })
  mkdirSync(dir, { recursive: true })
  const bindings = path.join(dir, "box3d.ts")
  await run(nish, [
    "c-import",
    path.join(include, "box3d/box3d.h"),
    // The functions named in here, and the structs they need.
    "--overrides",
    "box3d.overrides.json",
    // A C `bool` is one byte that is 0 or 1. Named as one, the structs that hold
    // it are bound too.
    "-D",
    "_Bool=unsigned char",
    "--std",
    "gnu17",
    "--max-ast-bytes",
    "268435456",
    "-I",
    include,
    // Declarations from the headers that box3d.h includes count as its own.
    "--include",
    path.join(include, "box3d"),
    ...target,
    "-o",
    bindings,
  ])
  const scene = readFileSync(path.join(here, "scene.ts"), "utf8")
  writeFileSync(path.join(dir, "scene.ts"), `${readFileSync(bindings, "utf8")}\n${scene}`)
}

/** Links `dir`/`entry` as the page module `to`/`name`.wasm, with its loader and its types beside it. */
const link = async (dir, entry, to, name) => {
  const ir = path.join(dir, "ir")
  const inputs = path.join(dir, "page.link")
  await run(nish, [
    path.join(dir, entry),
    "--target",
    "wasm32",
    "--emit-link",
    inputs,
    "--emit-dts",
    path.join(to, `${name}.d.ts`),
    "-o",
    `${ir}/`,
  ])
  await run("bash", [
    path.join(root, "scripts/build.sh"),
    ...readdirSync(ir).map((file) => path.join(ir, file)),
    path.join(root, "runtime/runtime-wasm.c"),
    "-o",
    path.join(to, `${name}.wasm`),
    "--profile",
    "wasm-host",
    "--link-file",
    inputs,
  ])
}

/** What `nish c-import` needs to read Box3D's header as a page's C sees it. */
const PAGE_TARGET = ["--target", "wasm32-wasi", "-I", path.join(sysroot, "include/wasm32-wasi")]

/** Builds build/page.wasm: the scene and nothing else. */
const buildPage = async () => {
  const dir = path.join(out, "wasm")
  await bind(dir, PAGE_TARGET)
  await link(dir, "scene.ts", out, "page")
}

/** Builds build/site/, a directory to serve: the scene with draw.ts over it, and index.html. */
const buildSite = async () => {
  const dir = path.join(out, "drawn")
  const site = path.join(out, "site")
  await bind(dir, PAGE_TARGET)
  copyFileSync(path.join(here, "draw.ts"), path.join(dir, "draw.ts"))
  rmSync(site, { recursive: true, force: true })
  mkdirSync(path.join(site, "nish"), { recursive: true })
  await link(dir, "draw.ts", site, "draw")
  copyFileSync(path.join(here, "index.html"), path.join(site, "index.html"))
  // Box3D's licence asks that its notice goes wherever the built code does.
  copyFileSync(path.join(out, "box3d/LICENSE"), path.join(site, "box3d-LICENSE.txt"))
  const runtime = path.join(root, "runtime")
  for (const file of readdirSync(runtime).filter((name) => /^page.*\.mjs$/.test(name))) {
    copyFileSync(path.join(runtime, file), path.join(site, "nish", file))
  }
}

/** Builds build/native/scene, the same scene as a program for this machine. */
const buildNative = async () => {
  const dir = path.join(out, "native")
  await bind(dir, [])
  copyFileSync(path.join(here, "native.ts"), path.join(dir, "main.ts"))
  await run(nish, [path.join(dir, "main.ts"), "--link", path.join(dir, "scene")])
}

const fetched = spawnSync("bash", [path.join(here, "fetch.sh")], { stdio: "inherit" })
if (fetched.status !== 0) {
  fail("Box3D was not fetched")
}
// Every build ends before a failure is reported, so none is left writing into build/.
const builds = await Promise.allSettled([buildPage(), buildNative(), ...(drawn ? [buildSite()] : [])])
const failures = builds.filter((build) => build.status === "rejected")
if (failures.length > 0) {
  fail(failures.map((build) => build.reason.message).join("\n"))
}
const page = readFileSync(path.join(out, "page.wasm"))
process.stdout.write(
  `build/page.wasm: ${page.length} bytes, ${gzipSync(page, { level: 9 }).length} gzipped\n`
)
