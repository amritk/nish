// Compiles every program in refused/ and accepted/ and compares it with what
// its first line expects, so the diagnostics docs/wp108-language-server-memory.md
// quotes are the compiler's. A line reads `// expect: NL2610 NL2615` for the
// codes reported, or `// expect: exit 70 <text>` where the build breaks without
// one. A program in accepted/ must build and exit 0.
import { spawnSync } from "node:child_process"
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync } from "node:fs"
import path from "node:path"

const HERE = import.meta.dirname
const ROOT = path.join(HERE, "../..")
const NISH = path.join(ROOT, "build/nish")
const BUILD = path.join(ROOT, "build/wp108")

const programs = (dir) =>
  readdirSync(path.join(HERE, dir), { withFileTypes: true }).map((entry) =>
    entry.isDirectory() ? `${dir}/${entry.name}/main.ts` : `${dir}/${entry.name}`
  )

const compile = (file, out) => {
  rmSync(out, { force: true })
  const args = [path.join(HERE, file), "--allow-panics", "--no-warn-performance", "--json", "--link", out]
  const run = spawnSync(NISH, args, { cwd: ROOT, encoding: "utf8", timeout: 120_000 })
  const text = run.stdout + run.stderr
  const codes = [...text.matchAll(/"code": ?"(NL\d+)"/g)]
    .map((m) => m[1])
    .filter((code) => !code.startsWith("NL9"))
  return { status: run.status, text, codes: [...new Set(codes)].toSorted().join(" ") }
}

/** What went wrong with `file`, or null. */
const problem = (file) => {
  const out = path.join(BUILD, `case-${file.replaceAll(/\W/g, "-")}`)
  const got = compile(file, out)
  const said = `exit ${got.status} ${got.codes || got.text.trim().split("\n").slice(-3).join(" | ")}`
  if (file.startsWith("accepted/")) {
    if (got.status !== 0 || !existsSync(out)) {
      return `expected to build: ${said}`
    }
    const status = spawnSync(out, [], { timeout: 10_000 }).status
    return status === 0 ? null : `built, then exited ${status}`
  }
  const expected = /^\/\/ expect: (.+)/.exec(readFileSync(path.join(HERE, file), "utf8"))[1]
  const broken = /^exit (\d+) (.+)$/.exec(expected)
  const met = broken
    ? got.status === Number(broken[1]) && got.text.includes(broken[2])
    : got.status === 1 && got.codes === expected
  return met ? null : `expected ${expected}: ${said}`
}

mkdirSync(BUILD, { recursive: true })
let failed = 0
for (const file of [...programs("refused"), ...programs("accepted")]) {
  const wrong = problem(file)
  console.log(`${wrong ? "FAIL" : "ok  "} ${file}${wrong ? `: ${wrong}` : ""}`)
  failed += wrong ? 1 : 0
}
process.exit(failed ? 1 : 0)
