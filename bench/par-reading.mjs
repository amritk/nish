// How bench/run.mjs reads the table of Nish against its Rust and Go twins:
// where a ratio falls against its noise band, one run's verdict on one
// statistic, and what every run of a kernel says together. Kept apart from
// run.mjs so that tests/run.js can feed it fixed per-run results and check the
// words it prints without building or timing anything.
import fs from "node:fs"

/** How close to its band a ratio may fall and still be read as at the band's edge rather than past it. */
export const BAND_EDGE = 0.005

/** The 1.10x target a ratio is held to, whatever its band says. */
const TARGET = 1.1

/** Where a ratio falls against its band: "slower", "faster", "within", or "edge" when it clears the band by less than BAND_EDGE. */
export const sideOf = (quotient, band) => {
  const past = Math.abs(quotient - 1) - band
  if (past <= 0) {
    return "within"
  }
  if (past < BAND_EDGE) {
    return "edge"
  }
  return quotient > 1 ? "slower" : "faster"
}

/**
 * One run's verdict on one statistic (`min` or `median`): the fastest other
 * column on that statistic, Nish's value over its, and the band, which is the
 * larger of the two binaries' gaps to their byte-identical copies. `stats`
 * maps every id, and every id with `-copy` after it, to { min, median }.
 */
export const judge = (stats, ids, field) => {
  const fastest = ids
    .filter((id) => id !== "nish")
    .reduce((a, b) => (stats.get(b)[field] < stats.get(a)[field] ? b : a))
  const gap = (id) => Math.abs(stats.get(id)[field] / stats.get(`${id}-copy`)[field] - 1)
  const quotient = stats.get("nish")[field] / stats.get(fastest)[field]
  const band = Math.max(gap("nish"), gap(fastest))
  return { fastest, ratio: quotient, band, side: sideOf(quotient, band) }
}

/**
 * What every run of a kernel says on one statistic, together. The side of the
 * band the runs agree on, and in how many it held; runs on both sides of the
 * band make no claim. Then, whatever the band says: whether Nish came out
 * ahead in some runs and behind in others, and in how many runs the unrounded
 * ratio is past the 1.10x target, which a wide band does not excuse.
 */
export const readAcross = (verdicts) => {
  const n = verdicts.length
  const runs = n === 1 ? "the one run" : `all ${n} runs`
  const someOf = (k) => (k === n ? runs : `${k} of ${n} runs`)
  const tally = (side) => verdicts.filter((v) => v.side === side).length
  const slower = tally("slower")
  const faster = tally("faster")
  const edge = tally("edge")
  let text
  if (slower > 0 && faster > 0) {
    text = `noisy, machine-dependent; no claim (slower outside the band in ${someOf(slower)}, faster in ${someOf(faster)})`
  } else if (slower === 0 && faster === 0) {
    if (edge === n) {
      text = `at the band's edge in ${runs}`
    } else if (edge > 0) {
      text = `within the band in ${someOf(n - edge)}, at its edge in ${someOf(edge)}`
    } else {
      text = `within the band in ${runs}`
    }
  } else {
    const word = slower > 0 ? "slower" : "faster"
    const k = Math.max(slower, faster)
    text =
      k === n
        ? `${word} outside the band in ${runs}`
        : `${word} outside the band in ${someOf(k)}, within it or at its edge in the rest`
  }
  const ahead = verdicts.filter((v) => v.ratio < 1).length
  const behind = verdicts.filter((v) => v.ratio > 1).length
  if (ahead > 0 && behind > 0) {
    text = `${text}; Nish ahead in ${someOf(ahead)}, behind in ${someOf(behind)}`
  }
  const past = verdicts.filter((v) => v.ratio > TARGET).length
  if (past === 0) {
    return `${text}; within 1.10x in ${runs}`
  }
  return `${text}; **past 1.10x in ${someOf(past)}**`
}

/** A ratio as the twins' tables print it: three decimals, so that a reading made on the unrounded value never contradicts its figure. */
export const times3 = (n) => `${n.toFixed(3)}x`

