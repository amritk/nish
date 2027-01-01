#!/usr/bin/env node
/**
 * The diagnostic wordings, measured and pinned (WP19 gate G2.4, the half of it
 * `docs/wp19-stage0-retirement.md` §2B calls "the wording gap").
 *
 *   node tests/diagnostic-coverage.js                    verify and report
 *   node tests/diagnostic-coverage.js --compiler build/nish
 *   node tests/diagnostic-coverage.js --report           every uncovered code, named
 *   node tests/diagnostic-coverage.js --update           rewrite the `.err` pins
 *   node tests/diagnostic-coverage.js --require-coverage every code provoked or explained
 *   node tests/diagnostic-coverage.js --strict-refusals  the registers must describe this compiler exactly
 *
 * **What this answers.** `src/diagnostics/codes.ts` is the registry of stable diagnostic
 * codes, and a code is a promise about a rule. The prose behind it is not
 * promised — until stage0 was deleted it was *proved*, by two implementations
 * printing the same sentence, and since R6 it is proved by the pins in this
 * directory. So the question this tool asks is: **which registry codes does the
 * suite actually provoke, and where is the wording written down?**
 *
 * It asks it the only way that survives stage0's `src/` being deleted: by compiling
 * programs and reading `--json`, never by matching the compiler's source
 * against a table copied out of it. The registry it reads is `src/diagnostics/codes.ts`,
 * and the compiler it runs is a parameter.
 *
 * **What it checks.**
 *
 *   1. Every case in `tests/wordings/` produces the code its file name spells,
 *      with the message its `.err` pins, byte for byte. A reworded diagnostic
 *      fails twice over: the `.err` no longer matches, and the registry
 *      fragment the code is keyed on is no longer in the message either.
 *   2. Under `--require-coverage`, every registry code is either provoked by
 *      the corpus or listed in `tests/wordings/unreachable.txt` with a reason.
 *      A new diagnostic therefore arrives with a case or with a sentence saying
 *      why it cannot have one — which is the property the gate wants, and the
 *      one that quietly stops holding otherwise.
 *   3. A code listed as unreachable that turns out to be reachable fails, so
 *      the list can shrink but not rot.
 *
 * **The corpus.** The `reject_*` cases and the `tests/link/` negatives, which
 * `tests/self/reject-oracle.js` owns and which survive stage0; the `perf_*`
 * cases, because a WP15 §8 warning is a diagnostic on a program that compiles
 * and so can never be a `reject_*` case (their wordings are pinned by the
 * performance block of `tests/run.js`); the `port_*` cases, for the same
 * reason about a WP33 portability warning, compiled with the
 * `--warn-portability` the class is off without (`portabilityArgs`); and
 * `tests/wordings/`, which is this file's own corpus and exists to reach what
 * the other two do not.
 *
 * **stage1's parser gets there first, sometimes.** `.claude/selfhost.md`: lex
 * and parse what is written, refuse in the phase that owns the rule. For the
 * constructs the language forbids outright, stage1's parser turns the syntax
 * down by name before Phase 0 or the checker can state the rule, which is
 * §A3's declared parity class. Such a case is listed in
 * `tests/wordings/parser_refusals.txt`, and its `.err` pins what the compiler
 * says instead: the first syntax error's message. The wording stage0 used to
 * print for it went with stage0, and the summary counts these cases apart.
 *
 * **The criterion, asked of the compiler that survives.** G2 reads "every
 * registry code provoked by something that outlives stage0, or unreachable with
 * a reason". Asked of stage1 it once answered with 80 findings: codes that
 * programs do provoke, but only under stage0, because stage1 answers those
 * programs in its parser. While stage0 lived, `tests/wordings/stage0_only.txt`
 * joined each such code to the programs that provoked it; at R6 it emptied into
 * `unreachable.txt` as retired codes, because nothing prints those wordings any
 * more.
 *
 * `tests/wordings/stage1_divergence.txt` is the other list, and it is not a
 * declaration of anything: it names the programs the two compilers answer
 * differently — some of which stage1 *compiles* — found by writing this corpus
 * and reported rather than fixed, because a code is keyed on its message text
 * and rewording one retires the code. The summary line counts both lists; the
 * counts move, so read them there rather than here.
 *
 * `npm test` runs this tool over stage1 with `--strict-refusals` and
 * `--require-coverage`, so both registers and `unreachable.txt` have to match
 * what stage1 does exactly: they can shrink, and they cannot grow by accident.
 */
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { jobsFrom, pool, run } from "./pool.js"
import { readCodesRegistry } from "../scripts/codes-registry.js"
import { extraArgs, linkPrograms, root } from "./self/corpus.js"
import { defaultSeedSpec, seedArgs } from "./self/seed.js"

