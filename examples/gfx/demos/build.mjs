// Builds the gfx demos gallery into demos/, which the Cloudflare Worker in
// wrangler.jsonc serves at demos.nishlang.com (docs/wp89-gfx.md §20, §23):
//
//   node examples/gfx/demos/build.mjs [--out demos] [--nish <compiler>]
//   node examples/gfx/demos/build.mjs --check
//
// <out>/<demo>.wasm    web/<demo>.ts, the demo's page entry, compiled
//                      --target wasm32 --deterministic and linked
//                      --profile wasm-host
// <out>/<demo>.mjs     its generated loader, which nish/page/gfx's startGfx
//                      loads from beside the module
// <out>/gallery.mjs    the page side, web/gallery.mjs, importing the copy of
//                      nish/page/gfx under nish/
// <out>/index.html     web/index.html with a card per demo, each showing its
//                      screenshot and stating its module's size raw and gzipped
// <out>/<demo>.html    the same page as the demo's own, which Cloudflare serves
//                      at /<demo>: its title, description and link preview
//                      name the demo, and gallery.mjs opens the demo its path
//                      names, so each demo has an address to share
// <out>/shots/         web/shots/<demo>.jpg, each demo as it draws, taken by
//                      shoot.mjs from a built gallery
// <out>/courtyard-sign.png  web/courtyard-sign.png, the picture file the
//                      courtyard loads as it runs, painted by
//                      tests/gfx-demos/sign.mjs
// <out>/LICENSE-roboto.txt  tests/fonts/LICENSE-roboto, the licence of the font
//                      the ballpark's module holds, which its card links
// <out>/_headers       web/_headers: the response headers Cloudflare
//                      sends, COOP and COEP among them
// <out>/coi-sw.js      web/coi-sw.js, for a host that sends no headers
// <out>/mark.svg       the Nish mark, docs/site/mark.svg, the page's icon
// <out>/nish/          nish/page/gfx and the file it imports, as they ship
// <out>/manifest.json  each demo's sizes and a hash of every input and every
//                      served file; not the compiler's version, which a
//                      release bumps without rebuilding the gallery
//
// Each demo's size line is printed as the page states it. The output is
// committed and generated: never edit it, rebuild. `--check` builds the whole
// gallery again into a temporary directory and fails, naming each file that
// differs from --out, is missing from it or is not one a build writes, so a
// change to a demo, to std/, to the runtime or to the compiler that forgot to
// rebuild is caught. The gzip sizes come from node:zlib at level 9, and the
// manifest records a hash of each gzip stream. Zlibs differ (macOS arm64's
// Node compresses the same module to a few hundred bytes less than Linux's),
// so where a module's bytes are the ones the manifest in --out records and
// only this zlib's stream differs, the build keeps the recorded gzip figure
// and says so on stderr: the page's figures move with the module, not with
// the machine that rebuilt it. A kept figure must be within 3% of this zlib's
// (Linux's and macOS's are within 1%), so a figure that matches no real
// stream is refused; within that band the recorded one is trusted, as no
// other zlib is at hand to check it against.
//
// The toolchain is not recorded: the modules are linked by scripts/build.sh
// with the clang and wasm-ld on PATH (CI's ubuntu-latest and macos-latest
// LLVM), and the check compares the bytes they write, so a toolchain that
// writes other bytes fails --check rather than being named in the manifest.
//
// The ray tracer (DEMOS' `threads`) runs its bands through
// nish:parallel: it is compiled and linked --threads (docs/wp89-gfx.md
// §21), which links runtime-parallel.c and runtime-cross.c on a shared
// memory. The page runs its pieces on a worker pool only when it is cross-
// origin isolated: _headers makes it so on Cloudflare, and where a
// host sends no headers web/coi-sw.js, a service worker scoped to the
// gallery, gives its responses the two that do.
import { createHash } from "node:crypto"
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"
import zlib from "node:zlib"
import { capAttribute, DEMOS, SHOT, sizeText } from "./gallery-list.mjs"

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, "..", "..", "..")
const web = path.join(here, "web")
const fail = (message) => {
  process.stderr.write(`gfx-demos: ${message}\n`)
  process.exit(1)
}
// The flags, and --check; anything else is refused, so a misspelt flag cannot
// quietly build with a default.
const FLAGS = ["--out", "--nish"]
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
const out = path.resolve(flag("--out", path.join(root, "demos")))
const checking = process.argv.includes("--check")
const MANIFEST = "manifest.json"

