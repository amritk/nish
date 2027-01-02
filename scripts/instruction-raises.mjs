#!/usr/bin/env node
// Whether a change to bench/instructions.json raises a count it does not
// record. Every count above its base by more than the tolerance needs an entry
// in the head file's `raises` naming the row and both counts, with the reason
// and the pull request, beyond those the base file already carries; a fall, a
// count within the tolerance, a new row and a removed row pass, and the table
// lists them. A row the head keeps but whose count it drops fails, so a count
// cannot leave and come back as new. bench/README.md, "Raising a baseline".
// The counts under `wasm` (bench/sound-wasm.mjs --count) are held to the same
// rule at the `wasm` tolerance, each named `wasm/<program>`.
//
//   node scripts/instruction-raises.mjs <base.json> <head.json>
//
// Prints a per-row base, head and change table to stdout, and appends it to
// $GITHUB_STEP_SUMMARY when that is set. Exits 0 when every raise is recorded,
// 1 when one is not, and 2 when a file cannot be read or its `tolerance`,
// `programs`, `raises` or `wasm` is malformed.

import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const isCount = (x) => Number.isSafeInteger(x) && x > 0
const isObject = (x) => x !== null && typeof x === "object" && !Array.isArray(x)
const isTolerance = (x) => Number.isFinite(x) && x >= 0

/**
 * The problems with a baseline file's `raises`: an array of
 * `{ row, from, to, why, pr }`, where `row` names a program, `from` and `to`
 * are counts with `to` above `from`, `why` is a reason and `pr` is the pull
 * request's number, or null until that pull request fills it in. A file
 * without `raises` reads as none, so a base from before the field still
 * compares.
 * @param {unknown} raises the file's `raises` field
 * @returns {string[]} one line per malformed entry; empty when all are well formed
 */
export const raisesProblems = (raises) => {
  if (raises === undefined) {
    return []
  }
  if (!Array.isArray(raises)) {
    return ["`raises` is not an array"]
  }
  const keys = ["row", "from", "to", "why", "pr"]
  const problems = []
  raises.forEach((e, i) => {
    const at = `raises[${i}]`
    if (!isObject(e)) {
      problems.push(`${at} is not an object`)
      return
    }
    const extra = Object.keys(e).filter((k) => !keys.includes(k))
    if (extra.length > 0) {
      problems.push(`${at} has unknown field(s) ${extra.join(", ")}`)
    }
    if (typeof e.row !== "string" || e.row === "") {
      problems.push(`${at}.row is not a program name`)
    }
    if (!isCount(e.from) || !isCount(e.to)) {
      problems.push(`${at}.from and .to are not both positive integer counts`)
    } else if (e.to <= e.from) {
      problems.push(`${at} records ${e.from} to ${e.to}, which is not a raise`)
    }
    if (typeof e.why !== "string" || e.why.trim() === "") {
      problems.push(`${at}.why gives no reason`)
    }
    if (e.pr !== null && !isCount(e.pr)) {
      problems.push(`${at}.pr is neither a pull request number nor null`)
    }
  })
  return problems
}

/**
 * The problems with a baseline file's `programs`: an object of program name to
 * an object whose `instructions`, when it has one, is a positive integer count.
 * A row without `instructions` has no stored count yet, which is how
 * bench/run.mjs takes a new program.
 * @param {unknown} programs the file's `programs` field
 * @param {string} [at] where the field is in the file, for the messages
 * @returns {string[]} one line per malformed row; empty when all are well formed
 */
export const programsProblems = (programs, at = "programs") => {
  if (!isObject(programs)) {
    return [`\`${at}\` is not an object`]
  }
  const problems = []
  for (const [name, p] of Object.entries(programs)) {
    if (!isObject(p)) {
      problems.push(`${at}.${name} is not an object`)
    } else if ("instructions" in p && !isCount(p.instructions)) {
      problems.push(
        `${at}.${name}.instructions is ${JSON.stringify(p.instructions)}, not a positive integer count`
      )
    }
  }
  return problems
}

/**
 * The problems with a baseline file's `wasm`: the instructions of one block of
 * sound as Node runs it, `{ node, flags, tolerance, programs }`. `node` is the
 * version and `flags` the V8 flags the counts hold for, and each program's
 * `blocks` are the two lengths its count is the difference of. A file without
 * `wasm` has no such count, so a base from before the field still compares.
 * @param {unknown} wasm the file's `wasm` field
 * @returns {string[]} one line per problem; empty when it is well formed
 */
