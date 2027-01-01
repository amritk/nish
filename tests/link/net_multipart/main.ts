// `nish/net/multipart`'s `MultipartWriter`. Its groups of checks:
//
// - **The bytes.** Bodies on a pinned boundary, compared octet for octet.
// - **Escapes and refusals.** A name, filename or content type cannot start a
//   header line, a boundary RFC 2046 does not allow frames nothing, and a part
//   that holds the delimiter stops the body.
// - **Round trips.** Each form is read back with the module's own
//   `MultipartReader`, then printed as `form <Content-Type>|<hex>`, which the
//   `net_multipart: Node's Response.formData` check in tests/run.js reads.
import { Suite } from "nish/testing"
import { httpFieldBytes, MediaType, mediaTypeParam, mediaTypeParse } from "nish/net/http-fields"
import {
  MULTIPART_ERR_BOUNDARY,
  MULTIPART_ERR_COLLISION,
  MULTIPART_ERR_CONTENT_TYPE,
  MULTIPART_ERR_SIZE,
  MULTIPART_PART,
  MultipartLimits,
  MultipartReader,
  MultipartWriter,
  multipartContentType,
  multipartFileBody,
} from "nish/net/multipart"

const DIGITS: string = "0123456789abcdef"

/** `bytes[from .. from + length)` in hex. */
const hexOf = (bytes: readonly u8[], from: i32, length: i32): string => {
  const parts: string[] = []
  for (let i: i32 = from; i < from + length; i++) {
    const c: i32 = toI32(bytes[i])
    parts.push(DIGITS.substring(c >> 4, (c >> 4) + 1) + DIGITS.substring(c & 15, (c & 15) + 1))
  }
  return parts.join("")
}

/** `n` octets counting up from 0, wrapping at 256. */
const counting = (n: i32): u8[] => {
  const out: u8[] = []
  for (let i: i32 = 0; i < n; i++) {
    out.push(toU8(i & 255))
  }
  return out
}

/** What `finish` answers, as text: the body's octets, or `error <code>`. */
const finished = (w: MultipartWriter): string => {
  const body: Result<u8[], i32> = w.finish()
  if (body.isErr()) {
    return `error ${body.error}`
  }
  const out: string[] = []
  for (const b of body.value) {
    out.push(String.fromCharCode(toI32(b)))
  }
  return out.join("")
}

/** The code `finish` answers for a form of one field `a=x` on `boundary`, or 0. */
const boundaryCode = (boundary: string): i32 => {
  const w: MultipartWriter = new MultipartWriter(boundary)
  w.field("a", "x")
  const body: Result<u8[], i32> = w.finish()
  return body.isErr() ? body.error : 0
}

/** The code `finish` answers for one file of `data` on the boundary `XyZ`, or 0. */
const dataCode = (data: string): i32 => {
  const w: MultipartWriter = new MultipartWriter("XyZ")
  w.file("f", "f", "", httpFieldBytes(data))
  const body: Result<u8[], i32> = w.finish()
  return body.isErr() ? body.error : 0
}

/** `n` copies of `s`. */
const repeat = (s: string, n: i32): string => {
  const parts: string[] = []
  for (let i: i32 = 0; i < n; i++) {
    parts.push(s)
  }
  return parts.join("")
}

/**
 * Finishes `w`, prints the form for the Node check, and reads it back with the
 * boundary its own Content-Type names: each part as `name|filename|type|hex`,
 * then the reader's last code.
 */
