// The body `net_http_server_block_edges` sends and what its clients check: a
// pattern whose byte at any offset is known, so a block sent twice, left out
// or sent out of order is a wrong byte and not only a wrong length.
import { HttpServer, HttpServerRequest } from "nish/net/http-server"
import { httpFieldBytes } from "nish/net/http-fields"

/** A block of `nish/net/handler`'s pool, which the edges are measured from. */
export const BLOCK: i32 = 16384

/** How many bytes wait in each row: one short of a block's edge, on it, one past it, and one past the fourth. */
export const edges = (): i32[] => [BLOCK - 1, BLOCK, BLOCK + 1, 4 * BLOCK + 1]

/** How many bytes each `write` hands over: a quarter of a block, so an edge falls inside a write as often as between two. */
export const PIECE: i32 = 4096

/** The pattern's byte at `k`: no two offsets a block apart agree for long. */
export const patternAt = (k: i32): u8 => toU8((k * 7 + (k >> 8)) % 251)

/** Fills `piece` with the pattern from offset `from`. */
export const fillPattern = (piece: u8[], from: i32): void => {
  for (let k: i32 = 0; k < toI32(piece.length); k++) {
    piece[k] = patternAt(from + k)
  }
}

/** Whether `body` is the first `size` bytes of the pattern and nothing else. */
export const isPattern = (body: u8[], size: i32): boolean => {
  if (size <= 0 || toI32(body.length) !== size) {
    return false
  }
  for (let k: i32 = 0; k < toI32(body.length); k++) {
    if (body[k] !== patternAt(k)) {
      return false
    }
  }
  return true
}

/** The one field of every response. */
export const names = (): u8[][] => [httpFieldBytes("content-type")]
export const values = (): u8[][] => [httpFieldBytes("text/plain")]

/** Writes the pattern to `r` until bytes wait, then up to `edge` of them; how many were written, or -1 when `edge` was passed. */
export const fill = (h: HttpServer, r: HttpServerRequest, edge: i32): i32 => {
  const piece: u8[] = new Array<u8>(PIECE)
  let total: i32 = 0
  while (h.pending(r) === 0 && total < 64 * BLOCK) {
    fillPattern(piece, total)
    h.write(r, piece, 0, PIECE)
    total += PIECE
  }
  while (h.pending(r) < edge) {
    const left: i32 = edge - h.pending(r)
    const n: i32 = left < PIECE ? left : PIECE
    fillPattern(piece, total)
    h.write(r, piece, 0, n)
    total += n
  }
  return h.pending(r) === edge ? total : -1
}

/** The offset just past the blank line that ends an HTTP/1.1 head in `got`, or -1. */
export const headEnd = (got: u8[]): i32 => {
  for (let k: i32 = 3; k < toI32(got.length); k++) {
    if (got[k] === 10 && got[k - 1] === 13 && got[k - 2] === 10 && got[k - 3] === 13) {
      return k + 1
    }
  }
  return -1
}

/** The body of the HTTP/1.1 response `got`: its chunks joined when `chunked`, else all after the head. Empty when a chunk is malformed or anything follows the last. */
export const bodyOf = (got: u8[], chunked: boolean): u8[] => {
  const none: u8[] = []
  const body: u8[] = []
  const n: i32 = toI32(got.length)
  let at: i32 = headEnd(got)
  if (at < 0) {
    return none
  }
  if (!chunked) {
    for (let k: i32 = at; k < toI32(got.length); k++) {
      body.push(got[k])
    }
    return body
  }
  while (at < n) {
    let size: i32 = 0
    while (at < n && got[at] !== 13) {
      const c: i32 = toI32(got[at])
      size = size * 16 + (c >= 97 ? c - 87 : c >= 65 ? c - 55 : c - 48)
      at++
    }
    at += 2
    if (size === 0) {
      return at + 2 === n ? body : none
    }
    if (size > n - at - 2) {
      return none
    }
    for (let k: i32 = at; k < at + size; k++) {
      body.push(got[k])
    }
    if (got[at + size] !== 13 || got[at + size + 1] !== 10) {
      return none
    }
    at += size + 2
  }
  return none
}
