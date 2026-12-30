/**
 * tests/output-key.js and scripts/output-moved.mjs: what a link program's key
 * moves with, one input at a time, over a small checkout with programs of its
 * own, and which programs have no key.
 */
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { movedBy } from "../../scripts/output-moved.mjs"
import { harnessFiles } from "../link-results.js"
import { FLAKY, Tree, mergeKeys, outputKey, sideKeys } from "../output-key.js"
import { defaultJobs, pool } from "../pool.js"
import { NISH, SPEED_LINK, buildDir, check, picks, root, selects, shown } from "./harness.js"
import { SECTION_LINKS } from "./sections.js"

const MAIN = "export const main = (): void => {\n  console.log(1)\n}\n"

/** The programs of the scratch checkout, by path under `tests/link`. */
const PROGRAMS = {
  // Reads a sibling directory, two modules of std/, a package of its own and four
  // named paths. nish/json-number has a private JsonNumberSource too, whose
  // symbol is then spelled with that module's path from here.
  "prog/main.ts":
    'import { twice } from "../lib/twice"\nimport { padStart } from "nish/text"\nimport { one } from "one"\n' +
    'import { JsonNumberString } from "nish/json-number"\nimport { readFileSync } from "nish:fs"\n\n' +
    "// docs/prose.md is only a comment.\ninterface JsonNumberSource {\n  width: i32\n}\n\n" +
    "export const main = (): void => {\n  const own: JsonNumberSource = { width: 2 }\n" +
    '  console.log(padStart(twice(one()) === 2 ? "ab" : "c", new JsonNumberString("ab").size() + own.width, "-"))\n' +
    '  console.log(readFileSync("examples/data.txt").unwrapOr(""))\n' +
    '  console.log(readFileSync("./std/license.txt").unwrapOr(""))\n' +
    '  console.log(readFileSync("package.json").unwrapOr(""))\n' +
    '  console.log(readFileSync("../shelf/notes.txt").unwrapOr(""))\n' +
    '  console.log(readFileSync("std/quoted.txt").unwrapOr("")) // copied from "std"\n' +
    '  console.log(readFileSync("./CHANGES").unwrapOr(""))\n' +
    // A blank in a name ends it for every reader but the one for relative paths.
    '  console.log(readFileSync("../shelf/two words.txt").unwrapOr(""))\n' +
    '  console.log(readFileSync("./examples/own words.txt").unwrapOr(""))\n' +
    '  /* not "./this one"\n     nor "./that" */\n' +
    '  /* the last */ console.log(readFileSync("std/noted.txt").unwrapOr(""))\n}\n',
  // An import with no name, of a path that is not a file until `.ts` is added.
  "prog/aside.ts": 'import "./bside"\n',
  "prog/bside.ts": "export const b = (): i32 => 1\n",
  "prog/examples/own words.txt": "own\n",
  "shelf/notes.txt": "notes\n",
  "shelf/two words.txt": "two\n",
  // Imports a module of std/ by its path, which is the compile's to follow.
  "direct/main.ts":
    'import { padStart } from "../../../std/text.ts"\n\nexport const main = (): void => {\n' +
    '  console.log(padStart("ab", 4, "-"))\n}\n',
  "prog/expected.stdout": "--ab\n",
  "prog/node_modules/one/package.json":
    '{ "name": "one", "version": "1.0.0", "exports": { ".": { "nish": "./index.ts" } } }\n',
  "prog/node_modules/one/index.ts": "export const one = (): i32 => 1\n",
  "lib/twice.ts": "export const twice = (n: i32): i32 => n * 2\n",
  "wasm/main.ts": MAIN,
  "wasm/args": "--target wasm32-unknown-unknown\n",
  // Names its own profile, so the harness adds none, and that profile's level
  // decides which headers its source reads.
  "sized/main.ts": MAIN,
  "sized/package.json":
    '{ "name": "sized", "private": true, "nish": { "link": { "sources": ["./probe.c"] } } }\n',
  "sized/probe.c":
    '#ifdef __OPTIMIZE__\n#include "../../../runtime/fast-only.h"\n#endif\n' +
    '#ifdef __OPTIMIZE_SIZE__\n#include "../../../runtime/small-only.h"\n#endif\n',
  "sized/args": "--profile size\n",
  // Both flags write to the checkout's own build/, outside the compile's directory.
  "sent/main.ts": `export const same = (n: i32): i32 => n\n\n${MAIN}`,
  "sent/args": "--emit-header build/test/link/sent/nish.h --emit-dts build/test/link/sent/nish.d.ts\n",
  "sent/package.json":
    '{ "name": "sent", "private": true, "nish": { "link": { "sources": ["probe.c"], "includeDirs": ["inc"] } } }\n',
  "sent/probe.c": '#include "../../../build/test/link/sent/nish.h"\n#include "probe.h"\n',
  "sent/inc/probe.h": "#define PROBE 1\n",
  // The recipe asks the compiler itself which C++ library to link.
  "cxx/main.ts": MAIN,
  "cxx/package.json":
    '{ "name": "cxx", "private": true, "nish": { "link": { "sources": ["probe.cpp", "other.cc"] } } }\n',
  "cxx/probe.cpp": "int probe() { return 1; }\n",
  "cxx/other.cc": "int other() { return 1; }\n",
  "portable/main.ts": MAIN,
  "portable/expected.portability": "",
  // Each of these files changes the compiles the harness makes.
  "strict/main.ts": MAIN,
  "strict/strict": "",
  "strict/closed-world": "",
  "strict/expected.caps.json": "{}\n",
  "sqlite/main.ts":
    'import { openDatabase, OPEN_READWRITE } from "nish/sqlite"\n\nexport const main = (): void => {\n' +
    '  const db = openDatabase(":memory:", OPEN_READWRITE)\n  console.log(db.isOk() ? 1 : 0)\n}\n',
  "refused/main.ts": "export const main = (): void => {\n  const n: i32 = true\n}\n",
  "refused/expected.err": "NL2001\n",
  "broken/main.ts": "export const main = (): void => {\n  const n: i32 = true\n}\n",
  "reaches/main.ts":
    'import { x } from "../../../examples/x"\n\nexport const main = (): void => {\n  x()\n}\n',
  "outside/main.ts":
    'import { isDirectorySync } from "nish:fs"\n\nexport const main = (): void => {\n  console.log(isDirectorySync("../../../../else") ? 1 : 0)\n}\n',
}

