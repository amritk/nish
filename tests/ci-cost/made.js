/**
 * A period small enough to work out by hand, as the answers GitHub would give
 * for it: 10:00 to 12:00 on 2026-01-05, with three merged pull requests and five
 * runs. Each row is there for one rule of `scripts/ci-cost.mjs`, which its
 * comment names, and `FIGURES` is what the rules make of them.
 */
import { snakeKeys } from "../suite/harness.js"

export const REPO = "amritk/nish"
export const PERIOD = ["--since", "2026-01-05T10:00:00Z", "--until", "2026-01-05T12:00:00Z"]

/** The first line of the recording of `period`, which was started at `started`. */
export const header = ([, since, , until] = PERIOD, started = "2026-01-06T00:00:00Z") => ({
  started,
  since,
  until,
})

const CI = ".github/workflows/ci.yml"
const on = (time) => `2026-01-05T${time}Z`

/** A page of a list, with the count of the whole list beside it. */
export const counted = (totalCount) => snakeKeys({ totalCount })
export const runsPage = (totalCount, workflowRuns) => snakeKeys({ totalCount, workflowRuns })
export const jobsPage = (totalCount, jobs) => snakeKeys({ totalCount, jobs })

export const run = (
  id,
  created,
  { path = CI, event = "pull_request", conclusion, branch = "a/b", repo = REPO }
) =>
  snakeKeys({
    id,
    path,
    event,
    status: conclusion === null ? "in_progress" : "completed",
    conclusion,
    headBranch: branch,
    headRepository: snakeKeys({ fullName: repo }),
    createdAt: on(created),
  })

/** How many jobs were made, for an id that no other row has, a kept job's repeat included. */
let made = 0

export const job = (name, attempt, conclusion, runner, [queued, start, end]) =>
  snakeKeys({
    id: ++made,
    name,
    runAttempt: attempt,
    conclusion,
    runnerId: runner,
    createdAt: on(queued),
    startedAt: on(start),
    completedAt: end === null ? null : on(end),
  })

const pull = (number, [created, merged, updated], ref, repo = REPO) =>
  snakeKeys({
    number,
    createdAt: on(created),
    updatedAt: on(updated),
    mergedAt: merged === null ? null : on(merged),
    head: { ref, repo: repo === null ? {} : snakeKeys({ fullName: repo }) },
  })

const shard = (n) => `test (ubuntu-latest, shard ${n}/2)`

/** Pull request 1's run from before the period: 10 minutes that are its own and not the period's. */
const EARLIER = run(1, "09:30:00", { conclusion: "success" })

export const RUNS = [
  // After pull request 1's merge on the same branch, so not its own, and still going.
  run(5, "11:40:00", { conclusion: null }),
  run(4, "11:00:00", { event: "push", conclusion: "success", branch: "main" }),
  // Pull request 2's: a fork's branch of the same name as pull request 1's.
  run(6, "10:55:00", { path: ".github/workflows/pr-title.yml", conclusion: "success", repo: "other/nish" }),
  run(3, "10:50:00", { conclusion: "cancelled" }),
  run(2, "10:05:00", { conclusion: "failure" }),
]

const JOBS = {
  1: [job("lint", 1, "success", 10, ["09:30:00", "09:30:00", "09:40:00"])],
  2: [
    job(shard(1), 2, "timed_out", 13, ["10:36:00", "10:36:00", "10:41:00"]),
    // The second attempt kept this job, so it is the last row again and counts once, as it queued then.
    job(shard(2), 2, "success", 12, ["10:36:00", "10:05:30", "10:15:30"]),
    // Starts in the second shard 2/2 ends, which leaves two machines in use and not three.
    job("examples", 1, "success", 16, ["10:15:30", "10:15:30", "10:20:30"]),
    job(shard(1), 1, "failure", 11, ["10:05:00", "10:05:10", "10:35:10"]),
    job(shard(2), 1, "success", 12, ["10:05:00", "10:05:30", "10:15:30"]),
  ],
  3: [
    job("lint", 1, "cancelled", 14, ["10:50:00", "10:50:20", "11:10:20"]),
    // Cancelled while it queued; cancelled as it was made; skipped. None had a machine.
    job("scope", 1, "cancelled", null, ["10:50:00", "10:50:00", "10:50:05"]),
    job("links", 1, "cancelled", null, ["10:50:00", "10:50:00", "10:50:00"]),
    job("wasi", 1, "skipped", null, ["10:50:00", "10:50:00", "10:50:05"]),
  ],
  4: [job("runtime", 1, "success", 15, ["11:00:00", "11:10:20", "11:15:20"])],
  5: [job("lint", 1, null, 17, ["11:40:00", "11:40:04", null])],
  6: [job("title", 1, "success", 18, ["10:55:00", "10:55:06", "10:56:06"])],
}

