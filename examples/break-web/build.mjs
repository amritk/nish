// Builds the game behind the docs hero terminal into the directory the docs
// site serves at /break/:
//
//   node examples/break-web/build.mjs [--out docs/site/break] [--nish <compiler>] [--memory 32]
//   node examples/break-web/build.mjs --check
//
// <out>/game.wasm      game.ts (the terminal game's director and scenes, with
//                      nish/host/game, nish/raster and nish/synth), linked
//                      --profile wasm-host with memory fixed at --memory MiB
// <out>/game.mjs       its generated loader
// <out>/break.mjs      the page side, which docs/site/site.js imports on demand
// <out>/shell.mjs      what the hero terminal answers, with the compiler's own
//                      --help written in, less its version; site.js imports it
//                      on the terminal's first key
// <out>/version.mjs    the compiler's version, the one file a release changes:
//                      release-pr.yml writes it, with no build
// <out>/nish/          nish/page/game and the two files it imports, as they ship
// <out>/manifest.json  a hash of every input and of every served file but
//                      version.mjs
//
// The version is in version.mjs and nowhere else. An approved Release PR stays
// at one commit while main moves on, so a file that both it and a rebuild on
// main write is a merge conflict on the release.
//
// The compiler is asked as a user would see it, whoever builds: with
// NISH_AGENT=0 (no agent's section, so no path on this machine) and
// NO_COLOR.
//
// The output is committed, so the docs site needs no compiler. `--check`
// builds nothing: it hashes the inputs again and fails, naming each one that
// changed since the committed build, so a change to the game's code that
// forgot to rebuild is caught; the compiler's `--help` and `--version` are
// asked again, so a page that answers differently from the CLI is too; and
// every served file is hashed against the manifest, so an edited or
// half-written output is refused. A known limit: a compiler whose code
// generation changed is not caught, since --check compiles nothing; the
// committed module is then the older compiler's, until the next rebuild.
import { createHash } from "node:crypto"
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { helpAt } from "./shell.mjs"

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, "..", "..")
const fail = (message) => {
  process.stderr.write(`break-web: ${message}\n`)
  process.exit(1)
}
// The flags, and --check; anything else is refused, so a misspelt flag cannot
// quietly build with a default.
const FLAGS = ["--out", "--nish", "--memory"]
for (let i = 2; i < process.argv.length; i += 1) {
  const name = process.argv[i]
  if (FLAGS.includes(name)) {
    i += 1
  } else if (name !== "--check") {
    fail(`unknown argument ${name}; the flags are ${FLAGS.join(", ")} and --check`)
  }
}
const flag = (name, fallback) => {
  const at = process.argv.indexOf(name)
  if (at < 0) {
    return fallback
  }
  const value = process.argv[at + 1]
  if (value === undefined || value === "" || value.startsWith("--")) {
    fail(`${name} needs a value`)
  }
  return value
}

const named = flag("--nish", undefined)
const nish = named === undefined ? path.join(root, "build", "nish") : path.resolve(named)
const out = path.resolve(flag("--out", path.join(root, "docs", "site", "break")))
const memory = flag("--memory", "32")
const checking = process.argv.includes("--check")
const MANIFEST = "manifest.json"

// ---- the inputs -------------------------------------------------------------

/** The runtime files the page needs, as they ship in the package. */
const PAGE = [
  "page-game.mjs",
  "page-frame.mjs",
  "page-parts.mjs",
  "page-socket.mjs",
  "page-datagram.mjs",
  "page-fetch.mjs",
  "page-device.mjs",
  "page-save.mjs",
  "page-gfx-help.mjs",
  "page-gfx-advice.mjs",
  "page.mjs",
]

/** What a build serves: the module, its loader, the page and the shell, and PAGE under nish/. */
const SERVED = [
  "game.wasm",
  "game.mjs",
  "break.mjs",
  "shell.mjs",
  "version.mjs",
  ...PAGE.map((f) => `nish/${f}`),
]

/**
 * Every source the module is built from: game.ts and each file it imports,
 * followed through relative and `nish/…` (std/) specifiers. `nish:` modules
 * are the compiler's own, and no file here.
 */
