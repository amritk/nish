#!/usr/bin/env node
// The claims of claims/: what a std/ function does for every input, stated as
// Nish predicates that vector (the pin in .vector-version) proves. The `claims`
// job of .github/workflows/ci.yml runs all three commands; claims/README.md
// says how to write a claim.
//
//   node scripts/claims.mjs prove [file…]        every exported claim of each file is PROVEN
//   node scripts/claims.mjs mutate --all         the claims notice a broken copy of each function
//   node scripts/claims.mjs mutate --base REF    the same, for what changed since REF
//   node scripts/claims.mjs mutate --function F  the same, for one function
//   node scripts/claims.mjs exports REF          vector's `spec exports` over contracts/ since REF
//
// `--root D` reads the claims/, std/, contracts/ and build/nish of the tree at D
// instead of the current directory. vector itself always comes from this
// script's own checkout (`bash scripts/fetch-vector.sh`), so one tree's script
// judges another tree.
//
// Exit 0 when the check passed, 1 when it did not, 2 for bad usage or a tool
// that failed; `exports` answers with vector's own status.
//
// `mutate` changes one thing at a time inside a function a claim file imports,
// in a copy of the tree, and proves every claim file that imports it again. A
// mutant that leaves every claim PROVEN, or that z3 cannot decide, is a
// breakage nobody would notice: it needs an entry in claims/survivors.json with
// the reason. Each `u8[]` parameter also gets a mutant that is
// right up to LONG_ARRAY bytes and wrong after, which no entry can excuse: a
// claim with a hidden length limit is the one that misses it.
import { execFileSync, spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import ts from "typescript"
import { pool, run as runChild } from "../tests/pool.js"

const HOME = path.join(import.meta.dirname, "..")
const VECTOR = path.join(HOME, "build/vector/dist/vector")
const SURVIVORS = "claims/survivors.json"

/**
 * What z3 may spend on one claim. vector stops z3 by the clock, so a verdict
 * near that limit would depend on the machine; this limit comes first and is
 * the same everywhere.
 */
const Z3_RLIMIT = 200_000_000

/** The length a long-array mutant is right up to: past every bound vector or a claim would try. */
const LONG_ARRAY = 4096

/** One vector run takes seconds; one still going after this long is stuck. */
const PROVE_TIMEOUT_MS = 10 * 60_000

const VERDICT = /^(PROVEN|BOUNDED|REFUTED|TRIVIAL|UNSUPPORTED|UNKNOWN) {2}(\S+)$/

/** A failure of the tools or the command line rather than of a claim: exit 2. */
class ToolError extends Error {}

// ---- Reading a tree -------------------------------------------------------

const parse = (file, text) => ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true)

