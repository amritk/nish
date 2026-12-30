/**
 * What a link program's result depends on, as two hashes.
 *
 *   import { outputKey } from "./output-key.js"
 *   const key = await outputKey(tree, `${tree}/build/nish-test`, "std_map")
 *   node tests/output-key.js --side base --tree <tree> --compiler <nish> --slice 1/2 --out <file>
 *   node tests/output-key.js --merge <directory of those files> --out <file>
 *
 * `outputKey` compiles one program of `tests/link` in one checkout, the way
 * `runLinkProgram` in `tests/suite/harness.js` does, and hashes everything the
 * program's checks could see. Two checkouts that give a program the same key
 * build and run it the same, so a run in one answers for the other: a change to
 * `src/` moves only the programs whose output it moved. `scripts/output-moved.mjs`
 * asks it of two checkouts, and `tests/link-results.js` of two runs. Run as a
 * script it keys a slice of the programs in one checkout (`sideKeys`), for CI's
 * `link-keys` jobs, or puts the slices of both checkouts together (`mergeKeys`),
 * for its `moved` job.
 *
 * **`output`** is what the compiler answered: every file it wrote and its
 * diagnostics, once for each compile the harness makes. That is the build that is
 * linked, the listing `--emit-panics` writes, the `wasm32` module where `args`
 * names that target, and the portability warnings where the program pins them.
 *
 * **`link`** is everything else:
 *
 *   - the program's directory, and every `tests/link` directory it imports;
 *   - the C compiler's own command lines. `CC` is a stand-in that records what
 *     it was asked and writes an empty file, so the sources are the ones the link
 *     really names, and no time goes on compiling them;
 *   - each C source of the checkout on those lines, with the headers
 *     `scripts/build.sh --link-depends` lists for it, or all of `runtime/` when
 *     a source or its headers cannot be found;
 *   - `runtime/*.mjs` for a program that is built for `wasm32`;
 *   - `scripts/build.sh`, and the `NISH_*` variables it reads;
 *   - any other path of the checkout the program names, with its contents;
 *   - the harness that judges the program, less its lists of other sections.
 *
 * **No key** is the answer for a program this cannot vouch for, with the reason,
 * and a program without a key runs on every pull request that changes `src/`,
 * `std/` or `runtime/`, and on any other when `scope` selects it (`dealMoved` in
 * scripts/ci-scope.mjs). `refusalOf` holds the reasons that need no compile; a
 * compile or a link that fails is the last one.
 *
 * **What it cannot see** is the machine: the toolchain, the kernel, the clock.
 * A new clang moves nothing here, and a caller has to treat a toolchain change
 * as moving everything. Two sides made on two machines can differ by a machine
 * where they would not on one, which adds a program that moved and never takes
 * one away. Nor can it see a path that no string of the program begins: one
 * made of character codes (`String.fromCharCode(46)`), spelled with an escape
 * (`"\x2e"`), or taken from the environment (`getenv("F") ?? "x"`). A string
 * that begins one from the working directory is `relativeReads`' to judge.
 */
import crypto from "node:crypto"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { parseArgs } from "node:util"
import { movedBy } from "../scripts/output-moved.mjs"
import { withAllowPanics } from "./allow-panics.js"
import { harnessFiles, linkDirsOf, namedOutsidePath } from "./link-results.js"
import { defaultJobs, pool, run } from "./pool.js"
import { SECTION_LINKS } from "./suite/sections.js"

/** Long enough for the largest compile here on a loaded machine; a compile that hangs has no key. */
const TIMEOUT_MS = 300_000

/**
 * Programs whose result changes from run to run on one tree, each with why. The
 * key cannot vouch for one, since the same key gave two results.
 */
export const FLAKY = new Map([
  [
    "net_grpc_interop",
    "it expects a held call to be held until a 50 ms deadline that a stalled machine passes",
  ],
  ["net_handler_bomb", "its arena is not always flat after forty requests on a loaded machine"],
  ["net_http_fetch", "it gives a name lookup 300 ms to fail, and a stalled machine takes longer"],
  ["net_http1_server", "it compares the clock with a deadline that a stalled machine passes"],
  ["net_http1_server_f64", "it compares the clock with a deadline that a stalled machine passes"],
  [
    "net_tls_client_tcp",
    "it expects a port it closed to refuse, and another process can take the port first",
  ],
])

