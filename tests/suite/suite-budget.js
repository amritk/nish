/**
 * The suite's time budget (tests/suite-budget.js): the committed total, that
 * every row is of something that exists, what the budget makes of pieces with
 * made-up times, and that a run of the suite holds its pieces to it. The clock is
 * always a made one.
 */
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { isDeepStrictEqual } from "node:util"
import {
  OVER,
  OWN_ROWS,
  TAKEN_BACK,
  TIMES,
  enforced,
  forget,
  overBudget,
  rowOf,
  rowsTotal,
  said,
  stopwatch,
  twoFixes,
} from "../suite-budget.js"
import { SHARE_MIN, readGroups } from "../link-groups.js"
import { CI_SKIPS, judgedJob, unlistedSkips } from "./ci-skips.js"
import { DEALT_SECTIONS, HAS_OPT, buildDir, check, linkTests, picks, root, selects, skip } from "./harness.js"
import { KEYED_SECTIONS } from "./sections.js"
import { isRecording } from "./std-reads.js"

/**
 * The most the rows may add up to, in seconds: what they came to when they were
 * last measured, plus 5%. It is here and not in `tests/shard-costs.json`,
 * because `scripts/ci-scope.mjs` takes every number there for a section's.
 */
const TOTAL = 11333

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

/**
 * A copy of what `scripts/shard-costs.mjs` reads, in `dir`, whose sections and
 * shard 1 stretches are recognized by lines anyone can write: `<key>: ` and `own: `.
 */
const refitCopy = (dir) => {
  fs.rmSync(dir, { recursive: true, force: true })
  fs.cpSync(path.join(root, "tests", "suite"), path.join(dir, "tests", "suite"), { recursive: true })
  for (const file of ["run.js", "suite-source.js", "suite-budget.js"]) {
    fs.copyFileSync(path.join(root, "tests", file), path.join(dir, "tests", file))
  }
  const script = fs.readFileSync(path.join(root, "scripts", "shard-costs.mjs"), "utf8")
  fs.mkdirSync(path.join(dir, "scripts"))
  fs.writeFileSync(
    path.join(dir, "scripts", "shard-costs.mjs"),
    script
      .replace(/^ {2}(\w+): \/\^.*\/,$/gm, "  $1: /^$1: /,")
      .replace(/^(const SHARD_ONE_STARTS = \[\n)[\s\S]*?^\]/m, "$1  /^own: /,\n]")
  )
}

