#!/usr/bin/env node
// How many findings the security records hold, fixed and open, by severity.
// The records are the only place a finding's state is written, so the totals
// are counted here and are on no page.
//
//   node scripts/security-counts.mjs            print each record, then the total
//   node scripts/security-counts.mjs --check    refuse a row the count cannot read
//   … --root D                                  read the tree under D instead
//
// A findings table is one whose first two headings are `Id` and `Severity`, in
// any case. Its last column is the disposition, and the words that open it say
// the state:
//
//   fixed       Fixed, Closed, "Decided and fixed"
//   open        Open, "Recorded open", "Fixed in part"
//   neither     Holds, Accepted, Decided, Recorded, Mitigated, Narrowed, Superseded
//
// A severity of `None` or `Informational`, and a conditional one ("High if it
// failed"), is a property or a note and not a finding, so it is not counted. An
// id listed in two tables of one record is one finding.
import fs from "node:fs"
import path from "node:path"

const args = process.argv.slice(2)
const at = args.indexOf("--root")
const root = at >= 0 ? path.resolve(args[at + 1]) : path.resolve(import.meta.dirname, "..")
const securityDir = path.join(root, "docs", "security")

const SEVERITIES = ["Critical", "High", "Medium", "Low"]
const UNCOUNTED = ["None", "Informational"]
const DISPOSITIONS = [
  "Fixed",
  "Open",
  "Holds",
  "Accepted",
  "Decided",
  "Closed",
  "Recorded",
  "Mitigated",
  "Narrowed",
  "Superseded",
]

// A cell ends at a `|` no backslash escapes, in a code span too, as GitHub reads it.
const cells = (line) =>
  line
    .trim()
    .split(/(?<!\\)\|/)
    .slice(1, -1)
    .map((cell) => cell.trim())

const problems = []

/** The findings of one record: each id's severity, and whether it is fixed, open or neither. */
const readRecord = (name) => {
  const findings = new Map()
  const headed = new Map()
  let header = null
  const lines = fs.readFileSync(path.join(securityDir, name), "utf8").split("\n")
  for (const [index, line] of lines.entries()) {
    const where = `docs/security/${name}:${index + 1}`
    // Only the table is counted, so a finding written as a section needs a row too.
    const section = /^#+ ([A-Z][A-Z0-9]*-[A-Z]?\d+) \((?:Critical|High|Medium|Low)\b/.exec(line)
    if (section) {
      headed.set(section[1], where)
    }
    if (!line.startsWith("|")) {
      header = null
      continue
    }
    const row = cells(line)
    if (header === null) {
      header = row
      continue
    }
    if (!/^id,severity,/i.test(header.join()) || /^:?-+:?$/.test(row[0])) {
      continue
    }
    const id = row[0]
    if (row.length !== header.length) {
      problems.push(
        `${where}: ${id} has ${row.length} cells where its table has ${header.length} (a \`|\` inside a cell is written \`\\|\`)`
      )
      continue
    }
    const [severity] = /^\w*/.exec(row[1])
    if (!SEVERITIES.includes(severity) && !UNCOUNTED.includes(severity)) {
      problems.push(
        `${where}: ${id}'s severity opens with none of ${[...SEVERITIES, ...UNCOUNTED].join(", ")}`
      )
      continue
    }
    const disposition = row.at(-1).replaceAll("*", "")
    const [word] = /^\w*/.exec(disposition)
    if (!DISPOSITIONS.includes(word)) {
      problems.push(
        `${where}: ${id}'s disposition opens with "${word}", not one of ${DISPOSITIONS.join(", ")}`
      )
      continue
    }
    let state = "neither"
    if (/^(?:Open|Recorded open|Fixed in part)\b/.test(disposition)) {
      state = "open"
    } else if (/^(?:Fixed|Closed|Decided and fixed)\b/.test(disposition)) {
      state = "fixed"
    }
    const counted = SEVERITIES.includes(severity) && !/^\w+ if\b/.test(row[1])
    const finding = { severity: counted ? severity : null, state }
    const earlier = findings.get(id)
    if (earlier && (earlier.severity !== finding.severity || earlier.state !== finding.state)) {
      problems.push(`${where}: ${id} is listed twice, with two severities or two states`)
    }
    findings.set(id, finding)
  }
  for (const [id, where] of headed) {
    if (!findings.has(id)) {
      problems.push(`${where}: ${id} is a finding with no row in a findings table (\`Id\`, \`Severity\`, …)`)
    }
  }
  return findings
}

const records = fs
  .readdirSync(securityDir)
  .filter((name) => name.endsWith(".md") && name !== "README.md")
  .sort()
  .map((name) => ({ name, findings: [...readRecord(name).values()] }))

if (args.includes("--check")) {
  for (const problem of problems) {
    console.error(problem)
  }
  if (problems.length > 0) {
    process.exit(1)
  }
  console.log(`security-counts: every finding of ${records.length} records reads as a severity and a state`)
} else {
  const tally = (findings, state) => {
    const bySeverity = SEVERITIES.map(
      (s) => findings.filter((f) => f.severity === s && f.state === state).length
    )
    return `${bySeverity.join(" / ")} (${bySeverity.reduce((sum, n) => sum + n, 0)})`
  }
  const rows = [
    ["Critical / High / Medium / Low", "Fixed", "Open"],
    ...records.map(({ name, findings }) => [name, tally(findings, "fixed"), tally(findings, "open")]),
  ]
  const all = records.flatMap(({ findings }) => findings)
  rows.push(["Total", tally(all, "fixed"), tally(all, "open")])
  for (const [name, fixed, open] of rows) {
    console.log(`${name.padEnd(32)}${fixed.padEnd(26)}${open}`)
  }
  if (problems.length > 0) {
    console.error(
      `${problems.length} rows are not counted: node scripts/security-counts.mjs --check names them`
    )
  }
}
