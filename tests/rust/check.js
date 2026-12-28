// WP99 S16: the checks of `--emit-rust`, `--emit-cargo` and a Rust static
// library in a Nish program. `tests/suite/link.js` calls `runRustChecks` with
// its own helpers, as it does `tests/ffi-handle.js`.
//
// `tests/rust/<case>/host.rs` reaches a library through its generated file
// alone, and `expected.out` is what it prints. The library is the case's own
// `lib.ts`, or the one of `tests/hpp/<case>/`, so that both hosts are held to
// one program. `tests/rust/refused/` holds hosts the borrow checker refuses.
import fs from "node:fs"
import path from "node:path"
import { withAllowPanics } from "../allow-panics.js"
import { defaultJobs, pool, run } from "../pool.js"
import { projects, titledFences, transcripts } from "./guide.js"

const limit = { encoding: "utf8", timeout: 300_000 }

/** The one CI job that has a pinned Rust sets it, so a missing one fails there. */
const REQUIRED = process.env.NISH_REQUIRE_RUST === "1"

/** What the page builds, kept apart from its prose so that prose does not select the `rust` job. */
const GUIDE_COPY = "tests/rust/guide.md"

/** Why the parts that need Rust cannot run here, or "". */
const missingRust = (has, hasClang) => {
  if (process.env.CI && !REQUIRED) {
    return "CI's `rust` job runs them, with the toolchain it pins"
  }
  const missing = ["rustc", "cargo"].filter((tool) => !has(tool))
  if (!hasClang) {
    missing.push("clang")
  }
  return missing.length > 0 ? `${missing.join(" and ")} missing` : ""
}

/** Every line of `text` that starts `// cargo:`, without the slashes. */
const directivesOf = (text) =>
  text
    .split("\n")
    .filter((line) => line.startsWith("// cargo:"))
    .map((line) => line.slice(3))

/** Command lines that cannot write a Rust file, and names the file cannot have. */
const checkCommandLines = async ({ work, nish, check, shown }) => {
  const one = path.join(work, "one.ts")
  fs.writeFileSync(one, "export const one = (): i32 => 1;\n")
  const h = path.join(work, "x.h")
  const rs = path.join(work, "x.rs")
  const hpp = path.join(work, "x.hpp")
  const refusals = [
    ["--emit-rust without --emit-header", ["--emit-rust", rs], "--emit-rust needs --emit-header <file.h>"],
    [
      "--emit-rust over the C header",
      ["--emit-header", h, "--emit-rust", h],
      "--emit-rust and --emit-header name one file",
    ],
    [
      "--emit-rust over the C++ header",
      ["--emit-header", h, "--emit-hpp", hpp, "--emit-rust", hpp],
      "--emit-rust and --emit-hpp name one file",
    ],
    ["--emit-rust with no file", ["--emit-rust"], "--emit-rust needs a file"],
    [
      "--emit-rust with --emit-ts",
      ["--emit-ts", `${work}/`, "--emit-rust", rs],
      "`--emit-rust` cannot be used with --emit-ts,",
    ],
    ["--emit-cargo with no file", ["--emit-cargo"], "--emit-cargo needs a file"],
  ]
  for (const [flag, ...value] of [
    ["--target", "x86_64-unknown-linux-gnu"],
    ["--lib", "static"],
    ["--link", path.join(work, "x.a")],
    ["--emit-header", h],
    ["--emit-rust", rs],
    ["--json"],
    ["--fix"],
    ["--capabilities"],
    ["--update-capability-lock"],
  ]) {
    refusals.push([
      `--emit-cargo with ${flag}`,
      [flag, ...value, "--emit-cargo", rs],
      `\`${flag}\` cannot be used with --emit-cargo, whose module builds the library itself`,
    ])
  }
  await pool(refusals, defaultJobs(), async ([claim, args, message]) => {
    const r = await nish([one, ...args])
    check(
      `rust: ${claim} is refused`,
      r.status === 2 && r.stderr.includes(message) && ![h, rs, hpp].some((file) => fs.existsSync(file)),
      shown(r)
    )
  })

  const none = path.join(work, "none.ts")
  fs.writeFileSync(none, "const one = (): i32 => 1;\nexport interface P {\n  x: i32;\n}\n")
  const empty = await nish([none, "--emit-cargo", rs])
  check(
    "rust: --emit-cargo of a program that exports no function is refused",
    empty.status === 1 && empty.stderr.includes("exports no function") && !fs.existsSync(rs),
    shown(empty)
  )

  // cargo reads a line at a time, so half of such a path would be a line of its own.
  const broken = path.join(work, "a\nb")
  fs.mkdirSync(broken)
  fs.writeFileSync(
    path.join(broken, "x.ts"),
    "export enum E {\n  A = 1,\n}\nexport interface P {\n  e: E;\n}\nexport const one = (): P => ({ e: E.A });\n"
  )
  const out = path.join(work, "broken")
  const line = [
    path.join(broken, "x.ts"),
    "-o",
    `${out}/`,
    "--lib",
    "static",
    "--link",
    path.join(out, "x.a"),
  ]
  const split = await nish([...line, "--emit-header", h, "--emit-rust", rs])
  check(
    "rust: --emit-rust of a file whose path holds a line break is refused",
    split.status === 2 && split.stderr.includes("holds a line break") && !fs.existsSync(rs),
    shown(split)
  )

  // Without a static library there is no line for cargo, and the path is in comments alone.
  const plain = await nish([
    path.join(broken, "x.ts"),
    "-o",
    `${out}/`,
    "--emit-header",
    h,
    "--emit-rust",
    rs,
  ])
  const named = fs.existsSync(rs)
    ? fs
        .readFileSync(rs, "utf8")
        .split("\n")
        .filter((x) => x.includes("b/x.ts"))
    : []
  check(
    "rust: a line break in a module's path stays inside the comments that name it",
    plain.status === 0 && named.length > 2 && named.every((x) => x.trimStart().startsWith("//")),
    `${shown(plain)}\n${named.join("\n")}`
  )
}

