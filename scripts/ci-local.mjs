#!/usr/bin/env node
// Runs what CI's `test` job would run for this branch, and records on its last
// commit that it did, so that CI does not run it again.
//
//   npm run ci:local
//
// It asks `scripts/ci-scope.mjs` what the branch selects against its merge base
// with `main`, runs the `test` job's part of that, and on success amends the
// last commit with one trailer, the receipt:
//
//   Checked-Locally: v1 tree=<tree> node=<major> tests=all rest=<names|none>
//
// A section that skipped anything here, for a tool this machine lacks or
// another Node version, is named in `rest`, and CI runs that section. So is
// one whose lines a step of its own did not find here. Any other failure writes
// no receipt. docs/wp10-ci.md, "A receipt for checks already run", has the
// rules the `scope` job accepts one by.
//
// The commands are read from `.github/workflows/ci.yml` rather than repeated
// here, so a flag or a step added there is run here too.
//
// Exit 0 when the receipt is written or the branch needs none, 1 when a check
// failed or a skip has no section CI could run, 2 when the branch is in no
// state to be checked (a dirty tree, a pushed commit, a file no receipt covers)
// or this machine is not one that can stand for CI's.
import { spawn, spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"
import {
  REST_LIMIT,
  SIMD_FILTERS,
  SECTION_NAME,
  decide,
  exactArgs,
  formatReceipt,
  needsOf,
  oldestNode,
  parseReceipt,
  runsSuite,
  sectionNames,
  spotChecked,
  suiteFiles,
  voidedBy,
  workflowBlocks,
} from "./ci-scope.mjs"

/**
 * The steps of the `test` job that only the shard with their tool or section
 * runs, each with what stands for it once a receipt covers that shard: the section whose lines it reads,
 * which goes in `rest` when the step fails here; `run` for a step that must
 * pass here, having no section CI could run instead; or `ci` for one that
 * prepares or ships what only CI has. `node tests/run.js ci-receipt` fails on a
 * step that is not in it.
 *
 * @type {Record<string, {section: string} | "run" | "ci">}
 */
export const SHARD_STEPS = {
  "Install mingw-w64 + Wine (the windows section's shard)": "ci",
  "Install the playground's dependencies": "ci",
  "Install Chromium for the playground's page checks": "ci",
  "Upload the Windows executables": "ci",
  "The AVX2 path ran": { section: "simd" },
  "The AES-NI path ran": { section: "simd" },
  "The lowered AES program ran the kernels": { section: "simd" },
  "The SHA-NI path ran": { section: "simd" },
  "The AVX2 ChaCha20 path ran": { section: "simd" },
  "The PCLMULQDQ CRC-32 path ran": { section: "simd" },
  "The SSSE3 Adler-32 path ran": { section: "simd" },
  "The Landlock directory scopes ran": { section: "sandbox" },
  "parallelMapInto's element loop vectorises": { section: "par_map_vector" },
  "A --cpu x86-64-v3 binary runs and prints what the baseline prints": { section: "cpu-level" },
  "Every profile's link is hardened, read from its headers": { section: "hardening" },
  "Keep the compiler the suite tested": "run",
  "The CRC-32 benchmark answers the same on both paths": "run",
  "The Adler-32 benchmark answers the same on every path": "run",
}

/**
 * The steps of `ci.yml`'s `test` job, as text.
 *
 * @param {string} workflow the text of ci.yml
 * @returns {{name: string, need: string | null, run: string | null}[]} each named step, the need its
 *   `if:` names (`NEEDS` of scripts/ci-scope.mjs), and its script
 */
export const testSteps = (workflow) => {
  const job = workflowBlocks(workflow).get("jobs.test") ?? ""
  return `${job}\n`
    .split(/^ {6}- /m)
    .slice(1)
    .flatMap((step) => {
      const name = /^name: (.*)$/m.exec(step)?.[1]
      if (name === undefined) {
        return []
      }
      const need = /^ {8}if: .*\.needs, '([\w-]+)'\)/m.exec(step)?.[1] ?? null
      const line = /^ {8}run: (?!\|)(.*)$/m.exec(step)?.[1]
      const block = /^ {8}run: \|\n((?: {10}.*\n|[ ]*\n)*)/m.exec(step)?.[1]
      const run = line ?? block?.replace(/^ {10}/gm, "") ?? null
      return [{ name, need, run }]
    })
}

