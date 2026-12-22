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
//     subcommand, or `gh pr`, `issue`, `release` or `api`. The whole command is
//     scanned, and so is the file named by `-F`, `-t`, `--file`, `--body-file`
//     or `--template`. The `@file` of a `gh api -F body=@file` is not read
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

/** One shell word, whose quoted parts and `$(...)` may hold spaces. */
const WORD = /(?:"(?:\\.|[^"\\])*"|'[^']*'|\$\([^)]*\)|\$(?!\()|\\.|[^\s"'\\$;|&])+/.source

/** The global options that take their value as the next word. */
const TAKES_A_VALUE = "(?:-[Cc]|--(?:git-dir|work-tree|namespace|config-env|super-prefix|attr-source))"

/**
 * The options git accepts before the subcommand. An option that takes a value
 * never matches without one: `git -C merge log` runs `log` in a directory
 * called `merge`, and is not a merge.
 */
const GLOBAL_OPTIONS = `(?:(?:${TAKES_A_VALUE}\\s+${WORD}|(?!${TAKES_A_VALUE}\\s)-${WORD})\\s+)*`

/** Bash commands that write a message someone else will read later. */
const WRITES_A_MESSAGE = new RegExp(
  `\\bgit\\s+${GLOBAL_OPTIONS}(commit|tag|merge|notes|rebase|revert)\\b|\\bgh\\s+(pr|issue|release|api)\\b`
)

/** `git -C <dir>`, which makes git read `-F msg.txt` from <dir>. */
const GIT_DIRECTORY = new RegExp(`\\bgit\\s+-C\\s+(${WORD})`, "g")

/** `-F msg.txt`, `--file=msg.txt`, `--body-file msg.txt`, `-t template`. */
const MESSAGE_FILE = /(?:^|\s)(?:-F|-t|--file|--body-file|--template)(?:=|\s+)("[^"]+"|'[^']+'|[^\s;|&]+)/g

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

const unquote = (word) => word.replace(/^["']|["']$/g, "")

const readMessageFiles = (command, cwd) => {
  const out = []
  const directories = [
    cwd,
    ...[...command.matchAll(GIT_DIRECTORY)].map(([, dir]) => path.resolve(cwd, unquote(dir))),
  ]
  for (const match of command.matchAll(MESSAGE_FILE)) {
    const file = unquote(match[1])
    if (file === "-") {
      continue // a message on stdin is already in the command
    }
    for (const directory of directories) {
      try {
        out.push(fs.readFileSync(path.resolve(directory, file), "utf8"))
      } catch {
        // Not a readable path (a flag value for something else, a file the
        // command is about to write). Nothing to scan, and nothing to report.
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
    if (!WRITES_A_MESSAGE.test(command)) {
      return []
    }
    return [command, ...readMessageFiles(command, cwd)]
  }
  if (GITHUB_PROSE.test(toolName)) {
    return strings(toolInput ?? {})
  }
  return []
}

const main = () => {
  let event
  try {
    event = JSON.parse(readStdin())
  } catch {
    return 0
  }

  const cwd = typeof event?.cwd === "string" ? event.cwd : process.cwd()
  const found = bannedIn(subjects(event?.tool_name ?? "", event?.tool_input, cwd).map(restoreNewlines))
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
