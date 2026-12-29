/**
 * scripts/security-counts.mjs: every finding in docs/security/ can be counted,
 * and what the script counts, refuses and skips in a record made for it.
 */
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { check, dealtHere, root } from "./harness.js"

const HEADER = "| Id | Severity | Where | Disposition |\n| --- | --- | --- | --- |\n"

/** A record of one row for each `[id, severity, disposition]`. */
const table = (rows, header = HEADER) =>
  `${header}${rows.map(([id, severity, disposition]) => `| ${id} | ${severity} | \`a \\| b\` | ${disposition} |\n`).join("")}`

export const securityCountsSections = () => {
  if (dealtHere("securityCounts")) {
    const script = path.join(root, "scripts", "security-counts.mjs")
    const live = spawnSync("node", [script, "--check"], { cwd: root, encoding: "utf8" })
    check(
      "security-counts: every finding of every record has a severity and a disposition the count reads",
      live.status === 0,
      live.stdout + live.stderr
    )

    const run = (records, ...flags) => {
      const tree = fs.mkdtempSync(path.join(os.tmpdir(), "nish-counts-"))
      const dir = path.join(tree, "docs", "security")
      fs.mkdirSync(dir, { recursive: true })
      for (const [name, text] of Object.entries(records)) {
        fs.writeFileSync(path.join(dir, name), text)
      }
      const ran = spawnSync("node", [script, "--root", tree, ...flags], { encoding: "utf8" })
      fs.rmSync(tree, { recursive: true, force: true })
      return ran
    }
    // The columns of the line of `label`, one space between words.
    const line = (ran, label) =>
      (ran.stdout.split("\n").find((l) => l.startsWith(`${label} `)) ?? "").replace(/ {2,}/g, "  ")

    // The index is not a record, `B-1` is one finding in two tables, and the
    // other rows are what the count leaves out: seven states and three severities.
    const good = {
      "README.md": table([["R-1", "High", "Open."]]),
      "a.md": table([
        ["A-1", "Critical", "**Fixed** (#1)."],
        ["A-2", "Medium (denial of service)", "Closed: gone."],
        ["A-3", "Low", "**Decided and fixed.** Kept."],
        ["A-4", "High", "Open."],
        ["A-5", "Low", "**Recorded open** for the window."],
        ...["Holds", "Accepted", "Decided", "Recorded", "Mitigated", "Narrowed", "Superseded"].map(
          (word, i) => [`A-${i + 6}`, "Low", `${word}.`]
        ),
        ["A-13", "None (a property)", "Fixed."],
        ["A-14", "Informational", "Open."],
        ["A-15", "High if it failed", "Fixed."],
        ["A-16", "Medium", "**Fixed in part.** The rest is open."],
      ]),
      "b.md": `${table(
        [
          ["B-1", "Low", "Fixed."],
          ["B-2", "Low", "Open."],
        ],
        HEADER.replace("Id | Severity", "**ID** | severity")
      )}\n${table([["B-1", "Low", "Fixed, as above."]]).replaceAll("| B-1", "   | B-1")}| B-3 | Low | after an indented row | Open. |
\n### B-1 (Low): it has a row\n\n- **B-2 (Low, open):** so has it\n- **High s is accepted.** Not a severity.\n`,
    }
    const counted = run(good)
    for (const [label, expected] of [
      ["a.md", "a.md  1 / 0 / 1 / 1 (3)  0 / 1 / 1 / 1 (3)"],
      ["b.md", "b.md  0 / 0 / 0 / 1 (1)  0 / 0 / 0 / 2 (2)"],
      ["Total", "Total  1 / 0 / 1 / 2 (4)  0 / 1 / 1 / 3 (5)"],
    ]) {
      check(
        `security-counts: counts ${label} by state and severity`,
        line(counted, label) === expected,
        counted.stdout + counted.stderr
      )
    }
    const goodCheck = run(good, "--check")
    check(
      "security-counts: --check takes all ten opening words",
      goodCheck.status === 0,
      goodCheck.stdout + goodCheck.stderr
    )

    for (const [what, text, problem] of [
      [
        "another opening word",
        table([["X-1", "Low", "Reviewed."]]),
        `r.md:3: X-1's disposition opens with "Reviewed"`,
      ],
      ["an empty disposition", table([["X-1", "Low", ""]]), `r.md:3: X-1's disposition opens with ""`],
      [
        "an unknown severity",
        table([["X-1", "Severe", "Fixed."]]),
        "r.md:3: X-1's severity opens with none of",
      ],
      [
        "a `|` no backslash escapes",
        `${HEADER}| X-1 | Low | \`a | b\` | Fixed. |\n`,
        "r.md:3: X-1 has 5 cells where its table has 4",
      ],
      [
        "one id with two states",
        table([
          ["X-1", "Low", "Fixed."],
          ["X-1", "Low", "Open."],
        ]),
        "r.md:4: X-1 is listed twice",
      ],
      [
        "one id with two severities",
        table([
          ["X-1", "Low", "Fixed."],
          ["X-1", "High", "Fixed."],
        ]),
        "r.md:4: X-1 is listed twice",
      ],
      [
        "a finding written as a section with no row",
        "### X-R1 (Low, fixed): a title\n",
        "r.md:1: X-R1 is a finding with no row",
      ],
      [
        "a finding written as a bullet with no row",
        "- **X-W1 (Low, open, untested): a title.**\n",
        "r.md:1: X-W1 is a finding with no row",
      ],
      [
        "a finding written as a numbered item with no row",
        "1. X-1 (Low): a title\n",
        "r.md:1: X-1 is a finding with no row",
      ],
      [
        "a finding written as a bold paragraph with no row",
        "**X-1** (Low) was found in review.\n",
        "r.md:1: X-1 is a finding with no row",
      ],
      [
        "a bullet with a severity and no id",
        "- **Low: a title.** Still open.\n",
        "r.md:1: a finding with a severity and no id",
      ],
      [
        "a findings table whose first heading is not `Id`",
        table([["X-1", "Low", "Open."]], HEADER.replace("Id", "Finding")),
        "r.md:1: a table with a `Severity`",
      ],
      [
        "a findings table whose second heading is not `Severity`",
        HEADER.replace("Severity | Where", "Where | Severity"),
        "r.md:1: a table with a `Severity`",
      ],
    ]) {
      const refused = run({ "r.md": text }, "--check")
      check(
        `security-counts: --check refuses ${what}`,
        refused.status === 1 && refused.stderr.includes(problem),
        refused.stdout + refused.stderr
      )
    }
    const printed = run({ "r.md": table([["X-1", "Low", "Reviewed."]]) })
    check(
      "security-counts: a count that leaves a row out says so",
      printed.status === 0 && printed.stderr.startsWith("1 rows are not counted"),
      printed.stdout + printed.stderr
    )
  }
}