/**
 * The suite's arguments as the `Test` step passes them, less the ones that
 * choose its share, hand a check to another job or replay another run's results.
 *
 * @param {ReturnType<typeof testSteps>} steps the `test` job's steps
 * @returns {string[]} the arguments after `npm test --`; throws when the step no longer has that shape
 */
export const suiteArgs = (steps) => {
  const run = steps.find((s) => s.name === "Test")?.run ?? ""
  const args = /^npm test -- (.*?) \|/m.exec(run)?.[1].split(/\s+/)
  const lists = ['"${args[@]}"', '"${delegate[@]}"']
  if (args === undefined || !lists.every((list) => args.includes(list))) {
    throw new Error("ci.yml's Test step has no `npm test --` line to take the suite's flags from")
  }
  return args.filter((arg, i) => !lists.includes(arg) && ![arg, args[i - 1]].includes("--link-results"))
}

/** What a gate says of a filter: whether the filter may pass it, and whether the gate names the filter. */
const UNKNOWN = { ok: true, names: false }
const NO = { ok: false, names: false }

/**
 * Answers which section of the suite a call of `skip` is in, by the filter that
 * selects it: the conditions around the call, and around each caller on its
 * stack, are read from the suite's source and evaluated against each word they
 * hold. The first word every condition lets through names the section.
 *
 * @param {typeof import("typescript")} ts the compiler API
 * @param {{name: string, text: string}[]} files `suiteFiles` of scripts/ci-scope.mjs
 * @returns {(frames: {file: string, line: number, column: number}[]) => string | null} the section's
 *   name, or null when no filter is known to reach the call
 */