/** The refit: which rows it moves, keeps and drops, and the total it sets. */
const refitChecks = () => {
  const dir = path.join(buildDir, "suite-budget-refit")
  refitCopy(dir)
  const file = (...parts) => path.join(dir, ...parts)
  for (const name of ["often", "seldom", "fresh", "unseen"]) {
    fs.mkdirSync(file("tests", "link", name), { recursive: true })
  }
  // `wasmSymbols` has a row and no recognizer, and `stdFsm` and `bench` are newer than every run, the
  // second without a row yet.
  const was = {
    shardOne: 1,
    stdFsm: 5,
    noSuchSection: 6,
    wasmSymbols: 7,
    link: { gone: 2, often: 3, seldom: 4, unseen: 9 },
  }
  fs.writeFileSync(file("tests", "shard-costs.json"), JSON.stringify(was))
  const logOf = (lines) =>
    lines.map(([at, line]) => `${new Date(at * 1000).toISOString()} ${line}\n`).join("")
  const keys = Object.keys(DEALT_SECTIONS).filter((key) => key !== "stdFsm" && key !== "bench")
  // Three runs of one shard and a `quick` job that has every section, 2 seconds each.
  const runs = [10, 12, 20].map((often, i) => {
    const shard = [
      [0, "PASS  native run limit: x"],
      [often, "PASS  link/often: runs"],
      [often + 1, "PASS  link/gone: runs"],
      ...(i < 2 ? ["seldom", "fresh"].map((name) => [often + 9, `PASS  link/${name}: runs`]) : []),
      ...keys.map((key) => [often + 9, `DELEGATED  ${DEALT_SECTIONS[key].name} -- proved by the quick job`]),
      [often + 9, "PASS  own: x"],
      [often + 40, "9 passed, 0 failed."],
    ]
    const quick = [
      [0, "##[group]Run node tests/run.js"],
      ...keys.flatMap((key, k) => [
        [2 * k + 1, `PASS  ${key}: x`],
        [2 * k + 2, `PASS  ${key}: y`],
      ]),
      [2 * keys.length, "PASS  own: x"],
      [2 * keys.length, "9 passed, 0 failed."],
    ]
    const run = file("runs", String(i))
    fs.mkdirSync(run, { recursive: true })
    fs.writeFileSync(path.join(run, "1_test (ubuntu-latest, shard 1_1).txt"), logOf(shard))
    fs.writeFileSync(path.join(run, "2_quick.txt"), logOf(quick))
    return run
  })
  const refit = (...flags) =>
    spawnSync(process.execPath, [file("scripts", "shard-costs.mjs"), ...flags, ...runs], {
      encoding: "utf8",
      timeout: 60_000,
    })
  const totalOf = () =>
    Number(
      /^const TOTAL = (\d+)$/m.exec(fs.readFileSync(file("tests", "suite", "suite-budget.js"), "utf8"))?.[1]
    )

  const printed = refit()
  check(
    "shard-costs: without --write it prints the total its rows would set, and sets nothing",
    printed.status === 0 && totalOf() === TOTAL && /would be \d+\n$/.test(printed.stderr),
    `exit ${printed.status}, TOTAL ${totalOf()}\n${printed.stderr}`
  )
  const { status, stderr } = refit("--write")
  const { link, shardOne, ...rows } = JSON.parse(fs.readFileSync(file("tests", "shard-costs.json"), "utf8"))
  const shown = `exit ${status}\n${JSON.stringify({ shardOne, ...rows, link })}\n${stderr}`
  check(
    "shard-costs: a link program's row is the median of three runs or stays as it was, and one that is gone has none",
    status === 0 && isDeepStrictEqual(link, { often: 12, seldom: 4, unseen: 9 }),
    shown
  )
  const measured = Object.fromEntries(keys.map((key) => [key, 2]))
  check(
    "shard-costs: a section no run had, or with no recognizer, keeps its row, and one that is gone loses it",
    isDeepStrictEqual(rows, { ...measured, stdFsm: 5, wasmSymbols: 7 }) && shardOne === 31,
    shown
  )
  const sum = Math.ceil(rowsTotal({ link, shardOne, ...rows }) * 1.05)
  check(
    "shard-costs: --write sets TOTAL to the rows' new sum plus 5%",
    totalOf() === sum,
    `${totalOf()}, not ${sum}`
  )

  // `often` took 12 s in the median run, and `unseen` was in none.
  const refitFrom = (often) => {
    const raised = { ...was.link, often, unseen: 100 }
    fs.writeFileSync(file("tests", "shard-costs.json"), JSON.stringify({ ...was, link: raised }))
    return refit()
  }
  const [cut, near] = [refitFrom(100), refitFrom(20)]
  check(
    "shard-costs: a refit that would undo a link program's row set for the time budget names it, and no other",
    cut.status === 0 &&
      isDeepStrictEqual(cut.stderr.match(/^link\/.* was its row/gm), ["link/often: 100 s was its row"]) &&
      near.status === 0 &&
      !near.stderr.includes("was its row"),
    `${cut.stderr}\n${near.stderr}`
  )

  const budget = file("tests", "suite", "suite-budget.js")
  fs.writeFileSync(budget, fs.readFileSync(budget, "utf8").replace(/^const TOTAL = /m, "const RENAMED = "))
  fs.writeFileSync(file("tests", "shard-costs.json"), JSON.stringify(was))
  const lost = refit("--write")
  check(
    "shard-costs: --write with no TOTAL to set fails, and leaves the table as it was",
    lost.status !== 0 &&
      lost.stderr.includes("has no `const TOTAL") &&
      fs.readFileSync(file("tests", "shard-costs.json"), "utf8") === JSON.stringify(was),
    lost.stderr
  )
  const fixedPoint = "src/ compiles src/: the bootstrap reaches a fixed point"
  const held = path.join(runs[0], "1_test (ubuntu-latest, shard 1_1).txt")
  const [log, last] = [fs.readFileSync(held, "utf8"), logOf([[50, "9 passed, 0 failed."]])]
  fs.writeFileSync(held, log.replace(last, logOf([[49, `PASS  ${fixedPoint}`]]) + last))
  const [undropped, dropped] = [refit(), refit("--drop", `^${fixedPoint}$`)]
  check(
    "shard-costs: a run whose shard ran the bootstrap's fixed point is refused without a --drop of that check",
    undropped.status !== 0 &&
      undropped.stderr.includes("add --drop 'the bootstrap reaches a fixed point'") &&
      dropped.status === 0,
    `${undropped.stderr}\n${dropped.stderr}`
  )
  fs.rmSync(path.join(runs[0], "2_quick.txt"))
  const partial = refit("--drop", fixedPoint)
  check(
    "shard-costs: a section the shards left to a quick job whose log is missing fails the run",
    partial.status !== 0 && partial.stderr.includes("there is no quick job's log"),
    partial.stderr
  )
}

