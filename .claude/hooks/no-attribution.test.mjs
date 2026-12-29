// Exercises no-attribution.mjs, the PreToolUse hook beside this file: every
// case is [label, the exit code the hook should give, the event it is fed].
// A blocked call is exit 2; anything else is exit 0.
//
//   node .claude/hooks/no-attribution.test.mjs
//
// `npm test` runs it. The
// banned strings are built by concatenation so that editing this file, and
// grepping the repository for them, does not turn up a line that reads like
// the real thing.
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"

const here = path.dirname(fileURLToPath(import.meta.url))
const HOOK = path.join(here, "no-attribution.mjs")
const CWD = path.resolve(here, "..", "..")

const coauth = `Co-Authored-By: ${"Claude"} Opus 5 <noreply@anthropic.com>`
const session = `Claude-Session: ${"https://"}claude.ai/code/session_01P9`
const footer = `\u{1F916} Generated with [${"Claude"} Code](https://claude.com/claude-code)`

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "no-attribution-test-"))
const messageFile = path.join(tmp, "msg.txt")
fs.writeFileSync(messageFile, `chore: something\n\n${coauth}\n`)

// A message file of the same name in a directory below, so that a case can tell
// which of the two `git -C <dir> commit -F msg.txt` was read from.
const cleanDir = path.join(tmp, "clean dir")
fs.mkdirSync(cleanDir)
fs.writeFileSync(path.join(cleanDir, "msg.txt"), "chore: something\n")
fs.writeFileSync(path.join(cleanDir, "notes(1).txt"), "chore: something\n")
fs.copyFileSync(messageFile, path.join(cleanDir, "notes"))
const bannedDir = path.join(tmp, "banned dir")
fs.mkdirSync(bannedDir)
fs.copyFileSync(path.join(tmp, "msg.txt"), path.join(bannedDir, "msg.txt"))
fs.copyFileSync(messageFile, path.join(tmp, "msg(1).txt"))
fs.writeFileSync(path.join(tmp, "after.sh"), "true\n")
fs.mkdirSync(path.join(cleanDir, "deep"))
fs.symlinkSync(path.join(cleanDir, "deep"), path.join(tmp, "link"))

const bash = (command, cwd = CWD) => ({ tool_name: "Bash", cwd, tool_input: { command } })
const mcp = (toolName, toolInput) => ({ tool_name: toolName, cwd: CWD, tool_input: toolInput })

