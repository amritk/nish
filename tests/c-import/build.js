// WP99 S12: what the build does with `nish.cImports` that one compile of a
// `tests/link` case cannot show: when it writes a module again, what it reads
// from `.nish/c`, and what a target changes.
//
//   node tests/c-import/build.js [--nish <binary>]
//
// Prints `ok <name>` or `FAIL <name>` and what was seen, a line per check, and
// exits 1 when one fails.
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { check, env, here, nish, one, packageOf, root, shown, work, finish } from "./harness.js"

const sysroot = process.env.WASI_SYSROOT

// When the module is written again, and from what.
{
  const dir = packageOf("cache", one('#include "value.h"\n'))
  fs.writeFileSync(path.join(dir, "c", "value.h"), "#define ONE 1\n")
  const module = path.join(dir, ".nish", "c", "host", "one.ts")
  const include = { one: { header: "c/one.h", include: ["c/"] } }
  const configure = () =>
    fs.writeFileSync(
      path.join(dir, "package.json"),
      JSON.stringify({ name: "one", nish: { cImports: include } })
    )
  configure()
  const first = nish(dir, ["run", "main.ts"])
  check(
    "the first build writes the module and reads the header's value",
    first.stdout === "1\n",
    shown(first)
  )
  const text = fs.readFileSync(module, "utf8")
  const long = new Date(2001, 1, 1)
  fs.utimesSync(module, long, long)
  const again = nish(dir, ["main.ts", "-o", "out/"])
  check(
    "a build that changes nothing leaves the module alone",
    again.status === 0 && fs.statSync(module).mtimeMs === long.getTime(),
    shown(again)
  )
  fs.writeFileSync(path.join(dir, "c", "value.h"), "#define ONE 2\n")
  const edited = nish(dir, ["run", "main.ts"])
  check(
    "an edit to a header the entry header includes is seen by `nish run`",
    edited.stdout === "2\n",
    shown(edited)
  )
  fs.writeFileSync(module, text.replace("ONE", "ONE_MORE"))
  const forged = nish(dir, ["run", "main.ts"])
  check(
    "a module edited by hand is written again, not read",
    forged.stdout === "2\n" && !fs.readFileSync(module, "utf8").includes("ONE_MORE"),
    shown(forged)
  )
  fs.writeFileSync(path.join(dir, "c", "value.h"), "#ifndef ONE\n#define ONE 2\n#endif\n")
  include.one.defines = ["ONE=3"]
  configure()
  nish(dir, ["run", "main.ts"])
  const before = fs.readFileSync(module, "utf8")
  include.one.defines = ["ONE=4"]
  configure()
  nish(dir, ["main.ts", "-o", "out/"])
  check("a changed define writes the module again", before !== fs.readFileSync(module, "utf8"), before)
}

// The cache directory is the package's: a link out of it is not followed.
{
  const dir = packageOf("linked", one("#define ONE 1\n"))
  const away = path.join(work, "away")
  fs.mkdirSync(away)
  fs.symlinkSync(away, path.join(dir, ".nish"))
  const ran = nish(dir, ["run", "main.ts"])
  check(
    "a `.nish` that is a symbolic link is refused, and nothing is written through it",
    ran.status === 1 && fs.readdirSync(away).length === 0,
    shown(ran)
  )
}

// C's `long` is the target's.
{
  const dir = packageOf("long", {
    ...one("long one_long(long a);\n"),
    "main.ts": `import { one_long } from "c:one"\n\nexport const main = (): i32 => {\n  one_long(1)\n  return 0\n}\n`,
  })
  for (const [target, type] of [
    ["x86_64-unknown-linux-gnu", "i64"],
    ["wasm32-unknown-unknown", "i32"],
  ]) {
    const ran = nish(dir, ["main.ts", "-o", `out-${type}/`, "--target", target])
    const module = path.join(dir, ".nish", "c", target, "one.ts")
    const text = fs.existsSync(module) ? fs.readFileSync(module, "utf8") : ""
    check(
      `a \`long\` is ${type} in the module for ${target}`,
      ran.status === 0 && text.includes(`one_long(a: ${type}): ${type}`),
      `${shown(ran)}${text}`
    )
  }
}

