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
// `createChecker` stops after step 2, which is how `worker/check.mjs` finds
// errors while a program is typed.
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

/** A path's last component: YoWASP's trees and the program's name want it bare. */
const baseName = (path) => path.slice(path.lastIndexOf("/") + 1)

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
 * The time since `from`, in milliseconds: `performance` is a global in a page,
 * a worker and Node alike.
 *
 * @param {number} from
 */
const since = (from) => performance.now() - from

/**
 * The compile step, which the builder and the checker share: the same flags
 * and the same library, so what a check says is what a build would say.
 *
 * @param {object} deps
 * @param {Uint8Array | WebAssembly.Module | string} deps.compiler `nish.wasm`: bytes, a module or a URL
 * @param {(path: string) => Promise<Uint8Array | null>} deps.asset a file of `dist/` by its relative path, or null
 */
const createCompileStep = async ({ compiler, asset }) => {
  await handle({ id: "load", wasm: compiler })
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
  return async ({ files, entry = "main.ts", flags = PAGE_FLAGS }) => {
    const sources = await collectModules({ ...files }, read)
    const {
      status,
      stdout,
      stderr,
      files: modules,
    } = await handle({
      id: "compile",
      files: sources,
      entry,
      // A directory takes one module or many: the compiler says how many.
      output: "out/",
      args: [...NISH_FLAGS, ...flags],
    })
    return { checked: stopped("check", status, stderr, parseDiagnostics(`${stdout}\n${stderr}`)), modules }
  }
}

/**
 * Make a check: the build's compile step and nothing after it, so it needs
 * neither YoWASP's toolchain nor the files a link reads. The IR is dropped.
 *
 * @param {Parameters<typeof createCompileStep>[0]} deps
 * @returns {Promise<(program: Program) => Promise<Built>>} the build's answer for a
 *   program it refuses; for one it accepts, stage `check`, status 0 and the warnings
 */
export const createChecker = async (deps) => {
  const compile = await createCompileStep(deps)
  return async (program) => (await compile(program)).checked
}

/**
 * Make the playground's build without its run: a page builds in one worker and
 * runs in another, so Stop can end a program without throwing away LLVM.
 *
 * @param {object} deps
 * @param {Uint8Array | WebAssembly.Module | string} deps.compiler `nish.wasm`: bytes, a module or a URL
 * @param {{ commands: Record<string, Function> }} deps.toolchain the `@yowasp/clang` module
 * @param {(path: string) => Promise<Uint8Array | null>} deps.asset a file of `dist/` by its relative path, or null
 * @param {(status: { totalLength: number, doneLength: number }) => void} [deps.fetchProgress] told as the toolchain downloads
 * @returns {Promise<(program: Program) => Promise<Built>>}
 */