const isExported = (statement) =>
  (ts.canHaveModifiers(statement) ? (ts.getModifiers(statement) ?? []) : []).some(
    (modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword
  )

/** Every `{ name, node, fn }` a module declares at its top level, `fn` being the function, if it is one. */
const declarations = (source) => {
  const found = []
  for (const statement of source.statements) {
    if (ts.isVariableStatement(statement)) {
      for (const declaration of statement.declarationList.declarations) {
        const init = declaration.initializer
        const fn = init !== undefined && ts.isArrowFunction(init) ? init : undefined
        found.push({ name: declaration.name.getText(source), node: statement, fn })
      }
    } else if (ts.isFunctionDeclaration(statement) && statement.name !== undefined) {
      found.push({ name: statement.name.text, node: statement, fn: statement })
    } else if (statement.name !== undefined) {
      found.push({ name: statement.name.text, node: statement, fn: undefined })
    }
  }
  return found
}

/** The `std/` file of the module `nish/<name>`, or undefined for any other specifier. */
const stdFile = (specifier) => (specifier.startsWith("nish/") ? `std/${specifier.slice(5)}.ts` : undefined)

/**
 * What a claim file says: the names of its claims, the `{ name, file }` it
 * imports, and what is wrong with it. A claim file reads only `nish/` modules,
 * so that everything a claim says is in the one file a reviewer reads.
 */
export const readClaimFile = (file, text) => {
  const source = parse(file, text)
  const problems = []
  const imports = []
  for (const statement of source.statements) {
    const from = statement.moduleSpecifier
    if (from === undefined) {
      continue
    }
    const module = stdFile(from.text)
    const named = statement.importClause?.namedBindings
    if (module === undefined) {
      problems.push(`imports ${JSON.stringify(from.text)}: a claim file imports only nish/ modules`)
    } else if (named === undefined || !ts.isNamedImports(named)) {
      problems.push(`imports ${JSON.stringify(from.text)} without naming what it uses`)
    } else {
      imports.push(
        ...named.elements.map((element) => ({
          name: (element.propertyName ?? element.name).text,
          file: module,
        }))
      )
    }
  }
  const claims = declarations(source)
    .filter((declaration) => isExported(declaration.node))
    .map((declaration) => declaration.name)
  if (claims.length === 0) {
    problems.push("exports no claim")
  }
  return { file, claims, imports, problems }
}

/** The claim files of the tree at `root`, as paths from it. */
const claimFiles = (root) => {
  const dir = path.join(root, "claims")
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((name) => name.endsWith(".ts")) : []
  if (files.length === 0) {
    throw new ToolError(`no claim file in ${dir}`)
  }
  return files.sort().map((name) => `claims/${name}`)
}

const read = (root, file) => {
  try {
    return fs.readFileSync(path.resolve(root, file), "utf8")
  } catch (error) {
    throw new ToolError(`cannot read ${file}: ${error.message}`)
  }
}

// ---- Running vector -------------------------------------------------------

const requireFile = (file, how) => {
  if (!fs.existsSync(file)) {
    throw new ToolError(`${file} is not there; ${how}`)
  }
}

/** Runs `use` with a directory of its own, removed afterwards. */
const withTemp = async (use) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nish-claims-"))
  try {
    return await use(dir)
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
}

/** Writes the z3 that vector runs: the pinned one, held to Z3_RLIMIT. */
const writeZ3 = (dir) => {
  const real = process.env.VECTOR_Z3 ?? path.join(HOME, "build/vector/.z3/z3")
  requireFile(real, "run `bash scripts/fetch-vector.sh`")
  const wrapper = path.join(dir, "z3")
  const quoted = `'${path.resolve(real).replaceAll("'", "'\\''")}'`
  fs.writeFileSync(wrapper, `#!/bin/sh\nexec ${quoted} rlimit=${Z3_RLIMIT} "$@"\n`, { mode: 0o755 })
  return wrapper
}

/** One proof per core: z3 is the whole cost of one, and takes little memory. */
const PROOFS_AT_ONCE = os.availableParallelism()

const spawnVector = (args, z3) => {
  // No colour in what nish says, which proveFile reads. Node warns on stderr when both variables are set.
  const env = { ...process.env, VECTOR_Z3: z3, NO_COLOR: "1" }
  delete env.FORCE_COLOR
  return runChild(VECTOR, args, { env, timeout: PROVE_TIMEOUT_MS, encoding: "utf8" })
}

/** The `{ name, verdict, detail }` of each verdict line of `vector prove`, `detail` being the lines under it. */
const parseVerdicts = (stdout) => {
  const verdicts = []
  for (const line of stdout.split("\n")) {
    const match = VERDICT.exec(line)
    if (match !== null) {
      verdicts.push({ name: match[2], verdict: match[1], detail: [] })
    } else if (line.startsWith("  ")) {
      verdicts.at(-1)?.detail.push(line.trim())
    }
  }
  return verdicts
}

/**
 * Proves the claims of one file against the `build/nish` of `tree`. Answers
 * `refused` when nish does not compile it, and throws when vector failed or
 * answered something other than one verdict for each of `claims`.
 */
const proveFile = async (tree, file, claims, z3) => {
  const nish = path.join(tree, "build/nish")
  const run = await spawnVector(["prove", path.resolve(tree, file), "--nish", nish], z3)
  const said = `${run.stdout}${run.stderr}`.trim()
  // vector says "refuses" of a nish that crashed or ran out of time too, with
  // whatever it had printed below. Only a diagnostic says the source is at fault.
  const hasDiagnostic = /^.+:\d+:\d+: (?:syntax )?error: /m.test(run.stderr)
  if (run.status === 2 && run.stderr.startsWith("vector: prove: nish refuses ") && hasDiagnostic) {
    return { refused: said, verdicts: [] }
  }
  if (run.status !== 0 && run.status !== 1) {
    throw new ToolError(`vector prove ${file} ended with ${run.signal ?? run.status}\n${said}`)
  }
  const verdicts = parseVerdicts(run.stdout)
  const allProven = verdicts.every((v) => v.verdict === "PROVEN")
  if (allProven !== (run.status === 0)) {
    throw new ToolError(`vector prove ${file} exited ${run.status}, which its verdicts do not say\n${said}`)
  }
  const names = verdicts.map((v) => v.name)
  const missing = claims.filter((name) => !names.includes(name))
  if (missing.length > 0 || names.length !== claims.length) {
    throw new ToolError(
      `vector prove ${file} answered for ${names.join(", ") || "nothing"}, and the file exports ${claims.join(", ")}`
    )
  }
  return { refused: undefined, verdicts }
}

// ---- prove ----------------------------------------------------------------

/**
 * Proves every claim of `files` (every claim file when empty) in the tree at
 * `root`. Answers one `{ file, problems, verdicts }` a file; the file passes
 * when it has no problem and each verdict is PROVEN.
 */
export const prove = async (root, files = []) => {
  requireFile(VECTOR, "run `bash scripts/fetch-vector.sh`")
  requireFile(path.join(root, "build/nish"), "run `npm run build`")
  const wanted = files.length > 0 ? files : claimFiles(root)
  return await withTemp((dir) => {
    const z3 = writeZ3(dir)
    return pool(wanted, PROOFS_AT_ONCE, async (file) => {
      const { claims, problems } = readClaimFile(file, read(root, file))
      if (problems.length > 0) {
        return { file, problems, verdicts: [] }
      }
      const { refused, verdicts } = await proveFile(root, file, claims, z3)
      if (refused !== undefined) {
        throw new ToolError(refused)
      }
      return { file, problems, verdicts }
    })
  })
}

const provenOnly = (result) =>
  result.problems.length === 0 && result.verdicts.every((v) => v.verdict === "PROVEN")

const runProve = async (root, files) => {
  const results = await prove(root, files)
  let proven = 0
  let claims = 0
  for (const { file, problems, verdicts } of results) {
    for (const problem of problems) {
      console.log(`FAIL  ${file}: ${problem}`)
    }
    for (const { name, verdict, detail } of verdicts) {
      claims += 1
      proven += verdict === "PROVEN" ? 1 : 0
      console.log([`${verdict}  ${file}: ${name}`, ...detail].join("\n  "))
    }
  }
  console.log(`\n${proven} of ${claims} claims in ${results.length} files proven for every input`)
  return results.every(provenOnly) ? 0 : 1
}

// ---- The mutants of a function --------------------------------------------

const OPERATORS = new Map([
  ["<", "<="],
  ["<=", "<"],
  [">", ">="],
  [">=", ">"],
  ["===", "!=="],
  ["!==", "==="],
  ["&&", "||"],
  ["||", "&&"],
  ["+", "-"],
  ["-", "+"],
  ["<<", ">>"],
  [">>", "<<"],
  ["&", "|"],
  ["|", "&"],
  ["*", "+"],
  ["/", "*"],
  ["%", "/"],
  ["^", "|"],
])

/** The one change `mutate` makes at `node`, as `{ at, end, text, change }`, or undefined. */
const mutationAt = (node, source) => {
  const replace = (target, text, change) => ({ at: target.getStart(source), end: target.end, text, change })
  if (ts.isBinaryExpression(node)) {
    const from = node.operatorToken.getText(source)
    const to = OPERATORS.get(from)
    return to === undefined ? undefined : replace(node.operatorToken, to, `\`${from}\` to \`${to}\``)
  }
  if (ts.isNumericLiteral(node)) {
    const from = node.getText(source)
    if (!/^(0[xob][\da-f_]+|[\d_]+)$/i.test(from)) {
      return undefined
    }
    const to = String(BigInt(from.replaceAll("_", "")) + 1n)
    return replace(node, to, `\`${from}\` to \`${to}\``)
  }
  if (node.kind === ts.SyntaxKind.TrueKeyword) {
    return replace(node, "false", "`true` to `false`")
  }
  if (node.kind === ts.SyntaxKind.FalseKeyword) {
    return replace(node, "true", "`false` to `true`")
  }
  if (ts.isPrefixUnaryExpression(node)) {
    const sign = { [ts.SyntaxKind.ExclamationToken]: "!", [ts.SyntaxKind.TildeToken]: "~" }[node.operator]
    return sign === undefined ? undefined : replace(node, node.operand.getText(source), `\`${sign}\` dropped`)
  }
  if (ts.isIfStatement(node)) {
    return replace(node.expression, `!(${node.expression.getText(source)})`, "`if` condition negated")
  }
  if (ts.isConditionalExpression(node)) {
    const [yes, no] = [node.whenTrue, node.whenFalse]
    const text = `(${no.getText(source)}) : (${yes.getText(source)})`
    return { at: yes.getStart(source), end: no.end, text, change: "arms of `?:` swapped" }
  }
  return undefined
}

/** The cast that gives an answer of each number type its own type, even one written as a bare literal. */
const CASTS = { i32: "toI32", i64: "toI64", u32: "toU32", u64: "toU64" }

/** The right and a wrong answer for each type a covered function may answer, as one `?:` on `isWrong`. */
const wrongWhen = (isWrong, type, answer) => {
  if (type === "boolean") {
    return `(${isWrong} ? !(${answer}) : ${answer})`
  }
  const cast = CASTS[type]
  return cast === undefined ? undefined : `(${isWrong} ? ${cast}(${answer}) ^ 1 : ${cast}(${answer}))`
}

/** `text` with every `{ at, end, text }` of `edits` made, none overlapping another. */
const applyEdits = (text, edits) => {
  let out = text
  for (const edit of edits.toSorted((a, b) => b.at - a.at)) {
    out = out.slice(0, edit.at) + edit.text + out.slice(edit.end)
  }
  return out
}

/** The function right until `parameter` holds more than LONG_ARRAY bytes, and wrong in every answer after. */
const longArrayMutant = (fn, parameter, source) => {
  const answers = []
  const visit = (node) => {
    if (ts.isReturnStatement(node) && node.expression !== undefined) {
      answers.push(node.expression)
    } else if (!ts.isFunctionLike(node)) {
      ts.forEachChild(node, visit)
    }
  }
  if (ts.isBlock(fn.body)) {
    visit(fn.body)
  } else {
    answers.push(fn.body)
  }
  const name = parameter.name.getText(source)
  const type = fn.type?.getText(source)
  const edits = answers.map((answer) => {
    const isWrong = `toI32(${name}.length) > ${LONG_ARRAY}`
    const text = wrongWhen(isWrong, type, answer.getText(source))
    if (text === undefined) {
      throw new ToolError(
        `no long-array mutant for a function that answers ${type}; add its type to wrongWhen`
      )
    }
    return { at: answer.getStart(source), end: answer.end, text }
  })
  return { edits, change: `wrong once \`${name}\` is longer than ${LONG_ARRAY} bytes` }
}

/**
 * Every mutant of the function `name` of the module `text`, each with the
 * `line` it changes, the `change`, and which `occurrence` of that change on
 * such a line it is: what names it in claims/survivors.json, where a line
 * number would go stale with an edit above it. Undefined when `name` is not a
 * function there.
 */
export const mutantsOf = (file, text, name) => {
  const source = parse(file, text)
  const declaration = declarations(source).find((d) => d.name === name)
  if (declaration === undefined) {
    throw new ToolError(`${file} does not declare ${name}, which a claim file imports`)
  }
  const { fn } = declaration
  if (fn?.body === undefined) {
    return undefined
  }
  const lines = text.split("\n")
  const mutants = []
  const seen = new Map()
  const add = (at, change, edits, long) => {
    const number = source.getLineAndCharacterOfPosition(at).line
    const line = lines[number].trim()
    const key = JSON.stringify([line, change])
    const occurrence = (seen.get(key) ?? 0) + 1
    seen.set(key, occurrence)
    const where = `${file}:${number + 1}`
    mutants.push({
      function: name,
      file,
      where,
      line,
      change,
      occurrence,
      long,
      text: applyEdits(text, edits),
    })
  }
  const mutations = []
  const visit = (node) => {
    if (ts.isTypeNode(node)) {
      return
    }
    mutations.push(mutationAt(node, source))
    ts.forEachChild(node, visit)
  }
  visit(fn.body)
  // The tree holds the last `||` of `a || b || c` first; an occurrence counts from the left.
  const inOrder = mutations.filter((mutation) => mutation !== undefined).toSorted((a, b) => a.at - b.at)
  for (const mutation of inOrder) {
    add(mutation.at, mutation.change, [mutation], false)
  }
  for (const parameter of fn.parameters) {
    if (/^(readonly )?u8\[\]$/.test(parameter.type?.getText(source) ?? "")) {
      const { edits, change } = longArrayMutant(fn, parameter, source)
      add(parameter.getStart(source), change, edits, true)
    }
  }
  return mutants
}

// ---- claims/survivors.json ------------------------------------------------

const ENTRY_FIELDS = ["function", "line", "change", "occurrence", "result", "reason"]
const mutantKey = (m) => JSON.stringify([m.function, m.line, m.change, m.occurrence])
const describe = (m) =>
  `${m.function}: ${m.change}${m.occurrence > 1 ? ` (occurrence ${m.occurrence})` : ""} in \`${m.line}\``

const parseSurvivors = (text) => {
  let entries
  try {
    entries = JSON.parse(text)
  } catch (error) {
    throw new ToolError(`${SURVIVORS} is not JSON: ${error.message}`)
  }
  if (!Array.isArray(entries)) {
    throw new ToolError(`${SURVIVORS} is not a list`)
  }
  return entries
}

const readSurvivors = (root) =>
  fs.existsSync(path.join(root, SURVIVORS)) ? parseSurvivors(read(root, SURVIVORS)) : []

/** What is wrong with `entries` before any mutant runs, `mutants` being every one of every covered function. */
const entryProblems = (entries, mutants) => {
  const byKey = new Map(mutants.map((m) => [mutantKey(m), m]))
  const seen = new Set()
  const problems = []
  for (const entry of entries) {
    const key = mutantKey(entry)
    const mutant = byKey.get(key)
    const fail = (why) => problems.push(`${SURVIVORS}: ${describe(entry)}: ${why}`)
    const extra = Object.keys(entry).filter((field) => !ENTRY_FIELDS.includes(field))
    if (extra.length > 0) {
      fail(`unknown field ${extra.join(", ")}`)
    }
    if (typeof entry.reason !== "string" || entry.reason.trim() === "") {
      fail("no reason")
    }
    if (entry.result !== "survived" && entry.result !== "undecided") {
      fail("`result` is neither survived nor undecided")
    }
    if (seen.has(key)) {
      fail("listed twice")
    }
    seen.add(key)
    if (mutant === undefined) {
      fail("matches no mutant; the line or the change is gone")
    } else if (mutant.long) {
      fail("a long-array mutant can never be listed: a claim that misses it holds only for short arrays")
    }
  }
  return problems
}

// ---- mutate ---------------------------------------------------------------

/** The claim files of `root`, the functions they cover, and every mutant of those. */
const readCoverage = (root) => {
  const files = claimFiles(root).map((file) => readClaimFile(file, read(root, file)))
  const covered = new Map()
  for (const { file, imports } of files) {
    for (const { name, file: module } of imports) {
      const known = covered.get(name)
      if (known !== undefined && known.file !== module) {
        throw new ToolError(`claims/ imports ${name} from both ${known.file} and ${module}`)
      }
      if (known !== undefined) {
        known.claimFiles.add(file)
        continue
      }
      const mutants = mutantsOf(module, read(root, module), name)
      if (mutants !== undefined) {
        covered.set(name, { name, file: module, mutants, claimFiles: new Set([file]) })
      }
    }
  }
  return { files, covered }
}

const git = (root, ...args) => {
  try {
    const options = { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024, stdio: "pipe" }
    return execFileSync("git", args, options)
  } catch (error) {
    throw new ToolError(`git ${args.join(" ")} failed: ${String(error.stderr ?? error.message).trim()}`)
  }
}

const functionText = (file, text, name) => {
  const source = parse(file, text)
  return declarations(source)
    .find((d) => d.name === name)
    ?.node.getText(source)
}

/**
 * The covered functions a change since `ref` can have moved: those whose own
 * text, claim file or survivor entries differ. All of them when this script or
 * the vector pin changed, since either one can move any answer.
 */
const changedSince = (root, ref, { files, covered }) => {
  const commit = git(root, "rev-parse", "--verify", `${ref}^{commit}`).trim()
  const paths = git(
    root,
    "ls-tree",
    "-r",
    "--name-only",
    commit,
    "--",
    "claims",
    "std",
    "scripts/claims.mjs",
    ".vector-version"
  )
  const there = new Set(paths.split("\n"))
  const before = (file) => (there.has(file) ? git(root, "show", `${commit}:${file}`) : undefined)
  const now = (file) => {
    const at = path.join(root, file)
    return fs.existsSync(at) ? fs.readFileSync(at, "utf8") : undefined
  }
  if (["scripts/claims.mjs", ".vector-version"].some((file) => before(file) !== now(file))) {
    return [...covered.keys()]
  }
  const names = new Set()
  const oldFiles = [...there].filter((file) => /^claims\/[^/]+\.ts$/.test(file))
  for (const file of new Set([...oldFiles, ...files.map((f) => f.file)])) {
    const [was, is] = [before(file), now(file)]
    if (was !== is) {
      for (const text of [was, is].filter((t) => t !== undefined)) {
        for (const { name } of readClaimFile(file, text).imports) {
          names.add(name)
        }
      }
    }
  }
  const entriesOf = (entries, name) => JSON.stringify(entries.filter((entry) => entry.function === name))
  const entriesBefore = parseSurvivors(before(SURVIVORS) ?? "[]")
  const entriesNow = readSurvivors(root)
  for (const { name, file } of covered.values()) {
    const was = before(file)
    const textMoved =
      was === undefined || functionText(file, was, name) !== functionText(file, now(file), name)
    if (textMoved || entriesOf(entriesBefore, name) !== entriesOf(entriesNow, name)) {
      names.add(name)
    }
  }
  return [...covered.keys()].filter((name) => names.has(name))
}

/** The names of the covered functions a claim file imports. */
const coveredBy = ({ imports }, covered) =>
  imports.map(({ name }) => name).filter((name) => covered.has(name))

/** `names`, and every function that shares a claim file with one: what it takes to judge each claim of those files. */
const withNeighbours = (names, { files, covered }) => {
  const wanted = new Set(names)
  for (const file of files) {
    const here = coveredBy(file, covered)
    if (here.some((name) => names.includes(name))) {
      for (const name of here) {
        wanted.add(name)
      }
    }
  }
  return [...covered.keys()].filter((name) => wanted.has(name))
}

/** Makes `dir` a tree with its own `std/` to break. nish finds `std/` and the linked rest from its own path. */
export const copyTree = (root, dir) => {
  fs.mkdirSync(path.join(dir, "build"), { recursive: true })
  fs.copyFileSync(path.join(root, "build/nish"), path.join(dir, "build/nish"))
  fs.cpSync(path.join(root, "std"), path.join(dir, "std"), { recursive: true, dereference: true })
  for (const part of ["package.json", "runtime", "scripts"]) {
    fs.symlinkSync(path.resolve(root, part), path.join(dir, part))
  }
}

/** What `verdicts` (a claim's name to its verdict) say of a mutant. */
const resultOf = (verdicts) => {
  const all = [...verdicts.values()]
  if (all.includes("REFUTED")) {
    return "killed"
  }
  return all.every((verdict) => verdict === "PROVEN") ? "survived" : "undecided"
}

/** What stops a run of claims on the unbroken tree from being evidence: a refusal, or each claim not proven. */
const unprovenClaims = ({ refused, verdicts }) => {
  if (refused !== undefined) {
    return [refused]
  }
  const missed = [...verdicts].filter(([, verdict]) => verdict !== "PROVEN")
  return missed.map(([claim, verdict]) => `${claim} is ${verdict}`)
}

/** Runs every mutant of `names`, adding `result` and the `verdicts` of each claim to it. */
const runMutants = (root, coverage, names) =>
  withTemp(async (dir) => {
    const z3 = writeZ3(dir)
    const functions = names.map((name) => coverage.covered.get(name))
    const claimFilesUsed = coverage.files.filter((f) => functions.some((fn) => fn.claimFiles.has(f.file)))
    const proveAll = async (tree, files) => {
      const verdicts = new Map()
      for (const { file, claims } of files) {
        const answer = await proveFile(tree, file, claims, z3)
        if (answer.refused !== undefined) {
          return { refused: answer.refused, verdicts }
        }
        for (const { name, verdict } of answer.verdicts) {
          verdicts.set(`${file}: ${name}`, verdict)
        }
      }
      return { refused: undefined, verdicts }
    }
    // A mutant is only evidence against claims that hold of the function as it is.
    const plain = await pool(claimFilesUsed, PROOFS_AT_ONCE, (file) => proveAll(root, [file]))
    const unproven = plain.flatMap(unprovenClaims)
    if (unproven.length > 0) {
      return { unproven, mutants: [] }
    }
    const idleTrees = []
    const makeTree = () => {
      const tree = fs.mkdtempSync(path.join(dir, "tree-"))
      copyTree(root, tree)
      fs.cpSync(path.join(root, "claims"), path.join(tree, "claims"), { recursive: true, dereference: true })
      return tree
    }
    const jobs = functions.flatMap((fn) => fn.mutants.map((mutant) => ({ fn, mutant })))
    const mutants = await pool(jobs, PROOFS_AT_ONCE, async ({ fn, mutant }) => {
      const tree = idleTrees.pop() ?? makeTree()
      const module = path.join(tree, mutant.file)
      fs.writeFileSync(module, mutant.text)
      const files = claimFilesUsed.filter((f) => fn.claimFiles.has(f.file))
      const { refused, verdicts } = await proveAll(tree, files)
      fs.copyFileSync(path.join(root, mutant.file), module)
      idleTrees.push(tree)
      return { ...mutant, verdicts, result: refused === undefined ? resultOf(verdicts) : "does not compile" }
    })
    return { unproven, mutants }
  })

/** What `entries` and the run of `mutants` disagree on. */
const resultProblems = (mutants, entries) => {
  const listed = new Map(entries.map((entry) => [mutantKey(entry), entry]))
  const problems = []
  for (const mutant of mutants) {
    const { result } = mutant
    const entry = listed.get(mutantKey(mutant))
    const at = `${mutant.where}: ${describe(mutant)}`
    if (mutant.long) {
      if (result === "survived" || result === "does not compile") {
        problems.push(`${at}: ${result}: no claim loses its PROVEN, so each holds only for short arrays`)
      }
    } else if (result === "survived" || result === "undecided") {
      if (entry === undefined) {
        const { function: name, line, change, occurrence } = mutant
        const wanted = JSON.stringify({ function: name, line, change, occurrence, result, reason: "" })
        problems.push(`${at}: ${result}: strengthen a claim, or give the reason in ${SURVIVORS}: ${wanted}`)
      } else if (entry.result !== result) {
        problems.push(`${at}: ${result}, and ${SURVIVORS} says ${entry.result}`)
      }
    } else if (entry !== undefined) {
      problems.push(`${at}: ${result}, so its entry in ${SURVIVORS} is stale`)
    }
  }
  return problems
}

/**
 * The claims that refute no mutant, and those that refute none the other
 * claims miss. Only for claim files whose every covered function was run: a
 * claim may be there for a function this run left out.
 */
const weakClaims = (mutants, { files, covered }, names) => {
  const idle = []
  const redundant = []
  for (const claimFile of files) {
    const { file, claims } = claimFile
    const all = coveredBy(claimFile, covered)
    // A file that covers no function is judged by a run of every function.
    const judged = (all.length > 0 ? all : [...covered.keys()]).every((name) => names.includes(name))
    if (!judged) {
      continue
    }
    for (const name of claims) {
      const claim = `${file}: ${name}`
      const kills = mutants.filter((m) => !m.long && m.verdicts.get(claim) === "REFUTED")
      const alone = kills.some((m) => [...m.verdicts.values()].filter((v) => v === "REFUTED").length === 1)
      if (kills.length === 0) {
        idle.push(claim)
      } else if (!alone) {
        redundant.push(claim)
      }
    }
  }
  return { idle, redundant }
}

/** The functions `{ all }`, `{ base }` or `{ name }` asks for. */
const chooseFunctions = (root, { all, base, name }, coverage) => {
  const every = [...coverage.covered.keys()]
  if (all) {
    return every
  }
  if (base !== undefined) {
    return withNeighbours(changedSince(root, base, coverage), coverage)
  }
  if (!coverage.covered.has(name)) {
    throw new ToolError(`no claim file imports a function ${name}; they cover ${every.join(", ")}`)
  }
  return [name]
}

/**
 * The weak-claim check over the tree at `root`, for `{ all }`, `{ base }` or
 * `{ name }`. Answers the `functions` it ran, their `mutants` with a `result`
 * each, the `problems` that fail it, and the `redundant` claims, which do not.
 */
export const mutate = async (root, selection) => {
  requireFile(VECTOR, "run `bash scripts/fetch-vector.sh`")
  requireFile(path.join(root, "build/nish"), "run `npm run build`")
  const coverage = readCoverage(root)
  const { files, covered } = coverage
  const entries = readSurvivors(root)
  const everyMutant = [...covered.values()].flatMap((fn) => fn.mutants)
  const problems = [
    ...files.flatMap((f) => f.problems.map((problem) => `${f.file}: ${problem}`)),
    ...entryProblems(entries, everyMutant),
  ]
  const functions = chooseFunctions(root, selection, coverage)
  if (problems.length > 0) {
    return { functions, mutants: [], problems, redundant: [] }
  }
  const { unproven, mutants } = await runMutants(root, coverage, functions)
  if (unproven.length > 0) {
    return { functions, mutants, problems: unproven, redundant: [] }
  }
  const { idle, redundant } = weakClaims(mutants, coverage, functions)
  problems.push(
    ...resultProblems(mutants, entries),
    ...idle.map((claim) => `${claim}: refutes no mutant, so it notices no breakage`)
  )
  return { functions, mutants, problems, redundant }
}

const runMutate = async (root, options) => {
  const { functions, mutants, problems, redundant } = await mutate(root, options)
  const row = (label, list) => {
    const count = (result) => String(list.filter((m) => m.result === result).length).padStart(9)
    const counts = ["killed", "survived", "undecided"].map(count).join("")
    console.log(`${label.padEnd(26)}${String(list.length).padStart(8)}${counts}${count("does not compile")}`)
  }
  if (mutants.length > 0) {
    console.log(`${"".padEnd(27)}mutants   killed survived undecided  refused`)
    for (const name of functions) {
      row(
        name,
        mutants.filter((m) => m.function === name)
      )
    }
    row("total", mutants)
    console.log("")
  }
  for (const claim of redundant) {
    console.log(`note  ${claim}: catches nothing the other claims miss`)
  }
  for (const problem of problems) {
    console.log(`FAIL  ${problem}`)
  }
  if (problems.length > 0) {
    return 1
  }
  console.log(
    functions.length === 0
      ? "no covered function, claim file or survivor entry changed"
      : `the claims notice every mutant that is not in ${SURVIVORS}`
  )
  return 0
}

// ---- exports --------------------------------------------------------------

/** The contracts of the tree at `root`, split by whether their module is in its `std/`. */
const contractFiles = (root) => {
  const dir = path.join(root, "contracts")
  const names = fs.existsSync(dir) ? fs.readdirSync(dir).sort() : []
  const inStd = []
  const skipped = []
  for (const name of names.filter((n) => n.endsWith(".json") && !n.endsWith(".survivors.json"))) {
    const file = `contracts/${name}`
    const module = JSON.parse(read(root, file)).target?.module
    const std = typeof module === "string" ? stdFile(module) : undefined
    if (std !== undefined && fs.existsSync(path.join(root, std))) {
      inStd.push(file)
    } else {
      skipped.push({ file, module })
    }
  }
  return { inStd, skipped }
}

const runExports = (root, ref) => {
  requireFile(VECTOR, "run `bash scripts/fetch-vector.sh`")
  const { inStd, skipped } = contractFiles(root)
  for (const { file, module } of skipped) {
    console.log(`skipped  ${file}: its module ${module} is not in std/`)
  }
  if (inStd.length === 0) {
    throw new ToolError(`no contract of a std/ module in ${path.join(root, "contracts")}`)
  }
  const args = ["spec", "exports", ...inStd, "--base", ref, "--nish-root", "."]
  const run = spawnSync(VECTOR, args, { cwd: root, stdio: "inherit" })
  if (run.error !== undefined || run.status === null) {
    throw new ToolError(`vector spec exports did not finish: ${run.error?.message ?? run.signal}`)
  }
  return run.status
}

// ---- The command line -----------------------------------------------------

const USAGE = `usage: node scripts/claims.mjs [--root D] prove [file…]
       node scripts/claims.mjs [--root D] mutate --all | --base REF | --function NAME
       node scripts/claims.mjs [--root D] exports REF`

const main = async (argv) => {
  const args = [...argv]
  const at = args.indexOf("--root")
  const root = at === -1 ? "." : args.splice(at, 2)[1]
  if (root === undefined || !fs.existsSync(path.join(root, "std"))) {
    throw new ToolError(`--root needs a tree with a std/ directory\n${USAGE}`)
  }
  const [command, ...rest] = args
  const [flag, value] = rest
  if (command === "prove" && !rest.some((arg) => arg.startsWith("-"))) {
    return await runProve(path.resolve(root), rest)
  }
  if (command === "exports" && rest.length === 1 && !flag.startsWith("-")) {
    return runExports(path.resolve(root), flag)
  }
  if (command === "mutate") {
    if (flag === "--all" && rest.length === 1) {
      return await runMutate(path.resolve(root), { all: true })
    }
    if (rest.length === 2 && value !== "" && !value.startsWith("-")) {
      if (flag === "--base") {
        return await runMutate(path.resolve(root), { base: value })
      }
      if (flag === "--function") {
        return await runMutate(path.resolve(root), { name: value })
      }
    }
  }
  throw new ToolError(USAGE)
}

if (process.argv[1] !== undefined && path.resolve(process.argv[1]) === import.meta.filename) {
  try {
    process.exitCode = await main(process.argv.slice(2))
  } catch (error) {
    if (!(error instanceof ToolError)) {
      throw error
    }
    console.error(`claims: ${error.message}`)
    process.exitCode = 2
  }
}
