// The server's rows, all on S14's echo, which is not to be shrunk to meet a
// budget. A load generator that ran out of CPU measures itself, so a row answers
// `notMeasured` for a timing in which one of the generator's cores passed 80%.

import { CANDIDATES, GROUP, held, measure, rank } from "./rig.mjs"

const candidates = Object.keys(CANDIDATES)
/** The groups on the core while its lateness and its latency are timed. */
const CLIENTS = 8 * GROUP
/** Five rounds of it are the 60 seconds the lateness is a percentile of. */
const SECONDS = 12
/** The first row to ask for a candidate waits for every build. */
const DEADLINE = 280_000

/** The runs of each candidate, and how many of them each row has read. */
const shared = new Map()

/**
 * The next run of `candidate` that `row` has not read. The lateness and both
 * latencies come from the same run, so a row makes one only when no other has.
 */
const nextRun = async (row, { candidate, quick, signal }) => {
  const { runs, read } = shared.get(candidate) ?? { runs: [], read: new Map() }
  shared.set(candidate, { runs, read })
  const at = read.get(row) ?? 0
  read.set(row, at + 1)
  if (at === runs.length) {
    const size = quick ? { clients: 2 * GROUP, seconds: 1 } : { clients: CLIENTS, seconds: SECONDS }
    const run = await measure(candidate, { ...size, quick, signal })
    runs.push(run.overrun ? { notMeasured: "the echo fell 200 ms behind and gave up" } : run)
  }
  return runs[at]
}

/** Rounded up to a tenth, so that the rounds of one candidate share a note. */
const generatorNote = (busiest) =>
  `the generator's busiest core was at most ${Math.ceil(busiest * 10) * 10}% busy`

/** The 50th and 99th percentiles of the histogram `name`, in microseconds. */
const latency = (row, name) => async (options) => {
  const run = await nextRun(row, options)
  return run.notMeasured === undefined
    ? { values: { p50: rank(run[name], 50), p99: rank(run[name], 99) } }
    : run
}

/** Where the last search of each candidate ended, in groups. */
const lastHeld = new Map()

/**
 * The most groups `candidate` holds, found by doubling a step outwards from
 * where the last search ended and then halving it. One stall of the machine
 * under a short run is not a full core, so a size fails only when it fails twice.
 */
const mostGroups = async (candidate, signal) => {
  let busiest = 0
  const holds = async (groups) => {
    for (let attempt = 0; attempt < 2; attempt++) {
      const run = await measure(candidate, { clients: groups * GROUP, seconds: 3, signal })
      if (run.notMeasured !== undefined) {
        return run
      }
      busiest = Math.max(busiest, run.generator)
      if (held(run)) {
        return true
      }
    }
    return false
  }
  let good = 0
  let bad = Number.POSITIVE_INFINITY
  let step = lastHeld.has(candidate) ? 1 : 8
  let next = lastHeld.get(candidate) ?? 8
  while (bad - good > 1) {
    const answer = await holds(next)
    if (typeof answer !== "boolean") {
      return answer
    }
    if (answer) {
      good = next
      next = bad === Number.POSITIVE_INFINITY ? good + step : Math.floor((good + bad) / 2)
    } else {
      bad = next
      next = good === 0 ? Math.max(1, bad - step) : Math.floor((good + bad) / 2)
    }
    step *= 2
  }
  lastHeld.set(candidate, Math.max(1, good))
  return { groups: good, busiest }
}

export const rows = [
  {
    id: "tick-lateness",
    name: "Tick lateness at 64 Hz",
    group: "server",
    stage: "S14",
    timing: "a tick's start against its schedule, over 60 seconds",
    metrics: { p99: { unit: "ms", budget: 1 } },
    candidates,
    deadline: DEADLINE,
    measure: async (options) => {
      const run = await nextRun("tick-lateness", options)
      return run.notMeasured === undefined
        ? { values: { p99: rank(run.late, 99) / 1000 }, note: generatorNote(run.generator) }
        : run
    },
  },
  {
    id: "answer-time",
    name: "Datagram in to answer out",
    group: "server",
    stage: "S14",
    timing: "at the server, less the wait for the tick",
    metrics: {
      p50: { unit: "µs", budget: null, budgetFrom: "set from S14's baseline; S14 and S16 have to lower it" },
      p99: { unit: "µs", budget: null, budgetFrom: "set from S14's baseline; S14 and S16 have to lower it" },
    },
    // Behind a relay the echo cannot see what the relay adds; `round-trip` can.
    candidates: candidates.filter((name) => !CANDIDATES[name].relay),
    deadline: DEADLINE,
    measure: latency("answer-time", "answer"),
  },
  {
    id: "round-trip",
    name: "Datagram out to answer in",
    group: "server",
    stage: "S14",
    timing: "at the client, less the wait for the tick",
    metrics: {
      p50: { unit: "µs", budget: null, budgetFrom: "recorded, no budget: it races the paths" },
      p99: { unit: "µs", budget: null, budgetFrom: "recorded, no budget: it races the paths" },
    },
    candidates,
    deadline: DEADLINE,
    measure: latency("round-trip", "trip"),
  },
  {
    id: "clients-a-core",
    name: "Clients a core holds",
    group: "server",
    stage: "S14",
    timing:
      "the most clients at 64 Hz, traffic included, before the p99 lateness passes 1 ms or the p99 round trip a tick",
    metrics: {
      clients: {
        unit: "clients",
        budget: null,
        budgetFrom: "set from S14's baseline; S14 and S16 have to raise it",
        higherIsBetter: true,
      },
    },
    candidates,
    deadline: DEADLINE,
    measure: async ({ candidate, quick, signal }) => {
      if (quick) {
        const run = await measure(candidate, { clients: GROUP, seconds: 1, quick, signal })
        return run.notMeasured === undefined ? { values: { clients: GROUP } } : run
      }
      const most = await mostGroups(candidate, signal)
      return most.notMeasured === undefined
        ? { values: { clients: most.groups * GROUP }, note: generatorNote(most.busiest) }
        : most
    },
  },
  {
    id: "memory",
    name: "Memory",
    group: "server",
    stage: "S14",
    timing: "peak resident set with 16 clients, then what each further 16 add",
    metrics: {
      "16 clients": { unit: "MB", budget: 12 },
      "each further 16": { unit: "MB", budget: 4 },
    },
    candidates,
    deadline: DEADLINE,
    measure: async ({ candidate, quick, signal }) => {
      const further = quick ? 1 : 4
      const few = await measure(candidate, { clients: GROUP, seconds: quick ? 1 : 3, quick, signal })
      if (few.notMeasured !== undefined) {
        return few
      }
      const many = await measure(candidate, {
        clients: GROUP * (1 + further),
        seconds: quick ? 1 : 3,
        quick,
        signal,
      })
      return many.notMeasured === undefined
        ? { values: { "16 clients": few.peakMb, "each further 16": (many.peakMb - few.peakMb) / further } }
        : many
    },
  },
]