export const createBuilder = async ({ compiler, toolchain, asset, fetchProgress = () => undefined }) => {
  const compileStep = await createCompileStep({ compiler, asset })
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
  for (const name of [...manifest.runtime, ...manifest.libs]) {
    const bytes = await asset(name)
    if (bytes === null) {
      throw new Error(`playground: dist/${name} is missing; run node playground/build.mjs`)
    }
    linkFiles[baseName(name)] = bytes
  }
  const runtime = manifest.runtime.map(baseName)
  const [crt1, ...libraries] = manifest.libs.map(baseName)

  /**
   * @typedef {object} Program
   * @property {Record<string, string>} files the program's sources by path, `std/` left out
   * @property {string} [entry] the module whose `main` runs, `main.ts` when not given
   * @property {string[]} [flags] compiler flags in place of `PAGE_FLAGS`
   * @property {string[]} [argv] the running program's arguments, after its name
   *
   * @typedef {object} Built
   * @property {"check" | "compile" | "link"} stage the last step reached
   * @property {number} status the compiler's or a tool's exit status, 0 when linked
   * @property {string} stdout
   * @property {string} stderr
   * @property {object[]} diagnostics the compiler's, one object each
   * @property {Uint8Array} [wasm] the linked module, when the link succeeded
   * @property {{ compile: number, link: number }} [times] milliseconds: the check and clang, then wasm-ld
   */
  return async (program) => {
    const started = performance.now()
    const { checked, modules } = await compileStep(program)
    const { diagnostics } = checked
    if (checked.status !== 0) {
      return checked
    }

    // Each run links from its own tree, so two runs in flight never share an
    // object's name.
    const inputs = { ...linkFiles }
    const objects = []
    for (const [path, ir] of Object.entries(modules).sort(([a], [b]) => (a < b ? -1 : 1))) {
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
    const compile = since(started)

    // clang's own wasm32-wasi link, spelled out: crt1 first, the program,
    // the runtime, then libc and the builtins libc's strtoll reaches.
    const linking = performance.now()
    const linked = await runTool(
      toolchain.commands["wasm-ld"],
      ["-m", "wasm32", crt1, ...LINK_FLAGS, ...objects, ...runtime, ...libraries, "-o", "main.wasm"],
      inputs
    )
    if (linked.status !== 0) {
      return stopped("link", linked.status, linked.stderr, diagnostics)
    }
    return {
      stage: "link",
      status: 0,
      stdout: "",
      stderr: "",
      diagnostics,
      wasm: linked.files["main.wasm"],
      times: { compile, link: since(linking) },
    }
  }
}

/**
 * Run a linked module under `web/wasi.mjs` and answer how it ended.
 *
 * @param {Uint8Array | WebAssembly.Module} wasm the module `createBuilder` linked
 * @param {object} [options]
 * @param {string} [options.entry] the entry module's path: the program's name is its base name
 * @param {string[]} [options.argv] the program's arguments, after its name
 * @param {(text: string) => void} [options.stdout] told each piece of stdout as it is written
 * @param {(text: string) => void} [options.stderr] told each piece of stderr as it is written
 * @param {(room: number) => Uint8Array} [options.stdin] at most `room` bytes of input, empty at its end
 * @returns {Promise<{ stage: "run", status: number, stdout: string, stderr: string }>} the
 *   exit status, and the text of each stream that has no callback: a stream given a
 *   callback answers `""`, save that a trap's message is added to `stderr` either way
 */
export const runModule = async (wasm, { entry = "main.ts", argv = [], stdout, stderr, stdin } = {}) => {
  const host = new WasiHost({ args: [baseName(entry).replace(/\.ts$/, ""), ...argv], stdout, stderr, stdin })
  const module = wasm instanceof WebAssembly.Module ? wasm : await WebAssembly.compile(wasm)
  const instance = await WebAssembly.instantiate(module, host.imports())
  let status
  try {
    status = host.start(instance)
  } catch (error) {
    // A trap is the program's: a native build dies of a signal there.
    const message = `${error?.message ?? error}\n`
    if (stderr) {
      stderr(message)
    }
    return { stage: "run", status: 134, stdout: host.stdoutText, stderr: `${host.stderrText}${message}` }
  }
  // `proc_exit` takes any i32, and a process's status is its low 8 bits:
  // a program whose main returns -1 exits 255, as its native build does.
  return { stage: "run", status: status & 0xff, stdout: host.stdoutText, stderr: host.stderrText }
}

/**
 * Make the playground's build and run as one function, as Node's checks use it.
 *
 * @param {Parameters<typeof createBuilder>[0]} deps
 * @returns {Promise<(program: Program) => Promise<Result>>}
 */
export const createPipeline = async (deps) => {
  const build = await createBuilder(deps)
  /**
   * @typedef {object} Result
   * @property {"check" | "compile" | "link" | "run"} stage the last step reached
   * @property {number} status the compiler's, a tool's or the program's exit status
   * @property {string} stdout
   * @property {string} stderr
   * @property {object[]} diagnostics the compiler's, one object each
   */
  return async (program) => {
    const built = await build(program)
    if (built.wasm === undefined) {
      return built
    }
    const ran = await runModule(built.wasm, { entry: program.entry, argv: program.argv })
    return { ...ran, diagnostics: built.diagnostics }
  }
}