export const sectionNamer = (ts, files) => {
  const known = sectionNames(files.map((f) => f.text))
  const sources = new Map(
    files.map((f) => [
      f.name,
      ts.createSourceFile(f.name, f.text, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS),
    ])
  )
  /** Each `const name = <initializer>`, by name; a name declared twice answers nothing. */
  const consts = new Map()
  const collect = (node) => {
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer) {
      consts.set(node.name.text, consts.has(node.name.text) ? null : node.initializer)
    }
    ts.forEachChild(node, collect)
  }
  for (const source of sources.values()) {
    collect(source)
  }
  /** The `selected` gate of a dealt section. */
  const dealtGate = (key) => {
    const table = consts.get("DEALT_SECTIONS")
    const entry = table?.properties?.find((p) => p.name?.getText() === key)?.initializer
    return entry?.properties.find((p) => p.name.getText() === "selected")?.initializer
  }
  const isOnly = (node) => ts.isIdentifier(node) && node.text === "only"
  const isNot = (node) => ts.isPrefixUnaryExpression(node) && node.operator === ts.SyntaxKind.ExclamationToken
  /** "and" for `&&`, "or" for `||`, null for any other operator. */
  const logical = ({ operatorToken: { kind } }) => {
    if (kind === ts.SyntaxKind.AmpersandAmpersandToken) {
      return "and"
    }
    return kind === ts.SyntaxKind.BarBarToken ? "or" : null
  }
  const texts = (nodes) => nodes.filter(ts.isStringLiteralLike).map((n) => n.text)

  const either = (a, b) => ({ ok: a.ok || b.ok, names: (a.ok && a.names) || (b.ok && b.names) })
  const both = (a, b) => (a.ok && b.ok ? { ok: true, names: a.names || b.names } : NO)

  /** Evaluates `!gate`, where `again` evaluates a gate for the same word. */
  const askNot = (gate, again) => {
    if (ts.isParenthesizedExpression(gate)) {
      return askNot(gate.expression, again)
    }
    if (isOnly(gate)) {
      return NO
    }
    if (isNot(gate)) {
      return again(gate.operand)
    }
    if (ts.isBinaryExpression(gate) && logical(gate) !== null) {
      const parts = [askNot(gate.left, again), askNot(gate.right, again)]
      return logical(gate) === "and" ? either(...parts) : both(...parts)
    }
    return again(gate).names ? NO : UNKNOWN
  }

  /** Evaluates `gate` for the filter `word`, adding the words it compares with to `words`. */
  const ask = (gate, word, words, depth = 0) => {
    const compare = (list, test) => {
      words.push(...list)
      return list.some(test) ? { ok: true, names: true } : NO
    }
    if (gate === undefined || depth > 8) {
      return UNKNOWN
    }
    const again = (node) => ask(node, word, words, depth + 1)
    if (ts.isParenthesizedExpression(gate)) {
      return again(gate.expression)
    }
    if (isNot(gate)) {
      return askNot(gate.operand, again)
    }
    if (ts.isBinaryExpression(gate)) {
      const kind = logical(gate)
      return kind === null ? UNKNOWN : (kind === "and" ? both : either)(again(gate.left), again(gate.right))
    }
    if (ts.isIdentifier(gate)) {
      return isOnly(gate) ? UNKNOWN : again(consts.get(gate.text) ?? undefined)
    }
    if (!ts.isCallExpression(gate)) {
      return UNKNOWN
    }
    const callee = gate.expression
    if (ts.isIdentifier(callee) && callee.text === "selects") {
      return compare(texts([...gate.arguments]), (w) => w.includes(word))
    }
    if (ts.isIdentifier(callee) && callee.text === "dealtHere") {
      return again(dealtGate(gate.arguments[0]?.text))
    }
    if (ts.isPropertyAccessExpression(callee)) {
      const [on, method, arg] = [callee.expression, callee.name.text, gate.arguments[0]]
      if (ts.isStringLiteralLike(on) && method === "includes" && arg && isOnly(arg)) {
        return compare([on.text], (w) => w.includes(word))
      }
      if (isOnly(on) && (method === "startsWith" || method === "includes") && ts.isStringLiteralLike(arg)) {
        return compare([arg.text], (w) => word[method](w))
      }
      if (method === "some" && /=> \w+\.includes\(only\)$/.test(gate.arguments[0]?.getText() ?? "")) {
        const list = ts.isIdentifier(on) ? consts.get(on.text) : on
        return list && ts.isArrayLiteralExpression(list)
          ? compare(texts([...list.elements]), (w) => w.includes(word))
          : UNKNOWN
      }
    }
    return UNKNOWN
  }

  /** Whether a statement is `if (…) continue` or `if (…) return`: what follows it runs only otherwise. */
  const leaves = (node) => {
    if (!ts.isIfStatement(node) || node.elseStatement !== undefined) {
      return false
    }
    const last = ts.isBlock(node.thenStatement) ? node.thenStatement.statements.at(-1) : node.thenStatement
    return last !== undefined && (ts.isContinueStatement(last) || ts.isReturnStatement(last))
  }

  /** The conditions around a position, innermost first: each must be true there, or false when `not` is set. */
  const gatesAt = ({ file, line, column }) => {
    const source = sources.get(file)
    if (source === undefined || line > source.getLineStarts().length) {
      return []
    }
    const at = source.getPositionOfLineAndCharacter(line - 1, column - 1)
    const gates = []
    const down = (node) => {
      if (at < node.getFullStart() || at >= node.getEnd()) {
        return
      }
      ts.forEachChild(node, down)
      const inside = (part) => part !== undefined && at >= part.getFullStart() && at < part.getEnd()
      if (
        (ts.isIfStatement(node) && inside(node.thenStatement)) ||
        (ts.isConditionalExpression(node) && inside(node.whenTrue))
      ) {
        gates.push({ node: node.expression ?? node.condition })
      } else if (
        ts.isBinaryExpression(node) &&
        node.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken &&
        inside(node.right)
      ) {
        gates.push({ node: node.left })
      } else if (ts.isBlock(node)) {
        const before = node.statements.filter((s) => s.getEnd() <= at && leaves(s))
        gates.push(...before.map((s) => ({ node: s.expression, not: true })))
      }
    }
    down(source)
    return gates
  }

  return (frames) => {
    const gates = frames.flatMap(gatesAt)
    const askGate = ({ node, not }, word, found) =>
      not ? askNot(node, (inner) => ask(inner, word, found)) : ask(node, word, found)
    const accepts = (word) => {
      const answers = gates.map((gate) => askGate(gate, word, []))
      return answers.every((a) => a.ok) && answers.some((a) => a.names)
    }
    // CI runs the pinned simd group in the shard whose steps read it, by the
    // filters SIMD_FILTERS lists, which all go by the one name.
    if (gates.some((g) => g.node.getText().includes('dealtHere("simd")')) && SIMD_FILTERS.some(accepts)) {
      return "simd"
    }
    const words = []
    for (const gate of gates) {
      askGate(gate, "", words)
    }
    const candidates = words.flatMap((w) => [w, ...w.split(" ")])
    return candidates.find((w) => SECTION_NAME.test(w) && known.has(w) && accepts(w)) ?? null
  }
}