/** What each late line of a made run is late by: past any limit a piece of it has. */
const LATE = 1000

/**
 * A run of the suite in CI, on a clock that jumps by `LATE` just before it prints
 * each of `late`, the starts of lines, and each time it reads one of the files
 * `lateReads`. A link program's checks read its `expected.code` when it has run.
 * `bin` holds commands that stand before the real ones, and `env` is added to
 * the environment.
 */
const suiteRun = (args, late, { bin, seed, lateReads = [], env = {} }) => {
  const clock = `
    import fs from "node:fs"
    const late = new Set(${JSON.stringify(late)})
    const lateReads = new Set(${JSON.stringify(lateReads)})
    const [now, log, read] = [performance.now.bind(performance), console.log, fs.readFileSync]
    let jumped = 0
    performance.now = () => now() + jumped
    console.log = (...said) => {
      for (const start of late) {
        if (String(said[0]).startsWith(start)) {
          late.delete(start)
          jumped += ${LATE * 1000}
        }
      }
      log(...said)
    }
    fs.readFileSync = (file, ...how) => {
      jumped += lateReads.has(file) ? ${LATE * 1000} : 0
      return read(file, ...how)
    }`
  const inherited = { ...process.env }
  delete inherited.NISH_SKIP_REPORT
  delete inherited.GITHUB_JOB
  const command = [
    "--import",
    `data:text/javascript,${encodeURIComponent(clock)}`,
    "tests/run.js",
    ...args,
    ...["--seed", seed],
    ...Object.values(TAKEN_BACK).map((b) => b.flag),
  ]
  const { status, stdout, stderr } = spawnSync(process.execPath, command, {
    cwd: root,
    encoding: "utf8",
    env: {
      ...inherited,
      GITHUB_ACTIONS: "true",
      PATH: `${bin}${path.delimiter}${process.env.PATH}`,
      ...env,
    },
    timeout: 300_000,
  })
  const failed = [...stdout.matchAll(/^FAIL {2}(.*)$/gm)].map((m) => m[1])
  return {
    status,
    stdout,
    failed,
    over: failed.flatMap((name) => /^time budget: (\S+) took/.exec(name)?.[1] ?? []),
    shown: `exit ${status}\n${stdout.slice(-3000)}${stderr}`,
  }
}

/** The file whose reading makes the link program `name` late, once it is built. */
const ranFile = (name) => path.join(root, "tests", "link", name, "expected.code")

/** The list of the skips CI allows (tests/suite/ci-skips.js), and what is made of made-up ones. */
const skipListChecks = () => {
  // What is above `jobs:` holds keys at the same depth, which name events.
  const [, listed] = fs.readFileSync(path.join(root, ".github/workflows/ci.yml"), "utf8").split("\njobs:\n")
  const jobs = new Set([...listed.matchAll(/^ {2}([\w-]+):$/gm)].map((m) => m[1]))
  const wrong = CI_SKIPS.filter(
    (entry) => entry.jobs.length === 0 || !entry.why || entry.jobs.some((job) => !jobs.has(job))
  )
  check(
    "ci-skips: every entry names jobs of ci.yml, and says why they cannot run the check",
    wrong.length === 0,
    wrong.map((entry) => `${entry.jobs.join()}: ${entry.reason}`).join("\n")
  )
  const gdb = "compact debugger: gdb is not installed"
  const tls =
    "net_tls_record_size_limit: OpenSSL 9: s_client has no -record_size_limit, so the interop run did not happen"
  const allowed = [
    ["ref32-macos", gdb],
    ["quick", tls],
    ["test", tls],
  ]
  const refused = [
    ["test", gdb],
    ["test", `${tls} at all`],
    ["test", `so ${tls}`],
    ["ref32-macos", `${gdb} `],
    ["a-new-job", tls],
  ]
  check(
    "ci-skips: a skip is allowed in the jobs its entry names and no other, and only as a whole",
    allowed.every(([job, reason]) => unlistedSkips(job, [reason]).length === 0) &&
      refused.every(([job, reason]) => isDeepStrictEqual(unlistedSkips(job, [reason, reason]), [reason]))
  )
  const env = { GITHUB_ACTIONS: "true", GITHUB_JOB: "test" }
  check(
    "ci-skips: a run in CI is judged as its job, and the suites it starts are not",
    judgedJob(env) === "test" && judgedJob(env) === null && judgedJob({ GITHUB_JOB: "test" }) === null
  )
}

