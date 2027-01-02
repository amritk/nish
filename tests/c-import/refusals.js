// WP99 S12: what the build refuses in `nish.cImports`, and what it reads from
// the files around one. The `tests/link/c_import_*` cases pin the wording and
// the span of one refusal of each code; this holds the rest to their reason.
//
//   node tests/c-import/refusals.js [--nish <binary>]
//
// Prints `ok <name>` or `FAIL <name>` and what was seen, a line per check, and
// exits 1 when one fails.
import fs from "node:fs"
import path from "node:path"
import { check, finish, nish, one, packageOf, shown, work } from "./harness.js"

const sync = ["c-import", "--sync"]
const plain = "#define ONE 1\n"

/** The package `name` is refused, where its package.json is, for `why`. */
const refused = (name, files, why, extra = {}) => {
  const dir = packageOf(name, files)
  const ran = nish(dir, sync, extra)
  check(
    `${name}: ${why}`,
    ran.status === 1 && ran.stderr.includes(why) && ran.stderr.includes("package.json:"),
    shown(ran)
  )
  return dir
}

/** The entry `one` with `more` in it. */
const entry = (more) => ({ cImports: { one: { header: "c/one.h", ...more } } })

// The table: its shape, and each value, before clang or pkg-config sees one.
for (const [name, nishField, why] of [
  ["table-list", { cImports: [] }, "`cImports` is not an object"],
  ["entry-text", { cImports: { one: "c/one.h" } }, "`one` is not an object"],
  ["header-number", entry({ header: 3 }), "`header` of `one` is not a string"],
  ["header-empty", entry({ header: "" }), "an empty path names no file"],
  ["header-dash", entry({ header: "-c/one.h" }), "`-c/one.h` is not a plain relative path"],
  ["overrides-other", entry({ overrides: "c/one.h" }), "`.json`"],
  ["pkg-config-flag", entry({ pkgConfig: "-lz" }), "`-lz` is not a pkg-config package name"],
  ["std-words", entry({ std: "c17;" }), "is no name of a C or C++ standard"],
  ["lang-other", entry({ lang: "rust" }), "is neither `c` nor `c++`"],
  ["link-flag", entry({ link: ["-Wl,-rpath,/tmp"] }), "`-Wl,-rpath,/tmp`"],
  ["include-climbs", entry({ include: ["../x/"] }), "climbs out of the package's directory"],
  ["include-text", entry({ include: "c/" }), "`include` is not an array"],
  ["define-spaced", entry({ defines: ["a b"] }), "`a b` is not a `NAME` or `NAME=VALUE`"],
  ["cpp-overrides", entry({ lang: "c++", overrides: "c/o.json" }), "is C++, which takes no `overrides`"],
  ["name-climbs", { cImports: { "../one": { header: "c/one.h" } } }, "is not the name of a C import"],
  [
    "name-cased",
    { cImports: { one: { header: "c/one.h" }, ONE: { header: "c/one.h" } } },
    "`ONE` is named twice in `cImports`",
  ],
  ["own-grant", { ...entry({}), link: { cImports: ["one"] } }, "`cImports` is no key of `link`"],
  ["link-refused", { ...entry({}), link: { sources: 3 } }, "`link` in package.json is refused"],
]) {
  refused(name, { ...one(plain), "package.json": { name, nish: nishField } }, why)
}
refused(
  "key-twice",
  {
    ...one(plain),
    "package.json": '{ "nish": { "cImports": { "one": { "header": "c/one.h", "header": "c/two.h" } } } }',
  },
  "is written twice in `one`"
)

// A dependency's entry takes effect only as far as the root's grant names it.
const granting = (dependencyNish, grant) => ({
  "package.json": {
    name: "root",
    dependencies: { dep: "1" },
    nish: { link: { dependencies: { dep: grant } } },
  },
  "main.ts": 'import { dep } from "dep"\n\nexport const main = (): i32 => dep()\n',
  "node_modules/dep/package.json": {
    name: "dep",
    version: "1.0.0",
    exports: { ".": { nish: "./index.ts" } },
    nish: dependencyNish,
  },
  "node_modules/dep/index.ts": 'import { ONE } from "c:one"\n\nexport const dep = (): i32 => ONE\n',
  "node_modules/dep/c/one.h": plain,
})