const roundTrip = (w: MultipartWriter): string => {
  const finish: Result<u8[], i32> = w.finish()
  if (finish.isErr()) {
    return `error ${finish.error}`
  }
  const body: u8[] = finish.value
  const n: i32 = toI32(body.length)
  console.log(`form ${w.contentType()}|${hexOf(body, 0, n)}`)
  const typeText: u8[] = httpFieldBytes(w.contentType())
  const type: MediaType | null = mediaTypeParse(typeText, 0, toI32(typeText.length))
  const boundary: string | null = type === null ? null : mediaTypeParam(type, "boundary")
  if (boundary === null) {
    return "no boundary"
  }
  const r: MultipartReader = new MultipartReader(body, n, boundary, new MultipartLimits())
  const out: string[] = []
  let code: i32 = r.next()
  while (code === MULTIPART_PART) {
    const f: string | null = r.filename
    out.push(`${r.name}|${f === null ? "(none)" : f}|${r.contentType}|${hexOf(body, r.dataStart, r.dataLength)}`)
    code = r.next()
  }
  out.push(`${code}`)
  return out.join("\n")
}

const byteChecks = (t: Suite): void => {
  const w: MultipartWriter = new MultipartWriter("XyZ")
  t.eqStr("no parts: the close delimiter alone", finished(w), "--XyZ--\r\n")
  w.field("title", "Holiday")
  t.eqStr(
    "one field",
    finished(w),
    '--XyZ\r\nContent-Disposition: form-data; name="title"\r\n\r\nHoliday\r\n--XyZ--\r\n',
  )
  t.eqI32("file answers 0", w.file("photo", "beach.jpg", "image/jpeg", httpFieldBytes("\r\n-JPEG")), 0)
  t.eqI32("file with no content type answers 0", w.file("empty", "", "", []), 0)
  const all: string =
    '\r\nContent-Disposition: form-data; name="title"\r\n\r\nHoliday\r\n--XyZ' +
    '\r\nContent-Disposition: form-data; name="photo"; filename="beach.jpg"\r\nContent-Type: image/jpeg\r\n\r\n\r\n-JPEG\r\n--XyZ' +
    '\r\nContent-Disposition: form-data; name="empty"; filename=""\r\nContent-Type: application/octet-stream\r\n\r\n\r\n--XyZ--\r\n'
  t.eqStr("a field, a file and an empty file, in order", finished(w), `--XyZ${all}`)
  t.eqStr("finished twice, the same body", finished(w), `--XyZ${all}`)
  w.boundary = "Other"
  t.eqBool("finished on another boundary", finished(w).startsWith("--Other\r\n"), true)
  t.eqStr("and its Content-Type", w.contentType(), "multipart/form-data; boundary=Other")
}

const escapeChecks = (t: Suite): void => {
  const w: MultipartWriter = new MultipartWriter("XyZ")
  w.field('a"\r\nX: 1', 'v"\r\nX: 1')
  w.file('b"\r\n', '"; filename="c\r\n\r\n%22\\', "text/plain", [])
  t.eqStr(
    "a quote, CR and LF in names and filenames are escaped, and in a value are not",
    finished(w),
    '--XyZ\r\nContent-Disposition: form-data; name="a%22%0D%0AX: 1"\r\n\r\nv"\r\nX: 1\r\n--XyZ' +
      '\r\nContent-Disposition: form-data; name="b%22%0D%0A"; filename="%22; filename=%22c%0D%0A%0D%0A%22\\"' +
      "\r\nContent-Type: text/plain\r\n\r\n\r\n--XyZ--\r\n",
  )

  const typed: MultipartWriter = new MultipartWriter("XyZ")
  t.eqStr(
    "the writer's error codes",
    `${MULTIPART_ERR_CONTENT_TYPE} ${MULTIPART_ERR_COLLISION} ${MULTIPART_ERR_SIZE}`,
    "-8 -9 -10"
  )
  t.eqI32("refused: a content type holding CR", typed.file("a", "b", "text/plain\rX: 1", []), MULTIPART_ERR_CONTENT_TYPE)
  t.eqI32("refused: a content type holding LF", typed.file("a", "b", "text/plain\nX: 1", []), MULTIPART_ERR_CONTENT_TYPE)
  t.eqStr("a refused file adds no part", finished(typed), "--XyZ--\r\n")
}

