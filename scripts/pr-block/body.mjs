/**
 * Finds the block in a pull request's body, and decides whether a reader would
 * see it as the block. The rest of the body is the author's, so what hides the
 * block, doubles it or copies its headings is refused. A body this file cannot
 * follow is refused as well: it is easier to rewrite a body than to trust one.
 */
import { END, Refusal, START } from "./text.mjs"

const SECTION_NAMES = ["INTENT", "PROVEN", "CLAIMS CHANGED", "OUTPUT CHANGED", "TESTED ONLY", "NOT COVERED"]

/** GitHub ends a line at a carriage return of its own as well. */
const unify = (body) => body.replace(/\r\n?/g, "\n")

const isBlank = (line) => /^[ \t]*$/.test(line)

/** What opens a stretch of HTML that Markdown leaves alone, blank lines and all, and what ends it. */
const RAW_START = /^ {0,3}<(?:pre|script|style|textarea)(?=[\s>]|$)/i
const RAW_END = /<\/(?:pre|script|style|textarea)>/i

/** What opens HTML that goes on to the next blank line, in a list or not. */
const HTML_START = /^(?:[ \t>]|(?:[-*+]|\d{1,9}[.)])[ \t])*<\/?[a-z][\w-]*(?=[\s/>]|$)/i

/** HTML that Markdown and a browser end at different places: `<?a?>`, `<!a>`, `<!-->` and `--!>`. */
const AMBIGUOUS = /<\?|<!(?!--)|<!---?>|--!>/

