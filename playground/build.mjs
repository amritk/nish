// Writes `playground/dist/`, everything `pipeline.mjs` reads besides the
// toolchain itself:
//
//   nish.wasm          the compiler, built from src/compile.ts as web/README.md builds it
//   std/**             the library, every file web/modules.mjs may ask for
//   runtime/*.o        runtime/runtime.c and its halves, compiled to wasm32-wasi
//   lib/*              wasi-libc's crt1-command.o and libc.a, and compiler-rt's builtins
//   manifest.json      the runtime objects and libraries, in link order
//   index.html, *.css  the page, with xterm.js's stylesheet as xterm.css
//   page.js            page/main.mjs bundled with CodeMirror and xterm.js
//   build-worker.js    worker/build.mjs bundled: compiles and links on Run
//   run-worker.js      worker/run.mjs bundled: runs one linked program
//   check-worker.js    worker/check.mjs bundled: checks a program as it is typed
//   yowasp/*           @yowasp/clang's files, loaded by build-worker.js on the first Run;
//                      one over FILE_LIMIT is <name>.gz, which that worker inflates
//   phone-test/**      the phone test page (phone-test/README.md): main.ts compiled
//                      with its loader, page.mjs bundled as page.js, and the font
//   licenses/**        the licence text of everything above, and index.html, which lists them
//   _headers           the response headers Cloudflare sends, and --serve too
//   404.html           what Cloudflare answers a missing path with (wrangler.jsonc)
//
//   node playground/build.mjs            build dist/
//   node playground/build.mjs --check    rebuild into a temporary directory and
//                                        fail on any file that differs from dist/
//   --out <dir>                          build, or check, <dir> in place of dist/
//   --nish <path>                        the compiler that builds nish.wasm
//                                        (default build/nish; the suite passes
//                                        its stage1, build/nish-test)
//   node playground/build.mjs --version  print the cache name a page built into
//                                        dist/ (or --out) uses, from the files there
//   node playground/build.mjs --serve    serve dist/ (or --out) on 127.0.0.1,
//                                        cross-origin isolated as the page needs;
//                                        --port <n> picks the port (default
//                                        8098, 0 for any), printed once listening
//
// The runtime's C is compiled by the host's clang, not YoWASP's: YoWASP ships
// no wasi-libc headers, and the objects are the same for every program, so a
// page downloads them rather than compiling them. They take the flags a
// program's IR takes (`COMPILE_FLAGS`), which are `nish --profile wasi`'s.
//
// Needs build/nish (npm run build) or --nish, clang and a WASI sysroot: WASI_SYSROOT,
// or one of the places scripts/build.sh looks; and the page's packages
// (npm ci --prefix playground), for esbuild and YoWASP. scripts/build.sh links the
// phone test page, so wasm-ld too.

import { execFileSync } from "node:child_process"
import { createHash } from "node:crypto"
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs"
import { createRequire } from "node:module"
import { tmpdir } from "node:os"
import { dirname, join, relative } from "node:path"
import { fileURLToPath } from "node:url"
import { gzipSync } from "node:zlib"
import { servedHeaders } from "../examples/gfx/demos/headers.mjs"
import { COMPILE_FLAGS, MANIFEST } from "./pipeline.mjs"

const here = dirname(fileURLToPath(import.meta.url))
const root = dirname(here)
const CC = process.env.CC || "clang"

const fail = (message) => {
  console.error(`playground/build.mjs: ${message}`)
  process.exit(1)
}

let checking = false
let versioning = false
let serving = false
let port = 8098
let dist = join(here, "dist")
let nish = join(root, "build", "nish")
const argv = process.argv.slice(2)
while (argv.length > 0) {
  const name = argv.shift()
  if (name === "--check") {
    checking = true
  } else if (name === "--version") {
    versioning = true
  } else if (name === "--serve") {
    serving = true
  } else if (name === "--port" && /^\d+$/.test(argv[0] ?? "")) {
    port = Number(argv.shift())
  } else if ((name === "--out" || name === "--nish") && argv.length > 0) {
    const value = argv.shift()
    if (name === "--out") {
      dist = value
    } else {
      nish = value
    }
  } else {
    fail(
      `unknown argument ${name}; the flags are --check, --version, --serve, --port <n>, --out <dir> and --nish <path>`
    )
  }
}

