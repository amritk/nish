/**
 * The suite's time budget: how long each piece of it may take, how long a run
 * took over each, and which ran far past what the table says.
 *
 * `tests/shard-costs.json` holds a row per dealt section and link program, in
 * seconds of a CI shard; `OWN_ROWS` holds the rest. The harness times the
 * pieces as it reports them and prints what `overBudget` finds after every
 * other check. The committed total and the checks of this file are
 * `tests/suite/suite-budget.js`. How to fix a failure is testing.md →
 * "The time budget".
 *
 * Importing this file reads nothing and starts nothing.
 */
import fs from "node:fs"

/**
 * A piece fails when it takes more than `TIMES` its row and more than `OVER`
 * seconds past it. The sections of eighteen whole green runs and the link
 * programs' own times in four set the two. The furthest a section went was 2.7
 * times its row, two thirds of the way to its limit, which leaves half as much
 * again for a slower runner; 3 times would leave a tenth. The slowest link
 * program but one took 80.6 s, so a new one like it passes before it has a row;
 * at 45 s it would not. The slowest, `httparena_entry`, took up to 119 s and
 * passes by its row alone: a new program like it needs one.
 */
export const TIMES = 4
export const OVER = 90

/**
 * The rows of the sections `scripts/shard-costs.mjs` does not measure: those
 * that shard 1 alone runs, and those that every run of the suite may. Seconds,
 * the median of the same runs, for each over 10 s. Two are newer than those:
 * `suiteBudget` is what it took on a cloud machine, and `netStatic` what it
 * took on shard 1 of one green run. They are not in
 * `tests/shard-costs.json` because `scripts/ci-scope.mjs` adds up its values
 * to size a shard, and `shardOne` there already counts these. It reads this
 * table for what each of them costs where it is dealt by name.
 */
export const OWN_ROWS = {
  playground: 298,
  realtimeBench: 93,
  ctAsmConstantTime: 82,
  netStatic: 80,
  suiteBudget: 61,
  cImport: 60,
  netRelayF64: 45,
  hostDatagramE2e: 44,
  sandbox: 42,
  ciScope: 39,
  stdTextIndexOf: 37,
  netHttp2TlsClock: 35,
  linkSpecimensSize0: 27,
  gameInstall: 26,
  nishSimd: 26,
  cpuLevel: 24,
  fileFixtures: 21,
  threadChannelStringMany: 18,
  interopLib: 17,
  netHttpServerFlush: 15,
  syncMain: 15,
  runFfiStringChecks: 14,
  signals: 12,
  temporalTzdata: 12,
  arenaUsingExitPaths: 11,
  cryptoDit: 11,
  tlsRecordSizeLimit: 11,
}

/**
 * What a section takes on top of its row in a run that does not hand its
 * dearest check to another job, and the flag that hands it over. The rows are
 * of runs that did.
 */
export const TAKEN_BACK = {
  selfHosting: { flag: "--delegate-fixed-point", seconds: 370 },
  sanitizers: { flag: "--delegate-sanitizers", seconds: 380 },
}

/** Every number of `costs`, a table shaped like `tests/shard-costs.json`, and of `own`, added up. */
export const rowsTotal = (costs, own = OWN_ROWS) => {
  const { link, ...sections } = costs
  const seconds = [sections, link, own].flatMap((rows) => Object.values(rows))
  return seconds.reduce((sum, s) => sum + s, 0)
}

/**
 * The row a piece is held to, the file and key to raise it in, and how much of
 * it `TAKEN_BACK` adds, which is no part of the number in the file.
 *
 * A link program's row is the gap before its last line in a log that reports
 * programs in order, so it reads near 0 for one that ended behind a slower one.
 * It is held to its own seconds in `tests/runner-costs.json` when those are more.
 *
 * @param {{ link: boolean, key: string }} piece a link program by name, or a section by key
 * @param {{ costs: object, runner: object, args: string[] }} run the two tables, and the run's arguments
 * @returns {{ seconds: number, where: string, extra: number }}
 */
export const rowOf = ({ link, key }, { costs, runner, args }) => {
  if (link) {
    const [dealt, itself] = [costs.link[key] ?? 0, runner.link[key] ?? 0]
    const from =
      itself > dealt ? `, whose ${dealt} is less than the ${itself} of tests/runner-costs.json` : ""
    return {
      seconds: Math.max(dealt, itself),
      where: `"link" → "${key}" in tests/shard-costs.json${from}`,
      extra: 0,
    }
  }
  const back = TAKEN_BACK[key]
  const extra = back === undefined || args.includes(back.flag) ? 0 : back.seconds
  const mine = costs[key] === undefined && OWN_ROWS[key] !== undefined
  return {
    seconds: (costs[key] ?? OWN_ROWS[key] ?? 0) + extra,
    where: mine ? `"${key}" of OWN_ROWS in tests/suite-budget.js` : `"${key}" in tests/shard-costs.json`,
    extra,
  }
}