/** Why the run stops before it writes a receipt, with the status it exits by. */
class Stop extends Error {
  /**
   * @param {string} message what to tell the reader
   * @param {number} status the exit status
   */
  constructor(message, status) {
    super(message)
    this.status = status
  }
}

/** What each git status letter is called in the pull-request files API, which `decide` reads. */
const STATUS = { A: "added", M: "modified", T: "changed", D: "removed", R: "renamed", C: "copied" }

/**
 * The files `git diff --name-status -z` lists.
 *
 * @param {string} out what git printed
 * @returns {{path: string, status: string, previous?: string}[]} the files, as `decide` takes them
 */
const changedFiles = (out) => {
  const fields = out.split("\0").filter(Boolean)
  const files = []
  while (fields.length > 0) {
    const status = STATUS[fields.shift()[0]] ?? "unknown"
    const previous = status === "renamed" || status === "copied" ? fields.shift() : undefined
    files.push({ path: fields.shift() ?? "", status, ...(previous === undefined ? {} : { previous }) })
  }
  return files
}

/**
 * Runs git in the repository.
 *
 * @param {string} root the repository's root
 * @param {string[]} args its arguments
 * @param {string} [input] its standard input
 * @returns {string} what it printed; throws `Stop` when it fails
 */
const git = (root, args, input) => {
  const r = spawnSync("git", args, { cwd: root, encoding: "utf8", input, maxBuffer: 1 << 28 })
  if (r.status !== 0) {
    throw new Stop(`git ${args[0]} failed: ${(r.stderr || r.error?.message || "").trim()}`, 2)
  }
  return r.stdout
}

/**
 * What the working tree holds that the last commit does not. Asked past the
 * settings of this clone that hide it from `git status`: whether untracked files
 * are shown, the ignore rules outside the repository's own, and the index flags
 * that stop git looking at a file.
 *
 * @param {string} root the repository's root
 * @returns {string[]} the paths, each once
 */
const looseFiles = (root) => {
  const lines = (args, keep = (l) => l) => git(root, args).split("\n").filter(Boolean).flatMap(keep)
  return [
    ...new Set([
      ...lines(
        [
          "-c",
          "core.fileMode=true",
          "status",
          "--porcelain",
          "--untracked-files=no",
          "--ignore-submodules=none",
        ],
        (l) => l.slice(3)
      ),
      ...lines(["ls-files", "--others", "--exclude-per-directory=.gitignore"]),
      // A lower-case tag is assume-unchanged, and S is skip-worktree.
      ...lines(["ls-files", "-v"], (l) => (/^(?:[a-z]|S) /.test(l) ? [l.slice(2)] : [])),
    ]),
  ]
}