const WORDINGS = path.join(root, "tests", "wordings")
const CASES = path.join(root, "tests", "cases")
const REGISTRY = path.join(root, "src", "diagnostics/codes.ts")
const UNREACHABLE = path.join(WORDINGS, "unreachable.txt")
const REFUSALS = path.join(WORDINGS, "parser_refusals.txt")
const DIVERGENCE = path.join(WORDINGS, "stage1_divergence.txt")
const BUILD = path.join(root, "build", "test", "wordings")

/** `.js` / `.mjs` / `.cjs` is a Node entry point; anything else a native binary. */
const NODE_ENTRY = /\.(?:js|mjs|cjs)$/

/** A wordings case is named for the code it pins, so the directory is the coverage map. */
const CASE_NAME = /^(nl\d{4,5})_[a-z0-9_]+\.ts$/

/**
 * The registry as the compilers hold it: fragment first, code second, flat,
 * longest fragment first, as `src/diagnostics/codes.ts` holds it.
 *
 * The indentation is not part of the contract, and reading it as though it were
 * is what turned this tool's coverage half off. `src/diagnostics/codes.ts`'s tables lost a
 * level when WP22 stage C rewrote them as arrows with concise bodies, and a
 * pattern keyed on four literal spaces then parsed **0 of 408** codes rather
 * than failing: `--require-coverage` iterated an empty map, the per-case
 * registry-fragment cross-check found no fragment for any code, and the tool
 * printed `coverage 0/0 codes` and exited 0.
 *
 * The parse and both halves of that fix -- `^\s+`, and raising rather than
 * answering an empty registry -- now live once, in
 * [`scripts/codes-registry.js`](../scripts/codes-registry.js). Three readers
 * drifting apart is what issue #96 is about; this one keys the result by code,
 * because what it asks of the registry is which rule a `--json` object names.
 */
const registry = () => new Map(readCodesRegistry(REGISTRY).map(({ fragment, code }) => [code, fragment]))

/**
 * A `CODE  reason` list, `#` for a comment. Several of these exist and all are
 * the same shape as `tests/self/reject_backlog.txt`: a line is a thing
 * somebody wrote down, and the run says when one has gone stale.
 */