/** The runtime files the page needs, as they ship in the package. */
const PAGE = [
  "page-gfx.mjs",
  "page-gfx-advice.mjs",
  "page-gfx-audio.mjs",
  "page-gfx-help.mjs",
  "page-gfx-image.mjs",
  "page-gfx-input.mjs",
  "page-gfx-mesh.mjs",
  "page-gfx-picture.mjs",
  "page-gfx-screen.mjs",
  "page-gfx-sprite.mjs",
  "page-gfx-stream.mjs",
  "page-gfx-text.mjs",
  "page-datagram.mjs",
  "page-fetch.mjs",
  "page-device.mjs",
  "page-save.mjs",
  "page-parts.mjs",
  "page-socket.mjs",
  "page.mjs",
]

/** The files a build copies as they are: each served name, relative to --out, and its source. */
const COPIED = [
  ["coi-sw.js", path.join(web, "coi-sw.js")],
  ["_headers", path.join(web, "_headers")],
  ["mark.svg", path.join(root, "docs", "site", "mark.svg")],
  ["courtyard-sign.png", path.join(web, "courtyard-sign.png")],
  ["LICENSE-roboto.txt", path.join(root, "tests", "fonts", "LICENSE-roboto")],
  ...DEMOS.map(({ name }) => [`shots/${name}.jpg`, path.join(web, "shots", `${name}.jpg`)]),
]

/** Every file a build serves, relative to --out. */
const SERVED = [
  "index.html",
  ...DEMOS.map(({ name }) => `${name}.html`),
  "gallery.mjs",
  ...COPIED.map(([name]) => name),
  ...PAGE.map((f) => `nish/${f}`),
  ...DEMOS.flatMap(({ name }) => [`${name}.wasm`, `${name}.mjs`]),
]

/** `file` as the manifest names it: relative to the repository, with forward slashes. */
const key = (file) => path.relative(root, file).split(path.sep).join("/")

const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex")

/** The manifest an earlier build left in --out, or null. */
const recorded = (() => {
  try {
    return JSON.parse(fs.readFileSync(path.join(out, MANIFEST), "utf8"))
  } catch {
    return null
  }
})()

/**
 * The gzip figure of the module `name`, whose bytes are `bytes`: this zlib's,
 * or the recorded one where the module is the recorded one and only this
 * zlib's stream differs.
 */
const gzipOf = (name, bytes) => {
  const stream = zlib.gzipSync(bytes, { level: 9 })
  const mine = { gzip: stream.length, gzipSha256: sha256(stream) }
  const was = recorded?.demos?.find((d) => d.name === name)
  if (
    recorded?.outputs?.[`${name}.wasm`] !== sha256(bytes) ||
    !Number.isInteger(was?.gzip) ||
    typeof was?.gzipSha256 !== "string" ||
    was.gzipSha256 === mine.gzipSha256 ||
    Math.abs(was.gzip - mine.gzip) > mine.gzip * 0.03
  ) {
    return mine
  }
  process.stderr.write(
    `gfx-demos: ${name}: this zlib gzips the module to ${mine.gzip} B; keeping the recorded ${was.gzip} B\n`
  )
  return { gzip: was.gzip, gzipSha256: was.gzipSha256 }
}

/**
 * Every source the demos are built from: each web/<name>.ts and each file it
 * imports, followed through relative and `nish/…` (std/) specifiers. `nish:`
 * modules are the compiler's own and move with its version.
 */