/**
 * Programs that read the working directory, by name, each as one file beside a
 * `main.ts`. None of them has to compile. The last three spell no relative path,
 * and the five before them name one the key cannot hash: a file under `build/`,
 * `node_modules/` or `.git/`, one in neither directory, and a package outside its own.
 */
const FROM_CWD = {
  call: ["main.ts", 'readdirSync(".")\n'],
  named: ["main.ts", 'const here: string = "."\nreaddirSync(here)\n'],
  glob: ["main.ts", 'globExpand("*.md", ".")\n'],
  "glob-call": ["main.ts", 'globExpand(patterns(), ".")\n'],
  helper: [
    "main.ts",
    'const listed = (dir: string): boolean => readdirSync(dir).isOk()\nconsole.log(listed(".") ? 1 : 0)\n',
  ],
  field: ["main.ts", 'const at: At = { dir: "." }\n'],
  choice: ["main.ts", 'readdirSync(flag ? "." : "x")\n'],
  template: ["main.ts", "readFileSync(`./${name}`)\n"],
  "template-beside": ["main.ts", "readFileSync(`../lib/${name}`)\n"],
  joined: ["main.ts", 'readdirSync([".", "x"].join("/"))\n'],
  added: ["main.ts", 'readFileSync("./" + name)\n'],
  chdir: ["main.ts", 'process.chdir("..")\n'],
  "after-note": ["main.ts", '/* note */ readdirSync(".")\n'],
  // `from` ends a string here, so the quote after it closes one and no import starts.
  "after-from": ["main.ts", 'readdirSync(flag ? "copied from" : ".")\n'],
  "after-from-line": ["main.ts", 'export const at = ["copied from", "."]\n'],
  "after-from-end": ["main.ts", 'export const at = flag ? "copied from" : "."\n'],
  module: ["read.ts", 'readdirSync(".")\n'],
  mjs: ["read.mjs", 'readdir(".")\n'],
  opendir: ["probe.c", 'opendir(".");\n'],
  scandir: ["probe.c", 'scandir(".", &names, 0, 0);\n'],
  open: ["probe.c", 'open(".", O_RDONLY);\n'],
  "c-store": ["probe.c", '*out = ".";\n'],
  "in-build": ["main.ts", 'readFileSync("./build/nish")\n'],
  "in-modules": ["main.ts", 'readFileSync("./node_modules/noted.txt")\n'],
  "in-git": ["main.ts", 'readFileSync("./.git/HEAD")\n'],
  absent: ["main.ts", 'readFileSync("./nowhere.txt")\n'],
  package: ["package.json", '{ "exports": { ".": "../lib/twice.ts" } }\n'],
  process: ["main.ts", "process.cwd()\n"],
  proc: ["main.ts", 'readFileSync("/proc/self/cwd/package.json")\n'],
  getcwd: ["probe.c", "getcwd(at, size);\n"],
}
for (const [name, [file, text]] of Object.entries(FROM_CWD)) {
  PROGRAMS[`cwd-${name}/main.ts`] = MAIN
  PROGRAMS[`cwd-${name}/${file}`] = text
}
const CWDS = Object.keys(FROM_CWD).map((name) => `cwd-${name}`)

/** Appended to a source every program links: a header only a build without `NDEBUG` reads. */
const DEBUG_ONLY = '#ifndef NDEBUG\n#include "debug-only.h"\n#endif\n'

/**
 * An edit that puts the real compiler behind a script, which runs `then` after a
 * compile whose arguments match `when` and leaves the others alone. It sits in
 * the same `build/`, so the compiler it starts finds the same `std/`.
 */
