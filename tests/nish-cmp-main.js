// What holds the comparison of `main` with a release that was just published
// (.github/workflows/nish-cmp-main.yml): `tests/nish-cmp.js --report` leaves
// nothing out, scripts/nish-cmp-main.mjs keeps one whole issue, and the
// workflows start it and compare what ci.yml compares. Compilers and `gh` are
// stand-ins, so this needs no seed and no network.
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { paginate } from "../scripts/nish-cmp-main.mjs"

const root = path.join(import.meta.dirname, "..")
const FILES = 25
const NAMES = Array.from({ length: FILES }, (_, i) => `module-${String(i).padStart(2, "0")}.ll`)

/** A compiler that writes `NAMES`, each holding `word`, and refuses a program called `refused.ts`. */
const standInCompiler = (word) => `import fs from "node:fs"
import path from "node:path"
const argv = process.argv.slice(2)
if (argv[0] === "--version") {
  console.log("nish 0.0.0")
  process.exit(0)
}
if (argv[0].endsWith("refused.ts")) {
  console.error("refused")
  process.exit(1)
}
const at = argv.indexOf("-o")
// The runner also asks for --help; only a compile writes anything.
if (at < 0) {
  process.exit(0)
}
const out = argv[at + 1]
fs.mkdirSync(out, { recursive: true })
for (const name of ${JSON.stringify(NAMES)}) {
  fs.writeFileSync(path.join(out, name), "; ${word}\\n")
}
`

/** A `gh` that appends each call and the body it was given to `calls`, and answers `issue list` with `open`. */
const STAND_IN_GH = `#!/usr/bin/env node
const fs = require("node:fs")
const argv = process.argv.slice(2)
const at = argv.indexOf("--body-file")
const body = at < 0 ? null : fs.readFileSync(argv[at + 1], "utf8")
const args = at < 0 ? argv : argv.slice(0, at)
fs.appendFileSync(process.env.CALLS, JSON.stringify({ args, body }) + "\\n")
if (args[1] === "list") {
  console.log(process.env.OPEN)
} else if (args[1] === "create" && args[0] === "issue") {
  console.log("https://example.invalid/issues/7")
}
`

const equal = (got, want) =>
  JSON.stringify(got) === JSON.stringify(want)
    ? null
    : `got ${JSON.stringify(got)}\nwant ${JSON.stringify(want)}`

/** The report of a real `tests/nish-cmp.js` run over two stand-in compilers. */
const reportCheck = (dir) => {
  const write = (name, text) => {
    const file = path.join(dir, name)
    fs.writeFileSync(file, text)
    return file
  }
  const reference = write("reference.mjs", standInCompiler("old"))
  const candidate = write("candidate.mjs", standInCompiler("new"))
  const programs = [write("main.ts", ""), write("refused.ts", "")]
  const file = path.join(dir, "report.json")
  const run = spawnSync(
    process.execPath,
    ["tests/nish-cmp.js", "-r", reference, "-c", candidate, "--report", file, ...programs],
    { cwd: root, encoding: "utf8" }
  )
  if (run.status !== 1 || !fs.existsSync(file)) {
    return `exit ${run.status}, report ${fs.existsSync(file)}\n${run.stdout}${run.stderr}`
  }
  const report = JSON.parse(fs.readFileSync(file, "utf8"))
  return equal(
    {
      surfaces: report.undeclared.map((row) => row.surface),
      refused: report.refused,
      compared: report.compared,
    },
    { surfaces: NAMES, refused: [path.relative(root, programs[1])], compared: 1 }
  )
}