const sources = () => {
  // WP101 S1b: the gfx page's own module has no std/ file: the compiler
  // holds its text in src/features/module-storage/page.ts, so that file is its source.
  const pageModules = path.join(root, "src", "features/module-storage/page.ts")
  const pageSpecifier = fs
    .readFileSync(pageModules, "utf8")
    .match(/export const PAGE_GFX_SPECIFIER: string = "([^"]+)"/)?.[1]
  if (pageSpecifier === undefined) {
    fail(`${key(pageModules)} names no PAGE_GFX_SPECIFIER`)
  }
  const seen = new Set()
  const visit = (file) => {
    if (seen.has(file)) {
      return
    }
    if (!fs.existsSync(file)) {
      fail(`${key(file)} is imported but does not exist`)
    }
    seen.add(file)
    const text = fs.readFileSync(file, "utf8")
    // `from "…"`, a side-effect `import "…"` and `import("…")`, in either quote.
    for (const [, , spec] of text.matchAll(/\b(?:from|import)\s*\(?\s*(["'])([^"']+)\1/g)) {
      if (spec === pageSpecifier) {
        visit(pageModules)
      } else if (spec.startsWith("nish/")) {
        visit(path.join(root, "std", `${spec.slice("nish/".length)}.ts`))
      } else if (spec.startsWith(".")) {
        visit(path.resolve(path.dirname(file), spec.endsWith(".ts") ? spec : `${spec}.ts`))
      }
    }
  }
  for (const { name } of DEMOS) {
    visit(path.join(web, `${name}.ts`))
  }
  return [...seen]
}

/** The inputs, relative to the repository, each with its hash, in a stable order. */
const inputs = () => {
  const missing = COPIED.filter(([, file]) => !fs.existsSync(file)).map(([, file]) => key(file))
  if (missing.length > 0) {
    fail(`missing ${missing.join(", ")}; screenshots come from node examples/gfx/demos/shoot.mjs`)
  }
  const files = [
    ...sources(),
    path.join(here, "build.mjs"),
    path.join(here, "gallery-list.mjs"),
    path.join(web, "gallery.mjs"),
    path.join(web, "index.html"),
    ...COPIED.map(([, file]) => file),
    path.join(root, "runtime", "runtime-wasm.c"),
    path.join(root, "runtime", "runtime-parallel.c"),
    path.join(root, "runtime", "runtime-cross.c"),
    path.join(root, "runtime", "nish.h"),
    path.join(root, "scripts", "build.sh"),
    path.join(root, "runtime", "wasm-memories.mjs"),
    ...PAGE.map((f) => path.join(root, "runtime", f)),
  ]
  const hashes = {}
  for (const file of files.sort((a, b) => (key(a) < key(b) ? -1 : 1))) {
    hashes[key(file)] = sha256(fs.readFileSync(file))
  }
  return hashes
}

/**
 * The environment the compiler runs in: a person's, not an agent's, with one
 * memory whatever the caller's NISH_WASM_MEMORIES.
 */
const env = (() => {
  const e = { ...process.env, NISH_AGENT: "0", NISH_WASM_OPT: "0", NISH_WASM_MEMORIES: "1" }
  for (const name of ["CLAUDECODE", "GEMINI_CLI"]) {
    delete e[name]
  }
  return e
})()

/** Runs `cmd` from the repository; exits with its output when it fails. */
const run = (cmd, args) => {
  const r = spawnSync(cmd, args, { cwd: root, encoding: "utf8", env })
  if (r.status !== 0) {
    fail(`${cmd} ${args.join(" ")} failed\n${r.error?.message ?? ""}${r.stdout ?? ""}${r.stderr ?? ""}`)
  }
  return r.stdout
}

/**
 * The paths of the machine that builds: the repository, the working directory
 * and the home directory, less any so short that any text would hold it.
 */
const LOCAL = [root, process.cwd(), os.homedir()].filter((p) => p.length > 1 && path.parse(p).root !== p)

/** The start of a path on any machine: a home or temporary directory, a Windows drive, or a file URL. */
const ANY_PATH = /\/home\/|\/Users\/|\/root\/|\/tmp\/|\b[A-Za-z]:\\|file:\/\//

/** The served files under `dir` that name a path of a machine, each with the path; not the screenshots, whose bytes are pixels. */
const leaks = (dir) =>
  SERVED.filter((name) => !name.endsWith(".jpg"))
    .map((name) => path.join(dir, name))
    .filter((file) => fs.existsSync(file))
    .map((file) => {
      const text = fs.readFileSync(file, "latin1")
      return [file, LOCAL.find((p) => text.includes(p)) ?? ANY_PATH.exec(text)?.[0] ?? null]
    })
    .filter(([, found]) => found !== null)
    .map(([file, found]) => `${path.basename(file)} (names ${found})`)

/** Every file under `dir`, relative to it, with "/" between its parts. */
const filesUnder = (dir, under = "") =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const name = `${under}${entry.name}`
    return entry.isDirectory() ? filesUnder(path.join(dir, entry.name), `${name}/`) : [name]
  })

// The source imports nish/page/gfx from the runtime; the copy, from beside it.
const PAGE_FROM = '"../../../../runtime/page-gfx.mjs"'
// So does its nish/page/gfx-help.
const HELP_FROM = '"../../../../runtime/page-gfx-help.mjs"'
// Where the template takes the cards.
const CARDS = "<!-- CARDS -->"

/** Where the gallery is deployed (wrangler.jsonc): a link preview's image needs a whole URL. */
const SITE = "https://demos.nishlang.com"
// The template's title and description, which a demo's page replaces.
const TITLE = "<title>Demos · Nish</title>"
const DESCRIPTION = /<meta name="description" content="[^"]*">/

