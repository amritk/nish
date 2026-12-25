#!/usr/bin/env node
// Turns the reports .github/workflows/nish-cmp-main.yml collects after a
// release into one tracking issue: `main` compared with the release that was
// just published, on every row and in both passes ci.yml's `nish-cmp` job runs.
//
// It opens, edits, comments on and closes that issue and does nothing else. The
// declarations themselves are a pull request a person or a session writes.
import { execFileSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"

const LABEL = "nish-cmp-main"
// GitHub refuses an issue body or a comment over 65,536 characters.
const PAGE = 60_000

const HELP = `usage: node scripts/nish-cmp-main.mjs --rows <json> --reports <dir> [options]

Read the \`tests/nish-cmp.js --report\` files of a run against the last release,
and open, update or close the one issue labelled ${LABEL}.

      --rows <json>     ci.yml's nish-cmp matrix, as .github/seed-matrix.sh
                        writes it to \`cmp\`; empty when it could not be read
      --reports <dir>   <asset>.json and <asset>.no-sidecars.json for each row
      --commit <sha>    the commit of main that was compared (default: HEAD)
      --run <url>       the run, linked from the issue
      --dry-run         print the pages and touch no issue
  -h, --help            this text

exit codes: 0 main agrees with the release, 1 it does not or a row has no
result, 2 usage`

/** The parsed report at `file`, or null when no run wrote a whole one. */
const readReport = (file) => {
  try {
    const report = JSON.parse(fs.readFileSync(file, "utf8"))
    const lists = [report.undeclared, report.unnamed, report.refused]
    return lists.every(Array.isArray) ? report : null
  } catch {
    return null
  }
}

/**
 * Every row's two passes, merged. `differences` maps `program: file` to the
 * places that saw it, so one difference on two rows is listed once. A pass that
 * left no report is in `noResult`: it agreed with nothing.
 */
const collect = (rows, dir) => {
  const differences = new Map()
  const unnamed = new Set()
  const noResult = []
  const take = (report, where) => {
    for (const { program, surface } of report.undeclared) {
      const key = `${program}: ${surface}`
      differences.set(key, [...(differences.get(key) ?? []), where])
    }
    for (const words of report.unnamed) {
      unnamed.add(words)
    }
  }
  if (rows.length === 0) {
    noResult.push("every row: the last release's seeds could not be read")
  }
  for (const { asset } of rows) {
    const full = readReport(path.join(dir, `${asset}.json`))
    if (full === null) {
      noResult.push(`${asset}, with sidecars`, `${asset}, without sidecars`)
      continue
    }
    take(full, asset)
    // The second pass compiles only what the first saw both compilers refuse.
    if (full.refused.length === 0) {
      continue
    }
    const bare = readReport(path.join(dir, `${asset}.no-sidecars.json`))
    if (bare === null) {
      noResult.push(`${asset}, without sidecars`)
      continue
    }
    take(bare, `${asset} --no-sidecars`)
  }
  return { differences, unnamed: [...unnamed], noResult }
}

const git = (args) => execFileSync("git", args, { encoding: "utf8" }).trim()

/** `main`'s commits that `tag` does not hold, or null when git cannot say: the differences are filed either way. */
const commitsAfter = (tag, commit) => {
  try {
    const log = git(["log", "--first-parent", "--format=%h %s", `${tag}..${commit}`])
    return log === "" ? [] : log.split("\n")
  } catch {
    return null
  }
}

/** The issue's text as lines, the lists inside a fence so that no name or subject in them links or mentions. */
const render = ({ found, tag, commit, commits, run }) => {
  const { differences, unnamed, noResult } = found
  const lines = [
    differences.size + unnamed.length > 0
      ? `\`main\` at ${commit} does not match ${tag}, the last release, and nothing declares why.`
      : `\`main\` at ${commit} could not be compared with ${tag} on every row, and no difference was found on the rest.`,
    "",
  ]
  if (differences.size + unnamed.length > 0) {
    lines.push(
      "**This is `main`'s problem, not a pull request's.** Every pull request up to date with `main` " +
        "can fail `nish-cmp` on what is listed below until `main` declares it.",
      "",
      "To fix it, open one pull request that adds the declarations `tests/nish-cmp/README.md` describes, each " +
        "with the release-note words of the change that made the difference. A difference nobody intended " +
        "is a bug to fix instead.",
      ""
    )
  }
  if (run !== "") {
    lines.push(`Run, with the differing lines in its \`nish-cmp-*\` artifacts: ${run}`, "")
  }
  if (noResult.length > 0) {
    lines.push(
      "## No result",
      "",
      "These did not finish, so the lists below may be incomplete. Run the workflow again:",
      ""
    )
    lines.push(...noResult.map((row) => `- ${row}`), "")
  }
  lines.push(`## Undeclared differences (${differences.size})`, "")
  if (differences.size > 0) {
    lines.push("```text")
    for (const key of [...differences.keys()].sort()) {
      lines.push(`${key}  [${differences.get(key).join(", ")}]`)
    }
    lines.push("```", "")
  }
  if (unnamed.length > 0) {
    lines.push(
      `## Declarations no release note names (${unnamed.length})`,
      "",
      "```text",
      ...unnamed,
      "```",
      ""
    )
  }
  if (commits === null) {
    lines.push(`git could not list the commits on \`main\` after ${tag}.`, "")
    return lines
  }
  lines.push(`## Commits on \`main\` after ${tag} (${commits.length})`, "")
  if (commits.length > 0) {
    lines.push("```text", ...commits, "```", "")
  }
  return lines
}

/** `lines` as pages of at most `limit` characters, cut between lines, with a fence a cut falls in closed and reopened. */
const paginate = (lines, limit = PAGE) => {
  const pages = []
  let page = []
  let size = 0
  let fence = null
  for (const line of lines) {
    // Room for the closing fence as well as the line and its newline, so a line
    // that is that fence always fits.
    const closes = fence !== null && line.startsWith("```")
    if (!closes && page.length > 0 && size + line.length + 5 > limit) {
      pages.push([...page, ...(fence === null ? [] : ["```"])].join("\n"))
      page = fence === null ? [] : [fence]
      size = fence === null ? 0 : fence.length + 1
    }
    if (line.startsWith("```")) {
      fence = fence === null ? line : null
    }
    page.push(line)
    size += line.length + 1
  }
  pages.push(page.join("\n"))
  return pages
}

const gh = (args) => execFileSync("gh", args, { encoding: "utf8" })

/** Runs `gh` with `text` as its `--body-file`. */
const ghWithBody = (args, text) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nish-cmp-main-"))
  const file = path.join(dir, "body.md")
  try {
    fs.writeFileSync(file, `${text}\n`)
    return gh([...args, "--body-file", file])
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
}

/** The open tracking issue's number, or "" when there is none. */
const openIssue = () =>
  gh([
    "issue",
    "list",
    "--label",
    LABEL,
    "--state",
    "open",
    "--json",
    "number",
    "--jq",
    ".[0].number // empty",
  ]).trim()

/** One issue holds the current state: its body is replaced by a rerun, which also leaves a comment so watchers hear. */
const fileIssue = (pages, title, note) => {
  gh([
    "label",
    "create",
    LABEL,
    "--force",
    "--color",
    "d93f0b",
    "--description",
    "main differs from the last release and nothing declares it",
  ])
  let issue = openIssue()
  if (issue === "") {
    issue = ghWithBody(["issue", "create", "--label", LABEL, "--title", title], pages[0]).trim()
  } else {
    ghWithBody(["issue", "edit", issue, "--title", title], pages[0])
    ghWithBody(["issue", "comment", issue], note)
  }
  for (const page of pages.slice(1)) {
    ghWithBody(["issue", "comment", issue], page)
  }
  return issue
}

const main = (argv) => {
  const options = { rows: null, reports: null, commit: "HEAD", run: "" }
  let dryRun = false
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === "-h" || arg === "--help") {
      process.stdout.write(`${HELP}\n`)
      return 0
    }
    if (arg === "--dry-run") {
      dryRun = true
    } else if (arg.startsWith("--") && Object.hasOwn(options, arg.slice(2)) && argv[i + 1] !== undefined) {
      options[arg.slice(2)] = argv[++i]
    } else {
      process.stderr.write(`nish-cmp-main: unknown option or missing value: ${arg}\n${HELP}\n`)
      return 2
    }
  }
  if (options.rows === null || options.reports === null) {
    process.stderr.write(`nish-cmp-main: --rows and --reports are required\n${HELP}\n`)
    return 2
  }

  const rows = options.rows === "" ? [] : JSON.parse(options.rows)
  const found = collect(rows, options.reports)
  const tag = rows[0]?.tag ?? "the last release"
  const commit = git(["rev-parse", options.commit])
  const agrees = found.differences.size === 0 && found.unnamed.length === 0 && found.noResult.length === 0
  if (agrees) {
    process.stdout.write(`nish-cmp-main: main at ${commit} agrees with ${tag} on ${rows.length} row(s)\n`)
    const issue = dryRun ? "" : openIssue()
    if (issue !== "") {
      ghWithBody(
        ["issue", "comment", issue],
        `\`main\` at ${commit} agrees with ${tag} on every row. ${options.run}`
      )
      gh(["issue", "close", issue])
    }
    return 0
  }

  const commits = commitsAfter(tag, commit)
  const pages = paginate(render({ found, tag, commit, commits, run: options.run }))
  process.stdout.write(`${pages.join("\n")}\n`)
  if (!dryRun) {
    const count = found.differences.size + found.unnamed.length
    const summary = count > 0 ? `${count} undeclared difference(s)` : "a row with no result"
    const issue = fileIssue(
      pages,
      `nish-cmp: main differs from ${tag} (${summary})`,
      `Compared again: \`main\` at ${commit} against ${tag}, ${summary}. The description above is now this run's. ${options.run}`
    )
    process.stdout.write(`nish-cmp-main: ${issue}\n`)
  }
  return 1
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  // Not process.exit, which can end a run before a long list has left the pipe.
  process.exitCode = main(process.argv.slice(2))
}
export { paginate }
