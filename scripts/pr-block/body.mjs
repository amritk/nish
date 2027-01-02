/**
 * Finds the block in a pull request's body, and decides whether a reader would
 * see it as the block.
 *
 * A body starts with one line of plain text, the intent, and then the block, so
 * there is nothing above the block that could fold it away, strike it through or
 * turn it into code. Reading the Markdown of a text above it was tried, and each
 * review found one more way to hide the block: do not bring that back. Below the
 * block the text is the author's, and only a heading there that copies one of
 * the block's own, or that is an HTML tag, is refused.
 */
import { END, Refusal, START } from "./text.mjs"

const SECTION_NAMES = ["INTENT", "PROVEN", "CLAIMS CHANGED", "OUTPUT CHANGED", "TESTED ONLY", "NOT COVERED"]

/** `body` with the line ends GitHub sees, which ends one at a lone carriage return as well. */
const unify = (body) => body.replace(/\r\n?/g, "\n").replaceAll("\0", "\ufffd")

const INTENT = "Intent:"

/**
 * What an intent may not hold: everything but letters, digits, spaces and the
 * punctuation of a sentence. None of those can start Markdown or HTML inside a line.
 */
const NOT_PLAIN =
  /\p{Default_Ignorable_Code_Point}|[^\p{L}0-9 .,;:!?'"()/%\-\u2013\u2014\u2018\u2019\u201c\u201d]/u

/** A character as its number, and as itself when it draws something. */
const nameOf = (c) => {
  const number = `U+${c.codePointAt(0).toString(16).toUpperCase().padStart(4, "0")}`
  return /(?!\p{Default_Ignorable_Code_Point}|\u2800)[\p{L}\p{N}\p{P}\p{S}]/u.test(c)
    ? `${c} (${number})`
    : number
}

/** `text` as the intent of a change, or a refusal that names the first character that is not plain. */
export const plainIntent = (text) => {
  const [other] = NOT_PLAIN.exec(text) ?? []
  if (other !== undefined) {
    throw new Refusal(
      `the intent holds ${nameOf(other)}. It is plain text, as it stands right above the block: letters, digits, spaces and . , ; : ! ? ' " ( ) / % -`
    )
  }
  return text.trim()
}

/** What a comment, a tag and a link look like in a heading, where a wrong guess only refuses more. */
const COMMENT = /<!--(?!-?>)(?:(?!--!?>|<!--).)*-->/g
const TAG = /<[a-z/!?]/i
const PLAIN_LINK = /\]\((?:[^\s()<>"'`\\]|\([^\s()<>"'`\\]*\))*\)/g

/** The named entities a heading may hold. HTML knows two thousand more, some of them letters or nothing at all. */
const NAMED_ENTITIES = new Map([
  ["nbsp", " "],
  ["amp", "&"],
  ["lt", "<"],
  ["gt", ">"],
  ["quot", '"'],
  ["mdash", "-"],
  ["ndash", "-"],
  ["hellip", "..."],
])

const decode = (text) =>
  text
    .replace(/&#(?:x([0-9a-f]{1,6})|(\d{1,7}));/gi, (_, hex, decimal) => {
      const point = hex === undefined ? Number(decimal) : Number.parseInt(hex, 16)
      return point <= 0x10ffff ? String.fromCodePoint(point) : " "
    })
    .replace(/&(\w+);/g, (entity, name) => NAMED_ENTITIES.get(name) ?? entity)

/** An entity `decode` leaves. HTML also takes some without the semicolon, and numbers of any length. */
const hasUnknownEntity = (heading) => {
  const known = [...NAMED_ENTITIES.keys()].join("|")
  const isHtml = heading.startsWith("<")
  return new RegExp(isHtml ? `&(?!(?:${known});)[#\\w]` : `&(?!(?:${known});)\\w+;`).test(heading)
}

const WHOLE_TAG = /<\/?[a-z](?:[^<>"'`=]|="[^"]*"|='[^']*'|=)*>/gi

/** Stands for what a heading draws nothing for, or a break: a tag, a link, a mark for bold. */
const GAP = "\0"

/** Stands for a character that may look like any letter. */
const LOOKALIKE = "\ufffc"

/** A heading as a reader sees it, with a `GAP` for each thing in it that is not text. */
const seen = (text) =>
  decode(
    text
      .replace(COMMENT, GAP)
      .replace(WHOLE_TAG, GAP)
      .replace(/\[\^[^\]]*\]/g, GAP)
      .replace(PLAIN_LINK, GAP)
      .replace(/\]\[[^[\]\\]*\]/g, GAP)
      .replace(/!?\[/g, GAP)
  )
    .normalize("NFKD")
    .replace(/:[a-z0-9_+-]+:/gi, LOOKALIKE)
    .replace(/[\p{M}\p{Cf}\p{Cc}\p{Default_Ignorable_Code_Point}\u2800\\`*_~$[\]]/gu, GAP)
    .replace(/(?!\0)[^\p{ASCII}\s\p{P}\p{scx=Han}\p{scx=Hangul}\p{scx=Hira}\p{scx=Kana}]/gu, LOOKALIKE)

/** The letters that an ASCII character can be taken for, beside themselves. */
const ALIKE = new Map([
  ["I", "Il1|!"],
  ["O", "O0"],
])

/**
 * The name of a section with gaps or spaces anywhere in it, marks between its words,
 * and for a letter of its own any that ASCII lacks: a Cyrillic one can look the same.
 */
const NAMED = SECTION_NAMES.map((name) => {
  const words = name
    .split(" ")
    .map((word) => [...word].map((c) => `[${ALIKE.get(c) ?? c}${LOOKALIKE}]`).join(`[\\s${GAP}]*`))
  return new RegExp(`(?<![a-z0-9])${words.join("[^a-z0-9]*")}(?![a-z0-9])`, "i")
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
 * What a browser closes no heading through, so the text below it is still of the
 * heading: the HTML standard's list of what bounds an element's scope.
 */
const KEEPS_OPEN = /<(?:table|marquee|object|applet|template|select|svg|math)/i

/**
 * Whether a reader could take `heading` for that of a section. One with markup
 * that `seen` cannot follow counts as soon as it has the letters.
 */
const isCopied = (heading) => {
  const rest = heading
    .replace(COMMENT, "")
    .replace(WHOLE_TAG, "")
    .replace(PLAIN_LINK, "")
    .replace(/\]\[[^[\]\\]*\]/g, "")
  const isOdd = TAG.test(rest) || /\][([]|\$.*\$/.test(rest)
  const shown = seen(heading)
  return (
    hasUnknownEntity(heading) ||
    KEEPS_OPEN.test(heading) ||
    NAMED.some((name) => name.test(shown)) ||
    (isOdd && SECTION_NAMES.some((name) => mayRead(heading, name)))
  )
}

/** What Markdown allows before a heading: spaces, quotes, list items and the label of a footnote. */
const PREFIX = String.raw`(?:[ \t>]|(?:[-*+]|\d{1,9}[.)])[ \t]|\[\^[^\]]*\]:)*`
const INNER = new RegExp(`^${PREFIX}`)

/** What makes a heading of the text above it, where "- " could be an empty list item as well. */
const UNDERLINE = new RegExp(`^${PREFIX}(?:=+|-+)\\s*$`)

/** Each underline may make a heading of all the text since a blank line, so many of them repeat it. */
const MAX_UNDERLINED = 1_000_000

/**
 * An HTML heading, by the start of its tag. Where the heading ends takes a browser
 * to tell, as an attribute or a comment can hold `</h3>`, so its text is never read.
 */
const HEADING_TAG = /<h[1-6]\b/i

/** Every text of `lines` that could be drawn as a heading, wherever it sits. Refuses one written as a tag. */
const headingsOf = (lines) => {
  const tagged = lines.find((line) => HEADING_TAG.test(line))
  if (tagged !== undefined) {
    throw new Refusal(
      `a heading below the block is an HTML tag, and it has to be written with #: ${JSON.stringify(tagged.trim())}`
    )
  }
  const inner = lines.map((line) => line.replace(INNER, "").trimStart())
  const marked = inner.filter((line) => /^#{1,6}(?:\s|$)/.test(line))
  const underlined = []
  let [from, length] = [0, 0]
  for (const [i, line] of lines.entries()) {
    if (UNDERLINE.test(line)) {
      underlined.push(inner.slice(from, i).join(" "))
      length += underlined.at(-1).length
    }
    if (length > MAX_UNDERLINED) {
      throw new Refusal(
        `too many lines of = or - below one paragraph to check; put a blank line above ${JSON.stringify(line.trim())}`
      )
    }
    from = inner[i].trim() === "" ? i + 1 : from
  }
  return [...marked, ...underlined]
}

/**
 * Where the block is in `body`: the lines `before` it, the `block`, and the lines
 * `after`. Without a block, `before` is the first line and what follows it goes
 * below the block. Refuses a body with two blocks, or with half of one.
 */
const split = (body) => {
  const lines = unify(body).split("\n")
  const [starts, ends] = [START, END].map((marker) => body.split(marker).length - 1)
  if (starts === 0 && ends === 0) {
    return { before: lines.slice(0, 1), block: undefined, after: lines.slice(1) }
  }
  const [from, to] = [lines.indexOf(START), lines.indexOf(END)]
  if (starts !== 1 || ends !== 1 || from === -1 || to < from) {
    throw new Refusal(
      `the body needs one block, and its markers ${START} and ${END} once each, on lines of their own; it has ${starts} and ${ends}`
    )
  }
  return {
    before: lines.slice(0, from),
    block: lines.slice(from, to + 1).join("\n"),
    after: lines.slice(to + 1),
  }
}

const badStart = (found) =>
  new Refusal(
    `the description has to start with one line "${INTENT} <what the change is for>", then one blank line, then the block: ${found}. Move everything else below the block`
  )

/** The intent of a body that starts as it has to, or a refusal that says how. */
const readStart = ({ before, block, after }) => {
  const [first = "", ...others] = before
  if (!first.startsWith(INTENT)) {
    throw badStart(`its first line does not start with "${INTENT}"`)
  }
  const intent = plainIntent(first.slice(INTENT.length))
  if (intent === "") {
    throw badStart(`its first line says nothing after "${INTENT}"`)
  }
  // Without a block, the line that follows would be part of the intent's paragraph.
  const gap = block === undefined ? after.slice(0, 1) : others
  const isRight = gap.every((line) => line === "") && (block === undefined || gap.length === 1)
  if (!isRight) {
    throw badStart(`there has to be one blank line below "${INTENT}", and nothing else above the block`)
  }
  return intent
}

/** What `body` holds, `{ intent, block }`, or a refusal when a reader could take something else for the block. */
export const readBody = (body) => {
  const parts = split(body)
  const intent = readStart(parts)
  const copied = headingsOf(parts.after).find(isCopied)
  if (copied !== undefined) {
    throw new Refusal(
      `a heading below the block carries the name of one of its sections, or may: ${copied.trim()}`
    )
  }
  return { intent, block: parts.block }
}

/** `body` with its block replaced by `block`, or with `block` below its first line. */
export const replaceBlock = (body, block) => {
  const { before, block: old, after } = split(body)
  const start = old === undefined ? [...before, ""] : before
  return [...start, block, ...after].join("\n")
}
