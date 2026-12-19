// The playground's build: one function from a program's source to what it
// printed, every step in WebAssembly, so a page and Node run the same code.
//
//   1. `web/modules.mjs` collects the modules the program imports, the
//      library's included, before anything runs: the compiler reads files and
//      a page has no filesystem to read them from.
//   2. `nish.wasm`, through `web/worker.mjs`'s `handle`, checks the program
//      and writes its IR. A refused program stops here, its diagnostics
//      parsed from `--json` into objects.
//   3. clang and wasm-ld, compiled to WebAssembly by YoWASP (`@yowasp/clang`),
//      compile each module's IR to an object and link it against the runtime
//      objects and wasi-libc that `playground/build.mjs` put in `dist/`.
//   4. The module runs under `web/wasi.mjs`, its stdout, stderr and exit
//      status captured.
//
// Nothing here imports a `node:` module. What differs between a page and Node
// is how bytes arrive, so the caller passes that in: the compiler module, the
// YoWASP toolchain and a reader for `dist/`.
//
// The flags below are `nish --profile wasi`'s, which `scripts/build.sh` spells
// in its `wasi)` link: the `playground` section of `tests/run.js` reads that
// line and fails when the two disagree, so a change to the driver's flags
// that is not made here turns CI red rather than drifting.

import { collectModules, STD_DIR } from "../web/modules.mjs"
import { WasiHost } from "../web/wasi.mjs"
import { handle } from "../web/worker.mjs"

/** What `nish` is told on top of the page's flags: the IR a wasi link takes. */
export const NISH_FLAGS = ["--profile", "wasi", "--json"]

/**
 * The page's own default: a playground program may panic, as a script may.
 * The reference build in `tests/run.js` passes the same flags.
 */
export const PAGE_FLAGS = ["--allow-panics"]

/** `clang -c`'s flags for one module's IR, and for the runtime's C in `build.mjs`. */
export const COMPILE_FLAGS = [
  "-Wno-override-module",
  "--target=wasm32-wasi",
  "-Oz",
  "-DNDEBUG",
  "-ffp-contract=off",
  "-ffunction-sections",
  "-fdata-sections",
]

/** wasm-ld's flags, as clang passes `-Wl,` ones to it. */
export const LINK_FLAGS = ["--gc-sections", "--strip-all"]

/** Where `build.mjs` writes what a link reads, and what `dist/manifest.json` lists. */
export const MANIFEST = "manifest.json"

/**
 * Diagnostics as data: under `--json` the compiler writes one object per line,
 * errors on stderr and warnings on stdout. A line that is not one (a trap's
 * message) stays in the text and is not invented into an object.
 *
 * @param {string} text
 * @returns {object[]}
 */
const parseDiagnostics = (text) =>
  text
    .split("\n")
    .filter((line) => line.startsWith("{"))
    .flatMap((line) => {
      try {
        return [JSON.parse(line)]
      } catch {
        return []
      }
    })

/**
 * The result of a step the program did not get past.
 *
 * @param {string} stage
 * @param {number} status
 * @param {string} stderr
 * @param {object[]} [diagnostics]
 */
const stopped = (stage, status, stderr, diagnostics = []) => ({
  stage,
  status,
  stdout: "",
  stderr,
  diagnostics,
})

/** A YoWASP tool's run: its output files, or the `Exit` it threw, as a status and text. */
const runTool = async (tool, args, files) => {
  let stderr = ""
  const decoder = new TextDecoder()
  const options = {
    stdout: () => undefined,
    stderr: (bytes) => {
      if (bytes !== null) {
        stderr += decoder.decode(bytes, { stream: true })
      }
    },
  }
  try {
    return { status: 0, files: await tool(args, files, options), stderr }
  } catch (error) {
    if (typeof error?.code === "number") {
      return { status: error.code, files: error.files ?? {}, stderr }
    }
    throw error
  }
}

/**
 * Make the playground's build.
 *
 * @param {object} deps
 * @param {Uint8Array | WebAssembly.Module | string} deps.compiler `nish.wasm`: bytes, a module or a URL
 * @param {{ commands: Record<string, Function> }} deps.toolchain the `@yowasp/clang` module
 * @param {(path: string) => Promise<Uint8Array | null>} deps.asset a file of `dist/` by its relative path, or null
 * @param {(status: { totalLength: number, doneLength: number }) => void} [deps.fetchProgress] told as the toolchain downloads
 * @returns {Promise<(program: Program) => Promise<Result>>}
 */