const boundaryChecks = (t: Suite): void => {
  t.eqI32("70 octets of boundary", boundaryCode(repeat("b", 70)), 0)
  t.eqI32("every bchar", boundaryCode("azAZ09'()+_,-./:=? x"), 0)
  t.eqI32("refused: an empty boundary", boundaryCode(""), MULTIPART_ERR_BOUNDARY)
  t.eqI32("refused: 71 octets of boundary", boundaryCode(repeat("b", 71)), MULTIPART_ERR_BOUNDARY)
  t.eqI32("refused: a boundary ending in a space", boundaryCode("b "), MULTIPART_ERR_BOUNDARY)
  t.eqI32("refused: a boundary holding CR LF", boundaryCode("b\r\nX: 1"), MULTIPART_ERR_BOUNDARY)
  t.eqI32("refused: a boundary holding a quote", boundaryCode('a"b'), MULTIPART_ERR_BOUNDARY)

  t.eqStr("contentType: a token boundary is bare", multipartContentType("a-b_c.d+e'f"), "multipart/form-data; boundary=a-b_c.d+e'f")
  // One boundary for each bchar a token may not hold, so each has to be quoted for.
  const quoted: string = " (),/:=?"
  for (let i: i32 = 0; i < 8; i++) {
    const b: string = `a${quoted.substring(i, i + 1)}b`
    t.eqStr(`contentType: ${b} is quoted`, multipartContentType(b), `multipart/form-data; boundary="${b}"`)
  }
  t.eqStr("contentType: nothing for an invalid boundary", new MultipartWriter("a b ").contentType(), "")
  t.eqStr("contentType: nothing for an empty boundary", multipartContentType(""), "")
}

const collisionChecks = (t: Suite): void => {
  t.eqI32("refused: a file holding a delimiter line", dataCode("x\r\n--XyZ\r\n"), MULTIPART_ERR_COLLISION)
  t.eqI32("refused: a file that starts with the delimiter", dataCode("--XyZ and more"), MULTIPART_ERR_COLLISION)
  t.eqI32("refused: a file that ends with it, after a bare LF", dataCode("x\n--XyZ"), MULTIPART_ERR_COLLISION)
  t.eqI32("refused: the delimiter after another dash", dataCode("---XyZ"), MULTIPART_ERR_COLLISION)
  t.eqI32("a file holding all but the delimiter's last octet", dataCode("x\r\n--Xy"), 0)
  t.eqI32("a file holding the boundary without its dashes", dataCode("x\r\n-XyZ"), 0)
  const w: MultipartWriter = new MultipartWriter("XyZ")
  w.field("a", "x")
  w.field("b", "--XyZ")
  t.eqStr("refused: the second part, a field, holds it", finished(w), `error ${MULTIPART_ERR_COLLISION}`)
  w.boundary = "XyW"
  t.eqI32("the same form on another boundary", toI32(finished(w).indexOf("error")), -1)
}

/** Parts that share one array, so 2 GiB of body is described and never written. */
const sizeChecks = (t: Suite): void => {
  const w: MultipartWriter = new MultipartWriter("XyZ")
  const big: u8[] = new Array<u8>(67108864)
  // The frame and header lines of one file: "--XyZ\r\n", the head, "\r\n".
  const head: string = 'Content-Disposition: form-data; name="f"; filename="f"\r\nContent-Type: a/b\r\n\r\n'
  const each: i32 = 9 + toI32(head.length)
  for (let i: i32 = 0; i < 31; i++) {
    w.file("f", "f", "a/b", big)
  }
  // 32 files and the 9-octet close delimiter come to 2^31, one past the most.
  w.file("f", "f", "a/b", new Array<u8>(67108864 - 32 * each - 9))
  t.eqStr("refused: a body of 2^31 octets", finished(w), `error ${MULTIPART_ERR_SIZE}`)
  // Past 2^32 a size kept in 32 bits would be a small positive number again.
  for (let i: i32 = 0; i < 33; i++) {
    w.file("f", "f", "a/b", big)
  }
  t.eqStr("refused: a body past 2^32 octets", finished(w), `error ${MULTIPART_ERR_SIZE}`)
}

