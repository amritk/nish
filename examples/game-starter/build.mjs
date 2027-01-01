// Builds the game in this directory into one directory a static server can serve:
//
//   node build.mjs [--out dist] [--nish <compiler>] [--memory 16] [--no-install]
//
// <out>/game.wasm   game.ts with nish/host/game, nish/raster and nish/synth,
//                   linked --profile wasm-host with memory fixed at --memory MiB
// <out>/game.mjs    its generated loader, which startGame finds beside the .wasm
// <out>/game.d.ts   the loader's typings
// <out>/nish/       nish/page/game and the files it imports, as they ship, and
//                   nish/page/gfx-help, which the page asks for with no WebGPU
// <out>/index.html  the page: one startGame call, and the help where it refuses
// <out>/manifest.webmanifest and its icons, from install/: what a phone's home
//                   screen shows for the game
// <out>/sw.js       the worker of install/sw.mjs, which keeps every file here and
//                   answers with no network, and <out>/register.mjs, which
//                   registers it; --no-install writes neither
//
// A game with C of its own names the files in its package.json's `nish.link`,
// and they are linked in. That needs a WASI sysroot (WASI_SYSROOT) and room for
// C's own stack and heap, which --memory 32 has and the default does not.
//
// The toolchain is the installed `nish` package (`npm install nish`): its
// scripts/build.sh and runtime/ link the module, and the `nish` command in
// node_modules/.bin (or on PATH) compiles it. Inside the nish repository the
// checkout is the package. `--nish` names the compiler instead.
import { spawnSync } from "node:child_process"
import { createHash } from "node:crypto"
import fs from "node:fs"
import { createRequire } from "node:module"
import path from "node:path"
import { fileURLToPath } from "node:url"

const here = path.dirname(fileURLToPath(import.meta.url))
const fail = (message) => {
  process.stderr.write(`game-starter: ${message}\n`)
  process.exit(1)
}
// The flags, each with one value, and the switch, which has none; anything
// else is refused, so a misspelt flag cannot quietly build into the default
// directory.
const FLAGS = ["--out", "--nish", "--memory"]
const NO_INSTALL = "--no-install"
const given = new Map()
let install = true
for (let i = 2; i < process.argv.length; i++) {
  const name = process.argv[i]
  if (name === NO_INSTALL) {
    install = false
    continue
  }
  if (!FLAGS.includes(name)) {
    fail(`unknown argument ${name}; the flags are ${[...FLAGS, NO_INSTALL].join(", ")}`)
  }
  i++
  const value = process.argv[i]
  if (value === undefined || value === "" || value.startsWith("--")) {
    fail(`${name} needs a value`)
  }
  given.set(name, value)
}
const flag = (name, fallback) => given.get(name) ?? fallback

/** The installed nish package's directory, found the way `import "nish"` would find it. */
const packageDir = () => {
  for (const from of [process.cwd(), here]) {
    try {
      return path.dirname(createRequire(path.join(from, "noop.js")).resolve("nish/package.json"))
    } catch {
      // Not installed there; try the next place.
    }
  }
  return fail("the nish package is not installed here: run `npm install nish`")
}
const pkg = packageDir()

/** The compiler: --nish, node_modules/.bin/nish above this directory, a checkout's build, or PATH. */
const compiler = () => {
  const named = flag("--nish", undefined)
  if (named !== undefined) {
    return path.resolve(named)
  }
  for (let dir = here; ; dir = path.dirname(dir)) {
    const bin = path.join(dir, "node_modules", ".bin", "nish")
    if (fs.existsSync(bin)) {
      return bin
    }
    if (path.dirname(dir) === dir) {
      break
    }
  }
  const checkout = path.join(pkg, "build", "nish")
  return fs.existsSync(checkout) ? checkout : "nish"
}
const nish = compiler()

const out = path.resolve(flag("--out", path.join(here, "dist")))
const memory = flag("--memory", "16")
const ll = path.join(out, "ll")

// --out is emptied first, so it may only name a directory this script owns:
// the game's own dist/, a directory that does not exist yet or is empty, or one
// an earlier build marked as its own. Never a root, nor one holding this game,
// the package or the working directory.
const MARKER = ".game-starter-build"
const inside = (dir, of) => {
  const rel = path.relative(dir, of)
  return rel === "" || !(rel.startsWith("..") || path.isAbsolute(rel))
}
if (path.dirname(out) === out || inside(out, here) || inside(out, process.cwd()) || inside(out, pkg)) {
  fail(`--out ${out} holds the game, the package or the working directory; name a directory of its own`)
}
if (fs.existsSync(out)) {
  if (!fs.statSync(out).isDirectory()) {
    fail(`--out ${out} is a file; name a directory`)
  }
  const owned = out === path.join(here, "dist") || fs.existsSync(path.join(out, MARKER))
  if (!owned && fs.readdirSync(out).length > 0) {
    fail(`--out ${out} holds files this build did not write; name a new or empty directory`)
  }
}

