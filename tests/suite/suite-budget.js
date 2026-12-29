/**
 * The suite's time budget (tests/suite-budget.js): the committed total, that
 * every row is of something that exists, and what the budget makes of pieces
 * with made-up times. No check here reads a clock.
 */
import fs from "node:fs"
import path from "node:path"
import { isDeepStrictEqual } from "node:util"
import {
  OVER,
  OWN_ROWS,
  TAKEN_BACK,
  TIMES,
  enforced,
  limitOf,
  overBudget,
  rowOf,
  rowsTotal,
  said,
  stopwatch,
  twoFixes,
} from "../suite-budget.js"
import { DEALT_SECTIONS, check, linkTests, picks, root, selects } from "./harness.js"
import { KEYED_SECTIONS } from "./sections.js"

/**
 * The most the rows may add up to, in seconds: what they came to when they were
 * last measured, plus 5%. It is here and not in `tests/shard-costs.json`,
 * because `scripts/ci-scope.mjs` takes every number there for a section's.
 */
const TOTAL = 11182

/** What is wrong with the rows' sum, or null. */
const totalProblem = (costs, total) => {
  const sum = rowsTotal(costs)
  return sum <= total
    ? null
    : `the rows of tests/shard-costs.json and OWN_ROWS add up to ${sum.toFixed(0)} s, over the ${total} s of TOTAL in\n` +
        "tests/suite/suite-budget.js. There are two fixes: make a test cheaper, or raise TOTAL in this pull\n" +
        'request and say why in its body. No approval is needed. testing.md → "The time budget".'
}

/** The rows that are of no section and no program: what was renamed or removed kept its row. */
const staleRows = (costs, { sections, links }, own = OWN_ROWS) => {
  const { link, shardOne: _, ...rest } = costs
  return [
    ...Object.keys({ ...rest, ...own }).filter((key) => !sections.includes(key)),
    ...Object.keys(link)
      .filter((name) => !links.includes(name))
      .map((name) => `link/${name}`),
  ]
}

/** A run on a clock the caller moves: `at` sets it, and the rest is `stopwatch`'s. */
const made = () => {
  let t = 0
  const watch = stopwatch(() => t)
  return { ...watch, at: (seconds) => (t = seconds) }
}

