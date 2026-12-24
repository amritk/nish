#!/usr/bin/env node
// PreToolUse hook: keep tool attribution out of the repository's history and
// out of its GitHub conversations.
//
// CLAUDE.md and AGENTS.md already forbid session links, tracking IDs, model
// names and platform attributions in commits, code and PR text. The rule is
// easy to break by accident rather than by choice: an agent platform can
// inject a system instruction of its own that appends a `Co-Authored-By:`
// line naming a model, a session-link trailer or a "Generated with ..."
// footer, and an agent reading both reads them as compatible. A commit is
// awkward to fix once pushed and impossible once merged, so this refuses the
// tool call instead.
//
// What it inspects, and nothing else:
//   * a Bash command that runs `git commit`, `tag`, `merge`, `notes`, `rebase`
//     or `revert`, with or without global options such as `-C <dir>` before the
//     subcommand, or `gh pr`, `issue`, `release` or `api`. The match is on the
//     subcommand, so `git tag -l` is scanned too. The whole command is scanned,
//     and so is the file named by `-F`, `-t`, `--file`, `--body-file` or
//     `--template`, from the directory `-C` gives, and from the working
//     directory too when a command in the call has no global options. Not
//     read: a file joined to its option (`-Fmsg.txt`, `-aF msg.txt`), the
//     `@file` of a `gh api -F body=@file`, a path that needs the shell to
//     expand it, or a path only partly in quotes when the quotes come first or
//     hold a space (`"my dir"/msg.txt`), or a path with a space in escaped
//     quotes (`\"my dir/msg.txt\"`). A file in the `-C` directory of a
//     command whose text names another `git -C` in escaped quotes or in a
//     `$(...)` may not be read either
//   * a GitHub MCP call listed in `GITHUB_PROSE`: one that writes or merges a
//     pull request, writes an issue, a comment or a review, pushes files or
//     creates a repository. Every string in its input is scanned
// `Edit`, `Write` and every other command are untouched, so documenting the
// rule (this file included) still works, as does `git log --grep`.
//
// Exit 2 is what blocks a PreToolUse call; stderr is what the agent is told.
// Anything unexpected -- unreadable stdin, a shape we do not recognise -- exits
// 0, because a hook that cannot parse its input should not stop the session.
//
// The patterns themselves are in `attribution-patterns.mjs` beside this file.
// A footer a platform appends to a pull request body after the call that
// opened it is out of this hook's sight (#176), and no CI check reads the body.
//
// The cases it is meant to catch, and the ones it must leave alone, are in
// `no-attribution.test.mjs` beside this file; `npm test` runs it:
//
//   node .claude/hooks/no-attribution.test.mjs
import fs from "node:fs"
import path from "node:path"
import { bannedIn, restoreNewlines } from "./attribution-patterns.mjs"

/**
 * A `$`: a variable's, or a whole `$(...)` with room for one more inside it. A
 * third level is not followed.
 */
