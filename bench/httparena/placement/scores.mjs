// The number HttpArena ranks each profile on, from the result files its
// benchmark.sh saves. The formulas are its own: site/leaderboard/index.html for
// json-comp, scripts/latency_score.py for the paced and the held profiles.

const UNITS = {
  time: new Map([
    ["us", 1],
    ["ms", 1e3],
    ["s", 1e6],
  ]),
  // The board reads a bandwidth in decimal units and a memory in binary ones.
  rate: new Map([
    ["B/s", 1],
    ["KB/s", 1e3],
    ["MB/s", 1e6],
    ["GB/s", 1e9],
  ]),
  size: new Map([
    ["KiB", 1 / 1024],
    ["MiB", 1],
    ["GiB", 1024],
  ]),
}

const quantity = (kind, text) => {
  const match = /^\s*([\d.]+)\s*([A-Za-z/]+)\s*$/.exec(String(text ?? ""))
  const value = match === null ? Number.NaN : Number(match[1]) * (UNITS[kind].get(match[2]) ?? Number.NaN)
  return value > 0 ? value : null
}

const positive = (value) => (Number(value) > 0 ? Number(value) : null)

export const median = (values) => {
  const sorted = [...values].sort((a, b) => a - b)
  const middle = sorted.length >> 1
  return sorted.length % 2 === 1 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2
}

const clamp = (value) => Math.min(1, Math.max(0, value))

/** 1 at the best and less in proportion above it; 0 for a value the run did not report. */
const linear = (value, best) => (value === null || best === null ? 0 : clamp(best / value))

/** 1 at the best, falling to 0 over `decades` factors of ten above it. */
const decade = (value, best, decades) =>
  value === null || best === null ? 0 : clamp(1 - Math.log10(Math.max(value, best) / best) / decades)

// Full credit at 95% of the rate the run offered, which its result records.
const rateFactor = (r) => (r.target_rate > 0 ? clamp(r.rps / (0.95 * r.target_rate)) : 0)

const cpuOf = (r) => positive(r.cpu_per_req_us)
const timeOf = (field) => (r) => quantity("time", r[field])
const heldOf = (r) => positive(r.connections_reached) ?? positive(r.connections_open)
const memoryOf = (r) => {
  const memory = quantity("size", r.memory)
  const held = heldOf(r)
  return memory === null || held === null ? null : memory / held
}
const bytesOf = (r) => {
  const bandwidth = quantity("rate", r.bandwidth)
  return bandwidth === null ? null : bandwidth / r.rps
}

const whole = (value) => Math.round(value).toLocaleString("en-US")
const micros = (value) => `${value.toFixed(2)} us`
const duration = (value) => (value >= 1000 ? `${(value / 1000).toFixed(2)} ms` : `${value.toFixed(0)} us`)

/**
 * Per kind of profile: `name` the ranked number, `parts` the measured columns
 * (null when a run did not report one), and `score(result, bests)`, where
 * `bests` holds the lowest per-side median of each `lowest` part.
 */
const KINDS = {
  rate: {
    name: "requests/s",
    show: whole,
    parts: {},
    score: (r) => r.rps,
  },
  compressed: {
    name: "requests/s x (smallest body / own body)^2",
    show: whole,
    parts: {
      rate: { title: "requests/s", of: (r) => r.rps, show: whole },
      bytes: { title: "bytes a response", of: bytesOf, show: whole, lowest: true },
    },
    score: (r, bests) => {
      const bytes = bytesOf(r)
      return bytes === null || bests.bytes === null ? 0 : r.rps * (bests.bytes / bytes) ** 2
    },
  },
  paced: {
    name: "latency score of 100",
    show: (value) => value.toFixed(1),
    parts: {
      rate: { title: "requests/s", of: (r) => r.rps, show: whole },
      cpu: { title: "CPU a request", of: cpuOf, show: micros, lowest: true },
      p99: { title: "p99", of: timeOf("p99_latency"), show: duration, lowest: true },
      mean: { title: "mean", of: timeOf("avg_latency"), show: duration, lowest: true },
    },
    score: (r, bests) =>
      100 *
      rateFactor(r) *
      (0.5 * linear(cpuOf(r), bests.cpu) +
        0.25 * decade(timeOf("p99_latency")(r), bests.p99, 3) +
        0.25 * decade(timeOf("avg_latency")(r), bests.mean, 1)),
  },
  held: {
    name: "held-connection score of 100",
    show: (value) => value.toFixed(1),
    parts: {
      held: { title: "held", of: heldOf, show: whole },
      cpu: { title: "CPU a request", of: cpuOf, show: micros, lowest: true },
      memory: {
        title: "memory a connection",
        of: memoryOf,
        show: (value) => `${(value * 1024).toFixed(1)} KiB`,
        lowest: true,
      },
      p50: { title: "p50", of: timeOf("p50_latency"), show: duration, lowest: true },
      p99: { title: "p99", of: timeOf("p99_latency"), show: duration, lowest: true },
    },
    score: (r, bests) =>
      100 *
      clamp((heldOf(r) ?? 0) / r.connections) *
      rateFactor(r) *
      0.25 *
      (linear(cpuOf(r), bests.cpu) +
        linear(memoryOf(r), bests.memory) +
        decade(timeOf("p50_latency")(r), bests.p50, 3) +
        decade(timeOf("p99_latency")(r), bests.p99, 3)),
  },
}

const KIND_OF = {
  "json-comp": KINDS.compressed,
  "latency-1m": KINDS.paced,
  "latency-10k": KINDS.paced,
  "8gbit": KINDS.paced,
  "connections-1m": KINDS.held,
}

export const kindOf = (profile) => KIND_OF[profile] ?? KINDS.rate

const medianOrNull = (values) => {
  const known = values.filter((value) => value !== null)
  return known.length === 0 ? null : median(known)
}

/** Each measured column's median over one side's results. */
export const partMedians = (kind, results) =>
  Object.fromEntries(
    Object.entries(kind.parts).map(([key, part]) => [key, medianOrNull(results.map(part.of))])
  )

/**
 * The best value of each scored part over the sides' medians. A held profile
 * takes it from the sides that held the whole ceiling, when any did: one that
 * stopped early ran at a lighter load.
 */
export const bestParts = (kind, sides) => {
  let field = sides
  if (kind === KINDS.held) {
    const full = sides.filter((side) => side.parts.held / side.results[0].connections >= 0.999)
    field = full.length > 0 ? full : sides
  }
  const lowest = Object.keys(kind.parts).filter((key) => kind.parts[key].lowest)
  return Object.fromEntries(
    lowest.map((key) => {
      const known = field.map((side) => side.parts[key]).filter((value) => value !== null)
      return [key, known.length === 0 ? null : Math.min(...known)]
    })
  )
}