/** `text` safe in an HTML attribute or element. */
const escaped = (text) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")

/**
 * The link preview of the page at `url`: its title, line and screenshot as
 * Open Graph and Twitter card tags.
 */
const preview = (url, title, line, shot) =>
  [
    `<link rel="canonical" href="${url}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:title" content="${escaped(title)}">`,
    `<meta property="og:description" content="${escaped(line)}">`,
    `<meta property="og:image" content="${SITE}/${shot}">`,
    `<meta property="og:image:width" content="${SHOT.width}">`,
    `<meta property="og:image:height" content="${SHOT.height}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
  ].join("\n")

/** The page `html`, the gallery's, as the demo `demo`'s own page. */
const demoPage = (html, { name, title, line }) =>
  html
    .replace(TITLE, () => `<title>${escaped(title)} · Demos · Nish</title>`)
    .replace(
      DESCRIPTION,
      () =>
        `<meta name="description" content="${escaped(line)}">\n${preview(`${SITE}/${name}`, `${title} · Nish`, line, `shots/${name}.jpg`)}`
    )

/** Where a demo's page entry is on GitHub. */
const SOURCE = "https://github.com/amritk/nish/blob/main/examples/gfx/demos/web"

/**
 * One demo's card: its screenshot, title, line and size, and the name
 * gallery.mjs starts, then a link to its source beside the button, and one to
 * the licence of the font a demo with a `fontLicense` hands its visitors.
 */
const card = ({ name, title, hue, line, threads, maxPixelRatio, fontLicense }, raw, gzip) =>
  [
    `<article class="tile" style="--hue: ${hue}">`,
    `<button class="card" type="button" data-demo="${name}"${capAttribute({ maxPixelRatio })}>`,
    `<span class="shot"><img src="shots/${name}.jpg" alt="" width="${SHOT.width}" height="${SHOT.height}" loading="lazy" decoding="async"><span class="play" aria-hidden="true"></span></span>`,
    `<h2>${title}</h2>`,
    `<p>${line}</p>`,
    `<span class="size" data-raw="${raw}" data-gzip="${gzip}">${sizeText(raw, gzip)}</span>`,
    ...(threads ? [`<span class="threads" data-threads="">wasm threads: shown when it runs</span>`] : []),
    "</button>",
    `<p class="tile-links"><a class="source" href="${SOURCE}/${name}.ts">${name}.ts</a>${fontLicense === undefined ? "" : `<a class="source" href="${fontLicense}">Font licence</a>`}<a class="share" href="${name}" title="This demo's own address, to share">/${name}</a></p>`,
    "</article>",
  ].join("\n")

/** Builds the whole gallery into the empty directory `dir`; returns each demo's sizes. */
const build = (dir) => {
  const gallery = fs.readFileSync(path.join(web, "gallery.mjs"), "utf8")
  for (const from of [PAGE_FROM, HELP_FROM]) {
    if (!gallery.includes(from)) {
      fail(`web/gallery.mjs no longer imports ${from}; update build.mjs to match`)
    }
  }
  const template = fs.readFileSync(path.join(web, "index.html"), "utf8")
  if (template.split(CARDS).length !== 2) {
    fail(`web/index.html must hold ${CARDS} once; update build.mjs to match`)
  }
  if (
    template.split(TITLE).length !== 2 ||
    (template.match(new RegExp(DESCRIPTION, "g")) ?? []).length !== 1
  ) {
    fail(`web/index.html must hold ${TITLE} and one description once; update build.mjs to match`)
  }
  // No compiler version: the release bump moves VERSION and rebuilds only
  // what its workflow names, so a version here would make every release's
  // --check fail. The served bytes are compared whole, so a compiler that
  // writes different bytes is caught without it.
  const record = { demos: [], inputs: inputs() }
  for (const demo of DEMOS) {
    const ll = path.join(dir, `ll-${demo.name}`)
    fs.mkdirSync(ll)
    run(nish, [
      key(path.join(web, `${demo.name}.ts`)),
      "--target",
      "wasm32",
      "--deterministic",
      ...(demo.threads ? ["--threads"] : []),
      "--emit-dts",
      path.join(dir, `${demo.name}.d.ts`),
      "-o",
      `${ll}/`,
    ])
    // Linked in the order of their bytes' hashes, not their names: a std
    // module's file name carries the checkout's path (Users_runner_... on
    // macOS, home_runner_... on Linux), and the link order is the module's
    // layout, so a name order gave each checkout path its own bytes.
    const modules = fs
      .readdirSync(ll)
      .filter((f) => f.endsWith(".ll"))
      .map((f) => path.join(ll, f))
      .map((file) => [sha256(fs.readFileSync(file)), file])
      .sort(([a], [b]) => Number(a > b) - Number(a < b))
      .map(([, file]) => file)
    const wasm = path.join(dir, `${demo.name}.wasm`)
    run("bash", [
      path.join(root, "scripts", "build.sh"),
      ...modules,
      path.join(root, "runtime", "runtime-wasm.c"),
      "-o",
      wasm,
      "--profile",
      "wasm-host",
      ...(demo.threads ? ["--threads"] : []),
    ])
    // Only the module and its loader are served.
    for (const name of [`ll-${demo.name}`, `${demo.name}.d.ts`, `${demo.name}.wasm.sites.json`]) {
      fs.rmSync(path.join(dir, name), { recursive: true, force: true })
    }
    const bytes = fs.readFileSync(wasm)
    record.demos.push({
      name: demo.name,
      raw: bytes.length,
      ...gzipOf(demo.name, bytes),
    })
  }
  fs.mkdirSync(path.join(dir, "nish"))
  for (const file of PAGE) {
    fs.copyFileSync(path.join(root, "runtime", file), path.join(dir, "nish", file))
  }
  fs.writeFileSync(
    path.join(dir, "gallery.mjs"),
    gallery.replace(PAGE_FROM, '"./nish/page-gfx.mjs"').replace(HELP_FROM, '"./nish/page-gfx-help.mjs"')
  )
  fs.mkdirSync(path.join(dir, "shots"))
  for (const [name, file] of COPIED) {
    fs.copyFileSync(file, path.join(dir, name))
  }
  const cards = DEMOS.map((demo, i) => card(demo, record.demos[i].raw, record.demos[i].gzip)).join("\n")
  const page = template.replace(CARDS, () => cards)
  // The gallery's own preview shows its first demo's screenshot.
  const shown = `shots/${DEMOS[0].name}.jpg`
  fs.writeFileSync(
    path.join(dir, "index.html"),
    page.replace(
      DESCRIPTION,
      (tag) => `${tag}\n${preview(`${SITE}/`, "Demos · Nish", /content="([^"]*)"/.exec(tag)[1], shown)}`
    )
  )
  for (const demo of DEMOS) {
    fs.writeFileSync(path.join(dir, `${demo.name}.html`), demoPage(page, demo))
  }
  record.outputs = Object.fromEntries(
    SERVED.map((name) => [name, sha256(fs.readFileSync(path.join(dir, name)))])
  )
  fs.writeFileSync(path.join(dir, MANIFEST), `${JSON.stringify(record, null, 2)}\n`)
  const leaked = leaks(dir)
  if (leaked.length > 0) {
    fail(
      `the build names a path of this machine; nothing it holds may be published:\n  ${leaked.join("\n  ")}`
    )
  }
  return record.demos
}