const roundTrips = (t: Suite): void => {
  const plain: MultipartWriter = new MultipartWriter("----nishFormBoundary7MA4")
  plain.field("title", "Holiday")
  plain.field("notes", "one\r\ntwo\r\n")
  plain.field("empty", "")
  plain.file("nothing", "nothing.txt", "text/plain", [])
  plain.file("photo", "beach.jpg", "image/jpeg", counting(300))
  t.eqStr(
    "read back: fields, an empty file and one of every octet",
    roundTrip(plain),
    `title|(none)|text/plain|486f6c69646179\nnotes|(none)|text/plain|6f6e650d0a74776f0d0a\nempty|(none)|text/plain|\nnothing|nothing.txt|text/plain|\nphoto|beach.jpg|image/jpeg|${hexOf(counting(300), 0, 300)}\n0`,
  )

  const names: MultipartWriter = new MultipartWriter("a b:c=d")
  names.field('say "hi"\r\n', "1")
  names.file("naïve", 'my "file"\n.txt', "", httpFieldBytes("é"))
  t.eqStr(
    "read back: a quoted boundary, and names that need escaping, which the reader leaves escaped",
    roundTrip(names),
    'say %22hi%22%0D%0A|(none)|text/plain|31\nnaïve|my %22file%22%0A.txt|application/octet-stream|c3a9\n0',
  )

  // A reader that took a backslash for an escape would run past the closing quote.
  const slashes: MultipartWriter = new MultipartWriter("XyZ")
  slashes.file("a\\", "C:\\d\\", "text/plain", httpFieldBytes("1"))
  slashes.field("b\\", "2")
  t.eqStr("read back: names that end in a backslash", roundTrip(slashes), "a\\|C:\\d\\|text/plain|31\nb\\|(none)|text/plain|32\n0")

  // What a reader would take for framing, on a boundary it is not.
  const near: MultipartWriter = new MultipartWriter("XyZ")
  near.file("near", "near", "text/plain", httpFieldBytes("--\r\n--Xy\r\n--XyY--\r\n\r\n--"))
  t.eqStr("read back: data that looks like framing", roundTrip(near), "near|near|text/plain|2d2d0d0a2d2d58790d0a2d2d5879592d2d0d0a0d0a2d2d\n0")
}

const fileBodyChecks = (t: Suite): void => {
  const w: MultipartWriter = new MultipartWriter("XyZ")
  const data: u8[] = counting(256)
  w.file('a"', "b", "c/d", data)
  const whole: u8[] | null = multipartFileBody("XyZ", 'a"', "b", "c/d", data)
  const same: Result<u8[], i32> = w.finish()
  t.eqStr(
    "multipartFileBody writes what a MultipartWriter with one file does",
    whole === null ? "null" : hexOf(whole, 0, toI32(whole.length)),
    same.isErr() ? "error" : hexOf(same.value, 0, toI32(same.value.length)),
  )
  t.eqBool("multipartFileBody refuses a content type", multipartFileBody("XyZ", "a", "b", "c\n", data) === null, true)
  t.eqBool("multipartFileBody refuses a boundary", multipartFileBody("", "a", "b", "c", data) === null, true)
  t.eqBool("multipartFileBody refuses a collision", multipartFileBody("XyZ", "a", "b", "c", httpFieldBytes("--XyZ")) === null, true)
}

export const main = (): i32 => {
  const t: Suite = new Suite("net_multipart")
  byteChecks(t)
  escapeChecks(t)
  boundaryChecks(t)
  collisionChecks(t)
  sizeChecks(t)
  roundTrips(t)
  fileBodyChecks(t)
  return t.done()
}
