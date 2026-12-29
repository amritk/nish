#!/usr/bin/env node
/**
 * What CI cost over a period: machine time per merged pull request, the share
 * of it that went to failed and cancelled runs, how long jobs queued, and how
 * many machines were busy at once.
 *
 *     node scripts/ci-cost.mjs --since 7d
 *     node scripts/ci-cost.mjs --since 2026-12-21 --until 2026-12-29 --json
 *     node scripts/ci-cost.mjs --since 7d --record ci.jsonl   # keep every answer, and resume from them
 *     node scripts/ci-cost.mjs --since 2026-12-27T15:00:00Z --until 2026-12-27T17:00:00Z --replay ci.jsonl
 *
 * `--since` and `--until` take a UTC date, an ISO time or an age (`36h`, `7d`),
 * and `--until` (now when it is left out) is not itself in the period.
 * `--record` appends each answer to the file and asks only for what the file
 * does not have, so a long read that was cut short starts where it stopped. An
 * answer about a run that was still going is as old as the file. `--replay`
 * reads the file alone and never the network.
 *
 * **Why it refuses instead of estimating.** A low number looks like a good
 * week. `gh api --paginate` can stop after a page without an error, and a query
 * for runs lists 1000 at most however many it counts, so every list here is
 * asked for page by page, in periods short enough to be listed whole, and
 * compared with the count GitHub gives for it. When a page is missing the
 * script names it, prints no figure at all, and exits 1.
 *
 * What the figures count:
 *
 * - A period's runs are those created in it, of every workflow, and a run's
 *   jobs are those of all its attempts. A re-run lists the jobs it did not
 *   repeat a second time, and those are counted once.
 * - Machine time is from a job's start to its end, on a machine of any size. A
 *   skipped job took no machine. A job still running is left out, and counted.
 * - A pull request's own runs are the ones on its branch from the moment it was
 *   opened to its merge, including those from before the period.
 * - Queue wait is from the moment a job could start (its `needs` were done) to
 *   its start, under the UTC hour it began to wait in.
 */
import { execFile } from "node:child_process"
import fs from "node:fs"
import { setTimeout as pause } from "node:timers/promises"
import { parseArgs, promisify } from "node:util"

const USAGE =
  "usage: node scripts/ci-cost.mjs --since <7d|date> [--until <date>] [--json] [--record <file> | --replay <file>]"
const REPO = process.env.GITHUB_REPOSITORY ?? "amritk/nish"
const CI = ".github/workflows/ci.yml"
const PAGE = 100
/** The most rows GitHub lists for one query of runs, however many pages are asked for. */
const LISTED = 1000
/** Requests in flight: GitHub's secondary limit is 900 a minute, and one takes about half a second. */
const AT_ONCE = 10
/** The waits before a refused request is asked again, in ms: the last outlasts a secondary limit. */
const RETRY = [2000, 15000, 60000]

const SECOND = 1000
const MINUTE = 60 * SECOND
const HOUR = 60 * MINUTE

/** GitHub's own spelling of a time, without milliseconds. */
const iso = (ms) => new Date(ms).toISOString().replace(/\.\d+Z$/, "Z")

/** The time `text` names, an age being counted back from `present`; NaN when it names none. */
const timeOf = (text, present) => {
  const age = /^(\d+)([hd])$/.exec(text)
  if (age !== null) {
    return present - Number(age[1]) * (age[2] === "h" ? HOUR : 24 * HOUR)
  }
  return /^\d{4}-\d\d-\d\d(T[\d:.]+Z)?$/.test(text) ? Date.parse(text) : Number.NaN
}

// ---- Reading ---------------------------------------------------------------

/** The fields the report reads of each kind of row, which is all a recording keeps. */
const KEPT = {
  runs: "id path event status conclusion head_branch head_repository.full_name created_at",
  jobs: "name run_attempt conclusion runner_id created_at started_at completed_at",
  pulls: "number created_at updated_at merged_at head.ref head.repo.full_name",
}