/** Prints each demo's size line, as the page states it. */
const report = (built) => {
  for (const { name, raw, gzip } of built) {
    process.stdout.write(`gfx-demos: ${name}: ${sizeText(raw, gzip)}\n`)
  }
}

// ---- --check ----------------------------------------------------------------

/**
 * Where the module at `was` and the one at `now` differ, for the stale
 * message: each section whose bytes differ, how many of them, and the first
 * differing offset with the bytes around it on both sides; or both section
 * layouts, where they are not the same.
 */
const wasmDiff = (was, now) => {
  const a = fs.readFileSync(was)
  const b = fs.readFileSync(now)
  const sections = (bytes) => {
    const found = []
    let p = 8
    const leb = () => {
      let value = 0
      let shift = 0
      let byte
      do {
        byte = bytes[p++]
        value += (byte & 127) * 2 ** shift
        shift += 7
      } while (byte & 128 && p < bytes.length)
      return value
    }
    while (p < bytes.length) {
      const id = bytes[p++]
      const size = leb()
      found.push({ id, start: p, size })
      p += size
    }
    return found
  }
  const sa = sections(a)
  const sb = sections(b)
  if (sa.length !== sb.length || sa.some((s, i) => s.id !== sb[i].id || s.size !== sb[i].size)) {
    return `: sections ${sa.map((s) => `${s.id}/${s.size}`).join(" ")} against ${sb.map((s) => `${s.id}/${s.size}`).join(" ")}`
  }
  const parts = []
  for (const s of sa) {
    let count = 0
    let first = -1
    for (let i = s.start; i < s.start + s.size; i++) {
      if (a[i] !== b[i]) {
        count++
        if (first < 0) {
          first = i
        }
      }
    }
    if (count > 0) {
      const around = (bytes) =>
        bytes.subarray(Math.max(s.start, first - 8), Math.min(s.start + s.size, first + 24)).toString("hex")
      parts.push(
        `section ${s.id}: ${count} of ${s.size} bytes, first at ${first} (${around(a)} against ${around(b)})`
      )
    }
  }
  return parts.length > 0 ? `; ${parts.join("; ")}` : ""
}