/**
 * A copy of `tests/rust/cargo` with the library `vendor` holds, which is one a
 * package keeps built. `factor` is the number the library answers.
 */
const buildVendored = async (dir, factor) => {
  const source = path.join(dir, "factor.c")
  const object = path.join(dir, "factor.o")
  fs.mkdirSync(path.join(dir, "nish", "vendor"), { recursive: true })
  fs.writeFileSync(source, `int factor(void) { return ${factor}; }\n`)
  const compiled = await run("clang", ["-fPIC", "-c", "-o", object, source], limit)
  return compiled.status === 0
    ? run("ar", ["rcs", path.join(dir, "nish", "vendor", "libfactor.a"), object], limit)
    : compiled
}

/** What the build script reads, for a library of two files and a C one. */
const checkDirectives = async ({ work, nish, root, check, shown }) => {
  const copy = path.join(work, "directives")
  fs.cpSync(path.join(root, "tests", "rust", "cargo"), copy, { recursive: true })
  const vendored = await buildVendored(copy, 3)
  const dir = path.join(copy, "nish")
  const locked = await nish([path.join(dir, "greet-lib.ts"), "-o", `${copy}/ll/`, "--update-capability-lock"])
  check(
    "rust: the library the directives are read from is ready",
    vendored.status === 0 && locked.status === 0,
    `${shown(vendored)}\n${shown(locked)}`
  )
  const out = path.join(copy, "out")
  const line = [path.join(dir, "greet-lib.ts"), "-o", `${out}/`]
  line.push("--emit-header", path.join(out, "lib.h"), "--emit-rust", path.join(out, "lib.rs"))
  const built = await nish([...line, "--lib", "static", "--link", path.join(out, "lib.a")])
  const got = built.status === 0 ? directivesOf(fs.readFileSync(path.join(out, "lib.rs"), "utf8")) : []
  const watched = got.filter((x) => x.startsWith("cargo:rerun-if-changed="))
  check(
    "rust: --emit-rust names every file a static library was built from, and what a host links",
    [
      "greet-lib.ts",
      "word.ts",
      "scale.c",
      "package.json",
      "nish-capabilities.lock.json",
      "vendor/libfactor.a",
    ].every((name) => watched.includes(`cargo:rerun-if-changed=${path.join(dir, name)}`)) &&
      ["dl", "factor", "pthread", "m"].every((name) => got.includes(`cargo:rustc-link-lib=${name}`)),
    `${shown(built)}\n${got.join("\n")}`
  )
  const plain = await nish(line)
  check(
    "rust: --emit-rust without --lib static prints no line for cargo",
    plain.status === 0 && directivesOf(fs.readFileSync(path.join(out, "lib.rs"), "utf8")).length === 0,
    shown(plain)
  )
}