/** `row` with the fields `kept` names and no others; a dot steps into an object, which may be null. */
const pick = (row, kept) => {
  const out = {}
  for (const field of kept.split(" ")) {
    const steps = field.split(".")
    const last = steps.pop()
    let from = row
    let to = out
    for (const step of steps) {
      from = from[step]
      to[step] ??= {}
      to = to[step]
    }
    to[last] = from?.[last]
  }
  return out
}

/** An answer cut down to what the report reads. */
const trim = (answer) => {
  if (Array.isArray(answer)) {
    return answer.map((pull) => pick(pull, KEPT.pulls))
  }
  const kept = pick(answer, "total_count")
  if (answer.workflow_runs !== undefined) {
    kept.workflow_runs = answer.workflow_runs.map((run) => pick(run, KEPT.runs))
  }
  if (answer.jobs !== undefined) {
    kept.jobs = answer.jobs.map((job) => pick(job, KEPT.jobs))
  }
  return kept
}

const askGitHub = async (request) => {
  const { stdout } = await promisify(execFile)("gh", ["api", request], {
    maxBuffer: 1 << 28,
    timeout: MINUTE,
  })
  return trim(JSON.parse(stdout))
}

/**
 * Answers requests from GitHub, a recording, or both, and keeps what could not
 * be read. `missing` is the reason the report is refused, so everything that
 * reads a list adds to it rather than returning a short one.
 */
class Reader {
  missing = []
  #answers = new Map()
  #offline
  #record