/**
 * The tools whose absence the suite passes over in silence somewhere, beside
 * the LLVM ones most of it needs: a machine without one would earn a receipt for
 * checks it never made. A tool whose every absence is a counted skip is not
 * here, since its sections go in `rest`. `node tests/run.js ci-receipt` fails
 * on a tool the suite looks for that neither list has.
 */
export const NEEDED_TOOLS = [
  "clang",
  "llc",
  "llvm-as",
  "llvm-link",
  "llvm-nm",
  "opt",
  "ld.lld",
  "wasm-ld",
  "prlimit",
  "script",
  "setpriv",
]

/**
 * Why this machine cannot stand for the runner the `test` job has.
 *
 * The suite leaves out what another platform, CPU or account cannot do, mostly
 * without a skip, so nothing but the machine itself says what was not checked.
 *
 * @returns {string | null} the reason, or null when it can
 */
export const machineLacks = () => {
  if (process.platform !== "linux" || process.arch !== "x64") {
    return `CI's \`test\` job runs on linux-x64, and this is ${process.platform}-${process.arch}`
  }
  const absent = NEEDED_TOOLS.filter((tool) => spawnSync("which", [tool]).status !== 0)
  if (absent.length > 0) {
    return `the suite passes over checks in silence without ${absent.join(", ")}, not on the PATH here`
  }
  const flags = /^flags\s*:(.*)$/m.exec(fs.readFileSync("/proc/cpuinfo", "utf8"))?.[1].split(" ") ?? []
  if (!flags.includes("avx2") || !flags.includes("bmi2")) {
    return "the suite passes over the AVX2 kernels in silence, and this CPU has no AVX2 and BMI2"
  }
  if (process.getuid() !== 0 && spawnSync("sudo", ["-n", "true"]).status !== 0) {
    return "the suite passes over the checks on another user's files in silence without root or passwordless sudo"
  }
  return null
}

/** What the `test` job's runner reports as its glibc and its valgrind. */
export const CI_HOST = { glibc: "glibc 2.43", valgrind: "valgrind-3.26.0" }

/**
 * Why an instruction count taken here is not CI's.
 *
 * A count includes what glibc and valgrind add to it (bench/README.md, "Which
 * environment a count is from"), so on another host a baseline CI meets can
 * fail and a rise CI refuses can pass. The `instructions` section skips with
 * this reason in a receipt run, which leaves it to CI, and fails in CI when the
 * runner itself is no longer `CI_HOST`.
 *
 * @returns {string | null} the reason, or null when both versions are CI's
 */
export const countsApart = () => {
  const said = (command, args) =>
    (spawnSync(command, args, { encoding: "utf8" }).stdout ?? "").trim() || "an unknown version"
  const here = {
    glibc: said("getconf", ["GNU_LIBC_VERSION"]),
    valgrind: said("valgrind", ["--version"]),
  }
  return here.glibc === CI_HOST.glibc && here.valgrind === CI_HOST.valgrind
    ? null
    : `a count depends on glibc and valgrind: ${here.glibc} and ${here.valgrind} here, ${CI_HOST.glibc} and ${CI_HOST.valgrind} on CI's runner`
}

/**
 * How the reason of each skip starts that CI's own `test` job makes, so that
 * leaving its section to CI would run it again for the same skip.
 *
 * The released compiler is compared with HEAD only where `NISH_BOOTSTRAP` names
 * it. The job leaves that unset, as `nish-cmp` makes the comparison; a cloud
 * session's start-up hook sets it, so `checkBranch` unsets it.
 */
export const CI_SKIPS = ["NISH_BOOTSTRAP is unset: there is no released nish to compare HEAD against"]

/**
 * The commit to check, once nothing about the branch rules a receipt out.
 *
 * @param {string} root the repository's root
 * @returns {{head: string, tree: string, branch: string}} the last commit; throws `Stop` when the
 *   tree is dirty or the commit is pushed
 */
