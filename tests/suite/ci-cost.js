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
  job,
  jobsAsked,
  jobsPage,
  pullsAsked,
  run,
  runsAsked,
  runsPage,
} from "../ci-cost/made.js"
import { buildDir, check, picks, root, selects, shown } from "./harness.js"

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
    const write = (name, set) => {
      const file = path.join(dir, name)
      const lines = [...set].map(([request, answer]) => `${JSON.stringify({ request, answer })}\n`)
      fs.writeFileSync(file, lines.join(""))
      return file
    }
    /** What the script answers from the made set with `changes` made to it. */
    const replay = (changes, period = PERIOD, ...more) =>
      cost([...period, ...more, "--replay", write("made.jsonl", new Map([...answers(), ...changes]))])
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
    const halves = replay(
      [
        [runsAsked("10:00:00", "11:59:59"), runsPage(1001, RUNS)],
        [runsAsked("10:00:00", "10:59:59"), runsPage(3, RUNS.slice(2))],
        [runsAsked("11:00:00", "11:59:59"), runsPage(2, RUNS.slice(0, 2))],
      ],
      PERIOD,
      "--json"
    )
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
    for (const [what, request, empty] of [
      ["runs", runsAsked("10:00:00", "11:59:59", 2), runsPage(0, [])],
      ["jobs", jobsAsked(2, 2), jobsPage(0, [])],
    ]) {
      const short = replay([[request, empty]])
      check(
        `ci-cost: refuses a list of ${what} that ends before its count`,
        refused(short, `${request.replace(/&page=2$/, "")}: 3 rows of 5`),
        shown(short)
      )
    }
    const fewer = replay([[SEARCH, counted(4)]])
    check(
      "ci-cost: refuses fewer merged pull requests than the search counts",
      refused(fewer, "merged pull requests: 3 listed of 4"),
      shown(fewer)
    )

    // --- Asking GitHub ---
    // A `gh` that answers from the made set, with fields the report does not
    // read, and fails as often as `FAILS` says for the request `FAILING`
    // names: with an error, or with half an answer when `CUT` is set.
    const bin = path.join(dir, "bin")
    fs.mkdirSync(bin)
    const raw = [...answers()].map(([request, answer]) => {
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
if (request === process.env.FAILING && tries <= Number(process.env.FAILS)) {
  if (process.env.CUT === "") {
    console.error("gh: HTTP 502")
    process.exit(1)
  }
  console.log("{")
} else {
  console.log(JSON.stringify(new Map(JSON.parse(fs.readFileSync(process.env.RAW, "utf8"))).get(request)))
}
`
    )
    fs.writeFileSync(path.join(bin, "gh"), `#!/bin/sh\nexec "${process.execPath}" "${bin}/gh.cjs" "$@"\n`, {
      mode: 0o755,
    })
    /** The script over that `gh`, with the requests it made. */
    const online = (args, refusing = "", fails = 0, cutShort = "") => {
      fs.writeFileSync(asked, "")
      const ran = cost([...PERIOD, "--json", ...args], {
        PATH: `${bin}${path.delimiter}${process.env.PATH}`,
        ASKED: asked,
        RAW: path.join(dir, "raw.json"),
        FAILING: refusing,
        FAILS: String(fails),
        CUT: cutShort,
      })
      return { ran, requests: fs.readFileSync(asked, "utf8").split("\n").filter(Boolean) }
    }
    const kept = path.join(dir, "kept.jsonl")
    const failing = jobsAsked(4)
    const cut = online(["--record", kept], failing, Number.POSITIVE_INFINITY)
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
    const lines = fs.readFileSync(kept, "utf8").split("\n").filter(Boolean).map(JSON.parse)
    check(
      "ci-cost: --record keeps each answer once, with the fields the report reads",
      lines.length === answers().size &&
        isDeepStrictEqual(new Map(lines.map(({ request, answer }) => [request, answer])), answers()),
      fs.readFileSync(kept, "utf8").slice(0, 2000)
    )
    const half = online([], failing, Number.POSITIVE_INFINITY, "yes")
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
    const empty = write("empty.jsonl", [])
    for (const [args, seconds] of [
      [["--since", "3h", "--until", "1h"], 2 * 3600],
      [["--since", "2d"], 2 * 86400],
    ]) {
      const aged = cost([...args, "--replay", empty])
      const [, from, to] = /created=(\S+?)\.\.(\S+?)&/.exec(aged.stderr) ?? []
      check(
        `ci-cost: ${args.join(" ")} is ${seconds} seconds`,
        aged.status === 1 && Date.parse(to) - Date.parse(from) === (seconds - 1) * 1000,
        shown(aged)
      )
    }
    for (const [args, why] of [
      [[], "--since is needed"],
      [["--since", "2026-01-05", "--untl", "1h"], "Unknown option '--untl'"],
      [["--since", "last week"], 'no period from "last week" to "now"'],
      [["--since", "1h", "--until", "2h"], 'no period from "1h" to "2h"'],
      [["--since", "1h", "--until", "1h"], 'no period from "1h" to "1h"'],
      [["--since", "1h", "--record", empty, "--replay", empty], "only one can be given"],
    ]) {
      const wrong = cost(args)
      check(
        `ci-cost: exit 2 for "${args.join(" ").replaceAll(empty, "<file>")}"`,
        wrong.status === 2 && wrong.stdout === "" && wrong.stderr.includes(why),
        shown(wrong)
      )
    }
  }
}