const sources = () => {
  const seen = new Map()
  const visit = (file) => {
    if (seen.has(file)) {
      return
    }
    if (!fs.existsSync(file)) {
      fail(`${path.relative(root, file)} is imported but does not exist`)
    }
    const text = fs.readFileSync(file, "utf8")
    seen.set(file, text)
    for (const [, spec] of text.matchAll(/\bfrom\s+"([^"]+)"/g)) {
      if (spec.startsWith("nish/")) {
        visit(path.join(root, "std", `${spec.slice("nish/".length)}.ts`))
      } else if (spec.startsWith(".")) {
        visit(path.resolve(path.dirname(file), spec.endsWith(".ts") ? spec : `${spec}.ts`))
      }
    }
  }
  visit(path.join(here, "game.ts"))
  return seen
}

/** `file` as the manifest names it: relative to the repository, with forward slashes. */
const key = (file) => path.relative(root, file).split(path.sep).join("/")

/** The inputs, relative to the repository, each with its hash, in a stable order. */
const inputs = () => {
  const read = sources()
  const files = [
    ...read.keys(),
    path.join(here, "break.mjs"),
    path.join(here, "build.mjs"),
    path.join(here, "shell.mjs"),
    path.join(here, "version.mjs"),
    path.join(root, "runtime", "runtime-wasm.c"),
    path.join(root, "scripts", "build.sh"),
    path.join(root, "runtime", "wasm-memories.mjs"),
    ...PAGE.map((f) => path.join(root, "runtime", f)),
  ]
  const hashes = {}
  for (const file of files.sort((a, b) => (key(a) < key(b) ? -1 : 1))) {
    hashes[key(file)] = createHash("sha256")
      .update(read.get(file) ?? fs.readFileSync(file))
      .digest("hex")
  }
  return hashes
}

/**
 * The environment the compiler is asked in: as a person at a terminal sees
 * it, not an agent (whose help names this machine's docs/AI.md), and without
 * colour.
 */
const asked = () => {
  const env = { ...process.env, NISH_AGENT: "0" }
  for (const name of ["CLAUDECODE", "GEMINI_CLI", "FORCE_COLOR", "CLICOLOR_FORCE"]) {
    delete env[name]
  }
  return { ...env, NO_COLOR: "1" }
}

/** What the compiler prints on stdout for `option`, without its last newline. */
const ask = (option) => {
  const r = spawnSync(nish, [option], { encoding: "utf8", env: asked() })
  if (r.status !== 0) {
    fail(
      `${nish} ${option} failed: build the compiler (npm run build) or pass --nish\n${r.error?.message ?? ""}${r.stderr ?? ""}`
    )
  }
  return r.stdout.replace(/\n$/, "")
}

/**
 * The paths of the machine that builds: the repository, the working directory
 * and the home directory, less any so short (a root, a home of "/") that any
 * text would hold it.
 */
const LOCAL = [root, process.cwd(), os.homedir()].filter((p) => p.length > 1 && path.parse(p).root !== p)

/**
 * The start of a path on any machine, whoever built it: a home or temporary
 * directory on Linux or macOS, a Windows drive, or a file URL. --check runs on
 * another machine than the build, so LOCAL alone would miss the builder's.
 */
const ANY_PATH = /\/home\/|\/Users\/|\/root\/|\/tmp\/|\b[A-Za-z]:\\|file:\/\//

/** The first of LOCAL, docs/AI.md or ANY_PATH that `text` names; null when none. */
const localPath = (text) =>
  [...LOCAL, "docs/AI.md"].find((p) => text.includes(p)) ?? ANY_PATH.exec(text)?.[0] ?? null

/** The compiler's version, without the name `--version` puts before it. */
const askVersion = () => {
  const text = ask("--version")
  if (!/^nish \S+$/.test(text)) {
    fail(
      `${nish} --version printed ${JSON.stringify(text)}, not nish and a version; update shell.mjs to match`
    )
  }
  return text.slice("nish ".length)
}

/**
 * The compiler's `--help` as shell.mjs holds it: with a mark for `version` in
 * the title, and one for the wall under it. A page must not show or hash a path
 * on the machine that built it, and only version.mjs may hold the version.
 */
const askTemplate = (version) => {
  const text = ask("--help")
  if (localPath(text) !== null) {
    fail(`${nish} --help names ${localPath(text)} under NISH_AGENT=0; build.mjs must not publish it`)
  }
  const [title, , ...rest] = text.split("\n")
  const template = [title.replace(version, "{version}"), "{wall}", ...rest].join("\n")
  if (helpAt(template, version) !== text || template.includes(version)) {
    fail(
      `${nish} --help is not its title with the version in it once, its wall, and lines without the version: update helpAt in shell.mjs to match src/driver/cli-style.ts, so that a release still changes version.mjs alone`
    )
  }
  return template
}

