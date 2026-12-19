// Writes `playground/dist/`, everything `pipeline.mjs` reads besides the
// toolchain itself:
//
//   nish.wasm          the compiler, built from src/compile.ts as web/README.md builds it
//   std/**             the library, every file web/modules.mjs may ask for
//   runtime/*.o        runtime/runtime.c and its halves, compiled to wasm32-wasi
//   lib/*              wasi-libc's crt1-command.o and libc.a, and compiler-rt's builtins
//   manifest.json      the runtime objects and libraries, in link order
//
//   node playground/build.mjs            build dist/
//   node playground/build.mjs --check    rebuild into a temporary directory and
//                                        fail on any file that differs from dist/
//   --out <dir>                          build, or check, <dir> in place of dist/
//   --nish <path>                        the compiler that builds nish.wasm
//                                        (default build/nish; the suite passes
//                                        its stage1, build/nish-test)
//
// The runtime's C is compiled by the host's clang, not YoWASP's: YoWASP ships
// no wasi-libc headers, and the objects are the same for every program, so a
// page downloads them rather than compiling them. They take the flags a
// program's IR takes (`COMPILE_FLAGS`), which are `nish --profile wasi`'s.
//
// Needs build/nish (npm run build) or --nish, clang and a WASI sysroot: WASI_SYSROOT,
// or one of the places scripts/build.sh looks.

import { execFileSync } from "node:child_process"
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join, relative } from "node:path"
import { fileURLToPath } from "node:url"
import { COMPILE_FLAGS, MANIFEST } from "./pipeline.mjs"

const here = dirname(fileURLToPath(import.meta.url))
const root = dirname(here)
const CC = process.env.CC || "clang"

const fail = (message) => {
  console.error(`playground/build.mjs: ${message}`)
  process.exit(1)
}

let checking = false
let dist = join(here, "dist")
let nish = join(root, "build", "nish")
const argv = process.argv.slice(2)
while (argv.length > 0) {
  const name = argv.shift()
  if (name === "--check") {
    checking = true
  } else if ((name === "--out" || name === "--nish") && argv.length > 0) {
    const value = argv.shift()
    if (name === "--out") {
      dist = value
    } else {
      nish = value
    }
  } else {
    fail(`unknown argument ${name}; the flags are --check, --out <dir> and --nish <path>`)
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
}

const label = relative(root, dist) || "."
if (checking) {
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