export const wasmProblems = (wasm) => {
  if (wasm === undefined) {
    return []
  }
  if (!isObject(wasm)) {
    return ["`wasm` is not an object"]
  }
  const problems = []
  if (typeof wasm.node !== "string" || !/^v\d+\.\d+\.\d+$/.test(wasm.node)) {
    problems.push("wasm.node is not a Node version like v1.2.3")
  }
  if (!Array.isArray(wasm.flags) || !wasm.flags.every((f) => typeof f === "string" && f.startsWith("--"))) {
    problems.push("wasm.flags is not an array of flags")
  }
  if (!isTolerance(wasm.tolerance)) {
    problems.push("wasm.tolerance is not a fraction of zero or more")
  }
  problems.push(...programsProblems(wasm.programs, "wasm.programs"))
  for (const [name, p] of Object.entries(isObject(wasm.programs) ? wasm.programs : {})) {
    const blocks = p?.blocks
    if (!Array.isArray(blocks) || blocks.length !== 2 || !blocks.every(isCount) || blocks[0] >= blocks[1]) {
      problems.push(`wasm.programs.${name}.blocks is not two rising counts`)
    }
  }
  return problems
}

/**
 * A baseline file's text: one program and one raise to a line, so a diff of the
 * file reads as the table an update prints. Every other field is kept as it is,
 * `wasm` among them, whichever script writes.
 * @param {{programs: Record<string, object>, raises: object[]}} baseline the file's data
 * @returns {string} the text, ending in a newline
 */
export const baselineText = ({ programs, raises, ...header }) => {
  const entry = (p) =>
    `{ ${Object.entries(p)
      .map(([k, v]) => `${JSON.stringify(k)}: ${JSON.stringify(v)}`)
      .join(", ")} }`
  const body = Object.entries(programs).map(([name, p]) => `    ${JSON.stringify(name)}: ${entry(p)}`)
  const raised = raises.length === 0 ? "[]" : `[\n${raises.map((e) => `    ${entry(e)}`).join(",\n")}\n  ]`
  return JSON.stringify(header, null, 2).replace(
    /\n}$/,
    `,\n  "programs": {\n${body.join(",\n")}\n  },\n  "raises": ${raised}\n}\n`
  )
}

/**
 * Why an update that would write these counts is refused: a raise `--raise`
 * does not name, or a name that does not rise, since each entry it gets has to
 * record a raise that happened.
 * @param {{name: string, base?: number, count: number, change: number}[]} rows the counts, `change` a fraction of `base`
 * @param {number} tolerance the change a count may make unnamed
 * @param {Set<string>} named the rows `--raise` names
 * @returns {string[]} one line per refusal; empty when the counts may be written
 */
export const updateRefusals = (rows, tolerance, named) => {
  const rises = rows.filter((r) => r.base !== undefined && r.change > tolerance)
  return [
    ...rises
      .filter((r) => !named.has(r.name))
      .map(
        (r) =>
          `refused: ${r.name} rises ${pct(r.change)} (${r.base} to ${r.count}); name it with --raise ${r.name} --why "..." to record the raise`
      ),
    ...[...named]
      .filter((name) => !rises.some((r) => r.name === name))
      .map(
        (name) => `refused: --raise names ${name}, which this update does not raise above ${pct(tolerance)}`
      ),
  ]
}

/**
 * Compares one set of counts row by row.
 * @param {{tolerance: number, programs: Record<string, {instructions?: number}>}} base the counts the change starts from
 * @param {{tolerance: number, programs: Record<string, {instructions?: number}>}} head the counts the change leaves
 * @param {(name: string, from: number, to: number) => boolean} recorded whether the head's `raises` names this raise
 * @returns {{tolerance: number, from: number, to: number, rows: {name: string, base?: number, head?: number, change?: number, status: string}[]}}
 *   the tolerance the rows are held to, the base's and the head's, and each
 *   row's counts and status: `new`, `removed`, `dropped`, `raised`, `recorded`, `fell` or `ok`
 */
const compare = (base, head, recorded) => {
  // The smaller tolerance, so a change cannot widen its own band.
  const tolerance = Math.min(base.tolerance, head.tolerance)
  const names = [
    ...Object.keys(head.programs),
    ...Object.keys(base.programs).filter((n) => !(n in head.programs)),
  ]
  const rows = names.map((name) => {
    const b = base.programs[name]?.instructions
    const h = head.programs[name]?.instructions
    if (h === undefined) {
      if (b === undefined) {
        return { name, status: "ok" }
      }
      // A row the head drops whole is removed; one it keeps without its count
      // would come back later as new, past this check.
      return { name, base: b, status: name in head.programs ? "dropped" : "removed" }
    }
    if (b === undefined) {
      return { name, head: h, status: "new" }
    }
    const change = (h - b) / b
    if (change > tolerance) {
      return { name, base: b, head: h, change, status: recorded(name, b, h) ? "recorded" : "raised" }
    }
    return { name, base: b, head: h, change, status: change < -tolerance ? "fell" : "ok" }
  })
  return { tolerance, from: base.tolerance, to: head.tolerance, rows }
}