/** The served module, loader and shell that name a path, each with the path. */
const leaks = () =>
  ["game.wasm", "game.mjs", "shell.mjs"]
    .map((name) => path.join(out, name))
    .filter((file) => fs.existsSync(file))
    .map((file) => [file, localPath(fs.readFileSync(file, "latin1"))])
    .filter(([, found]) => found !== null)
    .map(([file, found]) => `${path.relative(root, file)} (names ${found})`)

/** Every file under --out, relative to it, with "/" between its parts. */
const builtFiles = (dir = out, under = "") =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const name = `${under}${entry.name}`
    return entry.isDirectory() ? builtFiles(path.join(dir, entry.name), `${name}/`) : [name]
  })

const sha256 = (text) => createHash("sha256").update(text).digest("hex")

/** The compiler's two answers, as build.mjs writes them over the sources' empty ones. */
const templateLine = (text) => `const TEMPLATE = ${JSON.stringify(text)}`
const versionLine = (text) => `export const version = ${JSON.stringify(text)}`

/** The served files the manifest hashes: all but the one a release rewrites. */
const HASHED = SERVED.filter((name) => name !== "version.mjs")

/** Each hashed file's hash, in SERVED's order. */
const outputs = () =>
  Object.fromEntries(HASHED.map((name) => [name, sha256(fs.readFileSync(path.join(out, name)))]))

/**
 * `name`'s source with `line` over its empty one, `empty`: what is served, and
 * what --check holds the served copy to.
 */
const filled = (name, empty, line) => {
  const text = fs.readFileSync(path.join(here, name), "utf8")
  if (!text.includes(empty)) {
    fail(`${name} no longer holds ${empty}; update build.mjs to match`)
  }
  return text.replace(empty, () => line)
}
const shellText = (template) => filled("shell.mjs", templateLine(""), templateLine(template))
const versionText = (version) => filled("version.mjs", versionLine(""), versionLine(version))

/** The record --check compares: the compiler's help, the memory, and every input's hash. */
const manifest = (template) => ({
  help: sha256(template),
  memory,
  inputs: inputs(),
})

// ---- --check ----------------------------------------------------------------

if (checking) {
  const file = path.join(out, MANIFEST)
  if (!fs.existsSync(file)) {
    fail(`${path.relative(root, file)} is missing: run node examples/break-web/build.mjs`)
  }
  const was = JSON.parse(fs.readFileSync(file, "utf8"))
  const version = askVersion()
  const template = askTemplate(version)
  const now = manifest(template)
  const changed = []
  if (was.help !== now.help) {
    changed.push("the compiler's --help")
  }
  if (was.memory !== now.memory) {
    changed.push(`--memory (${was.memory} → ${now.memory})`)
  }
  for (const name of new Set([...Object.keys(was.inputs ?? {}), ...Object.keys(now.inputs)])) {
    if (was.inputs?.[name] !== now.inputs[name]) {
      let why = ""
      if (!(name in now.inputs)) {
        why = " (gone)"
      } else if (!(name in (was.inputs ?? {}))) {
        why = " (new)"
      }
      changed.push(`${name}${why}`)
    }
  }
  for (const name of SERVED) {
    const served = path.join(out, name)
    if (!fs.existsSync(served)) {
      changed.push(`${path.relative(root, served)} (missing from the build)`)
    } else if (HASHED.includes(name) && was.outputs?.[name] !== sha256(fs.readFileSync(served))) {
      changed.push(`${path.relative(root, served)} (not the file this build wrote)`)
    }
  }
  for (const name of builtFiles()) {
    if (name !== MANIFEST && !SERVED.includes(name)) {
      changed.push(`${path.relative(root, path.join(out, name))} (not a file this build writes)`)
    }
  }
  changed.push(...leaks())
  // The shell answers as the compiler does now, not only as it did when built.
  for (const [name, wanted, option] of [
    ["shell.mjs", shellText(template), "--help"],
    ["version.mjs", versionText(version), "--version"],
  ]) {
    const served = path.join(out, name)
    if (fs.existsSync(served) && fs.readFileSync(served, "utf8") !== wanted) {
      changed.push(`${path.relative(root, served)} (its ${option} is not the compiler's)`)
    }
  }
  if (changed.length > 0) {
    fail(
      `the committed build is stale; rebuild with node examples/break-web/build.mjs. Changed since it was built:\n  ${changed.join("\n  ")}`
    )
  }
  process.stdout.write(`break-web: ${path.relative(root, out) || out} is up to date\n`)
  process.exit(0)
}