/** Runs the script over `reports` with `open` as the issue already there, and returns its exit and its `gh` calls. */
const drive = (dir, reports, { rows = ROWS, open = "" } = {}) => {
  const work = fs.mkdtempSync(path.join(dir, "drive-"))
  const bin = path.join(work, "bin")
  const calls = path.join(work, "calls")
  fs.mkdirSync(bin)
  fs.writeFileSync(path.join(bin, "gh"), STAND_IN_GH, { mode: 0o755 })
  fs.writeFileSync(calls, "")
  for (const [name, report] of Object.entries(reports)) {
    fs.writeFileSync(path.join(work, name), JSON.stringify(report))
  }
  const run = spawnSync(
    process.execPath,
    ["scripts/nish-cmp-main.mjs", "--rows", rows, "--reports", work, "--run", "RUN"],
    {
      cwd: root,
      encoding: "utf8",
      env: { ...process.env, PATH: `${bin}${path.delimiter}${process.env.PATH}`, CALLS: calls, OPEN: open },
    }
  )
  const made = fs
    .readFileSync(calls, "utf8")
    .split("\n")
    .filter((line) => line !== "")
    .map((line) => JSON.parse(line))
  return {
    status: run.status,
    stderr: run.stderr,
    calls: made,
    verbs: made.map((c) => c.args.slice(0, 2).join(" ")),
  }
}
// HEAD stands for the tag: the checkout a shard runs in has no tags.
const ROWS = JSON.stringify([
  { asset: "a", tag: "HEAD" },
  { asset: "b", tag: "HEAD" },
])
const clean = { undeclared: [], unnamed: [], refused: [] }
const differs = (program, surface) => ({ ...clean, undeclared: [{ program, surface, detail: "" }] })

/** Every program of a list too long for one page, in order, over the pages the script files. */
const longListCheck = (dir) => {
  const undeclared = Array.from({ length: 3000 }, (_, i) => ({
    program: `tests/link/program_${String(i).padStart(4, "0")}/main.ts`,
    surface: "main.ll",
    detail: "",
  }))
  const { status, calls } = drive(dir, { "a.json": { ...clean, undeclared }, "b.json": clean })
  const pages = calls.filter((c) => c.body !== null).map((c) => c.body)
  const listed = pages.join("").match(/program_\d{4}/g) ?? []
  if (status !== 1 || pages.length < 2 || pages.some((page) => page.length > 65_536)) {
    return `exit ${status}, page lengths ${pages.map((page) => page.length)}`
  }
  return equal(
    listed,
    undeclared.map((row) => row.program.split("/")[2])
  )
}

const issueChecks = (dir) => {
  const first = drive(dir, {
    "a.json": { ...differs("p.ts", "p.ll"), refused: ["r.ts"] },
    "a.no-sidecars.json": differs("r.ts", "r.ll"),
    "b.json": { ...differs("p.ts", "p.ll"), unnamed: ["words nobody released"] },
  })
  const body = first.calls.at(-1)?.body ?? ""
  const wanted = [
    "p.ts: p.ll  [a, b]",
    "r.ts: r.ll  [a --no-sidecars]",
    "words nobody released",
    "Undeclared differences (2)",
    "Commits on `main` after HEAD (0)",
    "RUN",
  ]
  const absent = wanted.filter((text) => !body.includes(text))
  const again = drive(dir, { "a.json": differs("p.ts", "p.ll"), "b.json": clean }, { open: "7" })
  const green = drive(dir, { "a.json": clean, "b.json": clean }, { open: "7" })
  const quiet = drive(dir, { "a.json": clean, "b.json": clean })
  // The second pass is owed when the first refused a program, and `b` never ran.
  const partial = drive(dir, { "a.json": { ...clean, refused: ["r.ts"] } }, { open: "7" })
  const partialBody = partial.calls.find((c) => c.args[1] === "edit")?.body ?? ""
  const noRows = drive(dir, {}, { rows: "" })
  return [
    [
      "a difference opens one issue with every row's and both passes' files",
      absent.length > 0
        ? `missing ${JSON.stringify(absent)} in:\n${body}${first.stderr}`
        : equal([first.status, first.verbs], [1, ["label create", "issue list", "issue create"]]),
    ],
    [
      "a rerun updates the open issue rather than opening another",
      equal([again.status, again.verbs], [1, ["label create", "issue list", "issue edit", "issue comment"]]),
    ],
    [
      "a run that agrees closes the open issue, and touches nothing when there is none",
      equal(
        [green.status, green.verbs, quiet.status, quiet.verbs],
        [0, ["issue list", "issue comment", "issue close"], 0, ["issue list"]]
      ),
    ],
    [
      "a pass with no report is named and never closes the issue",
      partial.status === 1 &&
      !partial.verbs.includes("issue close") &&
      ["- a, without sidecars", "- b, with sidecars", "- b, without sidecars"].every((l) =>
        partialBody.includes(l)
      )
        ? null
        : `exit ${partial.status}, ${partial.verbs}\n${partialBody}`,
    ],
    [
      "seeds that could not be read are filed",
      equal([noRows.status, noRows.verbs.at(-1)], [1, "issue create"]),
    ],
  ]
}

