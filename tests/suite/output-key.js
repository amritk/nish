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
import { FLAKY, outputKey } from "../output-key.js"
import { defaultJobs, pool } from "../pool.js"
import { NISH, buildDir, check, picks, root, selects, shown } from "./harness.js"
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
    '  console.log(padStart(twice(one()) === 2 ? "ab" : "c", new JsonNumberString("ab").size() + own.width, "."))\n' +
    '  console.log(readFileSync("examples/data.txt").unwrapOr(""))\n' +
    '  console.log(readFileSync("./std/license.txt").unwrapOr(""))\n' +
    '  console.log(readFileSync("package.json").unwrapOr(""))\n' +
    '  console.log(readFileSync("../shelf/notes.txt").unwrapOr(""))\n}\n',
  "shelf/notes.txt": "notes\n",
  // Imports a module of std/ by its path, which is the compile's to follow.
  "direct/main.ts":
    'import { padStart } from "../../../std/text.ts"\n\nexport const main = (): void => {\n' +
    '  console.log(padStart("ab", 4, "."))\n}\n',
  "prog/expected.stdout": "..ab\n",
  "prog/node_modules/one/package.json":
    '{ "name": "one", "version": "1.0.0", "exports": { ".": { "nish": "./index.ts" } } }\n',
  "prog/node_modules/one/index.ts": "export const one = (): i32 => 1\n",
  "lib/twice.ts": "export const twice = (n: i32): i32 => n * 2\n",
  "wasm/main.ts": MAIN,
  "wasm/args": "--target wasm32-unknown-unknown\n",
  // `--emit-header` writes to the checkout's own build/, outside the compile's directory.
  "sent/main.ts": `export const same = (n: i32): i32 => n\n\n${MAIN}`,
  "sent/args": "--emit-header build/test/link/sent/nish.h\n",
  "sent/package.json":
    '{ "name": "sent", "private": true, "nish": { "link": { "sources": ["probe.c"], "includeDirs": ["inc"] } } }\n',
  "sent/probe.c": '#include "../../../build/test/link/sent/nish.h"\n#include "probe.h"\n',
  "sent/inc/probe.h": "#define PROBE 1\n",
  // The recipe asks the compiler itself which C++ library to link.
  "cxx/main.ts": MAIN,
  "cxx/package.json": '{ "name": "cxx", "private": true, "nish": { "link": { "sources": ["probe.cpp"] } } }\n',
  "cxx/probe.cpp": "int probe() { return 1; }\n",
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
  "cwd/main.ts":
    'import { readdirSync } from "nish:fs"\n\nexport const main = (): void => {\n  console.log(readdirSync(".").isOk() ? 1 : 0)\n}\n',
}

/**
 * The real compiler behind a script, which can answer something else on one of
 * the compiles a program gets and leave the others alone. It sits in the same `build/`,
 * so the compiler it starts finds the same `std/`.
 */
