/**
 * Finds the block in a pull request's body, and decides whether a reader would
 * see it as the block. The rest of the body is the author's, so what hides the
 * block, doubles it or copies its headings is refused. A body this file cannot
 * follow is refused as well: it is easier to rewrite a body than to trust one.
 */
import { END, Refusal, START } from "./text.mjs"

const SECTION_NAMES = ["INTENT", "PROVEN", "CLAIMS CHANGED", "OUTPUT CHANGED", "TESTED ONLY", "NOT COVERED"]

/** `body` with the line ends GitHub sees, which ends one at a lone carriage return as well. */
const unify = (body) => body.replace(/\r\n?/g, "\n").replaceAll("\0", "\ufffd")

const isBlank = (line) => /^[ \t]*$/.test(line)

/** What Markdown allows before a block: spaces, quotes, list items and the label of a footnote. */
const PREFIX = String.raw`(?:[ \t>]|(?:[-*+]|\d{1,9}[.)])[ \t]|\[\^[^\]]*\]:)*`

/** What opens HTML that goes on to the next blank line. Of the tags this file allows, only these do. */
const HTML_START = new RegExp(`^${PREFIX}(?:</?(?:details|summary)(?=[\\s/>]|$)|<br ?/?>\\s*$)`, "i")

/** The same where nothing around the line can make it anything else, so a backtick in it is only a backtick. */
const SURE_HTML = /^ {0,3}<\/?(?:details|summary)(?=[\s/>]|$)/i

/** HTML that Markdown and a browser end at different places: `<?a?>`, `<!a>`, `<!-->` and `--!>`. */
const AMBIGUOUS = /<\?|<!(?!--)|<!---?>|--!>/

const TAG = /<[a-z/!?]/i

const COMMENT = /<!--(?!-?>)(?:(?!--!>).)*?-->/

/** A pair that only changes how the text in it looks, with no tag in it and no link, whose address could hold the end. */
const PAIR = /<(b|code|del|em|i|ins|kbd|s|strong|sub|summary|sup)>((?:(?!\]\()[^<`\\])*)<\/\1>/gi
const FOLD = /<details(?:\s+open)?>(?:(?!\]\()[^<`\\])*<\/details\s*>/gi

/** A line that starts a list item, and so ends the text above it, and a code span there. */
const ITEM = /^ {0,3}[-*+] +[^\s]/

const leavesCommentOpen = (line) => line.lastIndexOf("<!--") > line.lastIndexOf("-->")

/** Stands for a code span. `unify` takes the character out of a body. */
const CODE = "\0"

const CODE_SPAN = /(?<!`)(`+)(?!`).*?(?<!`)\1(?!`)/g

/** A link whose address holds nothing that Markdown could read in another way. */
const PLAIN_LINK = /\]\([^\s()<>"'`\\]*\)/g