const compilerThat = (when, then) => (t) =>
  t.write(
    "build/moved",
    `#!/bin/sh
here=$(dirname "$0")
"$here/nish" "$@"
status=$?
case " $* " in ${when}) ${then} ;; esac
exit $status
`,
    0o755
  )

/** Copy what a compile and a link read, and write the programs above. */
const makeTree = (top) => {
  for (const dir of ["std", "runtime"]) {
    fs.cpSync(path.join(root, dir), path.join(top, dir), { recursive: true })
  }
  const copied = [
    ...harnessFiles("tests/suite/harness.js"),
    "scripts/build.sh",
    "package.json",
    "tests/speed-link.txt",
  ]
  for (const rel of copied) {
    fs.mkdirSync(path.dirname(path.join(top, rel)), { recursive: true })
    fs.copyFileSync(path.join(root, rel), path.join(top, rel))
  }
  const files = {
    ...Object.fromEntries(Object.entries(PROGRAMS).map(([f, text]) => [`tests/link/${f}`, text])),
    "examples/data.txt": "data\n",
    "examples/x.ts": "export const x = (): void => {}\n",
    "examples/same.txt": "data\n",
    "node_modules/noted.txt": "noted\n",
    ".git/HEAD": "ref\n",
    "std/license.txt": "terms\n",
    "std/quoted.txt": "quoted\n",
    "std/noted.txt": "noted\n",
    CHANGES: "changes\n",
    "runtime/debug-only.h": "#define DEBUG_ONLY 1\n",
    "runtime/fast-only.h": "#define FAST_ONLY 1\n",
    "runtime/small-only.h": "#define SMALL_ONLY 1\n",
    "docs/prose.md": "prose\n",
  }
  for (const [rel, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(top, rel)), { recursive: true })
    fs.writeFileSync(path.join(top, rel), text)
  }
  fs.appendFileSync(path.join(top, "runtime/runtime-text.c"), DEBUG_ONLY)
  fs.symlinkSync("../../../examples/data.txt", path.join(top, "tests/link/portable/linked.txt"))
  fs.symlinkSync(".", path.join(top, "tests/link/portable/itself"))
  fs.mkdirSync(path.join(top, "build"))
  fs.copyFileSync(NISH, path.join(top, "build", "nish"))
}

/**
 * A copy of the tree at `from` that shares its files' storage. A file is
 * edited by `write`, which puts a new one in its place, so the copy's edit stays its own.
 */
const twinOf = (from, to) => {
  const copied = spawnSync("cp", ["-a", "-l", from, to], { encoding: "utf8", timeout: 120_000 })
  if (copied.status !== 0) {
    throw new Error(`output-key: could not copy the scratch checkout: ${shown(copied)}`)
  }
  // A compiler writes over the file it finds, so what `args` sends to build/ is not shared.
  fs.rmSync(path.join(to, "build", "test"), { recursive: true, force: true })
  const at = (rel) => path.join(to, rel)
  const write = (rel, text, mode) => {
    fs.rmSync(at(rel), { force: true })
    fs.writeFileSync(at(rel), text, { mode })
  }
  return {
    top: to,
    write,
    link: (rel, target) => {
      fs.rmSync(at(rel))
      fs.symlinkSync(target, at(rel))
    },
    append: (rel, text) => write(rel, fs.readFileSync(at(rel), "utf8") + text),
    edit: (rel, was, now) => {
      const text = fs.readFileSync(at(rel), "utf8")
      if (!text.includes(was)) {
        throw new Error(`output-key: ${rel} no longer holds ${JSON.stringify(was)}`)
      }
      write(rel, text.replace(was, now))
    },
  }
}

/**
 * Each input edited alone: the program that reads it, the edit, and which hash
 * has to move. `null` is an edit that must move neither: a key that moved for one
 * would still be right, and would run programs for nothing.
 */