// The files an entry names: in the package, and where they say they are.
const outside = packageOf("outside", { "one.h": plain, "o.json": "{}", "inc/value.h": plain })
for (const [name, more, link, target, why] of [
  ["header-linked", {}, "c/one.h", "one.h", "clang cannot read `c/one.h`"],
  ["overrides-linked", { overrides: "c/o.json" }, "c/o.json", "o.json", "is not a file in the package"],
  ["include-linked", { include: ["c/value.h"] }, "c/value.h", "inc/value.h", "no file of the package"],
  ["include-dir-linked", { includeDirs: ["inc"] }, "inc", "inc", "is not a directory in the package"],
]) {
  const files = { ...one(plain, more), "c/keep": "" }
  if (link === "c/one.h") {
    delete files["c/one.h"]
  }
  const dir = packageOf(name, files)
  fs.symlinkSync(path.join(outside, target), path.join(dir, link))
  refused(name, {}, why)
}
refused("overrides-missing", one(plain, { overrides: "c/o.json" }), "is not a file in the package")
refused("include-nothing", one(plain, { include: ["c/none.h"] }), "is nothing `c/one.h` includes")
refused("dir-missing", one(plain, { includeDirs: ["inc"] }), "is not a directory in the package")
refused(
  "dir-missing-outside",
  one(plain, { includeDirs: [path.join(work, "never")] }),
  "of `includeDirs` is not a directory here"
)
refused(
  "link-dir-quoted",
  {
    ...one(plain),
    "package.json": { nish: { ...entry({}), link: { includeDirs: ["q'd"] } } },
    "q'd/keep.h": plain,
  },
  "`nish.link` has an include directory the build cannot use"
)
refused("header-missing", { "package.json": one(plain)["package.json"] }, "clang cannot read `c/one.h`")
refused('quo"te', one(plain), "holds a quote")

// The programs a build starts.
refused("no-clang", one(plain), "could not be started; install clang", { CC: path.join(work, "no-clang") })
{
  const failing = packageOf("failing", { "pkg-config": "#!/bin/sh\nexit 7\n" })
  fs.chmodSync(path.join(failing, "pkg-config"), 0o755)
  const PATH = `${failing}:${process.env.PATH}`
  refused("no-pc", one(plain, { pkgConfig: "zlib" }), "--libs zlib` failed (exit 7)", { PATH })
}
refused(
  "source-broken",
  {
    ...one('int one_of(int *at __attribute__((annotate("nish:out"))));\n'),
    "package.json": { nish: { ...entry({}), link: { sources: ["c/one.c"] } } },
    "c/one.c": "int one_of(int *at) { return\n",
  },
  "to see what it defines"
)

{
  const config = packageOf("config", {
    "pkg-config": `#!/bin/sh\necho ran >> "${work}/asked"\necho "-DNISH_ASKED=1"\n`,
  })
  fs.chmodSync(path.join(config, "pkg-config"), 0o755)
  const extra = { PATH: `${config}:${process.env.PATH}` }
  const build = (name, files) => nish(packageOf(name, files), ["main.ts", "-o", "out/"], extra)

  const granted = build("dep-granted", granting(entry({}), { cImports: ["one"] }))
  check("a granted dependency's header is read", granted.status === 0, shown(granted))

  const asks = build("dep-pc", granting(entry({ pkgConfig: "zlib" }), { cImports: ["one"] }))
  check(
    "a dependency's pkgConfig the root did not grant is refused before pkg-config is started",
    asks.status === 1 &&
      asks.stderr.includes("asks pkg-config for `zlib`") &&
      !fs.existsSync(path.join(work, "asked")),
    shown(asks)
  )

  const allowed = build(
    "dep-pc-granted",
    granting(entry({ pkgConfig: "zlib" }), { cImports: ["one"], pkgConfig: ["zlib"] })
  )
  check(
    "the same pkgConfig, granted, is asked",
    allowed.status === 0 && fs.existsSync(path.join(work, "asked")),
    shown(allowed)
  )

  const bad = build("dep-root-refused", granting(entry({}), { cImports: ["one"], sources: 3 }))
  check(
    "a root whose own `link` is refused grants a dependency nothing, and the import says why",
    bad.status === 1 &&
      /main\.ts|index\.ts/.test(bad.stderr) &&
      bad.stderr.includes("`link` in package.json is refused") &&
      !fs.existsSync(path.join(work, "dep-root-refused", ".nish")),
    shown(bad)
  )
}

