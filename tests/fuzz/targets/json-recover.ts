/**
 * Fuzz target: `JsonRecoverReader.read` (std/json-recover.ts), its error list
 * and the tree it leaves in the document.
 *
 * Byte 0 picks the mode and the rest is the text. Bit 0 accepts comments; bit
 * 1 keeps at most 4 errors; bit 2 holds nesting to 3 levels; bit 3 caps the
 * document at 16 values; bit 4 caps the text at 32 bytes. Whatever the text,
 * the read must end, every error must have a name and a range inside the text,
 * in the order of the text, and every value and key a range inside its
 * container's. A text the strict parser accepts must read without a syntax
 * error, to a tree that writes the same text. The same reader and document
 * must answer a second read as they did the first. One it refuses must have an
 * error, except where this reader takes more: comments when they are accepted,
 * half a surrogate pair, a vertical tab or form feed between tokens, and bytes
 * past ASCII (other spaces, and strings that are not UTF-8). The strict parser
 * runs with no limit on a string's or a number's length, as this reader has
 * none. A panic, or a check that disagrees, is a crash.
 */
import { JSON_WRITER_MAX_DEPTH } from "nish/json"
import {
  JSON_RECOVER_ERR_DEPTH,
  JSON_RECOVER_ERR_DUPLICATE_KEY,
  jsonRecoverErrorName,
  JsonRecoverReader,
} from "nish/json-recover"
import { JSON_TOK_ERR_SURROGATE, JSON_TOK_ERR_TOTAL_LIMIT, JsonLimits } from "nish/json-tokenizer"
import {
  JSON_VALUE_ARRAY,
  JSON_VALUE_DUPLICATE_LAST,
  JSON_VALUE_NONE,
  JSON_VALUE_OBJECT,
  JsonDocument,
  JsonValue,
} from "nish/json-value"

/** Checks `v`, `depth` containers in, against the range `[from, to]` it must lie in. */
const walk = (doc: JsonDocument, v: JsonValue, from: i32, to: i32, depth: i32): void => {
  const kind: i32 = doc.kind(v)
  const start: i32 = doc.start(v)
  const end: i32 = doc.end(v)
  if (kind === JSON_VALUE_NONE) {
    panic("json-recover: a value of the tree has no kind")
  }
  if (start < from || end < start || end > to) {
    panic(`json-recover: the range ${start} ${end} is not inside ${from} ${to}`)
  }
  if (kind !== JSON_VALUE_ARRAY && kind !== JSON_VALUE_OBJECT) {
    return
  }
  if (depth >= JSON_WRITER_MAX_DEPTH) {
    panic("json-recover: the tree is deeper than a document can be written")
  }
  const n: i32 = doc.length(v)
  let i: i32 = 0
  while (i < n) {
    const child: JsonValue = doc.at(v, i)
    if (kind === JSON_VALUE_OBJECT) {
      const keyStart: i32 = doc.keyStart(v, i)
      const keyEnd: i32 = doc.keyEnd(v, i)
      if (keyStart < start || keyEnd < keyStart || keyEnd > doc.start(child)) {
        panic(`json-recover: the key range ${keyStart} ${keyEnd} is not before its value`)
      }
      if (doc.get(v, doc.keyAt(v, i)) !== child) {
        panic("json-recover: a key is in its object twice")
      }
    }
    walk(doc, child, start, end, depth + 1)
    i += 1
  }
}

/** Checks the error list; how many of the errors are repeated keys. */
const repeats = (reader: JsonRecoverReader, n: i32): i32 => {
  let last: i32 = 0
  let found: i32 = 0
  let i: i32 = 0
  while (i < reader.errorCount()) {
    const code: i32 = reader.errorCode(i)
    const start: i32 = reader.errorStart(i)
    const end: i32 = reader.errorEnd(i)
    if (jsonRecoverErrorName(code) === "") {
      panic(`json-recover: the error ${code} has no name`)
    }
    if (start < last || end < start || end > n) {
      panic(`json-recover: the error range ${start} ${end} is out of place`)
    }
    if (code === JSON_RECOVER_ERR_DUPLICATE_KEY) {
      found += 1
    }
    last = start
    i += 1
  }
  return found
}

