/**
 * `scripts/gen-diagnostic-codes.mjs` and the diagnostic codes the plans in
 * `.claude/plans/` reserve: which it skips, and which it refuses. Each case is
 * a directory of plans made here; the last check reads the repository's own.
 */
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { buildDir, check, picks, root, selects, shown } from "./harness.js"

export const codeReservationsSections = () => {
  if (!picks("codeReservations") || !selects("code-reservations")) {
    return
  }
  const dir = path.join(buildDir, "code-reservations")
  fs.rmSync(dir, { recursive: true, force: true })
  const script = (...args) =>
    spawnSync(process.execPath, ["scripts/gen-diagnostic-codes.mjs", ...args], {
      cwd: root,
      encoding: "utf8",
      timeout: 60000,
    })
  let made = 0
  /** The script's `--plans` for a directory of these files. */
  const plans = (files) => {
    const at = path.join(dir, String(made++))
    fs.mkdirSync(at, { recursive: true })
    for (const [name, text] of Object.entries(files)) {
      fs.writeFileSync(path.join(at, name), text)
    }
    return `--plans=${at}`
  }
  const reserves = (...codes) => `**Reserves codes:** ${codes.join(", ")} (s1-stage)\n`
  /** The codes a line of the script's output ends with, by band. */
  const codesOf = (line) =>
    Object.fromEntries((line?.match(/NL\d+/g) ?? []).map((code) => [code[2], Number(code.slice(3))]))
  const codeOf = (band, number) => `NL${band}${String(number).padStart(3, "0")}`

  const none = script(plans({}))
  const [oldLine] = none.stdout.split("\n")
  const next = codesOf(oldLine)
  const next2 = codeOf(2, next[2])
  const after = (count) => codeOf(2, next[2] + count)

  // The next number is reserved, the one after it is free, and a later one is
  // reserved: the free one is next, because a warning band has no gaps.
  const next9 = codeOf(9, next[9])
  const skipping = script(
    plans({
      "a.plan.md": `# A\n\n${reserves(next2, after(1))}`,
      "b.plan.md": `---\nstatus: done\n---\n${reserves(next9, codeOf(9, next[9] + 2))}`,
    })
  )
  const [sameLine, newLine] = skipping.stdout.split("\n")
  check(
    "code-reservations: the next code per band skips every code a plan reserves, and the line printed before reservations existed is unchanged",
    none.status === 0 &&
      Object.keys(next).length === 7 &&
      JSON.stringify(codesOf(none.stdout.split("\n")[1])) === JSON.stringify(next) &&
      skipping.status === 0 &&
      sameLine === oldLine &&
      JSON.stringify(codesOf(newLine)) === JSON.stringify({ ...next, 2: next[2] + 2, 9: next[9] + 1 }),
    `${shown(none)}\n${shown(skipping)}`
  )

  const quiet = script("--check", plans({ "a.plan.md": reserves(next2, "NL2001") }))
  check(
    "code-reservations: --check takes a reserved code, and one the registry already holds, without a word",
    quiet.status === 0 && quiet.stdout === "" && quiet.stderr === "",
    shown(quiet)
  )

  const refused = {
    "two plans reserve one code": [
      { "a.plan.md": reserves(next2), "b.plan.md": `# B\n\n${reserves(after(1), next2)}` },
      `error: ${next2} is reserved twice: a.plan.md:1 and b.plan.md:3\n`,
    ],
    "two stages of one plan reserve one code": [
      { "a.plan.md": reserves(next2) + reserves(next2) },
      `error: ${next2} is reserved twice: a.plan.md:1 and a.plan.md:2\n`,
    ],
    "a band the registry does not have": [
      { "a.plan.md": reserves("NL5001") },
      "error: a.plan.md:1 reserves NL5001, which is not in a table band (1, 2, 3, 4, 7, 8 or 9)\n",
    ],
  }
  const misread = [
    `**Reserves codes:** ${next2}, (s1-stage)`,
    `**Reserves codes:** ${next2}-${after(3)} (s1-stage)`,
    `**Reserves codes:** ${next2}`,
    "**Reserves codes:**",
    `**Reserves codes** ${next2} (s1-stage)`,
    `- **Reserves codes:** ${next2} (s1-stage)`,
    `1. **reserve code:** ${next2} (s1-stage)`,
  ]
  for (const line of misread) {
    refused[`the line ${line}`] = [
      { "a.plan.md": `${line}\n` },
      `error: a.plan.md:1 is not a line of the form \`**Reserves codes:** NL2956, NL2957 (stage id)\`: ${JSON.stringify(line)}\n`,
    ]
  }
  const wrong = Object.entries(refused).flatMap(([name, [files, said]]) => {
    const ran = script("--check", plans(files))
    return ran.status === 1 && ran.stdout === "" && ran.stderr === said ? [] : [`${name}: ${shown(ran)}`]
  })
  check(
    "code-reservations: --check refuses a code reserved twice, one in no band, and a reservation it cannot read, each by its place",
    wrong.length === 0,
    wrong.join("\n")
  )

  const ignored = script(
    plans({
      "a.plan.md": `A line such as \`**Reserves codes:** ${next2} (stage id)\`.\nreserves codes for later stages\n`,
      "notes.md": reserves(next2),
    })
  )
  check(
    "code-reservations: a line that only mentions a reservation, and a file that is no plan, reserve nothing",
    ignored.status === 0 && ignored.stdout === none.stdout,
    shown(ignored)
  )

  const own = script("--check")
  check("code-reservations: no two plans in .claude/plans reserve one code", own.status === 0, shown(own))
}