const unpushedHead = (root) => {
  const loose = looseFiles(root)
  if (loose.length > 0) {
    throw new Stop(
      `the working tree is not clean, and the suite would read what no commit has. Commit or remove:\n  ${loose.slice(0, 20).join("\n  ")}`,
      2
    )
  }
  const head = git(root, ["rev-parse", "HEAD"]).trim()
  const branch = git(root, ["rev-parse", "--abbrev-ref", "HEAD"]).trim()
  // The remote is asked rather than the last fetch, which a push from another
  // clone does not move; a branch of this name is fetched, since a commit on
  // top of this one would otherwise be unknown here.
  const heads = git(root, ["ls-remote", "--heads", "origin"]).split("\n").filter(Boolean)
  const tips = new Map(heads.map((line) => line.split("\t")).map(([sha, ref]) => [ref, sha]))
  git(root, ["fetch", "--quiet", "origin", "+refs/heads/main:refs/remotes/origin/main"])
  if (tips.has(`refs/heads/${branch}`)) {
    git(root, ["fetch", "--quiet", "origin", `+refs/heads/${branch}:refs/remotes/origin/${branch}`])
  }
  if ([...tips.values()].includes(head) || git(root, ["branch", "-r", "--contains", head]).trim() !== "") {
    throw new Stop(
      "the last commit is already pushed, and this never rewrites one: commit first, check, then push",
      2
    )
  }
  return { head, tree: git(root, ["rev-parse", "HEAD^{tree}"]).trim(), branch }
}

/**
 * The commit the branch left `main` at.
 *
 * @param {string} root the repository's root
 * @param {string} head the branch's last commit
 * @returns {string} the merge base; throws `Stop` when the clone does not reach it
 */
const mergeBase = (root, head) => {
  try {
    return git(root, ["merge-base", "refs/remotes/origin/main", head]).trim()
  } catch {
    throw new Stop(
      "this clone holds no commit the branch and main share: run `git fetch --unshallow origin`",
      2
    )
  }
}

/**
 * Leaves a section to CI.
 *
 * @param {Map<string, string[]>} rest what is left to CI: each section with its reasons
 * @param {string} name the section
 * @param {string} reason what did not run here
 * @returns {void}
 */
const leave = (rest, name, reason) => {
  rest.set(name, [...(rest.get(name) ?? []), reason])
}

/**
 * Runs a command, copying its standard output to a file as `tee` does.
 *
 * @param {string} command the program
 * @param {string[]} args its arguments
 * @param {{cwd: string, env: NodeJS.ProcessEnv, log: string}} options where it runs, and the file
 * @returns {Promise<{status: number, out: string}>} its exit status (1 for a signal) and its output
 */
const tee = (command, args, { cwd, env, log }) =>
  new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd, env, stdio: ["ignore", "pipe", "inherit"] })
    const chunks = []
    child.stdout.on("data", (chunk) => {
      chunks.push(chunk)
      process.stdout.write(chunk)
    })
    child.on("error", reject)
    child.on("close", (status) => {
      const out = Buffer.concat(chunks)
      fs.appendFileSync(log, out)
      resolve({ status: status ?? 1, out: out.toString("utf8") })
    })
  })

/**
 * Runs the suite once and names the sections that skipped something.
 *
 * @param {object} run
 * @param {string} run.root the repository's root
 * @param {string[]} run.args the suite's arguments
 * @param {NodeJS.ProcessEnv} run.env its environment
 * @param {string} run.temp a directory for the log and the report of the skips
 * @param {(frames: {file: string, line: number, column: number}[]) => string | null} run.nameOf `sectionNamer`'s answer
 * @param {Map<string, string[]>} run.rest what is left to CI, which each skip adds its section to
 * @returns {Promise<void>} throws `Stop` when the run failed, or skipped something no section answers for
 */
