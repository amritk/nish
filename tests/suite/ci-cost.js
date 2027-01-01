/**
 * scripts/ci-cost.mjs: the figures it makes of a recorded set of runs, and that
 * it prints none when a page of them is missing. No check here uses the network.
 */
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { isDeepStrictEqual } from "node:util"
import {
  FIGURES,
  PERIOD,
  PULLS,
  REPO,
  RUNS,
  SEARCH,
  answers,
  counted,
  header,
  job,
  jobsAsked,
  jobsPage,
  pullsAsked,
  run,
  runsAsked,
  runsPage,
} from "../ci-cost/made.js"
import { buildDir, check, picks, root, selects, shown, snakeKeys } from "./harness.js"

export const ciCostSections = () => {
  if (!picks("ciCost")) {
    return
  }
  if (selects("ci-cost")) {
    const dir = path.join(buildDir, "ci-cost")
    fs.rmSync(dir, { recursive: true, force: true })
    fs.mkdirSync(dir, { recursive: true })
    // The waits between two tries of a request take no time here.
    const quick =
      'import t from "node:timers/promises"; import { syncBuiltinESMExports } from "node:module"; t.setTimeout = async () => {}; syncBuiltinESMExports()'
    const cost = (args, env = {}) => {
      const command = [
        "--import",
        `data:text/javascript,${encodeURIComponent(quick)}`,
        "scripts/ci-cost.mjs",
        ...args,
      ]
      return spawnSync(process.execPath, command, {
        cwd: root,
        encoding: "utf8",
        timeout: 60000,
        // CI names the repository it runs in, which for a fork is not the recorded one.
        env: { ...process.env, GITHUB_REPOSITORY: REPO, ...env },
      })
    }
    /** A recording of `set`, and `of` what its first line says. */
    const write = (name, set, of = header()) => {
      const file = path.join(dir, name)
      const lines = [of, ...[...set].map((answer) => Object.fromEntries([answer]))]
      fs.writeFileSync(file, lines.map((line) => `${JSON.stringify(line)}\n`).join(""))
      return file
    }
    /** What the script answers from the made set with `changes` made to it. */
    const replay = (changes, period = PERIOD, ...more) =>
      cost([
        ...period,
        ...more,
        "--replay",
        write("made.jsonl", new Map([...answers(), ...changes]), header(period)),
      ])
    /** Whether `ran` printed `FIGURES`, which no failed run did. */
    const right = (ran) => ran.status === 0 && isDeepStrictEqual(JSON.parse(ran.stdout), FIGURES)
    /** Whether `ran` refused for exactly the one reason `why`, and printed no figure. */
    const refused = (ran, why) =>
      ran.status === 1 &&
      ran.stdout === "" &&
      ran.stderr.includes("ci-cost: 1 missing,") &&
      ran.stderr.includes(`  ${why}`)

    // --- The figures ---
    // `recorded.jsonl` is what GitHub answered for six minutes of 2026-12-27, and
    // `recorded.txt` the report of it; the made set is one worked out by hand.
    const recorded = path.join("tests", "ci-cost", "recorded.jsonl")
    const printed = cost([
      ...["--since", "2026-12-27T15:45:00Z", "--until", "2026-12-27T15:51:00Z"],
      ...["--replay", recorded],
    ])
    const expected = fs.readFileSync(path.join(root, "tests", "ci-cost", "recorded.txt"), "utf8")
    check(
      "ci-cost: the report of the recorded runs is tests/ci-cost/recorded.txt",
      printed.status === 0 && printed.stdout === expected,
      shown(printed)
    )
    const made = replay([], PERIOD, "--json")
    check("ci-cost: the figures of a set worked out by hand", right(made), shown(made))
    const text = replay([])
    check(
      "ci-cost: the report says how many runs are still going",
      text.stdout.includes("\nRuns still going, whose unfinished jobs add no minutes: 1.\n"),
      shown(text)
    )
    const nothing = replay(
      [
        [runsAsked("06:00:00", "06:59:59"), runsPage(0, [])],
        [SEARCH.replace("10:00:00", "06:00:00").replace("11:59:59", "06:59:59"), counted(0)],
        [pullsAsked(1), []],
      ],
      ["--since", "2026-01-05T06:00:00Z", "--until", "2026-01-05T07:00:00Z"]
    )
    check(
      "ci-cost: a period with no run and no merge has no average",
      nothing.status === 0 &&
        nothing.stdout.includes("| all machine minutes, divided by merges | - |") &&
        nothing.stdout.includes("| every workflow | 0 | 0 | - | - | - |") &&
        nothing.stdout.includes("Most machines in use at once: 0.\n") &&
        !nothing.stdout.includes("NaN"),
      shown(nothing)
    )

    // A run on pull request 2's branch from before it was opened, with a job that
    // queued before ten and has not ended.
    const old = run(7, "09:59:59", { event: "push", conclusion: null, repo: "other/nish" })
    const early = replay(
      [
        [runsAsked("10:00:00", "11:59:59"), runsPage(6, RUNS.slice(0, 3))],
        [runsAsked("10:00:00", "11:59:59", 2), runsPage(6, [...RUNS.slice(3), old])],
        [jobsAsked(7), jobsPage(1, [job("lint", 1, null, 19, ["09:59:59", "10:00:09", null])])],
      ],
      PERIOD,
      "--json"
    )
    const withOld = early.status === 0 ? JSON.parse(early.stdout) : {}
    check(
      "ci-cost: a run from before its pull request was opened is not the merge's",
      withOld.all?.runs === 6 && isDeepStrictEqual(withOld.merges, FIGURES.merges),
      shown(early)
    )
    check(
      "ci-cost: a job that has not ended keeps its machine",
      withOld.mostAtOnce?.machines === FIGURES.mostAtOnce.machines + 1,
      shown(early)
    )
    check(
      "ci-cost: the hours are in order",
      withOld.hours?.map(({ hour }) => hour).join(" ") === "09 10 11",
      shown(early)
    )

    // --- Lists too long for one query ---
    const tooMany = runsPage(1001, RUNS)
    const inHalves = [
      [runsAsked("10:00:00", "10:59:59"), runsPage(3, RUNS.slice(2))],
      [runsAsked("11:00:00", "11:59:59"), runsPage(2, RUNS.slice(0, 2))],
    ]
    const halves = replay([[runsAsked("10:00:00", "11:59:59"), tooMany], ...inHalves], PERIOD, "--json")
    check("ci-cost: more runs than one query lists are asked for in halves", right(halves), shown(halves))
    const second = replay(
      [
        [runsAsked("10:00:00", "10:00:00"), runsPage(1001, [])],
        [SEARCH.replace("11:59:59", "10:00:00"), counted(1)],
      ],
      ["--since", "2026-01-05T10:00:00Z", "--until", "2026-01-05T10:00:01Z"]
    )
    check(
      "ci-cost: more runs in one second than one query lists are refused",
      refused(
        second,
        `${runsAsked("10:00:00", "10:00:00").replace(/&page=1$/, "")}: 1001 runs in one second`
      ),
      shown(second)
    )
    const last = replay([[pullsAsked(2), PULLS[1].slice(0, 3)]], PERIOD, "--json")
    check("ci-cost: a short page is the last of the pull requests", right(last), shown(last))

    // --- A page that is missing: no figure is printed, and the reason names it ---
    for (const request of answers().keys()) {
      const set = answers()
      set.delete(request)
      const without = cost([...PERIOD, "--replay", write("without.jsonl", set)])
      check(
        `ci-cost: refuses without ${request.replace(`repos/${REPO}/`, "")}`,
        refused(without, `${request}: not in the recording`),
        shown(without)
      )
    }
    const jobsOf2 = answers().get(jobsAsked(2)).jobs
    for (const [what, request, page] of [
      ["runs that ends before its count", runsAsked("10:00:00", "11:59:59", 2), runsPage(0, [])],
      ["jobs that ends before its count", jobsAsked(2, 2), jobsPage(0, [])],
      // Five rows of five by number, and two of them are missing.
      ["runs that repeats a page", runsAsked("10:00:00", "11:59:59", 2), runsPage(5, RUNS.slice(1, 3))],
      ["jobs that repeats a page", jobsAsked(2, 2), jobsPage(5, jobsOf2.slice(1, 3))],
    ]) {
      const short = replay([[request, page]])
      check(
        `ci-cost: refuses a list of ${what}`,
        refused(short, `${request.replace(/&page=2$/, "")}: 3 rows of 5`),
        shown(short)
      )
    }
    const shifted = replay(
      [
        [runsAsked("10:00:00", "11:59:59", 2), runsPage(5, RUNS.slice(2, 4))],
        [runsAsked("10:00:00", "11:59:59", 3), runsPage(5, RUNS.slice(4))],
      ],
      PERIOD,
      "--json"
    )
    check(
      "ci-cost: a row that two pages repeat is counted once, and the next page is asked for",
      right(shifted),
      shown(shifted)
    )
    const fewer = replay([[SEARCH, counted(4)]])
    check(
      "ci-cost: refuses fewer merged pull requests than the search counts",
      refused(fewer, "merged pull requests: 3 listed of 4"),
      shown(fewer)
    )

    // --- Asking GitHub ---
    // A `gh` that answers from the made set, with fields the report does not
    // read, and fails as often as `FAILS` says for each request `FAILING`
    // names: with the error `SAYS`, or with the answer `SAYS` when that is JSON or the start of it.
    const bin = path.join(dir, "bin")
    fs.mkdirSync(bin)
    const raw = [...answers(), ...inHalves].map(([request, answer]) => {
      const rows = Array.isArray(answer) ? answer : (answer.workflow_runs ?? answer.jobs ?? [])
      const list = rows.map((row) => ({ ...row, url: "not kept" }))
      if (Array.isArray(answer)) {
        // GitHub gives null for the repository of a deleted fork, which is kept as one with no name.
        return [
          request,
          list.map((pull) =>
            pull.head.repo.full_name === undefined ? { ...pull, head: { ...pull.head, repo: null } } : pull
          ),
        ]
      }
      return [request, rows.length === 0 ? answer : { ...answer, [Object.keys(answer).at(-1)]: list }]
    })
    const asked = path.join(dir, "asked.txt")
    fs.writeFileSync(path.join(dir, "raw.json"), JSON.stringify(raw))
    fs.writeFileSync(
      path.join(bin, "gh.cjs"),
      `const fs = require("node:fs")
const [, , api, request] = process.argv
fs.appendFileSync(process.env.ASKED, request + "\\n")
const tries = fs.readFileSync(process.env.ASKED, "utf8").split("\\n").filter((line) => line === request).length
if (process.env.FAILING.split(" ").includes(request) && tries <= Number(process.env.FAILS)) {
  if (!process.env.SAYS.startsWith("{")) {
    console.error(process.env.SAYS)
    process.exit(1)
  }
  console.log(process.env.SAYS)
} else {
  console.log(JSON.stringify(new Map(JSON.parse(fs.readFileSync(process.env.RAW, "utf8"))).get(request)))
}
`
    )
    fs.writeFileSync(path.join(bin, "gh"), `#!/bin/sh\nexec "${process.execPath}" "${bin}/gh.cjs" "$@"\n`, {
      mode: 0o755,
    })
    /** The script over that `gh`, with the requests it made. */
    const online = (args, refusing = "", fails = 0, says = "gh: HTTP 502", period = PERIOD) => {
      fs.writeFileSync(asked, "")
      const ran = cost([...period, "--json", ...args], {
        PATH: `${bin}${path.delimiter}${process.env.PATH}`,
        ASKED: asked,
        RAW: path.join(dir, "raw.json"),
        FAILING: refusing,
        FAILS: String(fails),
        SAYS: says,
      })
      return { ran, requests: fs.readFileSync(asked, "utf8").split("\n").filter(Boolean) }
    }
    const always = Number.POSITIVE_INFINITY
    const kept = path.join(dir, "kept.jsonl")
    const failing = jobsAsked(4)
    const cut = online(["--record", kept], failing, always)
    check(
      "ci-cost: refuses when GitHub refuses a request four times",
      refused(cut.ran, `${failing}: gh: HTTP 502`) &&
        cut.requests.filter((request) => request === failing).length === 4,
      shown(cut.ran)
    )
    const resumed = online(["--record", kept], failing, 1)
    check(
      "ci-cost: --record asks only for what the file does not have, and again when refused",
      right(resumed.ran) && isDeepStrictEqual(resumed.requests, [failing, failing]),
      `${shown(resumed.ran)}\nasked for:\n${resumed.requests.join("\n")}`
    )
    const whole = fs.readFileSync(kept, "utf8")
    const [first, ...lists] = whole.trimEnd().split("\n").map(JSON.parse)
    check(
      "ci-cost: --record keeps each answer once, with the fields the report reads",
      isDeepStrictEqual(first, { ...header(), started: first.started }) &&
        lists.flatMap(Object.keys).length === answers().size &&
        isDeepStrictEqual(new Map(lists.flatMap(Object.entries)), answers()),
      whole.slice(0, 2000)
    )
    // A list whose last request fails is not recorded in part: what is read later
    // would be of another moment. Each is resumed with an age, which counts from
    // the start of the recording and not from now.
    for (const [what, begins, ends, says] of [
      ["runs", runsAsked("10:00:00", "11:59:59"), runsAsked("10:00:00", "11:59:59", 2)],
      ["jobs", jobsAsked(2), jobsAsked(2, 2)],
      ["pull requests", pullsAsked(1), SEARCH],
      ["pull requests short of their count", pullsAsked(1), SEARCH, JSON.stringify(counted(4))],
    ]) {
      const file = write("part.jsonl", [], header(PERIOD, PERIOD[3]))
      const age = ["--since", "2h"]
      const part = online(["--record", file], ends, always, says, age)
      const again = online(["--record", file], "", 0, "", age)
      check(
        `ci-cost: --record keeps no part of a list of ${what}, and an age is the same period when resumed`,
        part.ran.status === 1 &&
          right(again.ran) &&
          again.requests.includes(begins) &&
          again.requests.includes(ends),
        `${shown(part.ran)}\n${shown(again.ran)}\nasked for:\n${again.requests.join("\n")}`
      )
    }
    const split = path.join(dir, "split.jsonl")
    const crowded = online(
      ["--record", split],
      runsAsked("10:00:00", "11:59:59"),
      always,
      JSON.stringify(tooMany)
    )
    const crowdedAgain = cost([...PERIOD, "--json", "--replay", split])
    check(
      "ci-cost: the recording of a period with more runs than one query lists can be replayed",
      right(crowded.ran) && right(crowdedAgain),
      `${shown(crowded.ran)}\n${shown(crowdedAgain)}`
    )
    const torn = path.join(dir, "torn.jsonl")
    fs.writeFileSync(torn, whole.slice(0, -5))
    const mended = online(["--record", torn])
    check(
      "ci-cost: --record asks again for a list whose line was not written to its end",
      right(mended.ran) &&
        isDeepStrictEqual(mended.requests, Object.keys(lists.at(-1))) &&
        fs.readFileSync(torn, "utf8") === whole,
      `${shown(mended.ran)}\nasked for:\n${mended.requests.join("\n")}`
    )
    // What `mktemp` makes, and what a run stopped before its first line leaves.
    const unbegun = path.join(dir, "unbegun.jsonl")
    fs.writeFileSync(unbegun, "")
    const begun = online(["--record", unbegun])
    check(
      "ci-cost: --record starts a recording in a file that is empty",
      right(begun.ran) && fs.readFileSync(unbegun, "utf8").trimEnd().split("\n").length === lists.length + 1,
      shown(begun.ran)
    )
    const limit = "gh: API rate limit exceeded for user ID 1. (HTTP 403)"
    const runsFirst = runsAsked("10:00:00", "11:59:59")
    const over = online([], runsFirst, always, limit)
    check(
      "ci-cost: asks for nothing more once the hour's requests are spent",
      refused(over.ran, "all that was left when the hour's requests were spent") &&
        over.ran.stderr.includes(limit) &&
        isDeepStrictEqual(over.requests, [runsFirst]),
      `${shown(over.ran)}\nasked for:\n${over.requests.join("\n")}`
    )
    const together = online([], `${jobsAsked(3)} ${jobsAsked(4)}`, always, limit)
    check(
      "ci-cost: says once that the hour's requests are spent, when two requests at once are refused",
      refused(together.ran, "all that was left when the hour's requests were spent"),
      shown(together.ran)
    )
    const overSearch = online([], SEARCH, 1, limit)
    check(
      "ci-cost: asks again when it is the search that has a limit",
      right(overSearch.ran) && overSearch.requests.length === answers().size + 1,
      shown(overSearch.ran)
    )
    const partial = JSON.stringify(snakeKeys({ totalCount: 3, incompleteResults: true }))
    const unsure = online([], SEARCH, always, partial)
    check(
      "ci-cost: refuses the count of a search that did not finish",
      refused(unsure.ran, `${SEARCH}: the search stopped before its end`),
      shown(unsure.ran)
    )
    const half = online([], failing, always, "{")
    check(
      "ci-cost: refuses an answer that is cut short, and says so",
      refused(half.ran, `${failing}: `) && half.ran.stderr.includes("JSON"),
      shown(half.ran)
    )
    const plain = online([])
    check(
      "ci-cost: with no recording, every request goes to GitHub",
      right(plain.ran) && plain.requests.length === answers().size,
      shown(plain.ran)
    )

    // --- The command line ---
    // Each is read at noon, the end of the made period.
    const noon = "2026-01-05T12:00:00Z"
    for (const [args, from, to] of [
      [["--since", "3h", "--until", "1h"], "2026-01-05T09:00:00Z", "2026-01-05T11:00:00Z"],
      [["--since", "2d"], "2026-01-03T12:00:00Z", noon],
      [["--since", "2026-01-05", "--until", "2026-01-06"], "2026-01-05T00:00:00Z", noon],
    ]) {
      const file = write("aged.jsonl", [], header(["", from, "", to], noon))
      const aged = cost([...args, "--replay", file])
      const lastSecond = new Date(Date.parse(to) - 1000).toISOString().replace(".000", "")
      check(
        `ci-cost: ${args.join(" ")} is from ${from} to ${to}`,
        aged.status === 1 && aged.stderr.includes(`created=${from}..${lastSecond}&`),
        shown(aged)
      )
    }
    const empty = write("empty.jsonl", [])
    const plainFile = (name, content) => {
      const file = path.join(dir, name)
      fs.writeFileSync(file, content)
      return file
    }
    const damaged = plainFile("damaged.jsonl", `${JSON.stringify(header())}\n{"a":\n{}\n`)
    const other = plainFile("other.jsonl", '{"request":"a"}\n')
    const blank = plainFile("blank.jsonl", "")
    const absent = path.join(dir, "absent.jsonl")
    for (const [args, why] of [
      [[], "--since is needed"],
      [["--since", "2026-01-05", "--untl", "1h"], "Unknown option '--untl'"],
      [["--since", "last week"], 'no period from "last week" to "now"'],
      [["--since", "1h", "--until", "2h"], 'no period from "1h" to "2h"'],
      [["--since", "1h", "--until", "1h"], 'no period from "1h" to "1h"'],
      [["--since", "1970"], 'no period from "1970" to "now"'],
      [["--since", "2026-02-30"], 'no period from "2026-02-30" to "now"'],
      [["--since", "999999999999d"], 'no period from "999999999999d" to "now"'],
      [["--since", "1h", "--record", empty, "--replay", empty], "only one can be given"],
      [
        ["--since", "2026-01-05", "--record", empty],
        "the recording is of 2026-01-05T10:00:00Z to 2026-01-05T12:00:00Z, not 2026-01-05T00:00:00Z to",
      ],
      [[...PERIOD, "--replay", damaged], `${damaged}:2: `],
      [[...PERIOD, "--record", other], `${other} is not a recording of this script`],
      [[...PERIOD, "--replay", blank], `${blank} is not a recording of this script`],
      [[...PERIOD, "--replay", absent], absent],
    ]) {
      const wrong = cost(args)
      check(
        `ci-cost: exit 2 for "${args.join(" ").replaceAll(`${dir}${path.sep}`, "")}"`,
        wrong.status === 2 && wrong.stdout === "" && wrong.stderr.includes(why),
        shown(wrong)
      )
    }
  }
}
