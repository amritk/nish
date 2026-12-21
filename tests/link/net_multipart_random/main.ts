// `nish/net/multipart-random`: the boundary drawn for a `MultipartWriter`, and
// `multipartFinish`, which draws another when a part holds it.
import { Suite } from "nish/testing"
import { httpFieldBytes } from "nish/net/http-fields"
import {
  MULTIPART_END,
  MULTIPART_ERR_BOUNDARY,
  MULTIPART_ERR_COLLISION,
  MULTIPART_PART,
  MultipartLimits,
  MultipartReader,
  MultipartWriter,
} from "nish/net/multipart"
import { multipartBoundary, multipartFinish, multipartWriter } from "nish/net/multipart-random"

const TYPE: string = "multipart/form-data; boundary="

/** A drawn boundary, or `""` when the draw failed. */
const draw = (): string => {
  const b: Result<string, i32> = multipartBoundary()
  return b.isErr() ? "" : b.value
}

/** Whether every character of `s` is a letter, a digit, `-` or `_`. */
const plain = (s: string): boolean => {
  for (let i: i32 = 0; i < toI32(s.length); i++) {
    const c: i32 = s.charCodeAt(i)
    const alnum: boolean = (c >= 48 && c <= 57) || (c >= 65 && c <= 90) || (c >= 97 && c <= 122)
    if (!alnum && c !== 45 && c !== 95) {
      return false
    }
  }
  return true
}

/** How many parts `body` holds on `boundary`, or the reader's error. */
const count = (body: u8[], boundary: string): i32 => {
  const r: MultipartReader = new MultipartReader(body, toI32(body.length), boundary, new MultipartLimits())
  let n: i32 = 0
  let code: i32 = r.next()
  while (code === MULTIPART_PART) {
    n = n + 1
    code = r.next()
  }
  return code === MULTIPART_END ? n : code
}

export const main = (): i32 => {
  const t: Suite = new Suite("net_multipart_random")

  // 64 draws of 32 characters: with every one of the 64 characters equally
  // likely, the chance that some character is missing is about 1 in 10^12.
  const seen: Set<string> = new Set<string>()
  const drawn: Set<string> = new Set<string>()
  let lengths: boolean = true
  let alphabet: boolean = true
  for (let i: i32 = 0; i < 64; i++) {
    const b: string = draw()
    lengths = lengths && toI32(b.length) === 32
    alphabet = alphabet && plain(b)
    drawn.add(b)
    for (let k: i32 = 0; k < toI32(b.length); k++) {
      seen.add(b.substring(k, k + 1))
    }
  }
  t.eqBool("every boundary is 32 characters", lengths, true)
  t.eqBool("every character is a letter, a digit, - or _", alphabet, true)
  t.eqI32("64 draws are 64 boundaries", toI32(drawn.size), 64)
  t.eqI32("they use all 64 characters", toI32(seen.size), 64)

  const made: Result<MultipartWriter, i32> = multipartWriter()
  if (made.isErr()) {
    return 1
  }
  const w: MultipartWriter = made.value
  const type: string = w.contentType()
  const first: string = w.boundary
  t.eqStr("the Content-Type names the drawn boundary, unquoted", type, `${TYPE}${first}`)
  w.field("title", "Holiday")
  const kept: Result<u8[], i32> = multipartFinish(w)
  t.eqStr("a form with no collision keeps its boundary", w.boundary, first)
  t.eqI32("and is read back", kept.isErr() ? -100 : count(kept.value, first), 1)

  // A part built from the boundary already drawn, so `finish` must refuse it.
  w.file("evil", "evil", "", httpFieldBytes(`x\r\n--${type.substring(toI32(TYPE.length), toI32(type.length))}--\r\n`))
  const refused: Result<u8[], i32> = w.finish()
  t.eqI32("finish refuses a part holding the boundary", refused.isErr() ? refused.error : 0, MULTIPART_ERR_COLLISION)
  const redrawn: Result<u8[], i32> = multipartFinish(w)
  t.eqBool("multipartFinish draws another", w.boundary !== first && toI32(w.boundary.length) === 32, true)
  t.eqI32("and the body holds both parts on it", redrawn.isErr() ? -100 : count(redrawn.value, w.boundary), 2)
  t.eqStr("and the Content-Type names it", w.contentType(), `${TYPE}${w.boundary}`)

  const bad: MultipartWriter = new MultipartWriter("not valid ")
  const answer: Result<u8[], i32> = multipartFinish(bad)
  t.eqI32("multipartFinish passes on an invalid boundary", answer.isErr() ? answer.error : 0, MULTIPART_ERR_BOUNDARY)
  t.eqStr("and does not replace it", bad.boundary, "not valid ")
  return t.done()
}
