/**
 * std/crypto under Valgrind memcheck, with its secrets marked undefined.
 *
 * `tests/ct-asm.js` reads the assembly of fixtures copied from `std/crypto`. This
 * runs the shipped functions themselves: `tests/ct-memcheck/main.ts` marks every
 * key, nonce, private scalar and plaintext undefined, and memcheck then reports each
 * conditional jump and each address that depends on one. It says nothing about an
 * instruction whose time varies with its operands, or a path the program does
 * not take.
 *
 * Some branches of `std/crypto` do depend on a secret and are meant to: they take a
 * one-bit verdict the caller is told anyway, such as whether a tag matched. Each is
 * a row of `DECLASSIFIED`. The value is made public in the compiled IR, just before
 * the branch that reads it, so the shipped source carries no hook and memcheck has no
 * suppression file. A row that finds no such branch fails, and so does one whose
 * value was not secret when the program got there.
 *
 *   node tests/ct-memcheck.js [--nish <compiler>]
 *
 * exits 0 when every check passes, 1 when one fails, 2 when valgrind or clang is
 * missing. `node tests/run.js ct_memcheck` runs the same checks.
 */
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { withAllowPanics } from "./allow-panics.js"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const here = path.join(root, "tests", "ct-memcheck")

/** No step takes a tenth of this; past it, the step fails by name. */
const TIMEOUT_MS = 300_000

/** What memcheck exits with once it has reported an error; the program uses 0 to 2. */
const REPORTED = 9

/** The software kernels, whose code the CPU's own instructions would otherwise replace. */
const SOFT = { NISH_AES: "soft", NISH_CHACHA20: "soft", NISH_SHA256: "soft" }

const KEY_VALID =
  "whether the private key is a valid scalar, which the caller is told: an invalid one answers null or false"
const NONCE_REJECTED =
  "says only that a candidate nonce was thrown away; the one that signs is drawn after it"
const SIGNATURE_ZERO = "whether r or s is zero, and the signature that is returned holds both"
const TAG_MATCHES = "the result of the masked tag compare, which the caller is told"

/**
 * Each branch of `std/crypto` that may read a secret-derived bit, by the function
 * and the source line it is on. `opens` has one entry per conditional branch the
 * line compiles to, in order: `true` for one whose bit is made public, `false` for
 * one that is left alone, so that memcheck reports it if it ever turns secret.
 */
const DECLASSIFIED = [
  {
    module: "p256",
    fn: "p256PublicKeyExposed",
    line: "if (!p256ScalarInRange(priv)) {",
    opens: [true],
    why: KEY_VALID,
  },
  {
    module: "p256",
    fn: "p256EcdhExposed",
    line: "if (!p256ScalarInRange(priv)) {",
    opens: [true],
    why: KEY_VALID,
  },
  {
    module: "p256",
    fn: "p256EcdhExposed",
    line: "if (infinity || !written) {",
    opens: [true, false],
    why: "whether the shared point is the point at infinity, which the caller is told: it answers null",
  },
  {
    module: "p256",
    fn: "p256SignExposed",
    line: "if (!p256ScalarInRange(priv)) {",
    opens: [true],
    why: KEY_VALID,
  },
  {
    module: "p256",
    fn: "p256SignScalar",
    line: "if (p256ScalarInRange(v)) {",
    opens: [true],
    why: NONCE_REJECTED,
  },
  {
    module: "p256",
    fn: "p256SignScalar",
    line: "if (p256FiatNonzero(r) !== 0 && p256FiatNonzero(s) !== 0) {",
    opens: [true, true],
    why: SIGNATURE_ZERO,
  },
  {
    module: "p256",
    fn: "p256SignSha256Into",
    line: "if (!expose(priv, p256ScalarInRange)) {",
    opens: [true],
    why: KEY_VALID,
  },
  {
    module: "p256",
    fn: "p256SignSha256Into",
    line: "if (ok && p256ScalarInRange(sc.v)) {",
    opens: [false, true],
    why: NONCE_REJECTED,
  },
  {
    module: "p256",
    fn: "p256SignSha256Into",
    line: "} else if (p256FiatNonzero(sc.r) !== 0 && p256FiatNonzero(s) !== 0) {",
    opens: [true, true],
    why: SIGNATURE_ZERO,
  },
  {
    module: "aes",
    fn: "aesGcmOpen",
    line: "if ((same & hashKeySet) !== toU64(0)) {",
    opens: [true],
    why: TAG_MATCHES,
  },
  {
    module: "chacha20poly1305",
    fn: "chacha20Poly1305Open",
    line: "if (match !== 0) {",
    opens: [true],
    why: TAG_MATCHES,
  },
]