const runSuite = async ({ root, args, env, temp, nameOf, rest }) => {
  const report = path.join(temp, "skips.jsonl")
  fs.writeFileSync(report, "")
  const log = path.join(temp, "test.log")
  const { status, out } = await tee("npm", ["test", "--", ...args], {
    cwd: root,
    env: { ...env, NISH_SKIP_REPORT: report },
    log,
  })
  const summary = /^([1-9]\d*) passed, 0 failed(?:, (\d+) skipped)?(?:, \d+ delegated)?\.$/m.exec(out)
  if (status !== 0 || summary === null) {
    throw new Stop(`\`npm test -- ${args.join(" ")}\` failed: no receipt`, 1)
  }
  const skips = fs
    .readFileSync(report, "utf8")
    .split("\n")
    .filter(Boolean)
    .map((line) => JSON.parse(line))
  if (skips.length !== Number(summary[2] ?? 0)) {
    throw new Stop(`the suite skipped ${summary[2] ?? 0} time(s) and reported ${skips.length}: no receipt`, 1)
  }
  for (const { reason, stack } of skips.filter(
    (s) => !CI_SKIPS.some((start) => s.reason.startsWith(start))
  )) {
    const frames = [...stack.matchAll(/(tests\/(?:run|suite\/[\w-]+)\.js):(\d+):(\d+)/g)]
    const name = nameOf(
      frames.map(([, file, line, column]) => ({ file, line: Number(line), column: Number(column) }))
    )
    if (name === null) {
      throw new Stop(
        `no section is known for this skip, so CI could not be left to run it: ${reason}\nno receipt`,
        1
      )
    }
    leave(rest, name, reason)
  }
}

/**
 * Runs the scripts of the steps the selection needs, on the log of the run.
 *
 * @param {object} run
 * @param {string} run.root the repository's root
 * @param {ReturnType<typeof testSteps>} run.steps the `test` job's steps
 * @param {string[] | null} run.needs the needs whose steps run, or null for every one
 * @param {NodeJS.ProcessEnv} run.env the environment
 * @param {Map<string, string[]>} run.rest what is left to CI, which a failed step adds its section to
 * @returns {void} throws `Stop` when a step that must pass here fails, or is one SHARD_STEPS does not know
 */
const runShardSteps = ({ root, steps, needs, env, rest }) => {
  for (const { name, run } of steps.filter((s) => s.need !== null && (needs?.includes(s.need) ?? true))) {
    const kind = Object.hasOwn(SHARD_STEPS, name) ? SHARD_STEPS[name] : undefined
    if (kind === undefined || (kind !== "ci" && run === null)) {
      throw new Stop(
        `SHARD_STEPS in scripts/ci-local.mjs does not know ci.yml's step "${name}": no receipt`,
        1
      )
    }
    if (kind === "ci") {
      continue
    }
    console.log(`== ${name}`)
    // As a runner starts a `run:` script that names no shell.
    const r = spawnSync("bash", ["-e", "-c", run], {
      cwd: root,
      env,
      stdio: ["ignore", "inherit", "inherit"],
    })
    if (r.status === 0) {
      continue
    }
    if (kind === "run") {
      throw new Stop(`ci.yml's step "${name}" failed: no receipt`, 1)
    }
    leave(rest, kind.section, `the step "${name}" did not pass here`)
  }
}

/**
 * Checks the branch and writes the receipt.
 *
 * @param {string} root the repository's root
 * @returns {Promise<string>} what to tell the reader; throws `Stop` when there is no receipt
 */