/** Builds `source` as a static library and its bindings in `out`. */
const buildLibrary = (nish, source, out) => {
  const line = [source, "-o", `${out}/`, "--lib", "static", "--link", path.join(out, "liblib.a")]
  line.push("--emit-header", path.join(out, "lib.h"), "--emit-rust", path.join(out, "lib.rs"))
  return nish(line)
}

const withBindings = (out) => ({
  ...limit,
  env: { ...process.env, NISH_BINDINGS: path.join(out, "lib.rs") },
})

const checkHosts = async ({ work, nish, root, check, shown }) => {
  const names = ["edges", "handles", "names", "values"]
  const built = {}
  await pool(names, defaultJobs(), async (name) => {
    const dir = path.join(root, "tests", "rust", name)
    const own = path.join(dir, "lib.ts")
    const source = fs.existsSync(own) ? own : path.join(root, "tests", "hpp", name, "lib.ts")
    const out = path.join(work, name)
    const lib = await buildLibrary(nish, source, out)
    check(`rust ${name}: the library builds, and writes its bindings`, lib.status === 0, shown(lib))
    if (lib.status !== 0) {
      return
    }
    built[name] = out
    const exe = path.join(out, "host")
    const line = ["--edition", "2021", "-D", "warnings", "-o", exe, path.join(dir, "host.rs")]
    line.push("-L", out, "-l", "static=lib", "-l", "m", "-l", "pthread")
    const linked = await run("rustc", line, withBindings(out))
    const ran = linked.status === 0 ? await run(exe, [], limit) : linked
    check(
      `rust ${name}: a host with no unsafe block prints what it should`,
      ran.status === 0 && ran.stdout === fs.readFileSync(path.join(dir, "expected.out"), "utf8"),
      shown(ran)
    )
  })
  return built
}

const checkEndings = async ({ out, check, shown }) => {
  for (const [how, stdout, stderr] of [
    ["panic", "hook: no\n", "no"],
    ["range", "hook: value out of range: expected integer<0, 9>\n", "value out of range"],
  ]) {
    const r = await run(path.join(out, "host"), [how], limit)
    check(
      `rust edges: a ${how} in Nish calls the hook, then ends the process with nothing of the host run after`,
      r.status === 1 && r.stdout === stdout && r.stderr.includes(stderr),
      shown(r)
    )
  }
}

const checkRefusedHosts = async ({ work, out, root, check, shown }) => {
  const dir = path.join(root, "tests", "rust", "refused")
  const compile = (file) => {
    const line = ["--crate-type", "lib", "--edition", "2021", "--emit=metadata", "--error-format=short"]
    return run("rustc", [...line, "--out-dir", path.join(work, "refused"), file], withBindings(out))
  }
  fs.mkdirSync(path.join(work, "refused"))
  await pool(fs.readdirSync(dir), defaultJobs(), async (name) => {
    const file = path.join(dir, name)
    const lines = fs.readFileSync(file, "utf8").split("\n")
    const at = lines.findIndex((line) => line.includes("//~ "))
    const code = lines[at]?.split("//~ ")[1]
    const refused = await compile(file)
    const errors = refused.stderr.split("\n").filter((line) => /: error\[E\d+\]/.test(line))
    check(
      `rust refused/${name}: rustc says ${code} on the marked line, and nothing else`,
      refused.status === 1 &&
        errors.length > 0 &&
        errors.every((line) => line.startsWith(`${file}:${at + 1}:`) && line.includes(`error[${code}]`)),
      shown(refused)
    )
    // The line is what is refused: the host without it compiles.
    const rest = path.join(work, "refused", name)
    fs.writeFileSync(rest, lines.filter((_, i) => i !== at).join("\n"))
    const accepted = await compile(rest)
    check(`rust refused/${name}: without that line it compiles`, accepted.status === 0, shown(accepted))
  })
}