/** Closed and not merged, to fill a page. */
const closed = (count, updated) =>
  Array.from({ length: count }, (_, i) => pull(1000 + i, ["08:00:00", null, updated], "d"))

export const PULLS = [
  [
    // Merged in the first second after the period.
    pull(7, ["11:00:00", "12:00:00", "12:00:00"], "e"),
    pull(2, ["10:00:00", "11:50:00", "11:50:00"], "a/b", "other/nish"),
    ...closed(98, "11:45:00"),
  ],
  [
    pull(1, ["09:00:00", "11:30:00", "11:30:00"], "a/b"),
    // Merged in the period's first second, with no run of its own.
    pull(5, ["09:59:00", "10:00:00", "10:00:00"], "c"),
    // Merged in the last second before the period, and updated since.
    pull(8, ["09:00:00", "09:59:59", "10:00:00"], "f"),
    // From a fork that is deleted now.
    pull(9, ["09:00:00", null, "09:30:00"], "g", null),
    // The last row is from before the period, so no third page is asked for.
    ...closed(96, "09:00:00"),
  ],
]

export const runsAsked = (from, to, page = 1, branch = "") =>
  `repos/${REPO}/actions/runs?${branch}created=${on(from)}..${on(to)}&per_page=100&page=${page}`
export const pullsAsked = (page) =>
  `repos/${REPO}/pulls?state=closed&sort=updated&direction=desc&per_page=100&page=${page}`
export const jobsAsked = (id, page = 1) =>
  `repos/${REPO}/actions/runs/${id}/jobs?filter=all&per_page=100&page=${page}`
export const SEARCH = `search/issues?q=repo:${REPO}+is:pr+is:merged+merged:${on("10:00:00")}..${on("11:59:59")}&per_page=1`

/** Every request the period needs, with its answer. The period's runs and run 2's jobs take two pages. */
export const answers = () =>
  new Map([
    [runsAsked("10:00:00", "11:59:59"), runsPage(5, RUNS.slice(0, 3))],
    [runsAsked("10:00:00", "11:59:59", 2), runsPage(5, RUNS.slice(3))],
    [pullsAsked(1), PULLS[0]],
    [pullsAsked(2), PULLS[1]],
    [SEARCH, counted(3)],
    [runsAsked("09:00:00", "09:59:59", 1, "branch=a%2Fb&"), runsPage(1, [EARLIER])],
    [runsAsked("09:59:00", "09:59:59", 1, "branch=c&"), runsPage(0, [])],
    [jobsAsked(2, 2), jobsPage(5, JOBS[2].slice(3))],
    ...Object.entries(JOBS).map(([id, jobs]) => [
      jobsAsked(id),
      jobsPage(jobs.length, jobs.slice(0, id === "2" ? 3 : jobs.length)),
    ]),
  ])

export const FIGURES = {
  since: on("10:00:00"),
  until: on("12:00:00"),
  // Pull request 1: 10 + 50 + 20 minutes in three runs. 2: 1 minute in one. 5: none.
  merges: { count: 3, medianMinutes: 1, meanMinutes: 27, runs: 4 / 3, ciRuns: 1, allMinutes: 76 / 3 },
  all: { runs: 5, minutes: 76, failed: 50, cancelled: 20 },
  pullRequestCi: { runs: 3, minutes: 70, failed: 50, cancelled: 20 },
  unfinishedRuns: 1,
  cancelledInQueue: 1,
  mostAtOnce: { machines: 2, at: on("10:05:30") },
  jobs: [
    // Waits of 0, 10 and 30 s.
    {
      name: "test (ubuntu-latest, shard *)",
      failed: 2,
      cancelled: 0,
      minutes: 45,
      jobs: 3,
      medianWait: 10,
      p90Wait: 30,
    },
    { name: "lint", failed: 0, cancelled: 1, minutes: 20, jobs: 2, medianWait: 12, p90Wait: 20 },
    { name: "examples", failed: 0, cancelled: 0, minutes: 5, jobs: 1, medianWait: 0, p90Wait: 0 },
    { name: "runtime", failed: 0, cancelled: 0, minutes: 5, jobs: 1, medianWait: 620, p90Wait: 620 },
    { name: "title", failed: 0, cancelled: 0, minutes: 1, jobs: 1, medianWait: 6, p90Wait: 6 },
  ],
  hours: [
    // 0, 0, 6, 10, 20 and 30 s; then 4 and 620 s.
    { hour: "10", jobs: 6, medianWait: 8, p90Wait: 30 },
    { hour: "11", jobs: 2, medianWait: 312, p90Wait: 620 },
  ],
}