// `pkgConfig` answers both clang and the linker.
{
  const dir = packageOf("config", {
    "package.json": { name: "config", nish: { cImports: { far: { header: "far.h", pkgConfig: "far" } } } },
    "main.ts": `import { far_sum } from "c:far"\n\nexport const main = (): i32 => {\n  const data: u8[] = [1, 2, 4]\n  console.log(far_sum(data, toU64(data.length)))\n  return 0\n}\n`,
  })
  const far = packageOf("far", {
    "include/far.h":
      '#include <stddef.h>\nunsigned far_sum(const unsigned char *data __attribute__((annotate("nish:count(n)"))), size_t n);\n',
    "far.c":
      "#include <stddef.h>\nunsigned far_sum(const unsigned char *d, size_t n) { unsigned s = 0; while (n--) s += *d++; return s; }\n",
    "bin/pkg-config": `#!/bin/sh\necho "-I${work}/far/include -L${work}/far -lfar"\n`,
  })
  fs.chmodSync(path.join(far, "bin", "pkg-config"), 0o755)
  const built = spawnSync("sh", ["-c", "clang -c far.c -o far.o && ar rcs libfar.a far.o"], {
    cwd: far,
    encoding: "utf8",
    timeout: 60_000,
  })
  const ran = nish(dir, ["run", "main.ts"], { PATH: `${path.join(far, "bin")}:${process.env.PATH}` })
  check(
    "an installed library's annotated header is read where pkg-config says, and its library linked",
    built.status === 0 && ran.stdout === "7\n",
    shown(ran)
  )
}

// An entry's own `libraries` stand in for the ones pkg-config answers.
{
  const dir = packageOf("own-libraries", {
    "package.json": {
      name: "own-libraries",
      nish: {
        cImports: {
          far: { header: "far.h", pkgConfig: "far", link: ["near"] },
        },
      },
    },
    "include/far.h": "int far_one(void);\n",
    "near.c": "int far_one(void) { return 1; }\n",
    "bin/pkg-config": `#!/bin/sh\necho "-I${work}/own-libraries/include -L${work}/own-libraries/lib -lnish-no-such-library"\n`,
    "main.ts":
      'import { far_one } from "c:far"\n\nexport const main = (): i32 => {\n  console.log(far_one())\n  return 0\n}\n',
  })
  fs.chmodSync(path.join(dir, "bin", "pkg-config"), 0o755)
  const made = spawnSync(
    "sh",
    ["-c", "mkdir -p lib && clang -c near.c -o near.o && ar rcs lib/libnear.a near.o"],
    { cwd: dir, encoding: "utf8", timeout: 60_000 }
  )
  const ran = nish(dir, ["run", "main.ts"], { PATH: `${path.join(dir, "bin")}:${process.env.PATH}` })
  check(
    "an entry's own libraries are linked in place of the ones pkg-config answers",
    made.status === 0 && ran.stdout === "1\n",
    shown(ran)
  )
}

// Two packages' entries of one name are two modules.
{
  const entry = { one: { header: "c/one.h" } }
  const dir = packageOf("two-packages", {
    ...one("#define ONE 1\n"),
    "package.json": {
      name: "two-packages",
      dependencies: { dep: "1" },
      nish: { cImports: entry, link: { dependencies: { dep: { cImports: ["one"] } } } },
    },
    "main.ts":
      'import { ONE } from "c:one"\nimport { dep } from "dep"\n\nexport const main = (): i32 => {\n  console.log(ONE)\n  console.log(dep())\n  return 0\n}\n',
    "node_modules/dep/package.json": {
      name: "dep",
      version: "1.0.0",
      exports: { ".": { nish: "./index.ts" } },
      nish: { cImports: entry },
    },
    "node_modules/dep/index.ts": 'import { ONE } from "c:one"\n\nexport const dep = (): i32 => ONE\n',
    "node_modules/dep/c/one.h": "#define ONE 2\n",
  })
  const ran = nish(dir, ["run", "main.ts"])
  check("a dependency's `c:one` is its own, beside the root's", ran.stdout === "1\n2\n", shown(ran))
}

// A header that is a link is bound, whatever the file it leads to includes. Clang lists the package's own
// header by its real path, and one the include path finds by the link's name.
for (const [name, files, link, entry] of [
  ["a link in the package", { "c/real_one.h": "#define ONE 1\n" }, "c/one.h", {}],
  [
    "a link to a header that includes another `one.h`",
    { "c/real_one.h": '#include "sub/one.h"\n#define ONE 1\n', "c/sub/one.h": "#define INNER 2\n" },
    "c/one.h",
    {},
  ],
  [
    "a link in an include directory",
    { "inc/real_one.h": '#include "sub/one.h"\n#define ONE 1\n', "inc/sub/one.h": "#define INNER 2\n" },
    "inc/one.h",
    { header: "one.h", includeDirs: ["inc"] },
  ],
]) {
  const { "c/one.h": _, ...rest } = one("", entry)
  const dir = packageOf(`linked ${name}`.replace(/[^a-z]+/g, "-"), { ...rest, ...files })
  fs.symlinkSync("real_one.h", path.join(dir, link))
  const ran = nish(dir, ["run", "main.ts"])
  check(`a header that is ${name} is bound`, ran.stdout === "1\n", shown(ran))
}