  constructor({ record, replay }) {
    this.#offline = replay !== undefined
    this.#record = record
    const file = replay ?? record
    if (file !== undefined && (this.#offline || fs.existsSync(file))) {
      for (const line of fs.readFileSync(file, "utf8").split("\n").filter(Boolean)) {
        const { request, answer } = JSON.parse(line)
        this.#answers.set(request, answer)
      }
    }
  }

  /** The answer to `request`, or null with the request added to `missing`. */
  async ask(request) {
    const known = this.#answers.get(request)
    if (known !== undefined) {
      return known
    }
    if (this.#offline) {
      this.missing.push(`${request}: not in the recording`)
      return null
    }
    for (let attempt = 0; ; attempt++) {
      try {
        const answer = await askGitHub(request)
        if (this.#record !== undefined) {
          fs.appendFileSync(this.#record, `${JSON.stringify({ request, answer })}\n`)
        }
        return answer
      } catch (error) {
        if (attempt === RETRY.length) {
          this.missing.push(`${request}: ${(error.stderr || error.message).trim()}`)
          return null
        }
        await pause(RETRY[attempt])
      }
    }
  }

  /** Every row of the list `key` that `request` names, given its first page. */
  async rest(request, key, first) {
    const rows = [...first[key]]
    for (let page = 2; rows.length < first.total_count; page++) {
      const next = await this.ask(`${request}&page=${page}`)
      if (next === null) {
        return rows
      }
      if (next[key].length === 0) {
        this.missing.push(`${request}: ${rows.length} rows of ${first.total_count}`)
        return rows
      }
      rows.push(...next[key])
    }
    return rows
  }

  /** The runs created from `from` up to `to`, in halves when there are too many to list. */
  async runs(from, to, query = "") {
    const request = `repos/${REPO}/actions/runs?${query}created=${iso(from)}..${iso(to - SECOND)}&per_page=${PAGE}`
    const first = await this.ask(`${request}&page=1`)
    if (first === null) {
      return []
    }
    if (first.total_count <= LISTED) {
      return this.rest(request, "workflow_runs", first)
    }
    const middle = from + Math.floor((to - from) / 2 / SECOND) * SECOND
    if (middle === from) {
      this.missing.push(`${request}: ${first.total_count} runs in one second, and ${LISTED} can be listed`)
      return []
    }
    return [...(await this.runs(from, middle, query)), ...(await this.runs(middle, to, query))]
  }

  /** The jobs of every attempt of the run `id`. */
  async jobs(id) {
    const request = `repos/${REPO}/actions/runs/${id}/jobs?filter=all&per_page=${PAGE}`
    const first = await this.ask(`${request}&page=1`)
    return first === null ? [] : this.rest(request, "jobs", first)
  }

  /**
   * The pull requests merged from `from` up to `to`. The list has no count of
   * its own, so the search index gives the number to expect.
   */
  async merged(from, to) {
    const found = new Map()
    for (let page = 1; ; page++) {
      const rows = await this.ask(
        `repos/${REPO}/pulls?state=closed&sort=updated&direction=desc&per_page=${PAGE}&page=${page}`
      )
      if (rows === null) {
        return []
      }
      for (const pull of rows) {
        const at = Date.parse(pull.merged_at ?? "")
        if (at >= from && at < to) {
          found.set(pull.number, pull)
        }
      }
      // A pull request is updated by its merge, so none further down is in the period.
      if (rows.length < PAGE || Date.parse(rows.at(-1).updated_at) < from) {
        break
      }
    }
    const range = `${iso(from)}..${iso(to - SECOND)}`
    const search = `search/issues?q=repo:${REPO}+is:pr+is:merged+merged:${range}&per_page=1`
    const expected = await this.ask(search)
    if (expected !== null && found.size < expected.total_count) {
      this.missing.push(`merged pull requests: ${found.size} listed of ${expected.total_count}`)
    }
    return [...found.values()]
  }
}

/** `work` over every item, `AT_ONCE` at a time. */
const each = async (items, work) => {
  const queue = items.values()
  const worker = async () => {
    for (const item of queue) {
      await work(item)
    }
  }
  await Promise.all(Array.from({ length: AT_ONCE }, worker))
}

/** The jobs that got a machine, each once. */
const machineJobs = (jobs) => {
  const seen = new Map()
  for (const job of jobs.toSorted((a, b) => a.run_attempt - b.run_attempt)) {
    // A re-run repeats the row of a job it kept, with a new `created_at` and the
    // machine and start of the first one. The first is the one that queued.
    const key = `${job.runner_id} ${job.started_at} ${job.name}`
    if (job.runner_id && !seen.has(key)) {
      seen.set(key, {
        name: job.name.replace(/shard \d+\/\d+/, "shard *"),
        conclusion: job.conclusion,
        queued: Date.parse(job.created_at),
        start: Date.parse(job.started_at),
        end: job.completed_at === null ? null : Date.parse(job.completed_at),
      })
    }
  }
  return [...seen.values()]
}

/** Whether a job was cancelled before a machine took it: it queued, and has no wait to report. */
const gaveUp = (job) =>
  !job.runner_id &&
  job.conclusion === "cancelled" &&
  Date.parse(job.completed_at) > Date.parse(job.created_at)

/** Everything the report is made from: the period's runs with their jobs, and each merge with its runs. */
const collect = async (reader, from, to) => {
  const runs = new Map()
  for (const run of await reader.runs(from, to)) {
    runs.set(run.id, run)
  }
  const inPeriod = new Set(runs.keys())
  const pulls = await reader.merged(from, to)
  await each(pulls, async (pull) => {
    const opened = Date.parse(pull.created_at)
    if (opened < from) {
      const branch = `branch=${encodeURIComponent(pull.head.ref)}&`
      for (const run of await reader.runs(opened, from, branch)) {
        runs.set(run.id, run)
      }
    }
  })
  await each([...runs.values()], async (run) => {
    const jobs = await reader.jobs(run.id)
    run.jobs = machineJobs(jobs)
    run.gaveUp = jobs.filter(gaveUp).length
  })
  const merges = pulls.map((pull) => ({
    number: pull.number,
    runs: [...runs.values()].filter(
      (run) =>
        run.head_branch === pull.head.ref &&
        run.head_repository.full_name === pull.head.repo.full_name &&
        run.created_at >= pull.created_at &&
        run.created_at <= pull.merged_at
    ),
  }))
  return { runs: [...runs.values()].filter((run) => inPeriod.has(run.id)), merges }
}

// ---- Figures ---------------------------------------------------------------

const sum = (values) => values.reduce((total, value) => total + value, 0)
const mean = (values) => (values.length === 0 ? null : sum(values) / values.length)

const median = (values) => {
  const sorted = values.toSorted((a, b) => a - b)
  const half = sorted.length >> 1
  return sorted.length % 2 === 1 ? sorted[half] : mean(sorted.slice(half - 1, half + 1))
}

/** The 90th percentile by nearest rank: the least value that 90% of them do not pass. */
const p90 = (values) => values.toSorted((a, b) => a - b)[Math.ceil(values.length * 0.9) - 1]

const minutesOf = (jobs) => sum(jobs.map((job) => (job.end === null ? 0 : job.end - job.start))) / MINUTE

const FAILED = new Set(["failure", "timed_out"])

/** The minutes of `runs`, and how many of them were in runs that failed or were cancelled. */
const spent = (runs) => {
  const minutes = (kept) => minutesOf(kept.flatMap((run) => run.jobs))
  return {
    runs: runs.length,
    minutes: minutes(runs),
    failed: minutes(runs.filter((run) => FAILED.has(run.conclusion))),
    cancelled: minutes(runs.filter((run) => run.conclusion === "cancelled")),
  }
}

/** The most jobs that had a machine at one moment, and when. */
const mostAtOnce = (jobs) => {
  const changes = jobs.flatMap((job) => [
    { at: job.start, by: 1 },
    ...(job.end === null ? [] : [{ at: job.end, by: -1 }]),
  ])
  // A machine given back in the second another is taken is not a second machine.
  changes.sort((a, b) => a.at - b.at || a.by - b.by)
  let busy = 0
  let most = { machines: 0, at: null }
  for (const { at, by } of changes) {
    busy += by
    if (busy > most.machines) {
      most = { machines: busy, at: iso(at) }
    }
  }
  return most
}

const waits = (jobs) => {
  const seconds = jobs.map((job) => (job.start - job.queued) / SECOND)
  return { jobs: jobs.length, medianWait: median(seconds), p90Wait: p90(seconds) }
}

const report = ({ runs, merges }, from, to) => {
  const jobs = runs.flatMap((run) => run.jobs)
  const perMerge = merges.map((merge) => minutesOf(merge.runs.flatMap((run) => run.jobs)))
  const all = spent(runs)
  const byName = Object.groupBy(jobs, (job) => job.name)
  const byHour = Object.groupBy(jobs, (job) => iso(job.queued).slice(11, 13))
  return {
    since: iso(from),
    until: iso(to),
    merges: {
      count: merges.length,
      medianMinutes: median(perMerge),
      meanMinutes: mean(perMerge),
      runs: mean(merges.map((merge) => merge.runs.length)),
      ciRuns: mean(merges.map((merge) => merge.runs.filter((run) => run.path === CI).length)),
      allMinutes: merges.length === 0 ? null : all.minutes / merges.length,
    },
    all,
    pullRequestCi: spent(runs.filter((run) => run.path === CI && run.event === "pull_request")),
    unfinishedRuns: runs.filter((run) => run.status !== "completed").length,
    cancelledInQueue: sum(runs.map((run) => run.gaveUp)),
    mostAtOnce: mostAtOnce(jobs),
    jobs: Object.entries(byName)
      .map(([name, of]) => ({
        name,
        failed: of.filter((job) => FAILED.has(job.conclusion)).length,
        cancelled: of.filter((job) => job.conclusion === "cancelled").length,
        minutes: minutesOf(of),
        ...waits(of),
      }))
      .sort((a, b) => b.failed - a.failed || b.minutes - a.minutes || (a.name < b.name ? -1 : 1)),
    hours: Object.keys(byHour)
      .sort()
      .map((hour) => ({ hour, ...waits(byHour[hour]) })),
  }
}

// ---- Printing --------------------------------------------------------------

const number = (value, digits = 0) => (value === null ? "-" : value.toFixed(digits))
const share = (part, whole) => (whole === 0 ? "-" : `${((100 * part) / whole).toFixed(1)}%`)

/** A Markdown table, its first column text and the rest numbers. */
const table = (head, rows) => {
  const line = (cells) => `| ${cells.join(" | ")} |`
  return [line(head), line(head.map((_, i) => (i === 0 ? "---" : "---:"))), ...rows.map(line)]
}

const render = (r) => {
  const lost = (label, s) => [
    label,
    s.runs,
    number(s.minutes / 60),
    share(s.failed, s.minutes),
    share(s.cancelled, s.minutes),
    share(s.failed + s.cancelled, s.minutes),
  ]
  const wait = (row) => [number(row.medianWait), number(row.p90Wait)]
  const { merges, mostAtOnce: most } = r
  return [
    `CI from ${r.since} to ${r.until}`,
    "",
    ...table(
      ["Per merged pull request", "Figure"],
      [
        ["merged pull requests", merges.count],
        ["machine minutes of its own runs, median", number(merges.medianMinutes)],
        ["machine minutes of its own runs, mean", number(merges.meanMinutes)],
        ["all machine minutes, divided by merges", number(merges.allMinutes)],
        ["runs, mean", number(merges.runs, 1)],
        ["runs of `ci.yml`, mean", number(merges.ciRuns, 1)],
      ]
    ),
    "",
    ...table(
      ["Runs", "Count", "Machine hours", "In failed", "In cancelled", "In either"],
      [lost("every workflow", r.all), lost("`ci.yml` on pull requests", r.pullRequestCi)]
    ),
    "",
    `Most machines in use at once: ${most.machines}${most.at === null ? "" : `, at ${most.at}`}.`,
    `Jobs cancelled before a machine took them, so with no wait below: ${r.cancelledInQueue}.`,
    ...(r.unfinishedRuns === 0
      ? []
      : [`Runs still going, whose unfinished jobs add no minutes: ${r.unfinishedRuns}.`]),
    "",
    ...table(
      ["Job", "Ran", "Failed", "Cancelled", "Machine hours", "Queue median (s)", "Queue p90 (s)"],
      r.jobs.map((j) => [j.name, j.jobs, j.failed, j.cancelled, number(j.minutes / 60, 1), ...wait(j)])
    ),
    "",
    ...table(
      ["Queued in hour (UTC)", "Jobs", "Queue median (s)", "Queue p90 (s)"],
      r.hours.map((h) => [h.hour, h.jobs, ...wait(h)])
    ),
  ].join("\n")
}

// ---- The command -----------------------------------------------------------

const usage = (problem) => {
  console.error(`ci-cost: ${problem}\n${USAGE}`)
  process.exit(2)
}

const readOptions = () => {
  const text = { type: "string" }
  try {
    const options = { since: text, until: text, json: { type: "boolean" }, record: text, replay: text }
    return parseArgs({ options }).values
  } catch (error) {
    return usage(error.message)
  }
}

const options = readOptions()
if (options.since === undefined) {
  usage("--since is needed")
}
if (options.record !== undefined && options.replay !== undefined) {
  usage("--record asks GitHub and --replay does not, so only one can be given")
}
const now = Math.floor(Date.now() / SECOND) * SECOND
const since = timeOf(options.since, now)
const until = options.until === undefined ? now : timeOf(options.until, now)
if (!(since < until)) {
  usage(`no period from "${options.since}" to "${options.until ?? "now"}"`)
}

const github = new Reader(options)
const collected = await collect(github, since, until)
const { missing } = github
if (missing.length > 0) {
  console.error(`ci-cost: ${missing.length} missing, so every figure would be low and none is printed:`)
  console.error(missing.map((what) => `  ${what}`).join("\n"))
  process.exitCode = 1
} else {
  const figures = report(collected, since, until)
  console.log(options.json ? JSON.stringify(figures, null, 2) : render(figures))
}