// ---- the build --------------------------------------------------------------

// --out is emptied first, so it may only name a directory this script owns:
// not a root, not one holding this game, the repository or the working
// directory, and not one holding anything an earlier build did not write.
const inside = (dir, of) => {
  const rel = path.relative(dir, of)
  return rel === "" || !(rel.startsWith("..") || path.isAbsolute(rel))
}
if (path.dirname(out) === out || inside(out, here) || inside(out, process.cwd()) || inside(out, root)) {
  fail(`--out ${out} holds the game, the repository or the working directory; name a directory of its own`)
}
// The top-level names a build leaves, and those it writes and removes.
const written = new Set([
  ...SERVED.map((name) => name.split("/")[0]),
  "game.wasm.sites.json",
  "game.d.ts",
  "ll",
  MANIFEST,
])
if (fs.existsSync(out) && !fs.readdirSync(out).every((name) => written.has(name))) {
  fail(`--out ${out} holds files this build did not write; name a new directory`)
}

/**
 * Runs `cmd` in this directory; exits with its output when it fails. The page
 * links one memory whatever the caller's NISH_WASM_MEMORIES, so the committed
 * module does not move with it.
 */
const run = (cmd, args) => {
  const r = spawnSync(cmd, args, {
    cwd: here,
    encoding: "utf8",
    env: { ...process.env, NISH_WASM_MEMORIES: "1" },
  })
  if (r.status !== 0) {
    fail(`${cmd} ${args.join(" ")} failed\n${r.error?.message ?? ""}${r.stdout ?? ""}${r.stderr ?? ""}`)
  }
  return r.stdout
}

// The source imports nish/page/game from the runtime; the copy, from beside it.
const PAGE_FROM = '"../../runtime/page-game.mjs"'
// So does its nish/page/gfx-help.
const HELP_FROM = '"../../runtime/page-gfx-help.mjs"'
const page = fs.readFileSync(path.join(here, "break.mjs"), "utf8")
for (const from of [PAGE_FROM, HELP_FROM]) {
  if (!page.includes(from)) {
    fail(`break.mjs no longer imports ${from}; update build.mjs to match`)
  }
}

const nishVersion = askVersion()
const helpTemplate = askTemplate(nishVersion)
const answers = { "shell.mjs": shellText(helpTemplate), "version.mjs": versionText(nishVersion) }
const record = manifest(helpTemplate)
const ll = path.join(out, "ll")
// Every output goes first, so a failed step cannot leave an older one to be served.
fs.rmSync(out, { recursive: true, force: true })
fs.mkdirSync(ll, { recursive: true })
fs.mkdirSync(path.join(out, "nish"))

run(nish, [
  "game.ts",
  "--target",
  "wasm32",
  "--deterministic",
  "--emit-dts",
  path.join(out, "game.d.ts"),
  "-o",
  `${ll}/`,
])
const modules = fs
  .readdirSync(ll)
  .filter((f) => f.endsWith(".ll"))
  .map((f) => path.join(ll, f))
process.stdout.write(
  run("bash", [
    path.join(root, "scripts", "build.sh"),
    ...modules,
    path.join(root, "runtime", "runtime-wasm.c"),
    "-o",
    path.join(out, "game.wasm"),
    "--profile",
    "wasm-host",
    "--memory",
    memory,
  ])
)
// Only the module, its loader and the page are served.
for (const name of ["ll", "game.d.ts", "game.wasm.sites.json"]) {
  fs.rmSync(path.join(out, name), { recursive: true, force: true })
}
for (const file of PAGE) {
  fs.copyFileSync(path.join(root, "runtime", file), path.join(out, "nish", file))
}
fs.writeFileSync(
  path.join(out, "break.mjs"),
  page.replace(PAGE_FROM, '"./nish/page-game.mjs"').replace(HELP_FROM, '"./nish/page-gfx-help.mjs"')
)
for (const [name, text] of Object.entries(answers)) {
  fs.writeFileSync(path.join(out, name), text)
}
if (leaks().length > 0) {
  fail(
    `the build names a path of this machine; nothing it holds may be published:\n  ${leaks().join("\n  ")}`
  )
}
fs.writeFileSync(path.join(out, MANIFEST), `${JSON.stringify({ ...record, outputs: outputs() }, null, 2)}\n`)
process.stdout.write(`break-web: ${out}\n`)