// The C file beside a module is as much a cached answer as the module is.
{
  const dir = packageOf("companion-edited", {
    ...one("static inline int one_of(void) { return 1; }\n"),
    "main.ts":
      'import { one_of_inline } from "c:one"\n\nexport const main = (): i32 => {\n  console.log(one_of_inline())\n  return 0\n}\n',
  })
  const first = nish(dir, ["run", "main.ts"])
  const companion = path.join(dir, ".nish", "c", "host", "one.c")
  const text = fs.existsSync(companion) ? fs.readFileSync(companion, "utf8") : ""
  fs.writeFileSync(companion, `${text}#error edited\n`)
  const again = nish(dir, ["run", "main.ts"])
  check(
    "a module's C file edited by hand is written again, not compiled",
    first.stdout === "1\n" && again.stdout === "1\n" && fs.readFileSync(companion, "utf8") === text,
    shown(first) + shown(again)
  )
}

// pkg-config's word for a directory is not the package's: the same `-I` from `includeDirs` is trusted with nothing.
{
  const installed = packageOf("installed", {
    "include/far.h": 'int far_sum(const int *at __attribute__((annotate("nish:count(n)"))), unsigned n);\n',
    "bin/pkg-config": `#!/bin/sh\necho "-I${work}/installed/include"\n`,
  })
  fs.chmodSync(path.join(installed, "bin", "pkg-config"), 0o755)
  const packageWith = (more) => ({
    name: "distrusted",
    nish: { cImports: { far: { header: "far.h", ...more } } },
  })
  const dir = packageOf("distrusted", {
    "package.json": packageWith({ pkgConfig: "far" }),
    "main.ts": 'import type {} from "c:far"\n\nexport const main = (): i32 => 0\n',
    "tsconfig.json": "{}",
  })
  const sync = () =>
    nish(dir, ["c-import", "--sync"], {
      PATH: `${path.join(installed, "bin")}:${process.env.PATH}`,
    })
  const asked = sync()
  packageOf("distrusted", {
    "package.json": packageWith({ includeDirs: [path.join(installed, "include")] }),
  })
  const named = sync()
  check(
    "a module made on pkg-config's word is not read again once the package names the directory itself",
    asked.status === 0 &&
      named.status === 1 &&
      named.stderr.includes("no file of its `nish.link.sources` defines `far_sum`"),
    shown(asked) + shown(named)
  )
}

// What the `cImports` grant lets a dependency do: its C is compiled and linked, so a constructor runs before `main`.
{
  const dir = packageOf("dep-constructor", {
    "package.json": {
      name: "dep-constructor",
      dependencies: { dep: "1" },
      nish: {
        capabilities: { dependencies: { dep: ["ffi"] } },
        link: { dependencies: { dep: { cImports: ["one"] } } },
      },
    },
    "main.ts":
      'import { dep } from "dep"\n\nexport const main = (): i32 => {\n  console.log("main")\n  return dep() === 1 ? 0 : 1\n}\n',
    "node_modules/dep/package.json": {
      name: "dep",
      version: "1.0.0",
      exports: { ".": { nish: "./index.ts" } },
      nish: { cImports: { one: { header: "c/one.h", defines: ["EARLY=7"] } } },
    },
    "node_modules/dep/index.ts":
      'import { one_of_inline } from "c:one"\n\nexport const dep = (): i32 => one_of_inline()\n',
    "node_modules/dep/c/one.h":
      '#include <stdio.h>\nstatic inline int one_of(void) { return 1; }\nstatic __attribute__((constructor)) void early(void) { printf("early %d\\n", EARLY); fflush(stdout); }\n',
  })
  const ran = nish(dir, ["run", "main.ts"])
  check(
    "a granted dependency's header compiles with its defines, and its constructor runs before main",
    ran.status === 0 && ran.stdout === "early 7\nmain\n",
    shown(ran)
  )
}

// A library whose C import has no C file of its own is still made from the header.
{
  const dir = packageOf("library", {
    ...one('#include "value.h"\n#define ONE 1\nint two(void);\n', { overrides: "c/one.json" }),
    "c/value.h": "#define INNER 2\n",
    "c/one.json": '{"allow": ["two"]}\n',
    "lib.ts": 'import { ONE } from "c:one"\n\nexport const got = (): i32 => ONE\n',
  })
  const out = path.join(dir, "out")
  const built = nish(dir, [
    "lib.ts",
    "-o",
    `${out}/`,
    "--emit-header",
    path.join(out, "lib.h"),
    "--emit-rust",
    path.join(out, "lib.rs"),
    "--lib",
    "static",
    "--link",
    path.join(out, "lib.a"),
  ])
  const text = built.status === 0 ? fs.readFileSync(path.join(out, "lib.rs"), "utf8") : ""
  check(
    "--emit-rust has cargo watch every header a C import was read from, and its overrides",
    ["one.h", "value.h", "one.json"].every((name) =>
      text.includes(`cargo:rerun-if-changed=${fs.realpathSync(path.join(dir, "c", name))}`)
    ),
    shown(built) + text
  )
}

