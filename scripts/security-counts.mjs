#!/usr/bin/env node
// How many findings the security records hold, fixed and open, by severity.
// The records are the only place a finding's state is written, so the totals
// are counted here and are on no page.
//
//   node scripts/security-counts.mjs            print each record, then the total
//   node scripts/security-counts.mjs --check    refuse a row the count cannot read,
//                                               and an index that misses a finding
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
//
// A finding written as a section or a list item (`- **X-1 (Low, open): …**`)
// needs a row too, and one with a severity and no id is refused. What no check
// sees is an open item that states no severity.
//
// The index, docs/security/README.md, lists the open findings in the table under
// "Open findings": one row for each that is counted, with the severity its record
// gives it, and no other row.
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

// The opening of a section, a list item or a marked paragraph that names a finding: an id
// and then a severity ("X-1 (Low", "`X-1`: Low", "X-1 — Low"), or a severity in the id's
// place. A quote, a task's box and the marks of bold, italics and code are read past.
const OPENING = /^ *(?:> ?)*(?:#+ +|(?:[-*+]|\d+[.)]) +(?:\[[ xX]\] +)?)?[*_`]*/
const NAMED =
  /^([A-Z][A-Z0-9]*-[A-Z]?\d+)[*_`]*(?:[:,]| [-–—])?[*_` ]*\(?[*_`]*(?:Critical|High|Medium|Low)\b/
const NAMELESS = /^(?:Critical|High|Medium|Low)(?: \([^)]*\))?[*_`]*(?:[:.,]| [-–—] )/

const problems = []

const isFindings = (header) => header[0] === "id" && header[1] === "severity"

/** The findings of one record: each id's severity, and whether it is fixed, open or neither. */
const readRecord = (name) => {
  const findings = new Map()
  const headed = new Map()
  let header = null
  const lines = fs.readFileSync(path.join(securityDir, name), "utf8").split("\n")
  for (const [index, line] of lines.entries()) {
    const where = `docs/security/${name}:${index + 1}`
    // Only the table is counted, so a finding written outside one needs a row too.
    const [opening] = OPENING.exec(line)
    if (opening !== "") {
      const title = line.slice(opening.length)
      const named = NAMED.exec(title)
      if (named) {
        headed.set(named[1], where)
      } else if (NAMELESS.test(title)) {
        problems.push(`${where}: a finding with a severity and no id: give it one, and a row`)
      }
    }
    if (!/^ {0,3}\|/.test(line)) {
      header = null
      continue
    }
    const row = cells(line)
    if (header === null) {
      header = row.map((cell) => cell.replaceAll("*", "").toLowerCase())
      if (header.includes("severity") && !isFindings(header)) {
        problems.push(`${where}: a table with a \`Severity\` opens with \`Id\` and \`Severity\``)
      }
      continue
    }
    if (!isFindings(header) || /^:?-+:?$/.test(row[0])) {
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

/** The rows of the index's table of open findings: id, severity and where each is. */
const readIndex = () => {
  const rows = []
  const lines = fs.readFileSync(path.join(securityDir, "README.md"), "utf8").split("\n")
  const from = lines.indexOf("## Open findings")
  for (let i = from + 1; from >= 0 && i < lines.length && !lines[i].startsWith("## "); i++) {
    const [id, severity] = /^ {0,3}\|/.test(lines[i]) ? cells(lines[i]) : []
    if (id && id !== "Id" && !/^:?-+:?$/.test(id)) {
      rows.push({ id, severity, where: `docs/security/README.md:${i + 1}` })
    }
  }
  return rows
}

const records = fs
  .readdirSync(securityDir)
  .filter((name) => name.endsWith(".md") && name !== "README.md")
  .sort()
  .map((name) => {
    const byId = readRecord(name)
    return { name, byId, findings: [...byId.values()] }
  })

// The index is held to the records both ways, so a finding cannot be opened, closed or
// given another severity in its record alone. Two records may give one id to two
// findings (HF-2), so what is compared is how many there are of each id and severity.
const tally = new Map()
const entryOf = (id, severity) => {
  const key = `${id} (${severity})`
  if (!tally.has(key)) {
    tally.set(key, { records: [], rows: [] })
  }
  return tally.get(key)
}
for (const { name, byId } of records) {
  for (const [id, { severity, state }] of byId) {
    if (state === "open" && severity !== null) {
      entryOf(id, severity).records.push(name)
    }
  }
}
for (const { id, severity, where } of readIndex()) {
  entryOf(id, severity).rows.push(where)
}
for (const [finding, { records: names, rows }] of tally) {
  if (rows.length > names.length) {
    problems.push(
      `${rows.at(-1)}: ${finding} has ${rows.length} row(s) in "Open findings" and is open ` +
        `in ${names.length} record(s)`
    )
  } else if (rows.length < names.length) {
    problems.push(
      `docs/security/${names.join(", ")}: ${finding} is open in ${names.length} record(s) and ` +
        `has ${rows.length} row(s) in the index's "Open findings"`
    )
  }
}

if (args.includes("--check")) {
  for (const problem of problems) {
    console.error(problem)
  }
  if (problems.length > 0) {
    process.exit(1)
  }
  console.log(`security-counts: every finding of ${records.length} records reads as a severity and a state`)
} else {
  const summary = (findings, state) => {
    const bySeverity = SEVERITIES.map(
      (s) => findings.filter((f) => f.severity === s && f.state === state).length
    )
    return `${bySeverity.join(" / ")} (${bySeverity.reduce((sum, n) => sum + n, 0)})`
  }
  const rows = [
    ["Critical / High / Medium / Low", "Fixed", "Open"],
    ...records.map(({ name, findings }) => [name, summary(findings, "fixed"), summary(findings, "open")]),
  ]
  const all = records.flatMap(({ findings }) => findings)
  rows.push(["Total", summary(all, "fixed"), summary(all, "open")])
  for (const [name, fixed, open] of rows) {
    console.log(`${name.padEnd(32)}${fixed.padEnd(26)}${open}`)
  }
  if (problems.length > 0) {
    console.error(
      `${problems.length} rows are not counted: node scripts/security-counts.mjs --check names them`
    )
  }
}