/** The sysroot scripts/build.sh's wasi profile would take. */
const findSysroot = () => {
  const candidates = [
    process.env.WASI_SYSROOT,
    "/usr/lib/wasi-sysroot",
    "/opt/wasi-sdk/share/wasi-sysroot",
    "/usr/share/wasi-sysroot",
  ]
  const found = candidates.find((dir) => dir && existsSync(join(dir, "lib", "wasm32-wasi", "libc.a")))
  if (!found) {
    fail(
      "no WASI sysroot with lib/wasm32-wasi/libc.a; install wasi-libc and set WASI_SYSROOT (docs/INSTALL.md)"
    )
  }
  return found
}

/** compiler-rt's wasm32 builtins, where scripts/build.sh looks for them. */
const findBuiltins = (sysroot) => {
  const resourceDir = execFileSync(CC, ["-print-resource-dir"], { encoding: "utf8", timeout: 60_000 }).trim()
  const candidates = [
    join(resourceDir, "lib", "wasi", "libclang_rt.builtins-wasm32.a"),
    process.env.WASI_BUILTINS,
    join(sysroot, "lib", "wasm32-wasi", "libclang_rt.builtins-wasm32.a"),
    join(sysroot, "lib", "libclang_rt.builtins-wasm32.a"),
  ]
  const found = candidates.find((file) => file && existsSync(file))
  if (!found) {
    fail("no libclang_rt.builtins-wasm32.a; install libclang-rt-<ver>-dev-wasm32 or set WASI_BUILTINS")
  }
  return found
}

/**
 * runtime.c and its halves, in the order scripts/build.sh links them: its
 * first `halves="..."` line is the list for every target but Windows.
 */
const runtimeSources = () => {
  const script = readFileSync(join(root, "scripts", "build.sh"), "utf8")
  const match = /^halves="([^"]+)"$/m.exec(script)
  if (!match) {
    fail('scripts/build.sh has no halves="..." line to read the runtime from')
  }
  return ["runtime.c", ...match[1].split(" ")]
}

/** Every file under `dir`, as paths relative to it, sorted. */
const walk = (dir) =>
  readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => relative(dir, join(entry.parentPath, entry.name)))
    .sort()

const build = (out) => {
  const sysroot = findSysroot()
  if (!existsSync(nish)) {
    fail(`${relative(root, nish)} is missing; run npm run build`)
  }
  mkdirSync(out, { recursive: true })
  execFileSync(
    nish,
    [
      join(root, "src", "compile.ts"),
      "--link",
      join(out, "nish.wasm"),
      "--profile",
      "wasi",
      "--allow-panics",
    ],
    {
      cwd: root,
      stdio: ["ignore", "ignore", "pipe"],
      maxBuffer: 64 << 20,
      // The whole compiler at -Oz, inside the 900 s tests/run.js gives the build.
      timeout: 600_000,
      env: { ...process.env, WASI_SYSROOT: sysroot },
    }
  )
  // The link leaves each module's IR beside the output; a page needs only the module.
  rmSync(join(out, "nish.wasm.modules"), { recursive: true, force: true })

  // web/modules.mjs resolves `nish/<name>` to std/<name>.ts and follows a
  // library module's relative imports, so the whole tree is reachable.
  const stdDir = join(root, "std")
  for (const file of walk(stdDir).filter((name) => name.endsWith(".ts"))) {
    mkdirSync(dirname(join(out, "std", file)), { recursive: true })
    copyFileSync(join(stdDir, file), join(out, "std", file))
  }

  mkdirSync(join(out, "runtime"))
  const runtime = runtimeSources().map((source) => {
    const object = `runtime/${source.replace(/\.c$/, ".o")}`
    execFileSync(
      CC,
      [
        ...COMPILE_FLAGS,
        `--sysroot=${sysroot}`,
        "-c",
        join(root, "runtime", source),
        "-o",
        join(out, object),
      ],
      {
        stdio: ["ignore", "inherit", "inherit"],
        timeout: 120_000,
      }
    )
    return object
  })

  mkdirSync(join(out, "lib"))
  const libs = [
    join(sysroot, "lib", "wasm32-wasi", "crt1-command.o"),
    join(sysroot, "lib", "wasm32-wasi", "libc.a"),
    findBuiltins(sysroot),
  ].map((file) => {
    const name = `lib/${file.slice(file.lastIndexOf("/") + 1)}`
    copyFileSync(file, join(out, name))
    return name
  })

  writeFileSync(join(out, MANIFEST), `${JSON.stringify({ runtime, libs }, null, 2)}\n`)
  page(out)
}

/** The top-level files and folders of an output a Run downloads: everything but the page itself and YoWASP. */
const DOWNLOADED = ["nish.wasm", MANIFEST, "std/", "runtime/", "lib/"]