const DOLLAR = /\$(?:\((?:[^()]|\([^()]*\))*\)|(?!\())/.source

/** One shell word. Its quoted parts and its substitutions may hold spaces. */
const WORD = String.raw`(?:"(?:\\.|${DOLLAR}|[^"\\$])*"|'[^']*'|\x60[^\x60]*\x60|${DOLLAR}|\\.|[^\s"'\x60\\$;|&])+`

/** What separates two words of one command: a newline does only when escaped. */
const GAP = /(?:[ \t]|\\\r?\n)+/.source

/** The global options that take their value as the next word. */
const TAKES_A_VALUE = /(?:-[Cc]|--(?:git-dir|work-tree|namespace|config-env|super-prefix|attr-source))/.source

/** The global options that make git print something and ignore the subcommand. */
const ONLY_PRINTS = /(?:-[hv]|--(?:help|version|(?:html|man|info|exec)-path|list-cmds=\S*))/.source

/**
 * The options git accepts before the subcommand. An option that takes a value
 * never matches without one: `git -C merge log` runs `log` in a directory
 * called `merge`, and is not a merge.
 */
const GLOBAL_OPTIONS = `(?:(?:${TAKES_A_VALUE}${GAP}${WORD}|(?!(?:${TAKES_A_VALUE}|${ONLY_PRINTS})${GAP})-${WORD})${GAP})*`

/**
 * Bash commands that write a message someone else will read later, with git's
 * global options as the first group. `merge-base` and `commit-graph` begin like
 * a subcommand that writes one and do not.
 */
const WRITES_A_MESSAGE = new RegExp(
  String.raw`\bgit(?:${GAP}(${GLOBAL_OPTIONS})|\s+)(?:commit(?!-graph)|tag|merge(?!-)|notes|rebase|revert)\b|\bgh\s+(?:pr|issue|release|api)\b`,
  "g"
)

/** Each global option in turn, with the directory when it is a `-C`. */
const OPTION = new RegExp(`-C${GAP}(${WORD})|${WORD}`, "g")

/**
 * `-F msg.txt`, `--file=msg.txt`, `--body-file msg.txt`, `-t template`. An
 * unquoted name ends where the shell ends it, so not with the `)` of
 * `(git commit -F msg.txt)`, but `msg"(1)".txt` is one name, and so is the
 * `\"msg(1).txt\"` of a command in quotes. The match can run on past a quote
 * that closes the command around this one: see `namesOf`.
 */
const MESSAGE_FILE =
  /(?:^|\s)(?:-F|-t|--file|--body-file|--template)(?:=|\s+)("[^"]+"|'[^']+'|(?:\\"[^"\s]*\\"|\\.|"[^"\s]*"|'[^'\s]*'|[^\s;|&()<>\x60\\])+)/g

/** A whole quoted string, or one escaped character. */
const QUOTED = /"(?:\\.|[^"\\])*"|'[^']*'|\\./gs

/** GitHub MCP tools whose input is prose that lands in a PR or an issue. */
const GITHUB_PROSE =
  /^mcp__github__(create_pull_request|update_pull_request|merge_pull_request|add_issue_comment|issue_write|add_comment_to_pending_review|add_reply_to_pull_request_comment|pull_request_review_write|create_or_update_file|push_files|create_repository)$/

const readStdin = () => {
  try {
    return fs.readFileSync(0, "utf8")
  } catch {
    return ""
  }
}

/** A shell word without its quotes and escapes. Variables stay as written. */
const unquote = (word) =>
  word.replace(
    /"((?:\\.|[^"\\])*)"|'([^']*)'|\\(.)/g,
    (_, double, single, escaped) => double ?? single ?? escaped
  )

/** Where git runs: each `-C` is relative to the one before it. */
const directoryOf = (options, cwd) =>
  [...options.matchAll(OPTION)].reduce(
    (directory, [, dir]) => (dir === undefined ? directory : path.resolve(directory, unquote(dir))),
    cwd
  )