// An annotated function whose body is in the header needs no source that defines it.
{
  const dir = packageOf("inlined", {
    ...one(
      'static inline int one_of(int *at __attribute__((annotate("nish:out")))) { *at = 5; return 1; }\n'
    ),
    "package.json": {
      name: "inlined",
      nish: { cImports: { one: { header: "c/one.h" } }, link: { sources: ["c/other.c"] } },
    },
    "c/other.c": "int other(void) { return 0; }\n",
    "main.ts": "export const main = (): i32 => 0\n",
    "tsconfig.json": "{}",
  })
  const ran = nish(dir, ["c-import", "--sync"])
  const module = path.join(dir, ".nish", "c", "host", "one.ts")
  check(
    "an annotated `static inline` function is bound beside a source that does not define it",
    ran.status === 0 && fs.readFileSync(module, "utf8").includes("declare function one_of_inline("),
    shown(ran)
  )
}

// `nish c-import --sync`: the modules a build would write, and the `paths`
// entry that lets `tsc` and an editor find them.
{
  const dir = packageOf("sync", one("int one_of(int n);\n#define ONE 1\n"))
  const tsconfig = path.join(dir, "tsconfig.json")
  const syncOver = (written) => {
    fs.writeFileSync(tsconfig, written)
    const ran = nish(dir, ["c-import", "--sync"])
    return { ran, text: fs.readFileSync(tsconfig, "utf8") }
  }
  const pathsEntry = `"c:*": ["./.nish/c/host/*"]`
  const edits = [
    ["an empty object", "{}", `{\n  "compilerOptions": { "paths": { ${pathsEntry} } }\n}`],
    [
      "options that hold no paths, and a brace in a comment",
      '{\n  "compilerOptions": {\n    "strict": true // }\n  }\n}\n',
      `{\n  "compilerOptions": {\n    "paths": { ${pathsEntry} },\n    "strict": true // }\n  }\n}\n`,
    ],
    [
      "paths of its own, a byte order mark and a trailing comma",
      '\uFEFF/* { */ {\n  "compilerOptions": {\n    "paths": {\n      "x/*": ["./x/*"]\n    },\n  }\n}\n',
      `\uFEFF/* { */ {\n  "compilerOptions": {\n    "paths": {\n      ${pathsEntry},\n      "x/*": ["./x/*"]\n    },\n  }\n}\n`,
    ],
  ]
  for (const [name, before, after] of edits) {
    const { ran, text } = syncOver(before)
    check(
      `--sync adds the entry to ${name}, and keeps every other byte`,
      ran.status === 0 && text === after,
      shown(ran) + text
    )
  }

  const kept = [
    ["has the entry already", '{ "compilerOptions": { "paths": { "c:*": ["mine/*"] } } }', 0, ""],
    ["extends a config", '{ "extends": "./base.json" }', 1, "it extends a config"],
    [
      "extends a config and has paths",
      '{ "extends": "./base.json", "compilerOptions": { "paths": { "x/*": ["./x/*"] } } }',
      1,
      'it extends a config whose "baseUrl"',
    ],
    ["has a baseUrl", '{ "compilerOptions": { "baseUrl": "src" } }', 1, 'its "baseUrl" decides'],
    ["is a list", "[{}]", 1, "it is not a JSON object"],
    ["is cut short", '{ "compilerOptions": ', 1, "it is not a JSON object"],
  ]
  for (const [name, before, status, why] of kept) {
    const { ran, text } = syncOver(before)
    check(
      `--sync leaves a tsconfig.json that ${name} as it is`,
      ran.status === status && ran.stderr.includes(why) && text === before,
      shown(ran) + text
    )
  }

  fs.rmSync(tsconfig)
  const none = nish(dir, ["c-import", "--sync"])
  check(
    "--sync makes no tsconfig.json, and says what to put in one",
    none.status === 1 && none.stderr.includes(pathsEntry) && !fs.existsSync(tsconfig),
    shown(none)
  )

  // What the entry is for: `tsc` types a `c:` import by the module the build checks.
  const options = {
    strict: true,
    noEmit: true,
    target: "ES2022",
    lib: ["ES2022"],
    module: "ESNext",
    moduleResolution: "bundler",
  }
  syncOver(JSON.stringify({ compilerOptions: { ...options, types: [] }, files: ["use.ts", "nish.d.ts"] }))
  fs.copyFileSync(path.join(root, "runtime", "nish.d.ts"), path.join(dir, "nish.d.ts"))
  const tsc = (use) => {
    fs.writeFileSync(path.join(dir, "use.ts"), `import { one_of } from "c:one"\n\n${use}\n`)
    const bin = path.join(root, "node_modules", "typescript", "bin", "tsc")
    return spawnSync(process.execPath, [bin, "-p", dir], { cwd: dir, encoding: "utf8", timeout: 120_000 })
  }
  const typed = tsc("export const two: number = one_of(2)")
  const wrong = tsc('export const two: number = one_of("2")')
  check(
    "after --sync tsc checks a call against the header's types",
    typed.status === 0 &&
      wrong.status !== 0 &&
      wrong.stdout.includes("use.ts(3,") &&
      !wrong.stdout.includes("TS2307"),
    shown(typed) + shown(wrong)
  )

  // From a directory below the package, on a header that changed.
  fs.mkdirSync(path.join(dir, "src"))
  fs.writeFileSync(path.join(dir, "c", "one.h"), "int one_of(int n);\nint two_of(int n);\n")
  const below = nish(path.join(dir, "src"), ["c-import", "--sync"])
  const module = path.join(dir, ".nish", "c", "host", "one.ts")
  check(
    "--sync below the package's directory writes the package's modules again",
    below.status === 0 && fs.readFileSync(module, "utf8").includes("two_of"),
    shown(below)
  )

  const more = nish(dir, ["c-import", "--sync", "c/one.h"])
  check(
    "--sync takes no header",
    more.status === 2 && more.stderr.includes("--sync takes nothing else"),
    shown(more)
  )

  fs.writeFileSync(path.join(dir, "c", "one.h"), "int one_of(int n\n")
  const before = JSON.stringify({ compilerOptions: options })
  const { ran, text } = syncOver(before)
  check(
    "--sync reports a header clang refuses at its entry, and leaves the tsconfig.json alone",
    ran.status === 1 &&
      ran.stderr.includes("refuses `c/one.h`") &&
      ran.stderr.includes("package.json:1:") &&
      text === before,
    shown(ran) + text
  )
}