const checkBranch = async (root) => {
  const { head, tree, branch } = unpushedHead(root)
  if (branch === "release/next") {
    throw new Stop("CI ignores a receipt on the Release PR, which runs everything", 2)
  }
  const node = Number(process.versions.node.split(".")[0])
  const { engines } = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"))
  if (node < oldestNode(engines.node)) {
    throw new Stop(`Node ${node} is older than package.json's engines allows (${engines.node})`, 2)
  }
  const base = mergeBase(root, head)
  const files = changedFiles(git(root, ["diff", "--name-status", "-z", "-M", base, head]))
  const { suite } = decide({ event: "pull_request", head: branch, labels: [], mode: "", files })
  if (!runsSuite(suite) && suite.words.length === 0) {
    return "CI runs no `test` shard for this change, so there is nothing to check here and no receipt to write"
  }
  const voided = voidedBy(files)
  if (voided !== null) {
    throw new Stop(`CI ignores a receipt for this branch: ${voided}. Push it, and CI runs its tests`, 2)
  }
  const lacks = machineLacks()
  if (lacks !== null) {
    throw new Stop(`${lacks}. No receipt: push the branch, and CI runs its tests`, 2)
  }
  const message = git(root, ["log", "-1", "--format=%B"])
  const old = parseReceipt(message)
  if (old?.tree === tree && old.rest.length === 0) {
    return "the last commit already carries a receipt for this tree that leaves nothing to CI"
  }

  const temp = fs.mkdtempSync(path.join(os.tmpdir(), "nish-ci-local-"))
  try {
    const steps = testSteps(fs.readFileSync(path.join(root, ".github", "workflows", "ci.yml"), "utf8"))
    const args = suiteArgs(steps)
    const { default: ts } = await import("typescript")
    const nameOf = sectionNamer(ts, suiteFiles(root))
    // Not a run of CI's, whatever started it: GITHUB_ACTIONS is what lets the
    // suite hand a check to another job, and here there is no other job.
    const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith("GITHUB_")))
    delete env.NISH_BOOTSTRAP
    env.WASI_SYSROOT ??= "/usr"
    env.RUNNER_TEMP = temp
    // The job's own step fetches the last release onto a new runner. A seed
    // already here may be an older one, so it is fetched whatever is there.
    if (
      spawnSync("bash", ["scripts/fetch-seed.sh", "--force"], { cwd: root, env, stdio: "inherit" }).status !==
      0
    ) {
      throw new Stop("scripts/fetch-seed.sh fetched no seed to build the compiler with: no receipt", 1)
    }
    const rest = new Map()
    // The words first: a step reads the log of the run it follows.
    for (const word of suite.words) {
      await runSuite({ root, args: [...args, word], env, temp, nameOf, rest })
    }
    if (runsSuite(suite)) {
      const lists = suite.everything === null ? exactArgs(suite).split(" ") : []
      await runSuite({ root, args: [...args, ...lists], env, temp, nameOf, rest })
      const needs = suite.everything === null ? needsOf(suite.sections, []) : null
      runShardSteps({ root, steps, needs, env, rest })
    }
    if (rest.size > REST_LIMIT) {
      throw new Stop(
        `${rest.size} sections skipped something, more than the ${REST_LIMIT} CI takes: no receipt`,
        1
      )
    }

    const now = unpushedHead(root)
    if (now.head !== head) {
      throw new Stop("the branch moved while its tests ran: no receipt", 2)
    }
    const left = [...rest.keys()].sort()
    const trailer = formatReceipt({ tree, node, rest: left })
    const body = message.replace(/^[ \t]*checked-locally[ \t]*:.*\n?/gim, "")
    const signed = git(root, ["interpret-trailers", "--no-divider", "--trailer", trailer], body)
    git(root, ["commit", "--amend", "--quiet", "--file", "-"], signed)
    if (git(root, ["rev-parse", "HEAD^{tree}"]).trim() !== tree) {
      throw new Stop("a commit hook changed the tree, so the receipt it carries is void", 1)
    }
    const lines = [`wrote to the last commit: ${trailer}`]
    for (const name of left) {
      lines.push(`left to CI: ${name}`, ...rest.get(name).map((reason) => `  ${reason}`))
    }
    if (spotChecked(tree)) {
      lines.push("CI runs everything for this tree all the same: it is one of the one in ten it checks")
    }
    return lines.join("\n")
  } finally {
    fs.rmSync(temp, { recursive: true, force: true })
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    console.log(
      `ci:local: ${await checkBranch(path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."))}`
    )
  } catch (err) {
    if (!(err instanceof Stop)) {
      throw err
    }
    console.error(`ci:local: ${err.message}`)
    process.exitCode = err.status
  }
}