/** Whole runs of the suite, each of a few cheap pieces, held to the budget as CI's jobs are. */
const wiredChecks = (costs, runner) => {
  if (process.platform !== "linux" || process.arch !== "x64" || !HAS_OPT) {
    skip("suite-budget: a run of the suite is held to it: it wants Linux x64 and opt")
    return
  }
  const dir = path.join(buildDir, "suite-budget")
  const bin = path.join(dir, "bin")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(bin, { recursive: true })
  // `alone` is in no group, so it builds its own program with `--share` as without.
  const [late, quick, alone, broken] = [
    "alias_export_nullable",
    "alias_export_result",
    "arr_bounds_returned_import",
    "arr_find_mask",
  ]
  const together = Object.values(readGroups())[0].slice(0, SHARE_MIN)
  // An `opt` that refuses one program's modules, and no wasm-ld, which leaves fnrefWasi one SKIP line.
  const stand = (tool, when) =>
    fs.writeFileSync(
      path.join(bin, tool),
      `#!/bin/sh\ncase "$*" in ${when}) exit 1 ;; esac\nPATH="\${PATH#*:}" exec ${tool} "$@"\n`,
      { mode: 0o755 }
    )
  stand("opt", `*/${broken}[./]*`)
  stand("which", "wasm-ld")
  // The runs share this one's compiler, build/nish-test: a seed that links nothing leaves it there.
  const seed = path.join(dir, "seed.mjs")
  fs.writeFileSync(seed, "")

  const keptFile = path.join(dir, "kept.json")
  const kept = ["--link-results", keptFile]
  const lates = [
    "PASS  reject_any_param: ",
    "PASS  cases: clearing a case's state",
    "SKIP  skipped: fnref_generic_alias: ",
    // The report of a program that has ended waits for this long.
    `PASS  link/${quick}: `,
    "PASS  security-counts: every",
  ]
  const share = [...together, alone]
  // One program at a time: the clock is every program's that is under way.
  const run = suiteRun(
    [
      ...["--jobs", "1"],
      ...["--sections", "fileFixtures,caseReaders,fnrefWasi,securityCounts", "--cases", "reject_any_param"],
      ...["--links", [quick, late, broken, ...share].join(), "--share", share.join(), ...kept],
    ],
    lates,
    { bin, seed, lateReads: [late, broken, together[0], alone].map(ranFile) }
  )
  const starts = lates.filter((start) => run.stdout.includes(`\n${start}`))
  check(
    "suite-budget: a run of the suite fails the sections and the link programs that are over, and no other piece",
    isDeepStrictEqual(run.over.toSorted(), [
      "caseReaders",
      `link/${late}`,
      `link/${alone}`,
      "securityCounts",
    ]) && starts.length === lates.length,
    `over: ${run.over.join(", ")}\nlate lines printed: ${starts.join(" | ")}\n${run.shown}`
  )
  check(
    "suite-budget: a program that ran only in one it shares is not held to it, though it was late",
    run.stdout.includes(`link groups: ${SHARE_MIN} test(s) in 1 shared program(s)`) &&
      run.stdout.includes(`\nPASS  link/${together[0]}: `) &&
      !run.over.includes(`link/${together[0]}`),
    run.shown
  )
  const own = run.failed.filter((name) => name.startsWith(`link/${broken}: opt `)).length
  check(
    "suite-budget: a program that is over and fails a check reports its own failure alone",
    own > 0 && run.failed.length === own + run.over.length,
    run.failed.join("\n")
  )
  check(
    "suite-budget: its failures come after every other check, are counted, and fail the run",
    run.status === 1 &&
      run.stdout.includes(` passed, ${run.failed.length} failed`) &&
      !run.stdout.includes("Time budget: every") &&
      !/^PASS/m.test(run.stdout.slice(run.stdout.indexOf("FAIL  time budget: "))),
    run.shown
  )

  // The clock jumps before `late` starts to build, too: that wait is no time of its own.
  const again = suiteRun(
    ["--sections", "securityCounts", "--links", [late, quick].join(), ...kept],
    [`PASS  link/${quick}: `, "PASS  security-counts: every"],
    { bin, seed, lateReads: [keptFile] }
  )
  check(
    "suite-budget: the next run builds a program that was over again, and holds it to its own time",
    run.over.includes(`link/${late}`) &&
      !again.stdout.includes(`REPLAY link/${late}: `) &&
      again.stdout.includes(`\nPASS  link/${late}: `) &&
      !again.over.includes(`link/${late}`),
    again.shown
  )
  check(
    "suite-budget: a replayed program is not held to it, and a section of the same run is",
    again.stdout.includes(`REPLAY link/${quick}: `) && isDeepStrictEqual(again.over, ["securityCounts"]),
    again.shown
  )

  // Its row in a run that hands its dearest check over, as `suiteRun`'s flags say this one does.
  // Leaks are the section's own business, and looking for them fails under the
  // strace that records what this section reads.
  const inside = suiteRun(["--sections", "sanitizers"], [], {
    bin,
    seed,
    env: { ASAN_OPTIONS: "detect_leaks=0" },
  })
  check(
    "suite-budget: a run with no piece over passes, and says how near the nearest came",
    inside.status === 0 &&
      /^Time budget: every .* The nearest: sanitizers took \d+ s, its row says (\d+) /m.exec(
        inside.stdout
      )?.[1] === String(costs.sanitizers),
    inside.shown
  )

  // One whose own seconds are more than the table's, which reads 0 for it. The
  // run keeps no results, so there is no file to take it out of.
  const itself = "crypto_x25519"
  const byItself = suiteRun(["--sections", "", "--links", itself], [], {
    bin,
    seed,
    lateReads: [ranFile(itself)],
  })
  check(
    "suite-budget: a run of the suite holds a link program to its own seconds when they are the most",
    runner.link[itself] > costs.link[itself] &&
      isDeepStrictEqual(byItself.over, [`link/${itself}`]) &&
      byItself.failed[0].includes(`, its row says ${runner.link[itself]} `) &&
      byItself.stdout.includes(" passed, 1 failed"),
    `rows ${costs.link[itself]} and ${runner.link[itself]}: when the first is the most, name another program here\n${byItself.shown}`
  )

  // The other check that ends a run, on what each section reads of std/
  // (tests/suite/std-reads.js). One section here is dealt and the other picked.
  const readers = ["closureNoAlloc", "stdFsm"]
  const readsOf = (unlisted) =>
    suiteRun(["--sections", readers.join()], [], { bin, seed, env: { STD_READS_UNLISTED: unlisted } })
  const heldRows =
    "section-reads: a run of the suite fails each section that read a module of std/ its row does not cover, and no other"
  const listed = readsOf("")
  if (isRecording()) {
    skip(`${heldRows}: scripts/section-reads.mjs records this run, and the runs it starts check no row`)
  } else {
    const unlisted = readsOf(readers.join())
    check(
      heldRows,
      listed.status === 0 &&
        unlisted.status === 1 &&
        isDeepStrictEqual(
          unlisted.failed.map((failed) => /^section reads: (\S+) read std\//.exec(failed)?.[1]).toSorted(),
          readers
        ),
      `${listed.shown}\n${unlisted.shown}`
    )
    const outside = suiteRun(["--sections", "stdFsm"], [], {
      bin,
      seed,
      env: { STD_READS_UNLISTED: "stdFsm", GITHUB_ACTIONS: "" },
    })
    check(
      "section-reads: outside CI, where an editor or git may read std/ too, such a gap is a note and no failure",
      outside.status === 0 && /^NOTE {2}section reads: stdFsm read std\//m.test(outside.stdout),
      outside.shown
    )
    // The rows are recorded on Linux, and on a CI mac something else read nearly all of std/ (#4544).
    const mac = 'Object.defineProperty(process, "platform", { value: "darwin" })'
    const elsewhere = suiteRun(["--sections", "stdFsm"], [], {
      bin,
      seed,
      env: {
        STD_READS_UNLISTED: "stdFsm",
        NODE_OPTIONS: `--import=data:text/javascript,${encodeURIComponent(mac)}`,
      },
    })
    check(
      "section-reads: a run in CI on another system than Linux is not held to the rows, and says so in one line",
      elsewhere.status === 0 &&
        isDeepStrictEqual(
          elsewhere.stdout.match(/^.*section reads: .*$/gm)?.map((line) => line.slice(0, 48)),
          ["NOTE  section reads: not checked here, only on L"]
        ),
      elsewhere.shown
    )
  }

  // The third check that ends a run, on the skips (tests/suite/ci-skips.js). `which` finds no wasm-ld
  // here, so the section skips its one check.
  const skipsIn = (env) => suiteRun(["--sections", "fnrefWasi"], [], { bin, seed, env })
  const inCi = skipsIn({ GITHUB_JOB: "test" })
  check(
    "ci-skips: a run of the suite in CI fails for a skip the list does not name, and says which, where and what to do",
    inCi.status === 1 &&
      inCi.failed.length === 1 &&
      inCi.failed[0].startsWith("skip not listed for the CI job test: skipped: fnref_generic_alias: ") &&
      inCi.stdout.includes("tests/suite/ci-skips.js"),
    inCi.shown
  )
  for (const [what, env] of [
    ["outside CI", { GITHUB_JOB: "test", GITHUB_ACTIONS: "" }],
    ["that a section of the suite started", {}],
  ]) {
    const off = skipsIn(env)
    check(
      `ci-skips: a run ${what} only skips`,
      off.status === 0 && /^SKIP {2}skipped: fnref_generic_alias: /m.test(off.stdout),
      off.shown
    )
  }

  const counted = "PASS  security-counts: every"
  for (const [what, args, env] of [
    ["outside CI", ["--sections", "securityCounts"], { GITHUB_ACTIONS: "" }],
    ["with a one-word filter", ["security-counts"], {}],
  ]) {
    const off = suiteRun(args, [counted], { bin, seed, env })
    check(
      `suite-budget: a run ${what} is not held to it`,
      off.status === 0 && off.stdout.includes(`\n${counted}`) && off.over.length === 0,
      off.shown
    )
  }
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
  const ownSum = Object.values(OWN_ROWS).reduce((a, b) => a + b, 0)
  const ownTotal = (total) => totalProblem({ link: {} }, total)
  check(
    "suite-budget: the total holds the rows of OWN_ROWS too",
    ownTotal(ownSum) === null && ownTotal(ownSum - 1) !== null
  )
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
  ]
  for (const [what, p, fails] of answers) {
    check(
      `suite-budget: ${what}`,
      (over([p]).length === 1) === fails,
      JSON.stringify(overBudget([p], tables))
    )
  }

  /**
   * What green runs took, which no limit may come down to: [what, its row then,
   * the seconds that have to pass]. The figures are of those runs, so a row
   * that moves later does not move them.
   */
  const green = [
    ["the section furthest past its row, and half as much again", 189, 503.9 * 1.5],
    ["a section that had no row", 0, 50.1],
    ["the slowest link program but one, were it new", 0, 80.6],
    ["the slowest, httparena_entry, which needs its row", 132.4, 119],
  ]
  for (const [what, row, seconds] of green) {
    const run = { ...tables, costs: { link: {}, measured: row } }
    const { nearest } = overBudget([piece("measured", seconds)], run)
    check(
      `suite-budget: the limits pass what green runs took: ${what}`,
      seconds <= nearest.limit,
      `${said(nearest)}: TIMES or OVER is too low for an honest run`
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

  const failure = (p, args = tables.args) => {
    const [slow] = overBudget([p], { ...tables, args }).over
    return `${said(slow)}\n${twoFixes(slow)}`
  }
  const isLink = { link: true }
  /** [what a failure says, the failure, the parts of it] */
  const texts = [
    [
      "the piece, its row, the file the row is in and the two fixes",
      failure(piece("big", 1000)),
      [
        `big took 1000 s, its row says 100 and its limit is ${100 * TIMES}`,
        'Its row is "big" in tests/shard-costs.json. ',
        "two fixes: make the test cheaper, or raise the row\nto 1000 in this pull request",
      ],
    ],
    [
      "a row of OWN_ROWS is there",
      failure(piece("playground", 5000)),
      ['"playground" of OWN_ROWS in tests/suite-budget.js'],
    ],
    [
      "that a piece has no row",
      failure(piece("none", 1000)),
      ["none took 1000 s, it has no row and its limit", '"none" in tests/shard-costs.json. '],
    ],
    [
      "a link program's row",
      failure(piece("shown", 1000, isLink)),
      ["its row says 100 ", '"link" → "shown" in tests/shard-costs.json. '],
    ],
    [
      "when a link program's own seconds are the most",
      failure(piece("hidden", 1000, isLink)),
      [
        "its row says 60 ",
        '"hidden" in tests/shard-costs.json, whose 0 is less than the 60 of tests/runner-costs.json. ',
      ],
    ],
    [
      "a row without what a run that hands nothing over adds to it",
      failure(piece("selfHosting", 5000), []),
      [
        `its row says ${100 + TAKEN_BACK.selfHosting.seconds} `,
        `to ${5000 - TAKEN_BACK.selfHosting.seconds} in`,
      ],
    ],
  ]
  for (const [what, text, parts] of texts) {
    check(
      `suite-budget: a failure names ${what}`,
      parts.every((part) => text.includes(part)),
      text
    )
  }
  check(
    "suite-budget: the piece nearest its limit is the one that used most of it",
    overBudget([piece("small", 20), piece("big", 200), piece("none", 5)], tables).nearest.key === "big"
  )

  const clocked = made()
  const line = (at, ok) => () => {
    clocked.at(at)
    clocked.line(ok)
  }
  line(0, true)()
  clocked.at(10)
  clocked.section("a")
  line(14, true)()
  clocked.at(16)
  const slow = clocked.building("slow")
  clocked.at(17)
  const behind = clocked.building("behind")
  clocked.at(18)
  behind()
  clocked.at(19)
  behind()
  clocked.at(26)
  slow()
  clocked.link("slow", line(27, true))
  clocked.link("behind", line(29, false))
  clocked.link("replayed", line(30, true))
  clocked.at(31)
  clocked.section("b")
  clocked.at(34)
  clocked.section("a")
  line(41, true)()
  clocked.rest(line(50, false))
  clocked.at(51)
  clocked.section("silent")
  clocked.at(55)
  clocked.link("replayed", line(56, true))
  clocked.at(58)
  clocked.section("to the end")
  line(60, true)()
  clocked.at(63)
  const timed = clocked.end().map((p) => [p.key, p.link, p.seconds, p.passed, p.failed])
  check(
    "suite-budget: a section lasts to the next one, to its last line or to the run's end, and adds up",
    isDeepStrictEqual(
      timed.filter(([, link]) => !link),
      [
        ["a", false, 14 - 10 + (41 - 34), 2, 0],
        ["b", false, 34 - 31, 0, 0],
        ["silent", false, 0, 0, 0],
        ["to the end", false, 63 - 58, 1, 0],
      ]
    ),
    JSON.stringify(timed)
  )
  check(
    "suite-budget: a link program lasts from its build to its last check, whatever holds its report, and a replayed one is no piece",
    isDeepStrictEqual(
      timed.filter(([, link]) => link),
      [
        ["slow", true, 26 - 16, 1, 0],
        ["behind", true, 19 - 17, 0, 1],
      ]
    ),
    JSON.stringify(timed)
  )

  const ci = { env: { GITHUB_ACTIONS: "true" }, platform: "linux", arch: "x64", filter: "" }
  const elsewhere = [{ env: {} }, { platform: "darwin" }, { arch: "arm64" }, { filter: "net" }]
  check(
    "suite-budget: only a run of whole sections in CI on Linux x64 is held to it",
    enforced(ci) && elsewhere.every((off) => !enforced({ ...ci, ...off }))
  )

  const keptFile = path.join(buildDir, "suite-budget-kept.json")
  fs.rmSync(keptFile, { force: true })
  forget(keptFile, ["one"])
  const written = fs.existsSync(keptFile)
  fs.writeFileSync(keptFile, "cut sh")
  forget(keptFile, [])
  check(
    "suite-budget: results that were never saved, or that hold no program that was over, are left alone",
    !written && fs.readFileSync(keptFile, "utf8") === "cut sh"
  )

  refitChecks()
  skipListChecks()
  wiredChecks(costs, read("runner-costs.json"))
}
