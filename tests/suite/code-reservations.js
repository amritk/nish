/**
 * `scripts/gen-diagnostic-codes.mjs` and the diagnostic codes the plans in
 * `.claude/plans/` reserve: which it skips, and which it refuses. Each case is
 * a directory of plans made here; the last check reads the repository's own.
 */
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { parseCodesRegistry } from "../../scripts/codes-registry.js"
import { buildDir, check, picks, root, selects, shown } from "./harness.js"

export const codeReservationsSections = () => {
  if (!picks("codeReservations")) {
    return
  }
  if (!selects("code-reservations")) {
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

  const none = script(plans({}))
  const [oldLine] = none.stdout.split("\n")
  const next = codesOf(oldLine)
  /** The code `plus` numbers after the next one of `band`. */
  const free = (band, plus = 0) => `NL${band}${String(next[band] + plus).padStart(3, "0")}`
  const next2 = free(2)

  // The next number is reserved, the one after it is free, and a later one is
  // reserved: the free one is next, because a warning band has no gaps.
  const skipping = script(
    plans({
      "a.plan.md": `# A\n\n${reserves(next2, free(2, 1))}`,
      "b.plan.md": `---\nstatus: done\n---\n${reserves(free(9), free(9, 2))}`,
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

  // A checkout with CRLF line endings holds the same reservations.
  const crlf = script(plans({ "a.plan.md": `# A\n\n${reserves(next2)}`.replaceAll("\n", "\r\n") }))
  check(
    "code-reservations: a plan with CRLF line endings reserves what it reserves with LF",
    crlf.status === 0 &&
      JSON.stringify(codesOf(crlf.stdout.split("\n")[1])) === JSON.stringify({ ...next, 2: next[2] + 1 }),
    shown(crlf)
  )

  const refused = {
    "two plans reserve one code": [
      { "a.plan.md": reserves(next2), "b.plan.md": `# B\n\n${reserves(free(2, 1), next2)}` },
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
    `**Reserves codes:** ${next2}-${free(2, 3)} (s1-stage)`,
    `**Reserves codes:** ${next2}`,
    "**Reserves codes:**",
    `**Reserves codes** ${next2} (s1-stage)`,
    `- **Reserves codes:** ${next2} (s1-stage)`,
    `1. **reserve code:** ${next2} (s1-stage)`,
    `2) **Reserves codes:** ${next2} (s1-stage)`,
    `- [ ] **Reserves codes:** ${next2} (s1-stage)`,
    `- [x] **Reserves codes:** ${next2} (s1-stage)`,
    `### Reserves codes: ${next2} (s1-stage)`,
    `| Reserves codes | ${next2} |`,
    `\`Reserves codes: ${next2} (s1-stage)\``,
    `**Reserved codes:** ${next2} (s1-stage)`,
    `**Codes reserved:** ${next2} (s1-stage)`,
    `**Reserves diagnostic codes:** ${next2} (s1-stage)`,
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

  // A full band's next code has five digits (NL21000 after NL2999). Each reader
  // is run over one: the registry's as a function, every other as the pattern
  // its source holds, against the lines such readers are given.
  const registry = fs.readFileSync(path.join(root, "src/diagnostics/codes.ts"), "utf8")
  const entry = /^(\s+)"(?:[^"\\]|\\.)*",\n\s+"NL2\d+",$/m.exec(registry)
  const added = `${entry[1]}"a fragment no compiler prints",\n${entry[1]}"NL21000",`
  const pairs = parseCodesRegistry(
    registry.replace(entry[0], () => `${added}\n${entry[0]}`),
    "codes.ts and NL21000"
  )
  const lines = [
    "NL21000",
    "NL21000  no program reaches it",
    "## NL21000",
    "| NL21000 | a refusal | `a = b` |",
    "main.ts:2:20 error NL21000: a refusal",
    "nl21000_a_refusal.ts",
  ]
  // Patterns that do not have to read all five digits, each with the reason.
  const exempt = {
    "tests/suite/cases.js": "reads a page name of four digits in the JSON of one fixed program (#4639)",
    "tests/suite/simd.js": "asks only that no code is printed, which its four digits answer for five",
  }
  const literal = /\/((?:\\.|[^/\\\n])*nl\(?\\d(?:\{4(?:,5)?\}|\)?\(?\\d)(?:\\.|[^/\\\n])*)\/[a-z]*/gi
  const readers = ["scripts", "tests", "tests/differential", "tests/suite"].flatMap((at) =>
    fs
      .readdirSync(path.join(root, at))
      .filter((name) => /\.m?js$/.test(name))
      .flatMap((name) =>
        [...fs.readFileSync(path.join(root, at, name), "utf8").matchAll(literal)].map((m) => ({
          file: `${at}/${name}`,
          source: m[1],
        }))
      )
  )
  const misreads = readers
    .filter(({ file }) => !(file in exempt))
    .filter(({ source }) => !lines.some((l) => new RegExp(source, "i").exec(l)?.[0].includes("21000")))
    .map(({ file, source }) => `${file}: /${source}/ does not read NL21000`)
  // With no pattern found, the scan is broken, not the readers sound.
  if (!readers.some(({ file }) => file === "scripts/gen-reference.mjs")) {
    misreads.push("the scan finds no pattern in scripts/gen-reference.mjs")
  }
  check(
    "code-reservations: every reader of a diagnostic code reads one of five digits",
    pairs.some((p) => p.code === "NL21000") && misreads.length === 0,
    misreads.join("\n") || "scripts/codes-registry.js does not read NL21000"
  )
}
