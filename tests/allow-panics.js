/**
 * `--allow-panics` for the test scripts: what a build of a program that may
 * panic on purpose passes, and only to a compiler that lists the flag.
 *
 *   import { withAllowPanics } from "./allow-panics.js"
 *   spawnSync(NISH, withAllowPanics(NISH, ["case.ts", "-o", out]))
 *
 * The compiler holds every module of the root package to no panic by
 * default, and the flag (`ALLOW_PANICS_FLAG` in `src/driver/options.ts`) relaxes that
 * to the `noPanic` list, so the suite's cases, fixtures and fuzz targets, which
 * panic on purpose, keep building. An example or a docs program a user would
 * copy is the exception: the helper leaves it strict, so it proves the
 * default. No example opts out of that, and `optOutLines` is what the suite
 * finds one with. A docs program that panics on purpose has the flag in its
 * marker, and the helper probes that literal flag like its own.
 *
 * It is a probe, not "the seed never gets it": the last release exits 2 on a
 * flag it does not know, and `NISH_BOOTSTRAP` or `--seed` can name any release
 * or a stub. Each compiler's `--help` is read once per process and cached by
 * path. `scripts/nish-compiler.sh` (`nish_allow_panics`) asks the same
 * question for the shell scripts.
 */
import path from "node:path"
import { spawnSync } from "node:child_process"

/** The flag, as `ALLOW_PANICS_FLAG` in `src/driver/options.ts` spells it. */
const ALLOW_PANICS = "--allow-panics"

/** `.js` / `.mjs` / `.cjs` runs under Node, as `tests/self/seed.js` reads a seed. */
const NODE_ENTRY = /\.(?:js|mjs|cjs)$/

/** The commands whose arguments are not a compile's: no flag goes to them. */
const NOT_A_COMPILE = new Set(["upgrade", "c-import", "break"])

/** The repository root, which `EXAMPLE` is anchored to. */
const ROOT = path.resolve(import.meta.dirname, "..")

/**
 * A program under the repository's own `examples/` or `docs/`, relative to
 * `ROOT`: a user copies it, so its build stays strict and proves the default
 * rather than the harness. A directory merely named `examples` elsewhere (a
 * fixture, a scratch copy under `build/`) is not one. A relative path is read
 * from the process's working directory, as the suite runs from the root.
 */
const EXAMPLE = /^(?:examples|docs)[\\/]/

/** Whether `file` is one of the repository's examples or docs programs. */
const isExample = (file) => EXAMPLE.test(path.relative(ROOT, path.resolve(file)))

/** Flags that already decide the panic scope, or ask for no compile at all. */
const DECIDES = new Set(["--deny-panics", ALLOW_PANICS, "-h", "--help", "-v", "--version"])

/** compiler path -> whether its `--help` lists the flag. */
const listed = new Map()

/**
 * Whether `compiler --help` lists `--allow-panics`. A compiler that cannot be
 * run, or exits nonzero, does not: the call then goes through unchanged and
 * fails, or not, on its own terms.
 */
const listsAllowPanics = (compiler) => {
  const key = path.resolve(compiler)
  let answer = listed.get(key)
  if (answer === undefined) {
    const [cmd, prefix] = NODE_ENTRY.test(key) ? [process.execPath, [key]] : [key, []]
    const help = spawnSync(cmd, [...prefix, "--help"], {
      encoding: "utf8",
      env: { ...process.env, NO_COLOR: "1" },
      timeout: 60_000,
    })
    answer = help.status === 0 && typeof help.stdout === "string" && help.stdout.includes(ALLOW_PANICS)
    listed.set(key, answer)
  }
  return answer
}

/**
 * `args` with `--allow-panics` added when `compiler` lists it and the call is
 * a compile or a `run` whose own flags leave the scope open: it names a `.ts`
 * file outside the repository's `examples/` and `docs/`, is not `upgrade`, `c-import` or `break`, and passes none of
 * `--deny-panics`, `--allow-panics`, `--help` or `--version` before the
 * program. The flag goes first, or right after `run`, where the compiler's
 * flags are; a `run`'s program arguments are never read. A literal
 * `--allow-panics` among the compiler's own flags (a program's `.args` or
 * `// smoke: args`, a docs program's marker) is kept for a compiler that
 * lists it and dropped for one that does not, which has no default to relax.
 * Otherwise `args` itself is returned.
 */
const withAllowPanics = (compiler, args) => {
  if (args.length === 0 || NOT_A_COMPILE.has(args[0])) {
    return args
  }
  const run = args[0] === "run" ? 1 : 0
  const program = args.findIndex((arg, i) => i >= run && arg.endsWith(".ts"))
  // A `run`'s own flags end at its program; a compile's run the whole line.
  const own = (i) => i >= run && (run === 0 || program < 0 || i < program)
  if (args.some((arg, i) => arg === ALLOW_PANICS && own(i))) {
    return listsAllowPanics(compiler) ? args : args.filter((arg, i) => arg !== ALLOW_PANICS || !own(i))
  }
  if (program < 0 || isExample(args[program])) {
    return args
  }
  if (args.some((arg, i) => own(i) && DECIDES.has(arg)) || !listsAllowPanics(compiler)) {
    return args
  }
  return [...args.slice(0, run), ALLOW_PANICS, ...args.slice(run)]
}

/** The flag, or a name this repository's scripts hold it or add it by. */
const OPT_OUT = /--allow-panics|\b(?:ALLOW_PANICS|withAllowPanics|nish_allow_panics)\b/g

/** A line that is a comment in the languages `examples/` is written in, but for the one smoke reads. */
const COMMENT = /^\s*(?:\/\/|\/?\*(?!\/\s*\S)(?!.*\*\/\s*\S)|#|<!--)(?!\s*smoke:)/

/** The header an example opts out under: a comment or Markdown line that opens with the words. */
const HEADER = /^[\s/*#<!>_-]*opt(?:s|ed)?[- ]out\b/i

/** What precedes and follows the flag where `nish --help` lists or mentions it: two columns in, then its words. */
const HELP_BEFORE = /(?:^|\\n|["'`]) {2}$/
const HELP_AFTER = /^(?:, | {2,}[a-z]+ [a-z])/

/**
 * The lines of `text`, the file `file` of an example, that opt it out of the
 * no-panic default, as `file:line: text`. Every mention of the flag counts but
 * two: prose, which is the flag alone between backticks in a comment or in
 * Markdown, and a line of the compiler's own `--help`. A line that opens with
 * "Opt-out" is not prose, though: it is the header an example gives its reason
 * under. So a form nobody thought of is an opt-out until it is written as prose,
 * and no example is excused by name.
 */
const optOutLines = (file, text) =>
  text.split("\n").flatMap((line, at) => {
    const prose = (file.endsWith(".md") || COMMENT.test(line)) && !HEADER.test(line)
    const optsOut = [...line.matchAll(OPT_OUT)].some((found) => {
      const before = line.slice(0, found.index)
      const after = line.slice(found.index + found[0].length)
      const quoted = prose && before.endsWith("`") && after.startsWith("`")
      return !quoted && !(HELP_BEFORE.test(before) && HELP_AFTER.test(after))
    })
    return optsOut ? [`${file}:${at + 1}: ${line.trim()}`] : []
  })

export { ALLOW_PANICS, listsAllowPanics, optOutLines, withAllowPanics }
