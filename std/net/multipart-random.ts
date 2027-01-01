/**
 * `nish/net/multipart-random` — the boundary `nish/net/multipart`'s
 * `MultipartWriter` frames a body with, drawn from the operating system's
 * CSPRNG, and a `finish` that draws another when a part holds it.
 *
 *     import { multipartFinish, multipartWriter } from "nish/net/multipart-random";
 *
 *     const drawn = multipartWriter();
 *     if (drawn.isOk()) {
 *       const form = drawn.value;
 *       form.field("title", "Holiday");
 *       form.file("photo", "beach.jpg", "image/jpeg", bytes);
 *       const body = multipartFinish(form);
 *       const type = form.contentType(); // after multipartFinish, not before
 *     }
 *
 * A boundary nobody can guess is what stops whoever chose a file's content
 * from ending its part early and adding parts of their own: `finish` refuses
 * such a file, but a random boundary means there is no such file to send.
 *
 * **Native only.** Every function here reaches `crypto.getRandomValues`, so a
 * program that imports this module does not compile for wasm32, which has no
 * entropy to reach. That is why it is a module of its own: `nish/net/multipart`
 * takes the boundary as an argument and imports nothing from here.
 */
import { MULTIPART_ERR_COLLISION, MultipartWriter } from "nish/net/multipart"

/** How many characters a drawn boundary has, at six random bits each. */
const MULTIPART_RANDOM_LENGTH: i32 = 32

/**
 * The characters a boundary is drawn from. There are 64, so six bits of a
 * random octet pick one with no bias and nothing to draw again, and none of
 * them needs the boundary quoted in a `Content-Type`.
 */
const MULTIPART_RANDOM_ALPHABET: string = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_"

/**
 * A fresh boundary: 32 letters, digits, `-` and `_` that hold 192 bits from
 * `crypto.getRandomValues`.
 *
 * @returns the boundary, or the positive errno `crypto.getRandomValues`
 *   failed with
 */
export const multipartBoundary = (): Result<string, i32> => {
  const drawn: u8[] = new Array<u8>(MULTIPART_RANDOM_LENGTH)
  const filled: Result<u8[], i32> = crypto.getRandomValues(drawn)
  if (filled.isErr()) {
    return Err(filled.error)
  }
  const out: string[] = []
  for (const b of drawn) {
    const k: i32 = toI32(b) & 63
    out.push(MULTIPART_RANDOM_ALPHABET.substring(k, k + 1))
  }
  return Ok(out.join(""))
}

/**
 * A `MultipartWriter` with no parts on a boundary `multipartBoundary` drew.
 *
 * @returns the writer, or the positive errno `crypto.getRandomValues` failed
 *   with
 */
export const multipartWriter = (): Result<MultipartWriter, i32> => {
  const boundary: Result<string, i32> = multipartBoundary()
  if (boundary.isErr()) {
    return Err(boundary.error)
  }
  return Ok(new MultipartWriter(boundary.value))
}

/**
 * `writer.finish()`, drawing a new boundary when a part holds the current one.
 * Read `writer.contentType()` after this, not before: it names the boundary
 * the body was written with.
 *
 * It draws at most once. The parts were there before that boundary was, so one
 * of them holds it only by a guess at 192 random bits, and stopping there means
 * a broken source of random numbers is an error rather than an endless loop.
 *
 * @param writer the writer to finish; its `boundary` changes when a part
 *   holds it
 * @returns the body; or the `MULTIPART_ERR_` code `finish` answers; or the
 *   positive errno `crypto.getRandomValues` failed with
 */
export const multipartFinish = (writer: MultipartWriter): Result<u8[], i32> => {
  const body: Result<u8[], i32> = writer.finish()
  if (body.isOk() || body.error !== MULTIPART_ERR_COLLISION) {
    return body
  }
  const boundary: Result<string, i32> = multipartBoundary()
  if (boundary.isErr()) {
    return Err(boundary.error)
  }
  writer.boundary = boundary.value
  return writer.finish()
}