const readList = (file) => {
  const rows = new Map()
  if (!fs.existsSync(file)) {
    return rows
  }
  for (const line of fs.readFileSync(file, "utf8").split("\n")) {
    const text = line.replace(/^\s*#.*$/, "").trim()
    if (text.length === 0) {
      continue
    }
    const at = text.search(/\s/)
    if (at < 0) {
      rows.set(text, "")
    } else {
      rows.set(text.slice(0, at), text.slice(at).trim())
    }
  }
  return rows
}

/** The flags a case is compiled with, from the `.args` sidecar the rest of the suite uses. */
const argsOf = (file) => extraArgs(file)

/**
 * The same, plus `--warn-portability`: the WP33 class is off by default, so a
 * `port_*` case or an `nl8xxx_*` wording provokes nothing without it. It is
 * added here rather than written into those cases' `.args`, because the
 * corpus tools that compile `tests/cases/` with the last release would refuse
 * a flag that release does not know.
 */
const portabilityArgs = (file) => [...argsOf(file), "--warn-portability"]

/** `tests/wordings/nl2200_empty_import_list.ts`: the code it pins and the wording it expects. */
const wordingCases = () => {
  const cases = []
  for (const name of fs.readdirSync(WORDINGS).sort()) {
    const named = CASE_NAME.exec(name)
    if (named === null) {
      continue
    }
    const file = path.join(WORDINGS, name)
    const err = file.replace(/\.ts$/, ".err")
    const stem = path.basename(name, ".ts")
    const code = named[1].toUpperCase()
    cases.push({
      stem,
      file,
      args: code.startsWith("NL8") ? portabilityArgs(file) : argsOf(file),
      code,
      expected: fs.existsSync(err) ? fs.readFileSync(err, "utf8").trim() : null,
    })
  }
  return cases
}

/**
 * Everything else that provokes a diagnostic and outlives stage0: the
 * single-module negatives, the `tests/link/` negatives, and the `perf_*` and
 * `port_*` positives. Nothing here is asserted on — `tests/run.js` and
 * `reject-oracle.js` already own these files — they are read for the
 * measurement, so that a wording those cases already reach does not get a
 * second case here for no reason.
 */
const corpusPrograms = () => {
  const programs = []
  for (const name of fs.readdirSync(CASES).sort()) {
    if (!name.endsWith(".ts")) {
      continue
    }
    const negative = name.startsWith("reject_") && fs.existsSync(path.join(CASES, `${name.slice(0, -3)}.err`))
    const portability = name.startsWith("port_")
    if (!negative && !name.startsWith("perf_") && !portability) {
      continue
    }
    const file = path.join(CASES, name)
    programs.push({
      stem: path.basename(name, ".ts"),
      file,
      args: portability ? portabilityArgs(file) : argsOf(file),
    })
  }
  for (const program of linkPrograms()) {
    if (program.expectedErr === null) {
      continue
    }
    programs.push({ stem: `link/${program.name}`, file: program.main, args: argsOf(program.main) })
  }
  return programs
}

/** A compiler as something spawnable, the way `tests/nish-cmp.js` spells one. */
const resolveCompiler = (spec) => {
  const file = path.resolve(root, spec)
  const refuse = (why) => ({ error: `compiler ${spec} ${why}` })
  if (!fs.existsSync(file)) {
    return refuse("does not exist")
  }
  if (!fs.statSync(file).isFile()) {
    return refuse("is not a file")
  }
  const compiler = NODE_ENTRY.test(file)
    ? { label: spec, cmd: process.execPath, prefix: [file] }
    : { label: spec, cmd: file, prefix: [] }
  if (compiler.prefix.length === 0) {
    try {
      fs.accessSync(file, fs.constants.X_OK)
    } catch {
      return refuse("is not executable (only .js/.mjs/.cjs are run under node)")
    }
  }
  return compiler
}

/**
 * Whether a run's `--json` objects are the parser turning the file down rather
 * than a phase naming a rule. Every syntax error carries one code (`SYNTAX` in
 * `src/diagnostics/codes.ts`), which is the field to key on: the prose is two different
 * parsers' and is allowed to improve.
 */
const refusedByParser = (result) => result.objects.some((o) => o.code === "NL0001")

/**
 * One program through the compiler, with every `--json` object it printed.
 *
 * `-o` is a directory of its own per program, and not because anyone reads it:
 * a program one compiler refuses and the other compiles would otherwise drop a
 * `.ll` beside its source, and the corpus directory would grow build output
 * every time the two disagreed. The directory form takes a multi-module
 * `tests/link/` program as happily as a single file.
 */
const compile = async (compiler, program) => {
  const named = path.relative(root, program.file).split(path.sep).join("/")
  const out = path.join(BUILD, program.stem.replace(/[^\w.-]+/g, "_"))
  fs.mkdirSync(out, { recursive: true })
  const result = await run(
    compiler.cmd,
    seedArgs(compiler, [named, "--json", "-o", `${out}${path.sep}`, ...program.args]),
    // NISH_SYSROOT cleared: the NL3066 wordings case asks for a cross link
    // without one, and a sysroot in the caller's environment would answer it.
    { cwd: root, encoding: "utf8", env: { ...process.env, NISH_SYSROOT: "" } }
  )
  const objects = []
  for (const line of result.stdout.split("\n")) {
    if (line.startsWith("{")) {
      objects.push(JSON.parse(line))
    }
  }
  return { ...result, objects }
}

/** `--jobs N`, `--compiler <spec>` and the flags; everything else is a case name filter. */
const parse = (argv) => {
  const options = {
    compiler: undefined,
    report: false,
    update: false,
    strict: false,
    coverage: false,
    names: [],
  }
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === "--compiler") {
      options.compiler = argv[++i]
    } else if (arg === "--report") {
      options.report = true
    } else if (arg === "--update") {
      options.update = true
    } else if (arg === "--strict-refusals") {
      options.strict = true
    } else if (arg === "--require-coverage") {
      options.coverage = true
    } else if (arg === "--jobs") {
      i++ // read by `jobsFrom`
    } else if (!arg.startsWith("--")) {
      options.names.push(arg)
    }
  }
  return options
}