/** Two copies of one file would each believe theirs the only `Nish`. */
const checkTwoCopies = async ({ work, out, check, shown }) => {
  const file = path.join(work, "twice.rs")
  const use = 'include!(env!("NISH_BINDINGS"));'
  fs.writeFileSync(
    file,
    `mod a {\n    ${use}\n}\nmod b {\n    ${use}\n}\nfn main() {\n    let _a = a::Nish::init();\n    let _b = b::Nish::init();\n}\n`
  )
  const line = ["--edition", "2021", "-o", path.join(work, "twice"), file, "-L", out]
  const r = await run("rustc", [...line, "-l", "static=lib", "-l", "m", "-l", "pthread"], withBindings(out))
  check(
    "rust: a program with two copies of one generated file does not build",
    r.status !== 0 && r.stderr.includes("nish_rust_token"),
    shown(r)
  )
}

/**
 * The cargo project's manifest, written here because cargo fixes its name's
 * capital and every path in the repository is kebab-case. The empty workspace
 * keeps cargo from looking for one above the directory.
 */
const CARGO_TOML = `[package]
name = "rust-host"
version = "0.0.0"
edition = "2024"
rust-version = "1.85"

[workspace]
`

const checkCargo = async ({ work, nish, nishFile, root, check, shown }) => {
  const dir = path.join(work, "cargo")
  fs.cpSync(path.join(root, "tests", "rust", "cargo"), dir, { recursive: true })
  fs.writeFileSync(path.join(dir, "Cargo.toml"), CARGO_TOML)
  const vendored = await buildVendored(dir, 3)
  check("rust cargo: the vendored library builds", vendored.status === 0, shown(vendored))
  const wrote = await nish(
    ["nish/greet-lib.ts", "--number-mode", "i32", "--emit-cargo", "nish_build.rs"],
    dir
  )
  check("rust cargo: --emit-cargo writes the build script's module", wrote.status === 0, shown(wrote))
  if (wrote.status !== 0) {
    return
  }
  const env = { ...process.env, NISH: nishFile, CARGO_TARGET_DIR: path.join(dir, "target") }
  const cargo = (...args) => run("cargo", [...args, "--offline"], { cwd: dir, ...limit, env })
  const expect = async (claim, stdout) => {
    const r = await cargo("run")
    check(`rust cargo: ${claim}`, r.status === 0 && r.stdout === stdout, shown(r))
  }
  await expect("a cargo project builds the library itself and calls it", "hello rust 42\n")
  const again = await cargo("build", "-v")
  check(
    "rust cargo: a second build with nothing changed builds nothing",
    again.status === 0 && again.stderr.includes("Fresh rust-host") && !again.stderr.includes("Running"),
    shown(again)
  )
  // cargo compares times, and this one may be in the second of the last build.
  const touch = (file) => {
    const later = new Date(Date.now() + 5_000)
    fs.utimesSync(file, later, later)
  }
  const change = (name, from, to) => {
    const file = path.join(dir, "nish", name)
    const text = fs.readFileSync(file, "utf8")
    fs.writeFileSync(file, text.replace(from, to))
    touch(file)
  }
  change("word.ts", "hello", "good day")
  await expect("a change to a module the entry imports rebuilds the library", "good day rust 42\n")
  change("scale.c", "factor()", "factor() * 2")
  await expect("a change to a C file the library links rebuilds it", "good day rust 84\n")
  const rebuilt = await buildVendored(dir, 4)
  touch(path.join(dir, "nish", "vendor", "libfactor.a"))
  check("rust cargo: the vendored library builds again", rebuilt.status === 0, shown(rebuilt))
  await expect("a library of `libraryDirs` that was built again is linked again", "good day rust 112\n")
  change("word.ts", '"good day"', "1")
  const broken = await cargo("build")
  check(
    "rust cargo: an error in the Nish source fails the build, and cargo shows it",
    broken.status !== 0 && broken.stderr.includes("word.ts:"),
    shown(broken)
  )
}