/** What `main.ts std` prints on either target, before the lines `ct_report` adds. */
const EXPECTED = [
  "x25519Base published 32 of 32 secret",
  "x25519 held 32 of 32 secret",
  "p256PublicKey published 64 of 65 secret",
  "p256Ecdh held 32 of 32 secret",
  "p256Sign published 64 of 64 secret",
  "p256SignSha256Into published 64 of 64 secret",
  ...["aes128", "aes256"].flatMap((aes) => [
    `${aes} nonce held 12 of 12 secret`,
    `${aes} plaintext held 300 of 300 secret`,
    `${aes} seal published 316 of 316 secret`,
    `${aes} open held 300 of 300 secret`,
    `${aes} open forged null`,
    `${aes} header mask held 5 of 5 secret`,
  ]),
  "chacha20poly1305 nonce held 12 of 12 secret",
  "chacha20poly1305 plaintext held 1000 of 1000 secret",
  "chacha20poly1305 seal published 1016 of 1016 secret",
  "chacha20poly1305 open held 1000 of 1000 secret",
  "chacha20poly1305 open forged null",
  "chacha20 header mask held 5 of 5 secret",
]

/** The 1-based line of `text` inside the function `fn` of `source`, or why there is not exactly one. */
const sourceLine = (source, fn, text) => {
  const lines = source.split("\n")
  const start = lines.findIndex(
    (l) => l.startsWith(`export const ${fn} = `) || l.startsWith(`const ${fn} = `)
  )
  const end = lines.indexOf("}", start)
  if (start < 0 || end < 0) {
    return { problem: `no function ${fn}` }
  }
  const found = []
  for (let i = start; i < end; i++) {
    if (lines[i].trim() === text) {
      found.push(i + 1)
    }
  }
  return found.length === 1
    ? { line: found[0] }
    : { problem: `${found.length} lines read \`${text}\` in ${fn}` }
}

/**
 * `ll` with the condition of each branch `rows` opens passed through
 * `ct_public_bit`, and what stopped a row. `firstId` numbers the first of them.
 */