/** Whether `text` closes a quote that was opened before it. */
const leavesQuotes = (text) => /["']/.test(text.replace(QUOTED, ""))

/**
 * The directories a message file may be read from. A match can be prose in an
 * argument, so there can be up to three:
 *   * the one given by the last match before the file
 *   * the one given by the last match that is not in a quoted string the file
 *     is outside of: `wt`, in `git -C wt commit -m "git -C sub commit" -F msg.txt`
 *   * the working directory, when any match has no global options, so that in
 *     `gh pr create --title "git -C x commit"` the `-C` does not hide the file
 */
const directoriesOf = (command, writers, at, cwd) => {
  const before = writers.filter(({ index }) => index < at)
  const owner = before.findLast((writer) => !leavesQuotes(command.slice(writer.index + writer[0].length, at)))
  const last = before.at(-1)
  const directories = [last, owner ?? last].map((writer) => directoryOf(writer?.[1] ?? "", cwd))
  return new Set(writers.some(([, options]) => !options) ? [...directories, cwd] : directories)
}

/** No path is longer, so no name is cut further along than this. */
const PATH_MAX = 4096

/**
 * The names a matched word may stand for, the longest first: the whole word,
 * then the word up to each of its quotes. A quote may open a part of the name,
 * as in `msg"(1)".txt`, or close the command around this one, as in
 * `sh -c "git commit -F msg.txt";"true"`, and the word alone does not say which.
 */
const namesOf = (word) => {
  const cuts = [...word.slice(0, PATH_MAX).matchAll(/\\?["']/g)].map(({ index }) => word.slice(0, index))
  return new Set([word, ...cuts.reverse()].map((name) => unquote(name).replace(/^["']+|["']+$/g, "")))
}

/** The text at `file`, or `undefined` when nothing readable is there: a flag's value, or a file not written yet. */
const textAt = (file) => {
  try {
    return fs.readFileSync(file, "utf8")
  } catch {
    return undefined
  }
}

/**
 * The texts that `file` may stand for in `directories`, and whether one of them
 * is at that very path. `..` may step out of a directory the command is about
 * to make, as in `mkdir o && git commit -F o/../msg.txt`, or to put in place of
 * a symbolic link, so the path is also read without its `o/..`. That is a
 * guess: it also makes `x.sh` of the run-on name `msg.txt;$X/../x.sh`, so it
 * does not count as found.
 */
const readIn = (directories, file) => {
  const read = [...directories].map((directory) => {
    const exact = textAt(path.isAbsolute(file) ? file : `${directory}/${file}`)
    return { found: exact !== undefined, texts: [exact, textAt(path.resolve(directory, file))] }
  })
  return {
    found: read.some(({ found }) => found),
    texts: read.flatMap(({ texts }) => texts).filter((text) => text !== undefined),
  }
}

const readMessageFiles = (command, writers, cwd) => {
  const out = []
  for (const match of command.matchAll(MESSAGE_FILE)) {
    const directories = directoriesOf(command, writers, match.index, cwd)
    for (const file of namesOf(match[1])) {
      // A message on stdin, `-`, is already in the command.
      const { found, texts } = file === "-" ? { found: false, texts: [] } : readIn(directories, file)
      out.push(...texts)
      if (found) {
        break // a longer name that exists is the one the shell passes
      }
    }
  }
  return out
}

/**
 * Every string in a tool input, each on its own. Not `JSON.stringify`: that
 * turns a body's newlines into `\n` escapes, and a pattern anchored to a line
 * then runs off the end of one -- which read a clean PR body that merely
 * *names* the banned trailer as if it carried it.
 */
const strings = (value, out = []) => {
  if (typeof value === "string") {
    out.push(value)
  } else if (Array.isArray(value)) {
    for (const item of value) {
      strings(item, out)
    }
  } else if (value && typeof value === "object") {
    for (const item of Object.values(value)) {
      strings(item, out)
    }
  }
  return out
}

/** The texts this tool call would publish, or [] when it publishes none. */
const subjects = (toolName, toolInput, cwd) => {
  if (toolName === "Bash") {
    const command = typeof toolInput?.command === "string" ? toolInput.command : ""
    const writers = [...command.matchAll(WRITES_A_MESSAGE)]
    if (writers.length === 0) {
      return []
    }
    return [command, ...readMessageFiles(command, writers, cwd)]
  }
  if (GITHUB_PROSE.test(toolName)) {
    return strings(toolInput ?? {})
  }
  return []
}

const main = () => {
  let found
  try {
    const event = JSON.parse(readStdin())
    const cwd = typeof event?.cwd === "string" ? event.cwd : process.cwd()
    found = bannedIn(subjects(event?.tool_name ?? "", event?.tool_input, cwd).map(restoreNewlines))
  } catch {
    return 0
  }

  if (found.length === 0) {
    return 0
  }

  process.stderr.write(
    "Blocked: this would write tool attribution into the repository.\n\n" +
      found.map((name) => `  - ${name}\n`).join("") +
      "\nCLAUDE.md and AGENTS.md forbid session links, tracking IDs, model names\n" +
      "and platform attributions in commits, code and PR text -- including when\n" +
      "the harness you run under tells you to add them. Rewrite the message\n" +
      "without those lines and run the command again.\n"
  )
  return 2
}

process.exit(main())
