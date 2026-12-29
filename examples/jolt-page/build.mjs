#!/usr/bin/env node
// Builds the page: Jolt and joltc into one wasm library, then the Nish program
// that links it.
//
//   node examples/jolt-page/build.mjs                   build it, into examples/jolt-page/build/
//   node examples/jolt-page/build.mjs --nish <compiler> with this compiler, not build/nish
//
// It needs clang 18, wasm-ld, llvm-ar, curl and tar, and a WASI sysroot that has
// wasi-libc and the C++ library in it. On Debian and Ubuntu that is
// `apt install clang-18 lld-18 llvm-18 wasi-libc libclang-rt-18-dev-wasm32
// libc++-18-dev-wasm32 libc++abi-18-dev-wasm32` with WASI_SYSROOT=/usr. Debian adds
// -18 to the names of the programs, and docs/INSTALL.md says how to give them their
// plain ones. Anywhere else it is the sysroot and the builtins of wasi-sdk 24, two
// downloads that docs/INSTALL.md has the commands for: clang 18 cannot compile the
// C++ library of a later release. The first build compiles all of Jolt, which takes
// a minute or so on every core. Later ones reuse the library.
import { execFile, spawnSync } from "node:child_process"
import { createHash } from "node:crypto"
import {
  copyFileSync,
  existsSync,
  globSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { promisify } from "node:util"
import { gzipSync } from "node:zlib"
import { fetchPin, PINS } from "./fetch.mjs"

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, "../..")
const out = path.join(here, "build")

/** Says what is wrong and stops. */
const fail = (message) => {
  process.stderr.write(`jolt-page: ${message}\n`)
  process.exit(1)
}

const [flag, value, ...rest] = process.argv.slice(2)
if (flag !== undefined && (flag !== "--nish" || value === undefined || rest.length > 0)) {
  fail("usage: build.mjs [--nish <compiler>]")
}
const nish = path.resolve(value ?? path.join(root, "build/nish"))
if (!existsSync(nish)) {
  fail(`there is no compiler at ${nish}: run \`npm run build\`, or name one with --nish`)
}

/** What to install when a part of the sysroot is not there. The link needs the builtins too, and says so late. */
const sysrootHelp =
  "install wasi-libc, libclang-rt-18-dev-wasm32, libc++-18-dev-wasm32 and libc++abi-18-dev-wasm32, or the sysroot and builtins of wasi-sdk 24, and set WASI_SYSROOT"

/** The sysroot scripts/build.sh links the page against, which looks in the same places. */
const found =
  process.env.WASI_SYSROOT ||
  ["/usr/lib/wasi-sysroot", "/opt/wasi-sdk/share/wasi-sysroot", "/usr/share/wasi-sysroot"].find((dir) =>
    existsSync(dir)
  )
if (found === undefined) {
  fail(`no WASI sysroot was found: ${sysrootHelp}`)
}
// In full, because the programs below do not all run in the directory it was named from.
const sysroot = path.resolve(found)
const cxxHeaders = path.join(sysroot, "include/wasm32-wasi/c++/v1")
const cxxLibraries = ["libc++.a", "libc++abi.a"].map((name) => path.join(sysroot, "lib/wasm32-wasi", name))
/** Not copied, but it changes whenever the C headers beside it do. */
const cLibrary = path.join(sysroot, "lib/wasm32-wasi/libc.a")
for (const needed of [cxxHeaders, ...cxxLibraries, cLibrary]) {
  if (!existsSync(needed)) {
    fail(`${needed} is missing: ${sysrootHelp}`)
  }
}

/** Runs a program to its end and gives back what it printed. */
const run = (command, args) => {
  const done = spawnSync(command, args, {
    cwd: here,
    encoding: "utf8",
    env: { ...process.env, WASI_SYSROOT: sysroot },
  })
  if (done.status !== 0) {
    fail(`${path.basename(command)} failed\n${done.error?.message ?? done.stdout + done.stderr}`)
  }
  return done.stdout
}

const jolt = path.join(out, "jolt")
const joltc = path.join(out, "joltc")
const oneThread = path.join(out, "one-thread")
const objects = path.join(out, "obj")
const lib = path.join(out, "lib")
const joltLibrary = path.join(lib, "libjolt.a")

const FLAGS = [
  "--target=wasm32-wasi",
  `--sysroot=${sysroot}`,
  "-std=c++17",
  "-O2",
  "-DNDEBUG",
  // A page has nowhere to unwind to, and Jolt uses neither.
  "-fno-exceptions",
  "-fno-rtti",
  // Never fused, so every engine computes the same positions.
  "-ffp-contract=off",
  "-mbulk-memory",
  // Jolt knows wasm by Emscripten's name. This only picks its platform: nothing
  // of Emscripten's is used.
  "-D__EMSCRIPTEN__",
  // joltc hands an object layer over as 32 bits.
  "-DJPH_OBJECT_LAYER_BITS=32",
  // The headers for one thread come first, because the C++ library's own leave
  // out what a build without threads has no use for.
  "-isystem",
  oneThread,
  "-isystem",
  cxxHeaders,
  "-isystem",
  path.join(root, "runtime/page-libc"),
  "-I",
  jolt,
  "-I",
  path.join(joltc, "include"),
]