export const suiteBudgetSections = () => {
  if (!picks("suiteBudget")) {
    return
  }
  if (!selects("suite-budget")) {
    return
  }
  const read = (name) => JSON.parse(fs.readFileSync(path.join(root, "tests", name), "utf8"))
  const costs = read("shard-costs.json")
  const problem = totalProblem(costs, TOTAL)
  check("suite-budget: the rows add up to no more than the committed total", problem === null, problem)
  check(
    "suite-budget: a row that is raised past the total fails, and says the two fixes",
    /two fixes: make a test cheaper, or raise TOTAL/.test(
      totalProblem({ ...costs, bench: costs.bench + TOTAL }, TOTAL) ?? ""
    )
  )
  const sum = rowsTotal({ shardOne: 1, bench: 2, link: { one: 4 } }, { playground: 8 })
  check("suite-budget: the sum is of every row of both tables", sum === 15, String(sum))
  const names = { sections: [...Object.keys(DEALT_SECTIONS), ...KEYED_SECTIONS], links: [...linkTests] }
  const stale = staleRows(costs, names)
  check(
    "suite-budget: every row is of a section or link program that exists",
    stale.length === 0,
    `remove from tests/shard-costs.json, or rename with what was renamed: ${stale.join(", ")}`
  )
  const renamed = staleRows(
    { shardOne: 1, gone: 1, bench: 1, link: { goneToo: 1, [linkTests[0]]: 1 } },
    names,
    { goneAsWell: 1, playground: 1 }
  )
  check(
    "suite-budget: a row whose section or program is gone is named",
    isDeepStrictEqual(renamed, ["gone", "goneAsWell", "link/goneToo"]),
    renamed.join(", ")
  )

  // Rows of 100 s, 1 s and none, and a program whose table row reads 0.
  const tables = {
    costs: { shardOne: 5, big: 100, small: 1, selfHosting: 100, link: { hidden: 0, shown: 100 } },
    runner: { link: { hidden: 60, shown: 2 } },
    args: Object.values(TAKEN_BACK).map((b) => b.flag),
  }
  const piece = (key, seconds, more = {}) => ({
    link: false,
    key,
    seconds,
    passed: 1,
    failed: 0,
    judged: true,
    ...more,
  })
  const over = (pieces) => overBudget(pieces, tables).over.map((p) => p.key)
  /** [what holds, the piece, whether it is over] */
  const answers = [
    [`${TIMES} times a large row passes`, piece("big", 100 * TIMES), false],
    [`more than ${TIMES} times a large row fails`, piece("big", 100 * TIMES + 1), true],
    [`${OVER} s past a small row passes, at any multiple of it`, piece("small", 1 + OVER), false],
    [`more than ${OVER} s past a small row fails`, piece("small", 2 + OVER), true],
    [`a section with no row passes at ${OVER} s`, piece("none", OVER), false],
    [`a section with no row fails past ${OVER} s`, piece("none", OVER + 1), true],
    [`a link program with no row fails past ${OVER} s`, piece("none", OVER + 1, { link: true }), true],
    ["a link program is held to the table's row", piece("shown", 100 * TIMES, { link: true }), false],
    [
      "a link program that reads 0 there is held to its own seconds",
      piece("hidden", 60 * TIMES, { link: true }),
      false,
    ],
    ["a link program past its own seconds fails", piece("hidden", 60 * TIMES + 1, { link: true }), true],
    [
      "a section shard 1 alone runs is held to OWN_ROWS",
      piece("playground", OWN_ROWS.playground * TIMES),
      false,
    ],
    ["a section is not held to a link program's row", piece("shown", OVER + 1), true],
    ["a piece with a failed check is not judged", piece("big", 1000, { failed: 1 }), false],
    ["a piece that passed nothing is not judged", piece("big", 1000, { passed: 0 }), false],
    ["a piece whose time is not its own is not judged", piece("big", 1000, { judged: false }), false],
  ]
  for (const [what, p, fails] of answers) {
    check(
      `suite-budget: ${what}`,
      (over([p]).length === 1) === fails,
      JSON.stringify(overBudget([p], tables))
    )
  }

  for (const [key, { flag, seconds }] of Object.entries(TAKEN_BACK)) {
    const row = (args) => rowOf({ link: false, key }, { ...tables, args }).seconds
    check(
      `suite-budget: ${key}'s row is ${seconds} s more in a run without ${flag}`,
      row([]) - row([flag]) === seconds,
      `${row([])} without it and ${row([flag])} with it`
    )
  }

  const slow = overBudget([piece("big", 400), piece("small", 10), piece("playground", 5000)], tables)
  const text = slow.over.map((p) => `${said(p)}\n${twoFixes(p)}`).join("\n")
  check(
    "suite-budget: a failure names the piece, its row, the file the row is in and the two fixes",
    text.includes("big took 400 s, its row says 100 and its limit is 300") &&
      text.includes('"big" in tests/shard-costs.json') &&
      text.includes('"playground" of OWN_ROWS in tests/suite-budget.js') &&
      /two fixes: make the test cheaper, or raise the row/.test(text),
    text
  )
  check(
    "suite-budget: the piece nearest its limit is the one that used most of it",
    overBudget([piece("small", 20), piece("big", 200), piece("none", 5)], tables).nearest.key === "big"
  )

  const clocked = made()
  clocked.line(true)
  clocked.at(10)
  clocked.section("a")
  clocked.at(14)
  clocked.line(true)
  clocked.at(16)
  clocked.link("one", true)
  clocked.at(20)
  clocked.line(true)
  clocked.at(21)
  clocked.link("two", false)
  clocked.at(29)
  clocked.line(false)
  clocked.at(30)
  clocked.section("b")
  clocked.line(null)
  clocked.at(33)
  clocked.section("a")
  clocked.at(40)
  clocked.line(true)
  clocked.link("three", true)
  clocked.at(42)
  clocked.line(true)
  clocked.at(50)
  clocked.section("silent")
  clocked.at(55)
  clocked.link("four", true)
  clocked.at(56)
  clocked.line(true)
  clocked.at(60)
  const other = made()
  other.section("last")
  other.at(4)
  const timed = [...clocked.end(), ...other.end()].map((p) => [
    p.key,
    p.link,
    p.seconds,
    p.passed,
    p.failed,
    p.judged,
  ])
  check(
    "suite-budget: a section lasts to the next one and adds up, and a program from the line before its first to its last",
    isDeepStrictEqual(timed, [
      ["a", false, 4 + 7, 2, 0, true],
      ["one", true, 20 - 14, 1, 0, true],
      ["two", true, 29 - 20, 0, 1, false],
      ["b", false, 3, 0, 0, true],
      ["three", true, 42 - 40, 1, 0, true],
      ["silent", false, 0, 0, 0, true],
      ["four", true, 56 - 50, 1, 0, true],
      ["last", false, 4, 0, 0, true],
    ]),
    JSON.stringify(timed)
  )

  const ci = { env: { GITHUB_ACTIONS: "true" }, platform: "linux", arch: "x64", filter: "" }
  const elsewhere = [{ env: {} }, { platform: "darwin" }, { arch: "arm64" }, { filter: "net" }]
  check(
    "suite-budget: only a run of whole sections in CI on Linux x64 is held to it",
    enforced(ci) && elsewhere.every((off) => !enforced({ ...ci, ...off }))
  )
  check(
    "suite-budget: a limit is past both numbers",
    limitOf(0) === OVER && limitOf(1000) === 1000 * TIMES,
    `${limitOf(0)} and ${limitOf(1000)}`
  )
}