const declassify = (ll, source, rows, firstId) => {
  const lines = ll.split("\n")
  const lineOf = new Map()
  for (const text of lines) {
    const loc = /^(!\d+) = !DILocation\(line: (\d+),/.exec(text)
    if (loc !== null) {
      lineOf.set(loc[1], Number(loc[2]))
    }
  }
  const branches = new Map()
  lines.forEach((text, at) => {
    const br = /^\s*br i1 (%[\w.]+), .*!dbg (!\d+)$/.exec(text)
    if (br === null) {
      return
    }
    const line = lineOf.get(br[2])
    branches.set(line, [...(branches.get(line) ?? []), { at, bit: br[1], dbg: br[2] }])
  })
  const problems = []
  let id = firstId
  for (const row of rows) {
    const where = sourceLine(source, row.fn, row.line)
    if (where.problem !== undefined) {
      problems.push(`${row.module}: ${where.problem}`)
      continue
    }
    const found = branches.get(where.line) ?? []
    if (found.length !== row.opens.length) {
      problems.push(`${row.module}.ts:${where.line} has ${found.length} branches, not ${row.opens.length}`)
      continue
    }
    found.forEach(({ at, bit, dbg }, i) => {
      if (!row.opens[i]) {
        return
      }
      const open = `%ct.public.${id}`
      lines[at] =
        `  ${open} = call zeroext i1 @ct_public_bit(i1 zeroext ${bit}, i32 ${id}), !dbg ${dbg}\n` +
        lines[at].replace(`br i1 ${bit},`, `br i1 ${open},`)
      id++
    })
  }
  if (id > firstId) {
    lines.push("declare zeroext i1 @ct_public_bit(i1 zeroext, i32)", "")
  }
  return { ll: lines.join("\n"), problems, nextId: id }
}

const run = (command, args, options = {}) =>
  spawnSync(command, args, {
    cwd: root,
    encoding: "utf8",
    timeout: TIMEOUT_MS,
    maxBuffer: 64 * 1024 * 1024,
    ...options,
  })

/** What to print of a step that failed. */
const said = (r) =>
  `exit ${r.status}${r.error ? ` (${r.error.message})` : ""}\n${r.stdout ?? ""}${r.stderr ?? ""}`

/** What hook.c includes: a package of its own on some distributions, apart from the tool. */
const HEADER = "valgrind/memcheck.h"

/** The tools the harness needs, and the header it compiles against, that it cannot find. */
export const missingTools = () => {
  const missing = ["valgrind", "clang"].filter((tool) => run(tool, ["--version"]).status !== 0)
  if (missing.includes("clang")) {
    return missing
  }
  const header = run("clang", ["-fsyntax-only", "-x", "c", "-include", HEADER, "/dev/null"])
  return header.status === 0 ? missing : [...missing, HEADER]
}

/**
 * Builds the marked program with `nish` in `workDir` and runs it under memcheck,
 * giving `check(name, ok, detail)` each verdict and `note(text)` which kernels ran.
 */
export const runCtMemcheck = ({ nish, workDir, check, note }) => {
  fs.rmSync(workDir, { recursive: true, force: true })
  const outDir = path.join(workDir, "ir")
  fs.mkdirSync(outDir, { recursive: true })

  const main = fileURLToPath(new URL("./ct-memcheck/main.ts", import.meta.url))
  const compiled = run(nish, withAllowPanics(nish, [main, "-g", "-o", `${outDir}${path.sep}`]))
  if (compiled.status !== 0) {
    check("ct_memcheck: the marked program compiles", false, said(compiled))
    return
  }

  const problems = []
  let sites = 0
  for (const module of new Set(DECLASSIFIED.map((row) => row.module))) {
    const file = path.join(outDir, `${module}.ll`)
    const source = fs.readFileSync(path.join(root, "std", "crypto", `${module}.ts`), "utf8")
    const rows = DECLASSIFIED.filter((row) => row.module === module)
    const opened = declassify(fs.readFileSync(file, "utf8"), source, rows, sites)
    fs.writeFileSync(file, opened.ll)
    problems.push(...opened.problems)
    sites = opened.nextId
  }
  check(
    "ct_memcheck: every declassified branch is where its row says",
    problems.length === 0,
    problems.join("\n")
  )

  // A row that no longer names one line, or the branches on it, must stop the check
  // rather than open nothing or the wrong bit.
  const [real] = DECLASSIFIED
  const source = fs.readFileSync(path.join(root, "std", "crypto", `${real.module}.ts`), "utf8")
  const ir = fs.readFileSync(path.join(outDir, `${real.module}.ll`), "utf8")
  const stale = [
    { ...real, fn: "noSuchFunction" },
    { ...real, line: "if (noSuchLine) {" },
    { ...real, opens: [...real.opens, true] },
  ]
  const accepted = stale.filter((row) => declassify(ir, source, [row], 0).problems.length !== 1)
  check(
    `ct_memcheck: a row whose function, line or branch count is wrong is refused (${stale.length} rows)`,
    accepted.length === 0,
    JSON.stringify(accepted)
  )

  const runtime = fs
    .readdirSync(path.join(root, "runtime"))
    .filter((f) => /^runtime(-[a-z0-9]+)?\.c$/.test(f) && f !== "runtime-wasm.c")
    .map((f) => path.join(root, "runtime", f))
  const modules = fs.readdirSync(outDir).filter((f) => f.endsWith(".ll"))
  const exe = path.join(workDir, "marked")
  const linked = run("clang", [
    ...["-O2", "-g", "-Wno-override-module", "-ffp-contract=off"],
    ...modules.map((f) => path.join(outDir, f)),
    path.join(here, "hook.c"),
    ...runtime,
    ...["-lm", "-lpthread", "-o", exe],
  ])
  if (linked.status !== 0) {
    check("ct_memcheck: the marked program links", false, said(linked))
    return
  }

  const memcheck = (mode, env = {}) => {
    const flags = ["--num-callers=8", "--error-limit=no", `--error-exitcode=${REPORTED}`]
    return run("valgrind", [...flags, exe, mode], { env: { ...process.env, ...env } })
  }

  const wanted = [...EXPECTED, ...Array.from({ length: sites }, (_, i) => `site ${i} secret`)]
  for (const [name, env, ran] of [
    ["this CPU's kernels", {}, /^kernels /],
    ["the software kernels", SOFT, /^kernels aes=0 chacha20=0 sha256=0$/],
  ]) {
    const r = memcheck("std", env)
    const printed = (r.stdout ?? "").trimEnd().split("\n")
    const kernels = printed.find((l) => l.startsWith("kernels ")) ?? "kernels not reported"
    note(`ct_memcheck: ${name} on ${process.arch}: ${kernels}`)
    check(
      `ct_memcheck: std/crypto on ${process.arch} branches on no secret and indexes with none, with ${name}`,
      r.status === 0,
      said(r)
    )
    const lines = printed.filter((l) => l !== kernels)
    check(
      `ct_memcheck: every secret on ${process.arch} reached its output and its declassified branch, with ${name}`,
      lines.join("\n") === wanted.join("\n") && ran.test(kernels),
      `${kernels}\nwanted:\n${wanted.join("\n")}\nprinted:\n${lines.join("\n")}`
    )
  }

  // The two leaks prove the marks and the flags see one: a run that reports nothing
  // here would report nothing above whatever std/crypto did.
  for (const [mode, report, fn] of [
    ["branch", "Conditional jump or move depends on uninitialised value", "naiveEqual"],
    ["address", "Use of uninitialised value", "indexedLookup"],
  ]) {
    const r = memcheck(mode)
    // The report's first frame names the function the instruction is in, whose
    // symbol ends in `$` when the command line does not name its file.
    const blamed = new RegExp(`${report}[^\\n]*\\n[^\\n]* at 0x[0-9A-F]+: ${fn}\\$? `).test(r.stderr ?? "")
    check(
      `ct_memcheck: the known ${mode} leak in ${fn} is reported on ${process.arch}`,
      r.status === REPORTED && blamed,
      said(r)
    )
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const at = process.argv.indexOf("--nish")
  const nish = at < 0 ? path.join(root, "build", "nish-test") : path.resolve(process.argv[at + 1])
  const missing = missingTools()
  if (missing.length > 0) {
    console.error(`ct-memcheck: not found: ${missing.join(", ")}`)
    process.exit(2)
  }
  runCtMemcheck({
    nish,
    workDir: path.join(root, "build", "ct-memcheck"),
    note: (text) => console.log(`note ${text}`),
    check: (name, ok, detail) => {
      console.log(`${ok ? "PASS" : "FAIL"} ${name}${ok ? "" : `\n${detail}`}`)
      if (!ok) {
        process.exitCode = 1
      }
    },
  })
}