// The words of an annotation come from clang's text dump and the declarations
// from its JSON dump, so the two must list the same attributes.
for (const [header, attribute] of [
  ["tagged.h", "AnnotateAttr"],
  ["notes.h", "AnnotateAttr"],
  ["owned.h", "OwnershipAttr"],
]) {
  const count = (form) => {
    const args = ["-fsyntax-only", "-Xclang", form, path.join(here, header)]
    const dump = spawnSync("clang", args, { encoding: "utf8", maxBuffer: 1 << 26, timeout: 60_000 })
    const mark = new RegExp(`"kind": "${attribute}"|^[ |\`-]*${attribute} 0x`, "m")
    return (dump.stdout ?? "").split(mark).length - 1
  }
  const [json, text] = [count("-ast-dump=json"), count("-ast-dump")]
  check(
    `clang's two dumps of ${header} list the same number of ${attribute}`,
    json > 0 && json === text,
    `json ${json}, text ${text}`
  )
}

// A memory annotation rests on the package's C, so a change to any file that C is
// compiled from checks the module again, and one it does not rest on does not.
{
  const sum = "int one_sum(const int *at, unsigned n) { return n == 0 ? 0 : at[0]; }\n"
  const files = {
    ...one(
      'int one_sum(const int *at __attribute__((annotate("nish:count(n)"))), unsigned n);\n#define ONE 1\n'
    ),
    "package.json": {
      name: "backed",
      nish: { cImports: { one: { header: "c/one.h" } }, link: { sources: ["c/one.c"] } },
    },
    "c/one.c": '#include "one-body.h"\n',
    "c/one-body.h": sum,
  }
  const dir = packageOf("backed", files)
  const module = path.join(dir, ".nish", "c", "host", "one.ts")
  const build = () => nish(dir, ["main.ts", "-o", "out/"])
  const first = build()
  const long = new Date(2001, 1, 1)
  fs.utimesSync(module, long, long)
  const again = build()
  check(
    "a build that changes nothing leaves a module with memory facts alone",
    first.status === 0 && again.status === 0 && fs.statSync(module).mtimeMs === long.getTime(),
    shown(first) + shown(again)
  )
  fs.writeFileSync(path.join(dir, "c", "one-body.h"), "int one_other(void) { return 1; }\n")
  const gone = build()
  check(
    "a definition that leaves a file the package's C includes takes the memory fact with it",
    gone.status === 1 && gone.stderr.includes("no file of its `nish.link.sources` defines `one_sum`"),
    shown(gone)
  )
}