/**
 * The cache name for the files in `out`: a hash of every file a Run downloads,
 * by path and content, and of YoWASP's package.json. A page built from another
 * compiler, library, runtime or sysroot gets another name, so it never reads
 * this one's cached files.
 */
const assetVersion = (out) => {
  const version = createHash("sha256")
  const files = walk(out).filter((file) =>
    DOWNLOADED.some((name) => (name.endsWith("/") ? file.startsWith(name) : file === name))
  )
  for (const file of files) {
    const bytes = readFileSync(join(out, file))
    version.update(`${file}\0${bytes.length}\0`)
    version.update(bytes)
  }
  version.update(readFileSync(join(here, "node_modules", "@yowasp", "clang", "package.json")))
  return version.digest("hex").slice(0, 16)
}

/** A package of playground/node_modules, or a failure that says how to install it. */
const load = (name) => {
  try {
    return createRequire(join(here, "package.json"))(name)
  } catch {
    return fail(`${name} is not installed; run npm ci --prefix playground`)
  }
}

/** The examples menu, hello first and the rest by name. */
const examples = () =>
  readdirSync(join(here, "examples"))
    .filter((name) => name.endsWith(".ts"))
    .sort()
    .sort((a, b) => (b === "hello.ts") - (a === "hello.ts"))
    .map((name) => ({ name, source: readFileSync(join(here, "examples", name), "utf8") }))

/** The largest file a Cloudflare Worker serves as an asset, in bytes. */
const FILE_LIMIT = 25 * 1024 * 1024

