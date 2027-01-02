/**
 * CI: which jobs a change runs, how the shards are dealt, and the workflow files.
 */
import { execFileSync, spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { pathToFileURL } from "node:url"
import { isProxy } from "node:util/types"
import { defaultJobs, isHosted, jobsOn, pool, poolInOrder, run as spawnAsync } from "../pool.js"
import { moduleChecks, openVerifier } from "../verify-memo.js"
import * as ciScope from "../../scripts/ci-scope.mjs"
import * as ciVerdict from "../../scripts/ci-verdict.mjs"
import { nishCmpMain } from "../nish-cmp-main.js"
import * as sectionReads from "../../scripts/section-reads.mjs"
import {
  conditionsOf,
  isUncalledGroup,
  lessComments,
  listingsIn,
  optimisedPrograms,
  placeOf,
  sectionWords,
  suiteStatements,
} from "../suite-source.js"
import {
  DEALT_SECTIONS,
  HAS_LLVM_AS,
  HAS_OPT,
  LINK_READ_LATER,
  SHARDS,
  SPEED_LINK,
  SUITE,
  buildDir,
  cases,
  check,
  ciJob,
  ciYmlText,
  linkDir,
  linkTests,
  only,
  require,
  root,
  runLinkProgram,
  runsEveryCase,
  sectionShard,
  selectedCases,
  selects,
  skip,
  snakeKeys,
  picks,
} from "./harness.js"
import { readGroups, SHARE_MIN } from "../link-groups.js"
import { leftToShare } from "./link.js"
import { dealtKeys, exactLists, START_MARK, sectionKeys, withoutExact } from "./sections.js"
import { isRecording, keepsAccessTimes, perSection, readsUnder, steadyGit } from "./std-reads.js"

/** The needs a run of the whole suite has on one of its shards. */
const needsOfShard = (shard) => Object.keys(ciScope.NEEDS).filter((n) => ciScope.NEEDS[n].shard === shard)

/** The script of a workflow step's `run: |` block, or one that fails when it has none. */
const scriptOf = (step) =>
  /^ {8}run: \|\n((?: {10}.*\n?|\n)+)/m.exec(step)?.[1].replace(/^ {10}/gm, "") ?? "exit 9"

/** Runs that script with the shell flags GitHub gives a `shell: bash` step. */
const runStep = (step, options) =>
  spawnSync("bash", ["--noprofile", "--norc", "-eo", "pipefail", "-c", scriptOf(step)], {
    encoding: "utf8",
    ...options,
  })

export const ciScopeSections = async () => {
  if (!picks("ciScope")) {
    return
  }
  /**
   * The sections before the link programs that every shard runs: those about the
   * run or the shard itself, and those that cost less than dealing them is
   * worth. `gate` is text only that section's header holds (its condition or its
   * loop's head; a bare block's whole text), so a second section under the same
   * gate is not covered by the entry, and an entry whose section is gone fails.
   * `seconds` is a ceiling on what it took in any one shard of CI run
   * 51420967973, read from the times between its log's lines, and may not pass
   * `EVERY_SHARD_SECONDS`: a dearer section belongs in `DEALT_SECTIONS`.
   */
  const EVERY_SHARD_SECONDS = 1

  /** How `dealProblems` and `keyProblems` find what a statement of the suite checks. */
  const checksOf = (statements) => {
    const ts = require("typescript")
    const isDeclaration = (node) =>
      ts.isVariableStatement(node) ||
      ts.isFunctionDeclaration(node) ||
      ts.isClassDeclaration(node) ||
      ts.isImportDeclaration(node)

    const isCheck = (node) =>
      ts.isCallExpression(node) && ["check", "skip"].includes(node.expression.getText())
    /** A function given a name, which runs where it is called: a callback runs where it stands. */
    const isNamedFunction = (node) =>
      ts.isFunctionLike(node) &&
      (ts.isFunctionDeclaration(node) ||
        ts.isClassElement(node) ||
        ts.isMethodDeclaration(node) ||
        ts.isVariableDeclaration(node.parent) ||
        ts.isPropertyAssignment(node.parent))
    /** Calls `act` on each node under `node`, less what is under one `skipped` accepts. */
    const walk = (node, act, skips = () => false) => {
      if (!skips(node)) {
        act(node)
        ts.forEachChild(node, (child) => walk(child, act, skips))
      }
    }
    /**
     * The top-level functions that call `check` or `skip`, or another of them.
     * Less `reportCase`: the cases and link programs it reports were dealt one by
     * one, so the loops that call it hold only this shard's.
     */
    const checkers = new Set()
    const makesCheck = (node) =>
      isCheck(node) ||
      (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && checkers.has(node.expression.text))
    const functions = statements
      .flatMap((s) => (ts.isVariableStatement(s) ? [...s.declarationList.declarations] : [s]))
      .filter(
        (d) =>
          ts.isFunctionDeclaration(d) ||
          (ts.isVariableDeclaration(d) && d.initializer && ts.isFunctionLike(d.initializer))
      )
    for (let known = -1; known < checkers.size; ) {
      known = checkers.size
      for (const declared of functions) {
        const name = declared.name.getText()
        walk(declared, (node) => name !== "reportCase" && makesCheck(node) && checkers.add(name))
      }
    }
    /** The checks a statement makes where it stands: a declaration's named functions run elsewhere. */
    const checksIn = (statement) => {
      const checks = []
      const skips = isDeclaration(statement) ? isNamedFunction : undefined
      walk(statement, (node) => makesCheck(node) && checks.push(node), skips)
      return checks
    }
    /** The operands of a chain of `&&`, or the expression itself. */
    const conjuncts = (node) => {
      const inner = ts.skipParentheses(node)
      return ts.isBinaryExpression(inner) &&
        inner.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken
        ? [...conjuncts(inner.left), ...conjuncts(inner.right)]
        : [inner]
    }
    return { isDeclaration, isCheck, isNamedFunction, walk, checksIn, conjuncts }
  }

  /**
   * What is wrong with the way the suite's source deals its sections, given its
   * top-level statements in run order (`suiteStatements`): each
   * line names a section that would run in no shard or in more than one. Every
   * shard's run is green when a section is in none of them, so the text is the
   * only place to see it. A section is a top-level statement that is not a
   * declaration; it is a dealt one when its `if` asks `dealtHere`.
   *
   * - Between shard 1's delegation of the link programs and the stop, every
   *   shard passes, so a section there runs in all of them unless it is dealt.
   * - After the stop only shard 1 is left, so a dealt section there runs in no
   *   shard when the deal gives it to another.
   * - `dealtHere` is a plain `&&` operand of a top-level `if` with no `else`, once: under
   *   another section's gate, or beside a second key, two deals have to agree
   *   for it to run; an `else` runs in every shard the deal did not choose.
   * - A key of `DEALT_SECTIONS` is delegated by name, so each one has a block,
   *   and the table names each key and each section once.
   * - No two sections have the same body, or both shards holding it run it.
   * - No section reads `SHARD`, nor a dealt one `sectionShard`: a second shard
   *   condition, beside `dealtHere` or inside the block, may never hold. One read
   *   through another name for either is not seen.
   * - A declaration every shard passes, the delegations and the stop call neither
   *   `check` nor `skip`. One made through a named helper is not seen.
   *
   * Before the delegation, where every shard passes too, a section that calls
   * `check` or `skip`, itself or through a top-level helper it calls by name, is
   * dealt, has `SHARD === 1` as a plain `&&` operand and no `else`, or is the one
   * section an `EVERY_SHARD` entry's gate names, and every entry names one. A
   * helper reached any other way (a method, a function another holds) is not seen,
   * nor is `reportCase`, which reports cases and link programs dealt one by one.
   *
   * A group function of `tests/suite/` that `tests/run.js` does not call is a
   * problem whatever it holds: its sections run in no shard.
   *
   * `early` holds the problems before the delegation, `late` the rest.
   */
  const dealProblems = (statements) => {
    const ts = require("typescript")
    const { isDeclaration, isCheck, isNamedFunction, walk, checksIn, conjuncts } = checksOf(statements)
    const late = []
    const early = []
    const isDealt = (node) => ts.isCallExpression(node) && node.expression.getText() === "dealtHere"
    /** A name in an expression, so not `env.SHARD` or the key of `{ SHARD: "1/9" }`. */
    const isRead = (node, readNames) =>
      ts.isIdentifier(node) &&
      readNames.includes(node.text) &&
      !(
        (ts.isPropertyAssignment(node.parent) || ts.isPropertyAccessExpression(node.parent)) &&
        node.parent.name === node
      )
    const tableOf = (name) =>
      statements
        .filter(ts.isVariableStatement)
        .flatMap((s) => [...s.declarationList.declarations])
        .find((d) => d.name.getText() === name)?.initializer?.properties ?? []
    const keys = new Map()
    const names = new Set()
    for (const entry of tableOf("DEALT_SECTIONS")) {
      const key = entry.name.getText()
      const name = entry.initializer.properties
        .find((p) => p.name.getText() === "name")
        ?.initializer.getText()
      if (keys.has(key) || names.has(name)) {
        late.push(`${placeOf(entry)}: DEALT_SECTIONS names ${keys.has(key) ? key : name} twice`)
      }
      keys.set(key, 0)
      names.add(name)
    }

    const ifOn = (condition) =>
      statements.findIndex((s) => ts.isIfStatement(s) && s.expression.getText() === condition)
    const from = ifOn("irDelegated > 0")
    const stop = ifOn("SHARD > 1")
    if (keys.size === 0 || from < 0 || stop < from) {
      return {
        early,
        late: [
          "DEALT_SECTIONS, `if (irDelegated > 0)` and the `if (SHARD > 1)` stop are not where they were",
        ],
      }
    }

    const everyShard = tableOf("EVERY_SHARD").map((entry) => {
      const field = (name) => entry.initializer.properties.find((p) => p.name.getText() === name)?.initializer
      return { entry, gate: field("gate")?.text, seconds: Number(field("seconds")?.getText()), sections: [] }
    })
    const isShardOne = (statement) =>
      ts.isIfStatement(statement) &&
      statement.elseStatement === undefined &&
      conjuncts(statement.expression).some((c) => c.getText() === "SHARD === 1")
    /** What says when a section runs: an `if` or a loop up to its body, any other statement whole. */
    const headerOf = (statement) => {
      const body = statement.thenStatement ?? statement.statement
      return body === undefined
        ? statement.getText()
        : statement.getSourceFile().text.slice(statement.getStart(), body.getStart())
    }
    for (const statement of statements.slice(0, from)) {
      const declares = isDeclaration(statement)
      const checks = checksIn(statement)
      if (checks.length === 0) {
        continue
      }
      if (declares) {
        early.push(
          `${placeOf(checks[0])}: a check in a declaration every shard reaches, so all of them run it`
        )
        continue
      }
      if (
        isShardOne(statement) ||
        (ts.isIfStatement(statement) && conjuncts(statement.expression).some(isDealt))
      ) {
        continue
      }
      const header = headerOf(statement)
      const naming = everyShard.filter(({ gate }) => gate && header.includes(gate))
      for (const { sections } of naming) {
        sections.push(placeOf(statement))
      }
      if (naming.length !== 1) {
        early.push(
          `${placeOf(statement)}: a section before the link programs that every shard runs, and ${naming.length} EVERY_SHARD entries name it: deal it in DEALT_SECTIONS, or name it once with its cost if it is cheap`
        )
      }
    }
    for (const { entry, seconds, sections } of everyShard) {
      const key = entry.name.getText()
      if (sections.length !== 1) {
        early.push(
          `${placeOf(entry)}: EVERY_SHARD's ${key} names ${sections.length} sections, not one: ${sections.join(", ")}`
        )
      }
      if (!(seconds <= EVERY_SHARD_SECONDS)) {
        early.push(
          `${placeOf(entry)}: EVERY_SHARD's ${key} costs ${seconds} s in each shard, over ${EVERY_SHARD_SECONDS}: deal it`
        )
      }
    }

    const allowed = new Set()
    const bodies = new Map()
    for (const [i, statement] of statements.entries()) {
      if (isUncalledGroup(statement)) {
        late.push(
          `${placeOf(statement)}: nothing calls this group at the top of tests/run.js, so its sections run nowhere`
        )
      }
      const dealt = ts.isIfStatement(statement) ? conjuncts(statement.expression).filter(isDealt) : []
      // The statement before the stop is the loop that delegates the dealt sections.
      const isDelegation = i === from || i === stop - 1 || i === stop
      if (dealt.length === 1 && statement.elseStatement === undefined) {
        const key = dealt[0].arguments[0]?.text
        allowed.add(dealt[0])
        if (!keys.has(key)) {
          late.push(`${placeOf(statement)}: dealtHere names no key of DEALT_SECTIONS`)
        } else if (i > stop) {
          late.push(`${placeOf(statement)}: a ${key} section is after the stop, which only shard 1 passes`)
        } else {
          keys.set(key, keys.get(key) + 1)
        }
      } else if (i > from && i < stop && !isDelegation && !isDeclaration(statement)) {
        late.push(`${placeOf(statement)}: a section every shard reaches is not dealt, so all of them run it`)
      }
      if (isDelegation || (i > from && i < stop && isDeclaration(statement))) {
        const report = (node) => {
          if (isCheck(node)) {
            late.push(`${placeOf(node)}: a check every shard reaches is not dealt, so all of them run it`)
          }
        }
        walk(statement, report, isNamedFunction)
      }
      if (dealt.length > 0 || (i > from && !isDelegation)) {
        const shardNames = i > stop ? ["SHARD"] : ["SHARD", "sectionShard"]
        walk(statement, (node) => {
          if (isRead(node, shardNames)) {
            late.push(
              `${placeOf(node)}: a section reads ${node.text}, so the shard it is dealt to may not run it`
            )
          }
        })
      }
      // A group's first line, which leaves an exact run that did not pick it, is no section.
      const isLeave = /^\{\s*return\s*\}$/.test(statement.thenStatement?.getText())
      if (i > from && ts.isIfStatement(statement) && !isLeave) {
        const body = statement.thenStatement.getText()
        if (bodies.has(body)) {
          late.push(`${placeOf(statement)}: the same section as ${bodies.get(body)}`)
        }
        bodies.set(body, placeOf(statement))
      }
    }
    for (const [key, blocks] of keys) {
      if (blocks === 0) {
        late.push(`${key} is dealt and delegated, and no section before the stop runs it`)
      }
    }
    for (const statement of statements) {
      walk(statement, (node) => {
        if (isDealt(node) && !allowed.has(node)) {
          late.push(`${placeOf(node)}: dealtHere is not one plain condition of a top-level if`)
        }
      })
    }
    return { early, late }
  }

  /**
   * What is wrong with the keys of the suite's sections, which `--sections`
   * takes: an exact run that named one of these would check nothing, or check
   * what it did not name. `keys` is every key there is (`sectionKeys`).
   *
   * Each top-level statement that checks asks for one key, by `dealtHere` or
   * `picks` as a plain `&&` operand of its `if`, by `picks` in the head of its
   * loop, or in the group `<key>Sections` that starts with
   * `if (!picks("<key>")) { return }`. Three kinds of statement ask for none:
   * one that reports the cases and programs `--cases` and `--links` name
   * (`reportCase`, which `checksIn` does not count), one whose `if` holds only
   * when `EXACT === null`, or when `EVERY_CASE_RUNS` for a check on the whole
   * corpus, and one that ends the run when its check fails
   * (`summarise()` last in its `if`), since every section needs what it checks.
   * Every key has one place, or, when it is dealt, as many `if`s as ask for it.
   */
  const keyProblems = (statements, keys) => {
    const ts = require("typescript")
    const { isDeclaration, checksIn, conjuncts } = checksOf(statements)
    const problems = []
    const sections = new Map(keys.map((key) => [key, new Set()]))
    if (sections.size < keys.length) {
      problems.push("a key is in the list twice")
    }
    /** The key of the group `block` is the body of, when its first statement leaves for want of it. */
    const groupKey = (block) => {
      const [first] = block.statements
      const [, key] = first?.getText().match(/^if \(!picks\("(\w+)"\)\) \{\s*return\s*\}$/) ?? []
      return key !== undefined && block.parent?.parent?.name?.getText() === `${key}Sections` ? key : undefined
    }
    const endsRun = (statement) =>
      ts.isIfStatement(statement) &&
      statement.elseStatement === undefined &&
      statement.thenStatement.statements?.at(-1)?.getText() === "summarise()"
    for (const statement of statements) {
      const asked = new Set()
      const inGroup = groupKey(statement.parent)
      if (inGroup !== undefined) {
        asked.add(inGroup)
      }
      const plain = ts.isIfStatement(statement) ? conjuncts(statement.expression).map((c) => c.getText()) : []
      const head = ts.isForOfStatement(statement) ? statement.expression.getText() : ""
      for (const match of [
        ...plain.map((text) => text.match(/^(?:picks|dealtHere)\("(\w+)"\)$/)),
        head.match(/^picks\("(\w+)"\)\s*\?/),
      ]) {
        if (match !== null) {
          asked.add(match[1])
        }
      }
      for (const key of asked) {
        if (!sections.has(key)) {
          problems.push(`${placeOf(statement)}: ${key} is no key of the suite`)
        }
        const place = key === inGroup ? statement.parent : statement
        sections.get(key)?.add(plain.includes(`dealtHere("${key}")`) ? "dealt" : place)
      }
      if (
        asked.size > 1 ||
        (asked.size === 1 && statement.elseStatement !== undefined && inGroup === undefined)
      ) {
        problems.push(`${placeOf(statement)}: a section that asks for more than its one key`)
      }
      if (
        asked.size === 0 &&
        !isDeclaration(statement) &&
        !plain.some((text) => text === "EXACT === null" || text === "EVERY_CASE_RUNS") &&
        !endsRun(statement) &&
        checksIn(statement).length > 0
      ) {
        problems.push(`${placeOf(statement)}: a section with no key, so --sections cannot name it`)
      }
    }
    for (const [key, places] of sections) {
      if (places.size !== 1) {
        problems.push(`${key} is the key of ${places.size} sections, not one`)
      }
    }
    return problems
  }

  // Two of CI's checks run in a job other than the one that used to make them,
  // and each move is a claim about ci.yml, read here on every run, local ones
  // included, so an edit that leaves a check running nowhere turns this red
  // rather than every row green.
  // scripts/ci-scope.mjs: the `scope` job's decision and the `ci-gate` verdict.
  // A wrong decision skips a check on a pull request it would have failed, so
  // every case that must run everything is pinned, and so is the replay of
  // recorded merged pull requests.
  if (selects("ci-scope", "ci.yml")) {
    // Every section runs in exactly one shard, read from the suite's source and
    // from the deal this run made.
    {
      const { early, late } = dealProblems(SUITE.statements)
      check(
        "the shards' deal: every section after the link programs runs in one shard",
        late.length === 0,
        late.join("\n")
      )
      check(
        "the shards' deal: every section before the link programs is dealt, or is a cheap one EVERY_SHARD names",
        early.length === 0,
        early.join("\n")
      )
      const astray = Object.entries(DEALT_SECTIONS)
        .filter(([, section]) => section.selected)
        .map(([key]) => [key, sectionShard(key)])
        .filter(([, shard]) => !(shard >= 1 && shard <= SHARDS))
      check(
        "the shards' deal: every dealt section has a shard of this run",
        astray.length === 0,
        JSON.stringify(astray)
      )

      const table = (more = "") => `const DEALT_SECTIONS = { a: { name: "A" }, b: { name: "B" }${more} }\n`
      const blockA = 'if (dealtHere("a") && wanted) { one() }\n'
      const blockB = 'if (dealtHere("b")) { two() }\n'
      const stop = "for (const key of dealt) { delegate(key) }\nif (SHARD > 1) { summarise() }\n"
      const split = "if (irDelegated > 0) { delegate() }\n"
      const left = "if (wanted) { three() }\n"
      const whole = table() + split + blockA + blockB + stop + left
      /** `whole`, its calls written by `calls`, with `body` in a group function of a file of its own. */
      const moved = (calls, body = blockA) => [
        { name: "tests/run.js", text: `import { aSections } from "./suite/a.js"\n${calls(whole)}` },
        { name: "tests/suite/a.js", text: `export const aSections = async () => {\n${body}}\n` },
      ]
      const callA = "await aSections()\n"
      const sound = [
        ["the file as it is", whole],
        ["a group in a file of its own", moved((text) => text.replace(blockA, callA))],
        [
          "a group in a file of its own that nothing awaits",
          moved((text) => text.replace(blockA, "aSections()\n")),
        ],
        [
          "the table in a file of its own",
          [
            {
              name: "tests/run.js",
              text: `import { DEALT_SECTIONS } from "./suite/harness.js"\n${whole.replace(table(), "")}`,
            },
            { name: "tests/suite/harness.js", text: `export ${table()}` },
          ],
        ],
        [
          "a named helper that checks",
          whole.replace(blockB, `const helper = () => { check("c", true) }\n${blockB}`),
        ],
        [
          "two groups that leave an exact run",
          whole.replace(left, 'if (!picks("c")) { return }\nif (!picks("d")) { return }\n'),
        ],
        ["a property called SHARD", whole.replace("two()", 'two({ SHARD: "1/9" }, process.env.SHARD)')],
      ]
      const wrong = [
        ["a group with no block", table() + split + blockA + stop + left],
        ["a group left after the stop", table() + split + blockA + stop + left + blockB],
        [
          "a group whose gate is gone",
          table() + split + blockA + blockB + "if (wanted) { four() }\n" + stop + left,
        ],
        ["a group repeated under another key", whole.replace("two()", "one()")],
        ["a group repeated in shard 1", whole + "if (wanted) { two() }\n"],
        ["a key named twice", table(', a: { name: "C" }') + split + blockA + blockB + stop + left],
        ["a section named twice", whole.replace('"B"', '"A"')],
        [
          "a group no key names",
          whole.replace('dealtHere("b")', 'dealtHere("c") && dealtB').replace(stop, blockB + stop),
        ],
        ["a group under another's gate", whole.replace("two()", 'if (dealtHere("a")) { two() }')],
        ["a group under an ||", whole.replace("&& wanted", "|| wanted")],
        ["a group with an else", whole.replace("{ two() }", "{ two() } else { five() }")],
        ["a group with a shard named beside it", whole.replace("&& wanted", "&& SHARD === 1")],
        ["a group with a shard named inside it", whole.replace("two()", "if (SHARD === 1) { two() }")],
        ["a shard named after the stop", whole + "if (SHARD === 2) { six() }\n"],
        ["a check in a declaration", whole.replace(stop, `const seven = check("c", true)\n${stop}`)],
        [
          "a check in a called function",
          whole.replace(stop, `const seven = (() => { check("c", true) })()\n${stop}`),
        ],
        [
          "a check in a callback",
          whole.replace(stop, `const seven = ["c"].map((n) => check(n, true))\n${stop}`),
        ],
        [
          "a check beside the link programs' delegation",
          whole.replace("{ delegate() }", '{ delegate(); check("c", true) }'),
        ],
        [
          "a group that asks for another's shard",
          whole.replace("two()", 'if (sectionShard("a") === 1) { two() }'),
        ],
        ["a check in the stop", whole.replace("summarise()", 'check("c", true); summarise()')],
        ["a file with no stop", whole.replace("SHARD > 1", "SHARD > 2")],
        ["a moved group nothing calls", moved((text) => text.replace(blockA, ""))],
        [
          "a moved group that is not dealt and nothing calls",
          moved((text) => text, "if (wanted) { four() }\n"),
        ],
        [
          "a moved group in a file nothing imports",
          moved((text) => text, "if (wanted) { four() }\n").map(({ name, text }) => ({
            name,
            text: text.replace(/^import .*\n/, ""),
          })),
        ],
        [
          "a moved group called with an argument",
          moved((text) => text.replace(stop, `aSections(1)\n${stop}`), "if (wanted) { four() }\n"),
        ],
        ["a moved group called after the stop", moved((text) => text.replace(blockA, "") + callA)],
        ["a moved group called twice", moved((text) => text.replace(blockA, callA + callA))],
        [
          "a moved group that is not dealt",
          moved((text) => text.replace(blockB, callA + blockB), "if (wanted) { four() }\n"),
        ],
      ]
      /** A specimen's statements: it is the text of `tests/run.js`, or the suite's files. */
      const statementsOf = (specimen) =>
        suiteStatements(typeof specimen === "string" ? [{ name: "tests/run.js", text: specimen }] : specimen)
      /** What each specimen gets wrong: a sound one's problems, and the unsound ones that have none of `kind`. */
      const misread = (soundFiles, unsound, kind) => {
        const missed = unsound
          .filter(([, text]) => dealProblems(statementsOf(text))[kind].length === 0)
          .map(([name]) => `not seen: ${name}`)
        const refused = soundFiles.flatMap(([name, text]) =>
          Object.values(dealProblems(statementsOf(text)))
            .flat()
            .map((p) => `${name}: ${p}`)
        )
        return [...refused, ...missed]
      }
      const wrongLate = misread(sound, wrong, "late")
      check(
        `the shards' deal: ${sound.length} sound files have no problem and each of ${wrong.length} unsound ones does`,
        wrongLate.length === 0,
        wrongLate.join("\n")
      )

      const cheap = 'const EVERY_SHARD = { c: { gate: "wants(c)", seconds: 0.5 } }\n'
      const blockC = 'if (wants(c)) { check("c", true) }\n'
      const listed = cheap + blockC + whole
      const undealt = 'if (wants(d)) { check("d", true) }\n'
      const soundEarly = [
        ["a section EVERY_SHARD names", listed],
        ["a loop EVERY_SHARD names", listed.replace("if (wants(c))", "for (const n of wants(c))")],
        ["a section of shard 1", 'if (SHARD === 1 && wanted) { check("d", true) }\n' + listed],
        [
          "a dealt section",
          listed.replace(blockB, "").replace(split, 'if (dealtHere("b")) { check("b", true) }\n' + split),
        ],
        ["a named helper that checks", 'const helper = () => { check("d", true) }\n' + listed],
        ["a statement with no check", "if (wants(d)) { prepare() }\n" + listed],
      ]
      const wrongEarly = [
        ["a section no entry names", undealt + listed],
        ["a section that only skips", undealt.replace('check("d", true)', 'skip("d")') + listed],
        [
          "a section that checks in a function of its own",
          'if (wants(d)) { const f = () => check("d", true); f() }\n' + listed,
        ],
        [
          "a gate named only in a section's body",
          undealt.replace("check(", "wants(c); check(") + cheap + whole,
        ],
        ["a second section under a named gate", blockC + listed],
        ["an entry with no section", cheap + whole],
        ["a section two entries name", listed.replace(" }\n", ', d: { gate: "wants(", seconds: 0 } }\n')],
        ["an entry with no gate", listed.replace('gate: "wants(c)", ', "")],
        ["an entry with no cost", listed.replace(", seconds: 0.5", "")],
        ["an entry too dear to run in every shard", listed.replace("0.5", "17")],
        ["a section of shard 1 or a filter's", undealt.replace("wants(d)", "SHARD === 1 || wanted") + listed],
        [
          "a section of shard 1 with an else",
          undealt.replace("wants(d)", "SHARD === 1").replace("\n", " else { rest() }\n") + listed,
        ],
        ["a check in a declaration", 'const d = check("d", true)\n' + listed],
        [
          "a section that checks through a helper",
          'const helper = () => { check("d", true) }\nif (wants(d)) { helper() }\n' + listed,
        ],
        [
          "a section that checks through a helper's helper",
          'const outer = () => inner()\nconst inner = () => { check("d", true) }\nif (wants(d)) { outer() }\n' +
            listed,
        ],
      ]
      const wronglyRead = misread(soundEarly, wrongEarly, "early")
      check(
        `the shards' deal: ${soundEarly.length} sound files with a section before the link programs have no problem and each of ${wrongEarly.length} unsound ones does`,
        wronglyRead.length === 0,
        wronglyRead.join("\n")
      )
    }
    // Every section has a key, read the same way.
    {
      const problems = keyProblems(SUITE.statements, sectionKeys(root))
      check(
        "the suite's keys: every section asks for the one key --sections names it by",
        problems.length === 0,
        problems.join("\n")
      )
      const listed = dealtKeys(fs.readFileSync(path.join(root, "tests", "suite", "harness.js"), "utf8"))
      check(
        "the suite's keys: the dealt ones are read whole from the text of DEALT_SECTIONS",
        listed.join() === Object.keys(DEALT_SECTIONS).join(),
        `read ${listed.join(", ")}`
      )
      const group = (body, name = "d") => [
        { name: "tests/run.js", text: 'import { dSections } from "./suite/d.js"\ndSections()\n' },
        { name: "tests/suite/d.js", text: `export const ${name}Sections = () => {\n${body}}\n` },
      ]
      const leaves = 'if (!picks("d")) { return }\n'
      const checksD = 'check("d", true)\n'
      const keyed = `if (SHARD === 1 && picks("d") && (wanted || other)) { ${checksD}}\n`
      const sound = [
        ["an if", keyed],
        ["a dealt if", keyed.replace("picks", "dealtHere")],
        ["a loop", `for (const n of picks("d") ? [1] : []) { ${checksD}}\n`],
        ["a group that leaves", group(`${leaves}const a = 1\n${checksD}if (a) { ${checksD}}\n`)],
        ["a statement that checks nothing", `${keyed}if (wanted) { prepare() }\n`],
        ["a section of every run but an exact one", `${keyed}if (EXACT === null) { ${checksD}}\n`],
        ["a check on the whole corpus", `${keyed}if (all && EVERY_CASE_RUNS) { ${checksD}}\n`],
        ["a dealt section of two ifs", keyed.replace("picks", "dealtHere").repeat(2)],
        ["a check that ends the run", `${keyed}if (!check("built", true)) { summarise() }\n`],
        ["the golden run", `${keyed}for (const run of runs) { reportCase(run) }\n`],
      ]
      const wrong = [
        ["a section with no key", `${keyed}if (wanted) { ${checksD}}\n`],
        ["a group with no key", group(checksD)],
        ["a group that leaves after a check", group(checksD + leaves)],
        ["a group that leaves for another's key", group(leaves.replace('"d"', '"e"') + checksD)],
        ["a key under an ||", keyed.replace("SHARD === 1 &&", "SHARD === 1 ||")],
        ["a key in the body", `if (wanted) { if (picks("d")) { ${checksD}} }\n`],
        ["a key no list holds", `${keyed}if (picks("e")) { ${checksD}}\n`],
        [
          "a check that ends the run some of the time",
          `${keyed}if (a) { ${checksD}if (b) { summarise() } }\n`,
        ],
        ["a key of two sections", keyed + keyed],
        ["a key both dealt and not", keyed + keyed.replace("picks", "dealtHere")],
        ["a key of no section", "prepare()\n"],
        [
          "a section of two keys",
          keyed
            .replace("wanted ||", 'picks("d") && picks("f") ||')
            .replace("(picks", "picks")
            .replace(" || other)", ""),
        ],
        ["a keyed section with an else", keyed.replace("\n}", "\n} else { other() }")],
      ]
      const read = (specimen) =>
        keyProblems(
          suiteStatements(
            typeof specimen === "string" ? [{ name: "tests/run.js", text: specimen }] : specimen
          ),
          ["d"]
        )
      const misread = [
        ...sound.flatMap(([name, text]) => read(text).map((problem) => `${name}: ${problem}`)),
        ...wrong.filter(([, text]) => read(text).length === 0).map(([name]) => `not seen: ${name}`),
        ...(keyProblems(suiteStatements([{ name: "tests/run.js", text: keyed }]), ["d", "d"]).length === 0
          ? ["not seen: a key listed twice"]
          : []),
      ]
      check(
        `the suite's keys: ${sound.length} sound files have no problem and each of ${wrong.length + 1} unsound ones does`,
        misread.length === 0,
        misread.join("\n")
      )
    }
    // The full suite is dealt as exact lists too, and one of its items names every
    // case: the floor on what the panic oracle read is owed there, and by no other list.
    {
      const known = { sections: [], links: [], cases }
      const owes = (names) => runsEveryCase(exactLists(["--cases", names.join(",")], known).exact)
      const got = [runsEveryCase(null), owes(cases), owes(cases.slice(1))]
      const caseSuite = fs.readFileSync(path.join(root, "tests", "suite", "cases.js"), "utf8")
      check(
        "the suite's exact lists: the oracle's floor holds in a run of every case, however it was dealt",
        got.join() === "true,true,false" &&
          /if \(only === undefined && EVERY_CASE_RUNS\) \{\n\s+const read = caseRuns\./.test(caseSuite),
        `not exact, every case and all but one: ${got.join()}`
      )
    }
    // The exact lists take whole names, and never select nothing.
    {
      const known = { sections: ["a", "ab"], links: ["l", "m"], cases: ["c"] }
      const listFile = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "list-file-")), "links.txt")
      fs.writeFileSync(listFile, "\nl\n\nm\n\n")
      const lists = (argv, filter) => {
        const { exact, error } = exactLists(argv, known, filter)
        return error ?? JSON.stringify(exact && Object.values(exact).map((names) => [...names].join()))
      }
      const wrong = [
        ["no flag", lists(["--shard", "1/2"], "a"), "null"],
        ["one list", lists(["--sections", "a"]), '["a","",""]'],
        [
          "three lists",
          lists(["--sections", "a,ab", "--shard", "1/2", "--links", "l,m", "--cases", "c"]),
          '["a,ab","l,m","c"]',
        ],
        ["an empty list beside another", lists(["--sections", "", "--links", "l"]), '["","l",""]'],
        ["a * for a whole list", lists(["--sections", "a", "--links", "*"]), '["a","l,m",""]'],
        ["a * among names", lists(["--links", "l,*"]), "--links: no such name: *"],
        ["a file of names, with blank lines", lists(["--links", `@${listFile}`]), '["","l,m",""]'],
        [
          "a file that is not there",
          lists(["--links", `@${listFile}.gone`]),
          `--links: cannot read the list ${listFile}.gone`,
        ],
        ["an @ with no file", lists(["--links", "@"]), '--links: cannot read the list ""'],
        ["part of a name", lists(["--sections", "a,b"]), "--sections: no such name: b"],
        ["a name of another list", lists(["--links", "a"]), "--links: no such name: a"],
        ["an empty name", lists(["--cases", "c,"]), '--cases: no such name: ""'],
        [
          "empty lists",
          lists(["--sections", "", "--links", ""]),
          "the exact lists are empty, so the run would check nothing",
        ],
        ["no list", lists(["--links"]), "--links wants a list of names after it, as `--links a,b`"],
        [
          "a flag for a list",
          lists(["--links", "--sections", "a"]),
          "--links wants a list of names after it, as `--links a,b`",
        ],
        ["an = list", lists(["--cases=c"]), "--cases wants its names after a space, as `--cases a,b`"],
        [
          "a flag given twice",
          lists(["--cases", "c", "--cases", "c"]),
          "--cases is given twice; name everything in one list",
        ],
        [
          "a filter beside a list",
          lists(["--cases", "c"], "a"),
          'the filter "a" and an exact list cannot be combined',
        ],
        [
          "the run's other flags",
          withoutExact(["--sections", "a", "--shard", "1/2", "--cases", "c", "x"]).join(" "),
          "--shard 1/2 x",
        ],
      ].filter(([, got, want]) => got !== want)
      fs.rmSync(path.dirname(listFile), { recursive: true, force: true })
      check(
        "the exact lists: whole names only, an unknown name or an empty selection is an error, and no filter beside them",
        wrong.length === 0,
        wrong.map(([name, got, want]) => `${name}: ${got}, not ${want}`).join("\n")
      )
      // The run itself, stopped before it builds the compiler, so each takes a moment.
      // One that is not stopped would run the suite, so it has a minute.
      const stopped = [
        [["--sections", "ciScop"], "--sections: no such name: ciScop"],
        [["--links", ""], "the exact lists are empty, so the run would check nothing"],
        [["--cases", "acc_arena", "ci-scope"], 'the filter "ci-scope" and an exact list cannot be combined'],
        [
          ["--delegate-quick=licences,licence"],
          "--delegate-quick wants section keys, as `--delegate-quick=<key>,<key>`, not licence",
        ],
        [
          ["--delegate-quick"],
          "--delegate-quick wants section keys, as `--delegate-quick=<key>,<key>`, not nothing",
        ],
      ]
        .map(([args, want]) => {
          const r = spawnSync(process.execPath, ["tests/run.js", ...args], {
            cwd: root,
            encoding: "utf8",
            timeout: 60000,
          })
          return {
            args: args.join(" "),
            status: r.status,
            said: r.stderr.trim(),
            want: `tests/run.js: ${want}`,
          }
        })
        .filter(({ status, said, want }) => status !== 2 || said !== want)
      check(
        "the exact lists and --delegate-quick: a run given an unknown name, nothing, or a filter too exits 2 and says so",
        stopped.length === 0,
        JSON.stringify(stopped)
      )
      // What the harness then selects, asked of a copy of it in a tree of links
      // to this one: it has a `build/` of its own, and builds no compiler.
      const scratch = fs.mkdtempSync(path.join(os.tmpdir(), "exact-lists-"))
      const copy = fs.realpathSync(scratch)
      const linkAll = (dir, own) => {
        fs.mkdirSync(path.join(copy, dir))
        for (const name of fs.readdirSync(path.join(root, dir)).filter((entry) => !own.includes(entry))) {
          fs.symlinkSync(path.join(root, dir, name), path.join(copy, dir, name))
        }
      }
      fs.mkdirSync(path.join(copy, "build"))
      for (const name of [
        ".github",
        "package.json",
        "node_modules",
        "src",
        "std",
        "runtime",
        "scripts",
        "bench",
      ]) {
        fs.symlinkSync(path.join(root, name), path.join(copy, name))
      }
      linkAll("tests", ["self", "suite"])
      linkAll("tests/self", ["compiler-cache.js", "seed.js"])
      linkAll("tests/suite", ["harness.js"])
      fs.copyFileSync(path.join(root, "tests/suite/harness.js"), path.join(copy, "tests/suite/harness.js"))
      fs.writeFileSync(
        path.join(copy, "tests/self/compiler-cache.js"),
        "export const linkCompiler = () => ({ reused: false })\n"
      )
      const seedFile = JSON.stringify(path.join(root, "tests/self/seed.js"))
      fs.writeFileSync(
        path.join(copy, "tests/self/seed.js"),
        `export { withoutSeed } from ${seedFile}\nexport const seedForOracle = () => ({ label: "none" })\n`
      )
      fs.writeFileSync(
        path.join(copy, "tests/probe.mjs"),
        `import fs from "node:fs"
import * as harness from "./suite/harness.js"
import { sectionKeys } from "./suite/sections.js"
const { DEALT_SECTIONS, dealtHere, goldenCases, linkPicked, linkTests, picks, pickedLinkTests, root } = harness
const dealt = Object.keys(DEALT_SECTIONS)
const selected = {
  sections: sectionKeys(root).filter(picks),
  dealt: dealt.filter((key) => DEALT_SECTIONS[key].selected),
  here: dealt.filter(dealtHere),
  links: linkTests.filter(linkPicked),
  run: pickedLinkTests,
  cases: goldenCases,
}
fs.writeFileSync("selected.json", JSON.stringify(selected))
`
      )
      const ciEnv = { ...process.env, GITHUB_ACTIONS: "true" }
      delete ciEnv.NISH_SKIP_REPORT
      const selectedIn = (env, ...args) => {
        const out = path.join(copy, "selected.json")
        fs.rmSync(out, { force: true })
        const r = spawnSync(process.execPath, ["tests/probe.mjs", ...args], {
          cwd: copy,
          encoding: "utf8",
          env,
          timeout: 60000,
        })
        return fs.existsSync(out) ? fs.readFileSync(out, "utf8") : `${r.error ?? ""}${r.stdout}${r.stderr}`
      }
      const selectedBy = (...args) => selectedIn(ciEnv, ...args)
      const firstLinked = (threads) =>
        cases.find((name) => {
          const file = path.join(root, "tests/cases", name)
          const args = fs.existsSync(`${file}.args`) ? fs.readFileSync(`${file}.args`, "utf8") : ""
          return fs.existsSync(`${file}.out`) && args.split(/\s+/).includes("--threads") === threads
        })
      const selections = [
        [
          "a case alone",
          selectedBy("--cases", "wide_literal_i64"),
          { sections: [], dealt: [], here: [], links: [], run: [], cases: ["wide_literal_i64"] },
        ],
        [
          "sections, one of them dealt and one that reads a program, and another program",
          selectedBy("--sections", "ciScope,stdJsonTokenizer,netMss", "--links", "std_text"),
          {
            sections: ["ciScope", "stdJsonTokenizer", "netMss"],
            dealt: ["netMss"],
            here: ["netMss"],
            links: ["std_json_tokenizer", "std_text"],
            run: ["std_json_tokenizer", "std_text"],
            cases: [],
          },
        ],
        [
          "sections, two of them left to the quick job",
          selectedBy("--sections", "licences,netMss,sectionReads", "--delegate-quick=licences,sectionReads"),
          { sections: ["netMss"], dealt: ["netMss"], here: ["netMss"], links: [], run: [], cases: [] },
        ],
        [
          "the same outside CI, where no quick job ran them",
          selectedIn(
            { ...ciEnv, GITHUB_ACTIONS: "" },
            ...["--sections", "licences,netMss", "--delegate-quick=licences"]
          ),
          {
            sections: ["netMss", "licences"],
            dealt: ["netMss", "licences"],
            here: ["netMss", "licences"],
            links: [],
            run: [],
            cases: [],
          },
        ],
        [
          "the section that links two cases again",
          selectedBy("--sections", "linkSpecimensSize0"),
          {
            sections: ["linkSpecimensSize0"],
            dealt: [],
            here: [],
            links: [],
            run: [],
            cases: [firstLinked(false), firstLinked(true)].sort(),
          },
        ],
      ].filter(([, got, want]) => got !== JSON.stringify(want))
      // The whole suite, in nine shards told what the quick job has: its
      // sections are the ones no shard runs. A section that is not dealt is
      // shard 1's, so what `picks` leaves out is out of every shard.
      const shardsOf = (...flags) =>
        Array.from({ length: 9 }, (_, i) => JSON.parse(selectedBy("--shard", `${i + 1}/9`, ...flags)))
      const wholeRun = shardsOf(...ciScope.delegateFlags({}, ciScope.QUICK).split(" "))
      const plainRun = shardsOf()
      const inShards = (key, runs) =>
        runs[0].dealt.includes(key)
          ? runs.filter((r) => r.here.includes(key)).length
          : Number(runs[0].sections.includes(key))
      const twiceOrNever = sectionKeys(root).filter(
        (key) => inShards(key, wholeRun) + Number(ciScope.QUICK.includes(key)) !== 1
      )
      check(
        "ci-scope: in a run of the whole suite, each section of the quick job is in no shard and every other one is in one",
        ciScope.QUICK.length > 0 &&
          ciScope.QUICK.every((key) => inShards(key, plainRun) === 1) &&
          twiceOrNever.length === 0,
        `in both or in neither: ${twiceOrNever.join(", ") || "none"}`
      )
      // The shard that has the `FOCUS` filters runs them beside its share, and
      // some select a quick section by name.
      const quickIn = (...args) => {
        const { sections, dealt } = JSON.parse(selectedBy(...args))
        return ciScope.QUICK.filter(
          (key) => (args.length > 1 && sections.includes(key)) || dealt.includes(key)
        )
      }
      const quickFlag = `--delegate-quick=${ciScope.QUICK.join(",")}`
      const byFilter = ciScope.FOCUS.map((word) => [word, quickIn(word), quickIn(quickFlag, word)])
      check(
        "ci-scope: no filter of FOCUS runs a section of the quick job when given --delegate-quick, though one selects such a section",
        byFilter.some(([, plain]) => plain.length > 0) && byFilter.every(([, , left]) => left.length === 0),
        JSON.stringify(byFilter)
      )
      check(
        "the exact lists: the run selects the sections, link programs and golden cases they name, what those need, and no other",
        selections.length === 0,
        selections.map(([name, got, want]) => `${name}: ${got}\n  want ${JSON.stringify(want)}`).join("\n")
      )
      fs.rmSync(scratch, { recursive: true, force: true })
    }
    const on = (files, extra = {}) =>
      ciScope.decide({
        event: "pull_request",
        files: files.map((f) => (typeof f === "string" ? { path: f, status: "modified" } : f)),
        ...extra,
      })
    const lanes = ciScope.LANES.map((l) => l.name)
    const deferred = ciScope.deferredLanes()
    const prLanes = lanes.filter((l) => !deferred.includes(l))
    const everything = (r) => r.full !== null && lanes.every((l) => r.lanes[l] === true) && r.rows === "all"
    const docs = [{ path: "docs/x.md", status: "modified" }]
    const fullCases = [
      ["a push to main", ciScope.decide({ event: "push", files: docs })],
      ["a merge_group", ciScope.decide({ event: "merge_group", files: docs })],
      ["a workflow_call", ciScope.decide({ event: "workflow_call", files: docs })],
      ["a workflow_dispatch", ciScope.decide({ event: "workflow_dispatch", files: docs })],
      ["no event", ciScope.decide({ files: docs })],
      ["the ci:full label", on(["docs/x.md"], { labels: ["ci:full"] })],
      ["NISH_CI_SCOPE=full", on(["docs/x.md"], { mode: "full" })],
      ["NISH_CI_SCOPE=FULL", on(["docs/x.md"], { mode: " FULL " })],
      ["a CI:Full label", on(["docs/x.md"], { labels: ["CI:Full"] })],
      ["the Release PR", on(["package.json"], { head: "release/next" })],
      // A file list it cannot read defers nothing either.
      ["an empty file list", on([])],
      ["an unknown file list", ciScope.decide({ event: "pull_request" })],
      ["a truncated file list", on(["docs/x.md"], { truncated: true })],
      ["a file with no path", on([{ status: "modified" }])],
      ["a deleted docs file", on([{ path: "docs/x.md", status: "removed" }])],
      ["an unknown status", on([{ path: "docs/x.md", status: "unchanged" }])],
      ["a rename with no old path", on([{ path: "docs/x.md", status: "renamed" }])],
      ["a rename out of src/", on([{ path: "docs/x.ts", status: "renamed", previous: "src/x.ts" }])],
      ["a rename into std/", on([{ path: "std/x.ts", status: "renamed", previous: "docs/x.ts" }])],
      // tests/postgres/ is read by the postgres lane alone: a rename out of it
      // into docs/ is on every other lane's allowlist at both ends.
      [
        "a rename out of one lane's read set",
        on([{ path: "docs/x.ts", status: "renamed", previous: "tests/postgres/x.ts" }]),
      ],
    ]
    const notFull = fullCases.filter(([, r]) => !everything(r)).map(([n]) => n)
    check(
      "ci-scope: every case that must run every lane and every row does",
      notFull.length === 0,
      `ran less than everything: ${notFull.join(", ")}`
    )
    // CI's own files select no lane by their path: the lanes whose jobs a change
    // to ci.yml or an action edits run, and of the suite only the sections that
    // read those files. A change to anything else beside them is scoped by it.
    const ran = (r) => lanes.filter((l) => r.lanes[l]).join()
    const CI_YML = ".github/workflows/ci.yml"
    const seedLanes = "nish_cmp,elision,bootstrap"
    // What of the suite a selection runs, in a word or two.
    const kindOf = (s) => {
      if (s.everything !== null) {
        return "all"
      }
      const words = s.words.length > 0 ? [s.words.join() === ciScope.FOCUS.join() ? "focus" : "words"] : []
      return [...words, ...(ciScope.runsSuite(s) ? ["related"] : [])].join(" and ") || "none"
    }
    const controlCases = {
      "package.json": [on(["package.json"]), "", "native", "focus"],
      // It judges the keys of the link programs, like ci.yml: every program runs.
      "package-lock.json": [on(["package-lock.json"]), "", "native", "focus and related"],
      "another workflow and a note": [
        on([".github/workflows/release.yml", "docs/wp10-ci.md"]),
        "",
        "native",
        "focus",
      ],
      "scripts/ci-scope.mjs": [on(["scripts/ci-scope.mjs"]), "", "native", "focus"],
      "a deleted workflow": [
        on([{ path: ".github/workflows/x.yml", status: "removed" }]),
        "",
        "native",
        "focus",
      ],
      "a pull request's workflow": [on([".github/workflows/pr-title.yml"]), "claims", "native", "focus"],
      "ci.yml's lint job": [
        on([CI_YML, "docs/x.md"], { jobs: ["lint"] }),
        "claims",
        "native",
        "focus and related",
      ],
      "ci.yml's windows-native job": [
        on([CI_YML], { jobs: ["windows-native"] }),
        "windows,claims",
        "native",
        "focus and related",
      ],
      "ci.yml's bootstrap job": [
        on([CI_YML], { jobs: ["bootstrap"] }),
        "bootstrap,claims",
        "all",
        "focus and related",
      ],
      "ci.yml's seeds job": [
        on([CI_YML], { jobs: ["seeds"] }),
        `${seedLanes},claims`,
        "all",
        "focus and related",
      ],
      "a seed file": [on([".github/seed-targets.json"]), seedLanes, "all", "focus"],
      // An edit whose jobs it could not read fails closed.
      "ci.yml, its jobs unknown": [on([CI_YML]), lanes.join(), "all", "focus and related"],
      "an action, its users unknown": [
        on([".github/actions/x/action.yml"]),
        lanes.join(),
        "all",
        "focus and related",
      ],
      // The quick job shows itself running: every section it can be given.
      "ci.yml's quick job": [on([CI_YML], { jobs: ["quick"] }), "claims", "native", "focus and related"],
      "package.json and src/": [
        on(["package.json", "src/compile.ts"]),
        prLanes.join(),
        "native",
        "focus and related",
      ],
      "package.json and a note the suite reads": [
        on(["package.json", "docs/LANGUAGE.md"]),
        "",
        "native",
        "focus and related",
      ],
      "a nested package.json": [on(["bench/x/package.json"]), "", "native", "related"],
    }
    const quickless = [
      "ci.yml, its jobs unknown",
      "an action, its users unknown",
      "ci.yml's quick job",
    ].filter((what) => controlCases[what][0].suite.sections.join() !== ciScope.QUICK.join())
    check(
      "ci-scope: a change to the quick job, or to jobs it cannot name, runs every section of the quick job",
      ciScope.QUICK.length > 0 && quickless.length === 0,
      quickless.join("\n")
    )
    const controlWrong = Object.entries(controlCases)
      .filter(([, [r, on_, rows, suite]]) => ran(r) !== on_ || r.rows !== rows || kindOf(r.suite) !== suite)
      .map(([what, [r]]) => `${what}: lanes ${ran(r) || "none"}, rows ${r.rows}, suite ${kindOf(r.suite)}`)
    check(
      "ci-scope: a change to package.json, a workflow or CI's scripts runs the lanes whose jobs it edits and the sections that read it, not the suite, and every lane when those jobs are unknown",
      controlWrong.length === 0,
      controlWrong.join("\n")
    )
    // Which jobs a change edits, from the two copies of ci.yml.
    const wf = ({ on: when = "push:", env = "A: 1", one = "echo one", two = "echo two" } = {}) =>
      `on:\n  ${when}\nenv:\n  ${env}\njobs:\n  # a note\n  one:\n    steps:\n      - run: ${one}\n` +
      `  two:\n    steps:\n      - uses: ./.github/actions/tool\n      - run: ${two}\n`
    const jobsOf = (after, paths = [CI_YML]) => ciScope.changedJobs({ before: wf(), after, paths }).join()
    const jobCases = [
      ["one job", jobsOf(wf({ one: "echo 1" })), "one"],
      ["a comment", jobsOf(wf().replace("# a note", "# another\n\n")), ""],
      ["the trigger", jobsOf(wf({ on: "pull_request:" })), ""],
      ["a key every job inherits", jobsOf(wf({ env: "A: 2" })), "one,two"],
      ["a new top-level key", jobsOf(`permissions: {}\n${wf()}`), "one,two"],
      ["a new job", jobsOf(`${wf()}  three:\n    steps: []\n`), "three"],
      ["an action a job uses", jobsOf(wf(), [".github/actions/tool/action.yml"]), "two"],
      ["an action no job uses", jobsOf(wf(), [".github/actions/too/action.yml"]), ""],
    ].filter(([, got, want]) => got !== want)
    // The two copies are the merge commit's and its first parent's.
    const asked = []
    const api =
      (parents, status = 200) =>
      (url) => {
        asked.push(url.replace("https://api.github.com/repos/o/r/", ""))
        return Promise.resolve({
          ok: status === 200,
          status,
          json: async () => ({ parents }),
          text: async () => (url.endsWith("=base") ? wf() : wf({ two: "echo 2" })),
        })
      }
    const fetchedJobs = (parents, status) =>
      ciScope
        .fetchJobs({ repo: "o/r", sha: "merge", token: "t", paths: [CI_YML], get: api(parents, status) })
        .then(
          (jobs) => jobs.join(),
          (err) => `threw ${err.message}`
        )
    const readJobs = await fetchedJobs([{ sha: "base" }, { sha: "head" }])
    const askedFor = asked.join(" ")
    const notMerge = await fetchedJobs([{ sha: "base" }])
    const refused = await fetchedJobs([], 502)
    let noJobs = "read"
    try {
      ciScope.changedJobs({ before: wf(), after: "on: push\n", paths: [CI_YML] })
    } catch {
      noJobs = "threw"
    }
    check(
      "ci-scope: the jobs a change edits are those whose text differs or that use a changed action, every job for a key they inherit, and a copy it cannot read throws",
      jobCases.length === 0 &&
        readJobs === "two" &&
        askedFor === `git/commits/merge contents/${CI_YML}?ref=base contents/${CI_YML}?ref=merge` &&
        notMerge.startsWith("threw") &&
        refused === "threw GET git/commits/merge: 502" &&
        noJobs === "threw",
      JSON.stringify({ jobCases, readJobs, askedFor, notMerge, refused, noJobs })
    )
    // The related checks (docs/wp10-ci.md): tests/ci-scope/related.js holds the
    // cases, imported here because a lane that runs another section reads
    // nothing under tests/ci-scope.
    const related = await import("../ci-scope/related.js")
    const movedCases = await import("../ci-scope/moved.js")
    const tree = ciScope.readTree(root)
    for (const [name, wrong] of [
      [
        "a change runs the sections, cases and programs its row of the table names, each once",
        related.tableFailures(ciScope),
      ],
      [
        "a section costs its row in whichever table has one, and a link program its own seconds",
        related.pricingFailures(ciScope),
      ],
      [
        "sections and link programs are dealt together, by scope and again once the moved job knows which run",
        related.togetherFailures(ciScope),
      ],
      [
        "a section costs more, by what tests/suite-budget.js says, while the job that takes a check over from it is off",
        related.takenBackFailures(ciScope),
      ],
      [
        "a document called copied is reached by the rows that copy its directory and by its readers, and an edit runs those readers alone",
        related.copiedFailures(ciScope, tree),
      ],
      [
        "only a change to the compiler or the runtime turns the compiler's jobs on",
        related.laneFailures(ciScope),
      ],
      [
        "every guide page, link program and library module of this checkout selects its readers",
        related.checkoutFailures(ciScope, root, tree),
      ],
      [
        "a section that read a module of std/ its row neither names nor takes in by an import is named, with the module",
        related.coverFailures(ciScope, root, tree),
      ],
      [
        "a change to a file of tests/json-schema-ajv/ runs the check that ajv's answers are of the packs",
        related.ajvCorpusFailures(ciScope, root, tree),
      ],
      [
        "the import graph holds every import TypeScript finds, and every module loaded without one",
        related.graphFailures(ciScope, root, tree),
      ],
      [
        "ci.yml gives each shard the tools its sections need, and a selection that cannot be read or passed on runs everything",
        related.planFailures(ciScope, root, DEALT_SECTIONS, tree),
      ],
      [
        "the link programs are compared with the base's when one may move, and a change to what judges a key runs them all",
        movedCases.compareFailures(ciScope, tree),
      ],
      [
        "the shards run the programs that moved and the ones with no key it is told to, each once, and as few shards as they need",
        movedCases.dealFailures(ciScope, tree),
      ],
      [
        "--moved writes the plan, its lists and the counts, and nothing when the list cannot be read",
        await movedCases.commandFailures(ciScope, path.join(root, "scripts/ci-scope.mjs"), tree),
      ],
      [
        "a change to src/, std/ or runtime/ runs every link program with no output key, and any other only the chosen ones",
        await movedCases.unkeyedFailures(ciScope, path.join(root, "scripts/ci-scope.mjs"), tree),
      ],
      [
        "ci.yml keys every slice of both sides, no step that fails passes its job, and no shard starts without the list",
        movedCases.wiringFailures(ciYmlText, ciJob),
      ],
    ]) {
      check(`ci-scope: ${name}`, wrong.length === 0, wrong.slice(0, 30).join("\n"))
    }

    // The width of every pool of the suite. A machine GitHub hosts gives every
    // core, and one a person may be working at gives half of it (tests/pool.js).
    const gib = 1024 ** 3
    const widths = [
      [{ cores: 4, memory: 15.6 * gib, hosted: true }, 4],
      [{ cores: 3, memory: 7 * gib, hosted: true }, 2],
      [{ cores: 64, memory: 256 * gib, hosted: true }, 8],
      [{ cores: 4, memory: 15.6 * gib, hosted: false }, 2],
      [{ cores: 32, memory: 60 * gib, hosted: false }, 8],
      [{ cores: 1, memory: 2 * gib, hosted: true }, 1],
    ]
    const github = { GITHUB_ACTIONS: "true", RUNNER_ENVIRONMENT: "github-hosted" }
    const notHosted = [
      {},
      { ...github, GITHUB_ACTIONS: "" },
      { ...github, RUNNER_ENVIRONMENT: "self-hosted" },
    ]
    check(
      "pool: a machine GitHub hosts runs a job per core, any other half as many, and neither more than its memory holds",
      widths.every(([machine, want]) => jobsOn(machine) === want) &&
        isHosted(github) &&
        !notHosted.some(isHosted),
      JSON.stringify({ widths: widths.map(([machine, want]) => [jobsOn(machine), want]) })
    )
    // The first item ends last, so what is said follows the input and not the clock.
    const endings = []
    const spoken = []
    await poolInOrder(
      [3, 0, 1],
      3,
      async (turns, at) => {
        for (let turn = 0; turn < turns; turn++) {
          await new Promise((go) => setImmediate(go))
        }
        endings.push(at)
        return `item ${at}`
      },
      (result, item) => spoken.push(`${result} of ${item}`)
    )
    check(
      "pool: poolInOrder says each result once, in the order of its input, whichever ends first",
      endings.join() === "1,2,0" && spoken.join("; ") === "item 0 of 3; item 1 of 0; item 2 of 1",
      `ended ${endings.join()}, said ${spoken.join("; ")}`
    )

    // Every job a lane names is one changedJobs can find in ci.yml itself, and
    // every filter FOCUS runs is a word some section of the suite selects on.
    const unreadJobs = ciScope.LANES.flatMap((l) => l.jobs).filter(
      (j) =>
        ciScope
          .changedJobs({
            before: ciYmlText.replace(`\n  ${j}:\n`, `\n  ${j}:\n    x: 1\n`),
            after: ciYmlText,
            paths: [CI_YML],
          })
          .join() !== j
    )
    const selectedOn = sectionWords(SUITE.statements)
    const noSection = ciScope.FOCUS.filter((f) => !selectedOn.some((w) => w.includes(f)))
    check(
      "ci-scope: every lane's jobs are found in ci.yml when edited, and every FOCUS filter selects a section",
      unreadJobs.length === 0 && noSection.length === 0,
      `not found: ${unreadJobs.join(", ") || "none"}; no section: ${noSection.join(", ") || "none"}`
    )
    // The deferral is the rule, not the read set: the deferred lanes' read
    // sets still name their reads (the command list below holds them). A
    // deferred lane runs on a pull request that changes one of its own paths,
    // the platform code or server exchange no other job runs.
    const srcByReads = ciScope.byReadSet({
      event: "pull_request",
      files: [{ path: "src/compile.ts", status: "modified" }],
    })
    const ownPath = snakeKeys({
      simd: on(["runtime/runtime-simd.c"]),
      sha256Macos: on(["runtime/runtime-sha256.c"]),
      macosKeychain: on(["std/credential.ts"]),
      postgres: on(["tests/postgres/live/run.mjs"]),
      gfx: on(["tests/gfx/sprite-pixels.mjs"]),
      gfxWindows: on(["runtime/gfx/nish-gfx.c"]),
      windows: on(["tests/link/windows_paths/main.ts"]),
      elision: on(["src/analysis/bounds.ts"]),
      bootstrap: on(["scripts/bootstrap.sh"]),
    })
    // std/gfx and nish/page/gfx are the Linux row's own paths too: their
    // sprites example draws there.
    const gfxOwnFiles = [
      "std/gfx/sprite.ts",
      "std/gfx.ts",
      "std/gfx.wasm32.ts",
      "runtime/page-gfx.mjs",
      "runtime/page-gfx-advice.mjs",
      "runtime/page-gfx-audio.mjs",
      "runtime/page-gfx-help.mjs",
      "runtime/page-gfx-image.mjs",
      "runtime/page-gfx-input.mjs",
      "runtime/page-gfx-mesh.mjs",
      "runtime/page-gfx-picture.mjs",
      "runtime/page-gfx-screen.mjs",
      "runtime/page-gfx-sprite.mjs",
      "runtime/page-gfx-stream.mjs",
      "runtime/page-gfx-text.mjs",
      "runtime/page-parts.mjs",
      "runtime/page-socket.mjs",
      "runtime/page-datagram.mjs",
      "runtime/page-fetch.mjs",
      "runtime/page-device.mjs",
      "runtime/page-save.mjs",
    ]
    const gfxOwn = gfxOwnFiles.filter((f) => on([f]).lanes.gfx !== true)
    // The Windows row's own paths: the shim's std side, the link and fetch
    // scripts, and the two files its readback runs from.
    const gfxWindowsOwn = [
      "std/gfx/sprite.ts",
      "std/gfx.ts",
      "scripts/fetch-gfx.sh",
      "scripts/build.sh",
      "tests/gfx/windows-readback.mjs",
      "tests/gfx/sprite-pixels.mjs",
    ].filter((f) => on([f]).lanes.gfx_windows !== true)
    const ownPathWrong = Object.entries(ownPath).filter(
      ([lane, r]) => r.lanes[lane] !== true || r.deferred.includes(lane) || r.rows !== "native"
    )
    const simdOnly = ownPath.simd
    const srcDecision = on(["src/compile.ts"])
    check(
      "ci-scope: a pull request defers exactly the pullRequests: false lanes and the other platforms' rows, unless it changes a lane's own paths",
      deferred.join() ===
        "elision,bootstrap,simd,sha256_macos,postgres,gfx,gfx_macos,gfx_windows,windows,macos_keychain,ref32_macos,cross_macos" &&
        deferred.every((l) => srcByReads.lanes[l] === true) &&
        srcDecision.deferred.join() === deferred.join() &&
        ownPathWrong.length === 0 &&
        gfxOwn.length === 0 &&
        gfxWindowsOwn.length === 0 &&
        simdOnly.lanes.postgres === false &&
        simdOnly.lanes.gfx === false &&
        simdOnly.lanes.windows === false &&
        simdOnly.lanes.gfx_macos === false &&
        simdOnly.lanes.gfx_windows === false &&
        // These two are release checks with no paths of their own.
        ciScope.LANES.filter((l) => l.pullRequests === false && (l.pullRequestPaths ?? []).length === 0)
          .map((l) => l.name)
          .join() === "gfx_macos,cross_macos" &&
        ciScope.NATIVE_ROW_JOBS.join() === "bootstrap,nish-cmp,nish-cmp-elision" &&
        ciScope.NATIVE_ASSET === "x86_64-linux" &&
        ciScope.otherPlatformRow("bootstrap (aarch64-linux)") &&
        ciScope.otherPlatformRow("nish-cmp elision (aarch64-linux)") &&
        ciScope.otherPlatformRow("nish-cmp (aarch64-linux)") &&
        !ciScope.otherPlatformRow("bootstrap (x86_64-linux)") &&
        !ciScope.otherPlatformRow("nish-cmp (x86_64-linux)"),
      JSON.stringify({ deferred, srcByReads, ownPathWrong, gfxOwn, gfxWindowsOwn, simdOnly })
    )

    const docsOnly = on(["docs/guide/index.md", "README.md"])
    const srcChange = on(["src/compile.ts"])
    const inertRename = on([{ path: "docs/b.md", status: "renamed", previous: "docs/a.md" }])
    check(
      "ci-scope: a docs-only change skips every lane, a src/ change runs every pull request lane, an inert rename skips",
      docsOnly.full === null &&
        lanes.every((l) => docsOnly.lanes[l] === false) &&
        prLanes.every((l) => srcChange.lanes[l] === true) &&
        deferred.every((l) => srcChange.lanes[l] === false) &&
        srcChange.rows === "native" &&
        lanes.every((l) => inertRename.lanes[l] === false),
      JSON.stringify({ docsOnly, srcChange, inertRename })
    )
    // `rows=native` in ci.yml: the seeds job writes the x86_64-linux row of
    // each list, and bootstrap, nish-cmp and nish-cmp-elision take it under
    // `rows=native` and every row otherwise (and every row when it is empty).
    const seedsJob = ciJob(ciYmlText, "seeds")
    const matrixOf = (job) => /^ {8}seed: (.*)$/m.exec(ciJob(ciYmlText, job))?.[1] ?? ""
    const nativeMatrix = (list) =>
      "${{ fromJSON(needs.scope.outputs.rows == 'native' && " +
      `needs.seeds.outputs.${list}_native != '[]' && needs.seeds.outputs.${list}_native || needs.seeds.outputs.${list}) }}`
    const nativeSelect = (name, from) =>
      seedsJob.includes(
        `echo "${name}_native=$(jq -c '[.[] | select(.asset == "${ciScope.NATIVE_ASSET}")]' <<< "$` +
          `${from}")" >> "$GITHUB_OUTPUT"`
      )
    check(
      "ci.yml: under rows=native bootstrap, nish-cmp and nish-cmp-elision take the seeds job's x86_64-linux row",
      matrixOf("bootstrap") === nativeMatrix("rows") &&
        matrixOf("nish-cmp-elision") === nativeMatrix("cmp") &&
        matrixOf("nish-cmp") === nativeMatrix("cmp") &&
        nativeSelect("rows", "ROWS") &&
        nativeSelect("cmp", "CMP") &&
        /^ {6}rows_native: \$\{\{ steps\.linux\.outputs\.rows_native \}\}$/m.test(seedsJob) &&
        /^ {6}cmp_native: \$\{\{ steps\.linux\.outputs\.cmp_native \}\}$/m.test(seedsJob),
      JSON.stringify({
        bootstrap: matrixOf("bootstrap"),
        elision: matrixOf("nish-cmp-elision"),
        cmp: matrixOf("nish-cmp"),
      })
    )
    // `suite`: the test shards and examples skip for a pull request whose
    // every changed path is a document no section opens, and for nothing else.
    const unreadNote = "docs/wp2-classes.md"
    const suiteSkips = {
      "an unread note": on([unreadNote]),
      "a .claude guide": on([".claude/testing.md"]),
      "reference pages": on([
        "docs/reference/language/types.md",
        { path: "docs/reference/x.md", status: "added" },
      ]),
    }
    const suiteRuns = {
      "plans only": on([".claude/plans/a.plan.md", ".claude/plans/b.plan.md"]),
      "a plan and an unread note": on([".claude/plans/a.plan.md", unreadNote]),
      "a new plan": on([{ path: ".claude/plans/c.plan.md", status: "added" }]),
      "a plan and a test": on([".claude/plans/a.plan.md", "tests/run.js"]),
      "another .claude file": on([".claude/settings.json"]),
      "a diagnostic's reference page": on(["docs/reference/diagnostics/nl2xxx.md"]),
      "a reference page renamed from a diagnostic's": on([
        {
          path: "docs/reference/x.md",
          status: "renamed",
          previous: "docs/reference/diagnostics/nl2xxx.md",
        },
      ]),
      "a note a section opens": on(["docs/LANGUAGE.md"]),
      "a guide page": on(["docs/guide/index.md"]),
      "a nested docs page": on(["docs/security/README.md"]),
      "a new note": on([{ path: "docs/x.md", status: "added" }]),
      "a copied note": on([{ path: "docs/x.md", status: "copied", previous: unreadNote }]),
      "a note renamed within docs": on([{ path: "docs/x.md", status: "renamed", previous: unreadNote }]),
      "a note renamed from a read one": on([
        { path: unreadNote, status: "modified", previous: "docs/LANGUAGE.md" },
      ]),
      "a deleted plan": on([{ path: ".claude/plans/a.plan.md", status: "removed" }]),
      "a deleted note": on([{ path: unreadNote, status: "removed" }]),
      "a plan renamed from elsewhere": on([
        { path: ".claude/plans/a.plan.md", status: "renamed", previous: "src/a.ts" },
      ]),
      "a plan with ci:full": on([".claude/plans/a.plan.md"], { labels: ["ci:full"] }),
      "a push to main": ciScope.decide({
        event: "push",
        files: [{ path: ".claude/plans/a.plan.md", status: "modified" }],
      }),
    }
    const skippedWrongly = Object.entries(suiteRuns)
      .filter(([, r]) => !ciScope.runsSuite(r.suite))
      .map(([n]) => n)
    const ranWrongly = Object.entries(suiteSkips)
      .filter(([, r]) => kindOf(r.suite) !== "none" || r.suite.examples)
      .map(([n]) => n)
    check(
      "ci-scope: the test shards and examples skip for a pull request that changes only documents no row of tests/section-reads.json names, some shard runs for every other change, and an event that is no pull request runs the whole suite",
      ranWrongly.length === 0 &&
        skippedWrongly.length === 0 &&
        fullCases.every(([, r]) => r.suite.everything !== null && r.suite.examples),
      `skipped: ${skippedWrongly.join(", ") || "none"}; ran: ${ranWrongly.join(", ") || "none"}`
    )
    // What makes that skip honest: a document code names is one a row names, or
    // a recorded mention, and no code lists docs/ or the checkout's root except
    // as the walks below do. Code is every tracked file of a code type, less
    // the changelog's release notes and the three files that name documents as
    // data: the recorded pull requests' file lists, the table of what each
    // section reads, and ci-scope.mjs, which holds the rules.
    const CODE_FILE =
      /\.(m?js|cjs|ts|sh|ya?ml|json|py|c|h|go|rs|toml)$|(^|\/)(Dockerfile[^/]*|Makefile|[^/]*\.dockerfile)$/
    const namesAsData = new Set([
      "scripts/ci-scope.mjs",
      "tests/ci-scope/backtest-prs.json",
      "tests/section-reads.json",
    ])
    const isCode = (f) =>
      CODE_FILE.test(f) &&
      !f.startsWith("changelog/") &&
      !f.startsWith(".claude/plans/") &&
      !namesAsData.has(f)
    const allFiles = execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard", "-z"], {
      cwd: root,
      maxBuffer: 1 << 28,
    })
      .toString()
      .split("\0")
      .filter((f) => CODE_FILE.test(f) && fs.existsSync(path.join(root, f)))
    const codeFiles = allFiles.filter(isCode)
    const exempt = allFiles.filter((f) => !/^(changelog|\.claude\/plans)\//.test(f) && !isCode(f))
    check(
      "ci-scope: scripts/ci-scope.mjs, the recorded pull requests and the section-reads table are the only code files exempt by name from the read check",
      exempt.sort().join() ===
        "scripts/ci-scope.mjs,tests/ci-scope/backtest-prs.json,tests/section-reads.json",
      exempt.join("\n")
    )
    // One file of each kind and place the check reads: a narrower pattern would
    // find no name in the rest, and pass.
    const kinds = [
      "runtime/runtime-text.c",
      "runtime/nish.h",
      "std/math.ts",
      "src/analysis/bounds.ts",
      "bench/run.mjs",
      "bench/gzip/compare/python-gzip.py",
      "scripts/build.sh",
      ".github/workflows/ci.yml",
      "package.json",
      "tests/run.js",
    ]
    const unreadKinds = kinds.filter((f) => !codeFiles.includes(f))
    check(
      "ci-scope: the read check looks in the runtime, std/, src/, bench/, the shell and Python scripts, the workflows and JSON, and not in the suite alone",
      unreadKinds.length === 0,
      `not looked in: ${unreadKinds.join(", ") || "none"}`
    )
    // C's block comments have lines of prose that nothing marks, so they go whole,
    // found past the strings that may hold their opening.
    const lessBlocks = (f, text) =>
      /\.[ch]$/.test(f)
        ? text.replace(
            /("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)+')|\/\*[\s\S]*?\*\/|\/\/.*/g,
            (_, string) => string ?? " "
          )
        : text
    // Comments are prose, not reads; the suite's own ci-scope blocks name the
    // paths as changes to decide about.
    const ownBlocks = SUITE.statements.filter(
      (s) => s.expression?.getText() === 'selects("ci-scope", "ci.yml")'
    )
    const codeIn = (f) =>
      lessComments(
        ownBlocks
          .filter((block) => block.getSourceFile().fileName === f)
          .reduce(
            (text, block) => text.replace(block.getText(), () => ""),
            lessBlocks(f, fs.readFileSync(path.join(root, f), "utf8"))
          )
      )
    const tracked = [...tree.files]
    const documents = tracked.filter((name) => ciScope.matches(name, ciScope.DOCUMENTS))
    // A document is named by its path or by an end of it no other file shares,
    // written whole or as the arguments of a join.
    const endsOf = (name) => name.split("/").map((_, i, parts) => parts.slice(i).join("/"))
    const endCounts = new Map()
    for (const end of tracked.flatMap(endsOf)) {
      endCounts.set(end, (endCounts.get(end) ?? 0) + 1)
    }
    const documentAt = new Map(
      documents.flatMap((name) =>
        endsOf(name)
          .filter((end) => end === name || endCounts.get(end) === 1)
          .map((end) => [end, name])
      )
    )
    const documentsIn = (text) =>
      new Set(
        [text, text.replace(/["'`],\s*["'`]/g, "/")]
          .flatMap((form) => form.match(/[\w.+/-]+/g) ?? [])
          .map((word) => word.replace(/[.+/-]+$/, ""))
          .filter((word) => /\.(md|txt)$/.test(word))
          .flatMap(endsOf)
          .flatMap((end) => documentAt.get(end) ?? [])
      )
    // Each text that names a document no section opens, by file and the code the
    // name is part of, and why it is no read. It exempts that text alone: a read
    // of the same document elsewhere in the file still counts.
    const mentions = [
      [".github/ISSUE_TEMPLATE/bug-report.yml", "blob/main/docs/RUN_UNDER_NODE.md)", "a link"],
      [".github/ISSUE_TEMPLATE/bug-report.yml", "[`docs/RUN_UNDER_NODE.md`]", "a link's text"],
      [".github/ISSUE_TEMPLATE/config.yml", "blob/main/docs/FAQ.md", "a link"],
      [".github/seed-targets.json", "WP30 (docs/wp30-bytes-interop.md) makes", "a comment"],
      ["bench/crypto/run.mjs", "[docs/crypto-performance.md](crypto-performance.md)", "a link it writes"],
      ["bench/run.mjs", "[docs/wp9-optimisation.md](", "a link's text it writes"],
      ["bench/run.mjs", "blob/main/docs/wp9-optimisation.md)", "a link it writes"],
      ["bench/run.mjs", "the call-site reclaim in `docs/wp9-optimisation.md` now", "a line it writes"],
      ["bench/run.mjs", "blob/main/docs/wp20-threads.md#", "a link it writes"],
      ["bench/run.mjs", "[docs/wp32-map.md](", "a link's text it writes"],
      ["bench/run.mjs", "blob/main/docs/wp32-map.md)", "a link it writes"],
      ["biome.json", '(.claude/linting.md, \\"The library\'s tiers\\")', "a message"],
      [
        "docs/check-links.mjs",
        '"bench/README.md", "contracts/README.md", "skills/',
        "lint's link check, which runs on every pull request",
      ],
      [
        "docs/check-links.mjs",
        'let page = "docs/reference/language.md"',
        "lint's link check, which runs on every pull request",
      ],
      [
        "docs/check-links.mjs",
        'return "docs/reference/language.md"',
        "lint's link check, which runs on every pull request",
      ],
      [
        "docs/check-links.mjs",
        '"docs/LANGUAGE.md", "docs/RUN_UNDER_NODE.md", "std/README.md"',
        "lint's link check, which runs on every pull request",
      ],
      [
        "docs/check-links.mjs",
        '"std/README.md", "src/README.md", ...instructionFiles',
        "lint's link check, which runs on every pull request",
      ],
      ["runtime/core/host.mjs", "never returns to (docs/wp33-round-trip.md)", "a message"],
      ["runtime/core/host.mjs", "never returns to (docs/RUN_UNDER_NODE.md)", "a message"],
      ["runtime/core/host.mjs", "which Node does not run (docs/RUN_UNDER_NODE.md)", "a message"],
      ["scalar.config.json", /"filepath": "(?:docs|std)\/[^"]*"/g, "the site's routes, which lint checks"],
      ["schemas/capabilities-lock.schema.json", "](package-json.md)", "a link in a page's text"],
      [
        "schemas/capabilities-lock.schema.json",
        '"file": "capabilities-lock.md"',
        "the page the reference generator writes",
      ],
      ["schemas/package.schema.json", '"file": "package-json.md"', "the page the reference generator writes"],
      ["schemas/package.schema.json", "](capabilities-lock.md)", "a link in a page's text"],
      ["schemas/package.schema.json", "](../language/builtins.md#capabilities)", "a link in a page's text"],
      [
        "schemas/package.schema.json",
        "](../language/semantics-decisions/the-no-panic-scope.md)",
        "a link in a page's text",
      ],
      [
        "scripts/build.sh",
        "not yet ported to --target $cross_target (docs/wp79-windows-target.md)",
        "a message",
      ],
      ["scripts/check-filenames.mjs", "see .claude/linting.md.", "a message"],
      ["scripts/gen-pow10-table.py", "See docs/wp15-performance.md section 7a.", "the module's docstring"],
      [
        "scripts/gen-reference.mjs",
        "commandLinePage = `${outDir}/command-line.md`",
        "a page it writes, which lint checks",
      ],
      [
        "scripts/gen-reference.mjs",
        "diagnosticsPage = `${outDir}/diagnostics.md`",
        "a page it writes, which lint checks",
      ],
      ["scripts/gen-reference.mjs", "[diagnostic index](diagnostics.md)", "a link it writes"],
      [
        "scripts/gen-reference.mjs",
        "languagePage = `${outDir}/language.md`",
        "a page it writes, which lint checks",
      ],
      [
        "scripts/layout-survey.mjs",
        'out = path.join(root, "docs", "wp48-layout-survey.txt")',
        "the file it writes",
      ],
      ["scripts/rfc-specs.mjs", "land the module spec-first (contracts/README.md)", "a message"],
      ["scripts/rfc-specs.mjs", "lands spec-first (contracts/README.md)", "a message"],
      ["tests/check-links.test.mjs", '"contracts/README.md": ""', "a fixture's file"],
      ["tests/check-links.test.mjs", '"docs/INSTALL.md", "docs/RUN_UNDER_NODE.md"', "a fixture's file"],
      ["tests/check-links.test.mjs", '"std/README.md"', "a fixture's file"],
      ["tests/ci-scope/related.js", /"src\/README\.md"/g, "a fixture's file"],
      [
        "tests/claims/pr-block.test.mjs",
        '"../../.github/PULL_REQUEST_TEMPLATE.md"',
        "the `claims` job's own test, which no section runs",
      ],
      ["tests/differential/run.js", "# in docs/wp13-differential.md.", "a line of the file it writes"],
      [
        "tests/interop/chrome-arena.py",
        "examples/wasm-arena (docs/wp50-wasm-host.md",
        "the module's docstring",
      ],
      ["tests/link/std_temporal/check.mjs", "iso8601 calendar (docs/wp64-temporal.md", "a message"],
      [
        "tests/nish-cmp.js",
        "runtime-async.c (docs/wp49-async-server.md)",
        "a comment in a program it writes",
      ],
      ["tests/perf-baseline.json", "See .claude/testing.md,", "a comment"],
      ["tests/suite/cli.js", "with its docs/wp7-runtime.md row", "a message"],
      ["tests/suite/release.js", '"docs/MASTER_PLAN.md", ])', "a name the package must not hold"],
      ["tests/suite/release.js", '"std/README.md", "LICENSE"', "a name the package must hold"],
      ["tests/suite/runtime.js", '"measured row to docs/wp7-runtime.md saying', "a message"],
      ["tests/suite/runtime.js", "and docs/wp7-runtime.md with the measurement", "a message"],
      ["tests/suite/selfhost.js", '`(.claude/testing.md, "The performance gate")', "a message"],
    ]
    const asPattern = (text) =>
      text instanceof RegExp ? text : new RegExp(text.replace(/[\\^$.*+?()[\]{}|]/g, "\\$&"), "g")
    const oneSpaced = (text) => text.replace(/\s+/g, " ")
    const unopenedIn = (text) =>
      [...documentsIn(text)].filter((name) => ciScope.documentReaders(name, tree).length === 0)
    // The documents `code`, a file's text on one line, names outside its recorded mentions.
    const unrecordedIn = (code, own) =>
      unopenedIn(own.reduce((rest, [, text]) => rest.replace(asPattern(text), " "), code))
    // A recorded mention that is gone, or whose document a section opens now.
    const isStale = (code, [, text]) => unopenedIn((code.match(asPattern(text)) ?? []).join(" ")).length === 0
    // What the finder makes of a read, in each language and layout that has one,
    // and of a read beside a recorded mention of the same document.
    const NOTE = "docs/wp7-runtime.md"
    const message = ["", `raise its ${NOTE} row`, "a message"]
    const namingShapes = [
      ["a string in JavaScript", "a.mjs", `fs.readFileSync("${NOTE}")`, [], true],
      ["a join on several lines", "a.js", 'path.join(\n  root,\n  "docs",\n  "wp7-runtime.md"\n)', [], true],
      ["a shell command", "a.sh", `grep -q x "$root/${NOTE}"`, [], true],
      ["a string in C", "a.c", `fopen("${NOTE}", "r"); /* it */`, [], true],
      ["a C string past one that opens a comment", "a.c", `f("/*"); fopen("${NOTE}"); /* it */`, [], true],
      ["a line of C prose", "a.c", `/* see\n   ${NOTE} */`, [], false],
      ["a comment", "a.js", `// see ${NOTE}`, [], false],
      ["a recorded mention", "a.js", `fail("raise its\n ${NOTE} row")`, [message], false],
      [
        "a read beside a recorded mention",
        "a.js",
        `fail("raise its ${NOTE} row")\nfs.readFileSync("${NOTE}")`,
        [message],
        true,
      ],
    ]
    const misnamed = namingShapes
      .filter(
        ([, f, text, own, named]) =>
          unrecordedIn(oneSpaced(lessComments(lessBlocks(f, text))), own).join() !== (named ? NOTE : "")
      )
      .map(([shape]) => shape)
    check(
      `ci-scope: the name of a document is found, or left as prose or a recorded mention, in each of ${namingShapes.length} shapes`,
      misnamed.length === 0,
      misnamed.join("\n")
    )
    // Each listing that reads no note, by file and the text it is part of. One of
    // `tests/run.js` may stand in any of the suite's files.
    const suiteNames = new Set(SUITE.files.map(({ name }) => name))
    const notReads = [
      ["bench/worker.mjs", 'flag("docs", 1000)', "a flag's name"],
      [
        "docs/check-links.mjs",
        'listMarkdown(path.join(root, "docs"))',
        "lint's link check, which runs on every pull request",
      ],
      ["tests/nish/cli.ts", 'arg.startsWith("docs/")', "a test of a program path's prefix"],
      ["tests/run.js", '"docs".includes(only)', "a section filter's word"],
      ["tests/run.js", 'path.join(stage, "docs")', "the staged package's directory"],
      ["bench/http1-e2e/report.mjs", ".readdirSync(root)", "its own results directory"],
      [
        "bench/wp28-s2/run.mjs",
        "readdirSync(root, { recursive: true }).filter(isSource)",
        "an unpacked package",
      ],
      ["scripts/rebuild-compare.sh", 'cd "$got" && find . -type f', "a release archive's contents"],
      [
        "bench/httparena/placement/setup.sh",
        'cd "$context" && find . -type f',
        "a Docker build context in the HttpArena clone",
      ],
      ["tests/differential/lib.js", "fs.readdirSync(root)", "symlinks each top-level entry, reading none"],
      [
        "tests/differential/emit-ts.js",
        "fs.readdirSync(root)",
        "symlinks each top-level entry, reading none",
      ],
      [
        "tests/differential/soundness.js",
        "fs.readdirSync(root)",
        "symlinks each top-level entry, reading none",
      ],
      ["bench/fast-math.mjs", "fs.readdirSync(root)", "symlinks each top-level entry, reading none"],
      ["scripts/arrow-verify.mjs", '["ls-files", "-z"]', "copies the tree and compiles src/ in the copy"],
      [
        "scripts/check-filenames.mjs",
        '["ls-files", "-z"]',
        "reads names, and a new note's name runs this section",
      ],
      [
        "scripts/section-reads.mjs",
        '["ls-files", "-z"]',
        "reads names, and a new note's name runs this section",
      ],
      ["tests/run.js", 'walkSources("")', "keeps only source files, never .md"],
      ["scripts/changelog-gen.mjs", '["docs", "Documentation"]', "a commit type's heading"],
      ["scripts/platform-package.mjs", '"std", "docs", "LICENSE"', "the staged package's `files`"],
    ]
    // What `listingsIn` finds, on one line and on several, against how often.
    const listingShapes = [
      ["a list with docs/ in it", 'const dirs = ["docs", "scripts"]', 1],
      ["the same list on several lines", 'const dirs = [\n  "scripts",\n  "docs",\n  "tests",\n]', 1],
      ["docs/ joined on several lines", 'path.join(\n  root,\n  "docs"\n)', 1],
      ["find over the root and a dot directory", "find . .github -type f", 1],
      ["a root walk whose call starts a line", "fs\n  .readdirSync(\n    root\n  )", 1],
      ["a file of docs/", 'path.join(root, "docs", "AI.md")', 0],
      ["the same file on several lines", 'path.join(\n  root,\n  "docs",\n  "AI.md"\n)', 0],
    ]
    const misreadShapes = listingShapes
      .filter(([, text, count]) => listingsIn(text).length !== count)
      .map(([shape]) => shape)
    check(
      `ci-scope: a listing of docs/ or the root is found in each of ${listingShapes.length} layouts, and a file of docs/ is not one`,
      misreadShapes.length === 0,
      misreadShapes.join("\n")
    )
    // The guides of `.claude/` and the generated reference are proven as whole
    // directories: each code file that names a path in one, and why that is no
    // read of the suite.
    const namesGuides = [
      ["biome.json", "a message"],
      ["docs/check-links.mjs", "lint's link check"],
      ["scripts/check-filenames.mjs", "a message"],
      ["tests/check-links.test.mjs", "a fixture's file"],
      ["tests/perf-baseline.json", "a comment"],
      ["tests/suite/selfhost.js", "a message"],
    ]
    const namesReference = [
      ["docs/check-links.mjs", "lint's link check"],
      ["scripts/gen-reference.mjs", "the generator, whose --check lint runs"],
      ["scripts/language-pages.mjs", "the generator's language half"],
      ["scalar.config.json", "the site's routes, which the generator writes"],
      ["scripts/sync-main.mjs", "the paths a merge regenerates"],
      ["tests/suite/sync-main.js", "a fixture's file"],
      ["tests/ci-scope/related.js", "a fixture's file"],
      ["scripts/pr-block/tests.mjs", "the generated files a pull request's block names"],
      ["tests/claims/pr-block.test.mjs", "a fixture's file"],
    ]
    // The one file that names a plan while no section opens any: its plans are a fixture's.
    const namesPlans = ["tests/ci-scope/related.js"]
    const GUIDE_NAME = /\.claude\/([\w-]+|\*+(\/\*)?)\.md\b|readdirSync\([^)]*["'`]\.claude["'`]\s*\)/
    const REFERENCE_NAME =
      /docs\/reference(?!\/diagnostics)\b|["'`]docs["'`],\s*["'`]reference["'`](?!,\s*["'`]diagnostics)/
    const PLAN_NAME = /\.claude[\\/"', ]+plans|["']plans["']|\.claude\/\*\*/
    const guideNamers = new Set()
    const referenceNamers = new Set()
    const planNamers = new Set()
    const CARD = "docs/AI.md"
    const cardNamers = new Set()
    const unopened = []
    const staleMentions = mentions.filter(([f]) => !codeFiles.includes(f)).map(([f]) => f)
    const listings = []
    const usedNotReads = new Set()
    for (const f of codeFiles) {
      const text = codeIn(f)
      if (GUIDE_NAME.test(text)) {
        guideNamers.add(f)
      }
      if (REFERENCE_NAME.test(text)) {
        referenceNamers.add(f)
      }
      if (PLAN_NAME.test(text)) {
        planNamers.add(f)
      }
      if (documentsIn(text).has(CARD)) {
        cardNamers.add(f)
      }
      const code = oneSpaced(text)
      const own = mentions.filter(([file]) => file === f)
      unopened.push(...unrecordedIn(code, own).map((name) => `${f}: ${name}`))
      staleMentions.push(...own.filter((m) => isStale(code, m)).map(([, wanted]) => `${f}: ${wanted}`))
      for (const { shown, isIn } of f.startsWith("tests/link/") ? [] : listingsIn(text)) {
        const known = notReads.findIndex(
          ([file, wanted]) => (file === f || (file === "tests/run.js" && suiteNames.has(f))) && isIn(wanted)
        )
        if (known === -1) {
          listings.push(`${f}: ${shown}`)
        } else {
          usedNotReads.add(known)
        }
      }
    }
    const staleNotReads = notReads.filter((_, i) => !usedNotReads.has(i)).map(([f, t]) => `${f}: ${t}`)
    const plansOpened = tracked.some(
      (name) => name.startsWith(".claude/plans/") && ciScope.documentReaders(name, tree).length > 0
    )
    check(
      `ci-scope: a document any code file names is named by a row of tests/section-reads.json or is one of the ${mentions.length} recorded mentions, .claude/plans is named by a fixture alone until a row names a plan, and docs/ or the root is listed only as the ${notReads.length} recorded listings do`,
      codeFiles.length > 5000 &&
        documents.length > 500 &&
        ciScope.DOCUMENTS.join() === "**/*.md,docs/**/*.txt,.claude/plans/**,docs/reference/**" &&
        (plansOpened || [...planNamers].join() === namesPlans.join()) &&
        unopened.length === 0 &&
        staleMentions.length === 0 &&
        listings.length === 0 &&
        staleNotReads.length === 0,
      [
        `named, but opened by no section: ${unopened.join("; ") || "none"}`,
        `recorded mentions no longer there, or opened now: ${staleMentions.join("; ") || "none"}`,
        `names of .claude/plans: ${[...planNamers].join("; ") || "none"}`,
        `listings of docs/ or the root: ${listings.join("; ") || "none"}`,
        `recorded listings no longer there: ${staleNotReads.join("; ") || "none"}`,
        `of ${codeFiles.length} code files and ${documents.length} documents`,
      ].join("\n")
    )
    // `nish` prints where docs/AI.md is, so nearly every section asks its path and
    // few read it. Each code file that names it, and why: one more may be a read by
    // a section whose row says otherwise.
    const namesCard = [
      [".github/workflows/release.yml", "a copy into the release archive"],
      ["examples/break-web/build.mjs", "a name the page's text must not hold"],
      ["package.json", "the packed files"],
      ["scripts/gen-reference.mjs", "a link in the pages it writes"],
      ["scripts/section-reads.mjs", "the rows by hand"],
      ["src/compile.ts", "the path it prints for an agent"],
      ["tests/break-web/check.mjs", "a name the page's text must not hold"],
      ["tests/suite/cases.js", "unsafeGetSet reads it"],
      ["tests/suite/cli.js", "cliChecks looks for it at the printed path"],
      ["tests/suite/release.js", "releaseChecks compiles its examples and packs it"],
    ]
    const readsCard = ["cliChecks", "gfx", "releaseChecks", "unsafeGetSet"]
    const cardRows = Object.entries(tree.rows).filter(([, row]) => row.files?.includes(CARD))
    const cardResolved = Object.values(tree.rows).filter((row) => row.resolves?.includes(CARD)).length
    const cardRuns = on([CARD]).suite.sections
    check(
      `ci-scope: an edit to ${CARD} runs the ${readsCard.length} sections that read it, not the ${cardResolved} that ask its path, and a code file that starts to name it is looked at`,
      cardResolved > 100 &&
        cardRows
          .map(([key]) => key)
          .sort()
          .join() === readsCard.join() &&
        cardRuns.join() === readsCard.join() &&
        [...cardNamers].sort().join() === namesCard.map(([f]) => f).join(),
      `rows: ${cardRows.map(([key]) => key).join()}\nrun: ${cardRuns.join()}\nnamed by: ${[...cardNamers].sort().join()}`
    )
    const namers = (found) => [...found].sort().join()
    const rowNames = Object.values(tree.rows)
      .flatMap((row) => row.files ?? [])
      .filter((f) => /^\.claude\/([^/]*\.md|\*\*)$|^docs\/reference\//.test(f))
    check(
      "ci-scope: no code file but lint's own names a .claude/*.md guide or a docs/reference/ page outside its diagnostics, and no section's row does",
      namers(guideNamers) === namers(namesGuides.map(([f]) => f)) &&
        namers(referenceNamers) === namers(namesReference.map(([f]) => f)) &&
        ciScope.DOCUMENT_DIRS.join() === ".claude/plans/**,.claude/*.md,docs/reference/**" &&
        [...new Set(rowNames)].join() === "docs/reference/diagnostics/**",
      `guides: ${namers(guideNamers)}\nreference: ${namers(referenceNamers)}\nrows: ${[...new Set(rowNames)].join()}`
    )
    // ci.yml: a job this run does not need is never created, so each job's own
    // `if:` and `unselected`, which the gate reads, must say the same thing.
    // Every `if:` is evaluated with everything on, with each output off alone,
    // with all of them off and with none written; a job a skipped `needs` takes
    // with it counts, as on GitHub, unless its `if:` has a status function.
    const allJobIds = [
      ...ciYmlText.slice(ciYmlText.search(/^jobs:$/m)).matchAll(/^ {2}([a-z0-9-]+):$/gm),
    ].map((m) => m[1])
    const jobHead = (job) => {
      const text = ciJob(ciYmlText, job)
      const cond = /^ {4}if: (.*)$/m.exec(text)?.[1].replace(/^\$\{\{ (.*) \}\}$/, "$1") ?? "true"
      const needsText = /^ {4}needs: (.*)$/m.exec(text)?.[1] ?? ""
      return { cond, needs: needsText.match(/[a-z0-9-]+/g) ?? [] }
    }
    // The jobs that do not wait for `scope`, and `scope` itself.
    const unscoped = ["scope", "lint", "runtime-net", "ci-gate"]
    const scopedJobs = allJobIds.filter((j) => !unscoped.includes(j))
    const skippedBy = (given, results = {}, movedShards = "") => {
      const off = []
      for (const job of scopedJobs) {
        const { cond, needs } = jobHead(job)
        const js = cond
          .replace(/!cancelled\(\)/g, "true")
          .replace(/needs\.scope\.outputs\.([a-z0-9_]+)/g, (_, name) => JSON.stringify(given[name] ?? ""))
          .replace(/needs\.seeds\.outputs\.[a-z_]+/g, '"[1]"')
          .replace(/needs\.moved\.outputs\.shards/g, JSON.stringify(movedShards))
          .replace(/needs\.([a-z0-9-]+)\.result/g, (_, name) =>
            JSON.stringify(results[name] ?? (off.includes(name) ? "skipped" : "success"))
          )
        const runs = new Function(`return ${js}`)()
        if (!runs || (!cond.includes("!cancelled()") && needs.some((n) => off.includes(n)))) {
          off.push(job)
        }
      }
      return off.sort().join(" ")
    }
    const everyOutput = Object.fromEntries(
      [...lanes, "examples", "runner", "compare"].map((l) => [l, "true"])
    )
    everyOutput.shards = "[1,2,3,4,5,6,7,8,9]"
    everyOutput.draft = "false"
    everyOutput.quick = JSON.stringify(ciScope.QUICK)
    const offValue = (name) => (["shards", "quick"].includes(name) ? "[]" : "false")
    const outputSets = {
      "everything on": everyOutput,
      "no output": {},
      "everything off": Object.fromEntries(Object.keys(everyOutput).map((k) => [k, offValue(k)])),
      "the seed lanes off": {
        ...everyOutput,
        ...snakeKeys({ bootstrap: "false", nishCmp: "false", elision: "false" }),
      },
      ...Object.fromEntries(
        Object.keys(everyOutput).map((k) => [`${k} off`, { ...everyOutput, [k]: offValue(k) }])
      ),
    }
    // windows-native runs what a shard linked, so it follows a `test` that did
    // not run. `scope` never selects it without the shards, and `unselected`
    // does not excuse it: the gate stays red on that pair.
    const followsTest = ["windows-native"]
    const withFollowers = (jobs) =>
      [...new Set([...jobs, ...(jobs.includes("test") ? followsTest : [])])].sort().join(" ")
    const ifMisses = Object.entries(outputSets)
      .map(([name, out]) => [name, skippedBy(out), withFollowers(ciScope.unselected(out))])
      .filter(([, got, want]) => got !== want)
    check(
      "ci.yml: every job but lint, runtime-net and the gate skips by its own if: exactly when scope did not select it, windows-native also when test did not run, and a missing output runs it",
      ifMisses.length === 0 &&
        !ciScope.unselected(outputSets["shards off"]).includes("windows-native") &&
        skippedBy(outputSets["everything off"]) === [...scopedJobs].sort().join(" ") &&
        scopedJobs.every((j) => jobHead(j).needs.includes("scope")) &&
        !ciJob(ciYmlText, "lint").includes("needs.scope"),
      ifMisses
        .map(
          ([name, got, want]) => `${name}: ci.yml skips ${got || "none"}; unselected says ${want || "none"}`
        )
        .join("\n") || "a job does not need scope, or one that must not does"
    )
    // The quick job stands before the shards and nish-cmp and before no other
    // job: they start when it passed or had nothing to run, and only then.
    // windows-native does not wait for it, and is skipped with the shards.
    const quickFirst = ["nish-cmp", "test"]
    const waits = scopedJobs.filter((j) => jobHead(j).needs.includes("quick")).sort()
    const afterQuick = Object.fromEntries(
      ["success", "skipped", "failure", "cancelled"].map((r) => [r, skippedBy(everyOutput, { quick: r })])
    )
    const afterScope = skippedBy(everyOutput, { scope: "failure" }).split(" ")
    const redQuick = ciScope.gate(
      Object.fromEntries([
        ["scope", { result: "success", outputs: everyOutput }],
        ["quick", { result: "failure" }],
        ...withFollowers(quickFirst)
          .split(" ")
          .map((j) => [j, { result: "skipped" }]),
      ]),
      []
    )
    check(
      "ci.yml: test and nish-cmp, and no other job, wait for quick: they run when it succeeded or was skipped, and not when it or scope failed or was cancelled; windows-native is skipped with test, and the gate reports all four",
      waits.join() === quickFirst.join() &&
        afterQuick.success === "" &&
        afterQuick.skipped === "" &&
        afterQuick.failure === withFollowers(quickFirst) &&
        afterQuick.cancelled === withFollowers(quickFirst) &&
        [...quickFirst, ...followsTest].every((j) => afterScope.includes(j)) &&
        redQuick.length === 4,
      `wait for quick: ${waits.join(" ")}\nskipped after quick: ${JSON.stringify(afterQuick)}\nafter a failed scope: ${afterScope.join(" ")}\nthe gate: ${redQuick.join("; ")}`
    )
    const afterMoved = Object.fromEntries(
      ["success", "skipped", "failure", "cancelled"].map((r) => [r, skippedBy(everyOutput, { moved: r })])
    )
    // What the runner does with `moved` when a slice of the keys failed: its
    // `if:` has no status function, so it is skipped, though it was selected.
    const comparing = scopedJobs.filter((j) => jobHead(j).needs.includes("link-keys"))
    check(
      "ci.yml: test alone waits for moved, starts no shard on a comparison that failed, was cancelled or was skipped though selected, and is skipped, with windows-native, when its list leaves no shard",
      scopedJobs.filter((j) => jobHead(j).needs.includes("moved")).join() === "test" &&
        comparing.join() === "moved" &&
        !/!cancelled|always|failure/.test(jobHead("moved").cond) &&
        afterMoved.success === "" &&
        ["skipped", "failure", "cancelled"].every((r) => afterMoved[r] === withFollowers(["test"])) &&
        skippedBy({ ...everyOutput, compare: "false" }) === "link-keys moved" &&
        skippedBy(everyOutput, {}, "[]") === withFollowers(["test"]),
      `skipped after moved: ${JSON.stringify(afterMoved)}\nwait for link-keys: ${comparing.join(" ")}\nwith no shard left: ${skippedBy(everyOutput, {}, "[]")}`
    )
    // ...so nothing inside a job asks again: no runner choice and no step reads
    // a selection, only the rows of a matrix and what each shard has to run.
    const insideReads = scopedJobs.flatMap((job) =>
      ciJob(ciYmlText, job)
        .split("\n")
        .filter((l) => !/^ {4}if: /.test(l) && !l.trimStart().startsWith("#"))
        .flatMap((l) => {
          const planRead =
            {
              quick: ["quick"],
              test: ["plan", "delegate", "shards", "quick"],
              "runtime-net": ["delegate_ir"],
            }[job] ?? []
          const allowed = /^ {8}(shard|seed): \$\{\{ fromJSON\(/.test(l) ? ["rows", "shards"] : planRead
          return [...l.matchAll(/needs\.scope\.outputs\.([a-z0-9_]+)|steps\.suite\b/g)]
            .map((m) => m[1] ?? m[0])
            .filter((name) => !allowed.includes(name))
        })
        .map((name) => `${job}: ${name}`)
    )
    check(
      "ci.yml: no step, runner or service of a job reads whether scope selected it",
      insideReads.length === 0,
      insideReads.join("\n")
    )
    // What each shard has to run and which tools it needs come from the plan
    // `scope` wrote, by the shard's number, and from nowhere else.
    const planned =
      "fromJSON(needs.moved.outputs.plan || needs.scope.outputs.plan)[format('s{0}', matrix.shard)]"
    // The focused step: each filter in turn, and one that selected no check,
    // or failed one, fails the shard.
    const testSteps = ciJob(ciYmlText, "test").split(/\n {6}- /)
    const stepNamed = (name) => testSteps.find((st) => st.startsWith(`name: ${name}`)) ?? ""
    // One step fetches the NDK, in the shard the `android` section is pinned
    // to: anywhere else, that section finds no NDK and its shard is red.
    const ndkSteps = testSteps.filter((st) => st.includes("scripts/fetch-android.sh"))
    check(
      "ci.yml: the `test` job fetches the NDK in one step, in the android section's shard",
      ciScope.NEEDS.ndk.sections.includes("android") &&
        ciScope.NEEDS.ndk.shard === DEALT_SECTIONS.android.pinned &&
        ndkSteps.length === 1 &&
        ndkSteps[0].includes(`if: runner.os == 'Linux' && contains(${planned}.needs, 'ndk')\n`),
      ndkSteps.map((st) => st.split("\n")[0]).join("\n") || "no step runs scripts/fetch-android.sh"
    )
    // llvm-next.yml has no plan to read, so its installs name their shard.
    const nextJob = ciJob(fs.readFileSync(path.join(root, ".github/workflows/llvm-next.yml"), "utf8"), "test")
    const nextSteps = nextJob.split(/\n {6}- /)
    const misplaced = Object.entries({
      wine: "wine wine64",
      ndk: "scripts/fetch-android.sh",
      browser: "playwright install",
    }).filter(([need, text]) => {
      const steps = nextSteps.filter((st) => st.includes(text))
      return (
        steps.length !== 1 ||
        !steps[0].includes(`\n        if: matrix.shard == ${ciScope.NEEDS[need].shard}\n`)
      )
    })
    check(
      "llvm-next.yml: Wine, the NDK and Chromium are each installed once, in the shard that needs them",
      misplaced.length === 0,
      misplaced.map(([need]) => need).join("\n")
    )
    // A shard left out of the matrix would leave its sections unrun and the lane green.
    const { shards: wholeShards } = ciScope.planTests({ everything: "the whole suite" }, {})
    const nextMatrix = /\n {8}shard: \[([^\]]*)\]\n/.exec(nextJob)?.[1]
    const nextCounts = [...nextJob.matchAll(/--shard "\$SHARD\/(\d+)"/g)].map((m) => m[1])
    check(
      "llvm-next.yml: the matrix runs every shard of the whole suite",
      nextMatrix === wholeShards.join(", ") && nextCounts.join() === String(wholeShards.length),
      `matrix [${nextMatrix}], split by ${nextCounts.join() || "nothing"}; the suite has ${wholeShards.length}`
    )
    const focusStep = stepNamed("Test the sections that read the CI files")
    const focusDir = fs.mkdtempSync(path.join(os.tmpdir(), "ci-focus-"))
    fs.writeFileSync(
      path.join(focusDir, "npm"),
      '#!/bin/sh\nfor last; do :; done\necho "$last" >> asked\necho "$*" > args\ncase "$last" in\n  bad) echo "3 passed, 1 failed."; exit 1;;\n  none) echo "0 passed, 0 failed.";;\n  skips) echo "0 passed, 0 failed, 2 skipped.";;\n  *) echo "12 passed, 0 failed.";;\nesac\n',
      { mode: 0o755 }
    )
    const focusRun = (words, before = null, quick = "") => {
      fs.rmSync(path.join(focusDir, "asked"), { force: true })
      fs.rmSync(path.join(focusDir, "test.status"), { force: true })
      if (before !== null) {
        fs.writeFileSync(path.join(focusDir, "test.status"), `${before}\n`)
      }
      const focusRan = runStep(focusStep, {
        cwd: focusDir,
        env: {
          ...process.env,
          PATH: `${focusDir}:${process.env.PATH}`,
          WORDS: words,
          QUICK: quick,
          RUNNER_TEMP: focusDir,
        },
      })
      const focusAsked = fs.existsSync(path.join(focusDir, "asked"))
        ? fs.readFileSync(path.join(focusDir, "asked"), "utf8").trim()
        : ""
      return `${focusRan.status === 0 ? "green" : "red"} ${focusAsked.split("\n").join(" ")}`
    }
    const focusRuns = [focusRun("a b.yml c"), focusRun("a bad"), focusRun("a none"), focusRun("a skips")]
    // What the quick job ran is left to it, by the flag before the filter.
    // With no quick job, no flag.
    const leftToQuick = [
      ["a", "ciScope,licences"],
      ["a", ""],
    ].map(([words, quick]) => {
      const verdict = focusRun(words, null, quick)
      return `${verdict}: ${fs.readFileSync(path.join(focusDir, "args"), "utf8").trim()}`
    })
    // Beside the Test step's lists, the summary is still told how those ended.
    const statuses = [
      ["a", null],
      ["a", "npm=0 tee=0"],
      ["a", "npm=1 tee=2"],
      ["a bad", "npm=0 tee=0"],
    ].map(([words, before]) => {
      const verdict = focusRun(words, before)
      return `${verdict.split(" ")[0]} ${fs.readFileSync(path.join(focusDir, "test.status"), "utf8").trim()}`
    })
    fs.rmSync(focusDir, { recursive: true, force: true })
    check(
      "ci.yml: the filters' step runs every filter it is given and is red when one fails or selects no check, and it and the Test step each run when their shard's plan has work for them",
      focusRuns[0] === "green a b.yml c" &&
        focusRuns[1] === "red a bad" &&
        focusRuns[2] === "red a none" &&
        focusRuns[3] === "red a skips" &&
        focusStep.includes(
          `\n        if: \${{ (success() || steps.lists.outcome == 'failure') && ${planned}.words != '' }}\n`
        ) &&
        focusStep.includes(`\n          WORDS: \${{ ${planned}.words }}\n`) &&
        stepNamed("Test\n").includes(`\n        id: lists\n        if: ${planned}.args != ''\n`) &&
        stepNamed("Test\n").includes(`\n          ARGS: \${{ ${planned}.args }}\n`),
      JSON.stringify(focusRuns)
    )
    check(
      "ci.yml: the filters' step keeps a red Test step's exit status for the summary, and adds its own to a green one's",
      statuses.join(" | ") === "green npm=0 tee=0 | green npm=0 tee=0 | green npm=1 tee=2 | red npm=1 tee=0",
      statuses.join(" | ")
    )
    check(
      "ci.yml: the Test step delegates what scope wrote, and the filters' step only the sections the quick job ran",
      stepNamed("Test\n").includes("\n          DELEGATE: ${{ needs.scope.outputs.delegate }}\n") &&
        stepNamed("Test\n").includes('"${delegate[@]}"') &&
        focusStep.includes("\n          QUICK: ${{ join(fromJSON(needs.scope.outputs.quick), ',') }}\n") &&
        !/DELEGATE|--delegate-(?!quick=)|outputs\.delegate/.test(focusStep.replace(/^ *#.*$/gm, "")) &&
        leftToQuick[0] ===
          "green a: test -- --seed build/seed/bin/nish --delegate-quick=ciScope,licences a" &&
        leftToQuick[1] === "green a: test -- --seed build/seed/bin/nish a",
      `${leftToQuick.join("\n")}\n${focusStep}`
    )
    check(
      "ci.yml: the first shard that runs saves the compiler, whichever it is",
      stepNamed("The compiler under test").includes(
        "\n          save: ${{ matrix.shard == fromJSON(needs.moved.outputs.shards || needs.scope.outputs.shards)[0] }}\n"
      ),
      stepNamed("The compiler under test")
    )
    // What `scope` writes for the shards and `examples`: a plans-only list runs
    // the two sections that read the plans, one of them in `quick`, the suite's
    // harness runs the suite, and CI's own files run FOCUS on shard 1.
    // release.yml calls ci.yml under its own events and release-lock.mjs
    // dispatches it, and each of those runs everything whatever changed.
    const scopeDir = fs.mkdtempSync(path.join(os.tmpdir(), "ci-scope-"))
    /** Runs `ci-scope.mjs` in a directory of its own, so several can run at once. */
    const runScope = async (files, env, node = []) => {
      const dir = fs.mkdtempSync(path.join(scopeDir, "run-"))
      const list = path.join(dir, "files.txt")
      const output = path.join(dir, "output.txt")
      fs.writeFileSync(list, files.join("\n"))
      fs.writeFileSync(output, "")
      const scopeRan = await spawnAsync(
        process.execPath,
        [
          ...node,
          path.join(root, "scripts", "ci-scope.mjs"),
          ...(node.length === 0 ? ["--files", list] : []),
        ],
        {
          encoding: "utf8",
          timeout: 60000,
          env: {
            ...process.env,
            GITHUB_EVENT_NAME: "pull_request",
            GITHUB_HEAD_REF: "",
            NISH_CI_SCOPE: "",
            GITHUB_STEP_SUMMARY: "",
            // Not the payload of the run this suite is in, which may be a draft's.
            GITHUB_EVENT_PATH: "",
            ...env,
            GITHUB_OUTPUT: output,
          },
        }
      )
      return { ran: scopeRan, lines: fs.readFileSync(output, "utf8").split("\n").filter(Boolean) }
    }
    // Each shard's part of the plan, as `args / words / needs`.
    const partsOf = (text) =>
      Object.entries(JSON.parse(text))
        .map(([key, s]) => `${key}: ${[s.args, s.words, s.needs.join()].join(" / ")}`)
        .join("; ")
    const suiteOf = async (files, event) => {
      const { ran: eventRan, lines } = await runScope(files, { GITHUB_EVENT_NAME: event, PR_LABELS: "[]" })
      const outputs = Object.fromEntries(
        lines.map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)])
      )
      const { shards, plan: parts, examples } = outputs
      return {
        said: `${eventRan.status} ${shards} ${examples} ${partsOf(parts)}`.trim(),
        quick: outputs.quick,
        off: ciScope.unselected(outputs),
        rows: outputs.rows,
      }
    }
    const releaseYml = fs.readFileSync(path.join(root, ".github", "workflows", "release.yml"), "utf8")
    const releaseOn = /^on:\n((?: .*\n|\n)+)/m.exec(releaseYml)?.[1] ?? ""
    const releaseEvents = [
      ...new Set([...[...releaseOn.matchAll(/^ {2}([a-z_]+):/gm)].map((m) => m[1]), "workflow_dispatch"]),
    ]
    const plan = [".claude/plans/a.plan.md"]
    const nine = `0 [1,2,3,4,5,6,7,8,9] true ${Array.from(
      { length: 9 },
      (_, i) => `s${i + 1}: --shard ${i + 1}/9 /  / ${needsOfShard(i + 1).join()}`
    ).join("; ")}`.trim()
    const [plansRun, harnessRun, ciRun, ...eventRuns] = await pool(
      [
        [plan, "pull_request"],
        [["tests/suite/harness.js"], "pull_request"],
        [["package.json"], "pull_request"],
        ...releaseEvents.map((event) => [plan, event]),
      ],
      defaultJobs(),
      ([files, event]) => suiteOf(files, event)
    )
    const written = {
      plans: `${plansRun.quick} ${plansRun.said}`,
      harness: harnessRun.said,
      ci: ciRun.said,
    }
    const releaseRuns = Object.fromEntries(releaseEvents.map((event, i) => [event, eventRuns[i]]))
    check(
      "ci-scope: scope gives the two sections that read the plans to the quick job and shard 1 for a plans-only pull request, writes nine and examples for the suite's harness, and shard 1 with the FOCUS filters for CI's own files",
      written.plans === '["diagnostics"] 0 [1] false s1: --sections codeReservations /  /' &&
        written.harness === nine &&
        written.ci === `0 [1] false s1:  / ${ciScope.FOCUS.join(" ")} /`,
      JSON.stringify(written)
    )
    // The step as CI runs it, which asks the API for the pull request's files:
    // answered here by a stand-in, with a path that no rule knows.
    const stubbedApi = `data:text/javascript,${encodeURIComponent(`globalThis.fetch = async (url) => ({
      ok: true,
      status: 200,
      json: async () => (url.includes("/pulls/7/files?") ? [{ filename: "no-such-area/x.txt", status: "modified" }] : []),
      headers: new Headers(),
    })`)}`
    const asApi = await runScope(
      [],
      { GITHUB_REPOSITORY: "o/r", GITHUB_TOKEN: "t", PR_NUMBER: "7", PR_LABELS: "[]" },
      ["--import", stubbedApi]
    )
    const askedOf = (name) =>
      asApi.lines.find((l) => l.startsWith(`${name}=`))?.slice(name.length + 1) ?? "{}"
    const askedSaid = `${asApi.ran.status} ${askedOf("shards")} ${askedOf("examples")} ${partsOf(askedOf("plan"))}`
    check(
      "ci-scope: the scope step reads a pull request's files from the API, and nine shards run the suite for one no rule knows",
      askedSaid.trim() === nine && asApi.ran.stdout.includes("no-such-area/x.txt"),
      `${askedSaid}\n${asApi.ran.stdout}${asApi.ran.stderr}`
    )
    // `--files` names no ci.yml job, so every lane is selected and the suite is
    // still the FOCUS filters: no shard builds what windows-native runs, and
    // `runner` waits for a run of everything.
    const ciYmlRun = (await suiteOf([".github/workflows/ci.yml"], "pull_request")).off.sort().join(" ")
    check(
      "ci-scope: a change that selects the windows lane but only the FOCUS filters does not select windows-native or runner",
      ciYmlRun === "link-keys moved runner windows-native",
      ciYmlRun
    )
    // `link-keys` and `moved` among them would only find programs to leave out.
    check(
      "ci-scope: the events release.yml calls ci.yml under and the one release-lock.mjs dispatches select every job and row but link-keys and moved",
      releaseEvents.includes("push") &&
        Object.values(releaseRuns).every(
          (r) => r.said === nine && [...r.off].sort().join() === "link-keys,moved" && r.rows === "all"
        ),
      JSON.stringify(releaseRuns)
    )

    const unknownPath = on(["somewhere/new.txt"])
    check(
      "ci-scope: a path on no lane's allowlist of unread paths runs every pull request lane",
      prLanes.every((l) => unknownPath.lanes[l] === true),
      JSON.stringify(unknownPath)
    )

    const ok = { result: "success" }
    const skippedJob = { result: "skipped" }
    const scoped = (given) => ({ result: "success", outputs: { draft: "false", ...given } })
    const scopedReady = scoped({})
    check(
      "ci-scope: the gate passes only when every job succeeded or was skipped by its own if:",
      ciScope.gate({ scope: scopedReady, a: ok, b: skippedJob }, ["b"]).length === 0 &&
        ciScope.gate({ scope: scopedReady, a: ok, b: skippedJob }, []).length === 1 &&
        ciScope.gate({ scope: scopedReady, a: { result: "failure" } }, []).length === 1 &&
        ciScope.gate({ scope: scopedReady, a: { result: "cancelled" } }, ["a"]).length === 1 &&
        ciScope.gate({ scope: scopedReady, a: {} }, []).length === 1 &&
        ciScope.gate({}, []).length === 1 &&
        ciScope.gate(null, []).length === 1,
      "a gate verdict differs"
    )
    const gateCases = {
      "an unselected job skipped": [{ scope: scoped({ gfx: "false" }), gfx: skippedJob }, ""],
      "a selected job skipped": [
        { scope: scoped({ gfx: "true" }), gfx: skippedJob },
        "gfx: skipped, but this run selected it",
      ],
      "an unselected job that ran": [
        { scope: scoped({ gfx: "false" }), gfx: ok },
        "gfx: success, but this run did not select it",
      ],
      "no shard selected": [{ scope: scoped({ shards: "[]" }), test: skippedJob }, ""],
      "one shard selected and none created": [
        { scope: scoped({ shards: "[1]" }), test: skippedJob },
        "test: skipped, but this run selected it",
      ],
      "no quick section selected": [{ scope: scoped({ quick: "[]" }), quick: skippedJob }, ""],
      "quick selected and passed": [{ scope: scoped({ quick: '["performance"]' }), quick: ok }, ""],
      "quick selected and skipped": [
        { scope: scoped({ quick: '["performance"]' }), quick: skippedJob },
        "quick: skipped, but this run selected it",
      ],
      "quick failed, the shards skipped after it": [
        {
          scope: scoped({ quick: '["performance"]', shards: "[1]" }),
          quick: { result: "failure" },
          test: skippedJob,
        },
        "quick: failure; test: skipped, but this run selected it",
      ],
      "quick cancelled": [
        { scope: scoped({ quick: '["performance"]' }), quick: { result: "cancelled" } },
        "quick: cancelled",
      ],
      "quick failed with nothing selected": [
        { scope: scoped({ quick: "[]" }), quick: { result: "failure" } },
        "quick: failure, but this run did not select it",
      ],
      "every program matched the base's and nothing else was chosen": [
        {
          scope: scoped({ compare: "true", shards: "[1]" }),
          moved: { result: "success", outputs: { shards: "[]" } },
          test: skippedJob,
        },
        "",
      ],
      "no list of moved programs, and no shard": [
        {
          scope: scoped({ compare: "true", shards: "[1]" }),
          moved: { result: "success", outputs: { shards: "" } },
          test: skippedJob,
        },
        `moved: success, and ${ciScope.NOT_COMPARED}; test: skipped, but this run selected it`,
      ],
      "a slice of the keys failed, so nothing was compared": [
        {
          scope: scoped({ compare: "true", shards: "[1]" }),
          "link-keys": { result: "failure" },
          moved: skippedJob,
          test: skippedJob,
        },
        `link-keys: failure; moved: skipped, and ${ciScope.NOT_COMPARED}; test: skipped, but this run selected it`,
      ],
      // The shards `scope` chose, green: what the gate let through before.
      "the comparison failed and the shards ran all the same": [
        { scope: scoped({ compare: "true", shards: "[1]" }), moved: { result: "failure" }, test: ok },
        `moved: failure, and ${ciScope.NOT_COMPARED}`,
      ],
      "nothing to compare, the comparison skipped": [
        { scope: scoped({ compare: "false" }), "link-keys": skippedJob, moved: skippedJob },
        "",
      ],
      "nothing to compare, the comparison run": [
        { scope: scoped({ compare: "false" }), moved: ok },
        "moved: success, but this run did not select it",
      ],
      "a comparison skipped though selected": [
        { scope: scoped({ compare: "true" }), moved: skippedJob },
        `moved: skipped, and ${ciScope.NOT_COMPARED}`,
      ],
      "outputs missing": [
        { scope: ok, test: skippedJob },
        "test: skipped, but this run selected it; scope: it did not say whether this is a draft",
      ],
      "scope failed": [
        { scope: { result: "failure" }, test: skippedJob, gfx: skippedJob },
        "scope: failure, so what this run needed is unknown",
      ],
      "scope skipped": [
        { scope: skippedJob, test: skippedJob },
        "scope: skipped, so what this run needed is unknown",
      ],
      "scope missing": [{ test: ok }, "scope: no result, so what this run needed is unknown"],
    }
    const gateMisses = Object.entries(gateCases)
      .map(([name, [needs, want]]) => [name, ciScope.gate(needs, []).join("; "), want])
      .filter(([, got, want]) => got !== want)
    check(
      "ci-scope: the gate fails when a job scope selected was skipped, when one it did not select ran, and when scope did not succeed",
      gateMisses.length === 0,
      gateMisses
        .map(([name, got, want]) => `${name}: ${got || "passed"}, want ${want || "a pass"}`)
        .join("\n")
    )

    // A draft (docs/wp10-ci.md, "A draft runs the cheap jobs"): the `quick`
    // sections its ready run would have, and none of the jobs `scope` can turn off.
    const draftChanges = {
      "a docs page": ["docs/x.md"],
      "the compiler": ["src/main.ts"],
      "the workflow": [".github/workflows/ci.yml"],
      "a path no rule knows": ["somewhere/new.txt"],
      "a deleted file": [{ path: "docs/x.md", status: "removed" }],
    }
    const quickOf = (r) => ciScope.planTests(r.suite, r.lanes).quick.join()
    const draftMisses = Object.entries(draftChanges)
      .map(([name, files]) => {
        const r = on(files, { draft: true })
        const { shards } = ciScope.planTests(r.suite, r.lanes)
        const costs = [...lanes.filter((l) => r.lanes[l] !== false), ...shards]
        const others = [r.runner, r.compare, r.suite.examples].some((v) => v !== false)
        const sameQuick = quickOf(r) === quickOf(on(files))
        return [name, r.draft === true && costs.length === 0 && !others && sameQuick, quickOf(r)]
      })
      .filter(([, held]) => !held)
    check(
      "ci-scope: a draft runs the quick sections its ready run would, and no lane, test shard, examples, runner or comparison",
      draftMisses.length === 0 && quickOf(on(["src/main.ts"], { draft: true })) !== "",
      draftMisses.map(([name, , quick]) => `${name}: quick ${quick || "none"}`).join("\n")
    )
    // What runs everything wins over a draft: the Release PR most of all.
    const overDraft = {
      "the ci:full label": { labels: ["ci:full"] },
      "NISH_CI_SCOPE=full": { mode: "full" },
      "the Release PR": { head: "release/next" },
      "a dispatched run": { event: "workflow_dispatch" },
      "the tag's run": { event: "push" },
      "a draft field that is not true": { draft: "true" },
      "no draft field": { draft: undefined },
    }
    const overMisses = Object.entries(overDraft).filter(([, extra]) => {
      const got = on(["docs/x.md"], { draft: true, ...extra })
      const want = on(["docs/x.md"], { ...extra, draft: false })
      return got.draft !== false || JSON.stringify(got) !== JSON.stringify(want)
    })
    check(
      "ci-scope: ci:full, NISH_CI_SCOPE=full, the Release PR and every event but a pull request's run what they do on a ready one, draft or not",
      overMisses.length === 0,
      `a draft changed: ${overMisses.map(([name]) => name).join("; ")}`
    )
    // The step as CI runs it. A re-run has the event of the first run, so the
    // API is asked too; either one saying ready, or an answer it cannot read,
    // runs what a ready pull request does.
    const eventOf = (pullRequest) => {
      const file = path.join(fs.mkdtempSync(path.join(scopeDir, "event-")), "event.json")
      fs.writeFileSync(file, JSON.stringify(snakeKeys({ pullRequest: { number: 7, ...pullRequest } })))
      return file
    }
    const draftRun = async ({ event, live, label = "", head = "" }) => {
      const answers = `data:text/javascript,${encodeURIComponent(`globalThis.fetch = async (url) => {
        const live = ${JSON.stringify(live ?? null)}
        const isPull = url.endsWith("/pulls/7")
        return {
          ok: !isPull || live !== null,
          status: isPull && live === null ? 502 : 200,
          json: async () =>
            isPull ? live
              : url.includes("/pulls/7/files?") ? [{ filename: "src/main.ts", status: "modified" }]
              : url.includes("/labels") ? ${JSON.stringify(label ? [{ name: label }] : [])}
              : [],
          headers: new Headers(),
        }
      }`)}`
      const got = await runScope(
        [],
        {
          GITHUB_REPOSITORY: "o/r",
          GITHUB_TOKEN: "t",
          PR_NUMBER: "7",
          PR_LABELS: "[]",
          GITHUB_HEAD_REF: head,
          GITHUB_EVENT_PATH: eventOf(event),
        },
        ["--import", answers]
      )
      const value = (name) => got.lines.find((l) => l.startsWith(`${name}=`))?.slice(name.length + 1)
      return `${got.ran.status} draft=${value("draft")} shards=${value("shards") === "[]" ? "none" : "some"} runner=${value("runner")}`
    }
    const asDraft = "0 draft=true shards=none runner=false"
    const asReady = "0 draft=false shards=some runner=false"
    const asEverything = "0 draft=false shards=some runner=true"
    const draftRuns = {
      "a draft, or a push to one": [{ event: { draft: true }, live: { draft: true } }, asDraft],
      "a draft's run, run again once it is ready": [
        { event: { draft: true }, live: { draft: false } },
        asReady,
      ],
      "made ready, and the API has not heard yet": [
        { event: { draft: false }, live: { draft: true } },
        asReady,
      ],
      "a ready pull request": [{ event: { draft: false }, live: { draft: false } }, asReady],
      "an event that does not say": [{ event: {}, live: { draft: true } }, asReady],
      "an API answer that does not say": [{ event: { draft: true }, live: {} }, asReady],
      "an API that fails": [{ event: { draft: true } }, "0 draft=false shards=some runner=false"],
      "ci:full added to a draft": [
        { event: { draft: true }, live: { draft: true }, label: "ci:full" },
        asEverything,
      ],
      "the Release PR as a draft": [
        { event: { draft: true }, live: { draft: true }, head: "release/next" },
        asEverything,
      ],
    }
    // The suite's own calls pass `--files`, and CI runs the suite on drafts too.
    const listed = await runScope(["src/main.ts"], {
      PR_LABELS: "[]",
      GITHUB_EVENT_PATH: eventOf({ draft: true }),
    })
    const draftSaid = await pool(Object.values(draftRuns), defaultJobs(), ([given]) => draftRun(given))
    const draftRunMisses = [
      ...Object.entries(draftRuns).map(([name, [, want]], i) => [name, draftSaid[i], want]),
      [
        "a list given by hand in a draft's run",
        listed.lines.find((l) => l.startsWith("draft=")) ?? "no draft output",
        "draft=false",
      ],
      [
        "isDraft of a ready event and a draft pull request",
        String(ciScope.isDraft({ draft: false }, { draft: true })),
        "false",
      ],
    ].filter(([, got, want]) => got !== want)
    check(
      "ci-scope: a run is a draft's only when its event and the API both say so, and ci:full or the Release PR runs everything all the same",
      draftRunMisses.length === 0,
      draftRunMisses.map(([name, got, want]) => `${name}: ${got}\n  want ${want}`).join("\n")
    )
    // Every way a draft's run can end leaves a gate that is red: GitHub takes a
    // green or skipped one for the ready pull request's, whose head it is.
    const draftOff = scoped({ ...outputSets["everything off"], quick: '["performance"]', draft: "true" })
    const draftNeeds = (over = {}) => ({
      scope: draftOff,
      ...Object.fromEntries(scopedJobs.map((j) => [j, skippedJob])),
      quick: ok,
      lint: ok,
      ...over,
    })
    const draftEnds = {
      "every cheap job green": [draftNeeds(), ciScope.DRAFT_GATE],
      "lint failed": [draftNeeds({ lint: { result: "failure" } }), `lint: failure; ${ciScope.DRAFT_GATE}`],
      "quick cancelled": [
        draftNeeds({ quick: { result: "cancelled" } }),
        `quick: cancelled; ${ciScope.DRAFT_GATE}`,
      ],
      "a shard that ran": [
        draftNeeds({ test: ok }),
        `test: success, but this run did not select it; ${ciScope.DRAFT_GATE}`,
      ],
      "the same jobs and no word on the draft": [
        draftNeeds({ scope: { ...draftOff, outputs: { ...draftOff.outputs, draft: undefined } } }),
        "scope: it did not say whether this is a draft",
      ],
    }
    const draftEndMisses = Object.entries(draftEnds)
      .map(([name, [needs, want]]) => [name, ciScope.gate(needs, []).join("; "), want])
      .filter(([, got, want]) => got !== want)
    const draftSkips = skippedBy(draftOff.outputs)
    check(
      "ci-scope: the gate of a draft's run is red however its jobs ended, names what failed first, and is red when scope did not say whether it is a draft; ci.yml runs quick and no other job scope selects",
      draftEndMisses.length === 0 &&
        draftSkips ===
          scopedJobs
            .filter((j) => j !== "quick")
            .sort()
            .join(" "),
      `${draftEndMisses.map(([name, got, want]) => `${name}: ${got || "passed"}, want ${want}`).join("\n")}\nskipped: ${draftSkips}`
    )
    const runGate = (needs) =>
      spawnSync(process.execPath, [path.join(root, "scripts", "ci-scope.mjs"), "--gate"], {
        encoding: "utf8",
        timeout: 60000,
        env: {
          ...process.env,
          GITHUB_REPOSITORY: "o/r",
          GITHUB_REF: "refs/pull/7/merge",
          GITHUB_STEP_SUMMARY: "",
          EXPECT_SKIP: "[]",
          NEEDS: JSON.stringify(needs),
        },
      })
    const greenDraft = runGate(draftNeeds())
    const redDraft = runGate(draftNeeds({ lint: { result: "failure" } }))
    const makeReady = "gh api -X POST repos/o/r/pulls/7/ccr/ready_for_review"
    check(
      "ci-scope: the gate of a draft says in an annotation that it is a draft, whether a job failed, how to make it ready and what to do when that is refused",
      greenDraft.status === 1 &&
        greenDraft.stdout.includes("::error title=This is a draft and its cheap jobs are green::") &&
        greenDraft.stdout.includes(makeReady) &&
        greenDraft.stdout.includes("ask a person to press that button. The ci:full label") &&
        !greenDraft.stdout.includes("FAILED") &&
        redDraft.status === 1 &&
        redDraft.stdout.includes(
          "::error title=This is a draft and a job failed::first fix lint: failure."
        ) &&
        redDraft.stdout.includes("ci-gate: FAILED"),
      `${greenDraft.status}: ${greenDraft.stdout}${greenDraft.stderr}\n${redDraft.status}: ${redDraft.stdout}`
    )
    // The run that can merge starts because `ready_for_review` is listed: a
    // bare `pull_request:` leaves it out. The gate must run on every one of
    // them, and under its own name on a draft too.
    const prTypes = /^ {2}pull_request:\n {4}types: \[(.*)\]$/m.exec(ciYmlText)?.[1] ?? ""
    const gateHead = ciJob(ciYmlText, "ci-gate").split("\n    steps:")[0]
    check(
      "ci.yml: a pull request that is opened, pushed to, reopened or made ready starts a run, no other type does, and its gate always runs and does not go by the draft state",
      prTypes === "opened, synchronize, reopened, ready_for_review" &&
        /^ {4}if: always\(\)$/m.test(gateHead) &&
        !/draft/.test(gateHead),
      `types: ${prTypes || "(none)"}`
    )

    // ci.yml and the module name the same lanes, and the gate waits for every
    // other job: a job left out of its `needs` could fail under a green gate.
    const scopeJob = ciJob(ciYmlText, "scope")
    const gateJob = ciJob(ciYmlText, "ci-gate")
    const outputs = [...scopeJob.matchAll(/^ {6}([a-z0-9_]+): \$\{\{ steps\.scope\.outputs\.\1 \}\}$/gm)].map(
      (m) => m[1]
    )
    const read = [
      ...new Set([...ciYmlText.matchAll(/needs\.scope\.outputs\.([a-z0-9_]+)/g)].map((m) => m[1])),
    ]
    const jobIds = allJobIds.filter((j) => j !== "ci-gate")
    const gateNeeds = [
      ...(/^ {4}needs:\n((?: {6}- [a-z0-9-]+\n)+)/m.exec(gateJob)?.[1] ?? "").matchAll(/- ([a-z0-9-]+)/g),
    ].map((m) => m[1])
    // What `scope` writes besides a lane, and `why`, which no job reads.
    const notLanes =
      "rows quick compare sample unkeyed shards plan delegate delegate_ir examples runner draft".split(" ")
    const ungated = jobIds.filter((j) => !gateNeeds.includes(j))
    check(
      "ci-scope: the scope job outputs every lane, rows, quick, compare, sample, unkeyed, shards, plan, delegate, delegate_ir, examples, runner and draft, ci.yml reads no other, and ci-gate needs every job",
      [...lanes, ...notLanes].every((l) => outputs.includes(l)) &&
        outputs.length === lanes.length + notLanes.length &&
        read.every((u) => outputs.includes(u)) &&
        jobIds.length > 0 &&
        ungated.length === 0 &&
        /^ {4}if: always\(\)$/m.test(gateJob),
      `outputs: ${outputs.join(" ")}\nread: ${read.join(" ")}\njobs not in ci-gate's needs: ${ungated.join(" ")}`
    )

    // The backtest charges a failed job to the lane whose ci.yml `name:` it
    // matches exactly, so each lane's `names` must be its jobs' templates.
    const yamlName = (id) => {
      const job = ciJob(ciYmlText, id)
      return /^ {4}name: (.*)$/m.exec(job)?.[1] ?? (job === "" ? null : id)
    }
    const nameDrift = ciScope.LANES.filter(
      (l) => l.names.length !== l.jobs.length || l.jobs.some((id, i) => yamlName(id) !== l.names[i])
    ).map((l) => `${l.name}: ${l.names.join(", ")} vs ${l.jobs.map(yamlName).join(", ")}`)
    const asRun = (name) => name.replace(/\$\{\{.*?\}\}/g, "x86_64-linux")
    const misMapped = [
      ...ciScope.LANES.flatMap((l) => l.names.map((n) => [asRun(n), l.name])),
      ["nish-cmp elision (aarch64-linux)", "elision"],
      ["nish-cmp (aarch64-linux)", "nish_cmp"],
      ["the NEON path agrees (aarch64-linux)", "simd"],
      ["SHA-256 on Apple silicon (macos-latest)", "sha256_macos"],
      ["credentials in the macOS Keychain (macos-latest)", "macos_keychain"],
      ["test (ubuntu-latest, shard 1/9)", null],
      ["lint", null],
      ["the golden cases, in Nish (shard 1/3)", null],
      ["nish-cmp", null],
    ].filter(([display, lane]) => (ciScope.laneOf(display)?.name ?? null) !== lane)
    check(
      "ci-scope: every lane's names are its jobs' ci.yml name: templates, and a job's display name maps to its lane alone",
      nameDrift.length === 0 && misMapped.length === 0,
      `names that differ from ci.yml: ${nameDrift.join("; ") || "none"}\nmis-mapped: ${JSON.stringify(misMapped)}`
    )

    // The file list: a short page ends it; a 30th full page means the API cut
    // it off, which runs everything.
    const pages = (sizes) => {
      const askedUrls = []
      const get = (url) => {
        const page = Number(new URL(url).searchParams.get("page"))
        askedUrls.push(page)
        const n = sizes[page - 1] ?? 0
        return Promise.resolve({
          ok: true,
          json: async () =>
            Array.from({ length: n }, (_, i) => ({ filename: `docs/${page}-${i}.md`, status: "modified" })),
        })
      }
      return ciScope.fetchFiles("o/r", "1", "t", get).then((r) => ({ ...r, asked: askedUrls }))
    }
    const [thirty, short, failed] = await Promise.all([
      pages(Array(30).fill(100)),
      pages([100, 100, 7]),
      ciScope
        .fetchFiles("o/r", "1", "t", async () => ({ ok: false, status: 502 }))
        .then(
          () => "resolved",
          (e) => e.message
        ),
    ])
    check(
      "ci-scope: 30 full pages of changed files is a truncated list, a short page ends it, and an HTTP error throws",
      thirty.truncated === true &&
        thirty.asked.length === 30 &&
        everything(
          on(
            thirty.files.map((f) => f.path),
            { truncated: thirty.truncated }
          )
        ) &&
        short.truncated === false &&
        short.files.length === 207 &&
        short.asked.join() === "1,2,3" &&
        /502/.test(failed),
      JSON.stringify({
        thirty: [thirty.truncated, thirty.asked.length],
        short: [short.truncated, short.files.length],
        failed,
      })
    )

    // The command line: labels it cannot parse count as `ci:full`, and the
    // reason written to GITHUB_OUTPUT stays on one line whatever a path holds.
    const [badLabels, goodLabels, carriage] = await pool(
      [
        ["docs/x.md", "[not json"],
        ["docs/x.md", "[]"],
        [".github/a\rb.yml", "[]"],
      ],
      defaultJobs(),
      ([file, labels]) => runScope([file], { PR_LABELS: labels })
    )
    const laneLines = (lines) => lines.filter((l) => !["why", ...notLanes].includes(l.split("=")[0]))
    const rowsOf = (run) => run.lines.find((l) => l.startsWith("rows="))
    check(
      "ci-scope: unparseable PR_LABELS runs every lane and row, and the why= output is one line even for a path with a carriage return",
      badLabels.ran.status === 0 &&
        laneLines(badLabels.lines).length === lanes.length &&
        laneLines(badLabels.lines).every((l) => l.endsWith("=true")) &&
        rowsOf(badLabels) === "rows=all" &&
        goodLabels.ran.status === 0 &&
        laneLines(goodLabels.lines).every((l) => l.endsWith("=false")) &&
        rowsOf(goodLabels) === "rows=native" &&
        carriage.ran.status === 0 &&
        carriage.lines.length === lanes.length + notLanes.length + 1 &&
        carriage.lines.every((l) => !l.includes("\r")) &&
        carriage.lines.every(
          (l) =>
            l.startsWith("why=") ||
            /^(rows=(all|native)|quick=\[[\w",]*\]|shards=\[[\d,]*\]|plan=\{.*\}|delegate=[a-zA-Z=, -]*|delegate_ir=(--delegate-ir-checks)?|[a-z0-9_]+=(true|false))$/.test(
              l
            )
        ),
      JSON.stringify({
        badLabels: badLabels.lines,
        goodLabels: goodLabels.lines,
        carriage: carriage.lines,
        err: carriage.ran.stderr,
      })
    )
    // The `runner` job is the suite's corpus again, so only a run of everything
    // takes it: not a pull request's, even one whose every lane is on.
    const runnerRuns = {
      "ci:full": ["docs/x.md", { PR_LABELS: '["ci:full"]' }],
      "NISH_CI_SCOPE=full": ["docs/x.md", { PR_LABELS: "[]", NISH_CI_SCOPE: "full" }],
      "the Release PR": ["docs/x.md", { PR_LABELS: "[]", GITHUB_HEAD_REF: "release/next" }],
      "a dispatched run": ["docs/x.md", { PR_LABELS: "[]", GITHUB_EVENT_NAME: "workflow_dispatch" }],
      "the tag's run": ["docs/x.md", { PR_LABELS: "[]", GITHUB_EVENT_NAME: "push" }],
      "no label": ["docs/x.md", { PR_LABELS: "[]" }],
      "another label": ["src/main.ts", { PR_LABELS: '["ci:interop"]' }],
      "the runner itself": ["tests/nish/run.ts", { PR_LABELS: "[]" }],
      "every lane on": ["somewhere/new.txt", { PR_LABELS: "[]" }],
    }
    const runnerLines = await pool(
      Object.values(runnerRuns),
      defaultJobs(),
      async ([file, env]) => (await runScope([file], env)).lines
    )
    const runnerOn = Object.keys(runnerRuns).filter((_, i) => runnerLines[i].includes("runner=true"))
    check(
      "ci-scope: ci:full, NISH_CI_SCOPE=full, the Release PR, a dispatched run and the tag's run select the `runner` job, and no other pull request does",
      runnerOn.join("; ") === Object.keys(runnerRuns).slice(0, 5).join("; "),
      `selected by: ${runnerOn.join("; ") || "none"}`
    )
    // WP48 S4b: the one job that decodes a based ref32 link runs on a pull
    // request that changes the formatters, the case it walks or the code that
    // lays the link out, and is deferred for one that changes only std/.
    const ref32Own = [
      "tools/lldb/ref32.py",
      "tools/gdb/ref32.py",
      "tests/cases/compact_list.ts",
      "src/codegen/target.ts",
      "src/codegen/debug.ts",
      "src/codegen/classes.ts",
      "runtime/runtime.c",
    ].filter((f) => {
      const r = on([f])
      return r.lanes.ref32_macos !== true || r.deferred.includes("ref32_macos")
    })
    const ref32Std = on(["std/json.ts"])
    check(
      "ci-scope: ref32_macos runs on a pull request that changes tools/lldb, tools/gdb or the ref32 layout, and is deferred otherwise",
      ref32Own.length === 0 &&
        ref32Std.lanes.ref32_macos === false &&
        ref32Std.deferred.includes("ref32_macos"),
      `own paths that do not run it: ${ref32Own.join(", ") || "none"}\nstd/json.ts: ${JSON.stringify(ref32Std.lanes)} deferred ${ref32Std.deferred.join()}`
    )
    // WP78 S2: linking the other macOS architecture is a release check, so a
    // pull request that changes the link itself defers it, and the same change
    // runs it with `ci:full` or on the Release PR.
    const crossFiles = [
      "scripts/build.sh",
      "src/compile.ts",
      "src/codegen/target.ts",
      "runtime/runtime-sha256.c",
      "runtime/runtime-aes.c",
      "runtime/runtime-checksum.c",
      "runtime/runtime-chacha20.c",
    ]
    const runsOnPullRequest = (lane, files) =>
      files.filter((f) => {
        const r = on([f])
        return r.lanes[lane] !== false || !r.deferred.includes(lane)
      })
    const missesRelease = (lane, files) =>
      files.filter(
        (f) => !on([f], { labels: ["ci:full"] }).lanes[lane] || !on([f], { head: "release/next" }).lanes[lane]
      )
    const crossRuns = runsOnPullRequest("cross_macos", crossFiles)
    const crossMissed = missesRelease("cross_macos", crossFiles)
    check(
      "ci-scope: cross_macos is deferred on a pull request that changes the link, its triple or a CPU kernel, and runs with ci:full and on the Release PR",
      crossRuns.length === 0 && crossMissed.length === 0,
      `run it on a pull request: ${crossRuns.join(", ") || "none"}\ndo not run it with ci:full or on the Release PR: ${crossMissed.join(", ") || "none"}`
    )
    // The Metal job is a release check too (the owner's decision on #4214): it
    // takes over 20 minutes, so a pull request leaves it whatever graphics file
    // it changes.
    const metalFiles = [
      ...gfxOwnFiles,
      "runtime/gfx/nish-gfx.c",
      "runtime/page-gpu.mjs",
      "scripts/build.sh",
      "scripts/fetch-gfx.sh",
      "tests/gfx/sprite-pixels.mjs",
    ]
    const metalRuns = runsOnPullRequest("gfx_macos", metalFiles)
    const metalMissed = missesRelease("gfx_macos", metalFiles)
    check(
      "ci-scope: gfx_macos is deferred on a pull request that changes any graphics file, and runs with ci:full and on the Release PR",
      metalRuns.length === 0 && metalMissed.length === 0,
      `run it on a pull request: ${metalRuns.join(", ") || "none"}\ndo not run it with ci:full or on the Release PR: ${metalMissed.join(", ") || "none"}`
    )
    // WP77 S2: the one job that runs nish/credential's Keychain backend.
    const keychainOwn = [
      "std/credential.ts",
      "std/crypto/base64url.ts",
      "runtime/runtime-os.c",
      "tests/link/std_credential_keychain/main.ts",
      // WP75 S2: and the one that reads the Keychain's trusted roots.
      "std/crypto/pki-roots.ts",
      "std/crypto/pki-roots-host.ts",
      "std/crypto/pki-roots-host.darwin.ts",
      "std/crypto/pki-roots-records.ts",
      "runtime/runtime-keychain.c",
      "src/checker/std-modules.ts",
      "src/codegen/target.ts",
      "src/driver/compilation.ts",
      "src/driver/run-cache.ts",
      "scripts/build.sh",
      "tests/link/crypto_pki_roots_keychain/main.ts",
    ].filter((f) => {
      const r = on([f])
      return r.lanes.macos_keychain !== true || r.deferred.includes("macos_keychain")
    })
    const keychainOther = on(["std/json.ts"])
    check(
      "ci-scope: macos_keychain runs on a pull request that changes the credential store, its encoder, the process spawn, the Keychain's roots, their link or either program, and is deferred otherwise",
      keychainOwn.length === 0 &&
        keychainOther.lanes.macos_keychain === false &&
        keychainOther.deferred.includes("macos_keychain"),
      `own paths that do not run it: ${keychainOwn.join(", ") || "none"}\nstd/json.ts: ${JSON.stringify(keychainOther.lanes)} deferred ${keychainOther.deferred.join()}`
    )
    // simd-arm64 is the one aarch64 run of std/crypto under Valgrind, so a pull request
    // that changes any std/crypto module or the check itself runs it.
    const memcheckOwn = [
      "std/crypto/p256.ts",
      "std/crypto/x25519.ts",
      "std/crypto/aes.ts",
      "tests/ct-memcheck.js",
      "tests/ct-memcheck/main.ts",
      "tests/ct-memcheck/hook.c",
    ].filter((f) => {
      const r = on([f])
      return r.lanes.simd !== true || r.deferred.includes("simd")
    })
    const memcheckOther = on(["std/json.ts"])
    check(
      "ci-scope: simd runs on a pull request that changes std/crypto or tests/ct-memcheck, and is deferred for one that changes another std/ module",
      memcheckOwn.length === 0 &&
        memcheckOther.lanes.simd === false &&
        memcheckOther.deferred.includes("simd"),
      `own paths that do not run it: ${memcheckOwn.join(", ") || "none"}\nstd/json.ts: ${JSON.stringify(memcheckOther.lanes)} deferred ${memcheckOther.deferred.join()}`
    )
    // The why= line names the lanes that are off, in LANES order, and says so
    // when none is; a full-run reason replaces both. The partial case is pinned
    // to its literal text so the names come from the test, not the output.
    const someOff = await runScope(["tests/postgres/x.sql"], { PR_LABELS: "[]" })
    const allOn = await runScope(["src/x.ts"], { PR_LABELS: "[]" })
    const whyOf = (run) => run.lines.find((l) => l.startsWith("why="))
    const unread = "no changed path is one they are for"
    const rowsWhy = "the other platforms' bootstrap, nish-cmp and nish-cmp elision rows"
    const core = ciScope.COMPILER_CORE
    const coreQuick = ciScope.QUICK.filter((key) => core.includes(key))
    const deferredWhy = `deferred: elision, bootstrap, simd, sha256_macos, postgres, gfx, gfx_macos, gfx_windows, windows, macos_keychain, ref32_macos, cross_macos, ${rowsWhy}; ${ciScope.DEFERRED}`
    check(
      "ci-scope: the why= output of a change some lanes read names exactly the lanes that are off, then what is deferred",
      someOff.ran.status === 0 &&
        whyOf(someOff) ===
          `why=lanes off: nish_cmp, elision, bootstrap, claims; ${unread}; deferred: simd, sha256_macos, gfx, gfx_macos, gfx_windows, windows, macos_keychain, ref32_macos, cross_macos, ${rowsWhy}; ${ciScope.DEFERRED}; the test shards run the whole suite: no row of tests/section-reads.json names tests/postgres/x.sql`,
      JSON.stringify(someOff.lines)
    )
    check(
      "ci-scope: the why= output of a change to an unread note names every lane as off, the rows it defers, then the suite's skip",
      whyOf(goodLabels) ===
        `why=lanes off: ${lanes.join(", ")}; ${unread}; deferred: ${rowsWhy}; ${ciScope.DEFERRED}; the test shards skip: no row of tests/section-reads.json names a changed path`,
      JSON.stringify(goodLabels.lines)
    )
    check(
      "ci-scope: the why= output of a change every lane reads names only what is deferred, then what of the compiler's core the quick job and the shards run, and a full-run reason replaces it",
      allOn.ran.status === 0 &&
        laneLines(allOn.lines).length === lanes.length &&
        laneLines(allOn.lines).every((l) =>
          l.endsWith(deferred.includes(l.split("=")[0]) ? "=false" : "=true")
        ) &&
        whyOf(allOn) ===
          `why=${deferredWhy}; the quick job runs ${coreQuick.join(", ")}; the test shards run only what reads a changed path: ${core.length - coreQuick.length} sections; ${tree.cases.size} golden cases` &&
        whyOf(badLabels) === "why=the pull request has the `ci:full` label",
      JSON.stringify({ allOn: allOn.lines, badLabels: whyOf(badLabels) })
    )

    fs.rmSync(scopeDir, { recursive: true, force: true })

    // The replay passes with no miss and excuses exactly the flakes the data
    // names: a new excuse is a change to this list, reviewed like a miss.
    const replay = spawnSync(process.execPath, [path.join(root, "scripts", "ci-scope.mjs"), "--backtest"], {
      encoding: "utf8",
    })
    const excusedFlakes = [...replay.stdout.matchAll(/^ {2}excused flake (#\d+ \S+)/gm)].map((m) => m[1])
    check(
      "ci-scope: the backtest replays at least 40 merged pull requests with no miss, excusing only #1666's fuzz-smoke, and counts what it defers",
      replay.status === 0 &&
        /^misses: 0$/m.test(replay.stdout) &&
        /^deferred to the Release PR \(a deferred lane or a left-out row failed\): \d+$/m.test(
          replay.stdout
        ) &&
        excusedFlakes.join() === "#1666 fuzz-smoke",
      `excused: ${excusedFlakes.join(", ") || "none"}\n${replay.stdout}${replay.stderr}`
    )
  }

  // A memo opened per program answers rightly and saves nothing, so only the
  // text shows it: the run opens one, at the top level, under a name nothing
  // else takes. The `verify-memo` section opens its own and is left out.
  const memoProblems = (statements) => {
    const ts = require("typescript")
    const isMemo = (node) =>
      ts.isVariableDeclaration(node) &&
      node.name.getText() === "linkVerifier" &&
      (node.parent.flags & ts.NodeFlags.Const) !== 0 &&
      statements.includes(node.parent.parent) &&
      node.initializer !== undefined &&
      ts.isCallExpression(node.initializer) &&
      node.initializer.expression.getText() === "openVerifier"
    const problems = []
    let memos = 0
    const visit = (node) => {
      if (isMemo(node)) {
        memos++
        return
      }
      if (ts.isIdentifier(node) && node.text === "openVerifier") {
        problems.push(`${placeOf(node)}: a second use of openVerifier`)
      }
      const isUse =
        ts.isPropertyAccessExpression(node.parent) &&
        node.parent.expression === node &&
        node.parent.name.text === "verify"
      if (ts.isIdentifier(node) && node.text === "linkVerifier" && !isUse) {
        problems.push(
          `${placeOf(node)}: linkVerifier is more than asked to verify, so it may be another memo`
        )
      }
      ts.forEachChild(node, visit)
    }
    for (const statement of statements) {
      const isThisSection =
        ts.isIfStatement(statement) && statement.expression.getText() === 'selects("verify-memo")'
      const isImport = ts.isImportDeclaration(statement) && !statement.getText().includes(" as ")
      if (!isThisSection && !isImport) {
        visit(statement)
      }
    }
    return memos === 1
      ? problems
      : [...problems, `${memos} top-level const linkVerifier = openVerifier(...), not one`]
  }

  // tests/verify-memo.js: the link programs' modules go through `llvm-as` and
  // `opt` once per distinct content. A shared answer that should have been a run
  // is a check that did not run, so what makes two modules one is pinned here
  // with a spawn that counts, and the real tools read the refused module.
  if (selects("verify-memo")) {
    const scratch = path.join(buildDir, "verify-memo-check")
    fs.rmSync(scratch, { recursive: true, force: true })
    const put = (rel, text) => {
      const file = path.join(scratch, rel)
      fs.mkdirSync(path.dirname(file), { recursive: true })
      fs.writeFileSync(file, text)
      return file
    }
    const good = "define i32 @f() {\n  ret i32 0\n}\n"
    const bad = good.replace("ret i32 0", "ret i64 0")
    /** Programs that each emit `module.ll`, checked side by side or in turn: what was started and what they print. */
    const verifyAll = async (dir, texts, width, run) => {
      const spawns = []
      const verifier = openVerifier({
        run: (cmd, args, opts) => {
          spawns.push([cmd, ...args].join(" "))
          return run(cmd, args, opts)
        },
        llvmAs: true,
        opt: true,
      })
      const programs = texts.map((text, i) => ({
        name: `p${i}`,
        file: put(path.join(dir, `p${i}`, "module.ll"), text),
      }))
      const checks = await pool(programs, width, async ({ name, file }) =>
        moduleChecks(name, "module.ll", await verifier.verify(file))
      )
      return { spawns, checks, programs }
    }
    const accepts = async () => ({ status: 0, stdout: "", stderr: "" })
    const labels = (n) =>
      Array.from({ length: n }, (_, i) => [
        `link/p${i}: llvm-as accepts module.ll`,
        `link/p${i}: opt -passes=verify accepts module.ll`,
      ])
    const passCount = ({ checks }, n) =>
      JSON.stringify(checks.map((c) => c.map(([label]) => label))) === JSON.stringify(labels(n)) &&
      checks.flat().every(([, ok]) => ok)

    const inTurn = await verifyAll("in-turn", [good, good], 1, accepts)
    const sideBySide = await verifyAll("side-by-side", [good, good], 2, accepts)
    check(
      "verify-memo: two programs that emit the same module start llvm-as and opt once each, in turn or side by side, and each prints both checks",
      [inTurn, sideBySide].every((r) => r.spawns.length === 2 && passCount(r, 2)),
      JSON.stringify([inTurn, sideBySide], null, 2)
    )
    const oneByte = await verifyAll("one-byte", [good, good.replace("i32 0", "i32 1")], 1, accepts)
    check(
      "verify-memo: a module one byte different, under the same file name, starts both tools again",
      oneByte.spawns.length === 4 && passCount(oneByte, 2),
      JSON.stringify(oneByte, null, 2)
    )

    // Each refusal is told by the program's own path, which only its own run prints.
    const ownRefusals = ({ checks, programs }) =>
      checks.every(
        (c, i) => c.length === 2 && c.every(([, ok, detail]) => !ok && detail.includes(programs[i].file))
      )
    const refuses = async (cmd, args) => ({
      status: 1,
      stdout: "",
      stderr: `${cmd}: ${args.at(-1)}: refused`,
    })
    const refused = [
      await verifyAll("refused", [bad, bad, bad], 1, refuses),
      await verifyAll("refused", [bad, bad, bad], 3, refuses),
    ]
    check(
      "verify-memo: a refused module is reported under every program that emits it, from that program's own copy",
      refused.every(ownRefusals),
      JSON.stringify(refused, null, 2)
    )
    const seen = new Set()
    const diesOnce = (cmd) => {
      const first = !seen.has(cmd)
      seen.add(cmd)
      return Promise.resolve({ status: first ? null : 0, stdout: "", stderr: "" })
    }
    const died = await verifyAll("died", [good, good, good], 1, diesOnce)
    check(
      "verify-memo: a tool that died is run again for the next program, and that run's success is the one kept",
      died.spawns.length === 4 &&
        JSON.stringify(died.checks.map((c) => c.map(([, ok]) => ok))) ===
          JSON.stringify([
            [false, false],
            [true, true],
            [true, true],
          ]),
      JSON.stringify(died, null, 2)
    )
    if (HAS_LLVM_AS && HAS_OPT) {
      const real = await verifyAll("real", [good, bad, good, bad], 4, spawnAsync)
      const [p0, p1, p2, p3] = real.checks
      check(
        "verify-memo: llvm-as and opt accept a sound module and refuse a broken one under each program that emits it",
        [...p0, ...p2].every(([, ok]) => ok) &&
          ownRefusals({ checks: [p1, p3], programs: [real.programs[1], real.programs[3]] }),
        JSON.stringify(real, null, 2)
      )
    } else {
      skip("verify-memo: llvm-as or opt not installed, so neither read a refused module")
    }

    const direct = runLinkProgram.toString().match(/"(llvm-as|opt)"/g) ?? []
    check(
      "verify-memo: no link program starts llvm-as or opt but through the memo",
      direct.length === 0 && runLinkProgram.toString().includes("linkVerifier.verify("),
      direct.join(", ")
    )

    const wiring = memoProblems(SUITE.statements)
    check(
      "verify-memo: the link programs of a run share one memo, opened once for all of them",
      wiring.length === 0,
      wiring.join("\n")
    )
    const memo = "const linkVerifier = openVerifier({ run })\n"
    const program = (body) =>
      `const runLinkProgram = async (name) => {\n${body}  await linkVerifier.verify(name)\n}\n`
    const wired = memo + program("")
    const perProgram = [
      ["the memo opened inside a program", program(memo)],
      ["a program's own memo over the run's", memo + program(memo)],
      [
        "a memo made again for each program",
        wired.replace("const linkV", "let linkV") + program("linkVerifier = openVerifier({ run })\n"),
      ],
      [
        "a memo opened through another name",
        memo + "const open = openVerifier\n" + program("const linkVerifier = open({ run })\n"),
      ],
      [
        "a memo passed to each program",
        memo + "const run = (name, linkVerifier) => linkVerifier.verify(name)\n",
      ],
      [
        "a function that opens a memo",
        program("").replace("linkVerifier.", "linkVerifier().") +
          "const linkVerifier = () => openVerifier({ run })\n",
      ],
      ["an import under another name", 'import { openVerifier as open } from "./verify-memo.js"\n' + wired],
    ]
    const problemsOf = (text) => memoProblems(suiteStatements([{ name: "tests/run.js", text }]))
    const moved = suiteStatements([
      { name: "tests/run.js", text: `import { linkVerifier } from "./suite/harness.js"\n${program("")}` },
      { name: "tests/suite/harness.js", text: `export ${memo}` },
    ])
    const wrongly = [...problemsOf(wired), ...memoProblems(moved)]
    const unseen = perProgram
      .filter(([, text]) => problemsOf(text).length === 0)
      .map(([name]) => `not seen: ${name}`)
    check(
      `verify-memo: one shared memo has no problem and each of ${perProgram.length} ways to give a program its own does`,
      wrongly.length === 0 && unseen.length === 0,
      [...wrongly, ...unseen].join("\n")
    )
  }

  // tests/link-results.js: a pull request's `test` shard replays a link
  // program whose output key matches a run in which all its checks passed.
  // A replay that should have been a build is a check that did not run, so
  // each thing the key covers is moved here, alone, and must make a miss; what
  // is never kept is pinned, with ci.yml's restore and save and
  // scripts/shard-costs.mjs's refusal. What moves an output key is
  // tests/suite/output-key.js's to check: here a key is a value given by hand.
  if (selects("link-results", "ci.yml")) {
    const lr = await import("../link-results.js")
    const scratch = path.join(buildDir, "link-results-check")
    const top = path.join(scratch, "checkout")
    fs.rmSync(scratch, { recursive: true, force: true })
    const at = (rel) => path.join(top, rel)
    const put = (rel, text) => {
      fs.mkdirSync(path.dirname(at(rel)), { recursive: true })
      fs.writeFileSync(at(rel), text)
    }
    for (const f of [...lr.JUDGES, "README.md", "std/text.ts", "tests/json-suite/cases.txt"]) {
      put(f, "one\n")
    }
    const argv = ["--seed", "build/seed/bin/nish", "--shard", "3/9", "--link-results", "r.json"]
    const machine = "clang 18.1.3\nnode v26.13.1 linux x64"
    const key = (over = {}) => lr.baseKey({ argv, env: {}, machine, top, ...over })
    const results = path.join(scratch, "results.json")
    let clock = 1_000_000_000
    const passing = {
      steps: [
        { kind: "check", label: "link/prog: compiles and links", ok: true },
        { kind: "check", label: "link/prog: exits with 0", ok: true },
      ],
      irDelegated: false,
    }
    const failing = {
      steps: [...passing.steps, { kind: "check", label: "x", ok: false, detail: "no" }],
    }
    /** Every program whose key was asked for, in order. */
    let asked = []
    const keyed = { output: "o1", link: "l1", refusal: null }
    const open = ({ answer = keyed, ...over } = {}) =>
      lr.openLinkResults({
        file: results,
        base: key(),
        keyOf: (name) => {
          asked.push(name)
          return Promise.resolve(typeof answer === "function" ? answer(name) : answer)
        },
        now: () => clock,
        ...over,
      })
    const write = async (record = passing, over = {}) => {
      const c = open(over)
      const why = await c.keep("prog", record)
      c.save()
      return why
    }
    /** What a later run finds, without saving: every read below is of the same file. */
    const read = (over = {}) => open(over).lookup("prog")

    const kept = await write()
    const replay = await read()
    check(
      "link-results: a passing program is kept and replays the same checks under its key",
      kept === null &&
        replay !== null &&
        JSON.stringify(replay.steps) === JSON.stringify(passing.steps) &&
        typeof replay.replayed === "string" &&
        replay.replayed.length === 12,
      JSON.stringify({ kept, replay })
    )

    // What every program shares: each file that judges a run, edited alone, is a
    // new base key, and so are the machine, a variable a run reads and a flag; the
    // flags that only place work, a variable no run reads and a file that is no
    // judge are not.
    const base = key()
    const edited = (rel) => {
      const before = fs.readFileSync(at(rel))
      fs.appendFileSync(at(rel), "// moved\n")
      const moved = key()
      fs.writeFileSync(at(rel), before)
      return moved
    }
    const moves = {
      ...Object.fromEntries(lr.JUDGES.map((f) => [f, edited(f)])),
      "the machine": key({ machine: `${machine}\nclang 19` }),
      "a NISH_ variable": key({ env: { NISH_SHA256: "soft" } }),
      HOME: key({ env: { HOME: "/root" } }),
      TZ: key({ env: { TZ: "UTC" } }),
      "a flag": key({ argv: [...argv, "--delegate-ir-checks"] }),
    }
    const stays = {
      "another shard and file": key({ argv: ["--seed", "x", "--shard", "1/9", "--link-results", "y"] }),
      "another width": key({ argv: [...argv, "--jobs", "2"] }),
      "the comparison's keys": key({ argv: [...argv, "--link-keys", "build/moved/compared.json"] }),
      "a run id": key({ env: { GITHUB_RUN_ID: "7" } }),
      "README.md": edited("README.md"),
    }
    const stayed = Object.entries(moves)
      .filter(([, k]) => k === base)
      .map(([n]) => n)
    const movedAnyway = Object.entries(stays)
      .filter(([, k]) => k !== base)
      .map(([n]) => n)
    check(
      "link-results: every file that judges a run, the machine, HOME, TZ, a NISH_ variable and a flag each move the base key alone; --shard, --jobs, --seed, --link-results, --link-keys, a run id and README.md do not",
      stayed.length === 0 &&
        movedAnyway.length === 0 &&
        ["tests/suite/link.js", "tests/link-results.js", "tests/output-key.js"].every((f) =>
          lr.JUDGES.includes(f)
        ) &&
        lr.ENV_KEYS.includes("PATH") &&
        lr.TOOLS.includes("openssl"),
      `did not move: ${stayed.join(", ") || "none"}; moved: ${movedAnyway.join(", ") || "none"}`
    )

    // The program's own key and its age: another output, another link, another
    // base and a week since the run that built it each miss, and a replay does
    // not renew that week.
    const misses = {
      "another output": await read({ answer: { ...keyed, output: "o2" } }),
      "another link": await read({ answer: { ...keyed, link: "l2" } }),
      "another base": await read({ base: "b2" }),
      "no key": await read({ answer: { refusal: "no key" } }),
    }
    const built = clock
    clock = built + lr.MAX_AGE_MS - 1
    const second = open()
    const lateButYoung = await second.lookup("prog")
    second.save()
    clock = built + lr.MAX_AGE_MS + 1
    misses["a week's age"] = await read()
    clock = built - 1
    misses["a time to come"] = await read()
    clock = built
    const hits = Object.entries(misses)
      .filter(([, hit]) => hit !== null)
      .map(([n]) => n)
    check(
      "link-results: another output, another link, another base key, no key and a week's age each miss, and a replay does not renew the week",
      hits.length === 0 && lateButYoung !== null && (await read()) !== null,
      JSON.stringify({ replayedAnyway: hits, lateButYoung: lateButYoung !== null })
    )

    // What is never kept: each case alone, against a program that is kept.
    const refusals = {
      "a failed check": await write(failing),
      "a log line": await write({
        steps: [...passing.steps, { kind: "log", text: "WROTE link/prog/main.ll" }],
      }),
      "no check": await write({ steps: [] }),
      "a program a later section reads": await write(passing, { never: ["prog"] }),
      "a program with no key": await write(passing, { answer: { refusal: "it names the time" } }),
      "a key that throws": await write(passing, { answer: () => Promise.reject(new Error("no compiler")) }),
      "no results file": await write(passing, { file: null }),
    }
    const accepted = Object.entries(refusals)
      .filter(([, why]) => typeof why !== "string" || why === "")
      .map(([n]) => n)
    await write()
    const neverReplayed = await read({ never: ["prog"] })
    const noFile = await read({ file: null })
    check(
      "link-results: a failed check, a log line, no check, a read-later program, one with no key, one whose key throws and a run with no results file are never kept, nor a read-later program replayed",
      accepted.length === 0 &&
        refusals["a program with no key"] === "it names the time" &&
        refusals["a key that throws"] === "no key: no compiler" &&
        neverReplayed === null &&
        noFile === null,
      `kept anyway: ${accepted.join(", ") || "none"}\n${JSON.stringify(refusals)}`
    )

    // Which list a program not kept is on, and what a key costs: a compile, so
    // none is made where it could neither replay a record nor keep one.
    const counted = open()
    await counted.keep("red", failing)
    const laterAndKeyless = open({
      never: ["later"],
      answer: { refusal: "it names the time" },
    })
    await laterAndKeyless.keep("later", passing)
    await laterAndKeyless.keep("keyless", passing)
    check(
      "link-results: a red program is counted as not kept, a read-later one and one with no key as having no key",
      [...counted.refused.keys()].join() === "red" &&
        counted.unkeyed.size === 0 &&
        [...laterAndKeyless.unkeyed.keys()].join() === "later,keyless" &&
        laterAndKeyless.refused.size === 0,
      JSON.stringify([counted, laterAndKeyless].map((c) => [[...c.refused], [...c.unkeyed]]))
    )
    asked = []
    await open().lookup("new to this file")
    await write(failing)
    await open({ never: ["prog"] }).keep("prog", passing)
    await write(passing, { file: null })
    const without = asked.join()
    await write()
    clock = built + lr.MAX_AGE_MS + 1
    asked = []
    await read()
    clock = built
    const tooOld = asked.join()
    const once = open({ answer: { ...keyed, output: "o2" } })
    await once.lookup("prog")
    await once.keep("prog", passing)
    check(
      "link-results: no key is made for a program with no record to compare or none to keep, and one is made once for a program that is looked up and then kept",
      without === "" && tooOld === "" && asked.join() === "prog",
      JSON.stringify({ without, tooOld, asked })
    )

    // `--share`: the tests of one shared program are kept together or not at
    // all, and a record made there replays only for a run that would share the
    // test again; one made alone stands for both.
    const shared = async (steps, records) => {
      const c = open()
      await c.keepShared(steps, new Map(Object.entries(records)))
      c.save()
      return c.kept.sort().join()
    }
    const ok = [{ kind: "check", label: "share/1: links", ok: true }]
    const keptTogether = await shared(ok, { prog: passing, beside: passing })
    const sharedAgain = await read({ shares: new Set(["prog"]) })
    const sharedAlone = await read()
    const redBeside = await shared(ok, { prog: passing, beside: failing })
    const afterRed = await read({ shares: new Set(["prog"]) })
    const redProgram = await shared([{ ...ok[0], ok: false }], { prog: passing, beside: passing })
    await write()
    const aloneForShared = await read({ shares: new Set(["prog"]) })
    check(
      "link-results: the tests of one shared program are kept together, and none of them when one failed or the program itself did",
      keptTogether === "beside,prog" && redBeside === "" && afterRed === null && redProgram === "",
      JSON.stringify({ keptTogether, redBeside, afterRed, redProgram })
    )
    check(
      "link-results: a record made in a shared program replays for a run that shares the test and not for one that builds it alone; one made alone replays for both",
      sharedAgain !== null && sharedAlone === null && aloneForShared !== null,
      JSON.stringify({ sharedAgain, sharedAlone, aloneForShared })
    )

    // An unreadable file or one of another format replays nothing.
    const good = JSON.parse(fs.readFileSync(results, "utf8"))
    fs.writeFileSync(results, "{not json")
    const garbled = await read()
    fs.writeFileSync(results, JSON.stringify({ ...good, format: "link-results 2" }))
    const older = await read()
    fs.writeFileSync(results, JSON.stringify({ ...good, entries: null }))
    const empty = await read()
    check(
      "link-results: an unreadable file, one of another format and one with no entries replay nothing",
      garbled === null && older === null && empty === null,
      JSON.stringify({ garbled, older, empty })
    )

    // `--link-keys`: the comparison's answers stand for a compile, and a program
    // it does not name, or a file that cannot be read, has no key.
    const compared = path.join(scratch, "compared.json")
    fs.writeFileSync(compared, JSON.stringify({ keys: { prog: keyed } }))
    const fromFile = lr.keysFrom(compared)
    const named = await fromFile("prog")
    const unnamed = [await fromFile("toString"), await lr.keysFrom(path.join(scratch, "none.json"))("prog")]
    check(
      "link-results: --link-keys gives the comparison's key for a program it names, and no key for another or from a file that cannot be read",
      JSON.stringify(named) === JSON.stringify(keyed) &&
        unnamed.every((k) => typeof k.refusal === "string" && k.refusal !== ""),
      JSON.stringify({ named, unnamed })
    )

    // The reasons in the summary line: one line, the commonest first, a failed
    // build one reason whatever it printed, and no more than eight spelled out.
    const whys = (list) => lr.reasonsLine(new Map(list.map((why, i) => [`p${i}`, why])))
    const reasons = {
      none: whys([]),
      builds: whys(["b", "the build failed, exit 1: x\ny", "the build failed, exit 1: z"]),
      many: whys(Array.from({ length: 10 }, (_, i) => `r${i}`)),
    }
    check(
      "link-results: the reasons are counted on one line, the commonest first, and the ninth and later as one",
      reasons.none === "" &&
        reasons.builds === " (2: the build failed, exit 1; 1: b)" &&
        reasons.many.endsWith("1: r7; 2: other reasons)"),
      JSON.stringify(reasons)
    )

    // What tests/output-key.js refuses to key by these two: a program that
    // reaches a file its key would not hold.
    const outside = (name, main, extra = {}) => {
      put(`tests/link/${name}/main.ts`, main)
      for (const [f, text] of Object.entries(extra)) {
        put(`tests/link/${name}/${f}`, text)
      }
      const { dirs, refusal } = lr.linkDirsOf(name, top)
      return refusal ?? lr.namedOutsidePath(name, dirs, top)
    }
    put("tests/link/lib/x.ts", "export const x = 1\n")
    const reaching = {
      "an import outside tests/link and std/": outside("imp", 'import { r } from "../../../README.md"\n'),
      "an import outside the checkout": outside("out", 'import { r } from "../../../../../x"\n'),
      "a quoted repository path": outside("quoted", 'const f = "tests/json-suite/cases.txt"\n'),
      "a template literal": outside("tmpl", "const f = `tests/json-suite/${name}`\n"),
      "a relative path": outside("rel", 'const f = "../../../README.md"\n'),
      "a root-level file": outside("root", "const f = 'README.md'\n"),
      "a word of args": outside("args", "export const main = (): void => {}\n", {
        args: "--read tests/json-suite/cases.txt\n",
      }),
    }
    const within = {
      "a path under std/": outside("std", 'const f = "std/text.ts"\n'),
      "its own file": outside("own", 'const f = "./data.txt"\n', { "data.txt": "" }),
      "a sibling it imports": outside("sib", 'import { x } from "../lib/x"\n'),
    }
    const missedReach = Object.keys(reaching).filter((n) => reaching[n] === null)
    const wronglyRefused = Object.keys(within).filter((n) => within[n] !== null)
    check(
      "link-results: an import that leaves tests/link and std/, and a quoted, templated, relative, root-level or args path are each seen; a path under std/, a program's own file and a sibling it imports are not",
      missedReach.length === 0 &&
        wronglyRefused.length === 0 &&
        lr.linkDirsOf("sib", top).dirs.join() === "tests/link/lib,tests/link/sib",
      `not seen: ${missedReach.join(", ") || "none"}; refused wrongly: ${wronglyRefused.join(", ") || "none"}`
    )

    // scripts/shard-costs.mjs measures nothing from a log that replayed.
    for (const run of ["a", "b", "c"]) {
      for (let i = 1; i <= 9; i++) {
        const log = [
          "2026-11-27T00:00:00.0000000Z PASS  x: y",
          "2026-11-27T00:00:01.0000000Z REPLAY link/foo: the checks below passed on a run with these inputs (key abc)",
          "2026-11-27T00:00:02.0000000Z PASS  link/foo: compiles",
          "2026-11-27T00:00:03.0000000Z 10 passed, 0 failed.",
        ].join("\n")
        fs.mkdirSync(path.join(scratch, "runs", run), { recursive: true })
        fs.writeFileSync(
          path.join(scratch, "runs", run, `${i}_test (ubuntu-latest, shard ${i}_9).txt`),
          `${log}\n`
        )
      }
    }
    const costs = spawnSync(
      process.execPath,
      [
        path.join(root, "scripts", "shard-costs.mjs"),
        ...["a", "b", "c"].map((r) => path.join(scratch, "runs", r)),
      ],
      { encoding: "utf8" }
    )
    check(
      "link-results: scripts/shard-costs.mjs refuses a log with a REPLAY line",
      costs.status === 1 && /replayed 1 link program\(s\) from --link-results/.test(costs.stderr),
      `exit ${costs.status}\n${costs.stderr}${costs.stdout}`
    )
    const { quickCostFailures } = await import("../ci-scope/costs.js")
    const misread = quickCostFailures(root, DEALT_SECTIONS)
    check(
      "scripts/shard-costs.mjs measures the quick job's sections from its own log, and refuses a run without a whole one",
      misread.length === 0,
      misread.join("\n")
    )
    const left = await leftToShare(["new", "passed"], (name) =>
      Promise.resolve(name === "passed" ? { steps: [] } : null)
    )
    check(
      "link-results: a program that replays is left out of the shared programs",
      [...left].join() === "new",
      [...left].join()
    )
    // The whole path of a shared program through the pool, where its own steps
    // meet its tests' records: an `opt` that refuses the shared program's
    // modules leaves every one of its tests passing.
    const sharedCase =
      "link-results: a run whose shared program fails a check of its own keeps none of the tests in it, though each passed"
    if (HAS_OPT) {
      const bin = path.join(scratch, "bin")
      const file = path.join(scratch, "shared.json")
      fs.mkdirSync(bin)
      fs.writeFileSync(
        path.join(bin, "opt"),
        `#!/bin/sh
case "$*" in *link-groups*) echo "refused for the test" >&2; exit 1 ;; esac
PATH="\${PATH#*:}" exec opt "$@"
`,
        { mode: 0o755 }
      )
      const members = Object.values(readGroups())[0].slice(0, SHARE_MIN)
      const env = { ...process.env, PATH: `${bin}${path.delimiter}${process.env.PATH}` }
      delete env.NISH_SKIP_REPORT
      const lists = ["--links", members.join(), "--share", members.join()]
      const run = spawnSync(process.execPath, ["tests/run.js", ...lists, "--link-results", file], {
        cwd: root,
        encoding: "utf8",
        env,
        timeout: 300_000,
      })
      const passed = members.filter((name) => run.stdout.includes(`PASS  link/${name}: `)).length
      const keptThere = fs.existsSync(file)
        ? Object.keys(JSON.parse(fs.readFileSync(file, "utf8")).entries)
        : null
      check(
        sharedCase,
        run.status === 1 &&
          passed === SHARE_MIN &&
          /^FAIL {2}link\/shared-\w+: opt /m.test(run.stdout) &&
          run.stdout.includes(`${SHARE_MIN} not kept (${SHARE_MIN}: a check of its shared program`) &&
          keptThere?.length === 0,
        `exit ${run.status}, ${passed} passed, kept ${keptThere?.join()}\n${run.stdout.slice(-3000)}${run.stderr}`
      )
    } else {
      skip(sharedCase, "opt is not installed")
    }
    fs.rmSync(scratch, { recursive: true, force: true })

    // ci.yml: only a pull request's run restores and saves, every run passes the
    // file to the suite, under one key per shard, and the restore falls back by that shard's prefix alone.
    const testJobSteps = ciJob(ciYmlText, "test").split(/\n(?= {6}- )/)
    const stepWith = (re) => testJobSteps.find((step) => re.test(step)) ?? ""
    const restore = stepWith(
      /actions\/cache\/restore@[^\n]*\n(?:.*\n)*? {10}path: build\/cache\/link-results$/m
    )
    const save = stepWith(/actions\/cache\/save@[^\n]*\n(?:.*\n)*? {10}path: build\/cache\/link-results$/m)
    const suite = stepWith(/npm test -- /)
    const cacheKey = (step) => /^ {10}key: (.*)$/m.exec(step)?.[1] ?? ""
    const prefix =
      /^ {12}(\S.*)$/m.exec(/restore-keys: \|\n((?: {12}.*\n?)+)/.exec(restore)?.[1] ?? "")?.[1] ?? ""
    const shardKey =
      "link-results-3-${{ runner.os }}-${{ runner.arch }}-shard${{ matrix.shard }}-${{ github.run_id }}-${{ github.run_attempt }}"
    check(
      "ci.yml: the `test` job restores the link programs' results on a pull request alone, by its shard's prefix, hands the suite its shard's file with the keys the `moved` job made, or neither, and saves it under the same key on a pull request alone",
      restore.includes(
        "\n        if: github.event_name == 'pull_request' && needs.moved.outputs.plan != '' && fromJSON(needs.moved.outputs.plan)[format('s{0}', matrix.shard)].args != ''\n"
      ) &&
        cacheKey(restore) === shardKey &&
        cacheKey(save) === shardKey &&
        prefix === "link-results-3-${{ runner.os }}-${{ runner.arch }}-shard${{ matrix.shard }}-" &&
        suite.includes("\n          MOVED: ${{ needs.moved.outputs.plan != '' }}\n") &&
        suite.includes(
          '\n          results=()\n          if [ "$MOVED" = true ]; then\n            results=(--link-results "build/cache/link-results/shard-$SHARD.json" --link-keys build/moved/compared.json)\n          fi\n'
        ) &&
        save.includes(
          "if: ${{ always() && github.event_name == 'pull_request' && hashFiles('build/cache/link-results/*.json') != '' }}"
        ) &&
        testJobSteps.indexOf(restore) < testJobSteps.indexOf(suite) &&
        testJobSteps.indexOf(suite) < testJobSteps.indexOf(save),
      `restore:\n${restore || "(none)"}\nsave:\n${save || "(none)"}\nrestore-keys prefix: ${prefix}`
    )
  }
}

export const sectionReadsSections = () => {
  if (!picks("sectionReads")) {
    return
  }
  // What each section reads, in tests/section-reads.json, is recorded by
  // scripts/section-reads.mjs. These hold the table to the sections and the
  // tree, and the recorder to what it says of a trace; none needs strace.
  if (selects("section-reads")) {
    const again = "node scripts/section-reads.mjs"
    const text = fs.readFileSync(path.join(root, "tests", "section-reads.json"), "utf8")
    const problems = sectionReads.tableProblems(text, sectionKeys(root), sectionReads.trackedFiles(root))
    check(
      "section-reads: every section has a row, every row a section, and every file and directory a row names is there",
      problems.length === 0,
      problems.join("\n")
    )

    // Each rule of the table, on a made-up one that breaks it alone.
    const tree = ["lib/a.txt", "lib/b.txt", "lib/deep/c.txt", "top.txt"]
    const byHand = { hand: { reason: "its timing", files: ["top.txt"] } }
    const sound = {
      startup: { files: ["top.txt"], lists: ["."] },
      sections: {
        all: { everything: true },
        hand: { traced: false, files: ["top.txt"] },
        none: { files: [] },
        some: { files: ["lib/**"], lists: ["**", "lib/deep"] },
      },
    }
    const said = (change, as = sectionReads.render) => {
      const table = structuredClone(sound)
      change(table)
      return sectionReads.tableProblems(as(table), ["some", "none", "hand", "all"], tree, byHand).join("; ")
    }
    const handSaid = (key) =>
      `${key} is not the row BY_HAND in scripts/section-reads.mjs gives: ${again} ${key}`
    const tableCases = [
      ["a sound table", said((t) => t), ""],
      ["no row for start-up", said((t) => delete t.startup), `startup has no row: ${again} startup`],
      ["a section with no row", said((t) => delete t.sections.some), `some has no row: ${again} some`],
      [
        "a row with no section",
        said((t) => (t.sections.old = { files: ["gone.txt"] })),
        "old has a row and is no section: delete the row",
      ],
      [
        "a file that is gone",
        said((t) => t.sections.some.files.push("lib/gone.txt")),
        `some reads lib/gone.txt, which is gone: ${again} some`,
      ],
      [
        "a directory that is gone",
        said((t) => t.sections.some.files.push("old/**")),
        `some reads old/**, which is gone: ${again} some`,
      ],
      ["a pattern", said((t) => (t.sections.some.files = ["lib/*.txt", "lib/deep/c.txt"])), ""],
      [
        "a pattern that matches no file",
        said((t) => t.sections.some.files.push("lib/*.md")),
        `some reads lib/*.md, which is gone: ${again} some`,
      ],
      [
        "a listed directory that is gone",
        said((t) => t.sections.some.lists.push("old")),
        `some reads old, which is gone: ${again} some`,
      ],
      ["a file only resolved", said((t) => (t.sections.some.resolves = ["lib/a.txt"])), ""],
      [
        "a file only resolved that is gone",
        said((t) => (t.sections.some.resolves = ["lib/gone.txt"])),
        `some reads lib/gone.txt, which is gone: ${again} some`,
      ],
      [
        "a file start-up read that is gone",
        said((t) => t.startup.files.push("gone.txt")),
        `startup reads gone.txt, which is gone: ${again} startup`,
      ],
      [
        "a row that says nothing",
        said((t) => (t.sections.some = {})),
        `some does not say what it reads: ${again} some`,
      ],
      [
        "a row by hand that BY_HAND does not give",
        said((t) => (t.sections.none.traced = false)),
        handSaid("none"),
      ],
      ["a row by hand that is not BY_HAND's", said((t) => (t.sections.hand.files = [])), handSaid("hand")],
      ["a traced row BY_HAND gives", said((t) => delete t.sections.hand.traced), handSaid("hand")],
      [
        "rows out of order",
        said(
          (t) => t,
          ({ startup, sections }) =>
            `${JSON.stringify({ startup, sections: Object.fromEntries(Object.entries(sections).reverse()) }, null, 2)}\n`
        ),
        `the table is not as ${again} writes it`,
      ],
    ]
    const wrongTables = tableCases.filter(([, got, want]) => got !== want)
    check(
      "section-reads: a missing, extra, empty, reordered or stale row is named, with the command that mends it",
      wrongTables.length === 0,
      wrongTables.map(([name, got, want]) => `${name}: ${got}\n  want ${want}`).join("\n")
    )

    const wants = (name, got, want) =>
      check(`section-reads: ${name}`, got === want, `${got}\n\nwant\n${want}`)

    // What a trace says was read. Process 7 runs in /r.
    const readBy = (...lines) => {
      const { reads, line, end } = sectionReads.traceReader()
      lines.forEach(line)
      end()
      const shown = ({ files, resolves, lists }) =>
        [...files, ...[...resolves].map((asked) => `${asked}?`), ...[...lists].map((listed) => `${listed}/`)]
          .sort()
          .join(" ")
      return `${shown(reads.startup)} | ${shown(reads.section)}`
    }
    const marked = `7 access("${START_MARK}", F_OK) = -1 ENOENT (No such file or directory)`
    const at = '7 openat(AT_FDCWD</r>, "a", O_RDONLY) = 3</r/a>'
    const traceCases = [
      ["an open", [at], "/r/a | "],
      [
        "a read after the mark",
        [at, marked, '7 openat(AT_FDCWD</r>, "b", O_RDONLY) = 3</r/b>'],
        "/r/a | /r/b",
      ],
      [
        "a file that is missing",
        ['7 stat("/r/no", 0x7ffd) = -1 ENOENT (No such file or directory)'],
        "/r/no | ",
      ],
      [
        "a program that is run",
        ['7 execve("/r/bin/../tool", ["tool"], 0x7ffd /* 9 vars */) = 0'],
        "/r/tool | ",
      ],
      ["a path through a link", ['7 open("/r/link", O_RDONLY) = 3</r/real>'], "/r/link /r/real | "],
      [
        "a path that is only resolved",
        [at, marked, '7 readlink("/r/b", 0x7ffd, 1023) = -1 EINVAL (Invalid argument)'],
        "/r/a | /r/b?",
      ],
      [
        "a path resolved from a directory",
        [at, '7 readlinkat(AT_FDCWD</r>, "b", 0x7ffd, 1023) = -1 EINVAL (Invalid argument)'],
        "/r/a /r/b? | ",
      ],
      [
        "a path resolved in an open directory",
        ['7 readlinkat(4</r/d>, "b", 0x7ffd, 1023) = -1 EINVAL (Invalid argument)'],
        "/r/d/b? | ",
      ],
      ["a link that is read", ['7 readlink("/r/b", "EINVAL", 1023) = 6'], "/r/b | "],
      ["a link that is missing", ['7 readlink("/r/b", 0x7ffd, 1023) = -1 ENOENT (…)'], "/r/b | "],
      [
        "a path another call interrupts the resolving of",
        [
          '7 readlink("/r/b", <unfinished ...>',
          '8 readlink("/r/c", <unfinished ...>',
          "7 <... readlink resumed>0x7ffd, 1023) = -1 EINVAL (Invalid argument)",
          '8 <... readlink resumed>"d", 1023) = 1',
        ],
        "/r/b? /r/c | ",
      ],
      [
        "a path whose resolving has no answer",
        [
          '7 readlink("/r/b", <unfinished ...>',
          '8 readlink("/r/c", <unfinished ...>',
          "8 +++ killed by SIGKILL +++",
        ],
        "/r/b /r/c | ",
      ],
      ["an open in a directory", ['7 openat(4</r/d>, "x", O_RDONLY) = 5</r/d/x>'], "/r/d/x | "],
      ["a stat of an open file", ['7 newfstatat(4</r/d>, "", {st_mode=S_IFREG}, AT_EMPTY_PATH) = 0'], " | "],
      ["a listing", ["7 getdents64(4</r/d>, 0x5 /* 3 entries */, 32768) = 80"], "/r/d/ | "],
      [
        "a call another interrupts",
        [
          '7 openat(AT_FDCWD</r>, "a", O_RDONLY <unfinished ...>',
          '8 open("/r/b", O_RDONLY) = 3</r/b>',
          "7 <... openat resumed>) = 3</r/real>",
        ],
        "/r/a /r/b /r/real | ",
      ],
      [
        "a name with an escape",
        ['7 open("/r/\\303\\251\\"\\t", O_RDONLY) = -1 ENOENT (…)'],
        '/r/\u00c3\u00a9"\t | ',
      ],
      ["a move", [at, '7 chdir("d") = 0', '7 access("x", F_OK) = 0'], "/r/a /r/d/x | "],
      ["a move that fails", [at, '7 chdir("d") = -1 ENOENT (…)', '7 access("x", F_OK) = 0'], "/r/a /r/x | "],
      [
        "a move another call interrupts",
        [at, '7 chdir("d" <unfinished ...>', "7 <... chdir resumed>) = 0", '7 access("x", F_OK) = 0'],
        "/r/a /r/d/x | ",
      ],
      [
        "a move that fails, interrupted",
        [
          at,
          '7 chdir("d" <unfinished ...>',
          "7 <... chdir resumed>) = -1 ENOENT (…)",
          '7 access("x", F_OK) = 0',
        ],
        "/r/a /r/x | ",
      ],
      ["a move to an open directory", ["7 fchdir(4</r/d>) = 0", '7 access("x", F_OK) = 0'], "/r/d/x | "],
      [
        "a child, in its parent's directory",
        [
          at,
          '8 access("x", F_OK) = 0',
          "7 clone(child_stack=NULL, flags=SIGCHLD) = 8",
          '8 access("y", F_OK) = 0',
        ],
        "/r/a /r/x /r/y | ",
      ],
      [
        "a child's read before the mark, placed after it",
        [at, '8 access("x", F_OK) = 0', marked, "7 vfork() = 8"],
        "/r/a /r/x | ",
      ],
      [
        "a process id used again",
        [
          at,
          "7 +++ exited with 0 +++",
          '7 access("x", F_OK) = 0',
          '7 openat(AT_FDCWD</q>, "z", O_RDONLY) = 3</q/z>',
        ],
        "/q/x /q/z /r/a | ",
      ],
      [
        "what git looks at, opens and lists",
        [
          '7<git> newfstatat(AT_FDCWD</r>, "a", {st_mode=S_IFREG}, AT_SYMLINK_NOFOLLOW) = 0',
          '7<git> openat(AT_FDCWD</r>, "b", O_RDONLY) = 3</r/b>',
          "7<git> getdents64(4</r/d>, 0x5 /* 3 entries */, 32768) = 80",
        ],
        "/r/b /r/d/ | ",
      ],
      [
        "what another named program looks at",
        ['7<go> stat("/r/a", {st_mode=S_IFREG}) = 0', "7<go> +++ exited with 0 +++"],
        "/r/a | ",
      ],
      ["what is no file call", ["7 --- SIGCHLD {si_signo=SIGCHLD} ---", ""], " | "],
    ]
    const wrongReads = traceCases
      .map(([name, lines, want]) => [name, readBy(...lines), want])
      .filter(([, got, want]) => got !== want)
    check(
      "section-reads: a trace gives every path opened, looked at, run or listed, wherever its process stood",
      wrongReads.length === 0,
      wrongReads.map(([name, got, want]) => `${name}: ${got}\n  want ${want}`).join("\n")
    )

    // The row those reads make, for a tree of twelve files.
    const twelve = [...tree, "one/only.txt", ...Array.from({ length: 7 }, (_, i) => `rest/${i}.txt`)]
    const row = (files, lists = [], resolves = []) =>
      JSON.stringify(
        sectionReads.rowOf(
          {
            files: new Set(files.map((f) => `/r/${f}`)),
            resolves: new Set(resolves.map((f) => `/r/${f}`)),
            lists: new Set(lists.map((d) => path.join("/r", d))),
          },
          "/r",
          twelve
        )
      )
    const lib = ["lib/a.txt", "lib/b.txt", "lib/deep/c.txt"]
    const rowCases = [
      ["no reads", row([]), { files: [] }],
      ["a whole directory", row(lib), { files: ["lib/**"] }],
      ["part of one", row(lib.slice(1)), { files: lib.slice(1) }],
      ["a directory of one file", row(["one/only.txt"]), { files: ["one/only.txt"] }],
      ["what git does not track", row(["build/out", "../x", "top.txt"]), { files: ["top.txt"] }],
      [
        "files only resolved, less the opened one",
        row(["top.txt"], [], ["top.txt", "lib/b.txt", "lib/a.txt", "build/out", "lib"]),
        { files: ["top.txt"], resolves: ["lib/a.txt", "lib/b.txt"] },
      ],
      [
        "a resolved file completes no directory",
        row(lib.slice(1), [], lib),
        { files: lib.slice(1), resolves: [lib[0]] },
      ],
      [
        "listings",
        row(["top.txt"], ["one", "lib", "", "build", "../x"]),
        { files: ["top.txt"], lists: [".", "lib", "one"] },
      ],
      ["a listing its glob covers", row(lib, ["lib", "lib/deep"]), { files: ["lib/**"] }],
      ["git's index", row([".git/index"], ["lib"]), { files: [], lists: ["**"] }],
      [
        "every file of one ending, and not their directory",
        row(["lib/a.txt", "lib/b.txt"]),
        { files: ["lib/*.txt"] },
      ],
      ["all but one of an ending", row(twelve.slice(5, 11)), { files: twelve.slice(5, 11) }],
      [
        "half of the tree",
        row(twelve.slice(0, 6), ["lib"]),
        { files: ["lib/**", "one/only.txt", "rest/0.txt", "top.txt"] },
      ],
      ["more than half", row(twelve.slice(0, 7), ["lib"]), { everything: true }],
    ]
    // An ending runs from the first dot, and a name with none has no pattern.
    const endings = [
      "d/a.ts",
      "d/b.ts",
      "d/c.test.ts",
      "d/x",
      "d/y",
      "e/1",
      "e/2",
      "e/3",
      "e/4",
      "e/5",
      "a.md",
      "b.md",
    ]
    const endingRow = sectionReads.rowOf(
      {
        files: new Set(["a.md", "b.md", "d/a.ts", "d/b.ts", "d/x", "d/y"].map((f) => `/r/${f}`)),
        lists: new Set(),
      },
      "/r",
      endings
    )
    rowCases.push([
      "endings of two parts, none, and the top directory",
      JSON.stringify(endingRow),
      { files: ["a.md", "b.md", "d/*.ts", "d/x", "d/y"] },
    ])
    rowCases.push([
      "a worktree, whose index is elsewhere",
      JSON.stringify(
        sectionReads.rowOf(
          { files: new Set(["/main/.git/worktrees/r/index"]), lists: new Set() },
          "/r",
          twelve,
          "/main/.git/worktrees/r/index"
        )
      ),
      { files: [], lists: ["**"] },
    ])
    const wrongRows = rowCases.filter(([, got, want]) => got !== JSON.stringify(want))
    check(
      "section-reads: a row names tracked files alone, a directory or an ending in it as one name only when all of it was read, and nothing when most of the tree was",
      wrongRows.length === 0,
      wrongRows.map(([name, got, want]) => `${name}: ${got}\n  want ${JSON.stringify(want)}`).join("\n")
    )

    // The mark is the first thing a run does, so nothing a section reads is
    // taken for start-up, and it is the path the recorder looks for.
    const first = SUITE.statements.find(
      (s) => s.getSourceFile().fileName === "tests/run.js" && !s.getText().startsWith("import ")
    )
    check(
      "section-reads: the suite marks the end of start-up, before anything else",
      first.getText() === "markStartUpOver()",
      first.getText()
    )
    // A section that uses a list start-up made is seen to list the directory
    // itself, whichever method it calls. Every array the harness shares is one.
    const looked = spawnSync(
      process.execPath,
      [
        "--input-type=module",
        "-e",
        `import fs from "node:fs"
const said = []
fs.readdirSync = (dir) => said.push("list " + dir)
fs.existsSync = (file) => said.push("look " + file)
const { creditedList, markStartUpOver } = await import(${JSON.stringify(path.join(root, "tests/suite/sections.js"))})
const list = () => creditedList(["a", "b"], "/d", (name) => "/d/" + name)
const [early, late, asked] = [list(), list(), list()]
said.push(early.filter((name) => name > "a").join(), early.includes("a"))
markStartUpOver()
said.push(asked.includes("a"), asked.includes("c"))
said.push(late.filter((name) => name > "a").join(), late.length, [...early].join())
console.log(said.join("; "))`,
      ],
      { encoding: "utf8" }
    )
    wants(
      "a list made at start-up is listed again, once, for the section that uses it, and looked up for a name",
      `${looked.stdout}${looked.stderr}`,
      `b; true; look ${START_MARK}; look /d/a; look /d/c; true; false; list /d; list /d; b; 2; a,b\n`
    )
    const uncredited = Object.entries({ cases, linkTests, selectedCases }).filter(
      ([, list]) => !isProxy(list)
    )
    check(
      "section-reads: each list the harness makes at start-up for the sections credits the one that uses it",
      uncredited.length === 0,
      uncredited.map(([name]) => name).join(", ")
    )

    // What each run holds the rows to (tests/suite/std-reads.js): the files of
    // `std/` a section read, by their access times, against those that start it.
    const libDir = fs.mkdtempSync(path.join(buildDir, "std-reads-"))
    fs.mkdirSync(path.join(libDir, "std/deep"), { recursive: true })
    for (const name of ["a", "b", "c", "deep/d", "deep/e"]) {
      fs.writeFileSync(path.join(libDir, `std/${name}.ts`), "text")
    }
    const look = (name) => fs.readFileSync(path.join(libDir, `std/${name}.ts`))
    if (keepsAccessTimes(libDir)) {
      const written = () => fs.statSync(path.join(libDir, "std/a.ts")).mtimeMs
      const before = written()
      const seen = perSection(readsUnder(libDir, "std"))
      look("deep/e")
      seen.enter("one")
      look("a")
      spawnSync("cat", [path.join(libDir, "std/deep/d.ts")])
      seen.enter("two")
      fs.copyFileSync(path.join(libDir, "std/b.ts"), path.join(libDir, "copy.ts"))
      seen.leave()
      look("c")
      seen.enter("one")
      look("b")
      wants(
        "a run says which files of std/ each section read, itself or through a process it started, and leaves out a read before, between or after the sections",
        JSON.stringify([...seen.reads()].map(([key, files]) => [key, [...files].sort()])),
        JSON.stringify([
          ["one", ["std/a.ts", "std/b.ts", "std/deep/d.ts"]],
          ["two", ["std/b.ts"]],
        ])
      )
      wants("watching std/ leaves the time a file was written as it was", written(), before)

      // Git's default configuration, whatever this machine's own says, and an
      // index as young as its files, as a checkout leaves it.
      const gitEnv = { ...process.env, GIT_CONFIG_GLOBAL: os.devNull, GIT_CONFIG_NOSYSTEM: "1" }
      delete gitEnv.GIT_CONFIG_COUNT
      const git = (...args) => spawnSync("git", args, { cwd: libDir, env: gitEnv, encoding: "utf8" }).stdout
      git("init", "-q")
      git("add", "std")
      spawnSync("sleep", ["1.1"])
      const readByStatus = () => {
        const watched = perSection(readsUnder(libDir, "std"))
        watched.enter("status")
        const status = git("status", "--porcelain", "--untracked-files=no")
        watched.leave()
        return { read: [...watched.reads()].flatMap(([, files]) => [...files]).sort(), status }
      }
      const unsteady = readByStatus().read
      steadyGit(libDir, gitEnv)
      wants(
        "git status reads every file of std/ that the watch touched, and none once the run has steadied git",
        JSON.stringify([unsteady.length, readByStatus().read]),
        JSON.stringify([5, []])
      )
      fs.writeFileSync(path.join(libDir, "std/a.ts"), "changed text")
      wants(
        "a steadied git still reports a file that changed",
        readByStatus().status.includes("AM std/a.ts"),
        true
      )
    } else {
      skip("section-reads: the watch over std/: this machine keeps no access times")
    }
    fs.rmSync(libDir, { recursive: true, force: true })
    const recording = { SECTION_READS_RECORDING: "1" }
    check(
      "only the recorder turns the watch over std/ off, and a run in CI that nothing traces keeps it",
      !isRecording({}) &&
        isRecording(recording) &&
        // Under the recorder's own strace this is a traced run.
        (isRecording() || !isRecording({ ...recording, GITHUB_ACTIONS: "true" }))
    )

    // The command, over a checkout of its own whose suite is a stub, with a
    // `strace` that has the stub write the trace.
    const scratch = fs.mkdtempSync(path.join(os.tmpdir(), "section-reads-suite-"))
    const dir = fs.realpathSync(scratch)
    const write = (name, body, mode = 0o644) => {
      fs.mkdirSync(path.dirname(path.join(dir, name)), { recursive: true })
      fs.writeFileSync(path.join(dir, name), body, { mode })
    }
    const script = fs.readFileSync(path.join(root, "scripts/section-reads.mjs"), "utf8")
    write(
      "scripts/section-reads.mjs",
      script.replace(
        /^export const BY_HAND = \{.*?\}$/ms,
        'export const BY_HAND = { hand: { reason: "its timing", files: ["top.txt"] } }'
      )
    )
    write("package.json", '{ "type": "module" }\n')
    write(".gitignore", "build/\nbin/\nran\nbroken\n")
    write(
      "tests/suite/sections.js",
      `export const START_MARK = "${START_MARK}"
export const sectionKeys = () => ["good", "hand", "traceless", "unmarked"]
`
    )
    write(
      "tests/run.js",
      `import { execFileSync } from "node:child_process"
import fs from "node:fs"
const [, , , key] = process.argv
const { FAKE_TRACE: trace, NISH_SKIP_REPORT: skips } = process.env
const broken = fs.existsSync("broken") ? fs.readFileSync("broken", "utf8") : ""
fs.appendFileSync("ran", key + (trace ? " traced\\n" : " plain\\n"))
fs.appendFileSync(skips, key === "good" ? '{"reason":"no such tool"}\\n' : "")
const index = execFileSync("git", ["rev-parse", "--path-format=absolute", "--git-path", "index"], { encoding: "utf8" })
const reads = { index: index.trimEnd(), untracked: "new.txt" }[broken]
const open = (name) => \`7 openat(AT_FDCWD<\${process.cwd()}>, "\${name}", O_RDONLY) = 3<\${process.cwd()}/\${name}>\\n\`
if (trace) {
  const mark = broken === "unmarked" && key === broken ? "" : '7 access("${START_MARK}", F_OK) = -1 ENOENT\\n'
  fs.writeFileSync(trace, open("package.json") + mark + open("top.txt") + (reads ? \`7 access("\${reads}", F_OK) = 0\\n\` : ""))
}
process.exit(broken === "all" || (broken === key && key === "traceless" && trace) ? 1 : 0)
`
    )
    write("top.txt", "")
    write(
      "bin/strace",
      '#!/bin/sh\nif [ "$1" = -V ]; then exit 0; fi\nwhile [ "$1" != -o ]; do shift; done\nFAKE_TRACE="$2"\nexport FAKE_TRACE\nshift 2\nexec "$@"\n',
      0o755
    )
    execFileSync("git", ["init", "-q"], { cwd: dir })
    execFileSync("git", ["add", "."], { cwd: dir })
    const recordWith = (broken, args, env = { PATH: `${dir}/bin:${process.env.PATH}` }, cwd = dir) => {
      fs.writeFileSync(path.join(cwd, "broken"), broken)
      fs.writeFileSync(path.join(cwd, "ran"), "")
      const { status, stdout, stderr } = spawnSync(process.execPath, ["scripts/section-reads.mjs", ...args], {
        cwd,
        encoding: "utf8",
        env: { ...process.env, ...env },
      })
      const ran = fs.readFileSync(path.join(cwd, "ran"), "utf8").trim().split("\n").join(", ")
      return { status, ran, out: `${stdout}${stderr}`.replaceAll(/, \d+ s$/gm, "") }
    }
    const table = path.join(dir, "tests/section-reads.json")
    const written = () => (fs.existsSync(table) ? fs.readFileSync(table, "utf8") : "")
    const log = (key) => path.join(dir, "build/section-reads", `${key}.log`)
    const unknown = recordWith("", ["good", "bad"])
    wants(
      "the recorder refuses a name that is no section, and runs nothing",
      `${unknown.status} ${unknown.ran}${unknown.out}`,
      "1 section-reads: no such section: bad\n"
    )
    const missing = recordWith("", ["good"], { PATH: "" })
    wants(
      "the recorder says when strace is missing, and runs nothing",
      `${missing.status} ${missing.ran}${missing.out}`,
      "1 section-reads: strace is missing, and it is what sees the reads: `apt-get install -y strace` (Linux only)\n"
    )
    const stopped = recordWith("traceless", [])
    wants(
      "a section that passes only without strace stops the recording, which says to give it a row by hand",
      `${stopped.status} ${stopped.ran}\n${stopped.out}${written()}`,
      `1 good traced, good traced, traceless traced, traceless plain
startup: 1 names
  skipped here: no such tool
good: 1 names
  skipped here: no such tool
hand: by hand, since its timing
section-reads: traceless passes, but not under strace (${log("traceless")}): give it a row in BY_HAND, with the reason
`
    )
    fs.writeFileSync(table, '{ "sections": { "gone": { "files": [] } } }')
    const resumed = recordWith("", [])
    const top = { files: ["top.txt"] }
    const wholeTable = sectionReads.render({
      startup: { files: ["package.json"] },
      sections: { good: top, hand: { traced: false, ...top }, traceless: top, unmarked: top },
    })
    wants(
      "a recording that stopped goes on from its last row, and writes the table anew when it has them all",
      `${resumed.status} ${resumed.ran}\n${written()}${fs.existsSync(path.dirname(log("good")))}`,
      `0 traceless traced, unmarked traced\n${wholeTable}false`
    )
    fs.writeFileSync(table, wholeTable.replaceAll('"top.txt"', '"old.txt"'))
    const one = recordWith("", ["traceless"])
    wants(
      "a key alone refreshes its own row and no other",
      `${one.status} ${one.ran}\n${written()}`,
      `0 traceless traced\n${wholeTable.replaceAll('"top.txt"', '"old.txt"').replace(/("traceless": .*?)old/s, "$1top")}`
    )
    const failing = recordWith("all", ["good"])
    wants(
      "a section that fails with strace and without gets no row",
      `${failing.status} ${failing.ran}\n${failing.out}`,
      `1 good traced, good plain\nsection-reads: good fails here (${log("good")}), so its reads would be a failing run's: fix it, or give it a row in BY_HAND\n`
    )
    const unmarked = recordWith("unmarked", ["unmarked"])
    wants(
      "a run that never marks the end of start-up gets no row",
      `${unmarked.status} ${unmarked.out}`,
      `1 section-reads: the run of unmarked never opened ${START_MARK}, which tests/run.js does before its first section\n`
    )
    write("new.txt", "")
    const untracked = recordWith("untracked", ["unmarked"])
    wants(
      "a file read that git does not track is named, since the row leaves it out",
      `${untracked.status} ${untracked.out}`,
      `0 unmarked: 1 names
  read, but not in the row until git tracks it: new.txt
wrote tests/section-reads.json
`
    )
    const identity = ["-c", "user.name=x", "-c", "user.email=x@example.com", "-c", "commit.gpgsign=false"]
    execFileSync("git", [...identity, "commit", "-q", "--no-verify", "-m", "x"], { cwd: dir })
    const worktree = path.join(dir, "build", "worktree")
    execFileSync("git", ["worktree", "add", "-q", "--detach", worktree], { cwd: dir })
    const listsTree = [dir, worktree].map((cwd) => {
      const { status, out } = recordWith("index", ["good"], undefined, cwd)
      const file = path.join(cwd, "tests/section-reads.json")
      return status === 0 ? JSON.stringify(JSON.parse(fs.readFileSync(file, "utf8")).sections.good) : out
    })
    const ofTree = JSON.stringify({ files: ["top.txt"], lists: ["**"] })
    wants(
      "a section that reads git's index lists the whole tree, in a worktree as in a clone",
      listsTree.join("\n"),
      `${ofTree}\n${ofTree}`
    )
    fs.rmSync(scratch, { recursive: true, force: true })
  }
}

export const workflowPermissionsSections = async () => {
  if (!picks("workflowPermissions")) {
    return
  }
  if (selects("workflow-permissions", "release.yml", "ci.yml", "interop.yml")) {
    // A called workflow's token gets no more than the calling job grants, and a
    // callee job asking for more fails the caller's whole run at startup: no
    // job runs and no log says which. 0.45.0's first release run died that way
    // when ci.yml's ci-gate took `statuses: write` and release.yml's `ci` job
    // did not grant it. Every local `uses: ./.github/workflows/*.yml` caller is
    // checked against its callee's top-level block and each job's own.
    const rank = { none: 0, read: 1, write: 2 }
    /**
     * The `permissions:` block at exactly `indent` spaces among `lines`, as a
     * scope-to-level map; `null` when there is none. A shorthand (`read-all`,
     * `write-all`, `{}`) maps the scope `*`.
     */
    const permsAt = (lines, indent) => {
      const pad = " ".repeat(indent)
      const at = lines.findIndex((l) => l.startsWith(`${pad}permissions:`) && !/^\s/.test(l.slice(indent)))
      if (at < 0) {
        return null
      }
      const inline = lines[at]
        .slice(indent + "permissions:".length)
        .replace(/#.*/, "")
        .trim()
      if (inline !== "") {
        return new Map([["*", { "write-all": "write", "read-all": "read" }[inline] ?? "none"]])
      }
      const out = new Map()
      for (const l of lines.slice(at + 1)) {
        if (l.trim() === "" || l.trimStart().startsWith("#")) {
          continue
        }
        const m = new RegExp(`^${pad} {2,}([\\w-]+):\\s*(\\w+)`).exec(l)
        if (!m) {
          break
        }
        out.set(m[1], m[2])
      }
      return out
    }
    const granted = (perms, scope) => perms.get(scope) ?? perms.get("*") ?? "none"
    /** What `caller` grants that `asked` needs and it does not, as `scope: level` strings. */
    const shortfall = (caller, asked) =>
      [...asked]
        .filter(([scope, level]) =>
          scope === "*"
            ? level !== "none"
            : (rank[granted(caller, scope)] ?? -1) < (rank[level] ?? Number.POSITIVE_INFINITY)
        )
        .map(([scope, level]) => `${scope}: ${level}`)
    const jobsOf = (lines) => {
      const start = lines.indexOf("jobs:")
      return start < 0
        ? []
        : lines
            .slice(start + 1)
            .map((l) => /^ {2}([\w-]+):\s*$/.exec(l)?.[1])
            .filter((id) => id !== undefined)
    }
    const wfDir = path.join(root, ".github", "workflows")
    const wfLines = (file) => fs.readFileSync(path.join(wfDir, file), "utf8").split("\n")
    const callers = []
    const gaps = []
    for (const file of fs.readdirSync(wfDir).filter((f) => /\.ya?ml$/.test(f))) {
      const lines = wfLines(file)
      const top = permsAt(lines, 0)
      for (const id of jobsOf(lines)) {
        const job = ciJob(lines.join("\n"), id).split("\n")
        const callee = /^ {4}uses: \.\/\.github\/workflows\/([\w.-]+)\s*$/m.exec(job.join("\n"))?.[1]
        if (callee === undefined) {
          continue
        }
        callers.push(`${file}:${id} -> ${callee}`)
        // A caller job without a block hands on its workflow's; with neither,
        // the repository default, which this check does not read: count it as
        // granting nothing so a callee that asks for anything is flagged.
        const grant = permsAt(job, 4) ?? top ?? new Map()
        const calleeLines = wfLines(callee)
        const asked = [["(top)", permsAt(calleeLines, 0)]]
        for (const cid of jobsOf(calleeLines)) {
          asked.push([cid, permsAt(ciJob(calleeLines.join("\n"), cid).split("\n"), 4)])
        }
        for (const [where, perms] of asked) {
          const short = perms === null ? [] : shortfall(grant, perms)
          if (short.length > 0) {
            gaps.push(`${file}:${id} grants ${callee}'s ${where} too little: ${short.join(", ")}`)
          }
        }
      }
    }
    // The comparison itself, on the shape that broke 0.45.0, so a parser that
    // stopped reading job-level blocks cannot pass by finding nothing.
    const brokeCaller = permsAt(["    permissions:", "      contents: read", "      attestations: read"], 4)
    const brokeCallee = permsAt(
      ["    permissions:", "      contents: read", "      # why", "      statuses: write"],
      4
    )
    check(
      "workflow-permissions: every job calling a local workflow grants what the callee and each of its jobs ask for",
      callers.length >= 2 &&
        gaps.length === 0 &&
        shortfall(brokeCaller, brokeCallee).join() === "statuses: write" &&
        shortfall(new Map([["*", "write"]]), brokeCallee).length === 0,
      `callers: ${callers.join(", ")}\n${gaps.join("\n")}`
    )
  }

  if (selects("ci.yml", "ci-scope", "bootstrap", "runtime_sanitize", "fuzz", "nish-runner")) {
    // A Release PR that is unlocked and approved again has a new commit, and a
    // run of the old one tests a release nobody can merge any more: the
    // group for that ref cancels like a pull request's. The run it cancels is
    // the one release-lock.yml dispatches there (`github.ref`), which a
    // `pull_request` condition alone does not reach.
    const cancelIf = /^ {2}cancel-in-progress: (.*)$/m.exec(ciYmlText)?.[1] ?? ""
    check(
      "ci.yml: a newer push to release/next cancels the older commit's run",
      cancelIf === "${{ github.event_name == 'pull_request' || github.ref == 'refs/heads/release/next' }}" &&
        /^ {2}group: ci-\$\{\{ github\.workflow \}\}-\$\{\{ github\.ref \}\}$/m.test(ciYmlText),
      `cancel-in-progress: ${cancelIf || "(none)"}`
    )
    // Each delegation is honest only while the job it names makes the check on
    // every run that could change its answer. Those jobs are scoped lanes
    // (scripts/ci-scope.mjs), which are not created when their lane is `false`,
    // so each claim is held to two things:
    //
    //   - the step that makes the check runs whenever its lane does, and must
    //     pass: no `continue-on-error`, a job-level `if:` that is exactly the
    //     one named here, and no step `if:` (but `!cancelled()` on
    //     runtime_sanitize, which runs after a failed smoke);
    //   - the lane runs for a change to any file the check reads: `decide`
    //     turns it on for every file under the trees named below and for
    //     tests/run.js and everything it imports. A lane whose read set loses
    //     one of them would skip the only run of the check on a pull request
    //     that changes it.
    const testJob = ciJob(ciYmlText, "test")
    const gateOf = (lane) => `needs.scope.outputs.${lane} != 'false'`
    const stepsOf = (job) => job.split(/\n {6}- /).slice(1)
    const binding = (job, pattern, stepIf = "") => {
      const step = stepsOf(job).find((s) => pattern.test(s))
      const stepIfs = [...(step ?? "").matchAll(/^ {8}if: (.*)$/gm)].map((m) => m[1])
      return step !== undefined && !/^ {8}continue-on-error:/m.test(step) && stepIfs.join() === stepIf
    }
    const filesUnder = (...dirs) =>
      dirs.flatMap((dir) =>
        fs
          .readdirSync(path.join(root, dir), { recursive: true, withFileTypes: true })
          .filter((e) => e.isFile())
          .map((e) => path.relative(root, path.join(e.parentPath, e.name)).split(path.sep).join("/"))
      )
    const importsOf = (file, seen = new Set()) => {
      if (seen.has(file) || !fs.existsSync(path.join(root, file))) {
        return seen
      }
      seen.add(file)
      const text = fs.readFileSync(path.join(root, file), "utf8")
      for (const m of text.matchAll(/^import [^"]*"(\.\.?\/[^"]+)"/gm)) {
        importsOf(path.posix.normalize(path.posix.join(path.posix.dirname(file), m[1])), seen)
      }
      return seen
    }
    // By the read set alone: a deferred lane still names what it reads, for
    // the Release PR and the release that run it.
    const unread = (lane, files) =>
      files.filter(
        (f) =>
          !ciScope.byReadSet({ event: "pull_request", files: [{ path: f, status: "modified" }] }).lanes[lane]
      )
    const laneJob = (job, jobIf) =>
      job !== "" &&
      /^ {4}needs: (scope|\[[^\]]*\bscope\b[^\]]*\])$/m.test(job) &&
      !/^ {4}continue-on-error:/m.test(job) &&
      [...job.matchAll(/^ {4}if: (.*)$/gm)].map((m) => m[1]).join() === jobIf

    // What `nish-cmp` compares with (docs/wp10-ci.md, "What a pull request is
    // compared with"): on a pull request the compiler its base commit builds,
    // and on the Release PR, the release and a dispatched run the seed. The
    // steps' own scripts run here on a small merge commit, with a seed that writes
    // its arguments down.
    const cmpJob = ciJob(ciYmlText, "nish-cmp")
    const cmpStep = (name) => stepsOf(cmpJob).find((s) => s.startsWith(`name: ${name}`)) ?? ""
    const keyOf = (step, key) => new RegExp(`^ {8}${key}: (.*)$`, "m").exec(step)?.[1] ?? ""
    const baseStep = cmpStep("Put the pull request's base commit in its own tree")
    const linkStep = cmpStep("Link the base commit's compiler, or copy it from the cache")
    const baseIf = "github.event_name == 'pull_request' && github.head_ref != 'release/next'"
    const comparing = [
      "The reference compiler and HEAD write the same bytes",
      "The reference compiler and HEAD write the same IR, sidecars aside",
      "The reference compiler and HEAD emit the same IR for random programs",
    ].map(cmpStep)
    const lacking = (steps, texts) => steps.filter((step) => !texts.every((text) => step.includes(text)))
    const comparingWrong = lacking(comparing, [
      "\n          REFERENCE: ${{ steps.base-link.outputs.path || steps.download.outputs.path }}\n",
      '--reference "$REFERENCE"',
      'NISH_BOOTSTRAP="$SEED" node ',
    ])
    const undeclaredBase = lacking(comparing, [
      "\n          BASE: ${{ steps.base.outputs.tree }}\n",
      '--reference "$REFERENCE" ${BASE:+--base "$BASE"} ',
    ])
    check(
      "ci.yml: nish-cmp takes the base commit's compiler on a pull request and the seed on every other run",
      keyOf(baseStep, "id") === "base" &&
        keyOf(baseStep, "if") === baseIf &&
        keyOf(linkStep, "id") === "base-link" &&
        keyOf(linkStep, "if") === "steps.base.outputs.tree != ''" &&
        comparingWrong.length === 0 &&
        undeclaredBase.length === 0,
      JSON.stringify({
        base: keyOf(baseStep, "if"),
        link: keyOf(linkStep, "if"),
        comparingWrong,
        undeclaredBase,
      })
    )
    // At depth 1 the merge commit has no parent there, so `claims.mjs exports`
    // finds no merge base and exits 2 on every pull request.
    const claimsCheckout = stepsOf(ciJob(ciYmlText, "claims")).find((step) =>
      step.includes("actions/checkout@")
    )
    check(
      "ci.yml: the claims job checks out the parents of the merge commit, which `claims.mjs exports` needs",
      /^ {10}fetch-depth: 2$/m.test(claimsCheckout ?? ""),
      claimsCheckout
    )
    // A base step below a comparison leaves its outputs empty there, and an `if:`
    // on a comparison can turn it off: both read as a green comparison with the seed.
    const cmpSteps = stepsOf(cmpJob)
    const orderOf = (step) => cmpSteps.indexOf(step)
    const conditional = comparing.filter((step) => /^ {8}if:/m.test(step))
    check(
      "ci.yml: nish-cmp has the base commit's compiler before it compares, and compares on every event",
      orderOf(baseStep) >= 0 &&
        orderOf(baseStep) < orderOf(linkStep) &&
        comparing.every((step) => orderOf(linkStep) < orderOf(step)) &&
        conditional.length === 0,
      JSON.stringify({ order: [baseStep, linkStep, ...comparing].map(orderOf), conditional })
    )
    // The IR-only step takes its programs from the first step's log, so a log
    // cut short is red even where no refused row is left to show for it.
    const irDir = fs.mkdtempSync(path.join(os.tmpdir(), "nish-cmp-ir-"))
    try {
      const summary = "nish-cmp: 3/3 programs agree (9 files, 27 IR lines) — reference"
      const refused = "  refused compact: both refuse it: NL4020"
      const statusOf = (...lines) => {
        fs.writeFileSync(path.join(irDir, "nish-cmp.log"), [...lines, ""].join("\n"))
        const ran = runStep(comparing[1], {
          cwd: irDir,
          env: { ...process.env, RUNNER_TEMP: irDir, BASE: "" },
        })
        return { status: ran.status, compared: ran.stdout.includes("the IR alone of the 1 program") }
      }
      fs.mkdirSync(path.join(irDir, "tests"))
      fs.writeFileSync(path.join(irDir, "tests", "nish-cmp.js"), "")
      const got = {
        whole: statusOf(refused, summary),
        none: statusOf(summary),
        cut: statusOf(refused),
        empty: statusOf(),
        // Lines nish-cmp prints that hold part of the summary's words and are not it.
        nothing: statusOf(refused, "nish-cmp: 0 programs compared, 1 skipped (no seed available)"),
        note: statusOf(refused, "note: 2 file(s) agree once each compiler's own package root is removed"),
      }
      check(
        "ci.yml: nish-cmp's IR-only step fails on a log of the first step with no summary line",
        got.whole.status === 0 &&
          got.whole.compared &&
          got.none.status === 0 &&
          !got.none.compared &&
          [got.cut, got.empty, got.nothing, got.note].every(
            ({ status, compared }) => status === 1 && !compared
          ) &&
          /`nish-cmp: \$\{agreed\}\/\$\{compared\} programs agree \(/.test(
            fs.readFileSync(path.join(root, "tests", "nish-cmp.js"), "utf8")
          ),
        JSON.stringify(got)
      )
    } finally {
      fs.rmSync(irDir, { recursive: true, force: true })
    }
    const cmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "nish-cmp-base-"))
    try {
      const at = (...parts) => path.join(cmpDir, ...parts)
      const git = (cwd, ...args) =>
        execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@localhost", "-C", cwd, ...args], {
          encoding: "utf8",
          stdio: ["ignore", "pipe", "ignore"],
        }).trim()
      const put = (file, text, mode = 0o644) => {
        fs.mkdirSync(path.dirname(at(file)), { recursive: true })
        fs.writeFileSync(at(file), text, { mode })
      }
      // `runStep` adds `pipefail` to the flags GitHub gives these steps, which name no `shell:` and
      // have no pipe; `outputs` is what the step leaves for later ones.
      const stepRun = (step, cwd, env) => {
        put("outputs", "")
        const ran = runStep(step, {
          cwd,
          env: { ...process.env, RUNNER_TEMP: cmpDir, GITHUB_OUTPUT: at("outputs"), ...env },
        })
        const written = fs.readFileSync(at("outputs"), "utf8").matchAll(/^(\w+)=(.*)$/gm)
        const outputs = Object.fromEntries([...written].map((m) => [m[1], m[2]]))
        return { status: ran.status, outputs, shown: `${ran.stdout}${ran.stderr}` }
      }
      // The base's own script answers with its own tree, so a run of the checkout's would show.
      put(
        "origin/tests/self/compiler-cache.js",
        'const fs = require("node:fs")\nconst args = process.argv.slice(2)\n' +
          'if (args[0] === "--key") console.log("key of " + fs.readFileSync("who", "utf8"))\n' +
          'else fs.writeFileSync(args[1], fs.readFileSync("who", "utf8") + " " + args.slice(2).join(" "))\n'
      )
      put("origin/who", "start")
      put(
        "seed",
        '#!/bin/sh\necho "$@" >> "$ASKED"\n[ "$1" = --help ] && echo "  --allow-panics"\nexit 0\n',
        0o755
      )
      const origin = at("origin")
      git(origin, "init", "--quiet", "--initial-branch=main")
      git(origin, "add", ".")
      git(origin, "commit", "--quiet", "-m", "start")
      git(origin, "checkout", "--quiet", "-b", "change")
      put("origin/change", "")
      git(origin, "add", ".")
      git(origin, "commit", "--quiet", "-m", "change")
      git(origin, "checkout", "--quiet", "main")
      put("origin/who", "base")
      git(origin, "commit", "--quiet", "-am", "base")
      const baseCommit = git(origin, "rev-parse", "HEAD")
      git(origin, "merge", "--quiet", "--no-ff", "-m", "merge", "change")
      put("origin/who", "merged")
      git(origin, "commit", "--quiet", "-a", "--amend", "--no-edit")
      // What actions/checkout leaves: the merge commit alone, without its parents.
      const shallow = (name) => {
        git(cmpDir, "clone", "--quiet", "--depth", "1", `file://${origin}`, at(name))
        return at(name)
      }
      const checkout = shallow("checkout")
      const seed = at("seed")
      const merged = stepRun(baseStep, checkout, { SEED: seed })
      const tree = at("nish-cmp-base")
      const linked = stepRun(linkStep, checkout, { SEED: seed, BASE: tree, ASKED: at("asked") })
      const binary = path.join(tree, "build", "nish")
      const linkedAs = fs.existsSync(binary) ? fs.readFileSync(binary, "utf8") : "nothing"
      check(
        "ci.yml: nish-cmp builds the first parent of the merge commit, with that tree's own script",
        merged.status === 0 &&
          merged.outputs.sha === baseCommit &&
          merged.outputs.tree === tree &&
          merged.outputs.key === "key of base" &&
          linked.status === 0 &&
          linked.outputs.path === binary &&
          linkedAs === `base --seed ${seed}`,
        JSON.stringify({ merged, linked, linkedAs, baseCommit })
      )
      // A base from before that script: the seed links it directly.
      fs.rmSync(path.join(tree, "tests", "self", "compiler-cache.js"), { force: true })
      const direct = stepRun(linkStep, checkout, {
        SEED: seed,
        BASE: tree,
        ASKED: at("asked"),
        GITHUB_WORKSPACE: root,
      })
      const asked = fs.existsSync(at("asked")) ? fs.readFileSync(at("asked"), "utf8").trim().split("\n") : []
      check(
        "ci.yml: nish-cmp links a base commit that has no compiler-cache.js with the seed",
        direct.status === 0 &&
          direct.outputs.path === binary &&
          asked.at(-1) === `--allow-panics src/compile.ts --link ${binary}`,
        JSON.stringify({ direct, asked })
      )
      fs.rmSync(tree, { recursive: true, force: true })
      git(origin, "checkout", "--quiet", "change")
      const plain = stepRun(baseStep, shallow("plain"), { SEED: seed })
      check(
        "ci.yml: nish-cmp stops on a pull request whose HEAD is not a merge commit, naming why",
        plain.status === 1 &&
          plain.outputs.tree === undefined &&
          plain.shown.includes("::error::HEAD has 1 parent(s)"),
        JSON.stringify(plain)
      )
    } finally {
      fs.rmSync(cmpDir, { recursive: true, force: true })
    }

    // Every command each lane's job runs, with files it opens: its entry
    // script, what that imports, and the fixtures it compiles (the composite
    // compiler-cache action counts as a command of every lane that uses it).
    // An entry here proves only that a change to a listed file turns its lane on;
    // it cannot find a read nobody listed. package.json is left out because it is
    // in FULL and turns every lane on whatever the lane lists; the tests/ entries
    // of simd, sha256_macos and fuzz record what those commands read, though the
    // tests/run.js check below already turns those lanes on for all of tests/.
    // Re-derived from each step's `run:` after #1746's review found the
    // bootstrap lane missing the fixtures tests/nish/cli.ts compiles and the
    // postgres lane missing tests/self/. A lane whose read set drops one of
    // these skips the command's only run on a pull request that changes it.
    const compilerCache = [
      "tests/self/compiler-cache.js",
      "tests/self/seed.js",
      "tests/allow-panics.js",
      "scripts/fetch-seed.sh",
      "scripts/build.sh",
      "src/compile.ts",
      "std/term.ts",
      "runtime/nish.d.ts",
    ]
    // What the `rust` section opens of its own, less the guide's page, whose
    // one check needs no toolchain and so runs on a shard.
    const rustOwn = [
      "tests/run.js",
      "tests/pool.js",
      "tests/suite/harness.js",
      "tests/suite/sections.js",
      "tests/suite/link.js",
      ...filesUnder("tests/rust"),
      ...["handles", "names", "values"].map((name) => `tests/hpp/${name}/lib.ts`),
      ...filesUnder("tests/link/rust_static_library"),
    ]
    const laneCommands = snakeKeys({
      bootstrap: {
        "bash scripts/bootstrap.sh --verify": [
          "scripts/bootstrap.sh",
          "scripts/nish-compiler.sh",
          "scripts/build.sh",
          "tests/self/bootstrap.js",
          "tests/allow-panics.js",
          "src/capabilities/lock.ts",
          "src/compile.ts",
          "runtime/nish.d.ts",
        ],
        "node scripts/check-hardening.mjs": ["scripts/check-hardening.mjs"],
        "build/nish tests/nish/cli.ts, then build/nish-cli build/nish": [
          "tests/nish/cli.ts",
          "tests/cases/caps_pure.ts",
          "tests/cases/caps_generic.ts",
          "tests/cases/caps_generic.caps.json",
          "tests/cases/sandbox_hello.ts",
          "tests/link/caps_lock_growth/main.ts",
        ],
      },
      nishCmp: {
        "node tests/nish-cmp.js": [
          "tests/nish-cmp.js",
          "tests/nish-cmp-declared.js",
          ...filesUnder("tests/nish-cmp"),
          "tests/pool.js",
          "tests/self/seed.js",
          "tests/allow-panics.js",
          "tests/cases/caps_pure.ts",
          "tests/driver.c",
          "CHANGELOG.md",
        ],
        "tests/self/compiler-cache.js --key / --link, in the base commit's tree": [
          ...compilerCache,
          "scripts/nish-compiler.sh",
        ],
        "node tests/differential/fuzz.js --stage1 / --emit-ts": [
          "tests/differential/fuzz.js",
          "tests/self/seed.js",
          "tests/allow-panics.js",
          "tests/pool.js",
        ],
      },
      elision: {
        "compiler-cache": compilerCache,
        "node tests/differential/soundness.js": [
          "tests/differential/soundness.js",
          "tests/cases/caps_pure.ts",
          "tests/differential/corpus/argv_words.ts",
          "tests/driver.c",
          "tests/nish-cmp.js",
          "tests/nish-cmp-declared.js",
          ...filesUnder("tests/nish-cmp"),
          "tests/pool.js",
        ],
      },
      simd: {
        "compiler-cache": compilerCache,
        "node tests/run.js simd / float-corpus / the kernels": [
          ...importsOf("tests/run.js"),
          "docs/LANGUAGE.md",
          "tests/simd/sha256.c",
          "tests/link/sha256_hw_vectors/main.ts",
          "tests/cases/caps_pure.ts",
        ],
        "node bench/sha256/run.mjs": ["bench/sha256/run.mjs"],
        "node bench/crc32.mjs, adler32.mjs, chacha20.mjs": [
          "bench/crc32.mjs",
          "bench/adler32.mjs",
          "bench/chacha20.mjs",
        ],
      },
      sha256Macos: {
        "compiler-cache": compilerCache,
        "clang tests/simd/sha256.c, sha256-calls.c": [
          "tests/simd/sha256.c",
          "tests/simd/sha256-calls.c",
          "runtime/runtime-sha256.c",
        ],
        "node tests/run.js sha256_hw": [...importsOf("tests/run.js"), "tests/link/sha256_hw_vectors/main.ts"],
        "node bench/sha256/run.mjs": ["bench/sha256/run.mjs"],
      },
      fuzz: {
        "compiler-cache": compilerCache,
        "bash scripts/fuzz.sh --smoke": ["scripts/fuzz.sh", "tests/fuzz/harness.c"],
        "node tests/run.js runtime_sanitize": [...importsOf("tests/run.js"), "tests/runtime/range-test.c"],
      },
      postgres: {
        "compiler-cache": compilerCache,
        "bash tests/postgres/live/tls-certs.sh": ["tests/postgres/live/tls-certs.sh"],
        "node tests/postgres/live/run.mjs": [
          "tests/postgres/live/run.mjs",
          "tests/postgres/live/live.ts",
          "tests/postgres/live/tls.ts",
          "tests/postgres/carrier.ts",
          "tests/postgres/serve-pool.ts",
          "bench/techempower/db-main.ts",
          "bench/techempower/async-db-main.ts",
        ],
      },
      rust: {
        "compiler-cache": compilerCache,
        "node tests/run.js rust": [...importsOf("tests/run.js"), ...rustOwn],
      },
      gfx: {
        "compiler-cache": compilerCache,
        "sh scripts/fetch-gfx.sh": ["scripts/fetch-gfx.sh"],
        'node tests/run.js "gfx checks"': [
          ...importsOf("tests/run.js"),
          "scripts/build.sh",
          "src/driver/run-cache.ts",
          "src/capabilities/c-symbols.ts",
          "runtime/gfx/nish-gfx.c",
          "runtime/gfx/nish-gfx.h",
          "runtime/gfx/nish-gfx.overrides.json",
          "tests/gfx/triangle.c",
          // tests/gfx.js imports tests/gfx/checks/*.js by reading the directory.
          "tests/gfx/checks/web.js",
          "tests/gfx/chromium.js",
          "tests/gfx/web-triangle.ts",
          "runtime/page-gpu.mjs",
          "runtime/page.mjs",
          "runtime/runtime-wasm.c",
          "std/gpu/web.ts",
          // tests/gfx/checks/game.js builds examples/gfx/sprites.ts on both
          // backends: std/gfx and nish/page/gfx.
          "tests/gfx/checks/game.js",
          "examples/gfx/sprites.ts",
          "std/gfx.ts",
          "std/gfx.wasm32.ts",
          "std/gfx/sprite.ts",
          "runtime/page-gfx.mjs",
          "runtime/page-gfx-advice.mjs",
          "runtime/page-gfx-audio.mjs",
          "runtime/page-gfx-help.mjs",
          "runtime/page-gfx-image.mjs",
          "runtime/page-gfx-input.mjs",
          "runtime/page-gfx-mesh.mjs",
          "runtime/page-gfx-picture.mjs",
          "runtime/page-gfx-screen.mjs",
          "runtime/page-gfx-sprite.mjs",
          "runtime/page-gfx-stream.mjs",
          "runtime/page-gfx-text.mjs",
          // runtime/page-gfx.mjs imports the socket pump, and
          // tests/gfx/checks/socket.js mutates the page around it.
          "tests/gfx/checks/socket.js",
          "tests/gfx/start-socket.mjs",
          "runtime/page-socket.mjs",
          "runtime/page-datagram.mjs",
          "runtime/page-fetch.mjs",
          "runtime/page-device.mjs",
          "runtime/page-save.mjs",
          // ... which it reaches through the table of parts;
          // tests/gfx/checks/parts.js mutates both.
          "runtime/page-parts.mjs",
          "tests/gfx/checks/parts.js",
          "tests/gfx/checks/page-files.js",
          "tests/gfx/start-parts.mjs",
          "tests/gfx/start-game-parts.mjs",
          "runtime/page-game.mjs",
          "runtime/page-frame.mjs",
          "tests/gfx/start-files.mjs",
          "tests/gfx/sprites-used.ts",
          "tests/gfx/input-lock.ts",
          "tests/gfx/input-lock.mjs",
          "tests/gfx/input-files.mjs",
          "tests/gfx/input-native.ts",
          "tests/gfx/input-x11.c",
          "tests/gfx/input-look.mjs",
          "tests/gfx/input-page.mjs",
          "tests/gfx/input-target.mjs",
          "tests/gfx/fake-page.mjs",
          // tests/gfx/checks/touch-time.js runs one tap natively and in a page.
          "tests/gfx/checks/touch-time.js",
          "tests/gfx/touch-time.ts",
          "tests/gfx/touch-time-app.ts",
          "tests/gfx/touch-time-page.mjs",
          // tests/gfx/checks/screen.js runs one program natively, in a stand-in page and in Chromium.
          "tests/gfx/checks/screen.js",
          "tests/gfx/screen.c",
          "tests/gfx/screen-app.ts",
          "tests/gfx/screen-native.ts",
          "tests/gfx/screen-files.mjs",
          "tests/gfx/screen-page.mjs",
          "tests/gfx/screen-pages.mjs",
          "tests/gfx/screen-chromium.mjs",
          // tests/gfx/checks/bench.js builds and runs WP89 S9's benches, the
          // idle one with its Xlib driver.
          "tests/gfx/checks/bench.js",
          "tests/allow-panics.js",
          "bench/gfx-sprites/main.ts",
          "bench/gfx-idle/main.ts",
          "tests/gfx/idle-x11.c",
          // tests/gfx/checks/ui.js builds all of examples/ui on both backends,
          // and mutants of the runner's own text.
          "tests/gfx/checks/ui.js",
          "std/ui/app.ts",
          "examples/ui/todos.ts",
          "examples/ui/hud.ts",
          "examples/ui/controls.ts",
        ],
      }, // The same three commands on the Metal row.
      gfxMacos: {
        "compiler-cache": compilerCache,
        "sh scripts/fetch-gfx.sh": ["scripts/fetch-gfx.sh"],
        'node tests/run.js "gfx checks"': [
          ...importsOf("tests/run.js"),
          "scripts/build.sh",
          "src/driver/run-cache.ts",
          "src/capabilities/c-symbols.ts",
          "runtime/gfx/nish-gfx.c",
          "runtime/gfx/nish-gfx.h",
          "runtime/gfx/nish-gfx.overrides.json",
          "tests/gfx/triangle.c",
          // tests/gfx.js imports tests/gfx/checks/*.js by reading the directory.
          "tests/gfx/checks/web.js",
          "tests/gfx/chromium.js",
          "tests/gfx/web-triangle.ts",
          "runtime/page-gpu.mjs",
          "runtime/page.mjs",
          "runtime/runtime-wasm.c",
          "std/gpu/web.ts",
          // tests/gfx/checks/game.js builds examples/gfx/sprites.ts on both
          // backends: std/gfx and nish/page/gfx.
          "tests/gfx/checks/game.js",
          "examples/gfx/sprites.ts",
          "std/gfx.ts",
          "std/gfx.wasm32.ts",
          "std/gfx/sprite.ts",
          "runtime/page-gfx.mjs",
          "runtime/page-gfx-advice.mjs",
          "runtime/page-gfx-audio.mjs",
          "runtime/page-gfx-help.mjs",
          "runtime/page-gfx-image.mjs",
          "runtime/page-gfx-input.mjs",
          "runtime/page-gfx-mesh.mjs",
          "runtime/page-gfx-picture.mjs",
          "runtime/page-gfx-screen.mjs",
          "runtime/page-gfx-sprite.mjs",
          "runtime/page-gfx-stream.mjs",
          "runtime/page-gfx-text.mjs",
          // runtime/page-gfx.mjs imports the socket pump, and
          // tests/gfx/checks/socket.js mutates the page around it.
          "tests/gfx/checks/socket.js",
          "tests/gfx/start-socket.mjs",
          "runtime/page-socket.mjs",
          "runtime/page-datagram.mjs",
          "runtime/page-fetch.mjs",
          "runtime/page-device.mjs",
          "runtime/page-save.mjs",
          // ... which it reaches through the table of parts;
          // tests/gfx/checks/parts.js mutates both.
          "runtime/page-parts.mjs",
          "tests/gfx/checks/parts.js",
          "tests/gfx/checks/page-files.js",
          "tests/gfx/start-parts.mjs",
          "tests/gfx/start-game-parts.mjs",
          "runtime/page-game.mjs",
          "runtime/page-frame.mjs",
          "tests/gfx/start-files.mjs",
          "tests/gfx/sprites-used.ts",
          "tests/gfx/input-lock.ts",
          "tests/gfx/input-lock.mjs",
          "tests/gfx/input-files.mjs",
          "tests/gfx/input-native.ts",
          "tests/gfx/input-x11.c",
          "tests/gfx/input-look.mjs",
          "tests/gfx/input-page.mjs",
          "tests/gfx/input-target.mjs",
          "tests/gfx/fake-page.mjs",
          // tests/gfx/checks/touch-time.js runs one tap natively and in a page.
          "tests/gfx/checks/touch-time.js",
          "tests/gfx/touch-time.ts",
          "tests/gfx/touch-time-app.ts",
          "tests/gfx/touch-time-page.mjs",
          // tests/gfx/checks/screen.js runs one program natively, in a stand-in page and in Chromium.
          "tests/gfx/checks/screen.js",
          "tests/gfx/screen.c",
          "tests/gfx/screen-app.ts",
          "tests/gfx/screen-native.ts",
          "tests/gfx/screen-files.mjs",
          "tests/gfx/screen-page.mjs",
          "tests/gfx/screen-pages.mjs",
          "tests/gfx/screen-chromium.mjs",
          // tests/gfx/checks/bench.js builds and runs WP89 S9's benches, the
          // idle one with its Xlib driver.
          "tests/gfx/checks/bench.js",
          "tests/allow-panics.js",
          "bench/gfx-sprites/main.ts",
          "bench/gfx-idle/main.ts",
          "tests/gfx/idle-x11.c",
          // tests/gfx/checks/ui.js builds all of examples/ui on both backends,
          // and mutants of the runner's own text.
          "tests/gfx/checks/ui.js",
          "std/ui/app.ts",
          "examples/ui/todos.ts",
          "examples/ui/hud.ts",
          "examples/ui/controls.ts",
        ],
      },
      // The Windows row: a cross-link on ubuntu, then a readback on windows-latest.
      gfxWindows: {
        "compiler-cache": compilerCache,
        "sh scripts/fetch-gfx.sh --target x86_64-w64-windows-gnu": ["scripts/fetch-gfx.sh"],
        'node tests/run.js "gfx windows"': [
          ...importsOf("tests/run.js"),
          "tests/gfx/windows.js",
          "tests/gfx.js",
          "scripts/build.sh",
          "src/driver/run-cache.ts",
          "src/capabilities/c-symbols.ts",
          "runtime/gfx/nish-gfx.c",
          "runtime/gfx/nish-gfx.h",
          "examples/gfx/triangle.ts",
          "examples/gfx/clear.ts",
          "tests/gfx/sprites-offscreen.ts",
          "std/gfx.ts",
          "std/gfx/framebuffer.ts",
        ],
        // From the artifact gfx-windows-link uploads: the job checks nothing out.
        "node tests/gfx/windows-readback.mjs": [
          "tests/gfx/windows-readback.mjs",
          // SPRITE_PIXELS and the frame lines the Linux row pins.
          "tests/gfx/sprite-pixels.mjs",
        ],
      },
      windows: {
        // The windows section on a Linux shard links every case and the spawn
        // harness for the triple; the windows-native job runs what it uploaded.
        "node tests/run.js windows": [
          ...importsOf("tests/run.js"),
          "scripts/build.sh",
          "src/capabilities/c-symbols.ts",
          "runtime/runtime-os.c",
          "runtime/runtime-host.c",
          "tests/nish/windows-spawn.ts",
          "tests/windows/dacl.c",
        ],
        "node tests/windows/run-manifest.mjs": ["tests/windows/run-manifest.mjs"],
      },
      macosKeychain: {
        "compiler-cache": compilerCache,
        "node tests/run.js credential-keychain": [
          ...importsOf("tests/run.js"),
          "tests/link/std_credential_keychain/main.ts",
          "std/credential.ts",
        ],
      },
      ref32Macos: {
        "compiler-cache": compilerCache,
        // The section links tests/cases/compact_list.ts with -g and imports
        // tools/lldb/ref32.py into lldb (and tools/gdb/ref32.py where gdb is).
        'node tests/run.js "compact debugger"': [
          ...importsOf("tests/run.js"),
          "tests/cases/compact_list.ts",
          "tools/lldb/ref32.py",
          "tools/gdb/ref32.py",
        ],
      },
      crossMacos: {
        "compiler-cache": compilerCache,
        // The section links its own program, which imports nish/sqlite, for both architectures.
        "node tests/run.js cross_link": [
          ...importsOf("tests/run.js"),
          "scripts/build.sh",
          "src/compile.ts",
          "std/sqlite.ts",
          "runtime/runtime.c",
          "runtime/sqlite/nish-sqlite.c",
          "runtime/sqlite/sqlite3.c",
          // The release guide's commands, run on its example.
          "docs/guide/using-nish/releasing-binaries.md",
          "examples/release-binaries/main.ts",
        ],
      },
      claims: {
        "compiler-cache": compilerCache,
        "bash scripts/fetch-vector.sh": ["scripts/fetch-vector.sh", ".vector-version"],
        "node --test 'tests/claims/*.test.mjs'": [
          ...filesUnder("tests/claims"),
          "scripts/claims.mjs",
          "tests/pool.js",
        ],
        "node scripts/claims.mjs prove|exports|mutate": [
          "scripts/claims.mjs",
          "tests/pool.js",
          ...filesUnder("claims"),
          "contracts/rfc9000-quic-varint.json",
          "std/net/quic-packet.ts",
        ],
      },
    })
    // tests/run.js imports the two CI scripts for the checks of the ci.yml
    // sections, which FOCUS runs for a change to them; no lane's section calls
    // either.
    const ciOwn = ["scripts/ci-scope.mjs", "scripts/ci-verdict.mjs"]
    const commandGaps = Object.entries(laneCommands).flatMap(([lane, commands]) => [
      ...(ciScope.LANES.some((l) => l.name === lane) ? [] : [`${lane}: not a lane`]),
      ...Object.entries(commands).flatMap(([command, files]) => [
        ...(files.length === 0 ? [`${lane}: ${command}: no file`] : []),
        ...files
          .filter((f) => !fs.existsSync(path.join(root, f)))
          .map((f) => `${lane}: ${command}: ${f} does not exist`),
        ...unread(lane, files)
          .filter((f) => !ciOwn.includes(f))
          .map((f) => `${lane}: ${command}: ${f} would not turn it on`),
      ]),
    ])
    const commandCount = Object.values(laneCommands).reduce(
      (n, commands) => n + Object.keys(commands).length,
      0
    )
    const uncoveredLanes = ciScope.LANES.map((l) => l.name).filter((l) => !(l in laneCommands))
    check(
      `ci-scope: a change to a file any lane command opens, but the two scripts of CI's own, turns that lane on, for every listed command (${commandCount}) of all ${ciScope.LANES.length} lanes`,
      commandGaps.length === 0 && uncoveredLanes.length === 0,
      `${commandGaps.join("\n") || "no gap"}\nlanes with no command listed: ${uncoveredLanes.join(", ") || "none"}`
    )

    // The compiler's own lanes are off for a change to a program, so the check
    // above asks only half their decision. `decide` must still turn each on, or
    // defer it to the Release PR by name, for every other file its commands
    // open. A section run by tests/run.js is left out: a shard runs it when the
    // lane is off.
    const tree = ciScope.readTree(root)
    const PROGRAM = /^(std|tests\/cases|tests\/link|tests\/differential\/corpus)\//
    const harnessGaps = ciScope.LANES.filter((l) => l.harness).flatMap(({ name }) =>
      Object.entries(laneCommands[name])
        .filter(([command]) => !command.startsWith("node tests/run.js"))
        .flatMap(([command, files]) =>
          files
            .filter((f) => !PROGRAM.test(f))
            .filter((f) => {
              const changed = [{ path: f, status: "modified" }]
              const r = ciScope.decide({ event: "pull_request", files: changed, jobs: [], tree })
              return !r.lanes[name] && !r.deferred.includes(name)
            })
            .map((f) => `${name}: ${command}: ${f} leaves it off`)
        )
    )
    check(
      "ci-scope: a compiler lane comes on, or is deferred by name, for every file its own commands open that is not a program",
      harnessGaps.length === 0,
      harnessGaps.join("\n")
    )

    // No shard has a Rust toolchain, so no shard stands in for this lane: a pull
    // request must turn it on for each of these, programs included.
    const rustRead = ["src/interop/rust.ts", "std/text.ts", "runtime/nish.h", "scripts/build.sh"]
    const rustOff = [...rustOwn, ...rustRead].filter((f) => {
      const changed = [{ path: f, status: "modified" }]
      return !ciScope.decide({ event: "pull_request", files: changed, jobs: [], tree }).lanes.rust
    })
    const rustUnasked = ciScope.decide({
      event: "pull_request",
      files: [{ path: "tests/cases/arr_push.ts", status: "modified" }],
      jobs: [],
      tree,
    }).lanes.rust
    check(
      "ci-scope: a pull request that changes a file only the rust section reads runs the rust job, and one that changes another case does not",
      rustOff.length === 0 && rustUnasked === false,
      `left off: ${rustOff.join(", ") || "none"}; on for another case: ${rustUnasked}`
    )
    const rustJob = ciJob(ciYmlText, "rust")
    check(
      "ci.yml: the rust job fails without a Rust toolchain, on a skip and on a summary with no pass",
      /^ +NISH_REQUIRE_RUST: "1"$/m.test(rustJob) &&
        rustJob.includes("grep -E '^[1-9][0-9]* passed, 0 failed'") &&
        rustJob.includes("if grep -E '^SKIP  '"),
      rustJob
    )

    // A lane whose job runs tests/run.js reads all of tests/ but tests/ci-scope
    // and tests/claims, which the claims job alone runs:
    // a section can open any fixture there, and #1746's second review found a
    // hand-picked list missing tests/runtime/range-test.c.
    const testsFiles = filesUnder("tests").filter((f) => !/^tests\/(?:ci-scope|claims)\//.test(f))
    const runJsLanes = ciScope.LANES.filter((l) =>
      l.jobs.some((j) => /^\s+(?:\$run )?node tests\/run\.js /m.test(ciJob(ciYmlText, j)))
    )
    const runJsMisses = runJsLanes.flatMap((l) =>
      unread(l.name, testsFiles)
        .slice(0, 5)
        .map((f) => `${l.name}: ${f}`)
    )
    const ciScopeRead = ciScope.LANES.filter(
      (l) =>
        ciScope.byReadSet({ event: "pull_request", files: [{ path: "tests/ci-scope/README.md" }] }).lanes[
          l.name
        ]
    )
    check(
      "ci-scope: every lane whose job runs tests/run.js turns on for any file under tests/ but tests/ci-scope and tests/claims",
      runJsLanes.length >= 3 && runJsMisses.length === 0 && ciScopeRead.length === 0,
      `lanes running tests/run.js: ${runJsLanes.map((l) => l.name).join(", ") || "none"}\n` +
        `misses: ${runJsMisses.join(", ") || "none"}\n` +
        `lanes a tests/ci-scope change turns on: ${ciScopeRead.map((l) => l.name).join(", ") || "none"}`
    )

    // The flags reach the Test step from `scope`, which passes one only while
    // the job it delegates to runs. A flag passed with that job off is a check
    // that runs nowhere. A flag with no lane of its own (`lane` is "") is passed
    // on every run.
    const passed = "\n          DELEGATE: ${{ needs.scope.outputs.delegate }}\n"
    const flagged = (flag, lane) => {
      const others = Object.fromEntries(ciScope.LANES.map((l) => [l.name, l.name !== lane]))
      if (lane !== "" && ciScope.delegateFlags(others, []).split(" ").includes(flag)) {
        throw new Error(`${flag} is passed while the ${lane} lane is off`)
      }
      return (
        testJob.includes(flag) ||
        (testJob.includes(passed) &&
          ciScope
            .delegateFlags({ [lane]: true }, [])
            .split(" ")
            .includes(flag))
      )
    }

    // The `test` job's whole condition: quick passed or had nothing to run,
    // `scope` gave the run a shard, and `moved` made its list where one was asked
    // for, and did not say that none is left.
    const testJobIf =
      "${{ !cancelled() && needs.scope.result == 'success' && (needs.quick.result == 'success' || needs.quick.result == 'skipped') && needs.scope.outputs.shards != '[]' && (needs.moved.result == 'success' || needs.scope.outputs.compare == 'false') && needs.moved.outputs.shards != '[]' }}"

    /** What a pull request that changes one file runs: `planTests`'s answer and the lanes that are on. */
    const planOf = (file, jobs = [], status = "modified") => {
      const files = [{ path: file, status }]
      const { suite, lanes: on } = ciScope.decide({ event: "pull_request", files, jobs, tree })
      return { on, ...ciScope.planTests(suite, on, tree) }
    }

    // A claim is proven and mutated in the `claims` job alone: no shard and no
    // other lane starts for one. The two sections of `quick` that scan every
    // tracked file still do.
    const claimPlans = [
      ["claims/x.ts", "added"],
      ["claims/windows.ts", "modified"],
      ["claims/survivors.json", "modified"],
      ["tests/claims/claims.test.mjs", "modified"],
    ].flatMap(([file, status]) => {
      const { on, shards, quick } = planOf(file, [], status)
      const ran = ciScope.LANES.map((l) => l.name).filter((name) => on[name])
      const got = `lanes ${ran.join()}, shards ${shards.join()}, quick ${quick.join()}`
      return got === "lanes claims, shards , quick ciScope,licences" ? [] : [`${file}: ${got}`]
    })
    check(
      "ci-scope: a pull request that changes only a claim or the claims tests runs the claims job, the two quick sections that scan every file, and no shard",
      claimPlans.length === 0,
      claimPlans.join("\n")
    )

    // `--delegate-quick=<keys>` (DELEGATE_QUICK): the shards leave those sections
    // to the `quick` job, which is honest only while that job runs the same list,
    // can fail, and stands before the shards. So one plan gives both, and every
    // key names a section the suite has.
    {
      const { listsOf } = await import("../ci-scope/related.js")
      const quickJob = ciJob(ciYmlText, "quick")
      const quickStep = stepsOf(quickJob).find((st) => /npm test -- /.test(st)) ?? ""
      // The one place that spells the flag: the filters' step, which a plan with
      // both `quick` and `words` runs after the job.
      const filtersFlag = '"$filter" | tee'
      const spelled = ciYmlText.split("\n").filter((l) => /^[^#]*--delegate-quick/.test(l))
      const quickPlans = {
        "the suite's harness": [planOf("tests/suite/harness.js"), ciScope.QUICK],
        "the compiler": [
          planOf("src/cli.ts"),
          ciScope.QUICK.filter((key) => ciScope.COMPILER_CORE.includes(key)),
        ],
        "the quick job": [planOf(".github/workflows/ci.yml", ["quick"]), ciScope.QUICK],
        "a note nothing reads": [planOf("docs/x.md"), []],
      }
      const quickWrong = Object.entries(quickPlans).flatMap(([name, [{ on, shards, plan, quick }, want]]) => {
        const flags = ciScope.delegateFlags(on, quick).split(" ")
        const left = flags.filter((f) => f.startsWith("--delegate-quick"))
        const dealt = shards.flatMap((n) => listsOf(plan[`s${n}`].args, tree).sections)
        return [
          ...(quick.join() === want.join() ? [] : [`${name}: quick runs ${quick.join() || "nothing"}`]),
          ...(left.join() === (want.length > 0 ? `--delegate-quick=${want.join()}` : "")
            ? []
            : [`${name}: the shards leave out ${left.join() || "nothing"}`]),
          ...(quick.some((key) => dealt.includes(key)) ? [`${name}: a shard runs a quick section`] : []),
        ]
      })
      const unknownKeys = ciScope.QUICK.filter((key) => !sectionKeys(root).includes(key))
      const quickWiring = {
        "the job can be skipped or pass without its sections": !laneJob(
          quickJob,
          "needs.scope.outputs.quick != '[]'"
        ),
        "it does not take its sections from scope": !quickStep.includes(
          "\n          SECTIONS: ${{ join(fromJSON(needs.scope.outputs.quick), ',') }}\n"
        ),
        "it does not run them": !binding(
          quickJob,
          /npm test -- --seed build\/seed\/bin\/nish --sections "\$SECTIONS" \|/
        ),
        "a step other than the filters' spells the flag, or that one does not":
          spelled.length !== 1 || !spelled[0].includes(filtersFlag),
        "no plan here has both the job and the filters":
          quickPlans["the quick job"][0].plan.s1?.words !== ciScope.FOCUS.join(" "),
        "the shards do not take the flags scope gives": !testJob.includes(passed),
      }
      const wiredWrong = Object.keys(quickWiring).filter((what) => quickWiring[what])
      check(
        "ci.yml: each section of the quick job runs there or in a shard, never both and never neither: one plan gives the job its sections and the shards --delegate-quick",
        quickWrong.length === 0 && unknownKeys.length === 0 && wiredWrong.length === 0,
        [...quickWrong, ...unknownKeys.map((key) => `no section ${key}`), ...wiredWrong].join("\n")
      )
    }

    // `--delegate-fixed-point`: `bootstrap` rebuilds src/ with the seed, then
    // with itself, and compares (scripts/bootstrap.sh --verify).
    const bootstrapJob = ciJob(ciYmlText, "bootstrap")
    const fixedPointMisses = unread("bootstrap", [
      ...filesUnder("src", "std", "runtime"),
      "scripts/bootstrap.sh",
      "scripts/build.sh",
      "tests/self/bootstrap.js",
      "nish-capabilities.lock.json",
    ])
    check(
      "ci.yml: the `test` job delegates the fixed point only while the `bootstrap` job runs scripts/bootstrap.sh --verify",
      testJob !== "" &&
        (!flagged("--delegate-fixed-point", "bootstrap") ||
          (laneJob(bootstrapJob, `${gateOf("bootstrap")} && needs.seeds.outputs.rows != '[]'`) &&
            /^ {4}needs: \[seeds, scope\]$/m.test(bootstrapJob) &&
            binding(bootstrapJob, /bash scripts\/bootstrap\.sh --verify$/m) &&
            fixedPointMisses.length === 0)),
      `files the bootstrap lane would skip on: ${fixedPointMisses.slice(0, 20).join(", ") || "none"}\n\n` +
        `bootstrap job:\n${bootstrapJob || "(not found)"}`
    )

    // `--delegate-sanitizers` (DELEGATE_SANITIZERS): `fuzz-smoke` builds and
    // replays every target and runs the runtime unit test under the sanitizers.
    const fuzzSmoke = ciJob(ciYmlText, "fuzz-smoke")
    // The fuzz lane reads tests/ wholesale (but tests/ci-scope): a list picked
    // file by file missed tests/runtime/range-test.c, which runtime_sanitize
    // compiles under ASan and UBSan.
    const sanitizerMisses = unread("fuzz", [
      ...filesUnder("src", "std", "runtime"),
      ...testsFiles,
      "scripts/fuzz.sh",
    ])
    check(
      "ci.yml: the `test` job delegates the sanitizers only while `fuzz-smoke` runs scripts/fuzz.sh --smoke and node tests/run.js runtime_sanitize",
      testJob !== "" &&
        (!flagged("--delegate-sanitizers", "fuzz") ||
          (laneJob(fuzzSmoke, gateOf("fuzz")) &&
            binding(fuzzSmoke, /^ {8}run: bash scripts\/fuzz\.sh --smoke$/m) &&
            binding(fuzzSmoke, /^\s+node tests\/run\.js runtime_sanitize /m, "${{ !cancelled() }}") &&
            sanitizerMisses.length === 0)),
      `files the fuzz lane would skip on: ${sanitizerMisses.slice(0, 20).join(", ") || "none"}\n\n` +
        `fuzz-smoke job:\n${fuzzSmoke || "(not found)"}`
    )

    // `--delegate-bench-timing` (DELEGATE_BENCH_TIMING): the crypto twins'
    // timed portable proofs run in the Release PR's dispatched run of this same
    // job. That holds while ci.yml can be dispatched and release-lock.mjs does
    // dispatch it, the `test` job's `if:` is that `scope` gave it a shard and its
    // Test step's one `if:` is that the plan gave the shard lists (a dispatched
    // run gives every shard its share), and the flag is honoured on a
    // `pull_request` event alone.
    {
      const honoured = conditionsOf(SUITE.statements, "DELEGATE_BENCH_TIMING")
      const testStep = stepsOf(testJob).find((st) => /npm test -- /.test(st)) ?? ""
      check(
        "ci.yml: the `test` job delegates the crypto twins' timed proofs only on a pull request, and runs them in the Release PR's dispatched run",
        testJob !== "" &&
          (!flagged("--delegate-bench-timing", "") ||
            (/^ {2}workflow_dispatch:$/m.test(ciYmlText) &&
              /^ {2}for \(const workflow of \[[^\]]*"ci\.yml"[^\]]*\]\) \{$/m.test(
                fs.readFileSync(path.join(root, "scripts", "release-lock.mjs"), "utf8")
              ) &&
              laneJob(testJob, testJobIf) &&
              ciScope.decide({
                event: "workflow_dispatch",
                files: [{ path: ciScope.DOCUMENT_DIRS[0].replace("**", "x.md"), status: "modified" }],
              }).suite.everything !== null &&
              testStep !== "" &&
              !/^ {8}continue-on-error:/m.test(testStep) &&
              [...testStep.matchAll(/^ {8}if: (.*)$/gm)].map((m) => m[1]).join() ===
                "fromJSON(needs.moved.outputs.plan || needs.scope.outputs.plan)[format('s{0}', matrix.shard)].args != ''" &&
              honoured.includes('process.env.GITHUB_EVENT_NAME === "pull_request"'))),
        `Test step:\n${testStep || "(not found)"}`
      )
    }
    // `--delegate-ir-checks` (DELEGATE_IR_CHECKS) hands a link program's compile
    // checks to the `test` job, which is honest only while that job runs every
    // program `runtime-net` does. So the flag comes from `scope`, which knows
    // the plan, and the suite line adds no filter of its own to that plan.
    {
      const suiteLine = /npm test -- (.*?) \|/.exec(ciJob(ciYmlText, "test"))?.[1] ?? ""
      const words = suiteLine.split(/\s+/).filter(Boolean)
      const taken = ['"${delegate[@]}"', '"${results[@]}"', '"${args[@]}"']
      const filters = words.filter(
        (w, i) => !w.startsWith("--") && !taken.includes(w) && words[i - 1] !== "--seed"
      )
      const uncommented = ciYmlText
        .split("\n")
        .filter((l) => !l.trimStart().startsWith("#"))
        .join("\n")
      const netJob = ciJob(ciYmlText, "runtime-net")
      const wiring = {
        "the suite line is not found": suiteLine === "",
        "the suite line leaves out the plan": !taken.every((w) => words.includes(w)),
        [`the suite line has the filters ${filters.join(", ")}`]: filters.length > 0,
        "ci.yml names the flag itself": uncommented.includes("--delegate-ir-checks"),
        "runtime-net does not run net_ with the flag scope gives":
          !/^ {4}needs: scope$/m.test(netJob) ||
          !netJob.includes("\n          DELEGATE_IR: ${{ needs.scope.outputs.delegate_ir }}\n") ||
          !netJob.includes('read -ra delegate <<< "$DELEGATE_IR" || true\n') ||
          !netJob.includes('node tests/run.js net_ --shard "$SHARD/3" "${delegate[@]}" |'),
        "a job but runtime-net asks for the flag": uncommented.split("outputs.delegate_ir }}").length !== 3,
      }
      const net = [...tree.links].filter((name) => name.includes("net_"))
      const everything = Object.fromEntries(ciScope.LANES.map((l) => [l.name, true]))
      /** The link programs a plan's shards run, which all nine `--shard`s do between them. */
      const linksRun = ({ shards, plan }) => {
        const args = shards.map((n) => plan[`s${n}`].args)
        return new Set(args).size === 9 && args.every((a) => /^--shard [1-9]\/9$/.test(a))
          ? tree.links
          : new Set(args.flatMap((a) => (/--links (\S+)/.exec(a)?.[1] ?? "").split(",")))
      }
      // The flag has to go with a run of everything, or runtime-net never saves the work.
      const plans = {
        "a change to the suite's harness": [planOf("tests/suite/harness.js"), true],
        "a change to the compiler": [planOf("src/cli.ts"), false],
        "a page of the guide": [planOf("docs/guide/index.md"), false],
        "one link program": [planOf(`tests/link/${net[0]}/main.ts`), false],
        "a library module": [planOf("std/net/http.ts"), false],
      }
      const wrongPlans = Object.entries(plans).flatMap(([name, [planned, want]]) => {
        const flag = ciScope.delegateIr(planned)
        const run = linksRun(planned)
        const left = flag === "" ? [] : net.filter((link) => !run.has(link))
        return [
          ...(left.length > 0 ? [`${name}: no shard checks the compile of ${left.length} programs`] : []),
          ...((flag === "--delegate-ir-checks") === want ? [] : [`${name}: the flag is "${flag}"`]),
        ]
      })
      if (ciScope.delegateFlags(everything, []).includes("--delegate-ir-checks")) {
        wrongPlans.push("the shards delegate the checks too")
      }
      const wrongWiring = Object.keys(wiring).filter((what) => wiring[what])
      check(
        "ci.yml: `runtime-net` takes --delegate-ir-checks from scope, which gives it only when the `test` job runs every program that job does",
        net.length > 100 && wrongWiring.length === 0 && wrongPlans.length === 0,
        [...wrongWiring, ...wrongPlans].join("\n") || `only ${net.length} programs named net_`
      )
    }

    // #1724: the runtime_sanitize step fails on a failed or skipped check. It
    // pipes the run through `tee`, so without `set -o pipefail` the step's
    // status is tee's; it requires a non-zero passed count with 0 failed, and
    // a SKIP line fails it (a missing sanitizer runtime prints one and passes
    // nothing). `|| true` anywhere in it would hide all three.
    const sanitizeStep =
      stepsOf(fuzzSmoke).find((s) => /^\s+node tests\/run\.js runtime_sanitize /m.test(s)) ?? ""
    check(
      "ci.yml: fuzz-smoke's runtime_sanitize step fails on a failed check, on no passed checks and on a SKIP",
      /^ {10}set -o pipefail$/m.test(sanitizeStep) &&
        /^ {10}node tests\/run\.js runtime_sanitize .*\| tee "\$RUNNER_TEMP\/runtime-sanitize\.log"$/m.test(
          sanitizeStep
        ) &&
        /^ {10}grep -E '\^\[1-9\]\[0-9\]\* passed, 0 failed' "\$RUNNER_TEMP\/runtime-sanitize\.log"$/m.test(
          sanitizeStep
        ) &&
        /^ {10}if grep -E '\^SKIP {2}' "\$RUNNER_TEMP\/runtime-sanitize\.log"; then exit 1; fi$/m.test(
          sanitizeStep
        ) &&
        !/\|\|\s*(true|:)(\s|$)/m.test(sanitizeStep) &&
        !/continue-on-error/.test(sanitizeStep) &&
        sanitizeStep.indexOf("set -o pipefail") < sanitizeStep.indexOf("node tests/run.js runtime_sanitize"),
      `runtime_sanitize step:\n${sanitizeStep || "(not found)"}`
    )
    // WP72 S4: interop.yml runs on a pull request only when a changed file
    // matches its `paths`, so every file its `grpc` job opens must: the
    // workflow, what server.dockerfile copies in for the gRPC server, the
    // check script and proto it runs, and the server's sources, followed
    // through every relative and `nish/` import (std/net and std/crypto are on
    // the list whole). The build job's own reads (scripts/, src/, runtime/)
    // are the `build` job's, shared with every other job here.
    const interopYml = fs.readFileSync(path.join(root, ".github", "workflows", "interop.yml"), "utf8")
    const interopPaths = ciScope.workflowPaths(interopYml)
    const sourcesOf = (file, seen = new Set()) => {
      if (seen.has(file) || !fs.existsSync(path.join(root, file))) {
        return seen
      }
      seen.add(file)
      const text = fs.readFileSync(path.join(root, file), "utf8")
      for (const m of text.matchAll(/^import [^"]*"(\.\.?\/[^"]+|nish\/[^"]+)"/gm)) {
        const spec = m[1].endsWith(".ts") ? m[1] : `${m[1]}.ts`
        sourcesOf(
          spec.startsWith("nish/")
            ? `std/${spec.slice("nish/".length)}`
            : path.posix.normalize(path.posix.join(path.posix.dirname(file), spec)),
          seen
        )
      }
      return seen
    }
    const grpcSources = [...sourcesOf("tests/link/net_grpc_interop/main.ts")]
    const grpcReads = [
      ".github/workflows/interop.yml",
      "tests/interop/server.dockerfile",
      "tests/interop/run-endpoint.sh",
      ...filesUnder("tests/interop/grpc"),
      ...grpcSources,
    ]
    const grpcMisses = grpcReads.filter((f) => !ciScope.matches(f, interopPaths ?? []))
    const grpcJob = ciJob(interopYml, "grpc")
    const dockerfile = fs.readFileSync(path.join(root, "tests", "interop", "server.dockerfile"), "utf8")
    check(
      "interop.yml: every file the `grpc` job opens is on its pull_request paths",
      interopPaths !== null &&
        ciScope.workflowPaths('on:\n  push:\n    paths:\n      - "a/**"\n') === null &&
        ["tests/link/net_grpc/rig.ts", "std/net/grpc.ts", "std/testing.ts"].every((f) =>
          grpcSources.includes(f)
        ) &&
        grpcMisses.length === 0 &&
        /^ {8}run: tests\/interop\/grpc\/check\.sh /m.test(grpcJob) &&
        dockerfile.includes("tests/link/net_grpc_interop/main.ts"),
      `paths: ${JSON.stringify(interopPaths)}\nfiles off them: ${grpcMisses.join(", ") || "none"}\n` +
        `sources: ${grpcSources.length}`
    )

    // #2942 bounded server.dockerfile's apt step after a stalled mirror hung
    // the interop build until its 10-minute limit (runs 47782466528 and
    // 48004098618). No job reads that RUN line, so an edit that drops one guard
    // would pass everything until a mirror stalls again. This reads the guards
    // from the text, since cloud sessions have no Docker, and names each one
    // that does not hold. The rest of the build is measured, not written down
    // anywhere the check can read: 118 s of passing run 47960117174's 143 s
    // build step, as the dockerfile's comment says.
    const aptBuildRestSeconds = 118
    const aptStepGuards = (dockerText, workflowText) => {
      const failed = []
      const runs = []
      let open = null
      for (const line of dockerText.split("\n")) {
        if (open === null && !/^\s*RUN\s/i.test(line)) {
          continue
        }
        if (open !== null && line.trimStart().startsWith("#")) {
          continue
        }
        const part = line.replace(/\\$/, "")
        open = open === null ? part : `${open} ${part.trim()}`
        if (!line.endsWith("\\")) {
          runs.push(open)
          open = null
        }
      }
      const run = runs.find((r) => r.includes("apt-get")) ?? ""
      // A shell function's whole definition, found by counting braces: its body
      // holds `${...}` expansions, which are balanced.
      const definition = (name) => {
        const start = run.indexOf(`${name}() {`)
        if (start < 0) {
          return ""
        }
        let depth = 0
        for (let i = start; i < run.length; i++) {
          if (run[i] === "{") {
            depth += 1
          } else if (run[i] === "}") {
            depth -= 1
          }
          if (run[i] === "}" && depth === 0) {
            return run.slice(start, i + 1)
          }
        }
        return ""
      }
      const boundedDef = definition("bounded")
      const retriedDef = definition("retried")
      // An apt command on any line of the file but a comment, whatever holds it
      // (a heredoc, a lowercase or indented RUN, an exec form), with what `echo`
      // prints left out: a message naming apt-get runs nothing, unless it
      // substitutes a command or is piped on. A word is a call when its last
      // path component is an apt front end (apt, apt-get, /usr/bin/apt-get,
      // aptitude, apt-add-repository, add-apt-repository); /etc/apt/ and
      // apt.log are not.
      const printed = /echo "(?:[^"\\$`]|\\.|\$(?!\())*"(?!\s*\|)/g
      const aptCount = (text) =>
        text
          .replace(printed, 'echo ""')
          .split(/[\s;&|()"'`<>=,[\]{}$:#]+/)
          .filter((word) => /^(apt[\w-]*|[\w-]*-apt(-[\w-]*)?)$/.test(word.slice(word.lastIndexOf("/") + 1)))
          .length
      const aptCalls = dockerText
        .split("\n")
        .filter((l) => !l.trimStart().startsWith("#"))
        .reduce((n, l) => n + aptCount(l), 0)
      // T = 0 turns timeout's limit off, and K = 0 its kill.
      const bounded = /^bounded\(\) \{ timeout -k ([1-9]\d*) ([1-9]\d*) apt-get [^;|&]*; \}$/.exec(boundedDef)
      if (
        aptCalls !== 1 ||
        aptCount(boundedDef) !== 1 ||
        runs.filter((r) => r.includes(boundedDef)).length !== 1 ||
        !/ bounded "\$@" /.test(retriedDef)
      ) {
        failed.push("every apt-get runs through bounded")
      }
      if (bounded === null) {
        failed.push("bounded runs apt-get under timeout -k K T")
      }
      // retried's loop, as written: bounded first in the attempt loop's body,
      // nothing wrapped round it, and the attempt loop's `done` (where the
      // do/done nesting first returns to zero) followed only by the failure.
      const attempts =
        /^retried\(\) \{ for attempt in ((?:\d+ )*\d+); do write_list; bounded "\$@" 2>&1 \| tee \/tmp\/apt\.log && return 0; /.exec(
          retriedDef
        )
      const flat = retriedDef.replace(printed, 'echo ""')
      let depth = 0
      let attemptEnd = -1
      for (const word of flat.matchAll(/(?<=[\s;])(do|done)(?=[\s;])/g)) {
        depth += word[1] === "do" ? 1 : -1
        if (depth === 0 && attemptEnd < 0) {
          attemptEnd = word.index
        }
      }
      if (
        attempts === null ||
        /\b(while|until|select|FUNCNAME)\b/.test(flat) ||
        [...retriedDef.matchAll(/(?<![\w-])(bounded|retried)(?![\w(-])/g)].length !== 1 ||
        depth !== 0 ||
        !/^done; (echo "" >&2; )?return 1; \}$/.test(flat.slice(attemptEnd))
      ) {
        failed.push("retried tries a fixed number of times, then fails")
      }
      // The step's own commands, with the three helpers' definitions taken out.
      // The sum below counts only a call that is a whole command of the chain,
      // so a call anywhere else (in a loop, a group, another helper) leaves it
      // unproved: bounded once inside retried, and no other.
      const outside = [boundedDef, definition("write_list"), retriedDef].reduce(
        (text, def) => text.replace(def, ""),
        run
      )
      const calls = outside
        .replace(/^\s*RUN\s+/i, "")
        .split(" && ")
        .map((c) => c.trim())
        .filter((c) => /^(bounded|retried) /.test(c))
      const callTokens = /(?<![\w-])(bounded|retried)(?![\w(-])/g
      const everyCallCounted =
        [...run.matchAll(callTokens)].length === calls.length + 1 &&
        [...retriedDef.matchAll(callTokens)].length === 1
      const updates = calls.filter((c) => / update$/.test(c))
      if (
        updates.length === 0 ||
        !updates.every((c) => /^retried (.* )?-o APT::Update::Error-Mode=any update$/.test(c))
      ) {
        failed.push("the update keeps APT::Update::Error-Mode=any")
      }
      const installs = calls.filter((c) => / install /.test(c))
      const download = installs.findIndex((c) => /^retried install .* --download-only /.test(c))
      if (
        installs.length !== 2 ||
        download !== 0 ||
        !/^bounded install .* --no-download /.test(installs[1]) ||
        installs[0].replace(" --download-only ", " ") !==
          installs[1].replace(/^bounded/, "retried").replace(" --no-download ", " ")
      ) {
        failed.push("the install after the download runs with --no-download")
      }
      // Every call cut: retried costs its attempts, each T + K, and a bare
      // bounded call one cut. This bounds apt alone: a command of the step that
      // is not apt (a `sleep`) is in the measured rest, not in this sum.
      const cut = bounded === null ? Number.POSITIVE_INFINITY : Number(bounded[1]) + Number(bounded[2])
      const tries = attempts === null ? Number.POSITIVE_INFINITY : attempts[1].split(" ").length
      const terms = calls.map((c) => (c.startsWith("retried ") ? `${tries} x ${cut}` : `${cut}`))
      const worst = calls.reduce((sum, c) => sum + (c.startsWith("retried ") ? tries * cut : cut), 0)
      const buildStep =
        stepsOf(ciJob(workflowText, "build")).find((s) =>
          s.startsWith("name: Build tests/interop/server.dockerfile\n")
        ) ?? ""
      // The step's limit, which binds only while the job's is higher: a job
      // limit at or under it would cut the step at whatever the earlier steps
      // left, which nothing here measures.
      const minutes = /^ {8}timeout-minutes: (\d+)$/m.exec(buildStep)
      const jobMinutes = /^ {4}timeout-minutes: (\d+)$/m.exec(ciJob(workflowText, "build"))
      const limit = minutes === null ? 0 : Number(minutes[1]) * 60
      const jobLimit = jobMinutes === null ? Number.POSITIVE_INFINITY : Number(jobMinutes[1]) * 60
      if (
        !everyCallCounted ||
        !/^ {8}run: docker build -f tests\/interop\/server\.dockerfile /m.test(buildStep) ||
        !(worst + aptBuildRestSeconds < limit) ||
        !(limit < jobLimit)
      ) {
        failed.push("the worst case fits the build step's limit")
      }
      const comment = dockerText
        .split("\n")
        .filter((l) => l.startsWith("#"))
        .map((l) => l.replace(/^# ?/, ""))
        .join(" ")
      const stated =
        /The worst case, every call cut, is (.+?) = (\d+) s;.* about (\d+) s of the step's (\d+),/.exec(
          comment
        )
      if (
        stated === null ||
        stated[1] !== terms.join(" + ") ||
        Number(stated[2]) !== worst ||
        Number(stated[3]) !== worst + aptBuildRestSeconds ||
        Number(stated[4]) !== limit
      ) {
        failed.push("the comment states the computed worst case")
      }
      return { failed, worst, limit, terms }
    }
    const aptGuards = aptStepGuards(dockerfile, interopYml)
    // One mutant per guard, each an edit of the real text that removes only
    // that guard. The timeout mutant rewrites the comment's sums to match, so
    // only the step limit refuses it.
    const aptMutants = [
      ["every apt-get runs through bounded", 'bounded "$@" 2>&1', 'apt-get $APT_OPTS "$@" 2>&1'],
      ["every apt-get runs through bounded", "&& bounded install -y", "&& apt-get $APT_OPTS install -y"],
      ["bounded runs apt-get under timeout -k K T", "{ timeout -k 5 60 apt-get", "{ apt-get"],
      [
        "every apt-get runs through bounded",
        "WORKDIR /nish\n",
        "RUN <<EOF\napt-get update\nEOF\nWORKDIR /nish\n",
      ],
      ["every apt-get runs through bounded", "WORKDIR /nish\n", "run apt-get update\nWORKDIR /nish\n"],
      ["every apt-get runs through bounded", "WORKDIR /nish\n", "  RUN apt-get update\nWORKDIR /nish\n"],
      [
        "every apt-get runs through bounded",
        "WORKDIR /nish\n",
        "RUN /usr/bin/apt-get update\nWORKDIR /nish\n",
      ],
      [
        "every apt-get runs through bounded",
        "WORKDIR /nish\n",
        'RUN ["/usr/bin/apt-get","update"]\nWORKDIR /nish\n',
      ],
      [
        "every apt-get runs through bounded",
        "WORKDIR /nish\n",
        "RUN apt-add-repository universe\nWORKDIR /nish\n",
      ],
      [
        "every apt-get runs through bounded",
        "WORKDIR /nish\n",
        "RUN add-apt-repository universe\nWORKDIR /nish\n",
      ],
      [
        "every apt-get runs through bounded",
        'echo "apt-get failed three times: $*" >&2',
        'echo "apt-get update" | sh',
      ],
      [
        "every apt-get runs through bounded",
        'echo "apt-get failed three times: $*"',
        'echo "apt-get failed: $(apt-get update)"',
      ],
      ["retried tries a fixed number of times, then fails", "for attempt in 1 2 3; do", "while true; do"],
      [
        "retried tries a fixed number of times, then fails",
        "tee /tmp/apt.log && return 0;",
        'tee /tmp/apt.log && return 0; "${FUNCNAME[0]}" "$@" && return 0;',
      ],
      [
        "retried tries a fixed number of times, then fails",
        'bounded "$@" 2>&1 | tee /tmp/apt.log && return 0;',
        'for x in 1 2 3 4 5 6 7 8 9; do write_list; bounded "$@" 2>&1 | tee /tmp/apt.log && return 0; done;',
      ],
      [
        "the update keeps APT::Update::Error-Mode=any",
        "retried -o APT::Update::Error-Mode=any update",
        "retried update",
      ],
      ["the install after the download runs with --no-download", " --no-download ", " "],
      ["the comment states the computed worst case", "+ 65 = 455 s;", "+ 65 = 400 s;"],
      [
        "the worst case fits the build step's limit",
        "&& retried -o APT::Update::Error-Mode=any update",
        "&& for pass in 1 2; do retried -o APT::Update::Error-Mode=any update; done",
      ],
    ].map(([guard, from, to]) => ({ guard, docker: dockerfile.replace(from, to), yml: interopYml }))
    aptMutants.push({
      guard: "the worst case fits the build step's limit",
      docker: dockerfile
        .replace("timeout -k 5 60 apt-get", "timeout -k 5 90 apt-get")
        .replace("3 x 65 + 3 x 65 + 65 = 455 s;", "3 x 95 + 3 x 95 + 95 = 665 s;")
        .replace("about 573 s of", "about 783 s of"),
      yml: interopYml,
    })
    // A zero T or K, with the comment's sums rewritten to match.
    for (const [k, t] of [
      [5, 0],
      [0, 60],
    ]) {
      const cut = k + t
      aptMutants.push({
        guard: "bounded runs apt-get under timeout -k K T",
        docker: dockerfile
          .replace("timeout -k 5 60 apt-get", `timeout -k ${k} ${t} apt-get`)
          .replace("3 x 65 + 3 x 65 + 65 = 455 s;", `3 x ${cut} + 3 x ${cut} + ${cut} = ${7 * cut} s;`)
          .replace("about 573 s of", `about ${7 * cut + aptBuildRestSeconds} s of`),
        yml: interopYml,
      })
    }
    aptMutants.push({
      guard: "the worst case fits the build step's limit",
      docker: dockerfile,
      yml: interopYml.replace(
        /(\n {2}build:\n(?: {4}.*\n)*? {4}timeout-minutes: )15\n/,
        (_text, head) => `${head}10\n`
      ),
    })
    aptMutants.push({
      guard: "the worst case fits the build step's limit",
      docker: dockerfile.replace("step's 600,", "step's 540,"),
      yml: interopYml.replace(
        /(- name: Build tests\/interop\/server\.dockerfile\n {8}timeout-minutes: )10\n/,
        (_text, head) => `${head}9\n`
      ),
    })
    const aptAccepted = aptMutants.filter(
      (m) =>
        (m.docker === dockerfile && m.yml === interopYml) ||
        !aptStepGuards(m.docker, m.yml).failed.includes(m.guard)
    )
    check(
      "server.dockerfile: every apt-get runs bounded, the update keeps Error-Mode=any, the install reads no network, and the retried worst case fits interop.yml's build step",
      aptGuards.failed.length === 0 && aptAccepted.length === 0,
      `guards that do not hold: ${aptGuards.failed.join("; ") || "none"}\n` +
        `worst case: ${aptGuards.terms.join(" + ")} = ${aptGuards.worst} s + ${aptBuildRestSeconds} s of ${aptGuards.limit} s\n` +
        `mutants accepted: ${aptAccepted.map((m) => m.guard).join("; ") || "none"}`
    )

    // The `runner` job, the whole corpus through the golden runner written in
    // Nish, runs when a run asks for everything rather than per push: on the
    // Release PR, in the run release.yml makes of this workflow at the tag,
    // which its `release` job needs, and under `ci:full`. The ci-scope checks
    // hold which runs those are; this holds the job to `scope`'s answer.
    // The per-push proof of the runner is the `nishRunner` section above.
    const runnerIf = /^ {4}if: (.*)$/m.exec(ciJob(ciYmlText, "runner"))?.[1] ?? ""
    const releaseYml = fs.readFileSync(path.join(root, ".github", "workflows", "release.yml"), "utf8")
    check(
      "ci.yml: the `runner` job runs unless scope left it out, and release.yml still calls ci.yml",
      runnerIf === "needs.scope.outputs.runner != 'false'" &&
        /^ {4}uses: \.\/\.github\/workflows\/ci\.yml$/m.test(ciJob(releaseYml, "ci")),
      `runner job's if: ${runnerIf || "(none)"}`
    )

    // The job deals its corpus over its `shard:` list and `--check-runner`
    // checks a deal of as many slices as it names, so that count is the list's
    // length too, or the deal checked is not the deal run. The self-hosting
    // section holds the list to the `--shard "$SHARD/<n>"` it runs.
    const runnerJob = ciJob(ciYmlText, "runner")
    const runnerList = /^\s+shard: \[([\d, ]+)\]$/m.exec(runnerJob)
    const checked = /--check-runner build\/nish-runner (\d+) /.exec(runnerJob)
    check(
      "ci.yml: the `runner` job's --check-runner deals as many slices as its shard list",
      runnerList !== null && checked !== null && Number(checked[1]) === runnerList[1].split(",").length,
      `shard list: ${runnerList ? runnerList[1] : "(none)"}, --check-runner ${checked ? checked[1] : "(none)"}`
    )

    // interop.yml's `build`, which every interop job needs, skips a pull request
    // without the `ci:interop` or `ci:full` label, and only a pull request: the
    // Release PR's dispatched run (release-lock.yml) and the tag, whose call from
    // release.yml has the tag push as `github.event`, run it in full. Nothing
    // runs it on a push to main.
    const interopBuildIf = /^ {4}if: (.*)$/m.exec(ciJob(interopYml, "build"))?.[1] ?? ""
    const releaseLockText = fs.readFileSync(path.join(root, "scripts", "release-lock.mjs"), "utf8")
    check(
      "interop.yml: `build` skips only an unlabelled pull request and another label's event, which cancels nothing, never the tag run release.yml calls or the Release PR's",
      interopBuildIf ===
        "${{ (github.event_name != 'pull_request' || contains(github.event.pull_request.labels.*.name, 'ci:interop') || contains(github.event.pull_request.labels.*.name, 'ci:full')) && (github.event.action != 'labeled' || github.event.label.name == 'ci:interop' || github.event.label.name == 'ci:full') }}" &&
        /^ {4}uses: \.\/\.github\/workflows\/interop\.yml$/m.test(ciJob(releaseYml, "interop")) &&
        /^ {2}workflow_dispatch:$/m.test(interopYml) &&
        !/^ {2}push:/m.test(interopYml) &&
        !/^ {2}push:/m.test(ciYmlText) &&
        /^ {4}types: \[opened, synchronize, reopened, labeled\]$/m.test(interopYml) &&
        /^ {2}for \(const workflow of \[[^\]]*"interop\.yml"[^\]]*\]\) \{$/m.test(releaseLockText) &&
        /^ {4}interop-\$\{\{ \(github\.event\.action == 'labeled' && github\.event\.label\.name != 'ci:interop' && github\.event\.label\.name != 'ci:full'\) && format\('label-\{0\}', github\.run_id\) \|\| /m.test(
          interopYml
        ),
      `build job's if: ${interopBuildIf || "(none)"}`
    )

    // crosstraffic, the runner's longest row, runs on a release's tag and no
    // other run: release.yml's call is the only one that sets the input, so a
    // matrix that dropped the gate would put it back on every pull request, and
    // a call that dropped `crosstraffic: true` would run it nowhere.
    const runnerGroups = /^ {8}group: (.*)$/m.exec(ciJob(interopYml, "quic-interop-runner"))?.[1] ?? ""
    check(
      "interop.yml: the quic-interop-runner's crosstraffic row runs only when release.yml's call asks for it",
      runnerGroups ===
        `\${{ fromJSON(inputs.crosstraffic && '["tests","rebind","goodput","crosstraffic"]' || '["tests","rebind","goodput"]') }}` &&
        /^ {6}crosstraffic: true$/m.test(ciJob(releaseYml, "interop")) &&
        !/crosstraffic: /.test(ciJob(interopYml, "quic-interop-runner").replace(/^ *#.*$/gm, "")),
      `matrix group: ${runnerGroups || "(none)"}`
    )

    // playground.yml's build runs on a pull request that touches a file it
    // reads. The job runs playground/cloudflare.sh, the command Cloudflare
    // deploys the site with, so the reads come from that script's text: each
    // script it runs, build.mjs's imports, and each path build.mjs joins to the
    // root (a directory counts whole). The compiler's two config files and the
    // lock are named here, because it finds them by itself.
    const playgroundYml = fs.readFileSync(path.join(root, ".github", "workflows", "playground.yml"), "utf8")
    const playgroundPaths = ciScope.workflowPaths(playgroundYml)
    const siteJob = ciJob(playgroundYml, "build")
    const siteCommand = fs.readFileSync(path.join(root, "playground", "cloudflare.sh"), "utf8")
    const siteScripts = [...siteCommand.matchAll(/^(?:bash|node|\.) ([\w./-]+\.(?:sh|mjs))/gm)].map(
      (m) => m[1]
    )
    const siteBuild = fs.readFileSync(path.join(root, "playground", "build.mjs"), "utf8")
    const siteJoins = [...siteBuild.matchAll(/join\(root, ((?:"[^"]+"(?:, )?)+)/g)]
      .map((m) => [...m[1].matchAll(/"([^"]+)"/g)].map((part) => part[1]).join("/"))
      .filter((f) => f !== "build" && !f.startsWith("build/"))
    const siteReads = [
      ".github/workflows/playground.yml",
      "playground/cloudflare.sh",
      ...siteScripts,
      "install.sh",
      ...["build.mjs", "page/main.mjs", "worker/build.mjs", "worker/check.mjs", "worker/run.mjs"].flatMap(
        (f) => [...importsOf(`playground/${f}`)]
      ),
      ...["src", "std", "runtime"].flatMap((dir) => filesUnder(dir)),
      ...siteJoins.flatMap((f) => (fs.statSync(path.join(root, f)).isDirectory() ? filesUnder(f) : [f])),
      "package.json",
      "tsconfig.json",
      "nish-capabilities.lock.json",
    ]
    const siteMisses = siteReads.filter((f) => !ciScope.matches(f, playgroundPaths ?? []))
    check(
      "playground.yml: every file its `build` job opens is on its pull_request paths",
      ["scripts/fetch-seed.sh", "scripts/nish-compiler.sh", "playground/build.mjs"].every((f) =>
        siteScripts.includes(f)
      ) &&
        ["scripts/build.sh", "src/compile.ts", "std"].every((f) => siteJoins.includes(f)) &&
        ["web/wasi.mjs", "examples/gfx/demos/headers.mjs"].every((f) => siteReads.includes(f)) &&
        siteMisses.length === 0,
      playgroundPaths === null
        ? "playground.yml has no pull_request `paths:` list this check can read"
        : `missing: ${siteMisses.join(", ") || "none"}; scripts ${siteScripts.join(", ")}; joins ${siteJoins.join(", ")}`
    )

    // Cloudflare builds and deploys the site itself (SC-36 in
    // docs/security/supply-chain.md), so the pull request's build is the proof
    // that its command works: the job runs that script and nothing else, on the
    // Ubuntu release the script unpacks packages for.
    const uncommented = (text) => text.replace(/^\s*#.*$/gm, "")
    const siteRuns = [...uncommented(siteJob).matchAll(/^ {6,8}(?:- )?run: (.*)$/gm)].map((m) => m[1])
    check(
      "playground.yml: the build runs Cloudflare's own command, and only that, on Ubuntu 24.04",
      siteRuns.join("\n") === "bash playground/cloudflare.sh" &&
        /^ {4}runs-on: ubuntu-24\.04$/m.test(siteJob) &&
        !/continue-on-error/.test(uncommented(playgroundYml)),
      `runs: ${siteRuns.join(" | ") || "(none)"}`
    )

    // The repository holds no secret a workflow reads: npm trusts release.yml's
    // identity, and Cloudflare reads the repository rather than being sent to.
    const workflowsDir = path.join(root, ".github", "workflows")
    const secretReads = fs
      .readdirSync(workflowsDir)
      .filter((file) =>
        /\bsecrets\b/.test(uncommented(fs.readFileSync(path.join(workflowsDir, file), "utf8")))
      )
    check(
      "no workflow reads a repository secret or passes one on",
      secretReads.length === 0,
      `these name \`secrets\`: ${secretReads.join(", ")}`
    )

    // The Worker serves the directory build.mjs writes, runs no code, and
    // answers a missing path with 404.html and not with the page.
    const siteWorker = JSON.parse(
      fs
        .readFileSync(path.join(root, "playground", "wrangler.jsonc"), "utf8")
        .replace(/^\s*\/\/.*$/gm, "")
        .replace(/,(\s*[}\]])/g, "$1")
    )
    check(
      "playground/wrangler.jsonc: the Worker serves playground/dist, runs no script and answers a missing path with 404",
      siteWorker.name === "nish-playground" &&
        siteWorker.main === undefined &&
        siteWorker.assets.directory === "./dist" &&
        siteWorker.assets.not_found_handling === "404-page" &&
        /^let dist = join\(here, "dist"\)$/m.test(siteBuild),
      JSON.stringify(siteWorker)
    )
  }
  if (selects("nish-cmp-main", "release.yml", "ci.yml")) {
    for (const [label, failure] of nishCmpMain()) {
      check(`nish-cmp-main: ${label}`, failure === null, String(failure))
    }
  }
  // release.yml runs ci.yml again only when no green run tested the tag's tree
  // (docs/wp10-ci.md, "The release reuses the Release PR's run"). These checks
  // hold scripts/ci-verdict.mjs to taking only a dispatched, green ci.yml run of
  // this repository on `release/next` whose commit has that tree, and release.yml
  // to publishing only behind a `ci` that passed or a verdict that named a run.
  if (selects("ci.yml", "ci-verdict", "release.yml")) {
    // The verdict trusts a dispatched `release/next` run to have run what the
    // tag's run would: every lane and `runner` (the ci-scope checks). That holds
    // only while nothing else in ci.yml reads the ref or the event, so a new read has to be weighed here before it lands.
    const refReadRe = /github\.(?:ref|head_ref|ref_type|ref_name|base_ref|event_name|event\.)/
    const refReads = fs
      .readFileSync(path.join(root, ".github", "workflows", "ci.yml"), "utf8")
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => !line.startsWith("#") && refReadRe.test(line))
    const knownRefReads = [
      (l) => l === "group: ci-${{ github.workflow }}-${{ github.ref }}",
      (l) =>
        l ===
        "cancel-in-progress: ${{ github.event_name == 'pull_request' || github.ref == 'refs/heads/release/next' }}",
      // the gate's name, which a pull request's run on release/next does not get
      (l) =>
        l ===
        "name: ${{ github.event_name == 'pull_request' && github.head_ref == 'release/next' && github.event.pull_request.head.repo.full_name == github.repository && 'ci-gate (not the locked release)' || 'ci-gate' }}",
      (l) => l === "if: always() && github.event_name == 'workflow_dispatch'", // the dispatch status
      (l) => l === "PR_NUMBER: ${{ github.event.pull_request.number }}",
      (l) => l === "PR_LABELS: ${{ toJSON(github.event.pull_request.labels.*.name) }}",
      // The link programs' results are restored on a pull request alone, so a
      // dispatched run builds every program, as the tag's would.
      (l) =>
        l ===
        "if: github.event_name == 'pull_request' && needs.moved.outputs.plan != '' && fromJSON(needs.moved.outputs.plan)[format('s{0}', matrix.shard)].args != ''",
      // ...and saved there alone.
      (l) =>
        l ===
        "if: ${{ always() && github.event_name == 'pull_request' && hashFiles('build/cache/link-results/*.json') != '' }}",
      // The lint job's instruction-count step picks its base by event: a pull
      // request's merge-base, any other run's parent commit. A dispatched
      // `release/next` run and the tag's run both take the parent, and the
      // Release PR does not touch bench/instructions.json, so both compare the
      // same counts.
      (l) => l === "EVENT: ${{ github.event_name }}",
      (l) => l === "PR_BASE: ${{ github.event.pull_request.base.sha }}",
      (l) => l === "PR_HEAD: ${{ github.event.pull_request.head.sha }}",
      // nish-cmp takes a pull request's base commit as its reference. A
      // dispatched `release/next` run and the tag's run both skip the step and
      // compare with the last release.
      (l) => l === "if: github.event_name == 'pull_request' && github.head_ref != 'release/next'",
      // ...and the claims job judges a pull request against the same commit. A
      // dispatched `release/next` run and the tag's run both skip the step and
      // mutate every function.
      (l) => l === "if: github.event_name == 'pull_request' && github.head_ref != 'release/next'",
    ]
    const unknownRefReads = refReads.filter((l) => !knownRefReads.some((known) => known(l)))
    check(
      "ci.yml: only the concurrency group, the gate's name, the dispatch status, the scope job, the link results' restore, the instruction-count base, and the base commit of nish-cmp and of claims read the ref or event",
      unknownRefReads.length === 0 && refReads.length === knownRefReads.length,
      `reads: ${refReads.length} of ${knownRefReads.length} expected\nunknown: ${unknownRefReads.join("\n") || "none"}`
    )
    const repo = "amritk/nish"
    const sha = (c) => c.repeat(40)
    const good = {
      id: 7,
      path: ".github/workflows/ci.yml",
      event: "workflow_dispatch",
      ...snakeKeys({
        headBranch: "release/next",
        headRepository: snakeKeys({ fullName: repo }),
        headSha: sha("a"),
      }),
      status: "completed",
      conclusion: "success",
      repository: snakeKeys({ fullName: repo }),
    }
    const refused = {
      "a pull_request run": { event: "pull_request" },
      "a push run": { event: "push" },
      "a run on main": snakeKeys({ headBranch: "main" }),
      "a failed run": { conclusion: "failure" },
      "a cancelled run": { conclusion: "cancelled" },
      "a run still going": { status: "in_progress", conclusion: null },
      "a fork's run": snakeKeys({ headRepository: snakeKeys({ fullName: "someone/nish" }) }),
      "another repository's run": { repository: snakeKeys({ fullName: "someone/nish" }) },
      "another workflow's run": { path: ".github/workflows/interop.yml" },
      "a run with no commit": snakeKeys({ headSha: "abc" }),
    }
    const wrongly = Object.entries(refused)
      .filter(([, change]) => ciVerdict.eligible({ ...good, ...change }, repo))
      .map(([what]) => what)
    check(
      "ci-verdict: only a green, dispatched ci.yml run of this repository on release/next is eligible",
      ciVerdict.eligible(good, repo) && ciVerdict.eligible(null, repo) === false && wrongly.length === 0,
      `eligible though refused: ${wrongly.join(", ") || "none"}`
    )
    const trees = { [sha("a")]: sha("1"), [sha("b")]: sha("2"), [sha("c")]: sha("2") }
    const treeOf = async (commit) => trees[commit] ?? ""
    const runs = [
      { ...good, id: 1, ...snakeKeys({ headSha: sha("a") }) },
      { ...good, id: 2, ...snakeKeys({ headSha: sha("b") }), conclusion: "failure" },
      {
        ...good,
        id: 3,
        ...snakeKeys({ headSha: sha("b"), headRepository: snakeKeys({ fullName: "someone/nish" }) }),
      },
      { ...good, id: 4, ...snakeKeys({ headSha: sha("c") }) },
    ]
    const picked = await ciVerdict.pickRun({ runs, repo, tree: sha("2"), treeOf })
    const none = await ciVerdict.pickRun({ runs, repo, tree: sha("3"), treeOf })
    const notTree = await ciVerdict.pickRun({ runs, repo, tree: "", treeOf: async () => "" })
    check(
      "ci-verdict: the run picked is the newest eligible one with the tag's tree, and none matches no tree",
      picked?.id === 4 && none === null && notTree === null,
      `picked ${picked?.id ?? "none"}, unmatched ${none?.id ?? "none"}, empty tree ${notTree?.id ?? "none"}`
    )
    // findTestedRun, the lookup both release.yml's `verdict` and ci-scope.mjs's
    // release merge make: it asks the API for the commit's tree and the green
    // dispatched runs on release/next, and throws rather than answer on bad input.
    const asked = []
    const fakeApi = (url) => {
      asked.push(url)
      const commit = /\/git\/commits\/([0-9a-f]{40})$/.exec(url)?.[1]
      if (commit === sha("d")) {
        return Promise.resolve({ tree: { sha: sha("2") } })
      }
      if (commit !== undefined) {
        return Promise.resolve({ tree: { sha: trees[commit] ?? "" } })
      }
      return Promise.resolve(snakeKeys({ workflowRuns: runs }))
    }
    const found = await ciVerdict.findTestedRun({
      repo,
      sha: sha("d"),
      token: "t",
      api: "https://api.test",
      get: fakeApi,
    })
    const listUrl = asked.find((u) => u.includes("/actions/workflows/ci.yml/runs?"))
    let refusedInput = ""
    try {
      await ciVerdict.findTestedRun({ repo, sha: sha("d"), token: "", get: fakeApi })
    } catch (err) {
      refusedInput = err.message
    }
    check(
      "ci-verdict: findTestedRun lists green dispatched runs on release/next, matches the commit's tree, and throws without a token",
      found.run?.id === 4 &&
        found.tree === sha("2") &&
        listUrl ===
          "https://api.test/repos/amritk/nish/actions/workflows/ci.yml/runs?branch=release%2Fnext&event=workflow_dispatch&status=success&per_page=20" &&
        refusedInput !== "",
      JSON.stringify({ found: found.run?.id ?? null, tree: found.tree, asked, refusedInput })
    )

    const releaseText = fs.readFileSync(path.join(root, ".github", "workflows", "release.yml"), "utf8")
    const job = (name) => ciJob(releaseText, name)
    const verdictJob = job("verdict")
    const permsOf = (text) =>
      (/^ {4}permissions:\n((?: {6}\S.*\n?)+)/m.exec(text)?.[1] ?? "")
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean)
        .sort()
    const ifOf = (text) =>
      /^ {4}if: >-\n((?: {6}.*\n?)+)/m
        .exec(text)?.[1]
        ?.split("\n")
        .map((l) => l.trim())
        .join(" ")
        .trim() ??
      /^ {4}if: (.*)$/m.exec(text)?.[1] ??
      ""
    const needsOf = (text) => /^ {4}needs: (.*)$/m.exec(text)?.[1] ?? ""
    const releaseIf =
      "${{ !cancelled() && needs.targets.result == 'success' && needs.binaries.result == 'success' && " +
      "(needs.ci.result == 'success' || (needs.ci.result == 'skipped' && needs.verdict.result == 'success' && needs.verdict.outputs.tested != '')) }}"
    check(
      "release.yml: `verdict` reads actions only, `ci` grants what ci.yml asks and runs unless `verdict` named a run, and `release` needs a passed `ci` or that run",
      JSON.stringify(permsOf(verdictJob)) === JSON.stringify(["actions: read", "contents: read"]) &&
        /^ {8}run: node scripts\/ci-verdict\.mjs$/m.test(verdictJob) &&
        /^ {6}tested: \$\{\{ steps\.verdict\.outputs\.tested \}\}$/m.test(verdictJob) &&
        needsOf(job("ci")) === "verdict" &&
        ifOf(job("ci")) === "${{ !cancelled() && needs.verdict.outputs.tested == '' }}" &&
        needsOf(job("binaries")) === "[targets]" &&
        needsOf(job("release")) === "[verdict, ci, targets, binaries]" &&
        ifOf(job("release")) === releaseIf &&
        ifOf(job("interop")) === "${{ !cancelled() && needs.release.result == 'success' }}" &&
        ifOf(job("npm")) ===
          "${{ !cancelled() && needs.targets.result == 'success' && needs.release.result == 'success' }}" &&
        JSON.stringify(permsOf(job("ci"))) ===
          JSON.stringify(["attestations: read", "contents: read", "statuses: write"]) &&
        // The one other job with an `actions` scope dispatches nish-cmp-main.yml.
        JSON.stringify(permsOf(job("nish-cmp-main"))) === JSON.stringify(["actions: write"]) &&
        (releaseText.match(/^ {6}actions: /gm) ?? []).length === 2 &&
        /^ {6}actions: read$/m.test(verdictJob),
      `verdict permissions: ${permsOf(verdictJob).join(", ")}\nci permissions: ${permsOf(job("ci")).join(", ")}\nci if: ${ifOf(job("ci"))}\n` +
        `binaries needs: ${needsOf(job("binaries"))}\nrelease if: ${ifOf(job("release"))}`
    )
  }
  // The test shards' logs stopped partway through the link results, green, with
  // no summary line and no PASS line after the cut (tests/stdio.js says why).
  // Proved the way it broke: a child prints a burst much larger than a pipe
  // holds into a reader that is not yet reading, runs synchronous work, prints
  // a last line and calls `process.exit`. Read from the bytes that arrive,
  // never from a tool's message. The first check shows the harness reproduces
  // the loss, so the second's whole output is the helper's doing.
  if (selects("stdio")) {
    const work = fs.mkdtempSync(path.join(os.tmpdir(), "nish-stdio-"))
    try {
      const LINES = 20000
      const child = path.join(work, "child.mjs")
      fs.writeFileSync(
        child,
        [
          'import { spawnSync } from "node:child_process"',
          `import { blockingStdio } from ${JSON.stringify(pathToFileURL(path.join(root, "tests", "stdio.js")).href)}`,
          'if (process.argv[2] === "blocking") blockingStdio()',
          `for (let i = 0; i < ${LINES - 1}; i++) console.log(\`PASS  burst line \${i}\`)`,
          'spawnSync(process.execPath, ["-e", "setTimeout(() => {}, 200)"])',
          'console.log("END")',
          "process.exit(0)",
          "",
        ].join("\n")
      )
      const through = (mode) => {
        const out = path.join(work, `out.${mode}`)
        const run = spawnSync(
          "bash",
          [
            "-c",
            '"$1" "$2" "$3" | { sleep 1; cat; } > "$4"; exit "${PIPESTATUS[0]}"',
            "bash",
            process.execPath,
            child,
            mode,
            out,
          ],
          { stdio: "ignore" }
        )
        const lines = fs.existsSync(out) ? fs.readFileSync(out, "utf8").split("\n").slice(0, -1) : []
        return { status: run.status, lines }
      }
      const plain = through("plain")
      check(
        "stdio: a non-blocking stdout pipe loses its tail to process.exit behind a slow reader",
        plain.status === 0 && plain.lines.length < LINES && plain.lines.at(-1) !== "END",
        `exit status ${plain.status}, ${plain.lines.length} of ${LINES} line(s), last ${JSON.stringify(plain.lines.at(-1))}`
      )
      const blocking = through("blocking")
      check(
        "stdio: blockingStdio() writes every line before process.exit, behind a slow reader",
        blocking.status === 0 && blocking.lines.length === LINES && blocking.lines.at(-1) === "END",
        `exit status ${blocking.status}, ${blocking.lines.length} of ${LINES} line(s), last ${JSON.stringify(blocking.lines.at(-1))}`
      )
    } finally {
      fs.rmSync(work, { recursive: true, force: true })
    }
    // And this run took it: where its stdout is a pipe, as on CI, the
    // descriptor's flags (the kernel's, from /proc) have no O_NONBLOCK.
    if (process.platform === "linux" && fs.fstatSync(1).isFIFO()) {
      const flags = /^flags:\s*([0-7]+)$/m.exec(fs.readFileSync("/proc/self/fdinfo/1", "utf8"))?.[1]
      const O_NONBLOCK = 0o4000
      check(
        "stdio: this run's stdout pipe is blocking",
        flags !== undefined && (Number.parseInt(flags, 8) & O_NONBLOCK) === 0,
        `fd 1 flags ${flags}`
      )
    }
  }

  // #1836: the stored console log of shard 8 has stopped partway through the
  // link programs in green runs, taking the summary line with it. The Test step
  // keeps the whole log in a file and the next step copies the results into the
  // step summary, which the runner uploads apart from the console. These checks
  // hold the two steps to that shape and prove the parts they lean on.
  if (selects("ci.yml", "ci-test-summary")) {
    const stepsOf = (job) =>
      ciJob(ciYmlText, job)
        .split(/\n {6}- /)
        .slice(1)
    // The `quick` job's Test step is the `test` job's with another choice of
    // sections, and is red by the same lines, so both are held to them.
    for (const [job, name] of [
      ["test", "ci.yml: the Test step"],
      ["quick", "ci.yml: the quick job's Test step"],
    ]) {
      const testStep = stepsOf(job).find((st) => /npm test -- /.test(st)) ?? ""
      // The step's status is npm's alone: `set +e` lets the pipe finish so both
      // statuses can be written down, and the step then exits with npm's. A
      // `set -o pipefail` left in would fail the run for tee's warning.
      check(
        `${name} tees with --output-error=warn, records npm's and tee's statuses and exits with npm's`,
        /^ {10}set \+e$/m.test(testStep) &&
          /^ {10}npm test -- .*\| tee --output-error=warn "\$RUNNER_TEMP\/test\.log"$/m.test(testStep) &&
          /^ {10}status=\("\$\{PIPESTATUS\[@\]\}"\)$/m.test(testStep) &&
          /^ {10}echo "npm=\$\{status\[0\]\} tee=\$\{status\[1\]\}" > "\$RUNNER_TEMP\/test\.status"$/m.test(
            testStep
          ) &&
          /^ {10}exit "\$\{status\[0\]\}"$/m.test(testStep) &&
          !/pipefail|\|\|\s*(true|:)(\s|$)/m.test(testStep),
        `Test step:\n${testStep || "(not found)"}`
      )
      // The step's own script, run with `npm` a shell function that prints a log
      // and returns a status, under the `bash -e` the runner uses: a log cut
      // before its summary line fails the step although npm exited 0 (the shards
      // that lost their tail went green this way), and a whole one does not.
      // Read from the step's exit status alone.
      const runBody = /^ {8}run: \|\n((?: {10}.*\n?)+)/m.exec(testStep)?.[1]?.replace(/^ {10}/gm, "") ?? ""
      const stepWork = fs.mkdtempSync(path.join(os.tmpdir(), "nish-test-step-"))
      try {
        const stepExit = (log, npmStatus) =>
          spawnSync(
            "bash",
            ["-e", "-c", `npm() { printf '%s' "$FAKE_LOG"; return "$FAKE_STATUS"; }\n${runBody}`],
            {
              env: {
                ...process.env,
                RUNNER_TEMP: stepWork,
                SHARD: "1",
                FAKE_LOG: log,
                FAKE_STATUS: String(npmStatus),
              },
              stdio: "ignore",
            }
          ).status
        const whole =
          "PASS  a: passes\n\n2 passed, 0 failed, 1 skipped, 3 delegated.\n\nNote: 1 section(s) were skipped\n"
        const cut = "PASS  a: passes\nPASS  link/std_sqlite: llvm-as acc"
        const failed = "FAIL  a: fails\n\n1 passed, 1 failed.\n"
        const got = [stepExit(whole, 0), stepExit(cut, 0), stepExit(failed, 1)]
        check(
          `${name} fails on a log with no summary line though npm exited 0, and passes a whole one`,
          runBody !== "" && got[0] === 0 && got[1] === 1 && got[2] === 1,
          `step exit status: whole log ${got[0]}, cut log ${got[1]}, failing log ${got[2]}\n${runBody || "(no run: body)"}`
        )
      } finally {
        fs.rmSync(stepWork, { recursive: true, force: true })
      }
      check(
        `${name} says where the wasm sysroot is, without which the checks that link wasm are skipped`,
        /^ {10}WASI_SYSROOT: \/usr$/m.test(testStep),
        `Test step:\n${testStep || "(not found)"}`
      )
    }
    const steps = stepsOf("test")
    const testStep = steps.find((st) => /npm test -- /.test(st)) ?? ""
    const summaryStep = steps.find((st) => /scripts\/ci-test-summary\.mjs/.test(st)) ?? ""
    // After a failed Test step too, since that is when the FAIL lines matter,
    // and in every shard; `continue-on-error` is not needed, since it exits 0.
    check(
      "ci.yml: the Test summary step follows the Test step and the focused one in every shard, after a failure too",
      steps[steps.indexOf(testStep) + 1]?.startsWith("name: Test the sections that read the CI files\n") &&
        steps.indexOf(summaryStep) === steps.indexOf(testStep) + 2 &&
        /^ {8}if: \$\{\{ !cancelled\(\) \}\}$/m.test(summaryStep) &&
        (summaryStep.match(/^ {8}if:/gm) ?? []).length === 1 &&
        /^ {8}run: node scripts\/ci-test-summary\.mjs "\$RUNNER_TEMP\/test\.log" "\$RUNNER_TEMP\/test\.status"$/m.test(
          summaryStep
        ),
      `Test summary step:\n${summaryStep || "(not found)"}`
    )

    const work = fs.mkdtempSync(path.join(os.tmpdir(), "nish-test-summary-"))
    try {
      // What the step leans on in this machine's tee, uutils' on CI's runners:
      // that it takes `--output-error=warn`, and that a reader which goes away
      // makes it exit non-zero while the file still gets every byte. Read from
      // tee's exit status and the file's size, never from its warning, whose
      // wording differs between GNU and uutils.
      const teed = path.join(work, "teed")
      const tee = spawnSync(
        "bash",
        [
          "-c",
          'head -c 300000 /dev/zero | tee --output-error=warn "$1" | true; exit "${PIPESTATUS[1]}"',
          "bash",
          teed,
        ],
        { stdio: "ignore" }
      )
      const teedBytes = fs.existsSync(teed) ? fs.statSync(teed).size : -1
      check(
        "ci-test-summary: tee --output-error=warn exits non-zero on a closed reader and still writes the whole file",
        tee.status !== 0 && tee.status !== null && teedBytes === 300000,
        `tee exit status ${tee.status} (signal ${tee.signal}), ${teedBytes} byte(s) in the file`
      )

      // The script itself, over a log with a passing check, a failing one with
      // detail (one of whose lines holds a fence), a skip and the summary.
      const log = path.join(work, "test.log")
      const statusFile = path.join(work, "test.status")
      const out = path.join(work, "summary.md")
      fs.writeFileSync(
        log,
        [
          "PASS  quiet: passes",
          "FAIL  loud: fails",
          "      first detail",
          "      ```not a fence",
          "PASS  after: passes",
          "SKIP  absent: no tool",
          "",
          "1 passed, 1 failed, 1 skipped.",
          "",
          "Note: 1 section(s) were skipped for reasons other than a missing LLVM toolchain.",
          "",
        ].join("\n")
      )
      fs.writeFileSync(statusFile, "npm=1 tee=1\n")
      const run = (logPath) =>
        spawnSync(
          process.execPath,
          [path.join(root, "scripts", "ci-test-summary.mjs"), logPath, statusFile],
          {
            env: { ...process.env, GITHUB_STEP_SUMMARY: out, SHARD: "8" },
            encoding: "utf8",
          }
        )
      const whole = run(log)
      const md = fs.existsSync(out) ? fs.readFileSync(out, "utf8") : ""
      const fences = md.match(/^`{3,}(?:text)?$/gm) ?? []
      check(
        "ci-test-summary: the step summary carries the summary line, the Note, each FAIL line with its detail, each SKIP line and the statuses",
        whole.status === 0 &&
          md.includes("1 passed, 1 failed, 1 skipped.\n\nNote: 1 section(s)") &&
          md.includes("FAIL  loud: fails\n      first detail\n      ```not a fence\n") &&
          md.includes("SKIP  absent: no tool") &&
          md.includes("`npm=1 tee=1`") &&
          !md.includes("PASS  ") &&
          fences.length % 2 === 0 &&
          md.includes("````text\nFAIL  loud: fails\n"),
        `exit status ${whole.status}\n${whole.stderr}\n${md}`
      )

      // A focused shard runs the suite once for each section, so its log holds
      // several summary lines, and a failure in the first must not hide behind
      // the last one's.
      fs.writeFileSync(out, "")
      fs.writeFileSync(log, "3 passed, 1 failed.\n\n2 passed, 0 failed.\n")
      const several = run(log)
      const sums = fs.readFileSync(out, "utf8")
      check(
        "ci-test-summary: a log of several runs gives every summary line, in order",
        several.status === 0 && sums.includes("3 passed, 1 failed.\n2 passed, 0 failed.\n"),
        `exit status ${several.status}\n${several.stderr}\n${sums}`
      )

      // What a shard skipped of its link programs is said beside the totals.
      const counts = (why) => {
        fs.writeFileSync(out, "")
        fs.writeFileSync(
          log,
          `link results: 3 of 10 program(s) replayed, 5 built and kept, 2 not kept (a: b), 1 given no key${why}` +
            " -> build/cache/link-results/results.json\n\n9 passed, 0 failed.\n"
        )
        run(log)
        return fs.readFileSync(out, "utf8")
      }
      const said =
        "Link programs: 7 run, 3 skipped because an earlier run of this pull request passed them, 1 given no key"
      check(
        "ci-test-summary: a shard's link programs are counted: run, skipped for an earlier run, and given no key with why",
        counts("").includes(`${said}.\n`) &&
          counts(" (solo: it reads the clock)").includes(`${said} (solo: it reads the clock).\n`),
        counts(" (solo: it reads the clock)")
      )

      // A log cut before its summary still gives its tail, and a missing one
      // (the Test step never ran) a line saying so: neither fails the step.
      fs.writeFileSync(out, "")
      fs.writeFileSync(log, "PASS  one\nPASS  two: the last line\n")
      const cut = run(log)
      const missing = run(path.join(work, "absent.log"))
      const both = fs.readFileSync(out, "utf8")
      check(
        "ci-test-summary: a log with no summary line gives its tail, and a missing log a note, both exiting 0",
        cut.status === 0 &&
          missing.status === 0 &&
          both.includes("no summary line") &&
          both.includes("PASS  two: the last line") &&
          both.includes("No test log"),
        `exit statuses ${cut.status} and ${missing.status}\n${cut.stderr}${missing.stderr}\n${both}`
      )
    } finally {
      fs.rmSync(work, { recursive: true, force: true })
    }
  }
  // A name in `LINK_READ_LATER` that is no longer a program would pin nothing,
  // and the checks that read its output skip a file that is not there.
  if (!only) {
    const gone = LINK_READ_LATER.filter((name) => !linkTests.includes(name))
    check(
      "every program LINK_READ_LATER keeps in shard 1 is a tests/link program",
      gone.length === 0,
      `not in tests/link: ${gone.join(", ")}`
    )
  }
  // `SPEED_LINK` against the tree, with no compile: every name is a program, every
  // program whose optimised binary something checks is on it, and no listed program
  // names a profile of its own, which `linkProfile` would honour over the list. An
  // optimisation marker is alias metadata in expected.ir, or a wipe check that covers
  // the program: a tests/wipes group, or a check here that runs `opt -O2` on it.
  if (!only || "speed-link".includes(only)) {
    const missing = [...SPEED_LINK.keys()].filter((name) => !linkTests.includes(name))
    check(
      "every program on SPEED_LINK has a tests/link/<name>/main.ts",
      missing.length === 0,
      `no tests/link/<name>/main.ts: ${missing.join(", ")}`
    )
    const wipesDir = path.join(root, "tests", "wipes")
    const wiped = new Set(
      fs
        .readdirSync(wipesDir)
        .filter((file) => file.endsWith(".js"))
        .flatMap((file) =>
          [...fs.readFileSync(path.join(wipesDir, file), "utf8").matchAll(/tests\/link\/(\w+)\//g)].map(
            (m) => m[1]
          )
        )
    )
    for (const program of optimisedPrograms(SUITE.statements)) {
      wiped.add(program)
    }
    // Each place the call can stand from the name, and where it is too far to be
    // about it. `apart` statements hold a name and a call of neighbouring checks.
    const naming = 'const main = "tests/link/p/main.ts"'
    const optimising = 'spawnSync("opt", ["-O2", "-S", ll])'
    const apart = "step()\n".repeat(14)
    const optShapes = [
      ["one block", `{\n${naming}\n${optimising}\n}`, true],
      ["the call in an if below the name", `{\n${naming}\nif (ok) {\n${optimising}\n}\n}`, true],
      ["the call in a try below the name", `{\n${naming}\ntry {\n${optimising}\n} finally {\n}\n}`, true],
      [
        "the call in a callback below the name",
        `{\n${naming}\npool(all, () => {\n${optimising}\n})\n}`,
        true,
      ],
      ["the name in a block above the call", `{\nif (ok) {\n${naming}\n}\n${optimising}\n}`, true],
      ["both at the top level", `${naming}\n${optimising}`, true],
      ["the name among the call's arguments", 'run("opt", ["-O2", "tests/link/p/main.ts"])', true],
      ["the options after another argument", `${naming}\nrun(dir, "opt", ["-O2"])`, true],
      [
        "a call on several lines",
        `{\n${naming}\nspawnSync(\n  "opt",\n  [\n    "-O2",\n    ll,\n  ]\n)\n}`,
        true,
      ],
      ["far apart in one block", `{\n${naming}\n${apart}${optimising}\n}`, true],
      [
        "14 statements apart in two blocks",
        `{\n${naming}\n${apart.replace("step()\n", "")}if (ok) {\n${optimising}\n}\n}`,
        true,
      ],
      ["15 statements apart in two blocks", `{\n${naming}\n${apart}if (ok) {\n${optimising}\n}\n}`, false],
      ["the call before the name", `{\n${optimising}\n${naming}\n}`, false],
      ["opt at another level", `{\n${naming}\nspawnSync("opt", ["-O1", ll])\n}`, false],
    ]
    const misread = optShapes
      .filter(
        ([, text, isCounted]) =>
          (optimisedPrograms(suiteStatements([{ name: "tests/run.js", text }])).join() === "p") !== isCounted
      )
      .map(([shape, , isCounted]) => `${isCounted ? "not counted" : "counted"}: ${shape}`)
    check(
      `speed-link: a program named before an \`opt -O2\` call is counted in each of ${optShapes.length} layouts, or is too far from it`,
      misread.length === 0,
      misread.join("\n")
    )
    const unmarked = linkTests.filter((name) => {
      if (SPEED_LINK.has(name)) {
        return false
      }
      const ir = path.join(linkDir, name, "expected.ir")
      return (
        wiped.has(name) ||
        (fs.existsSync(ir) && /!tbaa|noalias|!alias\.scope/.test(fs.readFileSync(ir, "utf8")))
      )
    })
    check(
      "every tests/link program with alias metadata in expected.ir or a wipe check is on SPEED_LINK",
      unmarked.length === 0,
      `not on SPEED_LINK: ${unmarked.join(", ")}`
    )
    const ownProfile = [...SPEED_LINK.keys()].filter((name) => {
      const args = path.join(linkDir, name, "args")
      return fs.existsSync(args) && fs.readFileSync(args, "utf8").split(/\s+/).includes("--profile")
    })
    check(
      "no program on SPEED_LINK names a profile in its args",
      ownProfile.length === 0,
      `args name a profile: ${ownProfile.join(", ")}`
    )
  }
}