/** One whole tag, whose values hold no quote that is left open. */
const TAG = /<\/?[a-z](?:[^<>"'`=]|="[^"]*"|='[^']*'|=)*>/gi

const leavesCommentOpen = (line) => line.lastIndexOf("<!--") > line.lastIndexOf("-->")

/** `line` without its code spans. */
const withoutCode = (line) => line.replace(/(?<!`)(`+)(?!`).*?(?<!`)\1(?!`)/g, "")

const unclear = (what) =>
  new Refusal(
    `cannot tell where ${what} above the block ends. Start and end each code fence, comment and piece of HTML at the left margin, with a blank line around it`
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
  return { ...fence, what: "a code fence" }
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

/** The HTML or comment `line` leaves open. It is `sure` where no list or HTML around it can end it early. */
const openHtml = (line, isInHtml) => {
  if (RAW_START.test(line) && !RAW_END.test(line)) {
    const sure = !isInHtml && /^<(?!textarea)/i.test(line)
    return { what: "raw HTML", close: RAW_END, sure }
  }
  // A comment that starts inside a code span is text, unless the line is HTML from its start.
  if (leavesCommentOpen(line.trimStart().startsWith("<") ? line : withoutCode(line))) {
    return { what: "a comment", close: /-->/, sure: !isInHtml && line.lastIndexOf("<!--") === 0 }
  }
  return undefined
}

const endsHtml = ({ what, close, sure }, line) => {
  const isNested =
    (!sure && (fenceAt(line) !== undefined || RAW_START.test(line))) ||
    (what !== "a comment" && leavesCommentOpen(line))
  if (isNested) {
    throw unclear(what)
  }
  return close.test(line)
}

/**
 * The `<details>` still open after `lines`. One counts unless it is surely code,
 * and an end counts only where it is surely one: at the start of a line, or on
 * the line of its `<details>`. Each of `lines` is `{ text, canClose }`.
 */
const openDetails = (lines) => {
  const open = []
  let isSure = true
  for (const { text, isInHtml, canClose, isCode } of lines) {
    const bare = withoutCode(text)
    const isSplit = /\\`/.test(text) || bare.includes("`")
    const isText = isSure && !isInHtml && !isSplit && !/(?<!\\)<[a-z/!?]/i.test(bare)
    isSure = isBlank(text) || (isSure && !isSplit)
    const shown = (isText ? bare.replace(/(?<!\\)\\</g, "") : text)
      .replace(/<!--(?!-?>)(?:(?!--!>).)*?-->/g, "")
      .replace(/<details(?:\s+open)?>(?:[^<`\\]|<\/?(?!details)[a-z]\w*>)*<\/details\s*>/gi, "")
    if (!isCode && AMBIGUOUS.test(shown)) {
      throw unclear("raw HTML")
    }
    const closed = canClose ? (/^ {0,3}(?:<\/details\s*>\s*)+/i.exec(shown)?.[0].match(/</g).length ?? 0) : 0
    open.splice(Math.max(0, open.length - closed))
    open.push(...(shown.match(/<details(?=[\s>/]|$)[^>]*>?/gi) ?? []))
  }
  return open
}

/** Refuses a stretch of HTML that ends inside a tag, as a browser goes on reading the tag below it. */
const refuseOpenTag = (lines) => {
  const stretches = [[]]
  for (const { text, isInHtml, isCode } of lines) {
    if (isInHtml && !isCode) {
      stretches.at(-1).push(text)
    } else {
      stretches.push([])
    }
  }
  const isOpen = (stretch) =>
    /<[a-z/]/i.test(
      stretch
        .join("\n")
        .replace(/<!--[\s\S]*?(?:-->|$)/g, "")
        .replace(TAG, "")
    )
  if (stretches.some(isOpen)) {
    throw unclear("raw HTML")
  }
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
      // A fence in a list may be something else, and then a tag in it is a tag.
      if (open.column > 0) {
        markup.push({ text: line, isInHtml: true, canClose: false, isCode: true })
      }
      open = endsFence(open, line) ? undefined : open
      continue
    }
    if (open !== undefined) {
      if (open.what !== "a comment") {
        markup.push({ text: line, isInHtml: true, canClose: false })
      } else if (AMBIGUOUS.test(line)) {
        throw unclear("a comment")
      } else {
        const rest = open.sure ? (/-->(.*)/.exec(line)?.[1] ?? "") : line
        markup.push({ text: rest, isInHtml: true, canClose: false })
        isInHtml = !open.sure && !isBlank(line) && (isInHtml || HTML_START.test(line))
      }
      // HTML goes on to the end of the line that closes it, and can open a comment there.
      if (endsHtml(open, line)) {
        open = leavesCommentOpen(line) ? { what: "a comment", close: /-->/, sure: false } : undefined
      }
      continue
    }
    const fence = fenceAt(line)
    open = fence === undefined ? openHtml(line, isInHtml) : openFence(fence, { isInHtml, isBelowText })
    if (open === undefined) {
      plain.push(line)
    }
    // HTML that starts with any other tag goes on to the next blank line.
    const isWhole = line.startsWith("<") && RAW_START.test(line)
    isInHtml = !isBlank(line) && (isInHtml || (!isWhole && HTML_START.test(line)))
    isBelowText = !isBlank(line)
    if (fence === undefined && !(open?.what === "a comment" && open.sure)) {
      markup.push({ text: line, isInHtml, canClose: true })
    }
  }
  refuseOpenTag(markup)
  const isFolded = openDetails(markup).some((tag) => !/^<details\s+open\s*>$/i.test(tag))
  // HTML right above the block takes the block's first lines with it.
  const last = isInHtml ? "raw HTML" : undefined
  return { plain, hiddenBy: open?.what ?? (isFolded ? "a closed <details>" : last) }
}

const NAMED_ENTITIES = new Map([
  ["nbsp", " "],
  ["Tab", " "],
  ["NewLine", " "],
])

/** A heading as a reader sees it: entities decoded, tags and markup gone. */
const seen = (text) =>
  text
    .replace(/&#(?:x([0-9a-f]{1,6})|(\d{1,7}));/gi, (_, hex, decimal) => {
      const point = hex === undefined ? Number(decimal) : Number.parseInt(hex, 16)
      return point <= 0x10ffff ? String.fromCodePoint(point) : " "
    })
    .replace(/&(\w+);/g, (entity, name) => NAMED_ENTITIES.get(name) ?? entity)
    .replace(/<[^>]*>/g, "")
    .replace(/[\p{Cf}\\`*_~[\]]/gu, "")
    .normalize("NFKC")
    .replace(/\s+/g, " ")

/** Every text of `lines` that could be drawn as a heading, wherever it sits. */
const headingsOf = (lines) => {
  const inner = lines.map((line) => line.replace(/^(?:\s|>|[-*+]\s|\d{1,9}[.)]\s)+/, ""))
  const marked = inner.filter((line) => /^#{1,6}(?:\s|$)/.test(line))
  const underlined = inner.flatMap((line, i) => {
    if (!/^(?:=+|-+)\s*$/.test(line)) {
      return []
    }
    const from = inner.findLastIndex((above, j) => j < i && above.trim() === "") + 1
    return [inner.slice(from, i).join(" ")]
  })
  const tagged = inner.join("\n").match(/<h[1-6]\b[\s\S]*?(?:<\/h[1-6]|$)/gi) ?? []
  return [...marked, ...underlined, ...tagged]
}

const copiedHeading = (lines) =>
  headingsOf(lines)
    .map(seen)
    .find((heading) => SECTION_NAMES.some((name) => new RegExp(`\\b${name}\\b`, "i").test(heading)))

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
    throw new Refusal(`a heading outside the block carries the name of one of its sections: ${copied.trim()}`)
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
