// Paragraphs and list items too long to read on a phone, held to a list that only shrinks.
//
// `blocksOf` measures every one in a Markdown text. `checkLongParagraphs`
// counts the long ones over a set of files against a checked-in list of
// `<file> <count>` lines, the breaches from before the rule.
// docs/check-links.mjs calls it and says which files are bound and where the
// list is; this module names neither, so that a test can run it on a small tree.
//
// A list item is its bullet line and everything under it: continuation lines,
// lazy ones too, and later paragraphs. An item nested in it is counted apart.
// Code blocks, tables, headings, HTML blocks and link definitions are not prose and are
// not counted. A word is what stands between spaces, as in
// scripts/flat-lists.mjs, and an item's marker is not one.
import fs from "node:fs"
import path from "node:path"

/** The most words a paragraph or a list item may hold: most of a phone's screen of text. */
const MAX_WORDS = 120

const QUOTE = /^ {0,3}> ?/
const MARKER = /^ {0,3}(?:[-*+]|(\d{1,9})[.)])(?: +|$)/
const FENCE = /^ {0,3}(`{3,}(?=[^`]*$)|~{3,})/
const RULE = /^ {0,3}([-*_])(?: *\1){2,} *$/
const HEADING = /^ {0,3}#{1,6}(?: |$)/
const COMMENT = /^ {0,3}<!--/
// The tags that end a paragraph and open a block of HTML: CommonMark's, and <picture>.
const HTML_BLOCKS =
  "address article aside base basefont blockquote body caption center col colgroup dd details dialog dir div dl dt " +
  "fieldset figcaption figure footer form frame frameset h[1-6] head header hr html iframe legend li link main menu " +
  "menuitem nav noframes ol optgroup option p param picture pre script search section style summary table tbody td " +
  "textarea tfoot th thead title tr track ul"