/** An address in angle brackets, which is a link wherever a code span could be one. */
const AUTOLINK = /<https?:\/\/[^\s<>`\\]*>/gi

/**
 * `line` with each code span as one `CODE`, and whether the spans are surely
 * those. An escaped backtick, one without a partner and one in an address are not.
 */
const spansOf = (line) => {
  const bare = line.replace(CODE_SPAN, CODE)
  const isSure = !/\\`/.test(line) && !bare.replace(PLAIN_LINK, "]").match(/`|\]\(|<[^\s<>]*\0/)
  return { bare, isSure }
}

const unclear = (what) =>
  new Refusal(
    `cannot tell where ${what} above the block ends. Start and end each code fence, comment and piece of HTML at the left margin, with a blank line around it`
  )

const notAllowed = (tag) =>
  new Refusal(
    `the text above the block holds ${tag}, and HTML like that can hide the block. Remove it, or put it in code: a code span on one line, or a fence at the left margin. Outside code the check knows only comments, <br>, <details> with its end tag on a line of its own, and pairs without attributes on one line, such as <sub>a</sub>`
  )

/** A line that opens a code fence, in a list or not: the column its ticks are in, and the ticks. */
const fenceAt = (line) => {
  const [, prefix, ticks] = /^((?:[ \t]|(?:[-*+]|\d{1,9}[.)])[ \t])*)(`{3,}(?=[^`]*$)|~{3,})/.exec(line) ?? []
  return ticks === undefined ? undefined : { prefix, column: prefix.length, ticks }
}

/**
 * The fence `line` opens. One at the left margin is a fence whatever list is
 * above it. Another may be in a list, which a line further left ends, and the
 * fence with it: `endsFence` refuses such a line.
 */
const openFence = (fence, { isInHtml, isBelowText }) => {
  // After text, a list can only start at 1: "2. ```" is then more of the text.
  const startsAt = /^ *(\d+)[.)]/.exec(fence.prefix)?.[1] ?? "1"
  if (isInHtml || fence.prefix.includes("\t") || (isBelowText && startsAt !== "1")) {
    throw unclear("a code fence")
  }
  // Four spaces in, below text, it may be more of that text, and a tag in it a tag.
  const isText = isBelowText && /^ {4}/.test(fence.prefix)
  return { ...fence, what: "a code fence", isText }
}

const endsFence = ({ column, ticks }, line) => {
  const isLong = new RegExp(`^[ \\t]*${ticks[0]}{${ticks.length},}[ \\t]*$`).test(line)
  if (column === 0) {
    return isLong && /^ {0,3}\S/.test(line)
  }
  const indent = /^ */.exec(line)[0].length
  if (!isBlank(line) && (line[indent] === "\t" || indent < column || (isLong && indent > column))) {
    throw unclear("a code fence")
  }
  return isLong
}

/**
 * The comment `line` leaves open. Only one at the left margin is surely open until
 * its end: where a list ends first, a browser reads on to the end of another.
 */
const openComment = (line, isInHtml) => {
  // One that starts inside a code span is text, unless the line is HTML from its start.
  if (!leavesCommentOpen(line.trimStart().startsWith("<") ? line : spansOf(line).bare)) {
    return undefined
  }
  if (isInHtml || line.lastIndexOf("<!--") !== 0) {
    throw unclear("a comment")
  }
  return { what: "a comment" }
}

/** A row of dashes that makes the line above it, and those below, a table. */
const TABLE_RULE = new RegExp(`^${PREFIX}\\|?[ \\t]*:?-+:?[ \\t]*(?:\\|[ \\t]*:?-+:?[ \\t]*)*\\|?[ \\t]*$`)

/** Which of `texts` may be in a table, where a `|` ends a cell, and a code span with it. */
const inTable = (texts) => {
  const found = new Set()
  let from = 0
  for (const [i, text] of [...texts, ""].entries()) {
    if (isBlank(text)) {
      const isTable = texts.slice(from, i).some((t) => /[|:]/.test(t) && TABLE_RULE.test(t))
      for (let j = from; isTable && j < i; j += 1) {
        found.add(j)
      }
      from = i + 1
    }
  }
  return found
}

/**
 * `text` without its code and the HTML that is over where it stands. What
 * may be code and may be HTML is left in.
 */
const markupOf = (text, { isCode, isHtml }) => {
  const shown = (isCode ? spansOf(text).bare.replace(/(?<!\\)\\</g, "") : text)
    // A comment that starts a line is one. Another may be in an address, and its text then is not hidden.
    .replace(new RegExp(`^ {0,3}(?:${COMMENT.source}\\s*)+`), "")
    .replace(new RegExp(COMMENT.source, "g"), (comment) => (TAG.test(comment.slice(4)) ? comment : ""))
  let inner = isHtml ? shown.replace(/[`\\]/g, "") : shown.replace(isCode ? AUTOLINK : "", "")
  for (let before; before !== inner; ) {
    before = inner
    inner = inner
      .replace(PAIR, "$2")
      .replace(/<br ?\/?>/gi, "")
      .replace(FOLD, "")
  }
  return inner
}

/**
 * How many `<details>` are still open after `lines`, each `{ text, isInHtml, canClose }`.
 * An end counts only at the start of a line, where it is surely one. Refuses any
 * tag that is not on the short list above, as a browser may not end it above the block.
 */
const openDetails = (lines) => {
  const cells = inTable(lines.map(({ text }) => text))
  let open = 0
  let isSure = true
  for (const [i, { text, isInHtml, canClose }] of lines.entries()) {
    const parts = cells.has(i) ? text.split(/(?<!\\)\|/) : [text]
    const isCode = (isSure || ITEM.test(text)) && !isInHtml && parts.every((part) => spansOf(part).isSure)
    isSure = isBlank(text) || isInHtml || isCode
    const shown = parts.map((part) => markupOf(part, { isCode, isHtml: SURE_HTML.test(text) })).join("|")
    if (AMBIGUOUS.test(shown)) {
      throw unclear("raw HTML")
    }
    const ends = canClose ? (/^ {0,3}(?:<\/details\s*>\s*)+/i.exec(shown)?.[0] ?? "") : ""
    open = Math.max(0, open - (ends.match(/</g)?.length ?? 0))
    const rest = shown.slice(ends.length).replace(/<details(?:\s+open)?>|<\/details\s*>|<!--/gi, (tag) => {
      open += /^<d/i.test(tag) ? 1 : 0
      return ""
    })
    const other = /<[a-z/][^\s<>]*(?:[^<>]*>)?/i.exec(rest)
    if (other !== null) {
      throw notAllowed(other[0].replaceAll(CODE, "`…`"))
    }
  }
  return open
}

/** The lines of `text` a reader sees as text, and what is still open at its end. */
const readAbove = (text) => {
  const plain = []
  const markup = []
  let open
  let isInHtml = false
  let isBelowText = false
  for (const line of text.split("\n")) {
    if (open?.ticks !== undefined) {
      if (open.isText) {
        markup.push({ text: line, isInHtml: true, canClose: false })
      }
      open = endsFence(open, line) ? undefined : open
      continue
    }
    if (open !== undefined) {
      if (AMBIGUOUS.test(line) || leavesCommentOpen(line)) {
        throw unclear("a comment")
      }
      // The line that ends a comment is HTML to its end.
      markup.push({ text: /-->(.*)/.exec(line)?.[1] ?? "", isInHtml: true, canClose: false })
      open = line.includes("-->") ? undefined : open
      continue
    }
    const fence = fenceAt(line)
    open = fence === undefined ? openComment(line, isInHtml) : openFence(fence, { isInHtml, isBelowText })
    if (open === undefined) {
      plain.push(line)
    }
    isInHtml = !isBlank(line) && (isInHtml || HTML_START.test(line))
    isBelowText = !isBlank(line)
    // A line of a fence or a comment ends the text above it, and a code span there.
    markup.push({ text: open === undefined ? line : "", isInHtml, canClose: true })
  }
  const isFolded = openDetails(markup) > 0
  // HTML right above the block takes the block's first lines with it.
  const last = isInHtml ? "raw HTML" : undefined
  return { plain, hiddenBy: open?.what ?? (isFolded ? "a <details>" : last) }
}

const NAMED_ENTITIES = new Map([
  ["nbsp", " "],
  ["Tab", " "],
  ["NewLine", " "],
])

const decode = (text) =>
  text
    .replace(/&#(?:x([0-9a-f]{1,6})|(\d{1,7}));/gi, (_, hex, decimal) => {
      const point = hex === undefined ? Number(decimal) : Number.parseInt(hex, 16)
      return point <= 0x10ffff ? String.fromCodePoint(point) : " "
    })
    .replace(/&(\w+);/g, (entity, name) => NAMED_ENTITIES.get(name) ?? entity)

const WHOLE_TAG = /<\/?[a-z](?:[^<>"'`=]|="[^"]*"|='[^']*'|=)*>/gi

/** Stands for what a heading draws nothing for, or a break: a tag, a link, a mark for bold. */
const GAP = "\0"

/** A heading as a reader sees it, with a `GAP` for each thing in it that is not text. */
const seen = (text) =>
  decode(
    text
      .replace(new RegExp(COMMENT.source, "g"), GAP)
      .replace(WHOLE_TAG, GAP)
      .replace(/\[\^[^\]]*\]/g, GAP)
      .replace(PLAIN_LINK, GAP)
      .replace(/\]\[[^[\]\\]*\]/g, GAP)
      .replace(/!?\[/g, GAP)
  )
    .replace(/[\p{Cf}\p{Default_Ignorable_Code_Point}\\`*_~[\]]/gu, GAP)
    .normalize("NFKC")

/** The name of a section with gaps anywhere in it, and one or a space between its words. */
const NAMED = SECTION_NAMES.map((name) => {
  const words = name.split(" ").map((word) => [...word].join(`${GAP}*`))
  return new RegExp(`\\b${words.join(`[\\s${GAP}]+`)}\\b`, "i")
})

/** Whether `text` holds the letters of `name` in order, whatever is between them. */
const mayRead = (text, name) => {
  let rest = [...name.replaceAll(" ", "")]
  for (const c of decode(text).normalize("NFKC").toUpperCase()) {
    rest = c === rest[0] ? rest.slice(1) : rest
  }
  return rest.length === 0
}

/**
 * Whether a reader could take `heading` for that of a section. One with markup
 * that `seen` cannot follow counts as soon as it has the letters.
 */
const isCopied = (heading) => {
  const { bare, isSure } = spansOf(heading)
  const rest = (isSure ? bare : heading)
    .replace(new RegExp(COMMENT.source, "g"), "")
    .replace(WHOLE_TAG, "")
    .replace(PLAIN_LINK, "")
    .replace(/\]\[[^[\]\\]*\]/g, "")
  const isOdd = TAG.test(rest) || /\][([]/.test(rest)
  const shown = seen(heading)
  return (
    NAMED.some((name) => name.test(shown)) || (isOdd && SECTION_NAMES.some((name) => mayRead(heading, name)))
  )
}

const INNER = new RegExp(`^${PREFIX}`)

/** What makes a heading of the text above it, where "- " could be an empty list item as well. */
const UNDERLINE = new RegExp(`^${PREFIX}(?:=+|-+)\\s*$`)

/** Every text of `lines` that could be drawn as a heading, wherever it sits. */
const headingsOf = (lines) => {
  const inner = lines.map((line) => line.replace(INNER, "").trimStart())
  const marked = inner.filter((line) => /^#{1,6}(?:\s|$)/.test(line))
  const underlined = lines.flatMap((line, i) => {
    if (!UNDERLINE.test(line)) {
      return []
    }
    const from = inner.findLastIndex((above, j) => j < i && above.trim() === "") + 1
    return [inner.slice(from, i).join(" ")]
  })
  const tagged = inner.join("\n").match(/<h[1-6]\b[\s\S]*?(?:<\/h[1-6]|$)/gi) ?? []
  return [...marked, ...underlined, ...tagged]
}

const copiedHeading = (lines) => headingsOf(lines).find(isCopied)

/**
 * Where the block is in `body`: `{ before, block, after }`, the block undefined
 * and the whole body `before` it when there is none. Refuses a body with two, or with half of one.
 */
const split = (given) => {
  const body = unify(given)
  const [starts, ends] = [START, END].map((marker) => body.split(marker).length - 1)
  if (starts === 0 && ends === 0) {
    return { before: body, block: undefined, after: "" }
  }
  const lines = body.split("\n")
  const [from, to] = [lines.indexOf(START), lines.indexOf(END)]
  if (starts !== 1 || ends !== 1 || from === -1 || to < from) {
    throw new Refusal(
      `the body needs one block, and its markers ${START} and ${END} once each, on lines of their own; it has ${starts} and ${ends}`
    )
  }
  return {
    before: lines.slice(0, from).join("\n"),
    block: lines.slice(from, to + 1).join("\n"),
    after: lines.slice(to + 1).join("\n"),
  }
}

/** The one line that says what the author means to do. */
const intentOf = (plain) => {
  const intents = plain
    .flatMap((line) => /^Intent:(.*)$/.exec(line)?.[1].trim() ?? [])
    .filter((t) => t !== "")
  if (intents.length !== 1) {
    throw new Refusal(
      `the body needs one line that starts "Intent:" above the block and says what the change is for; it has ${intents.length}`
    )
  }
  return intents[0]
}

/** What `body` holds, `{ intent, block }`, or a refusal when a reader could take something else for the block. */
export const readBody = (body) => {
  const { before, block, after } = split(body)
  const { plain, hiddenBy } = readAbove(before)
  const copied = copiedHeading(before.split("\n")) ?? copiedHeading(after.split("\n"))
  if (copied !== undefined) {
    throw new Refusal(
      `a heading outside the block carries the name of one of its sections, or may: ${copied.trim()}`
    )
  }
  if (hiddenBy !== undefined) {
    throw new Refusal(
      `the block is inside ${hiddenBy} that the text above it opens, so a reader does not see it`
    )
  }
  return { intent: intentOf(plain), block }
}

/** `body` with its block replaced by `block`, or with `block` at its end. */
export const replaceBlock = (body, block) => {
  const { before, block: old, after } = split(body)
  return old === undefined ? `${before.trimEnd()}\n\n${block}\n` : [before, block, after].join("\n")
}