/** The lowest and highest of a statistic's ratio over the runs, as the spread column prints them. */
export const spreadOf = (verdicts) => {
  const quotients = verdicts.map((v) => v.ratio)
  const lo = Math.min(...quotients)
  const hi = Math.max(...quotients)
  return lo === hi ? times3(lo) : `${times3(lo)} to ${times3(hi)}`
}

/**
 * The cgroup v2 CPU quota of this process and of every cgroup above it, as a
 * whole number of CPUs rounded up, and `n` when it is lower or there is none:
 * the walk `nish_cgroup_cpus` in runtime/runtime-os.c makes, from the
 * `0::` line of /proc/self/cgroup up to /sys/fs/cgroup, so that no twin is
 * handed more threads than Nish's runtime would take.
 */
export const cgroupCpus = (n) => {
  const read = (file) => {
    try {
      return fs.readFileSync(file, "utf8")
    } catch {
      return ""
    }
  }
  const line = read("/proc/self/cgroup")
    .split("\n")
    .find((l) => l.startsWith("0::/"))
  if (line === undefined) {
    return n
  }
  let cpus = n
  let dir = line.slice(3).replace(/\/+$/, "")
  for (;;) {
    const m = read(`/sys/fs/cgroup${dir}/cpu.max`).match(/^([1-9]\d*)\s+(\d+)/)
    if (m !== null && Number(m[2]) > 0) {
      cpus = Math.min(cpus, Math.ceil(Number(m[1]) / Number(m[2])))
    }
    if (dir === "") {
      return cpus
    }
    dir = dir.slice(0, dir.lastIndexOf("/"))
  }
}

// ---- Verdicts and the gate ----------------------------------------------------------
//
// The interleaved tables (`bench/run.mjs --interleaved`, the par twins and
// bench/json-compare/run.mjs) judge Nish against each column on medians, with
// one band per row: the largest gap between a binary's median and its
// byte-identical copy's. `--gate` turns those verdicts into an exit status.

/** The median of `xs`. */
export const medianOf = (xs) => {
  const s = [...xs].sort((a, b) => a - b)
  const mid = s.length >> 1
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2
}

/** The spread of `xs` around its median: (max - min) / median. */
export const timeSpread = (xs) => (Math.max(...xs) - Math.min(...xs)) / medianOf(xs)

/**
 * The A-vs-A band of a row: the largest relative gap between the median of a
 * binary and the median of its byte-identical copy, over `pairs` of
 * [times, copy times].
 */
export const copyBand = (pairs) =>
  Math.max(0, ...pairs.map(([a, b]) => Math.abs(medianOf(a) / medianOf(b) - 1)))

/** Nish's median over a column's as a verdict: "slower" or "faster" past `band`, "level" inside it. */
export const verdictOf = (ratio, band) => {
  if (ratio > 1 + band) {
    return "slower"
  }
  if (ratio < 1 - band) {
    return "faster"
  }
  return "level"
}

/**
 * Nish against every column of one row, on medians: `samples` maps an id to
 * its times, `columns` is [{ id, label, gate }] (gate false shows the column
 * without failing the row on it). Answers [{ id, label, gate, ratio, verdict }]
 * for the columns that have samples.
 */
export const verdictsOf = (samples, columns, band) => {
  const mine = medianOf(samples.get("nish"))
  return columns
    .filter((c) => samples.has(c.id))
    .map((c) => {
      const ratio = mine / medianOf(samples.get(c.id))
      return { ...c, ratio, verdict: verdictOf(ratio, band) }
    })
}

/**
 * The rows docs/perf-gaps.md marks escalated, one per line in the form
 * "escalated: `<row>` ...", outside fenced code blocks, where the page shows
 * the form itself. An escalated row loses to a column for a reason a stage
 * cannot fix, so `--gate` holds it only to `--base`.
 */