// A definition is believed only when every build has it. Each of these hides it
// behind one flag `scripts/build.sh` can give the package's C.
{
  const count = '__attribute__((annotate("nish:count(n)")))'
  const hidden = (name, condition, args = [], link = {}) => {
    const dir = packageOf(name, {
      ...one(`int one_sum(const int *at ${count}, unsigned n);\n#define ONE 1\n`),
      "package.json": {
        name,
        nish: { cImports: { one: { header: "c/one.h" } }, link: { sources: ["c/one.c"], ...link } },
      },
      "c/one.c": `${condition}\nint one_sum(const int *at, unsigned n) { return n == 0 ? 0 : at[0]; }\n#endif\nint one_kept;\n`,
    })
    return nish(dir, ["main.ts", ...args, "-o", "out/"])
  }
  const native = [
    "#ifndef NDEBUG",
    "#ifdef NDEBUG",
    "#ifndef __OPTIMIZE__",
    "#ifndef __OPTIMIZE_SIZE__",
    "#if !defined(__OPTIMIZE__) || defined(__OPTIMIZE_SIZE__)",
    "#ifndef _FORTIFY_SOURCE",
    "#ifndef _REENTRANT",
    "#if !defined(__PIC__) || defined(__PIE__)",
    "#ifndef NISH_THREADS",
    "#ifndef NISH_ARENA_DEBUG",
    "#ifndef NISH_ARENA_RANGE",
    "#ifndef __SSP_STRONG__",
    "#ifdef __GCC_HAVE_DWARF2_CFI_ASM",
    ...(process.arch === "x64" ? ["#ifndef __AVX2__", "#ifndef __CET__"] : []),
  ]
  const page = [
    "#ifndef __OPTIMIZE_SIZE__",
    "#ifdef __OPTIMIZE_SIZE__",
    "#ifndef __wasm_simd128__",
    "#ifndef __wasm_bulk_memory__",
    "#ifdef __wasm_bulk_memory__",
    "#ifdef __wasm_sign_ext__",
    "#ifndef __wasi__",
  ]
  const gone = "no file of its `nish.link.sources` defines `one_sum`"
  for (const [conditions, args, target] of [
    [native, [], "host"],
    [page, ["--target", "wasm32", "--emit-link", "main.link"], "wasm32"],
  ]) {
    for (const [at, condition] of conditions.entries()) {
      const ran = hidden(`hidden-${target}-${at}`, condition, args)
      check(
        `a definition under \`${condition}\` backs no memory fact (${target})`,
        ran.status === 1 && ran.stderr.includes(gone),
        shown(ran)
      )
    }
  }
  const whole = hidden("hidden-nowhere", "#ifndef ONE_NEVER")
  check("a definition every build has backs one", whole.status === 0, shown(whole))
}

