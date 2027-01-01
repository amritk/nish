// Every source file a compile reaches, gathered before it starts.
//
// The compiler reads its sources through WASI, and a WASI call is
// synchronous, so a page cannot fetch a module at the moment the compiler asks
// for it. This walks the imports first, with a `read` that may be async (a
// `fetch` in a page, `fs.readFileSync` under Node), and hands the worker a
// filesystem that already holds everything.
//
// Two kinds of import lead to a file:
//
//   ./x, ../x, ./x.js   a module beside the importer (`resolveModule` in
//                        src/support/paths.ts: `.js` and no extension both mean `.ts`)
//   nish/x               the library, `std/x.ts` at the filesystem's root,
//                        and its wasm twin `std/x.wasm32.ts` when it has one
//                        (`wasmTwinOf` in src/checker/std-modules.ts)
//
// The library is at the root because `nish.wasm` runs as plain `nish`, with no
// path to find a package by, so it reads `nish/x` from `/std/x.ts`
// (`findPackage` in src/compile.ts) and `web/wasi.mjs` preopens `/` onto the
// same in-memory root.
//
// Some library modules are loaded with no import at all: naming `Map` loads
// `nish/collections`, `new Error` loads `nish/failure`, `Date` under the
// `date` compatibility feature loads `nish/date`, `Temporal` loads
// `nish/temporal` (the checker's `import*` methods, `src/checker/checker.ts`). Those are
// `IMPLICIT`, read for every program, and `nish/temporal` for a file that names
// `Temporal`, the checker's own test. `nish:secret` and `nish:region` are the
// two builtins with source behind them, `std/secret.ts` and `std/region.ts`
// (`resolveSpecifier` in src/driver/compilation.ts), and `nish:string`'s source
// is in the compiler. Every other `nish:x` module is built into the compiler
// and has no file, and anything else is left alone. The compiler is the
// authority on what an import means: a file this misses is a "not part of the standard library" or "cannot read"
// diagnostic from the compiler, never a wrong program.

/** Where the library lives in the in-memory filesystem, and in an install. */
export const STD_DIR = "std"

/** The prefix that names a library module (`STD_PREFIX` in src/checker/std-modules.ts). */
const STD_PREFIX = "nish/"

/**
 * The library modules the checker binds a program to without an import, small
 * enough (about 40 KB gzipped together) to read for every program rather than
 * guess at from its text. `tests/run.js` fails when the checker binds one this
 * does not list.
 */
export const IMPLICIT = [
  "nish/array",
  "nish/async",
  "nish/case",
  "nish/collections",
  "nish/date",
  "nish/failure",
  "nish/json-constraints",
  "nish/math",
  "nish/sort",
]

/** The global that loads `nish/temporal`, and the module, ten times the size of any of `IMPLICIT`. */
const TEMPORAL = { global: "Temporal", specifier: "nish/temporal" }

/** The builtin modules whose source is a library file (`isNishSourceModule` in src/checker/nish-modules.ts). */
const SOURCE_BUILTINS = new Map([
  ["nish:secret", "nish/secret"],
  ["nish:region", "nish/region"],
])

/**
 * One `import ... from "x"` or `export ... from "x"` per match. Lazy up to the
 * first `from "`, so an import list spread over many lines matches too: the
 * repository's style has no semicolons to stop at, and `[^;]` would otherwise
 * be the only bound.
 */
const IMPORT = /^\s*(?:import|export)\b[^;]*?\bfrom\s*"([^"]+)"/gm

/** `a/b/../c/./d` -> `a/c/d`. A `..` above the root is dropped, as the in-memory filesystem does. */
const normalise = (path) => {
  const out = []
  for (const part of path.split("/")) {
    if (part === "" || part === ".") {
      continue
    }
    if (part === "..") {
      out.pop()
    } else {
      out.push(part)
    }
  }
  return out.join("/")
}

/** The directory part of a key, or `""` for a file at the root. */
const dirOf = (key) => {
  const cut = key.lastIndexOf("/")
  return cut < 0 ? "" : key.slice(0, cut)
}

/**
 * The keys an import of `specifier` from the module at `from` may be read
 * from, in the order they are worth trying. Empty for a `nish:` builtin and
 * for a bare specifier, which the compiler answers itself.
 */
export const candidatesFor = (from, specifier) => {
  const source = SOURCE_BUILTINS.get(specifier)
  if (source !== undefined) {
    return candidatesFor(from, source)
  }
  if (specifier.startsWith("./") || specifier.startsWith("../")) {
    const bare = specifier.endsWith(".js") ? specifier.slice(0, -3) : specifier
    const file = bare.endsWith(".ts") ? bare : `${bare}.ts`
    return [normalise(`${dirOf(from)}/${file}`)]
  }
  if (specifier.startsWith(STD_PREFIX)) {
    const name = specifier.slice(STD_PREFIX.length)
    // A name that climbs out of the library is the compiler's to refuse
    // (`isStdModuleName`); asking for it would only read the wrong file.
    if (name.split("/").some((segment) => segment === "" || segment.startsWith("."))) {
      return []
    }
    return [`${STD_DIR}/${name}.ts`, `${STD_DIR}/${name}.wasm32.ts`]
  }
  return []
}

/**
 * Every module reachable from `files`, read with `read(key)`, which answers
 * the text or `null` when there is no such file (and may return a promise).
 * Answers a new object holding `files` plus everything read; nothing in
 * `files` is read again, so an editor buffer always wins over what is on disk.
 *
 * The keys are read one breadth-first level at a time, each level in
 * parallel, so a page fetching the library waits for its depth rather than
 * for its size.
 */
export const collectModules = async (files, read) => {
  // No prototype: a module named `constructor` or `__proto__` is a key, not
  // something every object already has.
  const out = Object.assign(Object.create(null), files)
  const asked = new Set(Object.keys(out))
  let level = Object.keys(out)
  // The implicit modules ride on the first level, as if the entry imported
  // them: their own imports are then walked like any other module's.
  let implicit = IMPLICIT
  while (level.length > 0) {
    const next = []
    const ask = (from, specifier) => {
      for (const candidate of candidatesFor(from, specifier)) {
        if (!asked.has(candidate)) {
          asked.add(candidate)
          next.push(candidate)
        }
      }
    }
    for (const key of level) {
      for (const match of out[key].matchAll(IMPORT)) {
        ask(key, match[1])
      }
      if (out[key].includes(TEMPORAL.global)) {
        ask(key, TEMPORAL.specifier)
      }
    }
    for (const specifier of implicit) {
      ask("", specifier)
    }
    implicit = []
    const texts = await Promise.all(next.map((key) => read(key)))
    level = []
    next.forEach((key, i) => {
      if (texts[i] !== null && texts[i] !== undefined) {
        out[key] = texts[i]
        level.push(key)
      }
    })
  }
  return out
}
