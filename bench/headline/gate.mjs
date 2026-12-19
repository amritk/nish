// What bench/run.mjs's interleaved table (`--interleaved`, `--gate`) asks of
// each row and how it judges them, apart from the building and timing, so that
// `--judge <fixture>` and tests/run.js reach the same code on fixed samples.

import { execFileSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"

import { escalatedRows, judgeRow, medianOf, timeSpread, unknownRows } from "../par-reading.mjs"

/** The headline rows' columns, in order, with the labels the table prints. */
export const HEADLINE_COLUMNS = [
  ["nish", "Nish"],
  ["c", "C -O3"],
  ["c-naive", "C -O3 (naive)"],
  ["rust", "Rust -O3"],
  ["rust-native", "Rust -O3 native"],
  ["go", "Go"],
]

/**
 * The columns a headline row must have measured: C and its extra sources
 * always, Rust and Go wherever the row has a source for them and the run did
 * not leave the language out with `--no-rust` or `--no-go`. A toolchain the
 * run could not find is still expected, so `--gate` fails on it instead of
 * passing a row it judged against fewer columns.
 */
export const headlineExpected = (bench, { benchDir, rust, go }) => [
  "c",
  ...(bench.extraC ?? []).map((extra) => `c-${extra.replace(`${bench.name}_`, "")}`),
  ...(rust && fs.existsSync(path.join(benchDir, `${bench.name}.rs`)) ? ["rust", "rust-native"] : []),
  ...(go && fs.existsSync(path.join(benchDir, `${bench.name}.go`)) ? ["go"] : []),
]

/**
 * The twins' columns a par row must have measured, by the same rule. The
 * Rayon twins are built by cargo only when the run keeps Rayon (`--no-rayon`
 * leaves them out), so they are expected only then.
 */
export const twinsExpected = ({ rust, go, rayon }) => [
  ...(rust ? ["rust", "rust-native"] : []),
  ...(rust && rayon ? ["rayon", "rayon-native"] : []),
  ...(go ? ["go"] : []),
]

/** The CPU model string, as `/proc/cpuinfo` names it. */
export const cpuModel = () => {
  try {
    return (
      fs
        .readFileSync("/proc/cpuinfo", "utf8")
        .match(/^model name\s*:\s*(.+)$/m)?.[1]
        .trim() ?? os.cpus()[0]?.model
    )
  } catch {
    return os.cpus()[0]?.model ?? "unknown"
  }
}

/** `, pinned to CPUs …` when the process runs under `taskset` (fewer CPUs allowed than online). */
export const pinnedTo = () => {
  let status = ""
  try {
    status = fs.readFileSync("/proc/self/status", "utf8")
  } catch {
    return ""
  }
  const m = status.match(/^Cpus_allowed_list:\s*(.+)$/m)
  return m && os.availableParallelism() < os.cpus().length ? `, pinned to CPU ${m[1].trim()} (taskset)` : ""
}

/** The short hash of `root`'s HEAD, or `unknown` outside a checkout. */
export const headCommit = (root) => {
  try {
    return execFileSync("git", ["rev-parse", "--short", "HEAD"], { cwd: root, encoding: "utf8" }).trim()
  } catch {
    return "unknown"
  }
}

const pct1 = (n) => `${(n * 100).toFixed(1)}%`
const asMs = (x) => `${x.toFixed(1)} ms`

/**
 * Every row judged, as `--gate` judges them: `rows` are
 * `{ name, ids, samples, labels, expected }` (each id's samples and its
 * `<id>-copy`'s, `base` among them under `--base`), `gaps` is
 * docs/perf-gaps.md's text, whose `escalated:` rows are held to `--base`
 * alone, and `timeable` the row names this table can time, so an escalated
 * name none of them has is a failure. Answers the report's sections and the
 * gate's failures.
 */
export const judgeTable = ({ rows, gaps, timeable, noRegress }) => {
  const escalated = escalatedRows(gaps)
  const failures = []
  if (rows.length === 0) {
    failures.push("no row was measured, so nothing was judged")
  }
  // The `json …` rows are bench/json-compare/run.mjs's to check.
  const ours = new Set([...escalated].filter((name) => !name.startsWith("json ")))
  for (const name of unknownRows(ours, timeable)) {
    failures.push(`docs/perf-gaps.md escalates \`${name}\`, which names no row this table times`)
  }
  const lines = []
  for (const row of rows) {
    const labels = row.labels
    const { band, verdicts, base, held, gate } = judgeRow({
      name: row.name,
      samples: row.samples,
      columns: row.ids
        .filter((id) => id !== "nish" && id !== "base")
        .map((id) => ({ id, label: labels.get(id) ?? id, gate: true })),
      pairs: row.ids.map((id) => [row.samples.get(id), row.samples.get(`${id}-copy`)]),
      escalated,
      noRegress,
      expected: row.expected,
    })
    if (!gate.pass) {
      failures.push(`${row.name}: ${gate.why}`)
    }
    lines.push(
      `### ${row.name}${held ? " (escalated)" : ""}`,
      "",
      `A-vs-A band: ±${pct1(band)}`,
      "",
      "| side | median | spread | Nish ratio | verdict |",
      "| --- | ---: | ---: | ---: | --- |",
      `| ${labels.get("nish")} | ${asMs(medianOf(row.samples.get("nish")))} | ${pct1(timeSpread(row.samples.get("nish")))} | | |`,
      ...[...verdicts, ...(base === null ? [] : [base])].map(
        (v) =>
          `| ${v.label} | ${asMs(medianOf(row.samples.get(v.id)))} | ${pct1(timeSpread(row.samples.get(v.id)))} | ${v.ratio.toFixed(3)} | ${v.verdict} |`
      ),
      ""
    )
  }
  return { lines, failures }
}