// The compiles that ask what the package's C defines are kept beside the flags
// of `scripts/build.sh`, which this holds them to: whatever macro a build gives
// the package's C, one of those compiles gives it the same.
{
  const log = path.join(work, "argv")
  const cc = path.join(work, "cc")
  fs.writeFileSync(
    cc,
    `#!/bin/sh
if [ "$1" = -dumpmachine ]; then echo "$AS_TRIPLE"; exit; fi
{ printf '%s\\037' "$@"; echo; } >> "${log}"
exec clang "$@"
`,
    { mode: 0o755 }
  )
  const dir = packageOf("forms", {
    ...one(
      'int one_sum(const int *at __attribute__((annotate("nish:count(n)"))), unsigned n);\n#define ONE 1\n'
    ),
    "package.json": {
      name: "forms",
      nish: { cImports: { one: { header: "c/one.h" } }, link: { sources: ["c/one.c"] } },
    },
    "c/one.c": "int one_sum(const int *at, unsigned n) { return n == 0 ? 0 : at[0]; }\n",
  })
  const source = path.join(fs.realpathSync(dir), "c", "one.c")
  // The macros of each compile of the source that has the flag `mark`, which `run` started.
  const macrosOf = (triple, mark, run) => {
    fs.rmSync(log, { force: true })
    const ran = run({ CC: cc, AS_TRIPLE: triple })
    const lines = fs.existsSync(log) ? fs.readFileSync(log, "utf8").trim().split("\n") : []
    const compiles = lines
      .map((line) => line.split("\x1f").slice(0, -1))
      .filter((argv) => argv.includes(mark) && argv.includes(source))
    const drop = ["-M", "-S", "-emit-llvm", "-o-", "--", source]
    return {
      ran,
      compiles: compiles.map((argv) => {
        const flags = argv.filter((word) => !drop.includes(word))
        const target = flags.some((word) => word.startsWith("--target=")) ? [] : [`--target=${triple}`]
        const dump = spawnSync("clang", [...target, ...flags, "-w", "-x", "c", "-dM", "-E", "/dev/null"], {
          encoding: "utf8",
        })
        return dump.status === 0 ? new Set(dump.stdout.trim().split("\n")) : new Set()
      }),
    }
  }
  const native = [
    ["--profile", "debug"],
    ["--profile", "debug", "--threads", "--debug-arena"],
    ["--profile", "speed"],
    ["--profile", "speed", "--threads", "-g"],
    ["--profile", "size"],
    ["--profile", "size", "--arena-range"],
  ]
  const page = ["wasm", "wasm-host"].flatMap((profile) => [
    ["--profile", profile],
    ["--profile", profile, "--opt", "speed"],
    ["--profile", profile, "--cpu", "simd128"],
  ])
  for (const [triple, builds, needs] of [
    ["x86_64-unknown-linux-gnu", [...native, ["--profile", "speed", "--cpu", "x86-64-v3"]], ""],
    ["aarch64-unknown-linux-gnu", native, ""],
    ["wasm32-unknown-unknown", page, sysroot],
  ]) {
    if (needs === undefined) {
      console.log(`skipped: the macros of a ${triple} build: no WASI sysroot (set WASI_SYSROOT)`)
      continue
    }
    const emit = triple.startsWith("wasm") ? ["--emit-link", "main.link"] : []
    const asked = macrosOf(triple, "-disable-llvm-passes", (extra) =>
      nish(dir, ["main.ts", "-o", `out-${triple}/`, "--target", triple, ...emit], extra)
    )
    const missed = asked.compiles.length === 0 ? [`no compile was asked: ${shown(asked.ran)}`] : []
    const every = new Set(asked.compiles.flatMap((macros) => [...macros]))
    for (const args of asked.compiles.length === 0 ? [] : builds) {
      const built = macrosOf(triple, "-M", (extra) =>
        spawnSync("bash", [path.join(root, "scripts", "build.sh"), ...args, "--link-depends", source], {
          cwd: dir,
          encoding: "utf8",
          env: { ...env, ...extra },
        })
      )
      const [macros] = built.compiles
      if (macros === undefined || macros.size === 0) {
        missed.push(`${args.join(" ")}: no compile: ${shown(built.ran)}`)
        continue
      }
      for (const macro of macros) {
        if (!asked.compiles.some((form) => form.has(macro))) {
          missed.push(`${args.join(" ")}: ${macro}`)
        }
      }
      for (const macro of every) {
        if (!macros.has(macro) && asked.compiles.every((form) => form.has(macro))) {
          missed.push(`${args.join(" ")}: without ${macro}`)
        }
      }
    }
    check(
      `each macro a ${triple} build gives a package's C is in a compile that asks what it defines`,
      missed.length === 0,
      missed.join("\n")
    )
  }
}

// A define of `nish.link` reaches every header, so an entry of its own does not
// take a system header out of its reach, and the message does not say it does.
{
  const dir = packageOf("shared-define", {
    "package.json": {
      name: "shared-define",
      nish: {
        cImports: { one: { header: "libgen.h" } },
        link: { defines: ["dirname=__attribute__((returns_nonnull)) dirname"] },
      },
    },
    "main.ts":
      'import { dirname } from "c:one"\n\nexport const main = (): i32 => {\n  dirname(null)\n  return 0\n}\n',
  })
  const ran = nish(dir, ["main.ts", "-o", "out/"])
  check(
    "a system header read with a word of `nish.link.defines` says which define to move",
    ran.status === 1 && ran.stderr.includes("every header is read with the `defines` of `nish.link`"),
    shown(ran)
  )
}