const main = async (argv) => {
  const options = parse(argv)
  // Nobody named one: the seed order, `NISH_BOOTSTRAP` then `build/nish`.
  // There used to be a third answer, stage0's `dist/index.js`; R6 deletes it.
  const spec = options.compiler ?? defaultSeedSpec()
  if (spec === null) {
    process.stderr.write(
      "no compiler: pass --compiler <nish>, set NISH_BOOTSTRAP, or run `npm run bootstrap`\n"
    )
    return 2
  }
  const compiler = resolveCompiler(spec)
  if (compiler.error !== undefined) {
    process.stderr.write(`${compiler.error}\n`)
    return 2
  }

  const codes = registry()
  const unreachable = readList(UNREACHABLE)
  const refusals = readList(REFUSALS)
  const divergence = readList(DIVERGENCE)
  const filter = (stem) => options.names.length === 0 || options.names.some((n) => stem.includes(n))

  const cases = wordingCases().filter((c) => filter(c.stem))
  const others = options.names.length > 0 ? [] : corpusPrograms()
  const jobs = jobsFrom(argv)
  const caseRuns = await pool(cases, jobs, (c) => compile(compiler, c))
  const otherRuns = await pool(others, jobs, (p) => compile(compiler, p))

  // Which codes the whole corpus reached, and where. The report names the first
  // program, and corpus order is stable, so two runs of this tool name the same
  // file; a reachable code in `unreachable.txt` names them all.
  const reached = new Map()
  const uncoded = new Map()
  const note = (stem, objects) => {
    for (const object of objects) {
      const where = reached.get(object.code)
      if (where === undefined) {
        reached.set(object.code, [stem])
      } else if (!where.includes(stem)) {
        where.push(stem)
      }
      if (object.code === "NL0000" && !uncoded.has(object.message)) {
        uncoded.set(object.message, stem)
      }
    }
  }
  others.forEach((program, i) => {
    note(program.stem, otherRuns[i].objects)
  })

  const failed = []
  const refused = []
  const diverged = []
  let pinned = 0
  cases.forEach((c, i) => {
    const result = caseRuns[i]
    note(c.stem, result.objects)
    const hit = result.objects.find((o) => o.code === c.code)
    if (hit === undefined) {
      // stage1's parser refuses forbidden syntax by name before the phase that
      // owns the rule can state it (§A3's declared class), and stage1 answers
      // a handful of these programs differently or not at all (§2B). Both are
      // per-case declarations, and anything else is a failure.
      //
      // The refusal is read off the objects and not off stderr: this runs the
      // compiler with `--json`, and under `--json` a diagnostic is an object on
      // stdout and stderr is empty (`docs/LANGUAGE.md`). stage1 used to print
      // its parser's refusals to stderr whatever the command line said, so a
      // stderr test here would pass exactly when that bug came back — which is
      // what makes these 41 cases the thing that asks, on every `npm test`,
      // whether stage1 still answers the flag.
      if (refusedByParser(result) && refusals.has(c.stem)) {
        // The `.err` of a declared refusal pins what the compiler says
        // instead: the parser's first sentence. It is what a user sees for
        // this program, and pinning it is what notices the parser rewording
        // or refusing somewhere else.
        const said = result.objects.find((o) => o.code === "NL0001").message
        if (options.update) {
          fs.writeFileSync(c.file.replace(/\.ts$/, ".err"), `${said}\n`)
        } else if (c.expected !== said) {
          failed.push(
            `${c.stem}: pinned ${JSON.stringify(c.expected)}, the parser says ${JSON.stringify(said)}`
          )
          return
        }
        refused.push(c.stem)
        return
      }
      if (divergence.has(c.stem)) {
        diverged.push(c.stem)
        return
      }
      const saw = result.objects.map((o) => `${o.code} ${o.message}`).join(" | ") || "(no diagnostic)"
      failed.push(`${c.stem}: expected ${c.code}, got ${saw}`)
      return
    }
    if ((refusals.has(c.stem) || divergence.has(c.stem)) && options.strict) {
      const list = refusals.has(c.stem) ? REFUSALS : DIVERGENCE
      failed.push(`${c.stem}: agrees now — remove it from ${path.relative(root, list)}`)
      return
    }
    if (options.update) {
      fs.writeFileSync(c.file.replace(/\.ts$/, ".err"), `${hit.message}\n`)
      pinned++
      return
    }
    if (c.expected === null) {
      failed.push(`${c.stem}: no .err beside it (run with --update to write one)`)
      return
    }
    if (c.expected !== hit.message) {
      failed.push(`${c.stem}: pinned ${JSON.stringify(c.expected)}, got ${JSON.stringify(hit.message)}`)
      return
    }
    // The `.err` is the whole message; the registry fragment is the run of it
    // the code is keyed on. Both have to hold, because a reword that kept the
    // fragment would still be a reword, and one that kept the message while
    // the registry moved would mean the code had been renumbered by hand.
    const fragment = codes.get(c.code)
    if (fragment !== undefined && !hit.message.includes(fragment)) {
      failed.push(`${c.stem}: message does not contain ${c.code}'s registry fragment`)
      return
    }
    pinned++
  })

  // Coverage. A code is covered when some program in the corpus provoked it,
  // and explained when `unreachable.txt` says why no program can.
  const covered = [...codes.keys()].filter((code) => reached.has(code))

  if (options.coverage && options.names.length === 0) {
    for (const code of codes.keys()) {
      if (reached.has(code) || unreachable.has(code)) {
        continue
      }
      failed.push(
        `${code} is provoked by nothing: add a case to tests/wordings/ or a reason to ${path.relative(root, UNREACHABLE)}`
      )
    }
    for (const code of unreachable.keys()) {
      if (!reached.has(code)) {
        continue
      }
      failed.push(
        `${code} is reachable after all (${reached.get(code).join(", ")}) — remove it from ${path.relative(root, UNREACHABLE)}`
      )
    }
  }

  if (options.report) {
    for (const code of [...codes.keys()].sort()) {
      const where = reached.get(code)
      const why = unreachable.get(code)
      const state =
        where !== undefined ? `covered by ${where[0]}` : `unreachable: ${why ?? "(no reason on file)"}`
      process.stdout.write(`  ${code} ${state}\n`)
    }
  }
  for (const line of failed) {
    process.stdout.write(`  FAIL ${line}\n`)
  }

  // The uncoded remainder: a diagnostic whose message has no literal run long
  // enough to key a rule on. `tests/run.js` pins the count; every one of them
  // is named here, because this is the run that has every message in front of
  // it and the fix is to give that message words of its own.
  for (const [message, stem] of uncoded) {
    process.stdout.write(`  uncoded: ${message} (${stem})\n`)
  }
  const aside =
    refused.length + diverged.length > 0
      ? ` (${refused.length} refused by the parser, ${diverged.length} answered differently)`
      : ""
  process.stdout.write(
    `wordings: ${pinned}/${cases.length} cases pin their code${aside}, ` +
      `coverage ${covered.length}/${codes.size} codes, ${unreachable.size} unreachable, ` +
      `uncoded=${uncoded.size} (compiler ${compiler.label})\n`
  )
  return failed.length === 0 ? 0 : 1
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exit(await main(process.argv.slice(2)))
}

export { corpusPrograms, registry, wordingCases }