export const escalatedRows = (text) => {
  const rows = new Set()
  // As CommonMark reads a fence: up to three spaces, then three or more of
  // one character; only a run of that character at least as long, with no
  // info string, closes it.
  let fence = null
  for (const line of text.split("\n")) {
    const open = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line)
    if (open !== null && fence === null) {
      fence = open[1]
      continue
    }
    if (open !== null && open[1][0] === fence[0] && open[1].length >= fence.length && open[2].trim() === "") {
      fence = null
      continue
    }
    const m = fence === null ? /^escalated: `([^`]+)`/.exec(line) : null
    if (m !== null) {
      rows.add(m[1])
    }
  }
  return rows
}

/** The names in `escalated` that are none of `rows`: a typo that would otherwise hold nothing. */
export const unknownRows = (escalated, rows) => [...escalated].filter((name) => !rows.includes(name))

/**
 * Whether one row passes `--gate`. `verdicts` are its columns' verdicts and
 * `base` the verdict against `--base`'s build, or null without `--base`. A
 * row that is `escalated` or held by `--no-regress` fails only when slower than
 * the base past its band, and cannot pass without one; any other row fails on
 * any gate column it is slower than, the base included, and when it has no
 * gate column at all. `expected` names the column ids the run was asked to
 * measure: one with no verdict (its build failed, its toolchain is missing)
 * fails the row, so a column that never ran cannot pass it. `nishOnly` marks
 * a case no other implementation has, which passes with no gate column
 * instead of failing. Answers { pass, why }.
 */
export const gateRow = ({
  verdicts,
  base = null,
  escalated = false,
  noRegress = false,
  expected = [],
  nishOnly = false,
}) => {
  if (escalated || noRegress) {
    const held = escalated ? "escalated" : "--no-regress"
    if (base === null) {
      return { pass: false, why: `${held}: needs --base to compare with` }
    }
    return base.verdict === "slower"
      ? { pass: false, why: `${held}: slower than --base past the band` }
      : { pass: true, why: `${held}: not slower than --base` }
  }
  const missing = expected.filter((id) => !verdicts.some((v) => v.id === id))
  if (missing.length > 0) {
    return {
      pass: false,
      why: `expected ${missing.join(", ")} but not measured (a build failed or a toolchain is missing)`,
    }
  }
  const gated = [...verdicts, ...(base === null ? [] : [base])].filter((v) => v.gate)
  if (gated.length === 0 && nishOnly) {
    return { pass: true, why: "not gated: no other implementation has this case (Nish only)" }
  }
  if (gated.length === 0) {
    return { pass: false, why: "no gate column was measured (a toolchain missing?), so nothing was compared" }
  }
  const lost = gated.filter((v) => v.verdict === "slower")
  return lost.length === 0
    ? { pass: true, why: "not slower than any gate column past the band" }
    : { pass: false, why: `slower than ${lost.map((v) => v.label).join(", ")} past the band` }
}

/**
 * One row of an interleaved table judged: the A-vs-A band from `pairs` (each
 * binary's samples beside its byte-identical copy's), each of `columns`
 * against Nish's samples in `samples`, the `--base` build when `samples` has
 * one, whether docs/perf-gaps.md's `escalated` set holds the row `name`, and
 * `gateRow`'s answer. bench/run.mjs and bench/json-compare/run.mjs both judge
 * through it, so tests/run.js's canned rows reach the code `--gate` runs.
 */
export const judgeRow = ({
  name,
  samples,
  columns,
  pairs,
  escalated,
  noRegress = false,
  expected = [],
  nishOnly = false,
}) => {
  const band = copyBand(pairs)
  const verdicts = verdictsOf(samples, columns, band)
  const base = samples.has("base")
    ? verdictsOf(samples, [{ id: "base", label: "--base", gate: true }], band)[0]
    : null
  const held = escalated.has(name)
  const gate = gateRow({ verdicts, base, escalated: held, noRegress, expected, nishOnly })
  return { band, verdicts, base, held, gate }
}

/**
 * The columns of the cross-language table of the data-parallel kernels, in
 * order; a twin that did not build is left out. The native columns are the
 * same Rust sources built with `-C target-cpu=native`, which Nish's speed
 * profile has no counterpart of: it sets no `-march`.
 */
export const TWIN_COLUMNS = [
  ["nish", "Nish"],
  ["rust", "Rust `thread::scope`"],
  ["rust-native", "Rust `thread::scope` native"],
  ["rayon", "Rust Rayon"],
  ["rayon-native", "Rust Rayon native"],
  ["go", "Go"],
]