const EDITS = [
  ["the compiler's answer to the build", "prog", "output", compilerThat('*" --link "*', "echo moved >&2")],
  [
    "the compiler's answer to --emit-panics",
    "prog",
    "output",
    compilerThat('*" --emit-panics "*', "echo moved >&2"),
  ],
  [
    "the compiler's answer for the wasm32 target",
    "wasm",
    "output",
    compilerThat('*" --target wasm32"*', "echo moved >&2"),
  ],
  [
    "the compiler's answer for the host, for a wasm32 program",
    "wasm",
    "output",
    compilerThat('*" --target "*) ;; *" --link "*', "echo moved >&2"),
  ],
  [
    "the compiler's portability warnings",
    "portable",
    "output",
    compilerThat('*" --warn-portability "*', "echo moved"),
  ],
  [
    "the compiler's answer to --emit-capabilities",
    "strict",
    "output",
    compilerThat('*" --emit-capabilities "*', "echo moved >&2"),
  ],
  [
    "the compiler's answer to --emit-panics for a closed world",
    "strict",
    "output",
    compilerThat('*" --link "*" --emit-panics "*', "echo moved >&2"),
  ],
  [
    "the compiler's answer to --allow-panics, for a program built without it",
    "strict",
    null,
    compilerThat('*" --allow-panics "*', "echo moved >&2"),
  ],
  [
    "a file the compiler writes",
    "prog",
    "output",
    compilerThat(
      '*" --link "*',
      'for a in "$@"; do case "$a" in */out/) echo ";" >> "$a/main.ll" ;; esac; done'
    ),
  ],
  [
    "a file `args` sends to build/",
    "sent",
    "output",
    compilerThat("*", 'echo "// moved" >> build/test/link/sent/nish.h'),
  ],
  [
    "the module `--emit-dts` writes beside what `args` names",
    "sent",
    "output",
    compilerThat("*", 'echo "// moved" >> build/test/link/sent/nish.mjs'),
  ],
  [
    "the compiler's answer to `--profile debug`, for a program that names its profile",
    "sized",
    null,
    compilerThat('*" --profile debug "*', "echo moved >&2"),
  ],
  [
    "a std/ module's code",
    "prog",
    "output",
    (t) =>
      t.edit(
        "std/text.ts",
        "export const padStart = (",
        "export const padStartMoved = (): i32 => 7\n\nexport const padStart = ("
      ),
  ],
  [
    "the program's expected output",
    "prog",
    "link",
    (t) => t.append("tests/link/prog/expected.stdout", "moved\n"),
  ],
  [
    "a file in the program's own node_modules",
    "prog",
    "link",
    (t) => t.append("tests/link/prog/node_modules/one/index.ts", "// moved\n"),
  ],
  [
    "what a link in the program's directory points at",
    "portable",
    "link",
    (t) => t.append("examples/data.txt", "moved\n"),
  ],
  [
    "where a link in the program's directory points, at a file that holds the same",
    "portable",
    "link",
    (t) => t.link("tests/link/portable/linked.txt", "../../../examples/same.txt"),
  ],
  [
    "a comment in a directory the program imports",
    "prog",
    "link",
    (t) => t.append("tests/link/lib/twice.ts", "// moved\n"),
  ],
  [
    "the executable bit of a file the program reads",
    "prog",
    "link",
    (t) => t.write("tests/link/shelf/notes.txt", "notes\n", 0o755),
  ],
  [
    "a C source the program links",
    "prog",
    "link",
    (t) => t.append("runtime/runtime-text.c", "/* moved */\n"),
  ],
  ["a header of a C source", "prog", "link", (t) => t.append("runtime/nish.h", "/* moved */\n")],
  [
    "a header a C source reads only in a debug build",
    "prog",
    "link",
    (t) => t.append("runtime/debug-only.h", "/* moved */\n"),
  ],
  [
    "a header a C source reads only when it is optimised",
    "sized",
    "link",
    (t) => t.append("runtime/fast-only.h", "/* moved */\n"),
  ],
  [
    "a header a C source reads only when it is built for size",
    "sized",
    "link",
    (t) => t.append("runtime/small-only.h", "/* moved */\n"),
  ],
  [
    "runtime/page.mjs, for a wasm32 program",
    "wasm",
    "link",
    (t) => t.append("runtime/page.mjs", "// moved\n"),
  ],
  [
    "a path of the checkout the program names",
    "prog",
    "link",
    (t) => t.append("examples/data.txt", "moved\n"),
  ],
  [
    "a path the program names from its own directory",
    "prog",
    "link",
    (t) => t.append("tests/link/shelf/notes.txt", "moved\n"),
  ],
  ["a path under std/ the program names", "prog", "link", (t) => t.append("std/license.txt", "moved\n")],
  [
    "a path the program names on a line that also says `from`",
    "prog",
    "link",
    (t) => t.append("std/quoted.txt", "moved\n"),
  ],
  [
    "a path the program names after a comment on its line",
    "prog",
    "link",
    (t) => t.append("std/noted.txt", "moved\n"),
  ],
  [
    "a file at the checkout's root that the program names with `./`",
    "prog",
    "link",
    (t) => t.append("CHANGES", "moved\n"),
  ],
  [
    "a path with a blank that the program names from its own directory",
    "prog",
    "link",
    (t) => t.append("tests/link/shelf/two words.txt", "moved\n"),
  ],
  [
    "a file that appears at the checkout's root, where the program names one of its own",
    "prog",
    "link",
    (t) => t.write("examples/own words.txt", "root\n"),
  ],
  ["package.json, where the program names it", "prog", "link", (t) => t.append("package.json", "\n")],
  [
    "a flag the compiler gives the C compiler",
    "sqlite",
    "link",
    (t) =>
      t.write(
        "build/moved",
        '#!/bin/sh\nNISH_SQLITE_CFLAGS=-DMOVED exec "$(dirname "$0")/nish" "$@"\n',
        0o755
      ),
  ],
  [
    "the directory the C compiler runs in",
    "prog",
    "link",
    (t) => t.write("build/moved", '#!/bin/sh\ncd "$(dirname "$0")" && exec "$PWD/nish" "$@"\n', 0o755),
  ],
  ["scripts/build.sh", "prog", "link", (t) => t.append("scripts/build.sh", "# moved\n")],
  [
    "the profile tests/speed-link.txt gives it",
    "wasm",
    "output",
    (t) => t.append("tests/speed-link.txt", "wasm moved\n"),
  ],
  ["the harness", "prog", "link", (t) => t.append("tests/pool.js", "// moved\n")],
  ["a comment in a std/ module it imports", "prog", null, (t) => t.append("std/text.ts", "// moved\n")],
  [
    "a comment in a std/ module it imports by path",
    "direct",
    null,
    (t) => t.append("std/text.ts", "// moved\n"),
  ],
  [
    "a std/ module it does not import",
    "prog",
    null,
    (t) => t.append("std/fsm.ts", "export const moved = (): i32 => 7\n"),
  ],
  ["a C source it does not link", "prog", null, (t) => t.append("runtime/runtime-wasm.c", "/* moved */\n")],
  ["runtime/page.mjs, for a native program", "prog", null, (t) => t.append("runtime/page.mjs", "// moved\n")],
  ["a path only a comment names", "prog", null, (t) => t.append("docs/prose.md", "moved\n")],
  ["package.json, where the program does not name it", "wasm", null, (t) => t.append("package.json", "\n")],
  ["another program", "wasm", null, (t) => t.append("tests/link/prog/main.ts", "// moved\n")],
  [
    "the harness's list of sections",
    "prog",
    null,
    (t) =>
      t.edit(
        "tests/suite/sections.js",
        "export const KEYED_SECTIONS = [\n",
        'export const KEYED_SECTIONS = [\n  "moved",\n'
      ),
  ],
  [
    "the harness's table of dealt sections",
    "prog",
    null,
    (t) =>
      t.edit(
        "tests/suite/harness.js",
        "export const DEALT_SECTIONS = {\n",
        'export const DEALT_SECTIONS = {\n  moved: { name: "moved", selected: false },\n'
      ),
  ],
]