/** The packages `paths` lead into, by the last `node_modules/` in each, sorted. */
const packagesIn = (paths) =>
  [
    ...new Set(
      paths.flatMap((path) => /.*(?:^|\/)node_modules\/((?:@[^/]+\/)?[^/]+)\//.exec(path)?.[1] ?? [])
    ),
  ].sort()

/** Library modules that carry their data's licence in their own header, and ship whole. */
const SELF_LICENSED = ["std/case.ts", "std/collate.ts", "std/regex.ts"]

/**
 * `licenses/`: the text of every licence the site's files are under, and a
 * list of them. `bundled` is the packages the page's bundles read or copy from;
 * the ones inside YoWASP's own bundle are read from the path comments its
 * bundler left. `playground/licenses/` is served as it is laid out, and holds
 * `npm/<name>.txt` for a package that carries no text; one with neither fails
 * the build.
 */
const licenses = (out, bundled) => {
  const yowasp = readFileSync(join(here, "node_modules", "@yowasp", "clang", "gen", "bundle.js"), "utf8")
  const nested = packagesIn(yowasp.match(/(?<=^\/\/ )node_modules\/.*$/gm) ?? [])
  if (nested.length === 0) {
    fail("@yowasp/clang's bundle.js no longer names the packages in it, so their licences are unknown")
  }
  const packages = [...new Set([...bundled, "@yowasp/clang", ...nested])].sort()
  const texts = [
    ["nish.txt", join(root, "LICENSE")],
    ["fonts/LICENSE-jetbrains-mono.txt", join(here, "fonts", "LICENSE-jetbrains-mono")],
    ...walk(join(here, "licenses")).map((file) => [file, join(here, "licenses", file)]),
  ]
  for (const name of packages) {
    const to = `npm/${name}.txt`
    const file =
      name === "@yowasp/clang"
        ? join(here, "llvm", "LICENSE-yowasp-clang.txt")
        : join(here, "node_modules", name, "LICENSE")
    if (existsSync(file)) {
      texts.push([to, file])
    } else if (!texts.some(([served]) => served === to)) {
      fail(`${name} is shipped, but has no LICENSE; add its text as playground/licenses/${to}`)
    }
  }
  for (const dir of ["runtime", "std"]) {
    for (const file of walk(join(root, dir)).filter((name) => /(?:^|\/)LICENSE-[^/]+$/.test(name))) {
      texts.push([`${dir}/${file}.txt`, join(root, dir, file)])
    }
  }
  for (const [to, from] of texts) {
    mkdirSync(dirname(join(out, "licenses", to)), { recursive: true })
    copyFileSync(from, join(out, "licenses", to))
  }
  const links = [
    ...texts.map(([to]) => [`./${to}`, to]),
    ...SELF_LICENSED.map((file) => [`../${file}`, `${file} (in its header)`]),
  ]
  writeFileSync(
    join(out, "licenses", "index.html"),
    `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Licences · nish Playground</title>
  </head>
  <body>
    <h1>Licences</h1>
    <p>
      The playground is nish and the third-party code below. <code>npm/</code> is the page's packages,
      <code>fonts/</code> the phone test page's font, <code>std/</code> and <code>runtime/</code> the code nish's library and runtime are derived from, and
      <code>toolchain/</code> clang, wasm-ld, libc++, compiler-rt, wasi-libc and musl.
    </p>
    <ul>
${links.map(([href, text]) => `      <li><a href="${href}">${text}</a></li>`).join("\n")}
    </ul>
  </body>
</html>
`
  )
}

/** The commit the checkout is at, for the phone test page to print. */
const commit = () => {
  try {
    return execFileSync("git", ["rev-parse", "HEAD"], {
      cwd: root,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
      timeout: 30_000,
    }).trim()
  } catch {
    // A copy of the sources without their repository.
    return "unknown"
  }
}

/** `phone-test/`: its program as wasm with the loader beside it, its script bundled with the runner's, and its font. */
const phoneTest = (out) => {
  const from = join(here, "phone-test")
  const to = join(out, "phone-test")
  mkdirSync(to)
  const work = mkdtempSync(join(tmpdir(), "nish-phone-test-"))
  // The page has one memory, and no wasm-opt, so every machine writes the same bytes.
  const options = {
    cwd: root,
    stdio: ["ignore", "ignore", "pipe"],
    maxBuffer: 64 << 20,
    timeout: 300_000,
    env: { ...process.env, NISH_WASM_MEMORIES: "1", NISH_WASM_OPT: "0" },
  }
  try {
    const ir = join(work, "ll")
    mkdirSync(ir)
    const types = join(work, "main.d.ts")
    const wasm = join(work, "main.wasm")
    execFileSync(
      nish,
      [
        relative(root, join(from, "main.ts")),
        ...["--target", "wasm32", "--deterministic", "--allow-panics", "--emit-dts", types, "-o", `${ir}/`],
      ],
      options
    )
    const units = walk(ir).map((file) => join(ir, file))
    execFileSync(
      "bash",
      [
        join(root, "scripts", "build.sh"),
        ...units,
        join(root, "runtime", "runtime-wasm.c"),
        ...["-o", wasm, "--profile", "wasm-host"],
      ],
      options
    )
    copyFileSync(wasm, join(to, "main.wasm"))
    copyFileSync(join(work, "main.mjs"), join(to, "main.mjs"))
  } finally {
    rmSync(work, { recursive: true, force: true })
  }
  load("esbuild").buildSync({
    entryPoints: [join(from, "page.mjs")],
    outdir: to,
    bundle: true,
    // The runner loads the parts of itself that a page may not need.
    splitting: true,
    chunkNames: "chunks/[name]-[hash]",
    format: "esm",
    platform: "browser",
    target: "es2022",
    minify: true,
    legalComments: "none",
    define: { PHONE_TEST_COMMIT: JSON.stringify(commit()) },
    logLevel: "error",
  })
  for (const file of ["index.html", "style.css"]) {
    copyFileSync(join(from, file), join(to, file))
  }
  copyFileSync(join(here, "fonts", "mono-subset.ttf"), join(to, "mono-subset.ttf"))
}

/**
 * The page: its HTML and CSS, the bundles, YoWASP's files, the licences, and
 * what the host reads. The build and check workers' cache name is `assetVersion` of the files already
 * in `out`, and the build worker is told which of YoWASP's files are shipped gzipped.
 */
const page = (out) => {
  const esbuild = load("esbuild")
  const yowasp = join(here, "node_modules", "@yowasp", "clang", "gen")
  mkdirSync(join(out, "yowasp"))
  const gzipped = []
  for (const file of readdirSync(yowasp)) {
    const from = join(yowasp, file)
    if (statSync(from).size > FILE_LIMIT) {
      writeFileSync(join(out, "yowasp", `${file}.gz`), gzipSync(readFileSync(from), { level: 9 }))
      gzipped.push(`yowasp/${file}`)
    } else {
      copyFileSync(from, join(out, "yowasp", file))
    }
  }
  const define = {
    PLAYGROUND_VERSION: JSON.stringify(assetVersion(out)),
    PLAYGROUND_EXAMPLES: JSON.stringify(examples()),
    PLAYGROUND_GZIPPED: JSON.stringify(gzipped),
  }
  const inputs = []
  for (const [entry, output] of [
    ["page/main.mjs", "page.js"],
    ["worker/build.mjs", "build-worker.js"],
    ["worker/run.mjs", "run-worker.js"],
    ["worker/check.mjs", "check-worker.js"],
  ]) {
    const { metafile } = esbuild.buildSync({
      entryPoints: [join(here, entry)],
      outfile: join(out, output),
      bundle: true,
      format: "esm",
      platform: "browser",
      target: "es2022",
      minify: true,
      legalComments: "none",
      // web/worker.mjs imports node:worker_threads only when it runs under Node.
      external: ["node:*"],
      define,
      logLevel: "error",
      metafile: true,
    })
    inputs.push(...Object.keys(metafile.inputs))
  }
  copyFileSync(join(here, "index.html"), join(out, "index.html"))
  copyFileSync(join(here, "playground.css"), join(out, "playground.css"))
  copyFileSync(join(here, "node_modules", "@xterm", "xterm", "css", "xterm.css"), join(out, "xterm.css"))
  licenses(out, packagesIn([...inputs, "node_modules/@xterm/xterm/css/xterm.css"]))
  phoneTest(out)
  copyFileSync(join(here, "_headers"), join(out, "_headers"))
  copyFileSync(join(here, "404.html"), join(out, "404.html"))
}

/** What each extension the page loads is served as; a module needs its type, and wasm streaming needs application/wasm. */
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".wasm": "application/wasm",
  ".ts": "text/plain; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".ttf": "font/ttf",
}