const HTML = new RegExp(`^ {0,3}</?(?:${HTML_BLOCKS.replaceAll(" ", "|")})(?=[\\s/>]|$)`, "i")
// A line of nothing but anchors, which this repository puts above the text they
// name, or tags of the docs site's own blocks (`<scalar-callout>`). An autolink or
// a tag that is in neither this nor `HTML_BLOCKS` is part of its paragraph.
const MARKUP = /^\s*(?:<\/?(?:a|scalar-[a-z-]+)(?=[\s/>])[^<>]*>\s*)+$/i
const DEFINITION = /^ {0,3}\[(?!\^)[^\]]+\]: *\S+(?: +["'(].*)?$/
const TABLE_DELIMITER = /^(?=.*\|)(?=.*-)[ |:-]+$/

const wordsIn = (text) => text.split(/\s+/).filter(Boolean).length

/** `rest` with the marker of the open container `at` (a quote or an item) taken off, or null when it is not in it. */
const inside = (at, rest) => {
  if (at.quote) {
    return QUOTE.test(rest) ? rest.replace(QUOTE, "") : null
  }
  if (rest.trim() === "") {
    return ""
  }
  return rest.search(/\S/) >= at.indent ? rest.slice(at.indent) : null
}

/** What ends a paragraph with no blank line between, a list and a quote aside. */
const ENDS = [FENCE, RULE, HEADING, COMMENT, HTML, MARKUP]

/** Whether `rest` is a block of its own that ends the paragraph above it, a list and a quote aside. */
const endsParagraph = (rest) => rest.trim() === "" || ENDS.some((block) => block.test(rest))

/**
 * Every paragraph and list item of the Markdown `text`, in order: its first
 * line (1-based), its kind and its words.
 */
const blocksOf = (text) => {
  const blocks = []
  // The quotes and list items the current line is in, outermost first.
  let stack = []
  // The block an open paragraph's words go to, and the words of its last line.
  let open = null
  let lastWords = 0
  // What the lines up to its end are skipped as: a fence, a comment, or a
  // table or block of HTML, which a blank line ends.
  let fence = null
  let comment = false
  let markup = false

  for (const [index, raw] of text.split(/\r?\n/).entries()) {
    let rest = raw.replaceAll("\t", "    ")
    if (comment) {
      comment = !rest.includes("-->")
      continue
    }
    let depth = 0
    while (depth < stack.length) {
      const inner = inside(stack[depth], rest)
      if (inner === null) {
        break
      }
      rest = inner
      depth++
    }
    if (fence !== null && depth === stack.length) {
      const run = FENCE.exec(rest)?.[1]
      if (run?.startsWith(fence) && rest.trim() === run) {
        fence = null
      }
      continue
    }
    fence = null

    // A quote or an item that opens on this line closes what the line is not in.
    const opened = []
    while (!RULE.test(rest)) {
      const marker = MARKER.exec(rest)
      // Inside a paragraph, only `1.` opens a numbered list and an empty bullet
      // opens none: a wrapped line may start with `2026.` or a lone dash.
      const wraps =
        open !== null &&
        opened.length === 0 &&
        depth === stack.length &&
        marker !== null &&
        (Number(marker[1] ?? 1) !== 1 || marker[0].length === rest.length)
      if (QUOTE.test(rest)) {
        opened.push({ quote: true })
        rest = rest.replace(QUOTE, "")
      } else if (marker !== null && !wraps) {
        const block = { line: index + 1, kind: "list item", words: 0 }
        blocks.push(block)
        const after = rest.slice(marker[0].length)
        const width = after === "" ? marker[0].trimEnd().length + 1 : marker[0].length
        opened.push({ quote: false, indent: width, block })
        rest = after
      } else {
        break
      }
    }
    const lazy = depth < stack.length && opened.length === 0 && open !== null && !endsParagraph(rest)
    if (opened.length > 0 || (depth < stack.length && !lazy)) {
      stack = [...stack.slice(0, depth), ...opened]
      open = null
      markup = false
    }

    if (endsParagraph(rest)) {
      open = null
      markup = HTML.test(rest)
      fence = FENCE.exec(rest)?.[1] ?? null
      comment = COMMENT.test(rest) && !rest.includes("-->")
    } else if (open !== null && TABLE_DELIMITER.test(rest)) {
      // The line above was the table's header, not prose.
      open.words -= lastWords
      open = null
      markup = true
    } else if (!markup && (open !== null || !(/^ {4}/.test(rest) || DEFINITION.test(rest)))) {
      if (open === null) {
        open = stack.findLast((at) => !at.quote)?.block ?? null
      }
      if (open === null) {
        open = { line: index + 1, kind: "paragraph", words: 0 }
        blocks.push(open)
      }
      lastWords = wordsIn(rest)
      open.words += lastWords
    }
  }
  return blocks
}

/** The list's lines: the count of each file, its comment lines, and a problem for each line that is neither. */
const readList = (root, list) => {
  const allowed = new Map()
  const comments = []
  const problems = []
  const file = path.join(root, list)
  if (!fs.existsSync(file)) {
    // Reported and not thrown, so that the caller's own problems still print.
    return { allowed, comments, problems: [`${list}: no such file`] }
  }
  const lines = fs.readFileSync(file, "utf8").split(/\r?\n/)
  for (const [i, line] of lines.entries()) {
    const [, name, count] = /^(\S+) ([1-9]\d*)$/.exec(line) ?? []
    if (line.startsWith("#")) {
      comments.push(line)
    } else if (name !== undefined && !allowed.has(name)) {
      allowed.set(name, Number(count))
    } else if (line !== "") {
      problems.push(
        `${list}:${i + 1}: ${name === undefined ? "not `<file> <count>`" : "a second line for a file"}: ${line}`
      )
    }
  }
  return { allowed, comments, problems }
}

/**
 * Holds `files` (paths under `root`) to {@link MAX_WORDS}, but for the breaches
 * the `list` file allows. `problems` has a line for every breach of a file
 * with more of them than its count; `notices` names each count that can come
 * down and the `command` that lowers it. With `update` those counts are lowered
 * in the list, a line at zero dropped, and nothing is ever raised or added.
 */
export const checkLongParagraphs = ({ root, files, list, command, update }) => {
  const { allowed, comments, problems } = readList(root, list)
  // A list with a line that cannot be read is never rewritten, which would drop the line.
  const lowers = update && problems.length === 0
  const found = new Map()
  for (const file of files) {
    const long = blocksOf(fs.readFileSync(path.join(root, file), "utf8")).filter((b) => b.words > MAX_WORDS)
    const limit = allowed.get(file) ?? 0
    found.set(file, long.length)
    if (long.length > limit) {
      const known = limit > 0 ? ` (${long.length} such in this file, and ${list} allows ${limit})` : ""
      problems.push(
        ...long.map(
          ({ line, kind, words }) =>
            `${file}:${line}: a ${kind} of ${words} words, over the limit of ${MAX_WORDS}; split it${known}`
        )
      )
    }
  }

  // A listed file that is gone, or no longer bound, holds none.
  const held = (file) => found.get(file) ?? 0
  const lower = [...allowed].filter(([file, limit]) => held(file) < limit)
  if (lowers && lower.length > 0) {
    const kept = [...allowed]
      .map(([file, limit]) => [file, Math.min(limit, held(file))])
      .filter(([, count]) => count > 0)
      .map(([file, count]) => `${file} ${count}`)
    fs.writeFileSync(path.join(root, list), `${[...comments, ...kept].join("\n")}\n`)
  }
  const verb = lowers ? "lowered" : `run \`${command}\` to lower it`
  const notices = lower.map(
    ([file, limit]) => `${list}: ${file} is down from ${limit} to ${held(file)} long paragraphs: ${verb}`
  )
  return { problems, notices }
}