/** The programs with no key, and what the reason has to say. */
const REFUSALS = {
  refused: /compile is refused/,
  broken: /build failed, exit 1/,
  reaches: /imports/,
  outside: /outside the checkout/,
  ...Object.fromEntries(CWDS.map((name) => [name, /reads from the working directory/])),
  absent: /no such program/,
}

export const outputKeySections = async () => {
  if (!picks("outputKey")) {
    return
  }
  // ---- output-key: what a link program's result depends on ---------------------
  if (!selects("output-key")) {
    return
  }
  const scratch = path.join(buildDir, "output-key")
  fs.rmSync(scratch, { recursive: true, force: true })
  const base = path.join(scratch, "base")
  fs.mkdirSync(base, { recursive: true })
  makeTree(base)
  const nish = (top) => path.join(top, "build", "nish")

  const names = ["prog", "wasm", "sent", "portable", "strict", "sqlite", "direct", "cxx", "sized"]
  const keys = await pool(names, defaultJobs(), (name) => outputKey(base, nish(base), name))
  const before = Object.fromEntries(names.map((name, i) => [name, keys[i]]))
  for (const name of names) {
    check(`output-key: ${name} has a key`, before[name].refusal === null, before[name].refusal)
  }
  if (names.some((name) => before[name].refusal !== null)) {
    return
  }
  const { inputs } = before.sqlite
  check(
    "output-key: a source compiled in a directory of its own is found there, with its headers",
    "runtime/sqlite/nish-sqlite.c" in inputs && "runtime/nish.h" in inputs && !("runtime" in inputs),
    Object.keys(inputs).join("\n")
  )

  check(
    "output-key: a header found through a package's include directory is listed, and not all of runtime/",
    "tests/link/sent" in before.sent.inputs && !("runtime" in before.sent.inputs),
    Object.keys(before.sent.inputs).join("\n")
  )

  check(
    "output-key: a C++ source is listed, whichever way its name ends",
    ["probe.cpp", "other.cc"].every((f) => `tests/link/cxx/${f}` in before.cxx.inputs),
    Object.keys(before.cxx.inputs).join("\n")
  )

  // `sqlite` is compiled in a temporary directory with a new name each time.
  for (const [name, what] of [
    ["sent", "the header an earlier compile left in build/"],
    ["sqlite", "the name of the link recipe's temporary directory"],
  ]) {
    const again = movedBy(before[name], await outputKey(base, nish(base), name))
    check(`output-key: ${what} moves nothing`, again === null, JSON.stringify(again))
  }

  const speed = [...new Tree(root).speedLinked()].sort().join(",")
  const linked = [...SPEED_LINK.keys()].sort().join(",")
  check("output-key: reads tests/speed-link.txt as the harness does", speed === linked, `${speed}\n${linked}`)

  // Each edit is made in a checkout of its own, at a path of its own, so an
  // edit that must move nothing also shows that the path is in neither hash.
  await pool(EDITS, defaultJobs(), async ([what, name, half, edit], i) => {
    const tree = twinOf(base, path.join(scratch, `edit-${i}`))
    edit(tree)
    const moved = path.join(tree.top, "build", "moved")
    const key = await outputKey(tree.top, fs.existsSync(moved) ? moved : nish(tree.top), name)
    const move = movedBy(before[name], key)
    const says = { output: "is a new `output`", link: "is a new `link` and the same `output`" }
    check(
      `output-key: ${what} ${half === null ? "moves nothing" : says[half]}`,
      (move?.because ?? null) === half,
      JSON.stringify(move)
    )
    fs.rmSync(tree.top, { recursive: true, force: true })
  })

  // The compiler writes how deep the entry is into the symbols of std/, so a
  // checkout at another depth compiles to other text for the same program. The
  // blank, the `#` and the `$` are what clang escapes in the list of headers,
  // and the `é` is two bytes in every file that names the checkout.
  const deep = path.join(scratch, "three", "levels #2", "é down $3")
  fs.mkdirSync(path.dirname(deep), { recursive: true })
  const deeper = movedBy(before.prog, await outputKey(twinOf(base, deep).top, nish(deep), "prog"))
  check(
    "output-key: a checkout at another depth, at a path clang escapes, gives the same key",
    deeper === null,
    JSON.stringify(deeper)
  )

  // A source whose headers cannot be listed stands for all of runtime/, so a
  // file no compile reads moves the key then, and only then.
  const lost = twinOf(base, path.join(scratch, "lost"))
  lost.edit("scripts/build.sh", "    --link-depends)\n", "    --link-depends-moved)\n")
  const unlisted = await outputKey(lost.top, nish(lost.top), "prog")
  lost.append("runtime/runtime-wasm.c", "/* moved */\n")
  const reread = await outputKey(lost.top, nish(lost.top), "prog")
  check(
    "output-key: a program whose sources cannot be resolved reads all of runtime/",
    unlisted.refusal === null && "runtime" in unlisted.inputs && unlisted.link !== reread.link,
    JSON.stringify({ unlisted, reread })
  )

  const gone = twinOf(base, path.join(scratch, "gone"))
  gone.edit(
    "scripts/build.sh",
    "    --link-depends)\n",
    '    --link-depends) echo "x.o: /no/such/header.h"; exit 0 ;;\n    --link-depends-moved)\n'
  )
  const missing = await outputKey(gone.top, nish(gone.top), "prog")
  check(
    "output-key: a list of headers with a file that is not there stands for all of runtime/",
    missing.refusal === null && "runtime" in missing.inputs,
    JSON.stringify(missing)
  )

  // Two bytes that are both bad utf8 read as one character there.
  const byte = (octal) => {
    const tree = twinOf(base, path.join(scratch, `byte-${octal}`))
    compilerThat(
      '*" --link "*',
      `for a in "$@"; do case "$a" in */out/) printf '\\${octal}' >> "$a/main.ll" ;; esac; done`
    )(tree)
    return outputKey(tree.top, path.join(tree.top, "build", "moved"), "prog")
  }
  const bytes = movedBy(await byte("376"), await byte("377"))
  check(
    "output-key: one byte of a file the compiler writes is a new `output`",
    bytes?.because === "output",
    JSON.stringify(bytes)
  )

  // The recipe's questions go to the compiler the caller's `CC` names. It is asked
  // for `-###` through the stand-in alone; the lists of headers ask it the others.
  const asked = path.join(scratch, "asked")
  fs.writeFileSync(path.join(scratch, "cc"), `#!/bin/sh\necho "$*" >> '${asked}'\nexec clang "$@"\n`, {
    mode: 0o755,
  })
  const wasCc = process.env.CC
  process.env.CC = path.join(scratch, "cc")
  try {
    await outputKey(base, nish(base), "cxx")
  } finally {
    if (wasCc === undefined) {
      delete process.env.CC
    } else {
      process.env.CC = wasCc
    }
  }
  const questions = fs.existsSync(asked) ? fs.readFileSync(asked, "utf8") : ""
  check(
    "output-key: a question about the C compiler goes to the one `CC` names",
    questions.includes("-###"),
    questions
  )

  // A variable the link recipe reads is an input; one it does not read is not.
  const withEnv = async (name) => {
    const was = process.env[name]
    process.env[name] = `${was ?? ""} `
    try {
      return movedBy(before.wasm, await outputKey(base, nish(base), "wasm"))
    } finally {
      if (was === undefined) {
        delete process.env[name]
      } else {
        process.env[name] = was
      }
    }
  }
  const read = await withEnv("NISH_SQLITE_CFLAGS")
  const unread = await withEnv("NISH_OUTPUT_KEY_UNREAD")
  check(
    "output-key: a NISH_ variable scripts/build.sh reads is a new `link`, and one it does not read moves nothing",
    read?.because === "link" && unread === null,
    JSON.stringify({ read, unread })
  )

  const strays = [...FLAKY.keys()].filter((name) => !fs.existsSync(path.join(root, "tests", "link", name)))
  check("output-key: every program called flaky is in tests/link", strays.length === 0, strays.join(", "))

  // The programs it cannot vouch for, each with the reason it gives.
  const refused = twinOf(base, path.join(scratch, "refused"))
  const later = Object.values(SECTION_LINKS).flat()[0]
  const reasons = { ...REFUSALS, [later]: /later section/ }
  for (const name of FLAKY.keys()) {
    reasons[name] = /^flaky: /
  }
  for (const name of [later, ...FLAKY.keys()]) {
    fs.mkdirSync(path.join(refused.top, "tests", "link", name), { recursive: true })
    refused.write(`tests/link/${name}/main.ts`, MAIN)
  }
  for (const [name, why] of Object.entries(reasons)) {
    const { refusal } = await outputKey(refused.top, nish(refused.top), name)
    check(`output-key: ${name} has no key, and the reason says why`, why.test(refusal ?? ""), String(refusal))
  }
  refused.write("build/silent", "#!/bin/sh\nexit 0\n", 0o755)
  const silent = await outputKey(refused.top, path.join(refused.top, "build", "silent"), "prog")
  check(
    "output-key: a compile that calls no C compiler has no key",
    silent.refusal?.startsWith("no C compiler call") === true,
    JSON.stringify(silent)
  )
  let foreign = ""
  try {
    await outputKey(base, NISH, "prog")
  } catch (error) {
    foreign = error.message
  }
  check(
    "output-key: a compiler outside the checkout is an error",
    foreign.includes("would read another std/"),
    foreign
  )

  // The script: what moved, what has no key and what is new, and nothing else.
  const head = twinOf(base, path.join(scratch, "head"))
  head.append("tests/link/prog/expected.stdout", "moved\n")
  fs.mkdirSync(path.join(head.top, "tests/link/added"))
  head.write("tests/link/added/main.ts", MAIN)
  fs.rmSync(path.join(head.top, "tests/link/sqlite"), { recursive: true })
  const script = (...args) =>
    spawnSync(process.execPath, [path.join(root, "scripts", "output-moved.mjs"), ...args], {
      cwd: root,
      encoding: "utf8",
      timeout: 300_000,
    })
  const trees = [
    "--base",
    base,
    "--base-compiler",
    nish(base),
    "--tree",
    head.top,
    "--compiler",
    nish(head.top),
  ]
  const list = script(...trees)
  const cwds = [...CWDS].sort().join(",")
  check(
    "output-moved: lists the programs that moved, are new or have no key, for `--links`",
    list.status === 0 && list.stdout === `added,broken,${cwds},outside,prog,reaches,refused\n`,
    shown(list)
  )
  const json = script(...trees, "--json", "--links", "prog,wasm,added")
  const answer = json.status === 0 ? JSON.parse(json.stdout) : null
  check(
    "output-moved: --json says which hash moved, and `--links` looks at those programs only",
    JSON.stringify(answer) ===
      JSON.stringify({
        programs: 3,
        keyed: 2,
        moved: [
          { name: "added", because: "no key", detail: "in the base: no such program" },
          { name: "prog", because: "link", detail: "tests/link/prog" },
        ],
      }),
    shown(json)
  )
  // As CI has it: each side in slices, each slice through JSON, then put together.
  const partsOf = async (was, now, links) => {
    const slices = [links.filter((_, i) => i % 2 === 0), links.filter((_, i) => i % 2 === 1)]
    const parts = []
    for (const [side, of] of [
      ["base", was],
      ["head", now],
    ]) {
      for (const slice of slices) {
        parts.push(JSON.parse(JSON.stringify({ side, keys: await sideKeys(of, slice) })))
      }
    }
    return parts
  }
  const compared = async (links, compiler = nish(head.top)) => {
    const parts = await partsOf({ tree: base, compiler: nish(base) }, { tree: head.top, compiler }, links)
    const { moved, ...rest } = mergeKeys(links, parts)
    return { ...rest, moved: moved.map(({ name, because, detail }) => [name, because, detail].join(": ")) }
  }
  const all = await compared(["wasm", "refused", "prog", "added"])
  check(
    "output-key: the comparison lists what moved, what is new and what has no key in either checkout",
    all.programs === 4 &&
      all.moved.length === 3 &&
      all.moved[0] === "added: output: in the base: no such program" &&
      all.moved[1] === "prog: link: tests/link/prog" &&
      /^refused: no key: the compile is refused/.test(all.moved[2]),
    JSON.stringify(all.moved)
  )
  const headKey = await outputKey(head.top, nish(head.top), "prog")
  check(
    "output-key: the comparison hands on the head's own keys, and why a program has none",
    Object.keys(all.keys).sort().join() === "added,prog,refused,wasm" &&
      JSON.stringify(all.keys.prog) ===
        JSON.stringify({ output: headKey.output, link: headKey.link, refusal: null }) &&
      /compile is refused/.test(all.keys.refused.refusal),
    JSON.stringify(all.keys)
  )
  compilerThat('*" --link "*', "echo moved >&2; status=1")(head)
  const other = await compared(["broken", "wasm"], path.join(head.top, "build", "moved"))
  check(
    "output-key: a program that lost its key, or that the two compilers refuse in different words, moved",
    other.moved.length === 2 &&
      other.moved[0].startsWith("broken: output: ") &&
      other.moved[1].startsWith("wasm: output: "),
    JSON.stringify(other.moved)
  )
  // Both say the same first 300 characters, which is as much as a refusal quotes.
  const ending = (word) => {
    compilerThat("*", `printf '%0400d ${word}' 0 >&2`)(head)
    const named = path.join(head.top, "build", `ends-${word}`)
    fs.renameSync(path.join(head.top, "build", "moved"), named)
    return { tree: head.top, compiler: named }
  }
  const one = ending("one")
  const late = mergeKeys(["broken"], await partsOf(one, ending("two"), ["broken"]))
  const alikeParts = await partsOf(one, one, ["broken"])
  const alike = mergeKeys(["broken"], alikeParts)
  check(
    "output-key: two refusals that differ only past what is quoted moved, and the same one twice did not",
    late.moved[0]?.because === "output" && alike.moved[0]?.because === "no key",
    JSON.stringify([late.moved, alike.moved])
  )
  // A program no slice answers for must stop the comparison, not read as one that stayed.
  const refusedBy = (wanted, parts) => {
    try {
      return `merged ${mergeKeys(wanted, parts).programs}`
    } catch (error) {
      return error.message
    }
  }
  const [baseSide] = alikeParts
  const uneven = {
    "a slice missing": [refusedBy(["broken"], [baseSide]), "the parts of the head lack 1 of 1"],
    "a slice twice": [refusedBy(["broken"], [...alikeParts, baseSide]), "two parts of the base hold broken"],
    "a program of another tree": [refusedBy([], alikeParts), "hold 1 unknown ones: broken"],
    "a side of no name": [refusedBy(["broken"], [{ ...baseSide, side: "main" }]), "of the side main"],
  }
  check(
    "output-key: a comparison with a slice missing or doubled, or of other programs, is refused",
    Object.values(uneven).every(([said, want]) => said.includes(want)),
    JSON.stringify(uneven)
  )
  const parted = path.join(scratch, "parts")
  const keyed = (...args) =>
    spawnSync(process.execPath, [path.join(root, "tests", "output-key.js"), ...args], { encoding: "utf8" })
  fs.mkdirSync(parted, { recursive: true })
  fs.writeFileSync(path.join(parted, "base-1.json"), JSON.stringify(baseSide))
  const short = keyed("--merge", parted, "--out", path.join(parted, "compared"))
  const third = keyed("--side", "head", "--tree", head.top, "--compiler", "x", "--slice", "3/2", "--out", "x")
  check(
    "output-key: the script exits 2 and writes no list when a slice is missing, or when the slice asked for is none",
    short.status === 2 &&
      /lack \d+ of \d+ programs/.test(short.stderr) &&
      !fs.existsSync(path.join(parted, "compared")) &&
      third.status === 2 &&
      third.stderr.includes("--slice"),
    shown(short) + shown(third)
  )
  const odd = script(...trees, "--links", "prog,wasm", "--jobs", "4x")
  check(
    "output-moved: a `--jobs` that is no number is the default, as it is to tests/run.js",
    odd.status === 0 && odd.stdout === "prog\n",
    shown(odd)
  )
  const nobody = script(...trees, "--links", "prog,sqlite")
  check(
    "output-moved: exits 2 for a name in `--links` the tree has no program for",
    nobody.status === 2 && nobody.stderr.includes("no such name: sqlite"),
    shown(nobody)
  )
  for (const empty of ["", ","]) {
    const none = script(...trees, "--links", empty)
    check(
      `output-moved: exits 2 for \`--links "${empty}"\`, which names no program`,
      none.status === 2 && none.stdout === "" && none.stderr.includes("--links names no program"),
      shown(none)
    )
  }
  const near = script(
    ...["--base", base, "--base-compiler", path.relative(root, nish(base)), "--tree", head.top],
    ...["--compiler", path.relative(root, nish(head.top)), "--links", "prog,wasm"]
  )
  check(
    "output-moved: a compiler named from the caller's directory is the one there",
    near.status === 0 && near.stdout === "prog\n",
    shown(near)
  )
  head.write("build/idle", "#!/bin/sh\nexit 0\n", 0o644)
  const idle = spawnSync(
    process.execPath,
    [
      path.join(root, "scripts", "output-moved.mjs"),
      ...["--base", base, "--base-compiler", nish(base), "--tree", head.top],
      ...["--compiler", path.join(head.top, "build", "idle"), "--links", "prog"],
    ],
    { cwd: root, encoding: "utf8", timeout: 60_000 }
  )
  check(
    "output-moved: exits 2 at once for a compiler that cannot be started",
    idle.status === 2 && idle.stderr.includes("EACCES"),
    shown(idle)
  )
  const bare = script()
  check(
    "output-moved: exits 2 without a base",
    bare.status === 2 && bare.stderr.includes("--base <tree>"),
    shown(bare)
  )
}