if (checking) {
  if (!fs.existsSync(path.join(out, MANIFEST))) {
    fail(`${key(path.join(out, MANIFEST))} is missing: run node examples/gfx/demos/build.mjs`)
  }
  const fresh = fs.mkdtempSync(path.join(os.tmpdir(), "gfx-demos-"))
  try {
    const demos = build(fresh)
    report(demos)
    const want = new Set(filesUnder(fresh))
    const have = new Set(filesUnder(out))
    const changed = []
    for (const name of [...new Set([...want, ...have])].sort()) {
      if (!have.has(name)) {
        changed.push(`${name} (missing from ${key(out)})`)
      } else if (!want.has(name)) {
        changed.push(`${name} (not a file this build writes)`)
      } else if (!fs.readFileSync(path.join(out, name)).equals(fs.readFileSync(path.join(fresh, name)))) {
        const where = name.endsWith(".wasm") ? wasmDiff(path.join(out, name), path.join(fresh, name)) : ""
        changed.push(`${name} (not the file this build writes${where})`)
      }
    }
    changed.push(...leaks(out))
    if (changed.length > 0) {
      fail(
        `${key(out)} is stale; rebuild with node examples/gfx/demos/build.mjs. Differs from a fresh build:\n  ${changed.join("\n  ")}`
      )
    }
  } finally {
    fs.rmSync(fresh, { recursive: true, force: true })
  }
  process.stdout.write(`gfx-demos: ${key(out) || out} is up to date\n`)
  process.exit(0)
}

// ---- the build --------------------------------------------------------------

// --out is replaced whole, so it may only name a directory this script owns:
// not a root, not one holding the demos, the repository or the working
// directory, and not one holding anything an earlier build did not write.
const inside = (dir, of) => {
  const rel = path.relative(dir, of)
  return rel === "" || !(rel.startsWith("..") || path.isAbsolute(rel))
}
if (path.dirname(out) === out || inside(out, here) || inside(out, process.cwd()) || inside(out, root)) {
  fail(`--out ${out} holds the demos, the repository or the working directory; name a directory of its own`)
}
const written = new Set([...SERVED.map((name) => name.split("/")[0]), MANIFEST])
if (fs.existsSync(out) && !fs.readdirSync(out).every((name) => written.has(name))) {
  fail(`--out ${out} holds files this build did not write; name a new directory`)
}
// The gallery is built beside --out and moved over it, so a failed build
// leaves the last one served whole.
fs.mkdirSync(path.dirname(out), { recursive: true })
const staged = fs.mkdtempSync(path.join(path.dirname(out), ".gfx-demos-"))
const demos = build(staged)
// mkdtemp makes a directory only its owner may read; the served one is anyone's.
fs.chmodSync(staged, 0o755)
fs.rmSync(out, { recursive: true, force: true })
fs.renameSync(staged, out)
report(demos)