/** The seconds past which a piece with the row `seconds` fails: over both limits. */
const limitOf = (seconds) => Math.max(TIMES * seconds, seconds + OVER)

/**
 * Times the pieces of a run. A section lasts from where it starts to where the
 * next one does, or to its last line when a link program's come next, and one
 * that starts again adds up. A link program lasts from the start of its own
 * build to its last check, however late it is reported: the reports are in
 * order, so a slow program holds back those that ended after it. One that was
 * replayed, or ran only in a program it shares, built nothing of its own: it
 * has no time and is no piece.
 *
 * @param {() => number} now the clock, in seconds
 */
export const stopwatch = (now) => {
  const pieces = new Map()
  const took = new Map()
  let open = null
  let printed = now()
  const close = (at) => {
    if (open !== null) {
      open.piece.seconds += at - open.from
      open = null
    }
  }
  return {
    /** The section `key` starts. */
    section: (key) => {
      const at = now()
      close(at)
      const piece = pieces.get(key) ?? { link: false, key, seconds: 0, passed: 0, failed: 0 }
      pieces.set(key, piece)
      open = { piece, from: at }
      // One that prints nothing before a link program gives it all its time.
      printed = at
    },
    /** The build of the link program `name` starts. Call what this returns after each check of it. */
    building: (name) => {
      const from = now()
      return () => took.set(name, now() - from)
    },
    /** `report` prints the lines of the link program `name`. */
    link: (name, report) => {
      close(printed)
      if (took.has(name)) {
        const piece = { link: true, key: name, seconds: took.get(name), passed: 0, failed: 0 }
        pieces.set(`link/${name}`, piece)
        open = { piece }
      }
      report()
      open = null
    },
    /** `report` prints lines that have no row: the open piece ended at its last line. */
    rest: (report) => {
      close(printed)
      report()
    },
    /** A check was printed, which passed if `ok`. A skip is no line of a piece. */
    line: (ok) => {
      printed = now()
      if (open !== null) {
        open.piece[ok ? "passed" : "failed"]++
      }
    },
    /** The run is over: every piece, timed. */
    end: () => {
      close(now())
      return [...pieces.values()]
    },
  }
}

/**
 * What the pieces of a run come to: the ones over their limit, and the one
 * nearest to its own. A piece that failed is not judged, since its own failure
 * is the news and a timeout is one, nor is one that passed nothing, which was
 * skipped or handed to another job.
 *
 * @param {ReturnType<ReturnType<typeof stopwatch>["end"]>} pieces
 * @param {Parameters<typeof rowOf>[1]} run
 */
export const overBudget = (pieces, run) => {
  const judged = pieces
    .filter((p) => p.failed === 0 && p.passed > 0)
    .map((p) => {
      const row = rowOf(p, run)
      return { ...p, row, limit: limitOf(row.seconds) }
    })
    .sort((a, b) => b.seconds / b.limit - a.seconds / a.limit)
  return { over: judged.filter((p) => p.seconds > p.limit), nearest: judged[0] }
}

/** One piece's time beside its row, as a failure's name and the summary line say it. */
export const said = (p) => {
  const row = p.row.seconds === 0 ? "it has no row" : `its row says ${p.row.seconds}`
  return `${p.link ? "link/" : ""}${p.key} took ${p.seconds.toFixed(0)} s, ${row} and its limit is ${p.limit.toFixed(0)}`
}

/**
 * What a failed budget check says to do. The row it asks for is the time less
 * what `TAKEN_BACK` adds, since that is added to any row.
 */
export const twoFixes = (p) =>
  `Its row is ${p.row.where}. There are two fixes: make the test cheaper, or raise the row\n` +
  `to ${Math.ceil(p.seconds - p.row.extra)} in this pull request and say why in its body. Neither needs an approval. How to do each,\n` +
  'and what to check first when this pull request did not touch it: testing.md → "The time budget".'

/**
 * Takes the link programs `names` out of `file`, the results that
 * `--link-results` keeps (tests/link-results.js), so that the next run builds
 * and times them again. A program's result is saved before its time is judged,
 * and a replayed one is not judged: left there, running the job again would
 * clear the failure.
 */
export const forget = (file, names) => {
  if (names.length === 0 || !fs.existsSync(file)) {
    return
  }
  const saved = JSON.parse(fs.readFileSync(file, "utf8"))
  for (const name of names) {
    delete saved.entries[name]
  }
  fs.writeFileSync(file, JSON.stringify(saved))
}

/**
 * Whether this run's times are the ones the rows are of: a job of CI on Linux
 * x64 that runs whole sections. A one-word filter runs part of a section, and
 * any other machine has a speed of its own.
 */
export const enforced = ({ env, platform, arch, filter }) =>
  env.GITHUB_ACTIONS === "true" && platform === "linux" && arch === "x64" && !filter