const wrapped = (when, then) => `#!/bin/sh
here=$(dirname "$0")
"$here/nish" "$@"
status=$?
case " $* " in ${when}) ${then} ;; esac
exit $status
`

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
    "std/license.txt": "terms\n",
    "docs/prose.md": "prose\n",
  }
  for (const [rel, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(top, rel)), { recursive: true })
    fs.writeFileSync(path.join(top, rel), text)
  }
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
  const at = (rel) => path.join(to, rel)
  const write = (rel, text, mode) => {
    fs.rmSync(at(rel), { force: true })
    fs.writeFileSync(at(rel), text, { mode })
  }
  return {
    top: to,
    write,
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
  [
    "the compiler's answer to the build",
    "prog",
    "output",
    (t) => t.write("build/moved", wrapped('*" --link "*', "echo moved >&2"), 0o755),
  ],
  [
    "the compiler's answer to --emit-panics",
    "prog",
    "output",
    (t) => t.write("build/moved", wrapped('*" --emit-panics "*', "echo moved >&2"), 0o755),
  ],
  [
    "the compiler's answer for the wasm32 target",
    "wasm",
    "output",
    (t) => t.write("build/moved", wrapped('*" --target wasm32"*', "echo moved >&2"), 0o755),
  ],
  [
    "the compiler's answer for the host, for a wasm32 program",
    "wasm",
    "output",
    (t) => t.write("build/moved", wrapped('*" --target "*) ;; *" --link "*', "echo moved >&2"), 0o755),
  ],
  [
    "the compiler's portability warnings",
    "portable",
    "output",
    (t) => t.write("build/moved", wrapped('*" --warn-portability "*', "echo moved"), 0o755),
  ],
  [
    "the compiler's answer to --emit-capabilities",
    "strict",
    "output",
    (t) => t.write("build/moved", wrapped('*" --emit-capabilities "*', "echo moved >&2"), 0o755),
  ],
  [
    "the compiler's answer to --emit-panics for a closed world",
    "strict",
    "output",
    (t) => t.write("build/moved", wrapped('*" --link "*" --emit-panics "*', "echo moved >&2"), 0o755),
  ],
  [
    "the compiler's answer to --allow-panics, for a program built without it",
    "strict",
    null,
    (t) => t.write("build/moved", wrapped('*" --allow-panics "*', "echo moved >&2"), 0o755),
  ],
  [
    "a file the compiler writes",
    "prog",
    "output",
    (t) =>
      t.write(
        "build/moved",
        wrapped(
          '*" --link "*',
          'for a in "$@"; do case "$a" in */out/) echo ";" >> "$a/main.ll" ;; esac; done'
        ),
        0o755
      ),
  ],
  [
    "a file `args` sends to build/",
    "sent",
    "output",
    (t) => t.write("build/moved", wrapped("*", 'echo "// moved" >> build/test/link/sent/nish.h'), 0o755),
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
    "a comment in a directory the program imports",
    "prog",
    "link",
    (t) => t.append("tests/link/lib/twice.ts", "// moved\n"),
  ],
  [
    "a C source the program links",
    "prog",
    "link",
    (t) => t.append("runtime/runtime-text.c", "/* moved */\n"),
  ],
  ["a header of a C source", "prog", "link", (t) => t.append("runtime/nish.h", "/* moved */\n")],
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
]

/** The programs with no key, and what the reason has to say. */
const REFUSALS = {
  refused: /compile is refused/,
  broken: /build failed, exit 1/,
  reaches: /imports/,
  outside: /outside the checkout/,
  cwd: /reads from the working directory/,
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

  const names = ["prog", "wasm", "sent", "portable", "strict", "sqlite", "direct", "cxx"]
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

  // `sqlite` is compiled in a temporary directory with a new name each time.
  for (const [name, what] of [
    ["sent", "the header an earlier compile left in build/"],
    ["sqlite", "the name of the link recipe's temporary directory"],
  ]) {
    const again = movedBy(before[name], await outputKey(base, nish(base), name))
    check(`output-key: ${what} moves nothing`, again === null, JSON.stringify(again))
  }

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
  // checkout at another depth compiles to other text for the same program.
  const deep = path.join(scratch, "three", "levels", "down")
  fs.mkdirSync(path.dirname(deep), { recursive: true })
  const deeper = movedBy(before.prog, await outputKey(twinOf(base, deep).top, nish(deep), "prog"))
  check("output-key: a checkout at another depth gives the same key", deeper === null, JSON.stringify(deeper))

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

  // The programs it cannot vouch for, each with the reason it gives.
  const refused = twinOf(base, path.join(scratch, "refused"))
  const later = Object.values(SECTION_LINKS).flat()[0]
  const reasons = { ...REFUSALS, [later]: /later section/ }
  for (const name of Object.keys(FLAKY)) {
    reasons[name] = /^flaky: /
  }
  for (const name of [later, ...Object.keys(FLAKY)]) {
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
  const moved = (...extra) =>
    spawnSync(
      process.execPath,
      [
        path.join(root, "scripts", "output-moved.mjs"),
        ...["--base", base, "--base-compiler", nish(base), "--tree", head.top, "--compiler", nish(head.top)],
        ...extra,
      ],
      { cwd: root, encoding: "utf8", timeout: 300_000 }
    )
  const list = moved()
  check(
    "output-moved: lists the programs that moved, are new or have no key, for `--links`",
    list.status === 0 && list.stdout === "added,broken,cwd,outside,prog,reaches,refused\n",
    shown(list)
  )
  const json = moved("--json", "--links", "prog,wasm,added")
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
  const bare = spawnSync(process.execPath, [path.join(root, "scripts", "output-moved.mjs")], {
    encoding: "utf8",
    timeout: 60_000,
  })
  check(
    "output-moved: exits 2 without a base",
    bare.status === 2 && bare.stderr.includes("--base <tree>"),
    shown(bare)
  )
}
