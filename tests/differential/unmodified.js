/**
 * The *unmodified* Node claim, which is a much smaller one than WP13's.
 *
 * `run.js` rewrites a program from the checker's type table before Node sees
 * it, and that is what lets it reproduce every documented semantic exactly.
 * This runner rewrites nothing: it runs the `.ts` as the TypeScript it is,
 * under `node --experimental-strip-types` with `runtime/nish.mjs`
 * supplying the globals Nish has and Node does not.
 *
 * The claim it tests is the one `docs/RUN_UNDER_NODE.md` states: an f64-mode
 * program agrees with its compiled self, up to a listed set of divergences that
 * no prelude can reach because they live in the operators and the object model
 * rather than in the globals. i32 mode is not tested and never will be — there
 * `number` is a wrapping 32-bit integer and every arithmetic operator differs.
 *
 * ```
 * node tests/differential/unmodified.js            # table + summary
 * node tests/differential/unmodified.js --verbose  # with the diffs
 * node tests/differential/unmodified.js --compiler build/nish
 * ```
 *
 * Nothing here is rewritten, so **nothing here is frozen either** (WP19 G2.4):
 * the Node side is the `.ts` on disk and the native side only needs *a*
 * compiler. `--compiler` names one, and without it `compilerFor` answers the
 * seed, which is the whole of what this check needs to outlive stage0's `src/`.
 */
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { compilerFor } from "./lib.js"
import { seedArgs } from "../self/seed.js"

const root = path.resolve(import.meta.dirname, "..", "..")
const prelude = path.join(root, "runtime", "nish.mjs")
const work = path.join(root, "build", "test", "unmodified")

/**
 * Programs whose native and unmodified-Node runs differ on purpose. Each one is
 * a semantic that lives below the globals this prelude can install, so the entry
 * is a statement about the language and not a bug to fix. They are the same
 * decisions `known-failures.txt` records for the rewritten runner, plus those
 * the rewriter can reach and a prelude cannot.
 */
const KNOWN = new Map([
  ["f64_libm", "glibc libm vs V8 fdlibm: 1-ulp differences in sin/cos/log/pow"],
  ["f64_i32_mixed", "explicit `i32` locals wrap natively; unmodified Node has only doubles"],
  [
    "rng_entry_panic_f64",
    "a value leaving `integer<Lo, Hi>` panics natively; under Node the type is a `number` alias",
  ],
  [
    "arr_slice_saturate",
    "an array `slice` bound out of range panics natively; unmodified Node's `slice` clamps",
  ],
])

/** Every f64-mode program with an entry point, from the cases and the corpus. */
const programs = () => {
  const dirs = [path.join(root, "tests", "cases"), path.join(root, "tests", "differential", "corpus")]
  const found = []
  for (const dir of dirs) {
    if (!fs.existsSync(dir)) {
      continue
    }
    for (const file of fs.readdirSync(dir).sort()) {
      if (!file.endsWith(".args")) {
        continue
      }
      if (!fs.readFileSync(path.join(dir, file), "utf8").includes("--number-mode f64")) {
        continue
      }
      const source = path.join(dir, `${file.slice(0, -".args".length)}.ts`)
      const name = path.basename(source, ".ts")
      if (name.startsWith("reject_")) {
        continue
      }
      if (!fs.existsSync(source)) {
        continue
      }
      // Either spelling declares the entry (WP22); a `script_*` case's top-level
      // code is its entry (src/checker/script.ts).
      const text = fs.readFileSync(source, "utf8")
      if (!name.startsWith("script_") && !/\bexport\s+(?:function\s+main\b|const\s+main\s*=)/.test(text)) {
        continue
      }
      found.push({ name, source })
    }
  }
  return found
}

/** Compile and link with `--number-mode f64`, then run the binary. */
const native = ({ name, source }, compiler) => {
  const exe = path.join(work, name)
  const built = spawnSync(compiler.cmd, seedArgs(compiler, [source, "--number-mode", "f64", "--link", exe]), {
    cwd: root,
    encoding: "utf8",
  })
  if (built.status !== 0) {
    return { failed: `compile: ${built.stderr}` }
  }
  const ran = spawnSync(exe, [], { cwd: root, encoding: "utf8" })
  return { stdout: ran.stdout, status: ran.status }
}

/**
 * Run the same source under Node with nothing rewritten — in place, from the
 * directory it lives in, which is the whole point. (It used to be copied into a
 * scratch directory carrying `{"type": "module"}`, because the package was
 * CommonJS and an in-tree `.ts` was read as CommonJS too, making its
 * `export function main` a syntax error before type stripping ever ran.)
 */
const unmodified = ({ source }) => {
  // An entry written as top-level code has no `main`: importing it runs it.
  // An async `main` is awaited, then every task `spawn` started (`nish:async`,
  // runtime/async.mjs), as the native driver drains its queue.
  const entry = `const m = await import(${JSON.stringify(source)}); const code = typeof m.main === "function" ? await m.main() : 0; await (await import("nish:async")).settleTasks(); process.exit(code);`
  const ran = spawnSync(
    "node",
    ["--experimental-strip-types", "--no-warnings", "--import", prelude, "-e", entry],
    { cwd: root, encoding: "utf8" }
  )
  return { stdout: ran.stdout, status: ran.status }
}

const runUnmodified = ({ verbose = false, compiler: spec } = {}) => {
  const compiler = compilerFor(spec)
  if (compiler.error !== undefined) {
    return { ok: false, summary: compiler.error, detail: "" }
  }
  fs.mkdirSync(work, { recursive: true })
  const rows = []
  for (const program of programs()) {
    const a = native(program, compiler)
    if (a.failed) {
      rows.push({ ...program, outcome: "ERROR", detail: a.failed })
      continue
    }
    const b = unmodified(program)
    const agrees = a.stdout === b.stdout && a.status === b.status
    const known = KNOWN.has(program.name)
    let outcome = "AGREE"
    if (!agrees && known) {
      outcome = "KNOWN"
    } else if (!agrees) {
      outcome = "DIFFER"
    } else if (known) {
      outcome = "XPASS" // listed as divergent but agrees: the list is stale
    }
    rows.push({
      ...program,
      outcome,
      detail: agrees
        ? ""
        : `native ${JSON.stringify(a.stdout)} (${a.status}) vs node ${JSON.stringify(b.stdout)} (${b.status})`,
    })
  }
  const count = (o) => rows.filter((r) => r.outcome === o).length
  const bad = rows.filter((r) => r.outcome === "DIFFER" || r.outcome === "ERROR" || r.outcome === "XPASS")
  if (verbose) {
    for (const r of rows) {
      console.log(`${r.outcome.padEnd(6)} ${r.name}${r.detail ? `\n       ${r.detail}` : ""}`)
    }
  }
  return {
    ok: bad.length === 0,
    summary:
      `${count("AGREE")}/${rows.length} f64 programs agree with unmodified Node ` +
      `(${count("KNOWN")} known divergences); ${bad.length} unexpected`,
    detail: bad.map((r) => `${r.outcome} ${r.name}: ${r.detail}`).join("\n"),
  }
}

export { runUnmodified }

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const at = process.argv.indexOf("--compiler")
  const result = runUnmodified({
    verbose: process.argv.includes("--verbose"),
    compiler: at >= 0 ? process.argv[at + 1] : undefined,
  })
  console.log(result.summary)
  if (!result.ok) {
    console.error(result.detail)
  }
  process.exit(result.ok ? 0 : 1)
}
