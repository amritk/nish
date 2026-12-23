// A program over `nish/host/fetch` for tests/host-fetch/page/check.mjs, which
// plays the page: thin exports over each call of the module, and scratch bytes
// the page reads and writes as a program's buffers. It sits beside this link
// case so that every Nish source over the module is under tests/link.
import {
  fetchBody,
  fetchFailure,
  fetchGet,
  fetchLastError,
  fetchPost,
  fetchRedirected,
  fetchState,
  fetchStatus,
} from "nish/host/fetch"

/** The text `TEXT` holds: a URL or a content type, `n` bytes. */
export const TEXT = new Array<u8>(2048)

/** A POST's body, or an answer's. */
export const SCRATCH = new Array<u8>(65536)

/** A buffer an answer may not fit. */
export const SMALL = new Array<u8>(8)

const text = (from: i32, n: i32): string => {
  const bytes: u8[] = []
  for (let i: i32 = from; i < from + n; i++) {
    bytes.push(i >= 0 && i < toI32(TEXT.length) ? TEXT[i] : 0)
  }
  return String.fromBytes(bytes, 0, n)
}

/** Asks for the URL in the first `n` bytes of `TEXT`. */
export const get = (n: i32): boolean => fetchGet(text(0, n))

/** Posts `n` scratch bytes from `at`: `TEXT` holds the URL, then the content type. */
export const post = (urlBytes: i32, typeBytes: i32, at: i32, n: i32): boolean =>
  fetchPost(text(0, urlBytes), text(urlBytes, typeBytes), SCRATCH, at, n)

export const state = (): i32 => fetchState()

export const status = (): i32 => fetchStatus()

/** Takes the answer's body into the scratch bytes. */
export const take = (): i32 => fetchBody(SCRATCH)

/** Takes the answer's body into the eight bytes of `SMALL`. */
export const takeSmall = (): i32 => fetchBody(SMALL)

export const redirected = (): boolean => fetchRedirected()

export const failure = (): i32 => fetchFailure()

export const lastError = (): i32 => fetchLastError()

export const main = (): void => {}