/** A file's `wasm` counts with the names their `raises` entries use, or none at `otherwise`'s tolerance. */
const wasmCounts = (file, otherwise) => ({
  tolerance: file.wasm?.tolerance ?? otherwise.wasm?.tolerance,
  programs: Object.fromEntries(
    Object.entries(file.wasm?.programs ?? {}).map(([name, p]) => [`wasm/${name}`, p])
  ),
})

/**
 * Compares two baseline files: their `programs`, then their `wasm` counts when
 * either file has any.
 * @param {object} base the file the change starts from
 * @param {object} head the file the change leaves
 * @returns {ReturnType<typeof compare>[]} one comparison for each set of counts
 */
const compareFiles = (base, head) => {
  const entries = (raises, name, from, to) =>
    (raises ?? []).filter((e) => e.row === name && e.from === from && e.to === to).length
  // An entry the base already carries recorded an earlier raise, so a count
  // that fell back and rises to the same figure again needs one more.
  const recorded = (name, from, to) =>
    entries(head.raises, name, from, to) > entries(base.raises, name, from, to)
  const sets = [compare(base, head, recorded)]
  if (base.wasm !== undefined || head.wasm !== undefined) {
    sets.push(compare(wasmCounts(base, head), wasmCounts(head, base), recorded))
  }
  return sets
}

const pct = (x) => `${x >= 0 ? "+" : ""}${(x * 100).toFixed(3)}%`
const num = (x) => (x === undefined ? "-" : x.toLocaleString("en-US"))

/** What one comparison says under the table: a widened tolerance, then its failures or that it has none. */
const verdict = ({ tolerance, from, to, rows }) => {
  const lines = []
  if (to > from) {
    lines.push(
      `instruction-raises: the head widens the tolerance from ${pct(from)} to ${pct(to)}; this comparison holds it to ${pct(tolerance)}`
    )
  }
  const raised = rows.filter((r) => r.status === "raised")
  const dropped = rows.filter((r) => r.status === "dropped")
  if (raised.length > 0) {
    lines.push(
      `instruction-raises: ${raised.length} of ${rows.length} rose more than ${pct(tolerance)} with no \`raises\` entry: ${raised.map((r) => `${r.name} (${r.base} to ${r.head})`).join(", ")}`
    )
  }
  if (dropped.length > 0) {
    lines.push(
      `instruction-raises: ${dropped.length} of ${rows.length} keep their row with no count: ${dropped.map((r) => `${r.name} (was ${r.base})`).join(", ")}`
    )
  }
  if (raised.length === 0 && dropped.length === 0) {
    lines.push(
      `instruction-raises: no unrecorded raise in ${rows.length} row(s) at tolerance ${pct(tolerance)}`
    )
  }
  return lines
}

/**
 * The comparisons as one Markdown table and their closing lines.
 * @param {ReturnType<typeof compareFiles>} sets what `compareFiles` answered
 * @returns {string} the report, ending in a newline
 */
const report = (sets) => {
  const lines = [
    "| program | base | head | change | status |",
    "| --- | ---: | ---: | ---: | --- |",
    ...sets
      .flatMap((set) => set.rows)
      .map(
        (r) =>
          `| ${r.name} | ${num(r.base)} | ${num(r.head)} | ${r.change === undefined ? "-" : pct(r.change)} | ${r.status} |`
      ),
    "",
    ...sets.flatMap(verdict),
  ]
  return `${lines.join("\n")}\n`
}

const main = (argv) => {
  if (argv.length !== 2) {
    console.error("usage: node scripts/instruction-raises.mjs <base.json> <head.json>")
    return 2
  }
  const files = []
  for (const file of argv) {
    let data
    try {
      data = JSON.parse(fs.readFileSync(file, "utf8"))
    } catch (e) {
      console.error(`instruction-raises: cannot read ${file}: ${e.message}`)
      return 2
    }
    if (!isObject(data) || !isTolerance(data.tolerance)) {
      console.error(`instruction-raises: ${file} has no \`tolerance\` that is a fraction of zero or more`)
      return 2
    }
    const problems = [
      ...programsProblems(data.programs),
      ...raisesProblems(data.raises),
      ...wasmProblems(data.wasm),
    ]
    if (problems.length > 0) {
      console.error(`instruction-raises: ${file}: ${problems.join("; ")}`)
      return 2
    }
    files.push(data)
  }
  const sets = compareFiles(files[0], files[1])
  const text = report(sets)
  process.stdout.write(text)
  if (process.env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### Instruction counts against the base\n\n${text}`)
  }
  return sets.flatMap((set) => set.rows).some((r) => r.status === "raised" || r.status === "dropped") ? 1 : 0
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exit(main(process.argv.slice(2)))
}