// A package.json that is neither the root's nor an installed dependency's names nothing.
{
  const dir = packageOf("nested", {
    "package.json": { name: "nested" },
    "main.ts": 'import { dep } from "./sub/index"\n\nexport const main = (): i32 => dep()\n',
    "sub/package.json": { name: "sub", nish: entry({}) },
    "sub/index.ts": 'import { ONE } from "c:one"\n\nexport const dep = (): i32 => ONE\n',
    "sub/c/one.h": plain,
  })
  const ran = nish(dir, ["main.ts", "-o", "out/"])
  check(
    "a package.json inside the root package, which no one installed, names no C module",
    ran.status === 1 && ran.stderr.includes("no package.json names `c:one`"),
    shown(ran)
  )
}

// A package's own header wins over one of its name on the include path.
{
  const dir = packageOf("shadowed", {
    ...one(plain, { includeDirs: ["inc"] }),
    "inc/c/one.h": "#define ONE 2\n",
  })
  const ran = nish(dir, ["run", "main.ts"])
  check("the package's file wins over the include path's", ran.stdout === "1\n", shown(ran))
}

// What moves a module's key besides its headers, and what an old one leaves.
{
  const header = "int one_of(int n);\nstatic inline int two_of(void) { return 2; }\n"
  const dir = packageOf("keyed", {
    ...one(header, { overrides: "c/o.json" }),
    "c/o.json": { allow: ["one_*", "two_*"] },
    "tsconfig.json": "{}",
    "main.ts": "export const main = (): i32 => 0\n",
  })
  const module = path.join(dir, ".nish", "c", "host", "one.ts")
  const companion = path.join(dir, ".nish", "c", "host", "one.c")
  const first = nish(dir, sync)
  const wrote = fs.existsSync(companion)
  fs.writeFileSync(path.join(dir, "c", "o.json"), '{ "allow": ["one_*"] }')
  const second = nish(dir, sync)
  check(
    "an edit to the overrides file writes the module again",
    first.status === 0 &&
      wrote &&
      second.status === 0 &&
      fs.readFileSync(module, "utf8").includes('two_of: "allow" does not name it'),
    shown(first) + shown(second)
  )
  check(
    "a module that no longer needs a companion leaves no old one",
    !fs.existsSync(companion),
    shown(second)
  )
}
{
  const source = "int one_of(int *at) { *at = 1; return 0; }\n"
  const dir = packageOf("sourced", {
    "package.json": { nish: { ...entry({}), link: { sources: ["c/one.c"] } } },
    "c/one.h": 'int one_of(int *at __attribute__((annotate("nish:out"))));\n',
    "c/one.c": source,
    "tsconfig.json": "{}",
  })
  const first = nish(dir, sync)
  fs.writeFileSync(path.join(dir, "c", "one.c"), source.replace("one_of", "another"))
  const second = nish(dir, sync)
  check(
    "a library source that stops defining an annotated function is seen",
    first.status === 0 && second.status === 1 && second.stderr.includes("defines `one_of`"),
    shown(first) + shown(second)
  )
}

// `--sync` where there is nothing to write, and the configs it leaves alone.
{
  const bare = packageOf("bare", { "package.json": { name: "bare" } })
  const none = nish(bare, sync)
  check(
    "--sync in a package with no table says so",
    none.status === 1 && none.stderr.includes("names no `cImports`"),
    shown(none)
  )
  const nowhere = nish(work, sync)
  check(
    "--sync outside a package says so",
    nowhere.status === 1 && nowhere.stderr.includes("no package.json here or above"),
    shown(nowhere)
  )
  const dir = packageOf("configs", one(plain))
  const tsconfig = path.join(dir, "tsconfig.json")
  for (const [name, text, why] of [
    [
      "extends one and holds options",
      '{ "extends": "./b.json", "compilerOptions": { "strict": true } }',
      "it extends a config",
    ],
    [
      "has a baseUrl and paths",
      '{ "compilerOptions": { "baseUrl": "s", "paths": {} } }',
      'its "baseUrl" decides',
    ],
    ["has options that are a list", '{ "compilerOptions": [] }', 'its "compilerOptions" is not an object'],
    ["has paths that are a list", '{ "compilerOptions": { "paths": [] } }', 'its "paths" is not an object'],
  ]) {
    fs.writeFileSync(tsconfig, text)
    const ran = nish(dir, sync)
    check(
      `--sync leaves a tsconfig.json that ${name} as it is`,
      ran.status === 1 && ran.stderr.includes(why) && fs.readFileSync(tsconfig, "utf8") === text,
      shown(ran)
    )
  }
}

finish()