/** Whether `text` is ASCII without the two control characters this reader takes as white space and JSON does not. */
const plain = (text: string): boolean => {
  for (let i: i32 = 0; i < toI32(text.length); i += 1) {
    const c: i32 = text.charCodeAt(i)
    if (c === 11 || c === 12 || c >= 128) {
      return false
    }
  }
  return true
}

export const fuzzOne = (data: u8[]): void => {
  if (toI32(data.length) < 2) {
    return
  }
  const mode: i32 = toI32(data[0])
  const text: string = String.fromBytes(data, 1, toI32(data.length))
  const n: i32 = toI32(text.length)
  const limits: JsonLimits = new JsonLimits()
  if ((mode & 16) !== 0) {
    limits.maxTotalBytes = 32
  }
  const doc: JsonDocument = new JsonDocument(limits)
  const reader: JsonRecoverReader = new JsonRecoverReader()
  reader.comments = (mode & 1) !== 0
  if ((mode & 2) !== 0) {
    reader.maxErrors = 4
  }
  if ((mode & 4) !== 0) {
    reader.maxDepth = 3
  }
  if ((mode & 8) !== 0) {
    doc.maxValues = 16
  }
  const root: i32 = reader.read(text, doc)
  if ((mode & 16) !== 0 && n > 32) {
    if (root !== JSON_TOK_ERR_TOTAL_LIMIT || reader.errorCount() !== 0) {
      panic(`json-recover: ${root} for a text longer than maxTotalBytes`)
    }
    return
  }
  const repeated: i32 = repeats(reader, n)
  if ((mode & 2) !== 0 && reader.errorCount() > 4) {
    panic("json-recover: more errors than maxErrors")
  }
  if (root < 0) {
    if (reader.failed !== root) {
      panic("json-recover: read and failed disagree")
    }
  } else {
    walk(doc, root, 0, n, 0)
  }
  const errors: i32 = reader.errorCount()
  const written: string = root < 0 ? "" : doc.stringify(root)
  const again: i32 = reader.read(text, doc)
  // A root is another handle at each read, and a code is not.
  const agrees: boolean = root < 0 ? again === root : again >= 0 && doc.stringify(again) === written
  if (!agrees || reader.errorCount() !== errors) {
    panic(`json-recover: a second read answers ${again}, the first ${root}: ${text}`)
  }
  if ((mode & 14) !== 0) {
    return
  }
  // This reader looks at the length of no string and no number, so the strict parser refuses none for it here.
  const long: JsonLimits = new JsonLimits()
  long.maxStringBytes = n
  long.maxNumberBytes = n
  const strict: JsonDocument = new JsonDocument(long)
  strict.duplicates = JSON_VALUE_DUPLICATE_LAST
  const same: JsonValue = strict.parseTextRanged(text)
  if (strict.failed !== 0) {
    if ((mode & 1) === 0 && strict.failed !== JSON_TOK_ERR_SURROGATE && plain(text) && reader.errorCount() === 0) {
      panic(`json-recover: no error in a text the strict parser refuses with ${strict.failed}: ${text}`)
    }
    return
  }
  if (root < 0) {
    if (root !== JSON_RECOVER_ERR_DEPTH) {
      panic(`json-recover: ${root} for a text the strict parser accepts: ${text}`)
    }
    return
  }
  if (reader.errorCount() !== repeated) {
    panic(`json-recover: an error in a text the strict parser accepts: ${text}`)
  }
  if (written !== strict.stringify(same)) {
    panic(`json-recover: another tree than the strict parser's: ${text}`)
  }
}