const checkIntoNish = async ({ work, nish, root, check, shown }) => {
  const from = path.join(root, "tests", "link", "rust_static_library")
  const dir = path.join(work, "into-nish")
  fs.cpSync(from, dir, { recursive: true })
  const imported = await nish(
    [
      "c-import",
      "ring.h",
      "--overrides",
      "ring.json",
      "--target",
      "x86_64-unknown-linux-gnu",
      "-o",
      "ring.ts",
    ],
    dir
  )
  check(
    "rust into Nish: c-import of cbindgen's header writes the binding the case holds",
    imported.status === 0 &&
      fs.readFileSync(path.join(dir, "ring.ts"), "utf8") ===
        fs.readFileSync(path.join(from, "ring.ts"), "utf8"),
    shown(imported)
  )
  fs.mkdirSync(path.join(dir, "build"))
  const line = ["--edition", "2024", "--crate-type", "staticlib", "-O", "-D", "warnings"]
  const crate = await run("rustc", [...line, "-o", "build/libring.a", "rust/ring.rs"], { cwd: dir, ...limit })
  const linked =
    crate.status === 0 ? await nish(["app.ts", "--link", "build/app", "-o", "build/ll/"], dir) : crate
  const ran = linked.status === 0 ? await run(path.join(dir, "build", "app"), [], limit) : linked
  check(
    "rust into Nish: a Nish program links a Rust static library and closes what it opened",
    ran.status === 0 && ran.stdout === fs.readFileSync(path.join(from, "expected.out"), "utf8"),
    shown(ran)
  )
}

/** The guide's page and the copy `checkGuide` follows hold one set of files and commands. */
const checkGuideCopy = ({ root, check }) => {
  const page = projects(fs.readFileSync(path.join(root, "docs", "guide", "using-nish", "rust.md"), "utf8"))
  const copy = projects(fs.readFileSync(path.join(root, GUIDE_COPY), "utf8"))
  const moved = Object.keys({ ...page, ...copy }).filter((key) => page[key] !== copy[key])
  check(
    "rust guide: tests/rust/guide.md holds the files and commands the page prints",
    Object.keys(page).length > 0 && moved.length === 0,
    `they differ in ${moved.join(", ") || "nothing: the page has no project"}`
  )
}

/** The guide's projects, followed as a reader would: their files, then their commands. */
const checkGuide = async ({ work, nishFile, root, check, shown }) => {
  const page = fs.readFileSync(path.join(root, GUIDE_COPY), "utf8")
  const bin = path.join(work, "bin")
  fs.mkdirSync(bin)
  fs.symlinkSync(nishFile, path.join(bin, "nish"))
  const env = { ...process.env, PATH: `${bin}${path.delimiter}${process.env.PATH}` }
  const sections = page.split(/^## /m).slice(1)
  const followed = sections.filter((text) => transcripts(text).length > 0)
  check("rust guide: the page has a project in each direction", followed.length === 2, `${followed.length}`)
  await Promise.all(
    followed.map(async (text, i) => {
      const title = text.split("\n")[0]
      const dir = path.join(work, `guide${i}`)
      for (const [name, body] of titledFences(text)) {
        fs.mkdirSync(path.dirname(path.join(dir, name)), { recursive: true })
        fs.writeFileSync(path.join(dir, name), body)
      }
      for (const [command, printed] of transcripts(text)) {
        const r = await run("bash", ["-c", command], { cwd: dir, ...limit, env })
        check(
          `rust guide: "${title}": \`${command}\` prints what the page shows`,
          r.status === 0 && r.stdout === printed,
          shown(r)
        )
      }
    })
  )
}

export const runRustChecks = async ({ has, hasClang, check, skip, shown, nishFile, root, buildDir }) => {
  const work = path.join(buildDir, "rust")
  fs.rmSync(work, { recursive: true, force: true })
  fs.mkdirSync(work, { recursive: true })
  const nish = (args, cwd = root) => run(nishFile, withAllowPanics(nishFile, args), { cwd, ...limit })
  const kit = { work, nish, nishFile, root, check, shown }

  checkGuideCopy(kit)
  await checkCommandLines(kit)
  const missing = missingRust(has, hasClang)
  if (missing.length > 0) {
    if (REQUIRED) {
      check("rust: the toolchain this job is for is installed", false, missing)
      return
    }
    skip(`rust: the hosts, the cargo project and the Rust static library: ${missing}`)
    return
  }
  const hosts = checkHosts(kit).then(async (built) => {
    if (built.edges) {
      const edges = { ...kit, out: built.edges }
      await Promise.all([checkEndings(edges), checkRefusedHosts(edges), checkTwoCopies(edges)])
    }
  })
  await Promise.all([hosts, checkDirectives(kit), checkCargo(kit), checkIntoNish(kit), checkGuide(kit)])
}