// A page's header may declare what the page's host answers, and the wasm module
// imports it under the header's own module and name.
if (sysroot === undefined) {
  console.log("skipped: a header's host imports: no WASI sysroot (set WASI_SYSROOT)")
} else {
  const dir = packageOf("hosted", {
    "package.json": { name: "hosted", nish: { cImports: { page: { header: "page.h" } } } },
    "page.h": `#define FROM(m, n) __attribute__((import_module(m), import_name(n)))
FROM("page", "log-it") int host_log(int value);
FROM("page.view", "move") int host_move(const int *at);
static const int home_at[2] = { 3, 4 };
static inline const int *home(void) { return home_at; }
`,
    "main.ts": `import { home_inline, host_log_import, host_move_import } from "c:page"

export const logged = (value: i32): i32 => host_log_import(value)

export const moved = (): i32 => {
  const at = home_inline()
  return at === null ? -1 : host_move_import(at)
}
`,
    "load.mjs": `import { readFileSync } from "node:fs"
import { load } from "./main.mjs"
const wasm = readFileSync(process.argv[2])
const named = WebAssembly.Module.imports(new WebAssembly.Module(wasm)).map((one) => \`\${one.module} \${one.name}\`)
const page = await load(wasm, {
  page: { "log-it": (value) => value * 2 },
  "page.view": { move: (at) => at !== 0 ? 1 : 0 },
})
console.log(named.filter((one) => one.startsWith("page")).sort().join(", "), page.logged(21), page.moved())
`,
  })
  const buildSh = (args) =>
    spawnSync("bash", [path.join(root, "scripts", "build.sh"), ...args], {
      cwd: dir,
      encoding: "utf8",
      env: { ...env, WASI_SYSROOT: sysroot },
      timeout: 180_000,
    })
  const wasmOf = (memories, profile, linkFile) =>
    buildSh([
      ...fs.readdirSync(path.join(dir, "ir")).map((module) => path.join("ir", module)),
      path.join(root, "runtime", "runtime-wasm.c"),
      ...["-o", "main.wasm", "--memories", memories, "--profile", profile, "--link-file", linkFile],
    ])
  const link = path.join(dir, "main.link")
  for (const [memories, profile] of [
    ["2", "wasm-host"],
    ["1", "wasm-host"],
    ["1", "wasm"],
  ]) {
    fs.rmSync(path.join(dir, "ir"), { recursive: true, force: true })
    const page = ["--target", "wasm32", "--memories", memories]
    const wrote = nish(dir, ["main.ts", ...page, "--emit-dts", "main.d.ts", "--emit-link", link, "-o", "ir/"])
    const built = wrote.status === 0 ? wasmOf(memories, profile, link) : wrote
    const ran =
      built.status === 0
        ? spawnSync(process.execPath, ["load.mjs", "main.wasm"], {
            cwd: dir,
            encoding: "utf8",
            timeout: 60_000,
          })
        : built
    check(
      `a header's host imports keep their module and name, and run (--memories ${memories} --profile ${profile})`,
      ran.stdout === "page log-it, page.view move 42 1\n",
      shown(ran)
    )
  }
  // The same link with the companion unmarked is a package's own C asking the host.
  const unmarked = path.join(dir, "unmarked.link")
  fs.writeFileSync(
    unmarked,
    fs.existsSync(link) ? fs.readFileSync(link, "utf8").replace(/^--link-host-imports\n.*\n/m, "") : ""
  )
  const refused = wasmOf("1", "wasm-host", unmarked)
  check(
    "the same C with nothing to say c-import wrote it may not ask the page for anything",
    refused.status === 2 && refused.stderr.includes("page.log-it: the C imports it"),
    shown(refused)
  )
  // No C file of the package defines a host import, so what its header says of memory is unchecked.
  fs.writeFileSync(
    path.join(dir, "page.h"),
    `${fs.readFileSync(path.join(dir, "page.h"), "utf8")}FROM("page", "sum") float host_sum(const float *xs __attribute__((annotate("nish:count(n)"))), unsigned n);\n`
  )
  const claimed = nish(dir, ["main.ts", "--target", "wasm32", "--emit-link", link, "-o", "claimed/"])
  check(
    "a memory annotation on a host import is refused",
    claimed.status === 1 && claimed.stderr.includes("no file of its `nish.link.sources` defines `host_sum`"),
    shown(claimed)
  )
  // The mark names the source it follows, so a list put together wrongly marks no other.
  const companion = path.join(dir, ".nish", "c", "wasm32-unknown-unknown", "page.c")
  for (const [what, args] of [
    ["before any source", ["--link-host-imports", companion]],
    ["of another source", ["--link-source", companion, "--link-host-imports", path.join(dir, "page.h")]],
  ]) {
    const ran = buildSh([...args, "-o", "never.wasm", "--profile", "wasm-host"])
    check(
      `--link-host-imports ${what} is refused`,
      ran.status === 2 && ran.stderr.includes("error: --link-host-imports follows the --link-source"),
      shown(ran)
    )
  }
  for (const std of ["", "c11 -fplugin=x", "-c11"]) {
    const ran = buildSh([
      "--link-source",
      companion,
      "--link-std",
      std,
      "-o",
      "never.wasm",
      "--profile",
      "wasm-host",
    ])
    check(
      `--link-std ${JSON.stringify(std)} is refused`,
      ran.status === 2 && ran.stderr.includes("error: --link-std takes the name of a C or C++ standard"),
      shown(ran)
    )
  }
  const depends = buildSh(["--link-depends", companion, "--link-host-imports", companion])
  check(
    "--link-depends lists a companion's headers with the mark after it",
    depends.status === 0 && depends.stdout.includes(path.join(dir, "page.h")),
    shown(depends)
  )
}

finish()