/** The programs a later section reads the build of, so they are built whatever moved. */
const READ_LATER = new Set(Object.values(SECTION_LINKS).flat())

/**
 * The ways to ask for the working directory that spell no relative path. It is
 * the checkout, so the program can reach any file of it from there.
 */
const ASKS_CWD = /\bprocess\.cwd\(|\bgetcwd\(|\/proc\/self\/cwd/

/** A string or template that is `.` or `..`, or begins with `./` or `../`: what it holds, up to the next quote. */
const RELATIVE = /(["'`])(\.{1,2}(?:(?=\1)|\/[^"'`\n]*))/g

/**
 * A stand-in for the C compiler. It writes down its working directory and
 * arguments in `$CC_LOG`, and leaves an empty file where the output belongs, so the
 * link recipe carries on. A question about the compiler itself (its version,
 * where its tools are) goes to the real one, because the recipe branches on it.
 */
const RECORDING_CC = `#!/bin/sh
for a in "$@"; do
  case "$a" in --version|-dumpmachine|-print-*|"-###"|-E) exec "$REAL_CC" "$@" ;; esac
done
{ pwd; printf '%s\\n' "$@"; } > "$CC_LOG/$$.args"
out=
for a in "$@"; do
  if [ "$out" = 1 ]; then : > "$a"; exit 0; fi
  if [ "$a" = -o ]; then out=1; fi
done
exit 0
`

const sha = (data) => crypto.createHash("sha256").update(data).digest("hex")

const posix = (p) => p.split(path.sep).join("/")

/**
 * Every file and symbolic link under `dir`, sorted, relative to it. Node's own
 * recursive listing goes through a link to a directory, and through one that
 * points at its own parent until the kernel refuses the path.
 */
const entriesUnder = (dir, under = "") =>
  fs
    .readdirSync(path.join(dir, under), { withFileTypes: true })
    .flatMap((e) => (e.isDirectory() ? entriesUnder(dir, `${under}${e.name}/`) : [under + e.name]))
    .sort()

/**
 * One checkout, with what its programs share worked out once: a run over the
 * whole corpus would otherwise hash `runtime/` two thousand times. It is read
 * as it was when the first program asked, so a caller that edits the tree
 * makes a new one.
 */
export class Tree {
  /** @param {string} top the checkout's root */
  constructor(top) {
    this.top = fs.realpathSync(top)
    this.memo = new Map()
  }

  once(key, make) {
    if (!this.memo.has(key)) {
      this.memo.set(key, make())
    }
    return this.memo.get(key)
  }

  read(rel) {
    return fs.readFileSync(path.join(this.top, rel), "utf8")
  }

  has(rel) {
    return fs.existsSync(path.join(this.top, rel))
  }

  /** `file` relative to the checkout, or null when it is outside it. */
  within(file) {
    const rel = posix(path.relative(this.top, file))
    return rel.startsWith("..") || path.isAbsolute(rel) ? null : rel
  }

  /**
   * One hash over a file, or over a directory's paths and contents. A symbolic
   * link counts as where it points and what is there: a fixture's linked
   * package is a link into its neighbour.
   */
  hash(rel) {
    return this.once(`hash ${rel}`, () => {
      const file = path.join(this.top, rel)
      const stat = fs.lstatSync(file, { throwIfNoEntry: false })
      if (stat === undefined) {
        return "absent"
      }
      if (stat.isSymbolicLink()) {
        const to = this.within(path.resolve(path.dirname(file), fs.readlinkSync(file)))
        // A link to a directory that holds it would never end.
        const loops = to === null || to === "" || rel.startsWith(`${to}/`)
        return sha(`link ${fs.readlinkSync(file)} ${loops ? "" : this.hash(to)}`)
      }
      if (!stat.isDirectory()) {
        // Git keeps the executable bit, and a program may run a file of its own.
        return sha(`${stat.mode & 0o100} ${sha(fs.readFileSync(file))}`)
      }
      return sha(
        entriesUnder(file)
          .map((f) => `${f} ${this.hash(`${rel}/${f}`)}\n`)
          .join("")
      )
    })
  }

  /** What judges a link program: the harness and every file it imports. */
  harness() {
    return this.once("harness", () => {
      const files = [...harnessFiles("tests/suite/harness.js", new Set(), this.top)].sort()
      return sha(files.map((f) => `${f} ${sha(withoutLists(this.read(f)))}\n`).join(""))
    })
  }

  /** The programs linked with the speed profile, as `SPEED_LINK` in the harness reads them. */
  speedLinked() {
    return this.once("speed", () => {
      const lines = this.has("tests/speed-link.txt") ? this.read("tests/speed-link.txt").split("\n") : []
      return new Set(
        lines
          .filter((l) => !l.startsWith("#"))
          .map((l) => l.trim().split(/\s+/)[0])
          .filter(Boolean)
      )
    })
  }

  /** The `NISH_*` variables the checkout's link recipe reads, with what they hold here. */
  variables() {
    return this.once("variables", () => {
      const names = new Set(this.read("scripts/build.sh").match(/\bNISH_[A-Z0-9_]+/g))
      return [...names].sort().map((n) => `${n}=${process.env[n] ?? ""}`)
    })
  }

  /** Matches a path written from the checkout's root, or one of its first-level names in quotes. */
  rooted() {
    return this.once("rooted", () => {
      const roots = fs
        .readdirSync(this.top)
        .filter((e) => ![".git", "build", "node_modules"].includes(e))
        .map((e) => e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
        .join("|")
      return new RegExp(`(?<![\\w./-])(?:\\.{1,2}/)*((?:${roots})/[\\w./-]*)|["'\`]((?:${roots}))["'\`]`, "g")
    })
  }
}

/**
 * The harness's text without its two lists of sections. Every pull request that
 * adds a section appends to them, and neither says anything about a program.
 */
export const withoutLists = (text) =>
  text.replace(/^export const (DEALT_SECTIONS|KEYED_SECTIONS) = ([{[])\n[\s\S]*?^[}\]]$/gm, "$1 $2")

/**
 * A source without its imports and includes, which are the compile's to follow,
 * and without the comments that begin a line, which read nothing. Only the
 * import's own string goes and only the comment itself, as the rest of either
 * line may read a file.
 *
 * A string can end in the word `from`, and then the quote after it closes one.
 * An import's string is the last thing on its line but for a `;` or a comment,
 * and what stands between two strings never is, so any other `from` stays. In a
 * generator, whose strings are lines of a program, `\n` or the quote that closes
 * the string ends that line. An import that stays without need costs the program
 * its key at worst.
 */
const withoutImports = (text) =>
  text
    .replace(/^[ \t]*\/\*[\s\S]*?\*\//gm, "")
    .replace(/^[ \t]*\/\/.*$/gm, "")
    .replace(
      /\bfrom[ \t]*(["'])(?:(?!\1).)*\1(?=[ \t]*;?[ \t]*(?:$|\/[/*]|\\n|["'`],?$))|^[ \t]*import[ \t]*(["']).*?\2|^[ \t]*#[ \t]*include[ \t]*".*?"/gm,
      ""
    )

/**
 * The paths that the relative strings of one file name, or null when one of them
 * could be any file of the checkout. How the string is used is not asked, since
 * a name, a field or a call can carry it anywhere. It is resolved from the
 * working directory, which is the checkout, and from the file's own directory,
 * because that is where a fixture's sibling is. It has to name something in one
 * of them, and what it names has to be something the key can hash: not the
 * checkout itself, not `build/`, and nothing outside.
 *
 * A `package.json` is the exception. The compiler and the link recipe read it,
 * and only from its own directory, so `"."` there is the package.
 *
 * @param {Tree} tree
 * @param {string[]} dirs the directories the key holds whole
 * @param {string} rel the file, from the checkout's root
 * @param {string} text what it holds, less its imports
 * @returns {string[] | null}
 */
const relativeReads = (tree, dirs, rel, text) => {
  const beside = path.join(tree.top, path.dirname(rel))
  const held = (p) => dirs.some((d) => p === d || p.startsWith(`${d}/`))
  const paths = []
  for (const [, , string] of text.matchAll(RELATIVE)) {
    if (path.basename(rel) === "package.json") {
      if (!held(tree.within(path.resolve(beside, string)) ?? "")) {
        return null
      }
      continue
    }
    const named = [tree.top, beside].map((from) => path.resolve(from, string))
    const there = named.filter((file) => fs.existsSync(file)).map((file) => tree.within(file))
    // A template with a `${` in it names nothing, so it ends here too.
    if (there.length === 0) {
      return null
    }
    if (there.some((p) => p === null || p === "" || /^(?:build|node_modules|\.git)(?:\/|$)/.test(p))) {
      return null
    }
    // One that is absent needs no entry: when it appears, it is a new input.
    paths.push(...there)
  }
  return paths
}

/**
 * Every path of the checkout the program names, in quotes or in a command line.
 * `namedOutsidePath` stops at the first name and passes over `std/`, `runtime/`
 * and the harness, so it is asked again with
 * each answer until it has none, and `rooted` finds the names it passes over.
 *
 * @returns {{paths: string[], refusal: string | null}}
 */
const namedPaths = (tree, dirs) => {
  const found = new Set()
  for (const dir of dirs) {
    const name = path.basename(dir)
    for (;;) {
      const next = namedOutsidePath(name, [...dirs, ...found], tree.top)
      if (next === null) {
        break
      }
      if (!tree.has(next)) {
        return { paths: [], refusal: next }
      }
      found.add(next)
    }
    for (const f of entriesUnder(path.join(tree.top, dir))) {
      const file = path.join(tree.top, dir, f)
      if (!fs.statSync(file, { throwIfNoEntry: false })?.isFile()) {
        continue
      }
      const source = fs.readFileSync(file, "latin1")
      const text = withoutImports(source)
      const relative = ASKS_CWD.test(source) ? null : relativeReads(tree, dirs, `${dir}/${f}`, text)
      if (relative === null) {
        return { paths: [], refusal: `${dir}/${f} reads from the working directory` }
      }
      for (const rel of relative) {
        found.add(rel)
      }
      for (const m of text.matchAll(tree.rooted())) {
        const rel = (m[1] ?? m[2]).replace(/[/.]+$/, "")
        if (tree.has(rel)) {
          found.add(rel)
        }
      }
    }
  }
  return { paths: [...found].sort(), refusal: null }
}

/**
 * What the program reads that a compile does not name, or why it has no key.
 *
 * @param {Tree} tree
 * @param {string} name a directory of tests/link
 * @returns {{dirs: string[], paths: string[], refusal: string | null}}
 */
const readsOf = (tree, name) => {
  const none = (why) => ({ dirs: [], paths: [], refusal: why })
  const own = `tests/link/${name}`
  if (!tree.has(`${own}/main.ts`)) {
    return none("no such program")
  }
  if (tree.has(`${own}/expected.err`)) {
    return none("the compile is refused, which costs no more to run than to key")
  }
  if (READ_LATER.has(name)) {
    return none("a later section reads its build")
  }
  if (FLAKY.has(name)) {
    return none(`flaky: ${FLAKY.get(name)}`)
  }
  const { dirs, refusal } = linkDirsOf(name, tree.top)
  if (refusal !== null) {
    return none(refusal)
  }
  const named = namedPaths(tree, dirs)
  if (named.refusal !== null) {
    return none(named.refusal)
  }
  // `build/` is scratch: a program reads there only what it, or its own compile, wrote.
  return { dirs, paths: named.paths.filter((p) => !p.startsWith("build/")), refusal: null }
}

/**
 * Why a program has no key, as far as its files say, or null.
 *
 * @param {Tree} tree
 * @param {string} name a directory of tests/link
 * @returns {string | null}
 */
export const refusalOf = (tree, name) => readsOf(tree, name).refusal

/**
 * The compiles `runLinkProgram` makes for a program, each a directory name under
 * the scratch directory and what follows `main.ts -o <directory>/`.
 */
const compilesOf = (tree, name, scratch) => {
  const own = `tests/link/${name}`
  const has = (f) => tree.has(`${own}/${f}`)
  const args = has("args") ? tree.read(`${own}/args`).split(/\s+/).filter(Boolean) : []
  const targetAt = args.indexOf("--target")
  const wasm = targetAt >= 0 && String(args[targetAt + 1]).startsWith("wasm32")
  // The harness links a wasm32 program for the host, and compiles it for its target besides.
  const native = wasm ? args.filter((_, i) => i !== targetAt && i !== targetAt + 1) : args
  const profile = native.includes("--profile") || tree.speedLinked().has(name) ? [] : ["--profile", "debug"]
  const at = (...parts) => path.join(scratch, ...parts)
  const compiles = {
    out: [
      "--link",
      at("out", "app"),
      ...native,
      ...profile,
      ...(has("expected.caps.json") ? ["--emit-capabilities", at("out", "capabilities.json")] : []),
    ],
    panics: [
      ...(has("closed-world") ? ["--link", at("panics", "exe")] : []),
      ...native,
      "--emit-panics",
      at("panics", "panics.json"),
    ],
  }
  if (wasm) {
    compiles.wasm = args
  }
  if (has("expected.portability")) {
    compiles.portability = [...native, "--warn-portability", "--json"]
  }
  return { compiles, wasm, strict: has("strict") }
}

/**
 * The C sources on the recorded command lines, hashed with their headers, and
 * the lines themselves. `clean` takes the scratch and checkout paths out.
 */
const linkedSources = async (tree, log, clean) => {
  const parts = []
  const lines = []
  for (const f of fs.readdirSync(log)) {
    const [cwd, ...argv] = fs.readFileSync(path.join(log, f), "utf8").trimEnd().split("\n")
    lines.push(clean(`${cwd} ${argv.join(" ")}`))
    const flags = argv.flatMap((a) => {
      if (/^-O[1-3sz]$/.test(a)) {
        // `--link-depends` takes no level, so the macros a level defines are given by name.
        const macros = /[sz]$/.test(a) ? ["__OPTIMIZE__", "__OPTIMIZE_SIZE__"] : ["__OPTIMIZE__"]
        return macros.flatMap((m) => ["--link-define", m])
      }
      if (a.startsWith("-I")) {
        return ["--link-include", path.resolve(cwd, a.slice(2))]
      }
      return a.startsWith("-D") ? ["--link-define", a.slice(2)] : []
    })
    for (const source of argv.filter((a) => /\.(?:c|cc|cpp)$/.test(a) && !a.startsWith("-"))) {
      const file = path.resolve(cwd, source)
      const reads = await tree.once(`depends ${file} ${flags.join(" ")}`, () => dependsOn(tree, file, flags))
      parts.push(...(reads ?? ["runtime"]))
    }
  }
  return { lines: lines.sort(), files: [...new Set(parts)].sort() }
}

/**
 * The files of the checkout a C source's compile reads, itself included, or null
 * when they cannot be told. The recorded line's own `-DNDEBUG` and level are in
 * `flags`, so the profile here is the one that adds neither.
 */
const dependsOn = async (tree, file, flags) => {
  const r = await run(
    "bash",
    [path.join(tree.top, "scripts", "build.sh"), "--profile", "debug", "--link-depends", file, ...flags],
    {
      cwd: path.dirname(file),
      encoding: "utf8",
      timeout: TIMEOUT_MS,
    }
  )
  if (r.status !== 0 || tree.within(file) === null) {
    return null
  }
  // A make rule: `<object>: <file> <file> \`, one long line continued, where a
  // blank or a `#` in a name follows a backslash and a `$` is doubled.
  const listed = (r.stdout.replace(/\\\n/g, " ").match(/(?:\\\s|\S)+/g) ?? [])
    .slice(1)
    .map((f) => path.resolve(path.dirname(file), f.replace(/\\([\s#])/g, "$1").replaceAll("$$", "$")))
  if (listed.some((f) => !fs.existsSync(f))) {
    return null
  }
  return (
    listed
      .map((f) => tree.within(f))
      // What is under `build/` a compile wrote, so `output` holds it.
      .filter((f) => f !== null && !f.startsWith("build/"))
  )
}

/** Where a command is on `PATH`, or the command itself. */
const which = (cmd) =>
  cmd.includes("/")
    ? cmd
    : ((process.env.PATH ?? "")
        .split(":")
        .map((d) => path.join(d, cmd))
        .find((f) => fs.existsSync(f)) ?? cmd)

/**
 * The key of `tests/link/<name>` in a checkout. `inputs` names the parts `link` is
 * made of, so a caller can say what moved.
 *
 * @param {string | Tree} checkout the checkout's root, or a `Tree` shared by many calls
 * @param {string} given a compiler in the checkout's `build/`, which is how it finds `std/`
 * @param {string} name a directory of tests/link
 * @returns {Promise<{output: string, link: string, inputs: Record<string, string>, refusal: null}
 *   | {refusal: string, answer?: string}>} `answer` is a hash of what a compiler
 *   that built nothing said, all of it, which `refusal` cuts short
 */
export const outputKey = async (checkout, given, name) => {
  // It runs in the checkout, so a path from the caller's directory would be lost.
  const compiler = path.resolve(given)
  const tree = checkout instanceof Tree ? checkout : new Tree(checkout)
  if (path.dirname(path.dirname(fs.realpathSync(compiler))) !== tree.top) {
    // The compiler reads the std/ and links the runtime/ beside its own directory.
    throw new Error(`output-key: ${compiler} is not in ${tree.top}/build, so it would read another std/`)
  }
  // One that cannot start would hold `run`'s timer, and the process, for `TIMEOUT_MS`.
  fs.accessSync(compiler, fs.constants.X_OK)
  const { dirs, paths, refusal } = readsOf(tree, name)
  if (refusal !== null) {
    return { refusal }
  }
  const scratch = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "nish-output-key-")))
  const at = (...parts) => path.join(scratch, ...parts)
  // The compiler spells a `std/` module's symbols with one `../` for each level
  // of the entry's directory, each character a `_`, so the run's length says how
  // deep the checkout is and nothing about the program.
  const depth = path.join(tree.top, "tests", "link", name).split(path.sep).length - 1
  const climb = new RegExp(`(?<!_)_{${3 * depth}}(?!_)`, "g")
  // The compiler's files are read a byte to a character, so a checkout whose
  // path is not ASCII is spelled another way in them than in `tree.top`.
  const topBytes = Buffer.from(tree.top, "utf8").toString("latin1")
  const clean = (text) =>
    text
      .replaceAll(scratch, "<scratch>")
      .replaceAll(tree.top, "<tree>")
      .replaceAll(topBytes, "<tree>")
      .replace(/<scratch>\/tmp\/[^/\s"]+/g, "<tmp>")
      .replace(climb, "<up>")
  try {
    for (const dir of ["log", "tmp"]) {
      fs.mkdirSync(at(dir))
    }
    fs.writeFileSync(at("cc"), RECORDING_CC, { mode: 0o755 })
    const env = {
      ...process.env,
      CC: at("cc"),
      REAL_CC: which(process.env.CC || "clang"),
      CC_LOG: at("log"),
      TMPDIR: at("tmp"),
      // No runtime cache: a cached object would hide the sources behind it, and
      // an empty one written by the stand-in would break the next real link.
      HOME: "",
      XDG_CACHE_HOME: "",
      NO_COLOR: "1",
    }
    const { compiles, wasm, strict } = compilesOf(tree, name, scratch)
    const answers = await Promise.all(
      Object.entries(compiles).map(async ([dir, args]) => {
        const all = [path.join(tree.top, "tests", "link", name, "main.ts"), "-o", at(dir) + path.sep, ...args]
        const r = await run(compiler, strict ? all : withAllowPanics(compiler, all), {
          cwd: tree.top,
          encoding: "utf8",
          env,
          timeout: TIMEOUT_MS,
        })
        const files = fs.existsSync(at(dir)) ? entriesUnder(at(dir)) : []
        // latin1 keeps every byte apart, where utf8 reads all bad ones as one character.
        const hashes = files
          .map((f) => `${clean(f)} ${sha(clean(fs.readFileSync(at(dir, f), "latin1")))}`)
          .sort()
        return {
          status: r.status,
          stderr: r.stderr,
          text: [dir, clean(r.stdout), clean(r.stderr), ...hashes].join("\n"),
        }
      })
    )
    const failed = answers.find((a) => a.status !== 0)
    if (failed !== undefined) {
      return {
        refusal: `the build failed, exit ${failed.status}: ${clean(failed.stderr).trim().slice(0, 300)}`,
        answer: sha(answers.map((a) => a.text).join("\0")),
      }
    }
    // `args` may send a header or a sidecar to `build/`, outside the scratch
    // directory, and `--emit-dts` writes the module beside the declarations it names.
    const sent = Object.values(compiles)
      .flat()
      .flatMap((a) => (a.endsWith(".d.ts") ? [a, a.replace(/\.d\.ts$/, ".mjs")] : [a]))
      .filter(
        (a) =>
          a.startsWith("build/") && fs.statSync(path.join(tree.top, a), { throwIfNoEntry: false })?.isFile()
      )
      .map((a) => `${a} ${sha(clean(tree.read(a)))}`)
    const { lines, files } = await linkedSources(tree, at("log"), clean)
    if (lines.length === 0) {
      return { refusal: "no C compiler call was recorded, so what it links is unknown" }
    }
    const pages = wasm ? fs.readdirSync(path.join(tree.top, "runtime")).filter((f) => f.endsWith(".mjs")) : []
    const read = [...dirs, ...paths, ...files, "scripts/build.sh", ...pages.map((f) => `runtime/${f}`)]
    const inputs = {
      "the link command": sha(lines.join("\n")),
      "the harness": tree.harness(),
      "the NISH_ variables": sha(tree.variables().join("\n")),
      ...Object.fromEntries([...new Set(read)].sort().map((f) => [f, tree.hash(f)])),
    }
    return {
      output: sha([...answers.map((a) => a.text), ...new Set(sent)].join("\0")),
      link: sha(JSON.stringify(inputs)),
      inputs,
      refusal: null,
    }
  } finally {
    fs.rmSync(scratch, { recursive: true, force: true })
  }
}

/** How a program moved, or null; two refusals are one answer only when the compiler said the same. */
const moveOf = (was, now) => {
  if (was.refusal === null && now.refusal === null) {
    return movedBy(was, now)
  }
  if (was.refusal === now.refusal && was.answer === now.answer) {
    return { because: "no key", detail: now.refusal }
  }
  return { because: "output", detail: now.refusal ?? `in the base: ${was.refusal}` }
}

/** The two checkouts a comparison is of. */
const SIDES = ["base", "head"]

/** Every link program of a checkout, sorted. */
const programsOf = (tree) =>
  fs
    .readdirSync(path.join(tree.top, "tests", "link"))
    .filter((name) => tree.has(`tests/link/${name}/main.ts`))
    .sort()

/** Slice `slice` of `of`, from 1. Every `of`-th name, so that programs with like names are spread. */
const sliceOf = (names, slice, of) => names.filter((_, i) => i % of === slice - 1)

/**
 * The keys of one checkout, which is one side of a comparison. `names` come from
 * the head checkout on both sides, so a base can lack a program.
 *
 * @param {{tree: string, compiler: string}} side
 * @param {string[]} names the programs
 * @param {number} [jobs]
 * @returns {Promise<Record<string, object>>} what `outputKey` answered for each
 */
export const sideKeys = async ({ tree: top, compiler }, names, jobs = defaultJobs()) => {
  const tree = new Tree(top)
  const keys = await pool(names, jobs, async (name) => [
    name,
    tree.has(`tests/link/${name}/main.ts`)
      ? await outputKey(tree, compiler, name)
      : { refusal: "no such program" },
  ])
  return Object.fromEntries(keys)
}

/**
 * The link programs of the head that differ from the base's, with every key of
 * the head, which `--link-keys` hands to the shards. A program that has a key in
 * one checkout alone moved, and so did one the two compilers refuse in
 * different words. One refused alike in both has no key, and nothing here says
 * whether it needs to run.
 *
 * It throws unless each side answers for each program exactly once: a slice that
 * is missing would otherwise read as programs nobody has to run.
 *
 * @param {string[]} names every program compared
 * @param {{side: string, keys: Record<string, object>}[]} parts
 */
export const mergeKeys = (names, parts) => {
  const sides = Object.fromEntries(SIDES.map((side) => [side, new Map()]))
  for (const { side, keys } of parts) {
    if (!SIDES.includes(side)) {
      throw new Error(`a part is of the side ${side}, not of ${SIDES.join(" or ")}`)
    }
    for (const [name, key] of Object.entries(keys)) {
      if (sides[side].has(name)) {
        throw new Error(`two parts of the ${side} hold ${name}`)
      }
      sides[side].set(name, key)
    }
  }
  const wanted = new Set(names)
  for (const side of SIDES) {
    const missing = names.filter((name) => !sides[side].has(name))
    const strange = [...sides[side].keys()].filter((name) => !wanted.has(name))
    if (missing.length > 0 || strange.length > 0) {
      throw new Error(
        `the parts of the ${side} lack ${missing.length} of ${names.length} programs and hold ${strange.length} unknown ones: ${[...missing, ...strange].slice(0, 5).join(", ")}`
      )
    }
  }
  const sorted = [...names].sort()
  const moved = sorted.flatMap((name) => {
    const move = moveOf(sides.base.get(name), sides.head.get(name))
    return move === null ? [] : [{ name, ...move }]
  })
  const keys = Object.fromEntries(
    sorted.map((name) => {
      const { output, link, refusal } = sides.head.get(name)
      return [name, refusal === null ? { output, link, refusal } : { refusal }]
    })
  )
  return { programs: sorted.length, moved, keys }
}

/** The script: one side's slice, or with `--merge` the comparison the slices make. */
const main = async () => {
  const { values } = parseArgs({
    options: {
      side: { type: "string" },
      tree: { type: "string" },
      compiler: { type: "string" },
      slice: { type: "string" },
      merge: { type: "string" },
      out: { type: "string" },
    },
  })
  if (values.out === undefined) {
    throw new Error("--out <file> names no file")
  }
  const names = programsOf(new Tree(path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")))
  const write = (answer) => {
    fs.mkdirSync(path.dirname(values.out), { recursive: true })
    fs.writeFileSync(values.out, JSON.stringify(answer))
  }
  if (values.merge !== undefined) {
    const files = fs.readdirSync(values.merge).filter((name) => name.endsWith(".json"))
    const parts = files.map((name) => JSON.parse(fs.readFileSync(path.join(values.merge, name), "utf8")))
    const compared = mergeKeys(names, parts)
    write(compared)
    console.log(
      `output-key: ${compared.moved.length} of ${compared.programs} link programs moved or have no key`
    )
    return
  }
  const { side, tree, compiler, slice = "1/1" } = values
  const [, index, of] = (/^([1-9]\d*)\/([1-9]\d*)$/.exec(slice) ?? []).map(Number)
  if (!SIDES.includes(side) || tree === undefined || compiler === undefined || !(index <= of)) {
    throw new Error("wants --side base|head, --tree, --compiler and --slice <i>/<n>, or --merge")
  }
  const mine = sliceOf(names, index, of)
  write({ side, keys: await sideKeys({ tree, compiler }, mine) })
  console.log(`output-key: ${mine.length} of ${names.length} link programs of the ${side}`)
}

if (process.argv[1] !== undefined && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main().catch((error) => {
    console.error(`output-key: ${error.message}`)
    process.exitCode = 2
  })
}
