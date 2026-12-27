// What bench/realtime's harness makes of its samples: which rows are well
// formed, each side's median and range, the noise band, and whether it is over its
// budget. The timing is in run.mjs.

import { medianOf } from "../par-reading.mjs"

/** The two sides of a round: the same row timed twice, so any gap between them is noise. */
export const SIDES = ["A", "A′"]

/** The value `fraction` of `values` do not exceed (nearest rank), so p99 of 100 values is the 99th. */
export const percentile = (values, fraction) => {
  const sorted = [...values].sort((a, b) => a - b)
  return sorted[Math.max(0, Math.ceil(sorted.length * fraction) - 1)]
}

/** How long one timing of a row may take, unless the row sets its own `deadline`. */
const DEADLINE_MS = 120_000

/**
 * The most a row gets under `--quick`, whatever it sets. The test suite stops a
 * whole quick run after 300 seconds, and a run stopped from outside names no row.
 */
const QUICK_DEADLINE_MS = 60_000

/** How long one timing of `row` may take, in milliseconds. */
export const deadlineOf = (row, quick) => {
  const deadline = row.deadline ?? DEADLINE_MS
  return quick ? Math.min(deadline, QUICK_DEADLINE_MS) : deadline
}

const text = (value) => typeof value === "string" && value !== ""

/**
 * What is wrong with one entry of a file's `rows`, as one line each. A budget
 * nobody has set yet must say where it comes from, so that a row can not go
 * without one unnoticed.
 */
export const rowProblems = (row) => {
  if (row === null || typeof row !== "object") {
    return ["it is not an object"]
  }
  const problems = ["id", "name", "group", "stage", "timing"]
    .filter((field) => !text(row[field]))
    .map((field) => `it has no ${field}`)
  const metrics = Object.entries(row.metrics ?? {})
  if (metrics.length === 0) {
    problems.push("it has no metrics")
  }
  for (const [name, metric] of metrics) {
    if (!text(metric.unit)) {
      problems.push(`metric ${name} has no unit`)
    }
    if (metric.budget === null ? !text(metric.budgetFrom) : !Number.isFinite(metric.budget)) {
      problems.push(`metric ${name} needs a budget, or budget: null and a budgetFrom`)
    }
  }
  if (row.measure !== undefined && typeof row.measure !== "function") {
    problems.push("its measure is not a function")
  }
  if (
    row.candidates !== undefined &&
    !(Array.isArray(row.candidates) && row.candidates.length > 0 && row.candidates.every(text))
  ) {
    problems.push("its candidates are not a list of names")
  }
  return problems
}

/**
 * What is wrong with one answer from a row's `measure`, or "". Every metric the
 * row declares has to be there as a finite number: a missing p99 would
 * otherwise read as a p99 within its budget.
 */
export const sampleProblem = (row, sample) => {
  if (sample === null || typeof sample !== "object") {
    return "measure answered no object"
  }
  if (sample.notMeasured !== undefined) {
    return text(sample.notMeasured) ? "" : "notMeasured gives no reason"
  }
  const wanted = Object.keys(row.metrics)
  const missing = wanted.filter((name) => !Number.isFinite(sample.values?.[name]))
  if (missing.length > 0) {
    return `no number for ${missing.join(", ")}`
  }
  const extra = Object.keys(sample.values).filter((name) => !wanted.includes(name))
  return extra.length > 0 ? `the row declares no metric ${extra.join(", ")}` : ""
}

/**
 * One metric's line. `sides` holds the values of A and of A′, and each keeps a
 * median and a range of its own, because a spread the two share hides a side
 * that ran away. The band is the gap between their medians: a difference smaller
 * than that is one the same code shows against itself.
 */
export const readMetric = (metric, sides) => {
  const middle = medianOf(sides.flat())
  const read = sides.map((side) => ({
    median: medianOf(side),
    low: Math.min(...side),
    high: Math.max(...side),
  }))
  const band = Math.abs(read[0].median - read[1].median)
  const over =
    metric.budget !== null && (metric.higherIsBetter ? middle < metric.budget : middle > metric.budget)
  return { median: middle, sides: read, band, over }
}

/** Four significant digits, without the trailing zeros or an exponent. */
export const figure = (value) => {
  if (value === 0) {
    return "0"
  }
  const digits = Math.min(20, Math.max(0, 3 - Math.floor(Math.log10(Math.abs(value)))))
  return String(Number(value.toFixed(digits)))
}

/** A metric's budget as the table prints it. */
export const budgetText = (metric) =>
  metric.budget === null
    ? metric.budgetFrom
    : `${metric.higherIsBetter ? "at least " : ""}${metric.budget} ${metric.unit}`

/** What the table and every list call a row, which is timed once for each candidate it has. */
export const title = ({ row, candidate }) => (candidate === "" ? row.name : `${row.name}, ${candidate}`)

/** The measured rows as a Markdown table, so that a run is pasted into the README as it was printed. */
export const table = (readings) => {
  const lines = [
    `| Row | Metric | Median | ${SIDES.join(" | ")} | Band | Budget | |`,
    "| --- | --- | --- | --- | --- | --- | --- | --- |",
  ]
  for (const { row, candidate, metric: name, reading } of readings) {
    const metric = row.metrics[name]
    const cells = [
      title({ row, candidate }),
      name,
      `${figure(reading.median)} ${metric.unit}`,
      ...reading.sides.map(
        ({ median, low, high }) => `${figure(median)} (${figure(low)} to ${figure(high)})`
      ),
      figure(reading.band),
      budgetText(metric),
      reading.over ? "OVER" : "",
    ]
    lines.push(`| ${cells.join(" | ")} |`)
  }
  return lines.join("\n")
}