/** Runs `cmd` in this directory; exits with its output when it fails. */
const run = (cmd, args) => {
  const r = spawnSync(cmd, args, { cwd: here, encoding: "utf8" })
  if (r.status !== 0) {
    fail(`${cmd} ${args.join(" ")} failed\n${r.error?.message ?? ""}${r.stdout ?? ""}${r.stderr ?? ""}`)
  }
  return r.stdout
}

// Every output goes first, so a failed step cannot leave an older one to be served.
fs.rmSync(out, { recursive: true, force: true })
fs.mkdirSync(ll, { recursive: true })
fs.mkdirSync(path.join(out, "nish"))
fs.writeFileSync(
  path.join(out, MARKER),
  "written by examples/game-starter/build.mjs; --out may empty this directory\n"
)

// The page as this build serves it. One that still asked for a file the build left out would
// fail on every load, so a tag this cannot find is an error.
const extras = path.join(here, "install")
const WORKER = "sw.mjs"
const REGISTER = "register.mjs"
const REGISTER_TAG = /[ \t]*<script\b[^>]*\bsrc="\.\/register\.mjs"[^>]*><\/script>\n?/
const source = fs.readFileSync(path.join(here, "index.html"), "utf8")
const page = install ? source : source.replace(REGISTER_TAG, "")
if (!install && page.includes(REGISTER)) {
  fail(`--no-install cannot take ${REGISTER} out of index.html; remove what names it there by hand`)
}

// The two commands the guide's "Building" section shows: game.ts and each std
// module it imports to one .ll each (the loader is written beside the .d.ts),
// then a link with the wasm runtime. The link file carries the C files, objects
// and flags of the game's `nish.link` from one to the other; with none it is empty.
const linkFile = path.join(ll, "link.txt")
run(nish, [
  "game.ts",
  "--target",
  "wasm32",
  "--emit-dts",
  path.join(out, "game.d.ts"),
  "--emit-link",
  linkFile,
  "-o",
  `${ll}/`,
])
const modules = fs
  .readdirSync(ll)
  .filter((f) => f.endsWith(".ll"))
  .map((f) => path.join(ll, f))
process.stdout.write(
  run("bash", [
    path.join(pkg, "scripts", "build.sh"),
    ...modules,
    path.join(pkg, "runtime", "runtime-wasm.c"),
    "-o",
    path.join(out, "game.wasm"),
    "--profile",
    "wasm-host",
    "--memory",
    memory,
    "--link-file",
    linkFile,
  ])
)
fs.rmSync(ll, { recursive: true })

// The page: nish/page/game with its siblings, the help screen, and index.html.
for (const file of [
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
]) {
  fs.copyFileSync(path.join(pkg, "runtime", file), path.join(out, "nish", file))
}
fs.writeFileSync(path.join(out, "index.html"), page)

// What the home screen needs, and what keeps the game for when there is no network.
const left = install ? [WORKER] : [WORKER, REGISTER]
for (const name of fs.readdirSync(extras, { recursive: true })) {
  const from = path.join(extras, name)
  // Not fs.cpSync, which keeps a link a link: the build has to hold the file itself.
  if (!left.includes(name) && fs.statSync(from).isFile()) {
    fs.mkdirSync(path.dirname(path.join(out, name)), { recursive: true })
    fs.copyFileSync(from, path.join(out, name))
  }
}
if (install) {
  // Every file a page can ask for: not the typings, nor a dotfile (the marker is
  // one) or what a dot directory holds, which some hosts do not serve. The page is
  // "./", as a host may redirect index.html there, and a browser refuses to open a
  // page from a redirected answer.
  const files = fs
    .readdirSync(out, { recursive: true })
    .filter((name) => fs.statSync(path.join(out, name)).isFile())
    .map((name) => name.split(path.sep).join("/"))
    .filter((file) => !/(^|\/)\.|\.d\.ts$/.test(file))
    .sort()
  const worker = fs.readFileSync(path.join(extras, WORKER))
  const hash = createHash("sha256").update(worker)
  for (const file of files) {
    const bytes = fs.readFileSync(path.join(out, file))
    hash.update(`\n${file} ${bytes.length}\n`).update(bytes)
  }
  const list = files.map((file) =>
    file === "index.html" ? "./" : file.split("/").map(encodeURIComponent).join("/")
  )
  fs.writeFileSync(
    path.join(out, "sw.js"),
    `const BUILD = "${hash.digest("hex")}"\nconst FILES = ${JSON.stringify(list, null, 2)}\n${worker}`
  )
}
process.stdout.write(`game-starter: ${out}\n`)
