/**
 * CI: which jobs a change runs, how the shards are dealt, and the workflow files.
 */
import { execFileSync, spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { pathToFileURL } from "node:url"
import { isProxy } from "node:util/types"
import { pool, run as spawnAsync } from "../pool.js"
import { moduleChecks, openVerifier } from "../verify-memo.js"
import * as ciLocal from "../../scripts/ci-local.mjs"
import * as ciScope from "../../scripts/ci-scope.mjs"
import * as ciVerdict from "../../scripts/ci-verdict.mjs"
import { nishCmpMain } from "../nish-cmp-main.js"
import * as sectionReads from "../../scripts/section-reads.mjs"
import {
  adopt as adoptSplit,
  differences as splitDifferences,
  split as splitSuite,
} from "../../scripts/split-suite.mjs"
import {
  conditionsOf,
  isUncalledGroup,
  lessComments,
  listingsIn,
  onOneLine,
  optimisedPrograms,
  placeOf,
  sectionWords,
  suiteSource,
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
  llByHand,
  only,
  require,
  root,
  runLinkProgram,
  sectionShard,
  selectedCases,
  selects,
  skip,
  snakeKeys,
  unroutedCompiles,
  picks,
} from "./harness.js"
import { dealtKeys, exactLists, START_MARK, sectionKeys, withoutExact } from "./sections.js"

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
   * when `EXACT === null`, and one that ends the run when its check fails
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
        !plain.includes("EXACT === null") &&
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
    // The exact lists take whole names, and never select nothing.
    {
      const known = { sections: ["a", "ab"], links: ["l", "m"], cases: ["c"] }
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
      check(
        "the exact lists: whole names only, an unknown name or an empty selection is an error, and no filter beside them",
        wrong.length === 0,
        wrong.map(([name, got, want]) => `${name}: ${got}, not ${want}`).join("\n")
      )
      // The run itself, stopped before it builds the compiler, so each takes a moment.
      const stopped = [
        [["--sections", "ciScop"], "--sections: no such name: ciScop"],
        [["--links", ""], "the exact lists are empty, so the run would check nothing"],
        [["--cases", "acc_arena", "ci-scope"], 'the filter "ci-scope" and an exact list cannot be combined'],
      ]
        .map(([args, want]) => {
          const r = spawnSync(process.execPath, ["tests/run.js", ...args], { cwd: root, encoding: "utf8" })
          return {
            args: args.join(" "),
            status: r.status,
            said: r.stderr.trim(),
            want: `tests/run.js: ${want}`,
          }
        })
        .filter(({ status, said, want }) => status !== 2 || said !== want)
      check(
        "the exact lists: a run given an unknown name, nothing, or a filter too exits 2 and says so",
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
      const env = { ...process.env }
      delete env.NISH_SKIP_REPORT
      const selectedBy = (...args) => {
        const out = path.join(copy, "selected.json")
        fs.rmSync(out, { force: true })
        const r = spawnSync(process.execPath, ["tests/probe.mjs", ...args], {
          cwd: copy,
          encoding: "utf8",
          env,
        })
        return fs.existsSync(out) ? fs.readFileSync(out, "utf8") : `${r.stdout}${r.stderr}`
      }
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
      "package-lock.json": [on(["package-lock.json"]), "", "native", "focus"],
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
      "ci.yml's lint job": [on([CI_YML, "docs/x.md"], { jobs: ["lint"] }), "", "native", "focus"],
      "ci.yml's windows-native job": [
        on([CI_YML], { jobs: ["windows-native"] }),
        "windows",
        "native",
        "focus",
      ],
      "ci.yml's bootstrap job": [on([CI_YML], { jobs: ["bootstrap"] }), "bootstrap", "all", "focus"],
      "ci.yml's seeds job": [on([CI_YML], { jobs: ["seeds"] }), seedLanes, "all", "focus"],
      "a seed file": [on([".github/seed-targets.json"]), seedLanes, "all", "focus"],
      // An edit whose jobs it could not read fails closed.
      "ci.yml, its jobs unknown": [on([CI_YML]), lanes.join(), "all", "focus"],
      "an action, its users unknown": [on([".github/actions/x/action.yml"]), lanes.join(), "all", "focus"],
      "package.json and src/": [on(["package.json", "src/compile.ts"]), prLanes.join(), "native", "all"],
      "package.json and a note the suite reads": [
        on(["package.json", "docs/LANGUAGE.md"]),
        "",
        "native",
        "focus and related",
      ],
      "a nested package.json": [on(["bench/x/package.json"]), "", "native", "related"],
    }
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
    for (const [name, wrong] of [
      [
        "a change runs the sections, cases and programs its row of the table names, each once",
        related.tableFailures(ciScope),
      ],
      [
        "only a change to the compiler or the runtime turns the compiler's jobs on",
        related.laneFailures(ciScope),
      ],
      [
        "every guide page, link program and library module of this checkout selects its readers",
        related.checkoutFailures(ciScope, root),
      ],
      [
        "the import graph holds every import TypeScript finds, and every module loaded without one",
        related.graphFailures(ciScope, root),
      ],
      [
        "ci.yml gives each shard the tools its sections need, and a selection that cannot be read or passed on runs everything",
        related.planFailures(ciScope, root, DEALT_SECTIONS),
      ],
    ]) {
      check(`ci-scope: ${name}`, wrong.length === 0, wrong.slice(0, 30).join("\n"))
    }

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
      gfxMacos: on(["runtime/gfx/nish-gfx.c"]),
      gfxWindows: on(["runtime/gfx/nish-gfx.c"]),
      windows: on(["tests/link/windows_paths/main.ts"]),
    })
    // std/gfx and nish/page/gfx are the Metal row's own paths too: their
    // sprites example draws there.
    const gfxOwn = [
      "std/gfx/sprite.ts",
      "std/gfx.ts",
      "std/gfx.wasm32.ts",
      "runtime/page-gfx.mjs",
      "runtime/page-gfx-advice.mjs",
      "runtime/page-gfx-audio.mjs",
      "runtime/page-gfx-input.mjs",
      "runtime/page-gfx-mesh.mjs",
      "runtime/page-gfx-sprite.mjs",
      "runtime/page-parts.mjs",
      "runtime/page-socket.mjs",
      "runtime/page-datagram.mjs",
      "runtime/page-fetch.mjs",
    ].filter((f) => on([f]).lanes.gfx_macos !== true)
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
        "simd,sha256_macos,postgres,gfx,gfx_macos,gfx_windows,windows,macos_keychain,ref32_macos,cross_macos" &&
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
        // cross_macos is a release check with no paths of its own.
        ciScope.LANES.filter((l) => l.pullRequests === false).every(
          (l) => (l.pullRequestPaths ?? []).length > 0 === (l.name !== "cross_macos")
        ) &&
        ciScope.NATIVE_ROW_JOBS.join() === "bootstrap,nish-cmp-elision" &&
        ciScope.NATIVE_ASSET === "x86_64-linux" &&
        ciScope.otherPlatformRow("bootstrap (aarch64-linux)") &&
        ciScope.otherPlatformRow("nish-cmp elision (aarch64-linux)") &&
        !ciScope.otherPlatformRow("bootstrap (x86_64-linux)") &&
        !ciScope.otherPlatformRow("nish-cmp (aarch64-linux)"),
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
    // each list, bootstrap and nish-cmp-elision take it under `rows=native` and
    // every row otherwise (and every row when it is empty), and nish-cmp,
    // whose aarch64 row a pull request still needs, takes every row always.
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
      "ci.yml: under rows=native bootstrap and nish-cmp-elision take the seeds job's x86_64-linux row, and nish-cmp takes every row",
      matrixOf("bootstrap") === nativeMatrix("rows") &&
        matrixOf("nish-cmp-elision") === nativeMatrix("cmp") &&
        matrixOf("nish-cmp") === "${{ fromJSON(needs.seeds.outputs.cmp) }}" &&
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
    // every changed path is one the suite never reads, and for nothing else.
    const unreadNote = "docs/wp2-classes.md"
    const suiteSkips = {
      "plans only": on([".claude/plans/a.plan.md", ".claude/plans/b.plan.md"]),
      "an unread note": on([unreadNote]),
      "a plan and an unread note": on([".claude/plans/a.plan.md", unreadNote]),
      "a new plan": on([{ path: ".claude/plans/c.plan.md", status: "added" }]),
    }
    const suiteRuns = {
      "a plan and a test": on([".claude/plans/a.plan.md", "tests/run.js"]),
      "another .claude file": on([".claude/testing.md"]),
      "a note SUITE_READ lists": on(["docs/LANGUAGE.md"]),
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
      "ci-scope: the test shards and examples skip for a pull request that changes only .claude/plans/ and docs/*.md notes SUITE_READ does not list, some shard runs for every other change, and an event that is no pull request runs the whole suite",
      ranWrongly.length === 0 &&
        skippedWrongly.length === 0 &&
        fullCases.every(([, r]) => r.suite.everything !== null && r.suite.examples),
      `skipped: ${skippedWrongly.join(", ") || "none"}; ran: ${ranWrongly.join(", ") || "none"}`
    )
    // What makes that skip honest: no code file names a path under
    // .claude/plans/ or a docs/*.md note SUITE_READ leaves out, or lists docs/
    // or the checkout's root except as the walks below do. Code is every
    // tracked file of a code type, less the changelog's release notes and the
    // three files that name notes as data: the recorded pull requests' file
    // lists, the table of what each section reads, and ci-scope.mjs, which
    // defines the list.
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
    // Comments are prose, not reads; the suite's own ci-scope and ci-receipt
    // blocks name the paths as changes to decide about.
    const ownBlocks = ["ci-scope", "ci-receipt"].map((word) =>
      SUITE.statements.find((s) => s.expression?.getText() === `selects("${word}", "ci.yml")`)
    )
    const codeIn = (f) =>
      lessComments(
        ownBlocks
          .filter((block) => block.getSourceFile().fileName === f)
          .reduce(
            (text, block) => text.replace(block.getText(), () => ""),
            fs.readFileSync(path.join(root, f), "utf8")
          )
      )
    const notes = fs
      .readdirSync(path.join(root, "docs"))
      .filter((n) => n.endsWith(".md"))
      .sort()
    // A note's bare name is its read only when no other file shares it
    // (README.md); otherwise it counts when written after `docs/` or as the
    // next argument after "docs".
    const elsewhere = new Set(
      execFileSync("git", ["ls-files", "-z"], { cwd: root, maxBuffer: 1 << 28 })
        .toString()
        .split("\0")
        .filter((f) => f && !/^docs\/[^/]+$/.test(f))
        .map((f) => path.basename(f))
    )
    const escaped = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    const noteRe = (n) =>
      elsewhere.has(n)
        ? new RegExp(`docs(/|["'\`],\\s*["'\`])${escaped(n)}`)
        : new RegExp(`(^|[^\\w.+-])${escaped(n)}`)
    const noteRes = notes.map((n) => [`docs/${n}`, noteRe(n)])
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
      ["scripts/arrow-verify.mjs", '["ls-files", "-z"]', "copies the tree and compiles src/ in the copy"],
      [
        "scripts/check-filenames.mjs",
        '["ls-files", "-z"]',
        "reads names, and a new note's name runs the suite",
      ],
      [
        "scripts/section-reads.mjs",
        '["ls-files", "-z"]',
        "reads names, and a new note's name runs the suite",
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
    const named = new Map()
    const listings = []
    const usedNotReads = new Set()
    for (const f of codeFiles) {
      const text = codeIn(f)
      for (const [note, re] of noteRes) {
        if (re.test(text)) {
          named.set(note, [...(named.get(note) ?? []), f])
        }
      }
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
    const namedNotes = [...named.keys()].sort()
    const missing = namedNotes.filter((n) => !ciScope.SUITE_READ.includes(n))
    const stale = ciScope.SUITE_READ.filter((n) => !named.has(n))
    const staleNotReads = notReads.filter((_, i) => !usedNotReads.has(i)).map(([f, t]) => `${f}: ${t}`)
    check(
      `ci-scope: no code file names .claude/plans, names a docs/*.md note SUITE_READ does not list (${ciScope.SUITE_READ.length} listed), or lists docs/ or the root but as the ${notReads.length} recorded listings do, so the suite never reads SUITE_UNREAD`,
      ciScope.SUITE_UNREAD.join() === ".claude/plans/**,docs/*.md" &&
        ciScope.SUITE_UNREAD_BY_NAME.join() === "docs/*.md" &&
        codeFiles.length > 5000 &&
        notes.length > 50 &&
        !codeFiles.some((f) => /\.claude[\\/"', ]+plans|["']plans["']|\.claude\/\*\*/.test(codeIn(f))) &&
        missing.length === 0 &&
        stale.length === 0 &&
        listings.length === 0 &&
        staleNotReads.length === 0,
      [
        `named, not in SUITE_READ: ${missing.map((n) => `${n} (${named.get(n).slice(0, 3).join(", ")})`).join("; ") || "none"}`,
        `in SUITE_READ, named by no code: ${stale.join(", ") || "none"}`,
        `listings of docs/ or the root: ${listings.join("; ") || "none"}`,
        `recorded listings no longer there: ${staleNotReads.join("; ") || "none"}`,
        `of ${codeFiles.length} code files and ${notes.length} notes`,
      ].join("\n")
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
    const unscoped = ["scope", "lint", "runner", "runtime-net", "ci-gate"]
    const scopedJobs = allJobIds.filter((j) => !unscoped.includes(j))
    const skippedBy = (given) => {
      const off = []
      for (const job of scopedJobs) {
        const { cond, needs } = jobHead(job)
        const js = cond
          .replace(/!cancelled\(\)/g, "true")
          .replace(/needs\.scope\.outputs\.([a-z0-9_]+)/g, (_, name) => JSON.stringify(given[name] ?? ""))
          .replace(/needs\.seeds\.outputs\.[a-z_]+/g, '"[1]"')
        const runs = new Function(`return ${js}`)()
        if (!runs || (!cond.includes("!cancelled()") && needs.some((n) => off.includes(n)))) {
          off.push(job)
        }
      }
      return off.sort().join(" ")
    }
    const everyOutput = Object.fromEntries([...lanes, "examples"].map((l) => [l, "true"]))
    everyOutput.shards = "[1,2,3,4,5,6,7,8,9]"
    const offValue = (name) => (name === "shards" ? "[]" : "false")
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
    const ifMisses = Object.entries(outputSets)
      .map(([name, out]) => [name, skippedBy(out), [...new Set(ciScope.unselected(out))].sort().join(" ")])
      .filter(([, got, want]) => got !== want)
    check(
      "ci.yml: every job but lint, runner, runtime-net and the gate skips by its own if: exactly when scope did not select it, and a missing output runs it",
      ifMisses.length === 0 &&
        skippedBy(outputSets["everything off"]) === [...scopedJobs].sort().join(" ") &&
        scopedJobs.every((j) => jobHead(j).needs.includes("scope")) &&
        ["lint", "runner", "runtime-net"].every((j) => !ciJob(ciYmlText, j).includes("needs.scope")),
      ifMisses
        .map(
          ([name, got, want]) => `${name}: ci.yml skips ${got || "none"}; unselected says ${want || "none"}`
        )
        .join("\n") || "a job does not need scope, or one that must not does"
    )
    // ...so nothing inside a job asks again: no runner choice and no step reads
    // a selection, only the rows of a matrix and what each shard has to run.
    const insideReads = scopedJobs.flatMap((job) =>
      ciJob(ciYmlText, job)
        .split("\n")
        .filter((l) => !/^ {4}if: /.test(l) && !l.trimStart().startsWith("#"))
        .flatMap((l) => {
          const planRead = job === "test" ? ["plan", "delegate", "rest", "shards"] : []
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
    const planned = "fromJSON(needs.scope.outputs.plan)[format('s{0}', matrix.shard)]"
    // The focused step: each filter in turn, and one that selected no check,
    // or failed one, fails the shard.
    const testSteps = ciJob(ciYmlText, "test").split(/\n {6}- /)
    const stepNamed = (name) => testSteps.find((st) => st.startsWith(`name: ${name}`)) ?? ""
    const focusStep = stepNamed("Test the sections that read the CI files")
    const focusScript =
      /^ {8}run: \|\n((?: {10}.*\n?|\n)+)/m.exec(focusStep)?.[1].replace(/^ {10}/gm, "") ?? "exit 9"
    const focusDir = fs.mkdtempSync(path.join(os.tmpdir(), "ci-focus-"))
    fs.writeFileSync(
      path.join(focusDir, "npm"),
      '#!/bin/sh\nfor last; do :; done\necho "$last" >> asked\necho "$*" > args\ncase "$last" in\n  bad) echo "3 passed, 1 failed."; exit 1;;\n  none) echo "0 passed, 0 failed.";;\n  skips) echo "0 passed, 0 failed, 2 skipped.";;\n  *) echo "12 passed, 0 failed.";;\nesac\n',
      { mode: 0o755 }
    )
    const focusRun = (words, rest = "[]", before = null) => {
      fs.rmSync(path.join(focusDir, "asked"), { force: true })
      fs.rmSync(path.join(focusDir, "test.status"), { force: true })
      if (before !== null) {
        fs.writeFileSync(path.join(focusDir, "test.status"), `${before}\n`)
      }
      const focusRan = spawnSync("bash", ["--noprofile", "--norc", "-eo", "pipefail", "-c", focusScript], {
        cwd: focusDir,
        encoding: "utf8",
        env: {
          ...process.env,
          PATH: `${focusDir}:${process.env.PATH}`,
          WORDS: words,
          REST: rest,
          DELEGATE: "--delegate-a --delegate-b",
          RUNNER_TEMP: focusDir,
        },
      })
      const focusAsked = fs.existsSync(path.join(focusDir, "asked"))
        ? fs.readFileSync(path.join(focusDir, "asked"), "utf8").trim()
        : ""
      return `${focusRan.status === 0 ? "green" : "red"} ${focusAsked.split("\n").join(" ")}`
    }
    const focusRuns = [focusRun("a b.yml c"), focusRun("a bad"), focusRun("a none")]
    // A section a receipt left to CI that skips there too passes nothing, and is no failure.
    const restRuns = ["skips", "none", "bad"].map((word) => focusRun(`a ${word}`, '["simd"]'))
    // It hands other jobs the checks the Test step hands them, which a focused run keeps.
    const delegates = (text) => (text.match(/--delegate-[\w-]+/g) ?? []).join(" ")
    const restDelegates = delegates(fs.readFileSync(path.join(focusDir, "args"), "utf8"))
    restRuns.push(focusRun("a skips"))
    const focusDelegates = delegates(fs.readFileSync(path.join(focusDir, "args"), "utf8"))
    // Beside the Test step's lists, the summary is still told how those ended.
    const statuses = [
      ["a", null],
      ["a", "npm=0 tee=0"],
      ["a", "npm=1 tee=2"],
      ["a bad", "npm=0 tee=0"],
    ].map(([words, before]) => {
      const verdict = focusRun(words, "[]", before)
      return `${verdict.split(" ")[0]} ${fs.readFileSync(path.join(focusDir, "test.status"), "utf8").trim()}`
    })
    fs.rmSync(focusDir, { recursive: true, force: true })
    check(
      "ci.yml: the filters' step runs every filter it is given and is red when one fails or selects no check, and it and the Test step each run when their shard's plan has work for them",
      focusRuns[0] === "green a b.yml c" &&
        focusRuns[1] === "red a bad" &&
        focusRuns[2] === "red a none" &&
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
      "ci.yml: a section a receipt left to CI may skip everything, and only then",
      restRuns.join(" | ") === "green a skips | red a none | red a bad | red a skips",
      restRuns.join(" | ")
    )
    const delegateEnv = "\n          DELEGATE: ${{ needs.scope.outputs.delegate }}\n"
    check(
      "ci.yml: a section a receipt left to CI delegates what the Test step does, which scope wrote, and a focused run nothing",
      stepNamed("Test\n").includes(delegateEnv) &&
        stepNamed("Test\n").includes('"${delegate[@]}"') &&
        focusStep.includes(delegateEnv) &&
        restDelegates === "--delegate-a --delegate-b" &&
        focusDelegates === "",
      `${restDelegates}\n${focusDelegates}`
    )
    // Shard 1 does not run behind every receipt, so the save is the first row's.
    check(
      "ci.yml: the first shard that runs saves the compiler, whichever it is",
      stepNamed("The compiler under test").includes(
        "\n          save: ${{ matrix.shard == fromJSON(needs.scope.outputs.shards)[0] }}\n"
      ),
      stepNamed("The compiler under test")
    )
    // What `scope` writes for the shards and `examples`: a plans-only list runs
    // nothing, another runs the suite and CI's own files run FOCUS on shard 1.
    // release.yml calls ci.yml under its own events and release-lock.mjs
    // dispatches it, and each of those runs everything whatever changed.
    const scopeDir = fs.mkdtempSync(path.join(os.tmpdir(), "ci-scope-"))
    const runScope = (files, env) => {
      const list = path.join(scopeDir, "files.txt")
      const output = path.join(scopeDir, "output.txt")
      fs.writeFileSync(list, files.join("\n"))
      fs.writeFileSync(output, "")
      const scopeRan = spawnSync(
        process.execPath,
        [path.join(root, "scripts", "ci-scope.mjs"), "--files", list],
        {
          encoding: "utf8",
          timeout: 60000,
          env: {
            ...process.env,
            GITHUB_EVENT_NAME: "pull_request",
            GITHUB_HEAD_REF: "",
            NISH_CI_SCOPE: "",
            GITHUB_STEP_SUMMARY: "",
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
    const suiteOf = (files, event) => {
      const { ran: eventRan, lines } = runScope(files, { GITHUB_EVENT_NAME: event, PR_LABELS: "[]" })
      const outputs = Object.fromEntries(
        lines.map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)])
      )
      const { shards, plan: parts, examples } = outputs
      return {
        said: `${eventRan.status} ${shards} ${examples} ${partsOf(parts)}`.trim(),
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
    const shardNeeds = ["browser,landlock,par-map-vector,cpu-level,hardening,whole", "simd", "wine"]
    const nine = `0 [1,2,3,4,5,6,7,8,9] true ${Array.from(
      { length: 9 },
      (_, i) => `s${i + 1}: --shard ${i + 1}/9 /  / ${shardNeeds[i] ?? ""}`
    ).join("; ")}`.trim()
    const written = {
      plans: suiteOf(plan, "pull_request").said,
      src: suiteOf(["src/compile.ts"], "pull_request").said,
      ci: suiteOf(["package.json"], "pull_request").said,
    }
    const releaseRuns = Object.fromEntries(releaseEvents.map((event) => [event, suiteOf(plan, event)]))
    check(
      "ci-scope: scope writes no shard for a plans-only pull request, nine and examples for another change, and shard 1 with the FOCUS filters for CI's own files",
      written.plans === "0 [] false" &&
        written.src === nine &&
        written.ci === `0 [1] false s1:  / ${ciScope.FOCUS.join(" ")} /`,
      JSON.stringify(written)
    )
    // `--files` names no ci.yml job, so every lane is selected and the suite is
    // still the FOCUS filters: no shard builds what windows-native runs.
    const ciYmlRun = suiteOf([".github/workflows/ci.yml"], "pull_request").off.sort().join(" ")
    check(
      "ci-scope: a change that selects the windows lane but only the FOCUS filters does not select windows-native",
      ciYmlRun === "windows-native",
      ciYmlRun
    )
    check(
      "ci-scope: the events release.yml calls ci.yml under and the one release-lock.mjs dispatches select every job and row",
      releaseEvents.includes("push") &&
        Object.values(releaseRuns).every((r) => r.said === nine && r.off.length === 0 && r.rows === "all"),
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
    const scoped = (given) => ({ result: "success", outputs: given })
    check(
      "ci-scope: the gate passes only when every job succeeded or was skipped by its own if:",
      ciScope.gate({ scope: ok, a: ok, b: skippedJob }, ["b"]).length === 0 &&
        ciScope.gate({ scope: ok, a: ok, b: skippedJob }, []).length === 1 &&
        ciScope.gate({ scope: ok, a: { result: "failure" } }, []).length === 1 &&
        ciScope.gate({ scope: ok, a: { result: "cancelled" } }, ["a"]).length === 1 &&
        ciScope.gate({ scope: ok, a: {} }, []).length === 1 &&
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
      "outputs missing": [{ scope: ok, test: skippedJob }, "test: skipped, but this run selected it"],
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
    const ungated = jobIds.filter((j) => !gateNeeds.includes(j))
    check(
      "ci-scope: the scope job outputs every lane, rows, shards, plan, delegate, rest and examples, ci.yml reads no other, and ci-gate needs every job",
      [...lanes, "rows", "shards", "plan", "delegate", "rest", "examples"].every((l) =>
        outputs.includes(l)
      ) &&
        outputs.length === lanes.length + 6 &&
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
    const badLabels = runScope(["docs/x.md"], { PR_LABELS: "[not json" })
    const goodLabels = runScope(["docs/x.md"], { PR_LABELS: "[]" })
    const carriage = runScope([".github/a\rb.yml"], { PR_LABELS: "[]" })
    const laneLines = (lines) =>
      lines.filter((l) => !/^(why|rows|shards|plan|delegate|rest|examples)=/.test(l))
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
        carriage.lines.length === lanes.length + 7 &&
        carriage.lines.every((l) => !l.includes("\r")) &&
        carriage.lines.every(
          (l) =>
            l.startsWith("why=") ||
            /^(rows=(all|native)|shards=\[[\d,]*\]|plan=\{.*\}|delegate=[a-z -]*|rest=\[\]|[a-z0-9_]+=(true|false))$/.test(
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
    const crossRuns = crossFiles.filter((f) => {
      const r = on([f])
      return r.lanes.cross_macos !== false || !r.deferred.includes("cross_macos")
    })
    const crossMissed = crossFiles.filter(
      (f) =>
        !on([f], { labels: ["ci:full"] }).lanes.cross_macos ||
        !on([f], { head: "release/next" }).lanes.cross_macos
    )
    check(
      "ci-scope: cross_macos is deferred on a pull request that changes the link, its triple or a CPU kernel, and runs with ci:full and on the Release PR",
      crossRuns.length === 0 && crossMissed.length === 0,
      `run it on a pull request: ${crossRuns.join(", ") || "none"}\ndo not run it with ci:full or on the Release PR: ${crossMissed.join(", ") || "none"}`
    )
    // WP77 S2: the one job that runs nish/credential's Keychain backend.
    const keychainOwn = [
      "std/credential.ts",
      "std/crypto/base64url.ts",
      "runtime/runtime-os.c",
      "tests/link/std_credential_keychain/main.ts",
    ].filter((f) => {
      const r = on([f])
      return r.lanes.macos_keychain !== true || r.deferred.includes("macos_keychain")
    })
    const keychainOther = on(["std/json.ts"])
    check(
      "ci-scope: macos_keychain runs on a pull request that changes the credential store, its encoder, the process spawn or its program, and is deferred otherwise",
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
    const someOff = runScope(["tests/postgres/x.sql"], { PR_LABELS: "[]" })
    const allOn = runScope(["src/x.ts"], { PR_LABELS: "[]" })
    const whyOf = (run) => run.lines.find((l) => l.startsWith("why="))
    const unread = "no changed path is one they are for"
    const rowsWhy = "the other platforms' bootstrap and nish-cmp elision rows"
    const deferredWhy = `deferred: simd, sha256_macos, postgres, gfx, gfx_macos, gfx_windows, windows, macos_keychain, ref32_macos, cross_macos, ${rowsWhy}; ${ciScope.DEFERRED}`
    check(
      "ci-scope: the why= output of a change some lanes read names exactly the lanes that are off, then what is deferred",
      someOff.ran.status === 0 &&
        whyOf(someOff) ===
          `why=lanes off: nish_cmp, elision, bootstrap; ${unread}; deferred: simd, sha256_macos, gfx, gfx_macos, gfx_windows, windows, macos_keychain, ref32_macos, cross_macos, ${rowsWhy}; ${ciScope.DEFERRED}; the test shards run the whole suite: no row of tests/section-reads.json names tests/postgres/x.sql`,
      JSON.stringify(someOff.lines)
    )
    check(
      "ci-scope: the why= output of a change to an unread note names every lane as off, the rows it defers, then the suite's skip",
      whyOf(goodLabels) ===
        `why=lanes off: ${lanes.join(", ")}; ${unread}; deferred: ${rowsWhy}; ${ciScope.DEFERRED}; the test shards skip: every changed path is one the suite never reads (.claude/plans/**, docs/*.md, less the ${ciScope.SUITE_READ.length} notes SUITE_READ lists)`,
      JSON.stringify(goodLabels.lines)
    )
    check(
      "ci-scope: the why= output of a change every lane reads names only what is deferred, and a full-run reason replaces it",
      allOn.ran.status === 0 &&
        laneLines(allOn.lines).length === lanes.length &&
        laneLines(allOn.lines).every((l) =>
          l.endsWith(deferred.includes(l.split("=")[0]) ? "=false" : "=true")
        ) &&
        whyOf(allOn) ===
          `why=${deferredWhy}; the test shards run the whole suite: src/x.ts is read by the whole suite` &&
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

  // `npm run ci:local` writes a receipt for the `test` work it ran, and the
  // `scope` job of ci.yml runs less by one it accepts (docs/wp10-ci.md, "A
  // receipt for checks already run"). A receipt accepted wrongly is a check that
  // ran nowhere while the pull request is green, so each refusal has a case here
  // that only that refusal answers.
  if (selects("ci-receipt", "ci.yml")) {
    const ts = require("typescript")
    const workflow = fs.readFileSync(path.join(root, ".github", "workflows", "ci.yml"), "utf8")
    const suite = ciScope.suiteFiles(root)
    const names = ciScope.sectionNames(suite.map((f) => f.text))
    const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
    // 0x...1 is not divisible by ten, 0x...a is.
    const tree = `${"0".repeat(39)}1`
    const spotTree = `${"0".repeat(39)}a`
    const receipt = (changes = {}) => ciScope.formatReceipt({ tree, node: 26, rest: [], ...changes })
    const carrying = (trailer, of = tree) => ({
      message: `fix(cli): a change\n\nIts prose.\n\nTests: x\n${trailer}\n`,
      tree: of,
    })
    const accepted = {
      event: "pull_request",
      head: "fix/a-change",
      repo: "o/r",
      headRepo: "o/r",
      labels: [],
      mode: "",
      author: "Owner-Name",
      actor: "second",
      logins: "owner-name, Second",
      commit: carrying(receipt()),
      files: [{ path: "src/checker/x.ts" }],
      truncated: false,
      engines: ">=22.18.0",
      names,
    }
    const judged = (changes) => ciScope.judgeReceipt({ ...accepted, ...changes })
    const line = (text) => ({ commit: carrying(text) })
    const nobody = "NISH_RECEIPT_LOGINS is missing, empty or unreadable, so it accepts nobody"
    const notAuthor = "the pull request's author is not in NISH_RECEIPT_LOGINS"
    const garbled = "the Checked-Locally line does not parse"
    const refusals = [
      [{ event: "push" }, "the run is not a pull request's"],
      [{ event: "workflow_dispatch" }, "the run is not a pull request's"],
      [{ commit: null }, "the head commit could not be read"],
      [line(`${receipt()}\n${receipt()}`), "the commit has 2 Checked-Locally lines"],
      [line(`${receipt()}\n checked-locally: v1`), "the commit has 2 Checked-Locally lines"],
      [line(receipt().replace("v1", "v2")), "the receipt's version is v2, not v1"],
      [line(receipt().replace("v1 ", "")), garbled],
      [line(receipt().replace("tests=all", "tests=some")), garbled],
      [line(receipt().replace("0001", "001")), garbled],
      [line(`${receipt()} lint=all`), garbled],
      [line(receipt({ rest: ["simd", "simd"] })), garbled],
      [line(receipt({ rest: ["simd", ""] })), garbled],
      [line(receipt({ rest: ["simd;id"] })), garbled],
      [line(receipt({ rest: ["--shard"] })), garbled],
      [{ head: "release/next" }, "this is the Release PR"],
      [{ labels: ["ci:full"] }, "ci:full asks for everything"],
      [{ labels: ["other", "CI:Full"] }, "ci:full asks for everything"],
      [{ labels: [" ci:full "] }, "ci:full asks for everything"],
      [{ mode: "full" }, "ci:full asks for everything"],
      [{ mode: "FULL" }, "ci:full asks for everything"],
      [{ mode: " full " }, "ci:full asks for everything"],
      [{ headRepo: "someone/r" }, "the pull request is a fork's"],
      [{ headRepo: "" }, "the pull request is a fork's"],
      [{ repo: "", headRepo: "" }, "the pull request is a fork's"],
      [{ logins: undefined }, nobody],
      [{ logins: "" }, nobody],
      [{ logins: " , " }, nobody],
      [{ logins: "owner-name second" }, nobody],
      [{ logins: "owner-name,second,*" }, nobody],
      [{ author: "owner" }, notAuthor],
      [{ author: "owner-name2" }, notAuthor],
      [{ author: "" }, notAuthor],
      [{ actor: "someone" }, "the login that triggered the run is not in NISH_RECEIPT_LOGINS"],
      [{ actor: "" }, "the login that triggered the run is not in NISH_RECEIPT_LOGINS"],
      [{ commit: carrying(receipt(), `${"0".repeat(39)}2`) }, "its tree is not the head commit's"],
      [line(receipt({ node: 20 })), "Node 20 is older than package.json's engines allows (>=22.18.0)"],
      [{ engines: "*" }, "Node 26 is older than package.json's engines allows (*)"],
      [line(receipt({ rest: ["no-such-section"] })), "no-such-section names no section of the suite"],
      [{ files: null }, "the changed files are unknown"],
      [{ files: [] }, "the changed files are unknown"],
      [{ truncated: true }, "the changed files are unknown"],
      [
        line(receipt({ rest: [...names].slice(0, ciScope.REST_LIMIT + 1) })),
        `it leaves ${ciScope.REST_LIMIT + 1} sections, more than the shards' share`,
      ],
    ]
    const unrefused = refusals.flatMap(([changes, why]) => {
      const got = judged(changes)
      return got.rest === null && got.note === `receipt ignored: ${why}`
        ? []
        : [`${why}: ${JSON.stringify(got)}`]
    })
    check(
      `ci-receipt: each of ${refusals.length} receipts that must not count is ignored, for its own reason`,
      unrefused.length === 0,
      unrefused.join("\n")
    )
    // Written out, not read from the export, so an entry it loses is a failure.
    const runningFiles = [
      "scripts/ci-local.mjs",
      "scripts/ci-scope.mjs",
      "scripts/ci-test-summary.mjs",
      "scripts/fetch-seed.sh",
      "scripts/section-reads.mjs",
      ".github/workflows/ci.yml",
      ".github/actions/**",
      ".github/apt-mirror.sh",
      "package.json",
      "package-lock.json",
      "tests/suite/harness.js",
      "tests/pool.js",
      "tests/link-results.js",
      "tests/shard-costs.json",
      "tests/section-reads.json",
      "tests/panics-oracle.js",
      "tests/allow-panics.js",
      "tests/stdio.js",
      "tests/suite-source.js",
      "tests/typecheck.js",
      "tests/verify-memo.js",
      "tests/self/compiler-cache.js",
      "tests/self/corpus.js",
      "tests/self/seed.js",
    ]
    check(
      "ci-receipt: RECEIPT_VOIDS is the list of files the suite's own running depends on",
      same(ciScope.RECEIPT_VOIDS, runningFiles),
      `${ciScope.RECEIPT_VOIDS.join("\n")}\n\nwant\n${runningFiles.join("\n")}`
    )
    const platformFiles = ciScope.PLATFORM_LANES.map((name) => {
      const { pullRequestPaths, jobs } = ciScope.LANES.find((l) => l.name === name)
      return [pullRequestPaths[0].replace("**", "x.ts").replace("*", "x"), jobs[0]]
    })
    const voidedWrongly = (voids) =>
      voids.flatMap(([p, why]) =>
        [[{ path: "src/checker/x.ts" }, { path: p }], [{ path: "docs/new.md", previous: p }]].flatMap(
          (files) => {
            const { rest, note } = judged({ files })
            return rest === null && note.startsWith(`receipt ignored: ${why}`) ? [] : [`${p}: ${note}`]
          }
        )
      )
    const covered = voidedWrongly([
      ...runningFiles
        .map((p) => p.replace("actions/**", "actions/compiler-cache/action.yml"))
        .map((p) => [p, `the change touches ${p}, which the suite's own running depends on`]),
      ...platformFiles.map(([p]) => [p, `the change touches ${p}, a file of the platform job`]),
    ])
    const suiteVoid = voidedWrongly([
      [
        "tests/run.js",
        "the change touches tests/run.js, which holds the suite's harness beside its sections",
      ],
    ])
    check(
      "ci-receipt: a change to, or a move of, tests/run.js voids it, by a refusal of its own",
      suiteVoid.length === 0,
      suiteVoid.join("\n")
    )
    const absent = ciScope.RECEIPT_VOIDS.filter(
      (p) => !p.includes("*") && !p.startsWith("tests/suite/") && !fs.existsSync(path.join(root, p))
    )
    check(
      `ci-receipt: a change to, or a move of, any of ${runningFiles.length} files the suite runs by or of ${platformFiles.length} platform jobs' files voids it`,
      covered.length === 0 && absent.length === 0,
      [...covered, ...absent.map((p) => `RECEIPT_VOIDS names ${p}, which is not there`)].join("\n")
    )
    // A lane added for another platform has to join PLATFORM_LANES: the author's
    // machine cannot run its job.
    const elsewhere = ciScope.LANES.filter(
      (l) =>
        l.pullRequestPaths &&
        l.jobs.some((job) => /^ {4}runs-on: (?!ubuntu-latest$)/m.test(ciJob(workflow, job)))
    ).map((l) => l.name)
    check(
      "ci-receipt: every lane with a job off Linux x64 is a platform lane",
      same(elsewhere, ciScope.PLATFORM_LANES),
      `${elsewhere}\n${ciScope.PLATFORM_LANES}`
    )
    const withSteps = Object.values(ciScope.NEEDS).flatMap((n) => n.words.slice(0, 1))
    const takes = [
      ["a receipt that leaves nothing", judged({}), [], "receipt accepted: the test shards run nothing"],
      [
        "runtime files",
        judged({ files: [{ path: "runtime/runtime-map.c" }, { path: "std/text.ts" }] }),
        [],
        "receipt accepted: the test shards run nothing",
      ],
      [
        "sections with a step of their own",
        judged(line(receipt({ rest: withSteps }))),
        withSteps,
        `receipt accepted: the test shards run only what it left (${withSteps.join(", ")})`,
      ],
      ["no receipt", judged(line("Refs: y")), null, "no receipt"],
      [
        "one tree in ten",
        judged({ commit: carrying(receipt({ tree: spotTree }), spotTree) }),
        null,
        "receipt valid, and this tree is one of the one in ten CI runs in full all the same",
      ],
    ].flatMap(([what, got, rest, note]) =>
      same(got, { rest, note }) ? [] : [`${what}: ${JSON.stringify(got)}`]
    )
    check(
      "ci-receipt: a listed author's receipt for the head's tree counts, whatever the logins' case, but for one tree in ten",
      takes.length === 0,
      takes.join("\n")
    )

    const many = Array.from({ length: 12 }, (_, i) => `n${i}`)
    const change = (...paths) =>
      ciScope.decide({ event: "pull_request", files: paths.map((p) => ({ path: p })), jobs: new Set() }).suite
    const [compiler, focus, unread, guide] = [
      change("src/x.ts"),
      change("package.json"),
      change(".claude/plans/x.plan.md"),
      change("docs/guide/index.md"),
    ]
    const wordy = (words, needs = []) => ({ args: "", words: words.join(" "), needs })
    const nineShards = Array.from({ length: 9 }, (_, i) => ({
      args: `--shard ${i + 1}/9`,
      words: "",
      needs: Object.keys(ciScope.NEEDS).filter((n) => ciScope.NEEDS[n].shard === i + 1),
    }))
    const plans = [
      ["a receipt", compiler, false, [], []],
      ["a receipt and the Windows job", compiler, true, [], [wordy(["windows"], ["wine"])]],
      ["a receipt for ci.yml's words", focus, true, [], []],
      ["simd left", compiler, false, ["gdb", "simd"], [wordy(["simd", "kernel", "gdb"], ["simd"])]],
      ["windows left", compiler, true, ["windows"], [wordy(["windows"], ["wine"])]],
      ["a guide's receipt with gdb left", guide, false, ["gdb"], [wordy(["gdb"])]],
      ["one of the words left", focus, false, ["wp12"], [wordy(["wp12"])]],
      [
        "more than a shard's words",
        compiler,
        false,
        [...many, "sandbox", "playground"],
        [wordy(many.slice(0, 10)), wordy(["n10", "n11", "sandbox", "playground"], ["browser", "landlock"])],
      ],
      ["no receipt", compiler, true, null, nineShards],
      ["no receipt for ci.yml's words", focus, false, null, [wordy(ciScope.FOCUS)]],
      ["nothing to run", unread, false, null, []],
      ["nothing to run, and a receipt", unread, false, ["gdb"], []],
    ].flatMap(([what, selection, windows, rest, want]) => {
      const got = ciScope.planTests(selection, { windows }, rest)
      return same(got, {
        shards: want.map((_, i) => i + 1),
        plan: Object.fromEntries(want.map((s, i) => [`s${i + 1}`, s])),
      })
        ? []
        : [`${what}: ${JSON.stringify(got)}`]
    })
    check(
      "ci-receipt: what a receipt leaves runs on shards with those sections' steps, and the Windows programs are built whenever a job runs them",
      plans.length === 0,
      plans.join("\n")
    )

    // The `scope` step itself, with the API answered by a stand-in: a receipt
    // changes the shards and no other output, and an API it cannot read costs the
    // receipt alone.
    const scratch = fs.mkdtempSync(path.join(os.tmpdir(), "ci-receipt-"))
    const sha = "c".repeat(40)
    const stand = `data:text/javascript,${encodeURIComponent(`globalThis.fetch = async (url) => {
    const answer = url.includes("/git/commits/") ? JSON.parse(process.env.STUB_COMMIT) : url.includes("/files?") ? JSON.parse(process.env.STUB_FILES) : [];
    return { ok: answer !== null, status: 500, json: async () => answer, headers: new Headers() };
  }`)}`
    const scopeOf = (message, changes = {}) => {
      const output = path.join(scratch, "output.txt")
      const summary = path.join(scratch, "summary.md")
      fs.writeFileSync(output, "")
      fs.writeFileSync(summary, "")
      const ran = spawnSync(
        process.execPath,
        ["--import", stand, path.join(root, "scripts", "ci-scope.mjs")],
        {
          encoding: "utf8",
          timeout: 60000,
          env: {
            ...process.env,
            GITHUB_EVENT_NAME: "pull_request",
            GITHUB_HEAD_REF: "fix/a-change",
            GITHUB_REPOSITORY: "o/r",
            GITHUB_TOKEN: "t",
            PR_NUMBER: "7",
            PR_LABELS: "[]",
            NISH_CI_SCOPE: "",
            HEAD_SHA: sha,
            HEAD_REPO: "o/r",
            PR_AUTHOR: "owner",
            TRIGGERING_ACTOR: "owner",
            NISH_RECEIPT_LOGINS: "owner",
            STUB_COMMIT: JSON.stringify({ sha, message, tree: { sha: tree } }),
            STUB_FILES: JSON.stringify([{ filename: "src/checker/x.ts", status: "modified" }]),
            ...changes,
            GITHUB_OUTPUT: output,
            GITHUB_STEP_SUMMARY: summary,
          },
        }
      )
      const outputs = Object.fromEntries(
        fs
          .readFileSync(output, "utf8")
          .split("\n")
          .filter(Boolean)
          .map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)])
      )
      const { shards, plan, delegate, rest, ...others } = outputs
      const note = /^Checks run locally: (.*)$/m.exec(fs.readFileSync(summary, "utf8"))?.[1]
      return { tests: [ran.status, shards, plan, rest, note].join(" | "), others, outputs }
    }
    const without = scopeOf("fix(cli): a change")
    const covering = scopeOf(carrying(receipt()).message)
    const everything = `0 | [1,2,3,4,5,6,7,8,9] | ${JSON.stringify(Object.fromEntries(nineShards.map((s, i) => [`s${i + 1}`, s])))} | []`
    const scopes = [
      [without, `${everything} | no receipt`],
      [covering, "0 | [] | {} | [] | receipt accepted: the test shards run nothing"],
      [
        scopeOf(carrying(receipt({ rest: ["sandbox"] })).message),
        '0 | [1] | {"s1":{"args":"","words":"sandbox","needs":["landlock"]}} | ["sandbox"] | receipt accepted: the test shards run only what it left (sandbox)',
      ],
      [
        scopeOf(carrying(receipt()).message, { NISH_RECEIPT_LOGINS: "" }),
        `${everything} | receipt ignored: ${nobody}`,
      ],
      [
        scopeOf(carrying(receipt()).message, { TRIGGERING_ACTOR: "other" }),
        `${everything} | receipt ignored: the login that triggered the run is not in NISH_RECEIPT_LOGINS`,
      ],
      [
        scopeOf(carrying(receipt()).message, { HEAD_REPO: "f/r" }),
        `${everything} | receipt ignored: the pull request is a fork's`,
      ],
      [
        scopeOf("", { STUB_COMMIT: "null" }),
        `${everything} | receipt ignored: it could not be read (GET git/commits/${sha}: 500)`,
      ],
      [
        scopeOf(carrying(receipt()).message, { HEAD_SHA: "d".repeat(40) }),
        `${everything} | receipt ignored: it could not be read (the response for ${"d".repeat(40)} is not that commit)`,
      ],
    ].flatMap(([got, want]) => [
      ...(got.tests === want ? [] : [`got ${got.tests}\nwant ${want}`]),
      ...(same(got.others, without.others)
        ? []
        : [`${want}: another output changed: ${JSON.stringify(got.others)}`]),
    ])
    check(
      "ci-receipt: the scope step runs less by a receipt it accepts, says why in the summary, and changes no other job",
      scopes.length === 0,
      scopes.join("\n")
    )
    const gone = ciScope
      .unselected(covering.outputs)
      .filter((j) => !ciScope.unselected(without.outputs).includes(j))
    check(
      "ci-receipt: ci-gate expects the test job, and no other, to be skipped by a receipt that leaves nothing",
      same(gone, ["test"]),
      gone.join(", ")
    )
    const scopeJob = ciJob(workflow, "scope")
    const passed = [
      "HEAD_SHA: ${{ github.event.pull_request.head.sha }}",
      "HEAD_REPO: ${{ github.event.pull_request.head.repo.full_name }}",
      "PR_AUTHOR: ${{ github.event.pull_request.user.login }}",
      "TRIGGERING_ACTOR: ${{ github.triggering_actor }}",
      "NISH_RECEIPT_LOGINS: ${{ vars.NISH_RECEIPT_LOGINS }}",
    ].filter((l) => !scopeJob.includes(`          ${l}\n`))
    check(
      "ci-receipt: ci.yml passes the scope step both logins from the event and the list from the repository variable",
      passed.length === 0,
      passed.join("\n")
    )

    // The steps some shards alone have: one ci-local.mjs does not know would run
    // nowhere once a receipt covers its shard.
    const steps = ciLocal.testSteps(workflow)
    const alone = steps.filter((s) => s.need !== null).map((s) => s.name)
    const known = Object.keys(ciLocal.SHARD_STEPS)
    const stepProblems = [
      ...alone.filter((n) => !known.includes(n)).map((n) => `SHARD_STEPS lacks "${n}"`),
      ...known
        .filter((n) => !alone.includes(n))
        .map((n) => `SHARD_STEPS has "${n}", no step with a need in ci.yml`),
      ...steps
        .filter((s) => s.run === null && ![undefined, "ci"].includes(ciLocal.SHARD_STEPS[s.name]))
        .map((s) => `"${s.name}" has no script`),
      ...Object.values(ciScope.NEEDS)
        .flatMap((n) => n.words)
        .filter((n) => n !== "kernel" && !names.has(n))
        .map((n) => `${n} names no section`),
      ...steps
        .map((s) => [s, ciLocal.SHARD_STEPS[s.name]?.section])
        .filter(([s, section]) => section !== undefined && !ciScope.NEEDS[s.need]?.words.includes(section))
        .map(([s, section]) => `"${s.name}" reads ${section}, which is no word of its need, ${s.need}`),
    ]
    check(
      `ci-receipt: each of the ${alone.length} steps only some shards have is answered for in SHARD_STEPS`,
      alone.length > 0 && stepProblems.length === 0,
      stepProblems.join("\n")
    )
    const flags = ciLocal.suiteArgs(steps).join(" ")
    let shapeless = ""
    try {
      shapeless = ciLocal
        .suiteArgs([{ name: "Test", need: null, run: "node tests/run.js | tee log" }])
        .join(" ")
    } catch (err) {
      shapeless = err.message
    }
    check(
      "ci-receipt: the command takes the suite's flags from the Test step, without the ones that split or replay it",
      flags === "--seed build/seed/bin/nish" && shapeless.includes("no `npm test --` line"),
      `${flags}\n${shapeless}`
    )

    // Every call of `skip` has a section CI can be left to run: by the gates
    // around it, or by those around each call of the function it is in. One with
    // none costs the whole receipt on a machine that takes it.
    const nameOf = ciLocal.sectionNamer(ts, suite)
    const calls = new Map()
    for (const { name: file, text } of suite) {
      const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS)
      const visit = (node, within) => {
        let inside = within
        if (
          (ts.isArrowFunction(node) || ts.isFunctionExpression(node)) &&
          ts.isVariableDeclaration(node.parent)
        ) {
          inside = node.parent.name.getText()
        }
        if (ts.isCallExpression(node) && ts.isIdentifier(node.expression)) {
          const { line: at, character } = source.getLineAndCharacterOfPosition(node.getStart())
          const { text: callee } = node.expression
          calls.set(callee, [
            ...(calls.get(callee) ?? []),
            {
              frame: { file, line: at + 1, column: character + 1 },
              inside,
              says: node.arguments[0]?.getText() ?? "",
            },
          ])
        }
        ts.forEachChild(node, (child) => visit(child, inside))
      }
      visit(source, null)
    }
    const unnamed = (site, frames = []) => {
      const stack = [...frames, site.frame]
      if (nameOf(stack) !== null) {
        return []
      }
      const callers = stack.length < 5 && site.inside !== null ? (calls.get(site.inside) ?? []) : []
      return callers.length === 0
        ? [stack.map((f) => f.line).join(" < ")]
        : callers.flatMap((c) => unnamed(c, stack))
    }
    const sites = calls.get("skip") ?? []
    const nameless = sites.filter((s) => unnamed(s).length > 0).map((s) => s.says)
    // Without clang the suite stops at its first line, before a receipt can be earned.
    const clangless = ["`every check: ${seed.error}`", "`${name}: clang not found`"]
    // A link case skips by host only off x86-64 Linux, where `machineLacks` stops ci:local first.
    const receiptless = [...clangless, "step.offHost"]
    check(
      `ci-receipt: each of the ${sites.length} places the suite skips names its section`,
      same(nameless.toSorted(), receiptless.toSorted()),
      sites
        .filter((s) => !receiptless.includes(s.says))
        .flatMap((s) => unnamed(s).map((at) => `${s.says}: ${at}`))
        .join("\n")
    )

    // A tool the suite looks for and does without in silence would leave a receipt
    // for checks nobody ran, so each is one ci:local demands or one whose absence
    // is a counted skip at every place that asks.
    const skippedWithout = [
      "gdb",
      "lldb",
      "jq",
      "curl",
      "h2load",
      "valgrind",
      "pgrep",
      "shasum",
      "size",
      "taskset",
      "unshare",
      "llvm-dwarfdump",
      "llvm-tli-checker",
      "llvm-size",
      "llvm-profdata",
      "llvm-objcopy",
    ]
    const toolGroups = suite.flatMap(({ text }) => [
      ...[...text.matchAll(/(?<![.\w])has\("([^"]+)"\)/g)].map((m) => [m[1]]),
      ...[...text.matchAll(/\[((?:"[^"]+"(?:, )?)+)\]\.find\((?:has|\((\w+)\) => has\(\2\))\)/g)].map((m) =>
        JSON.parse(`[${m[1]}]`)
      ),
    ])
    const unsettled = [
      ...new Set(
        toolGroups
          .filter((g) => !g.some((t) => ciLocal.NEEDED_TOOLS.includes(t) || skippedWithout.includes(t)))
          .map((g) => g.join(" or "))
      ),
    ]
    check(
      `ci-receipt: each of the ${toolGroups.length} places the suite looks for a tool by name is one ci:local demands or one that skips`,
      toolGroups.length > 0 && unsettled.length === 0,
      unsettled.join("\n")
    )

    // The command in a repository of its own, on a suite of a few sections that
    // skips through this file's own `skip`. What it was asked ends in "local"
    // only when a suite it started would inherit neither CI's variable nor the
    // report's path.
    const here = suite.find((f) => /^(?:export )?const skip = /m.test(f.text)).text
    const skipSource = here.slice(
      here.indexOf("const SKIP_REPORT = "),
      here.indexOf("\n}\n", here.indexOf("const skip = ")) + 3
    )
    const repo = path.join(scratch, "repo")
    const asked = path.join(scratch, "asked")
    const write = (file, text) => {
      fs.mkdirSync(path.dirname(path.join(repo, file)), { recursive: true })
      fs.writeFileSync(path.join(repo, file), text)
    }
    const gitEnv = Object.fromEntries(
      Object.entries(process.env).filter(([k]) => !k.startsWith("GIT_") && !k.startsWith("npm_"))
    )
    Object.assign(gitEnv, {
      GIT_CONFIG_GLOBAL: "/dev/null",
      GIT_CONFIG_NOSYSTEM: "1",
      GIT_AUTHOR_NAME: "a",
      GIT_AUTHOR_EMAIL: "a@example.com",
      GIT_COMMITTER_NAME: "a",
      GIT_COMMITTER_EMAIL: "a@example.com",
    })
    const git = (...args) =>
      execFileSync("git", args, {
        cwd: repo,
        encoding: "utf8",
        env: gitEnv,
        stdio: ["ignore", "pipe", "pipe"],
      }).trim()
    // The `instructions` section itself, on a count that never fits its baseline.
    const countsBlock = /^( *)if \(dealtHere\("bench"\) && \(!only \|\| "instructions".*?\n\1\}\n/ms
    const countsSection = suite.map((f) => countsBlock.exec(f.text)).find((m) => m !== null)[0]
    write("bench/instructions.json", JSON.stringify({ platform: "linux-x64", programs: { fib: 1 } }))
    write("bench/run.mjs", 'console.log("instructions: 1 of 1 above")\nprocess.exitCode = 1\n')
    const lots = Array.from(
      { length: ciScope.REST_LIMIT + 1 },
      (_, i) => `if (selects("lot-${i}") && stub === "lots") skip("lot")`
    )
    write(
      "tests/run.js",
      `import { execFileSync, spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import * as ciLocal from "../scripts/ci-local.mjs"
const args = process.argv.slice(2)
const only = args.find((a, i) => !a.startsWith("--") && args[i - 1] !== "--seed")
const selects = (...words) => !only || words.some((word) => word.includes(only))
const stub = process.env.STUB
const skipped = []
${skipSource}
fs.appendFileSync(${JSON.stringify(asked)}, [args.join(" "), process.env.WASI_SYSROOT, process.env.GITHUB_ACTIONS ?? process.env.NISH_SKIP_REPORT ?? "local"].join(" | ") + "\\n")
if (selects("simd")) console.log(stub === "scalar" ? "PASS  scalar" : "PASS  avx2")
const debug = () => skip("gdb is not installed")
if (selects("compact debugger")) { if (stub === "tools") debug() }
if (selects("wine") && stub === "tools") skip("wine is not installed")
if (stub === "nameless") skip("nobody's")
${lots.join("\n")}
const root = process.cwd()
const NISH = root
const HAS_CLANG = true
const has = () => true
const dealtHere = () => stub === "counts"
let missed = 0
const check = (name, ok) => {
  console.log((ok ? "PASS  " : "FAIL  ") + name)
  if (!ok) missed++
}
${countsSection}
if (stub === "moves") execFileSync("git", ["commit", "--quiet", "--allow-empty", "-m", "moved"])
const count = skipped.length + (stub === "miscounts" ? 1 : 0)
console.log((stub === "empty" ? 0 : 3) + " passed, " + (stub === "fails" ? 1 : missed) + " failed" + (count > 0 ? ", " + count + " skipped" : "") + ".")
process.exitCode = stub === "fails" || stub === "crashes" || missed > 0 ? 1 : 0
`
    )
    const step = (name, need, body) =>
      `      - name: ${name}\n        if: contains(plan.needs, '${need}')\n        ${body}\n`
    const stubWorkflow = `jobs:
  test:
    steps:
      - name: Test
        run: |
          set -o pipefail
          npm test -- --seed build/seed/bin/nish "\${args[@]}" --link-results "$RUNNER_TEMP/r" "\${delegate[@]}" | tee "$RUNNER_TEMP/test.log"
${step("The AVX2 path ran", "simd", `run: |\n          grep '^PASS  avx2' "$RUNNER_TEMP/test.log"`)}${step("The CRC-32 benchmark answers the same on both paths", "whole", 'run: test "$STUB" != bench')}${step("Upload the Windows executables", "wine", "uses: actions/upload")}`
    write(".github/workflows/ci.yml", `${stubWorkflow}  after:\n    steps: []\n`)
    write("scripts/fetch-seed.sh", 'test "$STUB" != seedless && test "$1" = --force\n')
    write(
      "package.json",
      JSON.stringify({
        private: true,
        type: "module",
        engines: { node: ">=22.18.0" },
        scripts: { test: "node tests/run.js" },
      })
    )
    write(".gitignore", "node_modules\n")
    for (const file of [
      "scripts/ci-local.mjs",
      "scripts/ci-scope.mjs",
      "scripts/section-reads.mjs",
      "tests/shard-costs.json",
      "tests/suite/harness.js",
      "tests/suite/sections.js",
    ]) {
      write(file, fs.readFileSync(path.join(root, file), "utf8"))
    }
    // What the selection reads, small: one section reads the guide.
    write("tests/cases/add.ts", "")
    write("tests/link/pair/main.ts", "")
    write(
      "tests/section-reads.json",
      JSON.stringify({
        startup: { files: [] },
        sections: Object.fromEntries(
          sectionKeys(root).map((k) => [k, { files: k === "arenaRemoved" ? ["docs/guide/index.md"] : [] }])
        ),
      })
    )
    fs.mkdirSync(path.join(repo, "node_modules"))
    fs.symlinkSync(
      path.dirname(require.resolve("typescript/package.json")),
      path.join(repo, "node_modules", "typescript")
    )
    git("init", "--quiet", "--initial-branch=main")
    execFileSync("git", ["init", "--quiet", "--bare", path.join(scratch, "origin.git")], { env: gitEnv })
    git("remote", "add", "origin", path.join(scratch, "origin.git"))
    git("add", ".")
    git("commit", "--quiet", "-m", "chore: base")
    git("push", "--quiet", "origin", "main")
    const runLocal = (stub, changes = {}) => {
      fs.rmSync(asked, { force: true })
      const { WASI_SYSROOT: _, ...env } = gitEnv
      const ran = spawnSync(process.execPath, [path.join(repo, "scripts", "ci-local.mjs")], {
        cwd: repo,
        encoding: "utf8",
        timeout: 120000,
        env: { ...env, STUB: stub, GITHUB_ACTIONS: "true", ...changes },
      })
      return {
        status: ran.status,
        said: `${ran.stdout}${ran.stderr}`,
        asked: fs.existsSync(asked) ? fs.readFileSync(asked, "utf8").trim().split("\n") : [],
        message: git("log", "-1", "--format=%B"),
      }
    }
    const subject = "fix(cli): a change"
    /** Commits one file on a new branch, runs the command there, and says what is not as wanted. */
    const local = (
      branch,
      {
        file = "src/x.ts",
        text = branch,
        message = subject,
        stub = "",
        env = {},
        before,
        want,
        says,
        rest,
        runs,
      }
    ) => {
      git("checkout", "--quiet", "--force", "-B", branch, "origin/main")
      write(file, text)
      git("add", ".")
      git("commit", "--quiet", "-m", message)
      before?.()
      const parent = git("rev-parse", "HEAD~0^@")
      const ofTree = git("rev-parse", "HEAD^{tree}")
      const got = runLocal(stub, env)
      const read = ciScope.parseReceipt(got.message)
      const wanted =
        rest === undefined ? null : { tree: ofTree, node: Number(process.versions.node.split(".")[0]), rest }
      const wrong = [
        got.status === want ? null : `exit ${got.status}, not ${want}`,
        got.said.includes(says) ? null : `never said "${says}"`,
        rest === undefined && got.message.includes("Checked-Locally") && !message.includes("Checked-Locally")
          ? "wrote a receipt"
          : null,
        rest === undefined || same(read, wanted) ? null : `receipt ${JSON.stringify(read)}`,
        rest === undefined ||
        (got.message.startsWith(message.split("\n")[0]) &&
          git("rev-parse", "HEAD^@") === parent &&
          git("rev-parse", "HEAD^{tree}") === ofTree &&
          git("status", "--porcelain") === "")
          ? null
          : "the commit changed by more than its trailer",
        runs === undefined || same(got.asked, runs) ? null : `ran ${JSON.stringify(got.asked)}`,
      ].filter(Boolean)
      return wrong.length === 0 ? [] : [`${branch}: ${wrong.join("; ")}\n${got.said.slice(-600)}`]
    }
    const suiteRun = "--seed build/seed/bin/nish"
    const old = receipt({ rest: ["simd"] })
    // CI's runner has to qualify, so there the cases run and say what it lacks.
    const lacks = process.env.GITHUB_ACTIONS === "true" ? null : ciLocal.machineLacks()
    if (lacks !== null) {
      skip(`ci-receipt: ci:local on a suite of its own: ${lacks}`)
    } else {
      const wrote = [
        ...local("whole", {
          want: 0,
          says: "wrote to the last commit: Checked-Locally: v1 tree=",
          rest: [],
          runs: [`${suiteRun} | /usr | local`],
        }),
        ...(() => {
          const again = runLocal("")
          return again.status === 0 &&
            again.said.includes("already carries a receipt") &&
            again.asked.length === 0
            ? []
            : [`again: ${again.said}`]
        })(),
        ...local("tools", {
          stub: "tools",
          want: 0,
          says: "left to CI: compact\n  gdb is not installed\nleft to CI: wine\n  wine is not installed",
          rest: ["compact", "wine"],
        }),
        ...local("scalar", {
          stub: "scalar",
          want: 0,
          says: 'left to CI: simd\n  the step "The AVX2 path ran" did not pass here',
          rest: ["simd"],
        }),
        ...local("focused", {
          file: ".github/dependabot.yml",
          stub: "scalar",
          want: 0,
          says: "wrote to",
          rest: [],
          runs: ciScope.FOCUS.map((f) => `${suiteRun} ${f} | /usr | local`),
        }),
        ...local("guide", {
          file: "docs/guide/index.md",
          want: 0,
          says: "wrote to",
          rest: [],
          runs: [`${suiteRun} --sections arenaRemoved | /usr | local`],
        }),
        ...local("stale", {
          message: `${subject}\n\nIts prose.\n\nRefs: y\n${old}\nTests: z`,
          want: 0,
          says: "wrote to",
          rest: [],
        }),
      ]
      const kept = git("log", "-1", "--format=%B")
      if (!kept.startsWith(`${subject}\n\nIts prose.\n\nRefs: y\nTests: z\nChecked-Locally: v1 `)) {
        wrote.push(`stale: the message became\n${kept}`)
      }
      check(
        "ci-receipt: ci:local runs what CI would, amends the last commit with one trailer, and names each section that skipped",
        wrote.length === 0,
        wrote.join("\n")
      )
      // A `PATH` whose glibc and valgrind say these versions.
      const hostOf = (glibc, valgrind) => {
        const bin = fs.mkdtempSync(path.join(scratch, "host-"))
        for (const [tool, says] of [
          ["getconf", glibc],
          ["valgrind", valgrind],
        ]) {
          fs.writeFileSync(path.join(bin, tool), `#!/bin/sh\necho '${says}'\n`, { mode: 0o755 })
        }
        return { PATH: `${bin}:${process.env.PATH}` }
      }
      const ciHost = hostOf(ciLocal.CI_HOST.glibc, ciLocal.CI_HOST.valgrind)
      const others = [
        ["glibc", "glibc 2.39", ciLocal.CI_HOST.valgrind],
        ["valgrind", ciLocal.CI_HOST.glibc, "valgrind-3.22.0"],
        ["silent", "", ciLocal.CI_HOST.valgrind],
      ].map(([name, ...versions]) => [name, hostOf(...versions)])
      const risen = "FAIL  instructions: no benchmark executes more"
      const moved = "FAIL  instructions: this runner is the CI_HOST"
      const outright = (env) => {
        const { GITHUB_ACTIONS: _, ...rest } = gitEnv
        const ran = spawnSync(process.execPath, ["tests/run.js", "instructions"], {
          cwd: repo,
          encoding: "utf8",
          env: { ...rest, STUB: "counts", ...env },
        })
        return `${ran.status} ${[risen, moved].map((said) => ran.stdout.includes(said)).join(" ")} ${ran.stdout.includes("SKIP")}`
      }
      const counted = [
        ...others.flatMap(([name, env]) => [
          ...local(`other-${name}`, {
            stub: "counts",
            env,
            want: 0,
            says: "left to CI: instructions\n  instructions: a count depends on glibc and valgrind: ",
            rest: ["instructions"],
          }),
          ...(outright(env) === "1 true false false"
            ? []
            : [`${name}: a run for no receipt: ${outright(env)}`]),
          ...(outright({ ...env, GITHUB_ACTIONS: "true" }) === "1 true true false"
            ? []
            : [`${name}: in CI: ${outright({ ...env, GITHUB_ACTIONS: "true" })}`]),
        ]),
        ...local("ci-host", { stub: "counts", env: ciHost, want: 1, says: risen }),
        ...(outright({ ...ciHost, GITHUB_ACTIONS: "true" }) === "1 true false false"
          ? []
          : [`CI's host in CI: ${outright({ ...ciHost, GITHUB_ACTIONS: "true" })}`]),
      ]
      check(
        "ci-receipt: ci:local leaves the instruction counts to CI on another glibc or valgrind, and nothing else passes over them",
        counted.length === 0,
        counted.join("\n")
      )
      const hook = path.join(repo, ".git", "hooks", "pre-commit")
      const exclude = path.join(repo, ".git", "info", "exclude")
      // Every tool the command needs but one.
      const fewer = path.join(scratch, "bin")
      fs.mkdirSync(fewer)
      for (const tool of ["bash", "sh", "git", "which", "sudo", ...ciLocal.NEEDED_TOOLS]) {
        const at = spawnSync("which", [tool], { encoding: "utf8" }).stdout.trim()
        if (at !== "" && tool !== "setpriv") {
          fs.symlinkSync(at, path.join(fewer, tool))
        }
      }
      const none = [
        ...local("fails", { stub: "fails", want: 1, says: "failed: no receipt" }),
        ...local("crashes", { stub: "crashes", want: 1, says: "failed: no receipt" }),
        ...local("empty", { stub: "empty", want: 1, says: "failed: no receipt" }),
        ...local("bench", {
          stub: "bench",
          want: 1,
          says: 'step "The CRC-32 benchmark answers the same on both paths" failed: no receipt',
        }),
        ...local("nameless", {
          stub: "nameless",
          want: 1,
          says: "no section is known for this skip, so CI could not be left to run it: nobody's",
        }),
        ...local("miscounts", {
          stub: "miscounts",
          want: 1,
          says: "the suite skipped 1 time(s) and reported 0",
        }),
        ...local("lots", {
          stub: "lots",
          want: 1,
          says: `${lots.length} sections skipped something, more than`,
        }),
        ...local("seedless", { stub: "seedless", want: 1, says: "fetched no seed", runs: [] }),
        ...local("moves", { stub: "moves", want: 2, says: "the branch moved while its tests ran" }),
        ...local("dirty", {
          before: () => write("loose.txt", "x"),
          want: 2,
          says: "the working tree is not clean",
          runs: [],
        }),
        ...(fs.rmSync(path.join(repo, "loose.txt")), []),
        ...local("unshown", {
          before: () => {
            git("config", "status.showUntrackedFiles", "no")
            write("loose.txt", "x")
          },
          want: 2,
          says: "Commit or remove:\n  loose.txt",
          runs: [],
        }),
        ...(git("config", "--unset", "status.showUntrackedFiles"),
        fs.rmSync(path.join(repo, "loose.txt")),
        []),
        ...local("excluded", {
          before: () => {
            fs.writeFileSync(exclude, "loose.txt\n")
            write("loose.txt", "x")
          },
          want: 2,
          says: "Commit or remove:\n  loose.txt",
          runs: [],
        }),
        ...(fs.rmSync(exclude), fs.rmSync(path.join(repo, "loose.txt")), []),
        ...["assume-unchanged", "skip-worktree"].flatMap((flag) => {
          const before = () => {
            git("update-index", `--${flag}`, "src/x.ts")
            write("src/x.ts", "not what was committed")
          }
          const wrong = local(flag, { before, want: 2, says: "Commit or remove:\n  src/x.ts", runs: [] })
          git("update-index", `--no-${flag}`, "src/x.ts")
          return wrong
        }),
        ...[
          ["platform", "darwin"],
          ["arch", "arm64"],
        ].flatMap(([key, value]) =>
          local(value, {
            env: {
              NODE_OPTIONS: `--import data:text/javascript,${encodeURIComponent(`Object.defineProperty(process, "${key}", { value: "${value}" })`)}`,
            },
            want: 2,
            says: "CI's `test` job runs on linux-x64, and this is ",
            runs: [],
          })
        ),
        ...local("toolless", {
          env: { PATH: fewer },
          want: 2,
          says: "without setpriv, not on the PATH here",
          runs: [],
        }),
        ...local("pushed", {
          before: () => git("push", "--quiet", "origin", "pushed"),
          want: 2,
          says: "already pushed",
          runs: [],
        }),
        ...local("voided", {
          file: "tests/pool.js",
          want: 2,
          says: "CI ignores a receipt for this branch: the change touches tests/pool.js",
          runs: [],
        }),
        ...local("release/next", { want: 2, says: "the Release PR", runs: [] }),
        ...local("plans", {
          file: ".claude/plans/x.plan.md",
          want: 0,
          says: "CI runs no `test` shard for this change",
          runs: [],
        }),
        ...local("node", {
          file: "package.json",
          text: JSON.stringify({ engines: { node: ">=99.0.0" } }),
          want: 2,
          says: "is older than package.json's engines allows (>=99.0.0)",
          runs: [],
        }),
        ...local("rootless", {
          before: () => git("reset", "--quiet", "--hard", git("commit-tree", "HEAD^{tree}", "-m", subject)),
          want: 2,
          says: "git fetch --unshallow origin",
          runs: [],
        }),
        ...local("hooked", {
          before: () =>
            fs.writeFileSync(hook, "#!/bin/sh\necho x > hooked.txt\ngit add hooked.txt\n", { mode: 0o755 }),
          want: 1,
          says: "a commit hook changed the tree",
          message: `${subject}\n\n${old}`,
        }),
      ]
      fs.rmSync(hook)
      git("checkout", "--quiet", "--force", "main")
      write(".github/workflows/ci.yml", `${stubWorkflow}${step("A step nobody listed", "simd", "run: true")}`)
      git("commit", "--quiet", "-am", "ci: a step")
      git("push", "--quiet", "origin", "main")
      none.push(
        ...local("unlisted", { want: 1, says: 'does not know ci.yml\'s step "A step nobody listed"' })
      )
      check(
        "ci-receipt: ci:local writes no receipt for a failed run, a skip CI could not take over, or a branch CI would ignore it on",
        none.length === 0,
        none.join("\n")
      )
    }

    fs.rmSync(scratch, { recursive: true, force: true })
  }

  // scripts/split-suite.mjs: `tests/run.js` is split into `tests/suite/` by a
  // script, so a section it drops, repeats or moves is a check that does not
  // run while the suite stays green. A small suite of its own pins each rule,
  // and while this file is not split yet, the split of this file is held to it.
  if (selects("split-suite")) {
    const fixtureAreas = {
      harness: { about: "What the areas share.", blocks: ["fs.mkdirSync(root)", "process.env.TZ"] },
      run: { about: "", blocks: ["SHARD > 1", "console.log"] },
      alpha: { about: "The alphas.", blocks: ["one", "again", "three"] },
      beta: { about: "The betas.", blocks: ["two", "twice(ran)", "bare", "stem ", "four"] },
    }
    const fixture = `#!/usr/bin/env node
// The suite, in one file.
import fs from "node:fs"
import { createRequire } from "node:module"
import * as os from "node:os"
import path, { join } from "node:path"
import { twice } from "./twice.js"

const require = createRequire(import.meta.url)
const root = path.resolve(import.meta.dirname, "..")
const SHARD = 1
const selects = (name) => process.argv.includes(name)
let ran = 0
const check = (name, ok) => {
  console.log(name, ok)
  ran++
}
fs.mkdirSync(root)
process.env.TZ = "UTC"
// Alpha alone calls it, and it assigns what the harness holds.
const forget = () => {
  ran = 0
}
const here = import.meta.filename
const beside = import.meta.dirname // Beta alone reads it.
const oneSections = require("./one.json")

// One's comment.
if (selects("one")) {
  check("one", fs.existsSync(join(here, "./one.json")) && oneSections)
}
for (const again of ["again", { here: 1 }.here]) {
  forget(again)
}

if (selects("two")) {
  const { two } = await import("../lib/two.js")
  check("two", two({ root }, new URL("./two.txt", import.meta.url), os.EOL).here === beside)
}
twice(ran)
{
  const here = 1
  check("bare", here)
}
{
  check(\`stem \${ran}\`, true)
}
if (SHARD > 1) {
  process.exit(0)
}
const idle = 1
if (selects("four")) {
  check("four", import.meta.resolve("./four.js"))
}

/* Three, in alpha again. */
if (selects("three")) {
  check("three", here, require.resolve("./three.json"))
}
const unused = idle

// The summary.
console.log(\`\${ran} ran\`, twice(import.meta.filename))
`
    const expected = {
      "tests/suite/harness.js": `/**
 * What the areas share.
 */
import fs from "node:fs"
import path from "node:path"
export const root = path.resolve(import.meta.dirname, "..", "..")
export const selects = (name) => process.argv.includes(name)
export let ran = 0
export const check = (name, ok) => {
  console.log(name, ok)
  ran++
}
fs.mkdirSync(root)
process.env.TZ = "UTC"
// Alpha alone calls it, and it assigns what the harness holds.
export const forget = () => {
  ran = 0
}
`,
      "tests/suite/alpha.js": `/**
 * The alphas.
 */
import fs from "node:fs"
import { createRequire } from "node:module"
import path, { join } from "node:path"
import { check, forget, selects } from "./harness.js"
const require = createRequire(import.meta.url)
const here = path.join(import.meta.dirname, "..", "run.js")
const idle = 1
const unused = idle
export const one2Sections = () => {
const oneSections = require("../one.json")
// One's comment.
if (selects("one")) {
  check("one", fs.existsSync(join(here, "./one.json")) && oneSections)
}
for (const again of ["again", { here: 1 }.here]) {
  forget(again)
}
}
export const threeSections = () => {
/* Three, in alpha again. */
if (selects("three")) {
  check("three", here, require.resolve("../three.json"))
}
}
`,
      "tests/suite/beta.js": `/**
 * The betas.
 */
import * as os from "node:os"
import path from "node:path"
import { twice } from "../twice.js"
import { check, ran, root, selects } from "./harness.js"
export const twoSections = async () => {
const beside = path.dirname(import.meta.dirname) // Beta alone reads it.
if (selects("two")) {
  const { two } = await import("../../lib/two.js")
  check("two", two({ root }, new URL("../two.txt", import.meta.url), os.EOL).here === beside)
}
twice(ran)
{
  const here = 1
  check("bare", here)
}
{
  check(\`stem \${ran}\`, true)
}
}
export const fourSections = () => {
if (selects("four")) {
  check("four", import.meta.resolve("../four.js"))
}
}
`,
      "tests/run.js": `#!/usr/bin/env node
// The suite, in one file.
import { twice } from "./twice.js"
import { ran } from "./suite/harness.js"
import { one2Sections, threeSections } from "./suite/alpha.js"
import { twoSections, fourSections } from "./suite/beta.js"
const SHARD = 1
one2Sections()
await twoSections()
if (SHARD > 1) {
  process.exit(0)
}
fourSections()
threeSections()
// The summary.
console.log(\`\${ran} ran\`, twice(import.meta.filename))
`,
    }
    // Without Biome the text keeps the blank lines and the indentation it had, which no rule here is about.
    const linesOf = (text) =>
      text
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line !== "")
        .join("\n")
    const firstDifference = (wanted, got) => {
      const [a, b] = [wanted.split("\n"), got.split("\n")]
      const line = a.findIndex((text, index) => text !== b[index])
      return line < 0 && a.length === b.length
        ? ""
        : `line ${line < 0 ? a.length + 1 : line + 1}: ${a[line]}\nis:     ${b[line < 0 ? a.length : line]}`
    }
    const whole = await splitSuite({ text: fixture, areas: fixtureAreas })
    check(
      "split-suite: a small suite splits into one file per area that has a block, and says nothing",
      [...whole.files.keys()].join() === Object.keys(expected).join() && whole.notes.length === 0,
      [...whole.files.keys(), ...whole.notes].join("\n")
    )
    for (const [name, text] of Object.entries(expected)) {
      const got = linesOf(whole.files.get(name) ?? "")
      check(
        `split-suite: ${name} of the small suite is as written here`,
        got === linesOf(text),
        firstDifference(linesOf(text), got)
      )
    }

    const refusalOf = async (promise) => {
      try {
        await promise
        return ""
      } catch (error) {
        return error.message
      }
    }
    /** Two blocks in two areas that both read `ran`, so the harness holds it, with `first` in the first one. */
    const twoAreas = {
      harness: { about: "H", blocks: [] },
      run: { about: "", blocks: [] },
      alpha: { about: "A", blocks: ["one"] },
      beta: { about: "B", blocks: ["two"] },
    }
    const pair = (first, areas = twoAreas) => ({
      text: `let ran = 0\nif (selects("one")) {\n  ${first}\n  f(ran)\n}\nif (selects("two")) {\n  f(ran)\n}\n`,
      areas,
    })
    const adding = (more) => ({ ...pair(""), text: pair("").text + more })
    const assigned =
      'tests/run.js:2: the block "one" is in alpha and assigns ran, which is in harness: assign it in a function declared beside it'
    const refusals = [
      ["a file that does not parse", adding("const = 1\n"), "tests/run.js:9: Variable declaration expected"],
      [
        "a comment no statement follows",
        adding("// The end.\n"),
        "tests/run.js ends in a comment that no statement follows",
      ],
      [
        "a block the table does not name",
        adding('if (selects("four")) {\n}\n'),
        'tests/run.js:9: the table names no area for the block "four"',
      ],
      [
        "a name of the table with no block",
        pair("", { ...twoAreas, gone: { about: "G", blocks: ["left"] } }),
        'the table names "left" under gone, and tests/run.js has no such block',
      ],
      [
        "a name under two areas",
        pair("", { ...twoAreas, gone: { about: "G", blocks: ["one"] } }),
        'the table names "one" under alpha and under gone',
      ],
      ...[
        "f(import.meta.url)",
        'new URL("..", import.meta.url)',
        'new URL("data.txt", import.meta.url)',
        "new URL(ran, import.meta.url)",
      ].map((use) => [
        `import.meta.url in \`${use}\``,
        pair(use),
        "tests/run.js:2: this statement uses import.meta.url in a way the script cannot move",
      ]),
      ...[
        'require("..")',
        'require.resolve(".")',
        "import(`./${ran}.js`)",
        'import.meta.resolve("./" + ran)',
      ].map((use) => [
        `a specifier it cannot spell again, \`${use}\``,
        pair(use),
        "tests/run.js:2: this statement uses a relative specifier in a way the script cannot move",
      ]),
      [
        "an import that binds no name",
        { ...pair(""), text: `import "./setup.js"\n${pair("").text}` },
        "tests/run.js:1: this import binds no name, so nothing says which file needs it",
      ],
      ...["harness", "run"].map((area) => [
        `a second block with a name of the ${area}`,
        {
          text: `${pair("").text}f(ran)\nf(ran)\n`,
          areas: { ...twoAreas, [area]: { about: "", blocks: ["f(ran)"] } },
        },
        'tests/run.js:10: the table names no area for a second block "f(ran)"',
      ]),
      [
        "an import after the first statement",
        adding('import fs from "node:fs"\n'),
        "tests/run.js: every import must stand before the first other statement",
      ],
      [
        "a suite that is split already",
        { ...pair(""), text: `import { x } from "./suite/x.js"\n${pair("").text}` },
        "tests/run.js:1: tests/run.js is split already",
      ],
      ...[
        "ran++",
        "--ran",
        "ran += 1",
        ";(ran) = 1",
        ";[ran] = [1]",
        ";[...ran] = [1]",
        ";({ ran } = { ran: 1 })",
        ";({ a: ran } = { a: 1 })",
        ";({ ...ran } = {})",
        "for (ran of [1]) {}",
        "for (ran in { a: 1 }) {}",
      ].map((write) => [
        `a block that assigns the harness's variable by \`${write}\``,
        pair(write),
        assigned,
      ]),
    ]
    const accepted = []
    for (const [what, options, message] of refusals) {
      const said = await refusalOf(splitSuite(options))
      if (!said.includes(message)) {
        accepted.push(`${what}: ${said || "split"}`)
      }
    }
    check(
      `split-suite: each of ${refusals.length} suites it cannot split is refused, with the place and the reason`,
      accepted.length === 0,
      accepted.join("\n")
    )
    const reading = []
    for (const read of [
      "f(-ran)",
      "f(ran + 1)",
      "f(ran in {})",
      "f({ ran })",
      "f.x = ran",
      "f({ ran: 1 }.ran)",
    ]) {
      const said = await refusalOf(splitSuite(pair(read)))
      if (said !== "") {
        reading.push(`${read}: ${said}`)
      }
    }
    check("split-suite: a block may read what the harness holds", reading.length === 0, reading.join("\n"))

    // Three blocks a branch added, one at the very start, one after a block of
    // tests/run.js itself and one with the name of a harness block, and one it
    // does not have yet.
    const lacking = { ...fixtureAreas, gone: { about: "Gone.", blocks: ["left"] } }
    const branch = fixture
      .replace("fs.mkdirSync(root)\n", 'if (selects("early")) {\n}\nfs.mkdirSync(root)\n')
      .replace(
        "const idle",
        'if (selects("late")) {\n  check("late", true)\n}\nfs.mkdirSync(root)\nconst idle'
      )
    const adopted = await splitSuite({ text: branch, areas: lacking, isAdopting: true })
    const notes = [
      'tests/run.js:18: the table names no area for the block "early"; it goes to harness, where the block before it is',
      'tests/run.js:53: the table names no area for the block "late"; it goes to beta, where the block before it is',
      'tests/run.js:56: the table names no area for a second block "fs.mkdirSync(root)"; it goes to beta, where the block before it is',
      'the table names "left" under gone, and tests/run.js has no such block',
    ]
    check(
      "split-suite: adopting, a block the table does not name goes to the area before it, and is printed",
      adopted.notes.join("\n") === notes.join("\n") &&
        adopted.files.get("tests/suite/harness.js").includes('selects("early")') &&
        adopted.files.get("tests/suite/beta.js").includes('check("late", true)\n}\nfs.mkdirSync(root)'),
      adopted.notes.join("\n")
    )

    // Each name a section may have, and what its function is called; each body, and whether that function is async.
    const functionOf = async (name, body) => {
      const areas = { ...twoAreas, alpha: { about: "A", blocks: [name] }, beta: { about: "B", blocks: [] } }
      const { files } = await splitSuite({
        text: `if (selects(${JSON.stringify(name)})) {\n  ${body}\n}\n`,
        areas,
      })
      return `${/export const .*=>/.exec(files.get("tests/suite/alpha.js"))?.[0]} ${linesOf(files.get("tests/run.js")).split("\n").at(-1)}`
    }
    const functions = [
      ["ci.yml", "f()", "export const ciYmlSections = () => ciYmlSections()"],
      ["NL9018: a b c d", "f()", "export const nl9018ABCSections = () => nl9018ABCSections()"],
      ["2 of 3", "f()", "export const n2Of3Sections = () => n2Of3Sections()"],
      ["_", "f()", "export const blockSections = () => blockSections()"],
      ["one", "await f()", "export const oneSections = async () => await oneSections()"],
      ["one", "for await (const x of y) {}", "export const oneSections = async () => await oneSections()"],
      ["one", "f(async () => await g())", "export const oneSections = () => oneSections()"],
    ]
    const misnamed = []
    for (const [name, body, wanted] of functions) {
      const got = await functionOf(name, body)
      if (got !== wanted) {
        misnamed.push(`${name}, ${body}: ${got}`)
      }
    }
    check(
      "split-suite: a function is named after its first section, and is async only when it awaits",
      misnamed.length === 0,
      misnamed.join("\n")
    )

    // `--adopt` and `--check`, over a repository of the small suite.
    const scratch = fs.mkdtempSync(path.join(os.tmpdir(), "nish-split-suite-"))
    const repoAt = (name) => {
      const dir = path.join(scratch, name)
      fs.mkdirSync(path.join(dir, "tests"), { recursive: true })
      const git = (...args) => {
        const ran = spawnSync("git", args, { cwd: dir, encoding: "utf8" })
        if (ran.status !== 0) {
          throw new Error(`git ${args.join(" ")}: ${ran.stderr}${ran.stdout}`)
        }
        return ran.stdout.trim()
      }
      const write = (file, text) => fs.writeFileSync(path.join(dir, file), text)
      const commit = (message) => {
        git("add", "-A")
        git("commit", "-q", "-m", message)
        return git("rev-parse", "HEAD")
      }
      git("init", "-q", "-b", "main")
      git("config", "user.name", "T")
      git("config", "user.email", "t@example.com")
      git("config", "commit.gpgsign", "false")
      git("config", "core.hooksPath", ".git/hooks")
      return { dir, git, write, commit }
    }
    try {
      const { dir, git, write, commit } = repoAt("small")
      const options = { root: dir, areas: fixtureAreas, format: (_, text) => text }
      const writeSplit = ({ files }) => {
        fs.mkdirSync(path.join(dir, "tests/suite"), { recursive: true })
        for (const [name, text] of files) {
          write(name, text)
        }
      }
      write("tests/run.js", fixture)
      write("notes.txt", "one\n")
      const opened = commit("the suite")
      write("notes.txt", "two\n")
      const before = commit("more on main")
      writeSplit(whole)
      const unmoved = await splitDifferences({ ...options, commit: before })
      write("tests/suite/alpha.js", "")
      write("tests/suite/stray.js", "")
      fs.rmSync(path.join(dir, "tests/suite/beta.js"))
      const moved = await splitDifferences({ ...options, commit: before })
      check(
        "split-suite: a checkout differs from the split by the file edited, the one missing and the one too many",
        unmoved.length === 0 &&
          moved.sort().join() === "tests/suite/alpha.js,tests/suite/beta.js,tests/suite/stray.js",
        `${unmoved}\n${moved}`
      )
      fs.rmSync(path.join(dir, "tests/suite/stray.js"))
      writeSplit(whole)
      const splitCommit = commit("the split")
      write("notes.txt", "three\n")
      writeSplit({ files: [["tests/run.js", "// Later.\n"]] })
      const mixed = commit("the split's file and another")
      git("checkout", "-q", splitCommit)
      write("tests/suite/alpha.js", "// Later.\n")
      const later = commit("an edit of a split suite")
      git("checkout", "-q", before)
      write("tests/run.js", "// Later.\n")
      const edited = commit("an edit of the suite that is no split")
      git("checkout", "-q", before)
      writeSplit(whole)
      write("tests/suite/alpha.js", `${whole.files.get("tests/suite/alpha.js")}// By hand.\n`)
      write("tests/suite/stray.js", "")
      const byHand = commit("a split with an edit and a file of its own")
      git("checkout", "-q", before)
      writeSplit(whole)
      for (const name of ["tests/run.js", "tests/suite/beta.js"]) {
        fs.chmodSync(path.join(dir, name), 0o755)
      }
      const runnable = commit("a split that makes two of its files executable")

      const refusedAdoption = async (commitish) =>
        await refusalOf(adoptSplit({ ...options, splitCommit: commitish }))
      git("checkout", "-q", "main")
      const has = await refusedAdoption(splitCommit)
      git("checkout", "-q", "-b", "topic", opened)
      write("tests/run.js", branch)
      const dirty = await refusedAdoption(splitCommit)
      const topic = commit("a block of the branch's own")
      const more = await refusedAdoption(mixed)
      write("notes.txt", "mine\n")
      commit("a line main changed too")
      const conflict = await refusedAdoption(splitCommit)
      git("merge", "--abort")
      const isUntouched = git("status", "--porcelain") === "" && !fs.existsSync(path.join(dir, "tests/suite"))
      git("reset", "-q", "--hard", topic)
      git("merge", "-q", "-s", "ours", "--no-commit", splitCommit)
      const unfinished = await refusedAdoption(splitCommit)
      const isStillMerging =
        fs.existsSync(path.join(dir, ".git/MERGE_HEAD")) && git("rev-parse", "HEAD") === topic
      git("reset", "-q", "--hard", topic)
      check(
        "split-suite: adopting is refused over a merge that is not finished, which is left as it was",
        unfinished.startsWith("a merge is not finished here, so nothing was changed") && isStillMerging,
        unfinished
      )
      /** Whether the branch is at `sha` with nothing of the split on disk. */
      const isBackAt = (sha) =>
        git("rev-parse", "HEAD") === sha &&
        git("status", "--porcelain") === "" &&
        !fs.existsSync(path.join(dir, "tests/suite"))
      const notSplits = [
        [
          "an edit of tests/run.js",
          topic,
          edited,
          "in tests/suite/harness.js, tests/suite/alpha.js, tests/suite/beta.js, tests/run.js\n",
        ],
        [
          "a split with an edit by hand and a file of its own",
          topic,
          byHand,
          "in tests/suite/alpha.js, tests/suite/stray.js\n",
        ],
        [
          "a split that changes the mode of two files",
          topic,
          runnable,
          "in tests/suite/beta.js, tests/run.js\n",
        ],
        ["an edit after the split", opened, later, "in every file (its parent does not split: tests/run.js:"],
      ]
      const taken = []
      for (const [what, from, commitish, wanted] of notSplits) {
        git("reset", "-q", "--hard", from)
        const refusal = await refusedAdoption(commitish)
        if (
          !refusal.startsWith(
            `${commitish} is not what this copy of the script makes of tests/run.js at its parent`
          ) ||
          !refusal.includes(wanted) ||
          !refusal.endsWith(`The branch is back at ${from}.`) ||
          !isBackAt(from)
        ) {
          taken.push(`${what}: ${refusal || "adopted"}`)
        }
      }
      git("reset", "-q", "--hard", topic)
      check(
        `split-suite: adopting each of ${notSplits.length} commits that are not the split of their parent is refused, and the branch put back`,
        taken.length === 0,
        taken.join("\n")
      )
      // A branch with settings of its own is told that they may be the difference.
      const blame = "\nThis branch changes biome.json, which may be the whole difference"
      const unblamed = await refusedAdoption(byHand)
      write("biome.json", "{}\n")
      commit("the branch's own settings")
      const blamed = await refusedAdoption(byHand)
      git("reset", "-q", "--hard", topic)
      check(
        "split-suite: a refusal says when the branch's own Biome settings may be the cause",
        blamed.includes(blame) && !unblamed.includes(blame) && unblamed !== "",
        `${unblamed}\n${blamed}`
      )
      // The merge that ends an adoption fails, with the commit before the split merged already.
      git("merge", "-q", "--no-edit", before)
      const ready = git("rev-parse", "HEAD")
      const hook = path.join(dir, ".git/hooks/pre-merge-commit")
      fs.mkdirSync(path.dirname(hook), { recursive: true })
      fs.writeFileSync(hook, "#!/bin/sh\necho no merges >&2\nexit 1\n", { mode: 0o755 })
      const stopped = await refusedAdoption(splitCommit)
      fs.rmSync(hook)
      check(
        "split-suite: adopting puts the branch back when its last merge fails",
        stopped.includes("no merges") &&
          stopped.endsWith(`The branch is back at ${ready}.`) &&
          isBackAt(ready),
        stopped
      )
      check(
        "split-suite: adopting is refused over uncommitted work",
        dirty.startsWith("the working tree is not clean, so nothing was changed:\n M tests/run.js"),
        dirty
      )
      check(
        "split-suite: adopting a commit that changes any other file is refused",
        more === `${mixed} is not a split alone, and adopting it would drop its changes to notes.txt`,
        more
      )
      check(
        "split-suite: adopting a split the branch has is refused",
        has === `this branch has ${splitCommit} already`,
        has
      )
      check(
        "split-suite: adopting stops at a merge conflict with nothing split",
        conflict.startsWith(`merging ${before}, the commit before the split, stopped:\n`) &&
          conflict.includes("notes.txt") &&
          isUntouched,
        conflict
      )

      git("reset", "-q", "--hard", topic)
      fs.mkdirSync(path.join(dir, "tests/suite"))
      write("tests/suite/stray.js", "")
      commit("a file the split does not write")
      const said = await adoptSplit({ ...options, splitCommit })
      const merged = git("merge-base", splitCommit, "HEAD")
      const beta = fs.readFileSync(path.join(dir, "tests/suite/beta.js"), "utf8")
      check(
        "split-suite: an adopting branch has main's commits, its own block in its area's file, and nothing left to commit",
        merged === splitCommit &&
          beta.includes('check("late", true)') &&
          fs.readFileSync(path.join(dir, "notes.txt"), "utf8") === "two\n" &&
          !fs.existsSync(path.join(dir, "tests/suite/stray.js")) &&
          git("status", "--porcelain") === "" &&
          said.length === 3,
        `${merged}\n${said.join("\n")}`
      )

      // What reads the suite's source: a reader that is new here goes in
      // `readers` below, or is one whose answer cannot depend on line breaks:
      // the first five read the syntax tree or the files' names. (A key that
      // `keyProblems` cannot read off a broken line is one it reports missing.)
      const known = [
        "SUITE.files.map",
        "SUITE.statements.find",
        "dealProblems",
        "keyProblems",
        "memoProblems",
        "conditionsOf",
        "llByHand",
        "optimisedPrograms",
        "sectionWords",
        "unroutedCompiles",
      ]
      const ts = require("typescript")
      const uses = []
      const findUses = (node) => {
        if (ts.isIfStatement(node) && node.expression.getText() === 'selects("split-suite")') {
          return
        }
        if (ts.isIdentifier(node) && node.text === "SUITE" && node.parent.name !== node) {
          const { parent: read } = node
          uses.push(
            ts.isCallExpression(read.parent) ? read.parent.expression.getText() : read.parent.getText()
          )
        }
        ts.forEachChild(node, findUses)
      }
      SUITE.statements.forEach(findUses)
      const readBy = [...new Set(uses)].sort()
      check(
        "split-suite: every check that reads the suite's source is known to read it wherever its lines break",
        readBy.join() === known.toSorted().join(),
        readBy.join("\n")
      )

      // This file itself, until it is split.
      if (!fs.existsSync(path.join(root, "tests", "suite"))) {
        const real = repoAt("real")
        const script = (...args) =>
          spawnSync(process.execPath, [path.join(root, "scripts/split-suite.mjs"), ...args], {
            cwd: real.dir,
            encoding: "utf8",
          })
        for (const name of ["package.json", "biome.json", "biome-plugins", "tests/run.js"]) {
          fs.cpSync(path.join(root, name), path.join(real.dir, name), { recursive: true })
        }
        fs.symlinkSync(path.join(root, "node_modules"), path.join(real.dir, "node_modules"))
        real.write(".gitignore", "node_modules\n")
        const unsplit = real.commit("the suite")
        real.git("update-ref", "refs/remotes/origin/main", unsplit)
        const usage = script("--chekc")
        check(
          "split-suite: a flag it does not have is an error",
          usage.status === 1 && usage.stderr.startsWith("split-suite: usage: "),
          usage.stderr
        )
        const early = script("--check")
        check(
          "split-suite: --check fails over a checkout that is not split",
          early.status === 1 && early.stderr.includes("not what the split of tests/run.js at"),
          early.stderr
        )
        const written = script()
        check(
          "split-suite: this file splits, with every block in the table and no name in it stale",
          written.status === 0,
          written.stderr
        )
        // With no split there is nothing to read, and the check above says why.
        if (written.status === 0) {
          const same = script("--check")
          check("split-suite: --check passes over what the script wrote", same.status === 0, same.stderr)

          const split = suiteSource(real.dir)
          const { files, statements: parts } = split
          const { early: beforeStop, late } = dealProblems(parts)
          const problems = [...beforeStop, ...late, ...memoProblems(parts)]
          check(
            "split-suite: the split suite is dealt and opens its memo as this file does",
            problems.length === 0,
            problems.join("\n")
          )

          const compiles = unroutedCompiles(files)
          check(
            "split-suite: the split suite's compiles say which panic scope they are under",
            compiles.unrouted.length === 0,
            compiles.unrouted.join("\n")
          )

          // A check that reads the suite's source passes over what it does not
          // find, so each must find in the split files what it finds here,
          // wherever Biome breaks their lines.
          const readers = {
            llByHand: (suite) => llByHand(suite.files).map(({ call }) => call),
            unroutedCompiles: (suite) => unroutedCompiles(suite.files).calls,
            sectionWords: (suite) => sectionWords(suite.statements),
            optimisedPrograms: (suite) => optimisedPrograms(suite.statements),
            conditionsOf: (suite) => conditionsOf(suite.statements, "DELEGATE_BENCH_TIMING"),
            listingsIn: (suite) =>
              suite.files.flatMap(({ text }) => listingsIn(lessComments(text)).map(({ shown }) => shown)),
          }
          const lost = Object.entries(readers).flatMap(([name, collect]) => {
            const [here, there] = [SUITE, split].map((suite) => collect(suite).map(onOneLine).sort())
            const missing = here.filter((one) => !there.includes(one))
            return here.length > 0 && here.join("\n") === there.join("\n")
              ? []
              : [
                  `${name}: ${here.length} here, ${there.length} in the split; not there: ${missing.join(" | ")}`,
                ]
          })
          check(
            `split-suite: each of ${Object.keys(readers).length} readers of the suite's source finds in the split what it finds in this file`,
            lost.length === 0,
            lost.join("\n")
          )

          // The text of a statement of the split with the paths the script moved up
          // moved back. A path in a comment or a string starts no node: the script
          // leaves those as they are.
          const movedUp =
            /\b(?:(path\.join\(import\.meta\.dirname, "\.\.", "run\.js"\))|(path\.dirname\(import\.meta\.dirname\))|(path\.(?:join|resolve)\(\s*import\.meta\.dirname), "\.\."|((?:import|import\.meta\.resolve|require|require\.resolve|URL)\(\s*")\.\.\/(\.\.\/)?)/g
          const movedBack = (node) => {
            const from = node.getStart()
            const starts = new Set()
            const visit = (inner) => {
              starts.add(inner.getStart() - from)
              ts.forEachChild(inner, visit)
            }
            visit(node)
            return node.getText().replace(movedUp, (text, file, dirname, joined, specifier, up, at) => {
              if (!starts.has(at)) {
                return text
              }
              if (specifier !== undefined) {
                return `${specifier}${up ?? "./"}`
              }
              return joined ?? (file === undefined ? "import.meta.dirname" : "import.meta.filename")
            })
          }
          // Biome respells the quotes, the parentheses, the braces, the commas,
          // a global that `Number` has too, and a `.length` it reads as a condition.
          // What is left of a statement is all of its text.
          const spelled = (text) =>
            text
              .replace(/[\s(){}'"`,;\\]/g, "")
              .replace(/\.length>0/g, ".length")
              .replace(/Number\.POSITIVE_INFINITY/g, "Infinity")
              .replace(/Number\.(NaN|parseInt|parseFloat)/g, "$1")
          const isDeclared = (node) =>
            ts.isVariableStatement(node) || ts.isFunctionDeclaration(node) || ts.isClassDeclaration(node)
          const blocksOf = (statements, textOf) =>
            statements
              .filter((node) => !isDeclared(node) && !ts.isImportDeclaration(node))
              .map((node) => spelled(textOf(node)))
          const declaredIn = (statements, textOf) =>
            statements
              .filter(isDeclared)
              .map((node) => spelled(textOf(node)).replace(/^export/, ""))
              .sort()
          const [was, is] = [blocksOf(SUITE.statements, (node) => node.getText()), blocksOf(parts, movedBack)]
          // The first text of the two that differs, from a little before where it does.
          const apart = (wanted, got) => {
            const at = wanted.findIndex((text, index) => text !== got[index])
            const [a = "", b = ""] = [wanted[at], got[at]]
            const from = Math.max(0, [...a].findIndex((c, index) => c !== b[index]) - 60)
            return `${wanted.length} and ${got.length}; ${at}:\n${a.slice(from, from + 200)}\nis:\n${b.slice(from, from + 200)}`
          }
          check(
            "split-suite: the split suite has this file's blocks in its order, each with all of its text",
            was.join("\n") === is.join("\n"),
            apart(was, is)
          )
          const [had, holds] = [
            declaredIn(SUITE.statements, (node) => node.getText()),
            declaredIn(parts, movedBack),
          ]
          check(
            "split-suite: the split suite has each of this file's declarations once, with all of its text",
            had.join("\n") === holds.join("\n"),
            apart(had, holds)
          )

          const biome = (...args) =>
            spawnSync(path.join(root, "node_modules/.bin/biome"), [...args, "tests"], {
              cwd: real.dir,
              encoding: "utf8",
            })
          const linted = biome("check", "--diagnostic-level=error")
          check(
            "split-suite: npm run lint has nothing to say about the split files",
            linted.status === 0,
            linted.stderr
          )
          const undeclared = biome("lint", "--only=correctness/noUndeclaredVariables")
          check(
            "split-suite: no split file reads a name it neither declares nor imports",
            undeclared.status === 0,
            undeclared.stderr
          )

          real.commit("the split")
          real.git("checkout", "-q", "-b", "topic", unsplit)
          const summary = "\nif (SHARD > 1) {"
          const own = SUITE.text.replace(
            summary,
            () => `\nif (selects("adopted-probe")) {\n  check("adopted-probe", true)\n}\n${summary}`
          )
          real.write("tests/run.js", own)
          real.commit("a section of the branch's own")
          const brought = script("--adopt", "main")
          check(
            "split-suite: --adopt brings a branch of this file up to the split, and prints where its new section went",
            brought.status === 0 &&
              brought.stdout.includes('the table names no area for the block "adopted-probe"; it goes to ') &&
              brought.stdout.endsWith("tests/run.js is split, and main is merged\n"),
            brought.stdout + brought.stderr
          )
        }
      }
    } finally {
      fs.rmSync(scratch, { recursive: true, force: true })
    }
  }

  // tests/link-results.js: a pull request's `test` shard replays a link
  // program whose every input matches a run in which all its checks passed.
  // A replay that should have been a build is a check that did not run, so
  // each input the key covers is moved here, alone, in a checkout in
  // miniature, and must make a miss; what is never kept is pinned, with
  // ci.yml's restore and save and scripts/shard-costs.mjs's refusal.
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
    put("tests/run.js", 'import { pool } from "./pool.js"\n')
    put("tests/pool.js", "export const pool = 1\n")
    // A library of generics, which writes no `.ll` of its own.
    put("std/collections.ts", "export const a = 1\n")
    put("std/text.ts", "export const t = 1\n")
    put("runtime/runtime.c", "int x;\n")
    put("scripts/build.sh", "#!/bin/sh\n")
    put("package.json", "{}\n")
    put("nish-capabilities.lock.json", "{}\n")
    put("README.md", "read me\n")
    put("tests/json-suite/cases.txt", "1\n")
    put(
      "tests/link/prog/main.ts",
      'import { x } from "../lib/x"\n// std/elsewhere.ts in prose is not a read\nexport const main = (): void => {}\n'
    )
    put("tests/link/lib/x.ts", "export const x = 1\n")
    put("tests/link/other/main.ts", "export const main = (): void => {}\n")
    put("nish", "compiler one")
    put("out/main.ll", `source_filename = "${at("tests/link/prog/main.ts")}"\n`)
    put("out/x.ll", `source_filename = "${at("tests/link/lib/x.ts")}"\n`)
    put("out/text.ll", `source_filename = "${at("std/text.ts")}"\n`)
    const outDir = at("out")
    const nish = at("nish")
    const argv = ["--seed", "build/seed/bin/nish", "--shard", "3/9", "--link-results", "r.json"]
    const machine = "clang 18.1.3\nnode v26.13.1 linux x64"
    const key = (over = {}) => lr.baseKey({ nish, argv, env: {}, machine, top, ...over })
    const results = path.join(scratch, "results.json")
    let clock = 1_000_000_000
    const now = () => clock
    const passing = {
      steps: [
        { kind: "check", label: "link/prog: compiles and links", ok: true },
        { kind: "check", label: "link/prog: exits with 0", ok: true },
      ],
      irDelegated: false,
    }
    const open = (fileBase = key(), never = []) =>
      lr.openLinkResults({ file: results, base: fileBase, never, now, top })
    const write = (record = passing, name = "prog", dir = outDir) => {
      const c = open()
      const why = c.keep(name, record, dir)
      c.save()
      return why
    }
    const read = (fileBase = key()) => {
      const c = open(fileBase)
      const hit = c.lookup("prog")
      c.save()
      return hit
    }
    const kept = write()
    const replay = read()
    check(
      "link-results: a passing program is kept and replays the same checks under its key",
      kept === null &&
        replay !== null &&
        JSON.stringify(replay.steps) === JSON.stringify(passing.steps) &&
        typeof replay.replayed === "string" &&
        replay.replayed.length === 12,
      JSON.stringify({ kept, replay })
    )

    // The run's inputs: each file the base key holds, edited alone, is a new
    // base key, and so are the machine, a variable a run reads and a flag; the
    // flags that only place work, a variable no run reads and a file no
    // program reads are not.
    const base = key()
    const edited = (rel) => {
      const before = fs.readFileSync(at(rel))
      fs.appendFileSync(at(rel), "\n// moved\n")
      const moved = key()
      fs.writeFileSync(at(rel), before)
      return moved
    }
    const baseFiles = [
      "nish",
      "tests/run.js",
      "tests/pool.js",
      "std/collections.ts",
      "runtime/runtime.c",
      "scripts/build.sh",
      "package.json",
      "nish-capabilities.lock.json",
    ]
    const moves = {
      ...Object.fromEntries(baseFiles.map((f) => [f, edited(f)])),
      "the machine": key({ machine: `${machine}\nclang 19` }),
      "a NISH_ variable": key({ env: { NISH_SHA256: "soft" } }),
      HOME: key({ env: { HOME: "/root" } }),
      TZ: key({ env: { TZ: "UTC" } }),
      "a flag": key({ argv: [...argv, "--delegate-ir-checks"] }),
    }
    const stays = {
      "another shard and file": key({ argv: ["--seed", "x", "--shard", "1/9", "--link-results", "y"] }),
      "another width": key({ argv: [...argv, "--jobs", "2"] }),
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
      "link-results: every file the base key holds, the machine, HOME, TZ, a NISH_ variable and a flag each move it alone; --shard, --jobs, --seed, --link-results, a run id and README.md do not",
      stayed.length === 0 &&
        movedAnyway.length === 0 &&
        lr.ENV_KEYS.includes("PATH") &&
        lr.TOOLS.includes("openssl"),
      `did not move: ${stayed.join(", ") || "none"}; moved: ${movedAnyway.join(", ") || "none"}`
    )

    // The program's inputs and its age: an edit to its directory or a
    // directory it imports, a file added to either, and a week since the run
    // that built it each miss, and a replay does not renew that week.
    write()
    const program = {}
    const touch = (rel, label, undo) => {
      fs.appendFileSync(at(rel), "\n")
      program[label] = read()
      undo()
      write()
    }
    const restoreTo = (rel, text) => () => fs.writeFileSync(at(rel), text)
    touch(
      "tests/link/lib/x.ts",
      "the imported directory",
      restoreTo("tests/link/lib/x.ts", "export const x = 1\n")
    )
    const mainText = fs.readFileSync(at("tests/link/prog/main.ts"), "utf8")
    touch("tests/link/prog/main.ts", "its own directory", restoreTo("tests/link/prog/main.ts", mainText))
    put("tests/link/prog/extra.txt", "")
    program["a file added to its directory"] = read()
    fs.rmSync(at("tests/link/prog/extra.txt"))
    write()
    const unrelated = (() => {
      fs.appendFileSync(at("tests/link/other/main.ts"), "\n")
      return read()
    })()
    const built = clock
    clock = built + lr.MAX_AGE_MS - 1
    const lateButYoung = read()
    clock = built + lr.MAX_AGE_MS + 1
    const tooOld = read()
    clock = built
    const missed = Object.entries(program)
      .filter(([, hit]) => hit !== null)
      .map(([n]) => n)
    check(
      "link-results: an edit to the program's or an imported directory, a file added to it and a week's age each miss, another program's edit does not, and a replay does not renew the week",
      missed.length === 0 && unrelated !== null && lateButYoung !== null && tooOld === null,
      JSON.stringify({
        replayedAnyway: missed,
        unrelated: unrelated !== null,
        lateButYoung: lateButYoung !== null,
        tooOld,
      })
    )

    // What is never kept: each case alone, against a program that is kept.
    const keepWhy = (record, dir = outDir, never = [], name = "prog") =>
      lr.openLinkResults({ file: results, base: key(), never, now, top }).keep(name, record, dir)
    // Another program, compiled from its own main.ts alone.
    const program2 = (name, main, extra = {}) => {
      put(`tests/link/${name}/main.ts`, main)
      for (const [f, text] of Object.entries(extra)) {
        put(`tests/link/${name}/${f}`, text)
      }
      put(`out-${name}/main.ll`, `source_filename = "${at(`tests/link/${name}/main.ts`)}"\n`)
      return keepWhy(passing, at(`out-${name}`), [], name)
    }
    put("noll/readme.txt", "")
    put("outside/main.ll", 'source_filename = "/nonexistent/elsewhere.ts"\n')
    put("unkeyed/main.ll", `source_filename = "${at("README.md")}"\n`)
    const refusals = {
      "a failed check": keepWhy({
        steps: [...passing.steps, { kind: "check", label: "x", ok: false, detail: "no" }],
      }),
      "a log line": keepWhy({ steps: [...passing.steps, { kind: "log", text: "WROTE link/prog/main.ll" }] }),
      "no check": keepWhy({ steps: [] }),
      "a program a later section reads": keepWhy(passing, outDir, ["prog"]),
      "no module": keepWhy(passing, at("noll")),
      "a source outside the checkout": keepWhy(passing, at("outside")),
      "a source no key holds": keepWhy(passing, at("unkeyed")),
      "an import outside tests/link and std/": program2("imp", 'import { r } from "../../../README.md"\n'),
      "a quoted repository path": program2("quoted", 'const f = "tests/json-suite/cases.txt"\n'),
      "a template literal": program2("tmpl", "const f = `tests/json-suite/${name}`\n"),
      "a relative path": program2("rel", 'const f = "../../../README.md"\n'),
      "a root-level file": program2("root", "const f = 'README.md'\n"),
      "a word of args": program2("args", "export const main = (): void => {}\n", {
        args: "--read tests/json-suite/cases.txt\n",
      }),
    }
    const accepted = Object.entries(refusals)
      .filter(([, why]) => typeof why !== "string" || why === "")
      .map(([n]) => n)
    const admits = {
      "a path the base key holds": program2("std", 'const f = "std/text.ts"\n'),
      "its own file": program2("own", 'const f = "./data.txt"\n', { "data.txt": "" }),
    }
    const refusedWrongly = Object.entries(admits)
      .filter(([, why]) => why !== null)
      .map(([n, why]) => `${n}: ${why}`)
    write()
    const neverReplayed = open(key(), ["prog"]).lookup("prog")
    check(
      "link-results: a failed check, a log line, no check, a read-later program, no module, a source outside the checkout or in no key, an import that leaves tests/link and std/, and a quoted, templated, relative, root-level or args path are never kept, nor a read-later program replayed",
      accepted.length === 0 && refusedWrongly.length === 0 && neverReplayed === null,
      `kept anyway: ${accepted.join(", ") || "none"}\nrefused wrongly: ${refusedWrongly.join("; ") || "none"}\n${JSON.stringify(refusals)}`
    )
    // An unreadable file or one of another format replays nothing.
    fs.writeFileSync(results, "{not json")
    const garbled = read()
    fs.writeFileSync(results, JSON.stringify({ format: "link-results 1", entries: {} }))
    const older = read()
    check(
      "link-results: an unreadable file or one of another format replays nothing",
      garbled === null && older === null,
      JSON.stringify({ garbled, older })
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
      "link-results-2-${{ runner.os }}-${{ runner.arch }}-shard${{ matrix.shard }}-${{ github.run_id }}-${{ github.run_attempt }}"
    check(
      "ci.yml: the `test` job restores the link programs' results on a pull request alone, by its shard's prefix, hands the suite its shard's file, and saves it under the same key on a pull request alone",
      restore.includes(
        "\n        if: github.event_name == 'pull_request' && fromJSON(needs.scope.outputs.plan)[format('s{0}', matrix.shard)].args != ''\n"
      ) &&
        cacheKey(restore) === shardKey &&
        cacheKey(save) === shardKey &&
        prefix === "link-results-2-${{ runner.os }}-${{ runner.arch }}-shard${{ matrix.shard }}-" &&
        /--link-results "build\/cache\/link-results\/shard-\$SHARD\.json"/.test(suite) &&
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
      const { reads, line } = sectionReads.traceReader()
      lines.forEach(line)
      const shown = ({ files, lists }) =>
        [...files, ...[...lists].map((listed) => `${listed}/`)].sort().join(" ")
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
    const row = (files, lists = []) =>
      JSON.stringify(
        sectionReads.rowOf(
          {
            files: new Set(files.map((f) => `/r/${f}`)),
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
          "runtime/page-gfx-input.mjs",
          "runtime/page-gfx-mesh.mjs",
          "runtime/page-gfx-sprite.mjs",
          // runtime/page-gfx.mjs imports the socket pump, and
          // tests/gfx/checks/socket.js mutates the page around it.
          "tests/gfx/checks/socket.js",
          "tests/gfx/start-socket.mjs",
          "runtime/page-socket.mjs",
          "runtime/page-datagram.mjs",
          "runtime/page-fetch.mjs",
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
          // tests/gfx/checks/bench.js builds and runs WP89 S9's benches, the
          // idle one with its Xlib driver.
          "tests/gfx/checks/bench.js",
          "tests/allow-panics.js",
          "bench/gfx-sprites/main.ts",
          "bench/gfx-idle/main.ts",
          "tests/gfx/idle-x11.c",
          // tests/gfx/checks/ui.js builds both of examples/ui on both backends,
          // and mutants of the runner's own text.
          "tests/gfx/checks/ui.js",
          "std/ui/app.ts",
          "examples/ui/todos.ts",
          "examples/ui/hud.ts",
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
          "runtime/page-gfx-input.mjs",
          "runtime/page-gfx-mesh.mjs",
          "runtime/page-gfx-sprite.mjs",
          // runtime/page-gfx.mjs imports the socket pump, and
          // tests/gfx/checks/socket.js mutates the page around it.
          "tests/gfx/checks/socket.js",
          "tests/gfx/start-socket.mjs",
          "runtime/page-socket.mjs",
          "runtime/page-datagram.mjs",
          "runtime/page-fetch.mjs",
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
          // tests/gfx/checks/bench.js builds and runs WP89 S9's benches, the
          // idle one with its Xlib driver.
          "tests/gfx/checks/bench.js",
          "tests/allow-panics.js",
          "bench/gfx-sprites/main.ts",
          "bench/gfx-idle/main.ts",
          "tests/gfx/idle-x11.c",
          // tests/gfx/checks/ui.js builds both of examples/ui on both backends,
          // and mutants of the runner's own text.
          "tests/gfx/checks/ui.js",
          "std/ui/app.ts",
          "examples/ui/todos.ts",
          "examples/ui/hud.ts",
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

    // A lane whose job runs tests/run.js reads all of tests/ but tests/ci-scope:
    // a section can open any fixture there, and #1746's second review found a
    // hand-picked list missing tests/runtime/range-test.c.
    const testsFiles = filesUnder("tests").filter((f) => !f.startsWith("tests/ci-scope/"))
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
      "ci-scope: every lane whose job runs tests/run.js turns on for any file under tests/ but tests/ci-scope",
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
      if (lane !== "" && ciScope.delegateFlags(others).split(" ").includes(flag)) {
        throw new Error(`${flag} is passed while the ${lane} lane is off`)
      }
      return (
        testJob.includes(flag) ||
        (testJob.includes(passed) &&
          ciScope
            .delegateFlags({ [lane]: true })
            .split(" ")
            .includes(flag))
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
              laneJob(testJob, "needs.scope.outputs.shards != '[]'") &&
              ciScope.decide({
                event: "workflow_dispatch",
                files: [{ path: ciScope.SUITE_UNREAD[0].replace("**", "x.md"), status: "modified" }],
              }).suite.everything !== null &&
              testStep !== "" &&
              !/^ {8}continue-on-error:/m.test(testStep) &&
              [...testStep.matchAll(/^ {8}if: (.*)$/gm)].map((m) => m[1]).join() ===
                "fromJSON(needs.scope.outputs.plan)[format('s{0}', matrix.shard)].args != ''" &&
              honoured.includes('process.env.GITHUB_EVENT_NAME === "pull_request"'))),
        `Test step:\n${testStep || "(not found)"}`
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
    // Nish, runs per release rather than per push: on the Release PR, and in
    // the run release.yml makes of this workflow at the tag, which its
    // `release` job needs. On the Release PR that is the run release-lock.yml
    // dispatches at `release/next` once it is approved.
    // The per-push proof of the runner is the `nishRunner` section above.
    const runnerIf = /^ {4}if: (.*)$/m.exec(ciJob(ciYmlText, "runner"))?.[1] ?? ""
    const releaseYml = fs.readFileSync(path.join(root, ".github", "workflows", "release.yml"), "utf8")
    check(
      "ci.yml: the `runner` job runs on the release tag and the Release PR, and release.yml still calls ci.yml",
      runnerIf ===
        "github.ref_type == 'tag' || github.head_ref == 'release/next' || github.ref == 'refs/heads/release/next'" &&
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
    // reads. The reads come from the job's own text: each script its steps name
    // and what that script runs, build.mjs's imports, and each path build.mjs
    // joins to the root (a directory counts whole). The compiler's two config
    // files and the lock are named here, because it finds them by itself.
    const playgroundYml = fs.readFileSync(path.join(root, ".github", "workflows", "playground.yml"), "utf8")
    const playgroundPaths = ciScope.workflowPaths(playgroundYml)
    const siteJob = ciJob(playgroundYml, "build")
    const siteScripts = [
      ...siteJob.matchAll(/^ {8,}(?:run: )?(?:bash|node|\.) ([\w./-]+\.(?:sh|mjs))/gm),
    ].map((m) => m[1])
    const siteActions = [...siteJob.matchAll(/uses: \.\/(\.github\/actions\/[\w-]+)$/gm)].map((m) => m[1])
    const siteBuild = fs.readFileSync(path.join(root, "playground", "build.mjs"), "utf8")
    const siteJoins = [...siteBuild.matchAll(/join\(root, ((?:"[^"]+"(?:, )?)+)/g)]
      .map((m) => [...m[1].matchAll(/"([^"]+)"/g)].map((part) => part[1]).join("/"))
      .filter((f) => f !== "build" && !f.startsWith("build/"))
    const siteReads = [
      ".github/workflows/playground.yml",
      ...siteScripts,
      ...siteActions.flatMap((dir) => filesUnder(dir)),
      ".github/apt-mirror.sh",
      "install.sh",
      ...["build.mjs", "page/main.mjs", "worker/build.mjs", "worker/run.mjs"].flatMap((f) => [
        ...importsOf(`playground/${f}`),
      ]),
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
        siteActions.length > 0 &&
        ["scripts/build.sh", "src/compile.ts", "std"].every((f) => siteJoins.includes(f)) &&
        ["web/wasi.mjs", "examples/gfx/demos/headers.mjs"].every((f) => siteReads.includes(f)) &&
        siteMisses.length === 0,
      playgroundPaths === null
        ? "playground.yml has no pull_request `paths:` list this check can read"
        : `missing: ${siteMisses.join(", ") || "none"}; scripts ${siteScripts.join(", ")}; joins ${siteJoins.join(", ")}`
    )

    // The Cloudflare token (SC-36 in docs/security/supply-chain.md) reaches one
    // step: the deploy job's last, after wrangler is installed without scripts.
    // `deploy` is an input no pull request can set, and the job's `if:` refuses
    // a pull request besides.
    const uncommented = (text) => text.replace(/^\s*#.*$/gm, "")
    const siteYml = uncommented(playgroundYml)
    const siteDeploy = ciJob(playgroundYml, "deploy")
    const deploySteps = stepsOf(siteDeploy)
    const lastStep = deploySteps.at(-1) ?? ""
    const tokenUses = (siteYml.match(/\bsecrets\b(?!:)/g) ?? []).length
    /** A step's `run: |` script, its YAML indent off. A step without one reads as `exit 0`, which fails its check. */
    const runScriptOf = (step) =>
      /^ {8}run: \|\n((?: {10}.*\n?|\n)+)/m.exec(step)?.[1].replace(/^ {10}/gm, "") ?? "exit 0"
    check(
      "playground.yml: only the last step of `deploy` sees the Cloudflare secrets, and no pull request runs it",
      /^ {4}if: \$\{\{ inputs\.deploy && github\.event_name != 'pull_request' \}\}$/m.test(siteDeploy) &&
        tokenUses === 2 &&
        /^ {10}CLOUDFLARE_API_TOKEN: \$\{\{ secrets\.CLOUDFLARE_API_TOKEN \}\}$/m.test(lastStep) &&
        /^ {10}CLOUDFLARE_ACCOUNT_ID: \$\{\{ secrets\.CLOUDFLARE_ACCOUNT_ID \}\}$/m.test(lastStep) &&
        /wrangler\.js pages deploy /.test(lastStep) &&
        !/wrangler(?:\.js)? pages deploy /.test(siteYml.replace(lastStep, "")) &&
        deploySteps.some((s) => /^ {8}run: npm ci --ignore-scripts --prefix playground\/deploy$/m.test(s)) &&
        !/npx|npm (?:i|install|exec)\b/.test(siteYml),
      `secrets named ${tokenUses} times; the last deploy step:\n${lastStep}`
    )

    // What the token's job runs is wrangler and nothing of the checkout: it
    // fetches playground/deploy/ alone, uses GitHub's own actions, and its two
    // commands are the install and the deploy.
    const deployCheckout = deploySteps.filter((s) => /uses: actions\/checkout@/.test(s))
    const deployUses = [...siteDeploy.matchAll(/\buses: (\S+)/g)].map((m) => m[1])
    check(
      "playground.yml: `deploy` checks out playground/deploy/ alone and runs none of the checkout's code",
      deployCheckout.length === 1 &&
        /^ {10}sparse-checkout: \/playground\/deploy\/$/m.test(deployCheckout[0]) &&
        /^ {10}sparse-checkout-cone-mode: false$/m.test(deployCheckout[0]) &&
        /^ {10}persist-credentials: false$/m.test(deployCheckout[0]) &&
        deployUses.length > 0 &&
        deployUses.every((u) =>
          /^actions\/(?:checkout|setup-node|download-artifact)@[0-9a-f]{40}$/.test(u)
        ) &&
        (siteDeploy.match(/\brun:/g) ?? []).length === 2 &&
        (runScriptOf(lastStep).match(/\b(?:node|npm|bash|sh|source) .*/g) ?? []).join("\n") ===
          'node node_modules/wrangler/bin/wrangler.js pages deploy "$RUNNER_TEMP/dist" \\',
      `uses ${deployUses.join(", ")}; its checkout:\n${deployCheckout.join("\n")}`
    )

    // What is deployed comes from main or a release's tag, and from no cache
    // another run saved (SC-30 in docs/security/supply-chain.md).
    const siteSteps = stepsOf(siteJob)
    const refStep = siteSteps[0] ?? ""
    const refScript = runScriptOf(refStep)
    const refused = spawnSync("bash", ["-e", "-c", refScript], {
      encoding: "utf8",
      env: { PATH: process.env.PATH, GITHUB_REF: "refs/heads/topic" },
    })
    const aptSteps = siteSteps.filter((s) => /uses: \.\/\.github\/actions\/apt-install$/m.test(s))
    check(
      "playground.yml: a deploy is refused unless it is from main or a v* tag, and its build restores no cache",
      refStep.includes(
        "if: ${{ inputs.deploy && github.ref != 'refs/heads/main' && !startsWith(github.ref, 'refs/tags/v') }}"
      ) &&
        refused.status === 1 &&
        /^::error::refs\/heads\/topic /m.test(refused.stdout) &&
        /^ {4}needs: build$/m.test(siteDeploy) &&
        !/continue-on-error/.test(siteYml) &&
        aptSteps.length > 0 &&
        aptSteps.every((s) => /^ {10}cache: \$\{\{ inputs\.deploy && 'false' \|\| 'true' \}\}$/m.test(s)) &&
        !/actions\/cache|^ {10}cache: (?!\$\{\{ inputs\.deploy)/m.test(siteYml),
      `exit ${refused.status}: ${refused.stdout}${refused.stderr}; the steps:\n${refStep}\n${aptSteps.join("\n")}`
    )

    // The step names each missing secret and fails before wrangler starts. Run
    // here with a `wrangler` that records that it was reached.
    const deployScript = runScriptOf(lastStep)
    const deployDir = fs.mkdtempSync(path.join(os.tmpdir(), "nish-playground-deploy-"))
    const wranglerBin = path.join(deployDir, "node_modules", "wrangler", "bin")
    fs.mkdirSync(wranglerBin, { recursive: true })
    fs.writeFileSync(
      path.join(wranglerBin, "wrangler.js"),
      'console.log("wrangler", ...process.argv.slice(2))\n'
    )
    const runDeploy = (secrets) =>
      spawnSync("bash", ["-e", "-c", deployScript], {
        cwd: deployDir,
        encoding: "utf8",
        env: {
          PATH: process.env.PATH,
          RUNNER_TEMP: "/tmp/r",
          GITHUB_SHA: "abc",
          GITHUB_REF_NAME: "v1",
          ...secrets,
        },
      })
    const without = runDeploy({ CLOUDFLARE_API_TOKEN: "", CLOUDFLARE_ACCOUNT_ID: "" })
    const half = runDeploy({ CLOUDFLARE_API_TOKEN: "t", CLOUDFLARE_ACCOUNT_ID: "" })
    const both = runDeploy({ CLOUDFLARE_API_TOKEN: "t", CLOUDFLARE_ACCOUNT_ID: "a" })
    fs.rmSync(deployDir, { recursive: true, force: true })
    check(
      "playground.yml: the deploy step fails naming each secret that is not set, before wrangler runs",
      without.status === 1 &&
        /::error::.*CLOUDFLARE_API_TOKEN is not set/.test(without.stdout) &&
        /::error::.*CLOUDFLARE_ACCOUNT_ID is not set/.test(without.stdout) &&
        !/^wrangler /m.test(without.stdout) &&
        half.status === 1 &&
        !/CLOUDFLARE_API_TOKEN is not set/.test(half.stdout) &&
        !/^wrangler /m.test(half.stdout) &&
        both.status === 0 &&
        /^wrangler pages deploy \/tmp\/r\/dist --project-name \S+ --branch main /m.test(both.stdout),
      [without, half, both].map((r) => `exit ${r.status}: ${r.stdout}${r.stderr}`).join("\n")
    )

    // release.yml deploys beside `npm`: once `release` has published, with both
    // secrets passed by name, and with no job waiting on the deploy.
    const sitePublish = ciJob(releaseYml, "playground")
    const waiters = [...uncommented(releaseYml).matchAll(/^ {4}needs: (.*)$/gm)].filter((m) =>
      /\bplayground\b/.test(m[1])
    )
    check(
      "release.yml: `playground` deploys after `release`, passes its two secrets by name, and nothing waits on it",
      /^ {4}needs: \[release\]$/m.test(sitePublish) &&
        /^ {4}if: \$\{\{ !cancelled\(\) && needs\.release\.result == 'success' \}\}$/m.test(sitePublish) &&
        /^ {4}uses: \.\/\.github\/workflows\/playground\.yml$/m.test(sitePublish) &&
        /^ {6}deploy: true$/m.test(sitePublish) &&
        (sitePublish.match(/\$\{\{ secrets\./g) ?? []).length === 2 &&
        /^ {6}CLOUDFLARE_API_TOKEN: \$\{\{ secrets\.CLOUDFLARE_API_TOKEN \}\}$/m.test(sitePublish) &&
        /^ {6}CLOUDFLARE_ACCOUNT_ID: \$\{\{ secrets\.CLOUDFLARE_ACCOUNT_ID \}\}$/m.test(sitePublish) &&
        !/secrets: inherit/.test(uncommented(releaseYml)) &&
        waiters.length === 0,
      `${waiters.length} jobs need it; the job:\n${sitePublish}`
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
    // tag's run would: every lane (the ci-scope checks) and `runner` (its `if:`,
    // pinned above). That holds only while nothing else in ci.yml reads the ref
    // or the event, so a new read has to be weighed here before it lands.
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
      (l) =>
        l ===
        "if: github.ref_type == 'tag' || github.head_ref == 'release/next' || github.ref == 'refs/heads/release/next'",
      (l) => l.startsWith("[\"runtime-net\"${{ !(github.ref_type == 'tag'"), // the gate's expected skips
      // the gate's name, which a pull request's run on release/next does not get
      (l) =>
        l ===
        "name: ${{ github.event_name == 'pull_request' && github.head_ref == 'release/next' && github.event.pull_request.head.repo.full_name == github.repository && 'ci-gate (not the locked release)' || 'ci-gate' }}",
      (l) => l === "if: always() && github.event_name == 'workflow_dispatch'", // the dispatch status
      (l) => l === "PR_NUMBER: ${{ github.event.pull_request.number }}",
      (l) => l === "PR_LABELS: ${{ toJSON(github.event.pull_request.labels.*.name) }}",
      // Whose receipt counts, which a run that is no pull request's never asks.
      (l) => l === "HEAD_SHA: ${{ github.event.pull_request.head.sha }}",
      (l) => l === "HEAD_REPO: ${{ github.event.pull_request.head.repo.full_name }}",
      (l) => l === "PR_AUTHOR: ${{ github.event.pull_request.user.login }}",
      // The link programs' results are restored on a pull request alone, so a
      // dispatched run builds every program, as the tag's would.
      (l) =>
        l ===
        "if: github.event_name == 'pull_request' && fromJSON(needs.scope.outputs.plan)[format('s{0}', matrix.shard)].args != ''",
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
    ]
    const unknownRefReads = refReads.filter((l) => !knownRefReads.some((known) => known(l)))
    check(
      "ci.yml: only the concurrency group, the `runner` job, the gate, the dispatch status, the scope job, the link results' restore and the instruction-count base read the ref or event",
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
    const steps = ciJob(ciYmlText, "test")
      .split(/\n {6}- /)
      .slice(1)
    const testStep = steps.find((st) => /npm test -- /.test(st)) ?? ""
    const summaryStep = steps.find((st) => /scripts\/ci-test-summary\.mjs/.test(st)) ?? ""
    // The step's status is npm's alone: `set +e` lets the pipe finish so both
    // statuses can be written down, and the step then exits with npm's. A
    // `set -o pipefail` left in would fail the run for tee's warning.
    check(
      "ci.yml: the Test step tees with --output-error=warn, records npm's and tee's statuses and exits with npm's",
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
        "ci.yml: the Test step fails on a log with no summary line though npm exited 0, and passes a whole one",
        runBody !== "" && got[0] === 0 && got[1] === 1 && got[2] === 1,
        `step exit status: whole log ${got[0]}, cut log ${got[1]}, failing log ${got[2]}\n${runBody || "(no run: body)"}`
      )
    } finally {
      fs.rmSync(stepWork, { recursive: true, force: true })
    }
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