/**
 * Serve `dir` as the deployed site is: with the headers its `_headers` gives
 * each path, COOP and COEP among them, so the page has SharedArrayBuffer for
 * stdin. Only files under `dir` are answered; a path that leaves it is a 404.
 */
const serve = async (dir) => {
  const { createServer } = await import("node:http")
  const { extname, resolve, sep } = await import("node:path")
  const base = resolve(dir)
  const headersOf = servedHeaders(join(base, "_headers"))
  const server = createServer((request, response) => {
    let file = ""
    let body = null
    try {
      const path = decodeURIComponent(new URL(request.url, "http://localhost").pathname)
      file = resolve(base, `.${path.endsWith("/") ? `${path}index.html` : path}`)
      body = file.startsWith(base + sep) ? readFileSync(file) : null
    } catch {
      body = null
    }
    for (const [name, value] of Object.entries(headersOf(request.url.split("?")[0]))) {
      response.setHeader(name, value)
    }
    if (body === null) {
      response.writeHead(404, { "Content-Type": "text/plain" }).end("not found\n")
      return
    }
    response.writeHead(200, { "Content-Type": TYPES[extname(file)] ?? "application/octet-stream" }).end(body)
  })
  server.listen(port, "127.0.0.1", () => {
    console.log(`playground/build.mjs: serving http://127.0.0.1:${server.address().port}/`)
  })
}

const label = relative(root, dist) || "."
if (versioning) {
  if (!existsSync(join(dist, "nish.wasm"))) {
    fail(`${label}/ has no build; run node playground/build.mjs`)
  }
  console.log(assetVersion(dist))
} else if (serving) {
  if (!existsSync(join(dist, "index.html"))) {
    fail(`${label}/ has no page; run node playground/build.mjs`)
  }
  await serve(dist)
} else if (checking) {
  if (!existsSync(dist)) {
    fail(`${relative(root, dist)}/ is missing; run node playground/build.mjs`)
  }
  const fresh = mkdtempSync(join(tmpdir(), "nish-playground-"))
  try {
    build(fresh)
    const built = walk(fresh)
    const kept = walk(dist)
    const differ = [
      ...built.filter((file) => !kept.includes(file)).map((file) => `${file}: missing from ${label}/`),
      ...kept
        .filter((file) => !built.includes(file))
        .map((file) => `${file}: in ${label}/ but no longer built`),
      ...built
        .filter(
          (file) =>
            kept.includes(file) && !readFileSync(join(fresh, file)).equals(readFileSync(join(dist, file)))
        )
        .map((file) => `${file}: differs from a fresh build`),
    ]
    if (differ.length > 0) {
      fail(`${label}/ is stale; run node playground/build.mjs\n  ${differ.join("\n  ")}`)
    }
    console.log(`playground/build.mjs --check: ${label}/ matches a fresh build (${built.length} files)`)
  } finally {
    rmSync(fresh, { recursive: true, force: true })
  }
} else {
  rmSync(dist, { recursive: true, force: true })
  build(dist)
  console.log(`playground/build.mjs: wrote ${relative(root, dist)}/ (${walk(dist).length} files)`)
}