/** What the library is made from. While it is the same, the library is not built again. */
const recipe = () => {
  const hash = createHash("sha256")
  hash.update(JSON.stringify([FLAGS, PINS, run("clang++", ["--version"])]))
  const headers = [
    ...globSync("one-thread/*", { cwd: here }).map((name) => path.join(here, name)),
    ...globSync("runtime/page-libc/*.h", { cwd: root }).map((name) => path.join(root, name)),
  ].sort()
  for (const file of headers) {
    hash.update(path.basename(file)).update(readFileSync(file))
  }
  // The C++ library is copied beside Jolt, and this file says how it is all compiled.
  for (const file of [...cxxLibraries, cLibrary, fileURLToPath(import.meta.url)]) {
    hash.update(readFileSync(file))
  }
  return hash.digest("hex")
}

/** Writes the headers for one thread into build/one-thread/ under the names C++ gives them: `shared_mutex`. */
const writeOneThread = () => {
  for (const name of readdirSync(path.join(here, "one-thread"))) {
    copyFileSync(path.join(here, "one-thread", name), path.join(oneThread, name.replaceAll("-", "_")))
  }
}

const compile = promisify(execFile)

/** Compiles every source, one clang a core, and gives back the object files. */
const compileAll = async (sources) => {
  const made = sources.map((source) =>
    path.join(objects, `${path.relative(out, source).replaceAll(path.sep, "_")}.o`)
  )
  let next = 0
  const stop = new AbortController()
  const worker = async () => {
    while (next < sources.length) {
      const at = next++
      try {
        await compile("clang++", [...FLAGS, "-c", sources[at], "-o", made[at]], { signal: stop.signal })
      } catch (error) {
        // The clangs on the other cores would go on after this process is gone.
        stop.abort()
        fail(`clang++ failed on ${path.relative(here, sources[at])}\n${error.stderr || error.message}`)
      }
    }
  }
  await Promise.all(Array.from({ length: os.availableParallelism() }, worker))
  return made
}

/** Builds Jolt and joltc into build/lib/, with the C++ library they stand on beside them. */
const buildLibrary = async () => {
  for (const [name, into] of [
    ["jolt", jolt],
    ["joltc", joltc],
  ]) {
    try {
      fetchPin(name, into)
    } catch (error) {
      fail(error.message)
    }
  }
  const stamp = path.join(lib, "recipe")
  const wanted = recipe()
  const archives = [joltLibrary, ...cxxLibraries.map((archive) => path.join(lib, path.basename(archive)))]
  if ([stamp, ...archives].every((file) => existsSync(file)) && readFileSync(stamp, "utf8") === wanted) {
    return
  }
  for (const dir of [objects, lib, oneThread]) {
    rmSync(dir, { recursive: true, force: true })
    mkdirSync(dir, { recursive: true })
  }
  writeOneThread()
  const sources = [
    ...globSync("Jolt/**/*.cpp", { cwd: jolt }).map((name) => path.join(jolt, name)),
    ...globSync("src/*.cpp", { cwd: joltc }).map((name) => path.join(joltc, name)),
  ].sort()
  process.stdout.write(`compiling the ${sources.length} files of Jolt and joltc\n`)
  const made = await compileAll(sources)
  const ar = run("clang", ["-print-prog-name=llvm-ar"]).trim()
  run(ar, ["rcs", joltLibrary, ...made])
  // A package names real files of its own, and a sysroot's are often links out
  // of it. Copying follows them.
  for (const archive of cxxLibraries) {
    copyFileSync(archive, path.join(lib, path.basename(archive)))
  }
  // Last, so a build that is stopped halfway is built again.
  writeFileSync(stamp, wanted)
}

/** Compiles page.ts and links it with the library into build/page.wasm and its loader. */
const buildPage = () => {
  const ir = path.join(out, "page.ir")
  const wasm = path.join(out, "page.wasm")
  const link = path.join(out, "page.link")
  rmSync(ir, { recursive: true, force: true })
  run(nish, [
    "page.ts",
    "--target",
    "wasm32",
    "--emit-link",
    link,
    "--emit-dts",
    path.join(out, "page.d.ts"),
    "-o",
    `${ir}/`,
  ])
  const modules = readdirSync(ir).map((name) => path.join(ir, name))
  run("bash", [
    path.join(root, "scripts/build.sh"),
    ...modules,
    path.join(root, "runtime/runtime-wasm.c"),
    "-o",
    wasm,
    "--profile",
    "wasm-host",
    "--link-file",
    link,
  ])
  const page = readFileSync(wasm)
  process.stdout.write(
    `build/page.wasm: ${page.length} bytes, ${gzipSync(page, { level: 9 }).length} gzipped\n`
  )
}

await buildLibrary()
buildPage()