const workflow = (file) =>
  fs
    .readFileSync(path.join(root, ".github", "workflows", file), "utf8")
    .split("\n")
    .filter((line) => !line.trimStart().startsWith("#"))
/** The lines of job `id`, its header included. */
const job = (lines, id) => {
  const start = lines.indexOf(`  ${id}:`)
  const end = lines.findIndex((line, i) => i > start && /^ {2}\S/.test(line))
  return start < 0 ? "" : lines.slice(start, end < 0 ? lines.length : end).join("\n")
}

/** A pull request's one row in front of every row, in the `matrix` of ci.yml's nish-cmp. */
const NATIVE_ROW =
  "needs.scope.outputs.rows == 'native' && needs.seeds.outputs.cmp_native != '[]' && needs.seeds.outputs.cmp_native || "

/**
 * What ci.yml's nish-cmp adds to each pass to compare with a pull request's
 * base commit. Off a pull request `REFERENCE` is the seed and `BASE` is empty,
 * which `tests/suite/ci.js` holds.
 */
const BASE_ARGS = '--reference "$REFERENCE" ${BASE:+--base "$BASE"} '

/** What a comparison job compares: its matrix with every row, its runner, its tools, its seed check and its nish-cmp runs. */
const comparison = (text) => ({
  matrix: /seed: (\$\{\{.*\}\})/.exec(text)?.[1].replace(NATIVE_ROW, ""),
  runner: /runs-on: (.*)/.exec(text)?.[1],
  node: /node-version: (.*)/.exec(text)?.[1],
  packages: /packages: (.*)/.exec(text)?.[1],
  seed: /bash scripts\/fetch-seed\.sh.*/.exec(text)?.[0],
  passes: [...text.replace(/\\\n\s*/g, "").matchAll(/node tests\/nish-cmp\.js ([^|\n]*)/g)].map((m) =>
    m[1]
      .replace(BASE_ARGS, "")
      .replace(/--(?:verbose|report "[^"]*") ?/g, "")
      .trim()
  ),
})

const workflowChecks = () => {
  const lines = workflow("nish-cmp-main.yml")
  const text = lines.join("\n")
  const release = workflow("release.yml")
  const start = job(release, "nish-cmp-main")
  const waits = release.filter((line) => /^ {4}needs:/.test(line) && line.includes("nish-cmp-main"))
  const ours = comparison(job(lines, "compare"))
  const theirs = comparison(job(workflow("ci.yml"), "nish-cmp"))
  const writes = (block) => block.match(/^\s+[\w-]+: write$/gm)?.map((line) => line.trim()) ?? []
  return [
    [
      "it compares every row and the two passes ci.yml's nish-cmp compares off a pull request",
      ours.passes.length === 2
        ? equal(ours, theirs)
        : `${ours.passes.length} passes: ${JSON.stringify(ours)}`,
    ],
    [
      "release.yml dispatches it on main after `release`, and no job waits for that",
      start.includes("needs: [release]") &&
      start.includes("needs.release.result == 'success'") &&
      start.includes('gh workflow run nish-cmp-main.yml --repo "$GITHUB_REPOSITORY" --ref main') &&
      waits.length === 0
        ? null
        : `${start}\n${waits}`,
    ],
    [
      "nothing but a dispatch starts it, so a pull request gets no job from it",
      equal(lines.slice(lines.indexOf("on:"), lines.indexOf("permissions:")).filter(Boolean), [
        "on:",
        "  workflow_dispatch:",
      ]),
    ],
    [
      "the dispatching job writes only `actions` and the run only `issues`",
      equal(
        [writes(start), writes(text), writes(job(lines, "report"))],
        [["actions: write"], ["issues: write"], ["issues: write"]]
      ),
    ],
  ]
}

/** Each check as `[label, failure or null]`. */
const nishCmpMain = () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nish-cmp-main-test-"))
  try {
    return [
      [`--report lists all ${FILES} undeclared files, past the 20 the text prints`, reportCheck(dir)],
      ["a list too long for one issue body is filed whole, over pages", longListCheck(dir)],
      [
        "a page cut inside a fence closes and reopens it",
        equal(paginate(["```text", "aaaaaaaa", "bbbbbbbb", "```"], 24), [
          "```text\naaaaaaaa\n```",
          "```text\nbbbbbbbb\n```",
        ]),
      ],
      ...issueChecks(dir),
      ...workflowChecks(),
    ]
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
}

export { nishCmpMain }
