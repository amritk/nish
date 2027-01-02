/**
 * Finds the block in a pull request's body, and decides whether a reader would
 * see it as the block. The rest of the body is the author's, so what hides the
 * block, doubles it or copies its headings is refused. A body this file cannot
 * follow is refused as well: it is easier to rewrite a body than to trust one.
 */
import { END, Refusal, START } from "./text.mjs"

const SECTION_NAMES = ["INTENT", "PROVEN", "CLAIMS CHANGED", "OUTPUT CHANGED", "TESTED ONLY", "NOT COVERED"]

const unify = (body) => body.replaceAll("\r\n", "\n")

/** What opens a stretch of HTML that Markdown leaves alone, and what ends it. */
const RAW = [
  { open: /^ {0,3}<(?:pre|script|style|textarea)(?=[\s>]|$)/i, close: /<\/(?:pre|script|style|textarea)>/i },
  { open: /^ {0,3}<\?/, close: /\?>/ },
  { open: /^ {0,3}<!\[CDATA\[/, close: /\]\]>/ },
  { open: /^ {0,3}<![a-z]/i, close: />/ },
]

const COMMENT = { what: "a comment", closes: (text) => text.includes("-->") }

const leavesCommentOpen = (line) => line.lastIndexOf("<!--") > line.lastIndexOf("-->")

/** What `line`, in plain text, leaves open below it: `{ what, closes }`, or undefined. */
const openedBy = (line) => {
  const ticks = /^ {0,3}(`{3,}(?=[^`]*$)|~{3,})/.exec(line)?.[1]
  if (ticks !== undefined) {
    const close = new RegExp(`^ {0,3}${ticks[0]}{${ticks.length},}\\s*$`)
    return { what: "a code fence", isCode: true, closes: (text) => close.test(text) }
  }
  const raw = RAW.find(({ open }) => open.test(line))
  if (raw !== undefined && !raw.close.test(line)) {
    return { what: "raw HTML", closes: (text) => raw.close.test(text) }
  }
  // A comment that starts inside a code span is text, unless the line is HTML from its start.
  const isHtml = line.trimStart().startsWith("<")
  const prose = isHtml ? line : line.replace(/(?<!`)(`+)(?!`).*?(?<!`)\1(?!`)/g, "")
  return leavesCommentOpen(prose) ? COMMENT : undefined
}

/** The lines of `text` a reader sees as text, and what is still open at its end. */
const readAbove = (text) => {
  const plain = []
  const markup = []
  let open
  for (const line of text.split("\n")) {
    if (open === undefined) {
      open = openedBy(line)
      if (open === undefined) {
        plain.push(line)
      }
    } else if (open.closes(line)) {
      // HTML goes on to the end of the line that closes it, and can open a comment there.
      open = !open.isCode && leavesCommentOpen(line) ? COMMENT : undefined
    }
    if (open?.isCode !== true) {
      markup.push(line)
    }
  }
  const count = (tag) => markup.join("\n").match(new RegExp(`<${tag}(?=[\\s>])`, "gi"))?.length ?? 0
  if (open === undefined && count("details") > count("/details")) {
    open = { what: "a closed <details>" }
  }
  return { plain, hiddenBy: open?.what }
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
  if (hiddenBy !== undefined) {
    throw new Refusal(
      `the block is inside ${hiddenBy} that the text above it opens, so a reader does not see it`
    )
  }
  const copied = copiedHeading(before.split("\n")) ?? copiedHeading(after.split("\n"))
  if (copied !== undefined) {
    throw new Refusal(`a heading outside the block carries the name of one of its sections: ${copied.trim()}`)
  }
  return { intent: intentOf(plain), block }
}

/** `body` with its block replaced by `block`, or with `block` at its end. */
export const replaceBlock = (body, block) => {
  const { before, block: old, after } = split(body)
  return old === undefined ? `${before.trimEnd()}\n\n${block}\n` : [before, block, after].join("\n")
}