export const createPipeline = async ({ compiler, toolchain, asset, fetchProgress = () => undefined }) => {
  await handle({ id: "load", wasm: compiler })
  // A tool's first run fetches the toolchain (100 MB), and YoWASP's clang
  // drops the caller's fetchProgress on the way, printing its own; a run with
  // no arguments only fetches, so it is done here, once, and quietly.
  await toolchain.commands.clang(null, {}, { fetchProgress })
  const manifestBytes = await asset(MANIFEST)
  if (manifestBytes === null) {
    throw new Error(`playground: dist/${MANIFEST} is missing; run node playground/build.mjs`)
  }
  const manifest = JSON.parse(new TextDecoder().decode(manifestBytes))
  // The link inputs never change between programs, so they are read once.
  // YoWASP's file trees nest a directory as an object, so each input goes in
  // flat, under its own name, which build.mjs keeps distinct.
  const linkFiles = {}
  const baseName = (path) => path.slice(path.lastIndexOf("/") + 1)
  for (const name of [...manifest.runtime, ...manifest.libs]) {
    const bytes = await asset(name)
    if (bytes === null) {
      throw new Error(`playground: dist/${name} is missing; run node playground/build.mjs`)
    }
    linkFiles[baseName(name)] = bytes
  }
  const runtime = manifest.runtime.map(baseName)
  const [crt1, ...libraries] = manifest.libs.map(baseName)
  const libraryText = new Map()
  const decoder = new TextDecoder()
  const read = async (key) => {
    if (!key.startsWith(`${STD_DIR}/`)) {
      return null
    }
    if (!libraryText.has(key)) {
      const bytes = await asset(key)
      libraryText.set(key, bytes === null ? null : decoder.decode(bytes))
    }
    return libraryText.get(key)
  }

  /**
   * @typedef {object} Program
   * @property {Record<string, string>} files the program's sources by path, `std/` left out
   * @property {string} [entry] the module whose `main` runs, `main.ts` when not given
   * @property {string[]} [flags] compiler flags in place of `PAGE_FLAGS`
   * @property {string[]} [argv] the running program's arguments, after its name
   *
   * @typedef {object} Result
   * @property {"check" | "compile" | "link" | "run"} stage the last step reached
   * @property {number} status the compiler's, a tool's or the program's exit status
   * @property {string} stdout
   * @property {string} stderr
   * @property {object[]} diagnostics the compiler's, one object each
   */
  return async ({ files, entry = "main.ts", flags = PAGE_FLAGS, argv = [] }) => {
    const sources = await collectModules({ ...files }, read)
    const checked = await handle({
      id: "compile",
      files: sources,
      entry,
      // A directory takes one module or many: the compiler says how many.
      output: "out/",
      args: [...NISH_FLAGS, ...flags],
    })
    const diagnostics = parseDiagnostics(`${checked.stdout}\n${checked.stderr}`)
    if (checked.status !== 0) {
      return stopped("check", checked.status, checked.stderr, diagnostics)
    }

    // Each run links from its own tree, so two runs in flight never share an
    // object's name.
    const inputs = { ...linkFiles }
    const objects = []
    for (const [path, ir] of Object.entries(checked.files).sort(([a], [b]) => (a < b ? -1 : 1))) {
      const name = baseName(path)
      const object = `${name.replace(/\.ll$/, "")}.o`
      const compiled = await runTool(toolchain.commands.clang, [...COMPILE_FLAGS, "-c", name, "-o", object], {
        [name]: ir,
      })
      if (compiled.status !== 0) {
        return stopped("compile", compiled.status, compiled.stderr, diagnostics)
      }
      inputs[object] = compiled.files[object]
      objects.push(object)
    }

    // clang's own wasm32-wasi link, spelled out: crt1 first, the program,
    // the runtime, then libc and the builtins libc's strtoll reaches.
    const linked = await runTool(
      toolchain.commands["wasm-ld"],
      ["-m", "wasm32", crt1, ...LINK_FLAGS, ...objects, ...runtime, ...libraries, "-o", "main.wasm"],
      inputs
    )
    if (linked.status !== 0) {
      return stopped("link", linked.status, linked.stderr, diagnostics)
    }

    const host = new WasiHost({ args: [baseName(entry).replace(/\.ts$/, ""), ...argv] })
    const { instance } = await WebAssembly.instantiate(linked.files["main.wasm"], host.imports())
    let status
    try {
      status = host.start(instance)
    } catch (error) {
      // A trap is the program's: a native build dies of a signal there.
      return {
        stage: "run",
        status: 134,
        stdout: host.stdoutText,
        stderr: `${host.stderrText}${error?.message ?? error}\n`,
        diagnostics,
      }
    }
    // `proc_exit` takes any i32, and a process's status is its low 8 bits:
    // a program whose main returns -1 exits 255, as its native build does.
    return {
      stage: "run",
      status: status & 0xff,
      stdout: host.stdoutText,
      stderr: host.stderrText,
      diagnostics,
    }
  }
}