const cases = [
  ["BLOCK  agent co-author in -m", 2, bash(`git commit -m "fix: x\n\n${coauth}"`)],
  ["BLOCK  session trailer in a heredoc", 2, bash(`git commit -F - <<MSG\nfeat: y\n\n${session}\nMSG`)],
  ["BLOCK  the message file named by -F", 2, bash(`git commit -q -F ${messageFile}`)],
  ["BLOCK  gh pr create --body", 2, bash(`gh pr create --title t --body "x\n\n${footer}"`)],
  ["BLOCK  an annotated tag", 2, bash(`git tag -a v9 -m "release\n\n${coauth}"`)],
  [
    "BLOCK  a PR body through the GitHub MCP",
    2,
    mcp("mcp__github__create_pull_request", { title: "feat: z", body: `Does a thing.\n\n${footer}` }),
  ],
  [
    "BLOCK  an issue comment through the GitHub MCP",
    2,
    mcp("mcp__github__add_issue_comment", { body: `Fixed in the last push.\n\n${session}` }),
  ],
  [
    "BLOCK  a squash message through the GitHub MCP",
    2,
    mcp("mcp__github__merge_pull_request", {
      merge_method: "squash",
      commit_message: `Does a thing.\n\n${coauth}`,
    }),
  ],
  ["BLOCK  git -C <dir> commit", 2, bash(`git -C /srv/nish commit -m "fix: x\n\n${session}"`)],
  ["BLOCK  git -C with a quoted path", 2, bash(`git -C "/srv/my nish" commit -m "fix: x\n\n${session}"`)],
  [
    "BLOCK  git -C with a command substitution",
    2,
    bash(`git -C $(git rev-parse --show-toplevel) commit -m "fix: x\n\n${session}"`),
  ],
  ["BLOCK  git -c key=value commit", 2, bash(`git -c user.name="A Person" commit -m "fix: x\n\n${session}"`)],
  [
    "BLOCK  several global options before the subcommand",
    2,
    bash(`git --no-pager --git-dir=.git --work-tree . -c a.b=c commit -m "fix: x\n\n${session}"`),
  ],
  ["BLOCK  a message file named relative to git -C", 2, bash(`git -C ${tmp} commit -F msg.txt`)],
  ["BLOCK  git -C that is not the first option", 2, bash(`git --no-pager -C ${tmp} commit -F msg.txt`)],
  ["BLOCK  a second git -C, relative to the first", 2, bash(`git -C "${cleanDir}" -C .. commit -F msg.txt`)],
  ["BLOCK  git -C with backticks", 2, bash(`git -C \`git rev-parse --show-toplevel\` commit -m "${coauth}"`)],
  ["BLOCK  git -C with a nested substitution", 2, bash(`git -C $(dirname "$(pwd)") commit -m "${coauth}"`)],
  ["BLOCK  git -C and a line continuation", 2, bash(`git -C . \\\n  commit -m "${coauth}"`)],
  ["BLOCK  git -C with an escaped space", 2, bash("git -C banned\\ dir commit -F msg.txt", tmp)],
  [
    "BLOCK  git -C with quotes inside a quoted substitution",
    2,
    bash(`git -C "$(cd "my dir" && pwd)" commit -m "${coauth}"`),
  ],
  ["BLOCK  git -C with a single-quoted directory", 2, bash("git -C 'banned dir' commit -F msg.txt", tmp)],
  ["BLOCK  a line continuation straight after git", 2, bash(`git\\\n  commit -m "${coauth}"`)],
  [
    "BLOCK  the second of two commits, in its own directory",
    2,
    bash(`git -C "${cleanDir}" commit -m ok; git commit -F msg.txt`, tmp),
  ],
  [
    "BLOCK  the first of two commits, in its own directory",
    2,
    bash(`git -C ${tmp} commit -F msg.txt; git commit -m ok`, cleanDir),
  ],
  // A title that names a `git -C` command is prose, not the command the file
  // belongs to. `clean dir` holds a clean file of the same name.
  ...[
    'gh pr create --title "hooks: read git -C <dir> commit" --body-file msg.txt',
    'gh pr create --title "fix: scan git -C sub commit" -F msg.txt',
    'gh issue create -t "git -C sub tag is unscanned" --body-file msg.txt',
    "gh pr create --title 'git -C clean\\ dir commit' -F msg.txt",
    'git commit -m "docs: explain git -C sub commit" -F msg.txt',
  ].map((command) => [`BLOCK  prose that names git -C: ${command}`, 2, bash(command, tmp)]),
  // The file name is the last word inside the quotes of the outer command.
  ...[
    'bash -c "git commit -F msg.txt"',
    "sh -c 'git commit -F msg.txt'",
    'eval "git commit -F msg.txt"',
    'bash -lc "git add -A && git commit -F msg.txt"',
    `bash -c "git -C 'banned dir' commit -F msg.txt"`,
    `sh -c "bash -c 'git commit -F msg.txt'"`,
  ].map((command) => [`BLOCK  a file name before a closing quote: ${command}`, 2, bash(command, tmp)]),
  // So it is when another quote follows the closing one with no space between.
  ...[
    'sh -c "git commit -F msg.txt";"true"',
    'sh -c "git commit -F msg.txt"&&"true"',
    "sh -c 'git commit -F msg.txt'||'true'",
    'sh -c "git commit -F msg.txt"|"cat"',
    'bash -c "git commit -F msg.txt";"$HOME/bin/after"',
    'sh -c "git commit -F msg.txt";x="y"',
    'sh -c "git commit -F msg.txt";echo" done"',
    '(sh -c "git commit -F msg.txt")>"log"',
    'x=$(sh -c "git commit -F msg.txt")"y"',
    'x=`sh -c "git commit -F msg.txt"`"y"',
    'sh -c "git commit -F msg.txt">"log"',
    `sh -c "git commit -F msg'(1)'.txt";"true"`,
    'bash -c "sh -c \\"git commit -F msg.txt\\"\\;\\"true\\""',
  ].map((command) => [
    `BLOCK  a closing quote with another after it: ${JSON.stringify(command)}`,
    2,
    bash(command, tmp),
  ]),
  // The name run together with the next command is no path to `after.sh`, which
  // exists, though dropping each `x/..` from it would leave that.
  ...[
    'sh -c "git commit -F msg.txt";"$REPO/../after.sh"',
    'sh -c "git commit -F msg.txt"&&"$REPO/../after.sh"',
    'sh -c "git commit -F msg.txt";"./../after.sh"',
  ].map((command) => [`BLOCK  a closing quote, then a path with ..: ${command}`, 2, bash(command, tmp)]),
  // Neither `wt` nor `o` exists until the command has run.
  ...[
    "git worktree add wt && git -C wt commit --allow-empty -F ../msg.txt",
    "mkdir -p o && git commit --allow-empty -F o/../msg.txt",
    'mkdir -p o && sh -c "git commit --allow-empty -F o/../msg.txt";"$REPO/../after.sh"',
  ].map((command) => [`BLOCK  .. out of a directory the command makes: ${command}`, 2, bash(command, tmp)]),
  ["BLOCK  a file name with .. in it", 2, bash('git commit -F "../banned dir/msg.txt"', cleanDir)],
  // Shell syntax straight after the file name is not part of the name.
  ...[
    "(git commit -F msg.txt)",
    "x=$(git commit -F msg.txt)",
    "x=`git commit -F msg.txt`",
    "git commit -F msg.txt>log",
    'sh -c "(git commit -F msg.txt)"',
  ].map((command) => [`BLOCK  a file name before shell syntax: ${command}`, 2, bash(command, tmp)]),
  // Shell syntax in a quoted part of the name is.
  ...[`git commit -F msg"(1)".txt`, `(git commit -F msg"(1)".txt)`, "git commit -F msg'(1)'.txt>log"].map(
    (command) => [`BLOCK  a file name with a quoted parenthesis: ${command}`, 2, bash(command, tmp)]
  ),
  [
    "BLOCK  a file name with a parenthesis, in escaped quotes",
    2,
    bash('sh -c "git commit -F \\"msg(1).txt\\""', tmp),
  ],
  [
    "ALLOW  a clean file whose name starts like a banned one's",
    0,
    bash('git commit -F "notes(1).txt"', cleanDir),
  ],
  [
    "ALLOW  the same clean file, with only part of its name in quotes",
    0,
    bash('git commit -F notes"(1)".txt', cleanDir),
  ],
  ["BLOCK  a file name with an escaped space", 2, bash("git commit -F banned\\ dir/msg.txt", tmp)],
  // As it stands `link/..` holds a clean file, but the command replaces `link`.
  [
    "BLOCK  .. out of a symbolic link the command replaces",
    2,
    bash("rm link && mkdir link && git commit --allow-empty -F link/../msg.txt", tmp),
  ],
  // An argument that names a git command does not take the file from the
  // command the argument belongs to. `clean dir` holds a clean file of the same name.
  ...[
    `git -C "../banned dir" commit --trailer "Refs: git -C sub commit" -F msg.txt`,
    `git -C "../banned dir" commit --trailer "Refs: git commit" -F msg.txt`,
    `git -C "../banned dir" commit -m "a\\\nb" --trailer "Refs: git -C sub commit" -F msg.txt`,
    `sh -c "git -C '../banned dir' commit --trailer 'Refs: git -C sub commit' -F msg.txt"`,
  ].map((command) => [`BLOCK  an argument that names git: ${command}`, 2, bash(command, cleanDir)]),
  [
    "BLOCK  a file outside the quotes that hold its git -C",
    2,
    bash(`git -C "clean dir" commit -m ok; eval "git -C 'banned dir' commit" -F msg.txt`, tmp),
  ],
  [
    "ALLOW  a clean file in git -C, a banned one here, and an argument that names git",
    0,
    bash('git -C "clean dir" commit --trailer "Refs: git -C sub commit" -F msg.txt', tmp),
  ],
  [
    "ALLOW  a clean file in git -C, a banned one in the git -C of another commit",
    0,
    bash('git -C "banned dir" commit -m ok; git -C "clean dir" commit -F msg.txt', tmp),
  ],
  ["ALLOW  an option too long to match, which fails open", 0, bash(`git -c ${"x".repeat(1e7)} commit`)],
  ...["Opus", "Sonnet", "Haiku", "Fable"].map((family) => [
    `BLOCK  the model name ${family} with a version`,
    2,
    bash(`git commit -m "docs: reviewed with ${family} ${"5"}"`),
  ]),
  [
    "ALLOW  a clean squash message through the GitHub MCP",
    0,
    mcp("mcp__github__merge_pull_request", { merge_method: "squash", commit_message: "Does a thing." }),
  ],
  [
    "ALLOW  a GitHub MCP call that only reads",
    0,
    mcp("mcp__github__search_pull_requests", { query: session }),
  ],
  ["ALLOW  git -C <dir> log", 0, bash(`git -C /srv/nish log --grep="${coauth}" commit`)],
  ["ALLOW  git -C into a directory called commit", 0, bash(`git -C commit log --grep="${coauth}"`)],
  ["ALLOW  git -c with a subcommand in its value", 0, bash(`git -c alias.x=commit log --grep="${coauth}"`)],
  ["ALLOW  git -C <dir> merge-base", 0, bash(`git -C . merge-base HEAD main; git log --grep="${coauth}"`)],
  ["ALLOW  git commit-graph", 0, bash(`git commit-graph write; git log --grep="${coauth}"`)],
  ["ALLOW  git --help commit", 0, bash(`git --help commit; git log --grep="${coauth}"`)],
  ...[
    "-h",
    "-v",
    "--version",
    "--help\\\n",
    "--html-path",
    "--man-path",
    "--info-path",
    "--exec-path",
    "--list-cmds=main",
  ].map((option) => [
    `ALLOW  git ${JSON.stringify(option)} commit`,
    0,
    bash(`git ${option} commit; git log --grep="${coauth}"`),
  ]),
  [
    "ALLOW  git -C, continued, then a directory called merge",
    0,
    bash(`git -C\\\n merge log --grep="${coauth}"`),
  ],
  ["ALLOW  git ending its line, then an option", 0, bash(`which git\n-C x commit; echo "${coauth}"`)],
  ["ALLOW  many continued options, in bounded time", 0, bash(`git ${"-c\\\n".repeat(200)} ;`)],
  ["ALLOW  an option that ends its line", 0, bash(`git --bare\nmerge; git log --grep="${coauth}"`)],
  [
    "ALLOW  a clean file in git -C, a banned one here",
    0,
    bash(`git -C "${cleanDir}" commit -F msg.txt`, tmp),
  ],
  [
    "ALLOW  a clean file here, a banned one in the git -C of another command",
    0,
    bash(`git -C ${tmp} log -1; git commit -F msg.txt`, cleanDir),
  ],
  ["ALLOW  the word fable with no version", 0, bash('git commit -m "docs: tell the fable in 3 acts"')],
  ["ALLOW  a clean commit", 0, bash('git commit -m "docs(readme): centred header\n\nRefs: README.md"')],
  [
    "ALLOW  a human co-author",
    0,
    bash('git commit -m "fix: x\n\nCo-Authored-By: A Person <person@example.com>"'),
  ],
  ["ALLOW  reading the history for them", 0, bash(`git log --grep="${coauth}"`)],
  [
    "ALLOW  a commit from a path with claude-0 in it",
    0,
    bash("git commit -q -F /tmp/claude-0/scratch/msg-that-does-not-exist.txt"),
  ],
  ["ALLOW  npm test", 0, bash("npm test")],
  [
    "ALLOW  a clean PR through the GitHub MCP",
    0,
    mcp("mcp__github__create_pull_request", { title: "feat: z", body: "Does a thing." }),
  ],
  // The two that bit us: prose about the rule is not a breach of it. Both
  // name a trailer on one line and `.claude/...` further down, which a
  // pattern that runs past the end of a line reads as one line.
  [
    "ALLOW  a PR body that describes the rule",
    0,
    mcp("mcp__github__update_pull_request", {
      body: "Adds a hook that refuses an agent `Co-Authored-By:` trailer.\n\nSee `.claude/hooks/no-attribution.mjs`.",
    }),
  ],
  [
    "ALLOW  a human co-author above a path with claude in it",
    0,
    bash(
      'git commit -m "fix: x\\n\\nCo-Authored-By: A Person <p@example.com>" && node .claude/hooks/no-attribution.test.mjs'
    ),
  ],
  ["ALLOW  a tool the matcher does not cover", 0, mcp("Write", { file_path: "CLAUDE.md", content: session })],
  ["ALLOW  unparseable stdin, which fails open", 0, "not json at all"],
]

let failed = 0
for (const [label, expected, event] of cases) {
  const input = typeof event === "string" ? event : JSON.stringify(event)
  const run = spawnSync("node", [HOOK], { input, encoding: "utf8", timeout: 20_000 })
  const ok = run.status === expected
  if (!ok) {
    failed++
  }
  console.log(`${ok ? "pass" : "FAIL"}  ${label}  (exit ${run.status}, wanted ${expected})`)
  if (!ok && run.stderr) {
    console.log(run.stderr.replace(/^/gm, "        "))
  }
}

fs.rmSync(tmp, { recursive: true, force: true })
console.log(failed === 0 ? `\nall ${cases.length} cases pass` : `\n${failed} case(s) failed`)
process.exit(failed === 0 ? 0 : 1)
