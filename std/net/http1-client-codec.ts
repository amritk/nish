/**
 * `nish/net/http1-client-codec` — the client side of HTTP/1.1, sans-IO: a request
 * writer and an incremental response parser, bytes in, events and bytes out,
 * and no socket anywhere. `nish/net/http1-codec` is the server side; the event
 * constants and the chunk writers are shared and imported from there.
 *
 * **The writer** is `http1RequestHead`, which answers a request line and
 * header section with the framing field the body needs, and
 * `http1WriteRequestHead`, which writes the same head into a caller's buffer
 * with nothing allocated. A chunked body is written with `http1Chunk` and
 * `http1LastChunk` from `nish/net/http1-codec`. The writer refuses anything that
 * would let a caller's string end a line early or frame the body itself — the
 * request-splitting and request-smuggling shapes. `http1UpgradeRequestHead`
 * is the one way to ask the server to switch protocols: it writes `Upgrade`
 * and `Connection: Upgrade` itself, and every other writer refuses a
 * `Connection` that lists `upgrade`.
 *
 * **The parser** is a push-pull machine, like the server's. A caller tells it
 * what it asked (`expect`), `feed`s whatever slice the socket gave it, cut
 * anywhere, and calls `next()` until it answers `HTTP1_NEED_MORE`:
 *
 *     import { HTTP1_NEED_MORE, HTTP1_HEAD, HTTP1_BODY, HTTP1_END, HTTP1_ERROR } from "nish/net/http1-codec";
 *     import { Http1ResponseParser } from "nish/net/http1-client-codec";
 *
 *     const p = new Http1ResponseParser(maxStatusLine, maxHeaderBytes, maxHeaders, maxBody, maxTrailerBytes);
 *     p.expect(false, false);
 *     p.feed(received, 0, n); // and p.finish() when the server closes
 *     let event: i32 = p.next();
 *     while (event !== HTTP1_NEED_MORE) {
 *       // HTTP1_HEAD: p.status, p.reason, p.header("content-type"), ...
 *       // HTTP1_BODY: p.body[p.bodyOff .. p.bodyOff + p.bodyLen)
 *       // HTTP1_ERROR: p.error and p.errorText say why; close
 *       event = p.next();
 *     }
 *
 * The events are `HTTP1_INFORMATIONAL` (an interim 1xx response was read; the
 * final one follows), `HTTP1_HEAD` (the final response's status line and header
 * section are in), `HTTP1_BODY` (some body bytes, de-chunked), `HTTP1_END` (the
 * response is complete; with `keepAlive()` the next one follows),
 * `HTTP1_UPGRADE` (a CONNECT was answered with 2xx, or a request that
 * `expectUpgrade` named was answered with 101, and the connection is a tunnel
 * now: `tunnelBytes()` answers what was fed past the head), `HTTP1_CLOSED` (the
 * connection is done: the server closed it between responses, or the last
 * response was not kept alive) and `HTTP1_ERROR`.
 *
 * The last three repeat on every later call. Only complete lines are acted on,
 * body bytes are counted, never guessed, and every refusal is decided by the
 * same byte wherever the input was cut, so the sequence of events, the
 * concatenated body and the error code do not depend on the split —
 * `tests/link/net_http1_client` feeds a corpus at every split point.
 *
 * **How a response ends** (RFC 9112 §6.3): a response to HEAD, a 1xx, 204 or
 * 304 has no body whatever its fields say; a 2xx to CONNECT is a tunnel; a
 * `Transfer-Encoding: chunked` response is de-chunked; a `Content-Length`
 * response is that many bytes; anything else is read until the server closes,
 * which `finish()` reports. A connection closed anywhere else is
 * `HTTP1_E_TRUNCATED`, so a cut-short body is never taken for a whole one.
 *
 * **What it refuses**, each with its own code in `error`: a malformed status
 * line, an HTTP major version other than 1, a bare LF, a malformed field line
 * (an obs-fold, whitespace before the colon, a control byte in a value), a 101
 * to a request that did not ask to switch protocols, `Transfer-Encoding`
 * together with `Content-Length`, a transfer coding other than one `chunked` or
 * one in an HTTP/1.0 response, a `Content-Length` that is not a decimal or
 * whose repeats disagree, a malformed chunk, a status line, header section,
 * field count, body or trailer section over the caller's limit, a chunk-size
 * line over `HTTP1_MAX_CHUNK_LINE` and more than `HTTP1_MAX_INFORMATIONAL`
 * interim responses.
 *
 *  Each of these is a response-smuggling or a resource shape, and each is
 *  refused rather than repaired: a client that repairs one differently from a
 *  proxy disagrees with it about where the next response starts. An error is
 *  final.
 *
 * Private helpers share the importing program's flat symbol namespace
 * (`docs/wp26-stdlib.md` §3e), which is why each one carries the module's name.
 *
 * Written from RFC 9112 and RFC 9110, not ported from another implementation.
 */
import { tryCopyBytes } from "nish/bytes"
import {
  HTTP1_BODY,
  HTTP1_CLOSED,
  HTTP1_END,
  HTTP1_ERROR,
  HTTP1_HEAD,
  HTTP1_NEED_MORE,
  HTTP1_NO_ROOM,
  HTTP1_REFUSED,
  HTTP1_UPGRADE,
  HTTP1_FIRST_INPUT,
  http1ChunkExtValid,
  http1HexValue,
  http1IsFieldText,
  http1IsOws,
  http1IsToken,
  http1IsTokenByte,
  http1IsValueByte,
  http1PutText,
  http1SameWord,
  http1Text,
} from "nish/net/http1-codec"

/** `next()`: an interim 1xx response was read; `status` and the fields are its. */
export const HTTP1_INFORMATIONAL: i32 = 7

/** The longest chunk-size line, extension included, the parser reads. */
export const HTTP1_MAX_CHUNK_LINE: i32 = 4096
/** The most interim 1xx responses the parser reads before a final one. */
export const HTTP1_MAX_INFORMATIONAL: i32 = 32

/** `error`: nothing is wrong. */
export const HTTP1_E_NONE: i32 = 0
/** `error`: the status line is not `HTTP/1.x`, a three-digit status from 100 to 599 and an optional reason. */
export const HTTP1_E_STATUS_LINE: i32 = 1
/** `error`: the response's HTTP major version is not 1. */
export const HTTP1_E_VERSION: i32 = 2
/** `error`: a line ended in a LF without its CR (RFC 9112 §2.2). */
export const HTTP1_E_BARE_LF: i32 = 3
/** `error`: a malformed field line: an obs-fold, a bad name, whitespace before the colon, a control byte. */
export const HTTP1_E_FIELD: i32 = 4
/** `error`: a 101 to a request that did not ask to switch protocols (see `expectUpgrade`). */
export const HTTP1_E_SWITCH: i32 = 5
/** `error`: both `Transfer-Encoding` and `Content-Length` (RFC 9112 §6.1). */
export const HTTP1_E_FRAMING: i32 = 6
/** `error`: a transfer coding list that is not one `chunked`, or one in an HTTP/1.0 response. */
export const HTTP1_E_CODING: i32 = 7
/** `error`: a `Content-Length` that is not a run of digits, or values that differ (a value past 2^53 differs from any). */
export const HTTP1_E_LENGTH: i32 = 8
/** `error`: a malformed chunk size, chunk extension or chunk terminator (RFC 9112 §7.1). */
export const HTTP1_E_CHUNK: i32 = 9
/** `error`: the connection closed before the response ended. */
export const HTTP1_E_TRUNCATED: i32 = 10
/** `error`: a status line longer than `maxStatusLine`. */
export const HTTP1_E_STATUS_LINE_LIMIT: i32 = 11
/** `error`: a header section longer than `maxHeaderBytes`. */
export const HTTP1_E_HEADER_LIMIT: i32 = 12
/** `error`: more fields, trailers included, than `maxHeaders`. */
export const HTTP1_E_COUNT_LIMIT: i32 = 13
/** `error`: a declared or a received body longer than `maxBody`. */
export const HTTP1_E_BODY_LIMIT: i32 = 14
/** `error`: a trailer section longer than `maxTrailerBytes`. */
export const HTTP1_E_TRAILER_LIMIT: i32 = 15
/** `error`: a chunk-size line longer than `HTTP1_MAX_CHUNK_LINE`. */
export const HTTP1_E_CHUNK_LINE_LIMIT: i32 = 16
/** `error`: more than `HTTP1_MAX_INFORMATIONAL` interim responses. */
export const HTTP1_E_INFORMATIONAL_LIMIT: i32 = 17
/**
 * `error`: the parser would hold more than 2^30 bytes, the most one of its
 * arrays holds: input fed and not yet read, or a response head's kept reason
 * phrase and fields.
 */
export const HTTP1_E_MEMORY_LIMIT: i32 = 18
/**
 * `error`: a `feed` whose window `data[off .. off + len)` is not inside
 * `data`, a mistake of the program rather than of the server.
 */
export const HTTP1_E_WINDOW: i32 = 19

// --- The writer -------------------------------------------------------------

/** How many decimal digits `n`, which is not negative, takes. */
const http1ClientDigits = (n: i64): i32 => {
  // Counted unsigned: an i64 has at most 19 digits, so the count cannot wrap.
  let digits: u32 = 1
  let v: i64 = n
  while (v >= toI64(10)) {
    v = v / toI64(10)
    digits = digits + toU32(1)
  }
  return toI32(digits)
}

/**
 * `off + len` when `bytes[off, off + len)` lies inside `bytes`, else -1. Each
 * step subtracts a non-negative value from one that is no larger than
 * `bytes.length`, so the bounds prover sees no sum that can overflow.
 */
const http1ClientWindowEnd = (bytes: u8[], off: i32, len: i32): i32 => {
  if (off < 0 || len < 0) {
    return -1
  }
  const size: i32 = toI32(bytes.length)
  const room: i32 = size - off
  if (room < 0) {
    return -1
  }
  const gap: i32 = room - len
  let end: i32 = -1
  if (gap >= 0) {
    end = size - gap
  }
  return end
}

/** Writes the decimal digits of `n`, which is not negative, at `out[at ..)`, which holds them, and answers where they end. */
const http1ClientPutDecimal = (out: u8[], at: i32, n: i64): i32 => {
  // An `i64` has 1 to 19 digits, and the caller counted room for them at
  // `at`, inside an array, so `at` is far below 2^31 - 20. The tests restate
  // both for the bounds proof; a call outside them writes nothing.
  const digits: i32 = http1ClientDigits(n)
  if (digits < 1 || digits > 19 || at < 0 || at > 2147483628) {
    return at
  }
  const end: i32 = at + digits
  let v: i64 = n
  for (let k: i32 = end - 1; k >= at && k >= 0 && k < toI32(out.length); k -= 1) {
    // `v % 10` is a digit, 0 to 9, so adding '0' cannot wrap.
    out[k] = toU8(toU32(toI32(v % toI64(10))) + toU32(48))
    v = v / toI64(10)
  }
  return end
}

/** Whether `c` may follow the first letter of a URI scheme (RFC 3986 §3.1). */
const http1ClientIsSchemeByte = (c: i32): boolean =>
  (c >= 97 && c <= 122) || (c >= 65 && c <= 90) || (c >= 48 && c <= 57) || c === 43 || c === 45 || c === 46

/**
 * Whether `target` is a request target `method` may send (RFC 9112 §3.2):
 * authority-form (`host:port`) for CONNECT and for nothing else, `*` for
 * OPTIONS only, and otherwise origin-form (`/path?query`) or absolute-form
 * (`scheme:...`). A `host:port` sent with another method is well-formed
 * absolute-form, the host its scheme, so it is not refused. No form holds a
 * byte at or below SP, DEL, a non-ASCII byte or a `#`: a fragment is never
 * sent, and the others would end the target or the line early.
 */
const http1ClientTargetOk = (method: string, target: string): boolean => {
  const n: i32 = toI32(target.length)
  if (n === 0) {
    return false
  }
  for (let k: i32 = 0; k < n; k += 1) {
    const c: i32 = toI32(target.charCodeAt(k))
    if (c <= 32 || c >= 127 || c === 35) {
      return false
    }
  }
  if (method === "CONNECT") {
    // uri-host ":" port, with no path, query or userinfo; an IPv6 host is
    // bracketed, so the port follows the last colon.
    let colon: i32 = -1
    for (let k: i32 = 0; k < n; k += 1) {
      const c: i32 = toI32(target.charCodeAt(k))
      if (c === 47 || c === 63 || c === 64) {
        return false
      }
      if (c === 58) {
        colon = k
      }
    }
    if (colon < 1 || colon >= n || n - colon - 1 < 1 || n - colon - 1 > 5) {
      return false
    }
    for (let k: i32 = colon + 1; k < n; k += 1) {
      const c: i32 = toI32(target.charCodeAt(k))
      if (c < 48 || c > 57) {
        return false
      }
    }
    return true
  }
  // `n` is at least 1, but the calls above leave the prover nothing to know
  // `target`'s length by, so it is asked again.
  if (toI32(target.length) < 1) {
    return false
  }
  const first: i32 = toI32(target.charCodeAt(0))
  if (first === 42) {
    return n === 1 && method === "OPTIONS"
  }
  if (first === 47) {
    return true
  }
  // absolute-form: a scheme, a letter then scheme bytes, and its colon.
  if (!((first >= 97 && first <= 122) || (first >= 65 && first <= 90))) {
    return false
  }
  for (let k: i32 = 1; k < n; k += 1) {
    const c: i32 = toI32(target.charCodeAt(k))
    if (c === 58) {
      return true
    }
    if (!http1ClientIsSchemeByte(c)) {
      return false
    }
  }
  return false
}

/** Whether `value[k]` is a comma, the list separator of RFC 9110 §5.6.1. */
const http1ClientIsComma = (value: string, k: i32): boolean =>
  k >= 0 && k < toI32(value.length) && toI32(value.charCodeAt(k)) === 44

/** Where `value[a .. b)` starts once its leading OWS is dropped. */
const http1ClientTrimStart = (value: string, a: i32, b: i32): i32 => {
  let i: i32 = a
  while (i >= 0 && i < b && i < toI32(value.length) && http1IsOws(toI32(value.charCodeAt(i)))) {
    i += 1
  }
  return i
}

/** Where `value[a .. b)` ends once its trailing OWS is dropped. */
const http1ClientTrimEnd = (value: string, a: i32, b: i32): i32 => {
  let i: i32 = b
  while (i > a && i > 0 && i <= toI32(value.length)) {
    const j: i32 = i - 1
    if (j < 0 || j >= toI32(value.length) || !http1IsOws(toI32(value.charCodeAt(j)))) {
      return i
    }
    i = j
  }
  return i
}

/**
 * Whether the comma-separated list in `value` (RFC 9110 §5.6.1) holds `word`,
 * which is lowercase, in any case, each element trimmed of OWS.
 */
const http1ClientListHas = (value: string, word: string): boolean => {
  const n: i32 = toI32(value.length)
  let start: i32 = 0
  // Each comma ends an element, and the end of the value ends the last one,
  // which is tested after the walk so that no index steps past `n`.
  for (let k: i32 = 0; k < n; k += 1) {
    if (http1ClientIsComma(value, k)) {
      if (http1ClientListElementIs(value, start, k, word)) {
        return true
      }
      start = k + 1
    }
  }
  return http1ClientListElementIs(value, start, n, word)
}

/** Whether the list element `value[a .. b)`, trimmed of OWS, is `word` in any case. */
const http1ClientListElementIs = (value: string, a: i32, b: i32, word: string): boolean => {
  const from: i32 = http1ClientTrimStart(value, a, b)
  return http1SameWord(value, from, http1ClientTrimEnd(value, from, b), word)
}

/**
 * The bytes `http1WriteRequestHead` writes for these arguments, counted in 64
 * bits so that no caller's lengths can wrap the sum, or -1 for a head it
 * refuses. Every check is made here, before anything is written.
 */
const http1ClientRequestNeed = (
  method: string,
  target: string,
  names: string[],
  values: string[],
  bodyLength: i64,
  upgrade: string
): i64 => {
  if (!http1IsToken(method) || !http1ClientTargetOk(method, target)) {
    return toI64(-1)
  }
  const upgrading: boolean = toI32(upgrade.length) > 0
  if (upgrading && (!http1IsToken(upgrade) || bodyLength !== toI64(-2))) {
    return toI64(-1)
  }
  if (bodyLength < toI64(-2)) {
    return toI64(-1)
  }
  const count: i32 = toI32(names.length)
  if (toI32(values.length) !== count) {
    return toI64(-1)
  }
  // method SP target SP "HTTP/1.1" CRLF, the fields, the framing field and
  // the empty line.
  // Unsigned 64-bit sums: every term is a length below 2^31, and there are
  // fewer than 2^31 of them, so the total stays below 2^63.
  let need: u64 = toU64(method.length) + toU64(target.length) + toU64(14)
  let hosts: u32 = 0
  for (let i: i32 = 0; i < count && i < toI32(values.length); i += 1) {
    const name: string = names[i]
    const value: string = values[i]
    const nameLength: i32 = toI32(name.length)
    if (!http1IsToken(name) || !http1IsFieldText(value)) {
      return toI64(-1)
    }
    if (
      http1SameWord(name, 0, nameLength, "content-length") ||
      http1SameWord(name, 0, nameLength, "transfer-encoding")
    ) {
      return toI64(-1)
    }
    if (
      http1SameWord(name, 0, nameLength, "connection") &&
      (upgrading || http1ClientListHas(value, "upgrade"))
    ) {
      return toI64(-1)
    }
    if (upgrading && http1SameWord(name, 0, nameLength, "upgrade")) {
      return toI64(-1)
    }
    if (http1SameWord(name, 0, nameLength, "host")) {
      hosts = hosts + toU32(1)
    }
    need = need + toU64(nameLength) + toU64(value.length) + toU64(4)
  }
  if (hosts !== toU32(1)) {
    return toI64(-1)
  }
  if (bodyLength >= toI64(0)) {
    need = need + toU64(18) + toU64(http1ClientDigits(bodyLength))
  } else if (bodyLength === toI64(-1)) {
    need = need + toU64(28)
  }
  if (upgrading) {
    // "Upgrade: " value CRLF "Connection: Upgrade" CRLF
    need = need + toU64(upgrade.length) + toU64(32)
  }
  return toI64(need)
}

/** Writes field `i` at `out[at ..)`, which holds it, and answers where it ends. */
const http1ClientPutField = (out: u8[], at: i32, names: string[], values: string[], i: i32): i32 => {
  if (i < 0 || i >= toI32(names.length) || i >= toI32(values.length)) {
    return at
  }
  let end: i32 = http1PutText(out, at, names[i])
  end = http1PutText(out, end, ": ")
  end = http1PutText(out, end, values[i])
  return http1PutText(out, end, "\r\n")
}

/**
 * An HTTP/1.1 request line and header section (RFC 9112 §3, §5), ending in
 * the empty line, written into `out` at `at` with nothing allocated, and
 * answers where it ends. `Host` goes first, as RFC 9110 §7.2 asks, then the
 * caller's other fields in order, then the framing field `bodyLength` asks
 * for: `Content-Length: n` for `n >= 0`, `Transfer-Encoding: chunked` for -1
 * (`HTTP1_CHUNKED`), and neither for -2 (`HTTP1_NO_BODY`).
 *
 * Answers `HTTP1_REFUSED` for a method that is not a token; a target that is
 * not a form the method may send (see the guide) or that holds a space, a
 * control byte, a non-ASCII byte or a `#`; a field name that is not a token or
 * a value holding CR, LF or another control byte (which would end the line
 * early and let the rest be read as a field or a second request); `names` and
 * `values` of different lengths; not exactly one `Host`; a `Content-Length` or
 * `Transfer-Encoding` among the caller's fields, since the framing is decided
 * here; a `Connection` that lists `upgrade`, which only
 * `http1UpgradeRequestHead` may write; and a `bodyLength` below -2.
 *
 * Answers `HTTP1_NO_ROOM` when it is well formed but does not fit. Either way
 * `out` is untouched.
 *
 * @param out The buffer the head is written into; nothing outside the head's bytes changes.
 * @param at The index in `out` the request line starts at; a negative one answers `HTTP1_NO_ROOM`.
 * @param method The request method, a token such as `GET`, written as given.
 * @param target The request target in the form the method may send, written as given.
 * @param names The field names, matched case-insensitively; exactly one is `Host`, which is written first, and the rest follow in order.
 * @param values The value of each field in `names`, at the same index.
 * @param bodyLength The body's length in bytes, or `HTTP1_CHUNKED` (-1) or `HTTP1_NO_BODY` (-2).
 * @returns The index in `out` just past the empty line, or `HTTP1_REFUSED` or `HTTP1_NO_ROOM`.
 */
export const http1WriteRequestHead = (
  out: u8[],
  at: i32,
  method: string,
  target: string,
  names: string[],
  values: string[],
  bodyLength: i64
): i32 => {
  const need: i64 = http1ClientRequestNeed(method, target, names, values, bodyLength, "")
  if (need < toI64(0)) {
    return HTTP1_REFUSED
  }
  if (at < 0 || need > toI64(toI32(out.length) - at)) {
    return HTTP1_NO_ROOM
  }
  return http1ClientPutHead(out, at, method, target, names, values, bodyLength, "")
}

/** Writes a head `http1ClientRequestNeed` accepted into room it counted; answers the end. */
const http1ClientPutHead = (
  out: u8[],
  at: i32,
  method: string,
  target: string,
  names: string[],
  values: string[],
  bodyLength: i64,
  upgrade: string
): i32 => {
  let end: i32 = http1PutText(out, at, method)
  end = http1PutText(out, end, " ")
  end = http1PutText(out, end, target)
  end = http1PutText(out, end, " HTTP/1.1\r\n")
  const count: i32 = toI32(names.length)
  for (let i: i32 = 0; i < count; i += 1) {
    if (http1SameWord(names[i], 0, toI32(names[i].length), "host")) {
      end = http1ClientPutField(out, end, names, values, i)
    }
  }
  for (let i: i32 = 0; i < count; i += 1) {
    if (!http1SameWord(names[i], 0, toI32(names[i].length), "host")) {
      end = http1ClientPutField(out, end, names, values, i)
    }
  }
  if (bodyLength >= toI64(0)) {
    end = http1PutText(out, end, "Content-Length: ")
    end = http1ClientPutDecimal(out, end, bodyLength)
    end = http1PutText(out, end, "\r\n")
  } else if (bodyLength === toI64(-1)) {
    end = http1PutText(out, end, "Transfer-Encoding: chunked\r\n")
  }
  if (toI32(upgrade.length) > 0) {
    end = http1PutText(out, end, "Upgrade: ")
    end = http1PutText(out, end, upgrade)
    end = http1PutText(out, end, "\r\nConnection: Upgrade\r\n")
  }
  return http1PutText(out, end, "\r\n")
}

/**
 * `http1WriteRequestHead`'s head in an array of its own, sized to fit, so
 * there is no room to run out of.
 *
 * @param method The request method, a token such as `GET`.
 * @param target The request target in the form the method may send.
 * @param names The field names; exactly one is `Host`, which is written first, and the rest follow in order.
 * @param values The value of each field in `names`, at the same index.
 * @param bodyLength The body's length in bytes, or `HTTP1_CHUNKED` (-1) or `HTTP1_NO_BODY` (-2).
 * @returns The head, ending in the empty line, or `null` for everything `http1WriteRequestHead` refuses and for a head over 1 GiB.
 */
export const http1RequestHead = (
  method: string,
  target: string,
  names: string[],
  values: string[],
  bodyLength: i64
): u8[] | null => http1ClientHeadArray(method, target, names, values, bodyLength, "")

/**
 * A request that asks the server to switch the connection to `upgrade` (RFC
 * 9110 §7.8), such as a WebSocket opening handshake: `http1RequestHead`'s head
 * with no body, and `Upgrade: <upgrade>` and `Connection: Upgrade` written
 * after the caller's fields. Answers `null` for everything `http1RequestHead`
 * refuses, an `upgrade` that is not one token, and an `Upgrade` or
 * `Connection` among the caller's fields, which would contradict the two this
 * writes. A response to it is read after `expect(false, false)` and then
 * `expectUpgrade()`, so that its 101 answers `HTTP1_UPGRADE`.
 *
 * @param method The request method, a token; a WebSocket handshake sends `GET`.
 * @param target The request target in the form the method may send.
 * @param names The caller's field names; exactly one is `Host`, which is written first, and the rest follow in order, before the two upgrade fields.
 * @param values The value of each field in `names`, at the same index.
 * @param upgrade The protocol asked for, one token such as `websocket`; an empty one answers `null`.
 * @returns The head, ending in the empty line, or `null` when any of the above is refused or the head is over 1 GiB.
 */
export const http1UpgradeRequestHead = (
  method: string,
  target: string,
  names: string[],
  values: string[],
  upgrade: string
): u8[] | null => {
  if (toI32(upgrade.length) === 0) {
    return null
  }
  return http1ClientHeadArray(method, target, names, values, toI64(-2), upgrade)
}

/** The head `http1ClientRequestNeed` accepts in an array of its own, or `null`. */
const http1ClientHeadArray = (
  method: string,
  target: string,
  names: string[],
  values: string[],
  bodyLength: i64,
  upgrade: string
): u8[] | null => {
  const need: i64 = http1ClientRequestNeed(method, target, names, values, bodyLength, upgrade)
  if (need < toI64(0) || need > toI64(1073741824)) {
    return null
  }
  const out: u8[] = http1ClientZeros(toI32(need))
  http1ClientPutHead(out, 0, method, target, names, values, bodyLength, upgrade)
  return out
}

/** `n` zero bytes, none when `n` is below 1: one zeroed allocation, not a `push` per byte. */
const http1ClientZeros = (n: i32): u8[] => {
  if (n <= 0) {
    return []
  }
  return new Array<u8>(n)
}

// --- The parser -------------------------------------------------------------

// The parser's states, one per kind of thing it is waiting for.
const HTTP1_CLIENT_S_STATUS_LINE: i32 = 0
const HTTP1_CLIENT_S_FIELDS: i32 = 1
const HTTP1_CLIENT_S_LENGTH_BODY: i32 = 2
const HTTP1_CLIENT_S_CLOSE_BODY: i32 = 3
const HTTP1_CLIENT_S_CHUNK_SIZE: i32 = 4
const HTTP1_CLIENT_S_CHUNK_DATA: i32 = 5
const HTTP1_CLIENT_S_CHUNK_CRLF: i32 = 6
const HTTP1_CLIENT_S_TRAILERS: i32 = 7
const HTTP1_CLIENT_S_MESSAGE_END: i32 = 8
const HTTP1_CLIENT_S_TUNNEL: i32 = 9
const HTTP1_CLIENT_S_CLOSED: i32 = 10
const HTTP1_CLIENT_S_ERROR: i32 = 11

/** `http1ClientTakeLine`'s answer when a whole line is ready; never an event. */
const HTTP1_CLIENT_LINE: i32 = -1

/** The largest `maxBody`: 2^53, so that sums of it cannot overflow an `i64`. */
const HTTP1_CLIENT_MAX_BODY: i64 = 9007199254740992
/** 2^62 - 1, over any body total: so that adding an `i32` to one cannot overflow. */
const HTTP1_CLIENT_TOTAL_MASK: i64 = HTTP1_CLIENT_MAX_BODY * 512 - 1

/** `limit` clamped into 0 to 2^30. */
const http1ClientClamp = (limit: i32): i32 => {
  if (limit < 0) {
    return 0
  }
  return limit > 1073741824 ? 1073741824 : limit
}

/**
 * One connection's response parser: responses on a kept-alive connection
 * follow one another through the same parser, each after its `expect`.
 */
export class Http1ResponseParser {
  // --- the response: valid from its HEAD or INFORMATIONAL until the next ----
  /** The reason phrase, which RFC 9112 §4 says a client ignores; for a log. */
  reason: string = ""
  /**
   * The field names, in lowercase, in the order they arrived; `values` beside
   * them, OWS trimmed. These and `reason` are filled only while the parser
   * keeps strings, which it does until `fieldsAsSpans()`; `fields()`,
   * `fieldName`, `fieldValue`, `reasonText` and `header` answer in either mode.
   */
  names: string[]
  /** The field values, each beside its name in `names`. */
  values: string[]
  /**
   * The response's reason phrase and kept fields, copied: `head[reasonStart ..
   * reasonEnd)` is the reason, and field `i` is `head[spans[4i] ..
   * spans[4i + 1])`, its name in lowercase, then `head[spans[4i + 2] ..
   * spans[4i + 3])`, its value. Both arrays are reused from response to response.
   * @internal
   */
  head: u8[]
  /** @internal Parser state the module's `http1Client` helpers read and write. */
  spans: i32[]
  /** The buffer the last `HTTP1_BODY`'s bytes are in, at `bodyOff`, `bodyLen` long. */
  body: u8[]
  /** What was wrong, once `next()` said `HTTP1_ERROR`; for a log. */
  errorText: string = ""
  /** The bytes fed and not yet consumed are `buf[start .. end)`. @internal */
  buf: u8[]

  // --- limits, the caller's --------------------------------------------------
  /** The most body bytes a response may carry, de-chunked; past it the parser refuses. */
  maxBody: i64 = 0
  /** The declared body length, or -1 when the response has none or is chunked or read until close. */
  contentLength: i64 = -1
  /** Bytes left in a length-delimited body or in the current chunk. @internal */
  left: i64 = 0
  /** De-chunked body bytes so far, against `maxBody`. */
  bodyTotal: i64 = 0
  /** @internal Parser state the module's `http1Client` helpers read and write. */
  maxStatusLine: i32 = 0
  /** @internal Parser state the module's `http1Client` helpers read and write. */
  maxHeaderBytes: i32 = 0
  /** @internal Parser state the module's `http1Client` helpers read and write. */
  maxHeaders: i32 = 0
  /** @internal Parser state the module's `http1Client` helpers read and write. */
  maxTrailerBytes: i32 = 0

  /** The status code of the response last read. */
  status: i32 = 0
  /** The minor version: 0 for HTTP/1.0, 1 for HTTP/1.1 and anything above it. */
  minor: i32 = 1
  /** Where the last `HTTP1_BODY`'s bytes start in `body`. */
  bodyOff: i32 = 0
  /** How many bytes the last `HTTP1_BODY` holds. */
  bodyLen: i32 = 0
  /** Why `next()` said `HTTP1_ERROR`: one of the `HTTP1_E_` codes. */
  error: i32 = 0

  // --- internal --------------------------------------------------------------
  /** @internal Parser state the module's `http1Client` helpers read and write. */
  start: i32 = 0
  /** @internal Parser state the module's `http1Client` helpers read and write. */
  end: i32 = 0
  /** Where the search for the next LF resumes, so a line fed a byte at a time is scanned once. @internal */
  scan: i32 = 0
  /** @internal Parser state the module's `http1Client` helpers read and write. */
  state: i32 = 0
  /** Bytes of the header or trailer section so far, against its limit. @internal */
  sectionBytes: i32 = 0
  /** Field lines of the response so far, its trailers included, against `maxHeaders`. @internal */
  fieldCount: i32 = 0
  /** Interim responses before this request's final one, against `HTTP1_MAX_INFORMATIONAL`. @internal */
  informational: i32 = 0
  /** The line `http1ClientTakeLine` found is `buf[lineStart .. lineEnd)`, its CRLF dropped. @internal */
  lineStart: i32 = 0
  /** @internal Parser state the module's `http1Client` helpers read and write. */
  lineEnd: i32 = 0

  /** Whether the response's body is chunked. */
  chunked: boolean = false
  /** @internal Parser state the module's `http1Client` helpers read and write. */
  persistent: boolean = false
  /** What `expect` said of the request this response answers: whether it was a HEAD. */
  wasHead: boolean = false
  /** What `expect` said of the request this response answers: whether it was a CONNECT. */
  wasConnect: boolean = false
  /** Whether `expectUpgrade` said the request asked to switch protocols. */
  wasUpgrade: boolean = false
  /** Whether `finish()` said the server closed the connection. */
  closed: boolean = false
  /** Whether `names`, `values` and `reason` are filled; `fieldsAsSpans()` clears it. */
  keepStrings: boolean = true
  /** Bytes of `head` in use, and the fields recorded in `spans`. @internal */
  headUsed: i32 = 0
  /** @internal Parser state the module's `http1Client` helpers read and write. */
  spanCount: i32 = 0
  /** @internal Parser state the module's `http1Client` helpers read and write. */
  reasonStart: i32 = 0
  /** @internal Parser state the module's `http1Client` helpers read and write. */
  reasonEnd: i32 = 0

  /**
   * Each `i32` limit is clamped into 0 to 2^30 and `maxBody` into 0 to 2^53,
   * so that the sums the parser makes of them cannot overflow.
   * @param maxStatusLine The longest status line accepted, in bytes.
   * @param maxHeaderBytes The most bytes the header section may take.
   * @param maxHeaders The most field lines a response may carry, trailers included.
   * @param maxBody The most body bytes a response may carry, de-chunked.
   * @param maxTrailerBytes The most bytes the trailer section may take.
   */
  constructor(maxStatusLine: i32, maxHeaderBytes: i32, maxHeaders: i32, maxBody: i64, maxTrailerBytes: i32) {
    this.maxStatusLine = http1ClientClamp(maxStatusLine)
    this.maxHeaderBytes = http1ClientClamp(maxHeaderBytes)
    this.maxHeaders = http1ClientClamp(maxHeaders)
    this.maxTrailerBytes = http1ClientClamp(maxTrailerBytes)
    let body: i64 = maxBody
    if (body < toI64(0)) {
      body = toI64(0)
    }
    this.maxBody = body > HTTP1_CLIENT_MAX_BODY ? HTTP1_CLIENT_MAX_BODY : body
    this.buf = []
    this.body = this.buf
    this.names = []
    this.values = []
    this.head = []
    this.spans = []
  }

  /**
   * Stops filling `names`, `values` and `reason`, which then stay empty: a
   * response's fields are read through `fields()`, `fieldName`, `fieldValue`,
   * `reasonText` and `header`, which make a string only when asked. A parser
   * kept for many responses allocates nothing per response this way.
   */
  fieldsAsSpans(): void {
    this.keepStrings = false
    this.names = []
    this.values = []
    this.reason = ""
  }

  /**
   * Makes the parser as it was new, for the next connection, keeping its
   * limits, its mode and its buffers: what was fed and not read is dropped,
   * and an error or a close is forgotten.
   */
  reset(): void {
    this.state = HTTP1_CLIENT_S_STATUS_LINE
    this.start = 0
    this.end = 0
    this.scan = 0
    this.lineStart = 0
    this.lineEnd = 0
    this.closed = false
    this.error = 0
    this.errorText = ""
    this.informational = 0
    this.wasHead = false
    this.wasConnect = false
    this.wasUpgrade = false
    http1ClientStartHead(this)
    this.left = toI64(0)
    this.bodyOff = 0
    this.body = this.buf
  }

  /**
   * Says what the request this response answers was: a response to HEAD has
   * no body, and a 2xx to CONNECT is a tunnel. It takes effect only while the
   * parser waits for a response's first status line, and the parser forgets it
   * after that response's `HTTP1_END`; anywhere else it does nothing, so a
   * pipelining caller says it once per response, after the last one's end.
   * @param methodWasHead Whether the request was a HEAD, so the response has no body.
   * @param wasConnect Whether the request was a CONNECT, so a 2xx opens a tunnel.
   */
  expect(methodWasHead: boolean, wasConnect: boolean): void {
    if (this.state === HTTP1_CLIENT_S_STATUS_LINE && this.informational === 0) {
      this.wasHead = methodWasHead
      this.wasConnect = wasConnect
      this.wasUpgrade = false
    }
  }

  /**
   * Says the request this response answers asked to switch protocols (it was
   * written by `http1UpgradeRequestHead`), so a 101 is that switch: the parser
   * answers `HTTP1_HEAD` with its status and fields readable, `HTTP1_END`, and
   * then `HTTP1_UPGRADE`, and `tunnelBytes()` answers what was fed past the
   * head. Any other status is read as it would be without it. It is said after
   * `expect`, which clears it, and like `expect` it takes effect only while the
   * parser waits for a response's first status line. Without it a 101 is
   * refused with `HTTP1_E_SWITCH`: a server may not switch a connection whose
   * client never asked.
   */
  expectUpgrade(): void {
    if (this.state === HTTP1_CLIENT_S_STATUS_LINE && this.informational === 0) {
      this.wasUpgrade = true
    }
  }

  /**
   * Appends `data[off .. off + len)` to the input. A window outside `data`
   * is refused with `HTTP1_E_WINDOW`, as final as any refusal, whatever the
   * parser's state, except that a parser that has already refused keeps its
   * first error. After `finish()`, or once the parser has closed or refused,
   * the input is dropped; in a tunnel it is kept for `tunnelBytes()`. Input that
   * would leave more than 2^30 bytes fed and not read is refused with
   * `HTTP1_E_MEMORY_LIMIT`.
   * @param data The bytes read from the connection.
   * @param off Where the new bytes start in `data`.
   * @param len How many bytes to append.
   */
  feed(data: u8[], off: i32, len: i32): void {
    const size: i32 = toI32(data.length)
    if (off < 0 || len < 0 || off > size || len > size - off) {
      if (this.state !== HTTP1_CLIENT_S_ERROR) {
        http1ClientFail(this, HTTP1_E_WINDOW, "a feed window outside its buffer")
      }
      return
    }
    if (this.closed || this.state === HTTP1_CLIENT_S_CLOSED || this.state === HTTP1_CLIENT_S_ERROR) {
      return
    }
    if (!http1ClientReserve(this, len) || !tryCopyBytes(this.buf, this.end, data, off, len)) {
      http1ClientFail(this, HTTP1_E_MEMORY_LIMIT, "more than 2^30 bytes fed and not read")
      return
    }
    // The copy above fit `len` bytes after `end` inside `buf`, so the window
    // end is always found; it is asked again so the sum is proven.
    const to: i32 = http1ClientWindowEnd(this.buf, this.end, len)
    if (to < 0) {
      http1ClientFail(this, HTTP1_E_MEMORY_LIMIT, "more than 2^30 bytes fed and not read")
      return
    }
    this.end = to
  }

  /**
   * Says the server closed the connection: a body read until close ends
   * there, a parser waiting for a response with nothing fed is closed, and
   * anything else is `HTTP1_E_TRUNCATED` once the bytes fed before it are read.
   */
  finish(): void {
    this.closed = true
  }

  /**
   * The next event the input holds; see the module comment.
   * @returns An `HTTP1_` event, `HTTP1_NEED_MORE` when the input runs out.
   */
  next(): i32 {
    const event: i32 = http1ClientNext(this)
    if (event !== HTTP1_NEED_MORE || !this.closed) {
      return event
    }
    if (this.state === HTTP1_CLIENT_S_CLOSE_BODY) {
      this.state = HTTP1_CLIENT_S_MESSAGE_END
      return http1ClientNext(this)
    }
    if (this.state === HTTP1_CLIENT_S_STATUS_LINE && this.informational === 0 && this.end === this.start) {
      return HTTP1_CLOSED
    }
    return http1ClientFail(this, HTTP1_E_TRUNCATED, "the connection closed before the response ended")
  }

  /**
   * Whether the connection may carry the next request once this response has
   * ended (RFC 9112 §9.3): a 1.1 response unless `Connection` lists `close`,
   * a 1.0 response only when it lists `keep-alive`, and never one read until
   * close, a tunnel or an error.
   * @returns Whether the connection may be reused.
   */
  keepAlive(): boolean {
    return this.persistent
  }

  /**
   * The value of the first field named `name` (any case).
   * @param name The field name to look for.
   * @returns The field's value, OWS trimmed, or `null` when the response has no such field.
   */
  header(name: string): string | null {
    const spans: i32[] = this.spans
    // `j` is `i * 4`, stepped beside `i` and asked against `spans` each pass.
    let j: i32 = 0
    for (let i: i32 = 0; i < this.spanCount && j >= 0 && j <= toI32(spans.length) - 4; i += 1) {
      const valueStart: i32 = spans[j + 2]
      const valueEnd: i32 = spans[j + 3]
      if (http1ClientHeadSameWord(this.head, spans[j], spans[j + 1], name)) {
        return http1Text(this.head, valueStart, valueEnd, false)
      }
      j += 4
    }
    return null
  }

  /**
   * How many fields the response last read has; trailers are not kept.
   * @returns The number of fields, which `fieldName` and `fieldValue` index.
   */
  fields(): i32 {
    return this.spanCount
  }

  /**
   * Field `i`'s name, in lowercase, as a fresh string.
   * @param i The field's index, from 0 to below `fields()`.
   * @returns The name, or "" past the last field.
   */
  fieldName(i: i32): string {
    const j: i32 = http1ClientSpanAt(this, i)
    if (j < 0 || j > toI32(this.spans.length) - 4) {
      return ""
    }
    return http1Text(this.head, this.spans[j], this.spans[j + 1], false)
  }

  /**
   * Field `i`'s value, OWS trimmed, as a fresh string.
   * @param i The field's index, from 0 to below `fields()`.
   * @returns The value, or "" past the last field.
   */
  fieldValue(i: i32): string {
    const j: i32 = http1ClientSpanAt(this, i)
    if (j < 0 || j > toI32(this.spans.length) - 4) {
      return ""
    }
    return http1Text(this.head, this.spans[j + 2], this.spans[j + 3], false)
  }

  /**
   * The reason phrase, as a fresh string.
   * @returns The reason phrase of the response last read, "" when it had none.
   */
  reasonText(): string {
    if (this.reasonEnd <= this.reasonStart) {
      return ""
    }
    return http1Text(this.head, this.reasonStart, this.reasonEnd, false)
  }

  /**
   * How many bytes were fed and not consumed yet.
   * @returns The count of unread input bytes.
   */
  buffered(): i32 {
    // The parser keeps `0 <= start <= end`, so the count is `end - start`;
    // the test restates that for the bounds proof.
    const start: i32 = this.start
    const end: i32 = this.end
    let count: i32 = 0
    if (end > start && start >= 0) {
      count = end - start
    }
    return count
  }

  /**
   * In a tunnel: every byte fed past the response head, as a fresh array.
   * @returns The bytes, or an empty array outside a tunnel.
   */
  tunnelBytes(): u8[] {
    const from: i32 = this.start
    const to: i32 = this.end
    // The parser keeps `0 <= start <= end <= buf.length`, so this is every unread byte.
    if (this.state !== HTTP1_CLIENT_S_TUNNEL || from < 0 || to <= from || to > toI32(this.buf.length)) {
      return []
    }
    const count: i32 = to - from
    if (count <= 0) {
      return []
    }
    const out: u8[] = new Array<u8>(count)
    tryCopyBytes(out, 0, this.buf, from, count)
    return out
  }
}

/**
 * Makes room for `len` more bytes at `p.end`, moving the live bytes down
 * first. Answers false when that would take an array past 2^30 bytes.
 */
const http1ClientReserve = (p: Http1ResponseParser, len: i32): boolean => {
  const old: u8[] = p.buf
  const capacity: i32 = toI32(old.length)
  const from: i32 = p.start
  const end: i32 = p.end
  // The parser keeps `0 <= start <= end <= buf.length`; asked here so the
  // differences below are known not to wrap.
  if (len < 0 || from < 0 || end < from || end > capacity) {
    return false
  }
  // Unsigned, as are the sizes below: `from <= end <= capacity` was just
  // asked, and `size` starts at `capacity` or more, so no difference wraps.
  if (toU32(len) <= toU32(capacity) - toU32(end)) {
    return true
  }
  const live: u32 = toU32(end) - toU32(from)
  let size: u32 = toU32(capacity < HTTP1_FIRST_INPUT ? HTTP1_FIRST_INPUT : capacity)
  while (size - live < toU32(len)) {
    if (size > toU32(1073741823)) {
      return false
    }
    size = size * toU32(2)
  }
  // A fresh array when it has to grow, and the same one otherwise: either way
  // the live bytes move to the front, and every index into them moves too.
  const buf: u8[] = size === toU32(capacity) ? old : http1ClientZeros(toI32(size))
  if (live > toU32(0) && !tryCopyBytes(buf, 0, old, from, toI32(live))) {
    return false
  }
  p.buf = buf
  // `scan` and `start` move down together, and `scan` is past `start`
  // whenever it is read. `scan` is an offset into `buf`, never negative, and
  // `from` was asked above not to be, so the difference fits.
  const scan: i32 = p.scan
  if (scan >= 0) {
    p.scan = scan - from
  }
  p.start = 0
  p.end = toI32(live)
  return true
}

/**
 * Where field `i`'s four offsets start in `p.spans`, or -1 when `i` is not
 * below `fields()`. Each field takes 4 slots, and `spans` holds
 * `spanCount * 4` of them.
 */
const http1ClientSpanAt = (p: Http1ResponseParser, i: i32): i32 => {
  // `i` below 2^29 keeps `i * 4` inside an `i32`; `spans` cannot hold more.
  if (i < 0 || i >= p.spanCount || i > 536870911) {
    return -1
  }
  return i * 4
}

/**
 * Refuses the input with `code` and drops what is buffered: nothing after a
 * refusal is read. Answers `HTTP1_ERROR`, so a caller can `return` it.
 */
const http1ClientFail = (p: Http1ResponseParser, code: i32, text: string): i32 => {
  p.state = HTTP1_CLIENT_S_ERROR
  p.start = p.end
  p.error = code
  p.errorText = text
  p.persistent = false
  return HTTP1_ERROR
}

/** Clears the per-response fields for the status line just taken. */
const http1ClientStartHead = (p: Http1ResponseParser): void => {
  p.status = 0
  p.minor = 1
  // Fresh arrays, not cleared ones: a caller may hold the last response's.
  if (p.keepStrings) {
    p.reason = ""
    p.names = []
    p.values = []
  }
  p.headUsed = 0
  p.spanCount = 0
  p.reasonStart = 0
  p.reasonEnd = 0
  p.contentLength = toI64(-1)
  p.chunked = false
  p.persistent = false
  p.bodyLen = 0
  p.bodyTotal = toI64(0)
  p.sectionBytes = 0
  p.fieldCount = 0
}

/**
 * Finds the next line: answers `HTTP1_CLIENT_LINE` with it in `lineStart ..
 * lineEnd`, `HTTP1_NEED_MORE` when no LF has arrived yet, or the refusal. A
 * line ends in CRLF and in nothing else. A line longer than `limit` bytes is
 * refused with `overCode`, and that is decided before the bare-LF check, so
 * that a long line ending in a bare LF is refused with the same code whether
 * its LF arrived with it or after the limit was already passed.
 */
const http1ClientTakeLine = (p: Http1ResponseParser, limit: i32, overCode: i32, overText: string): i32 => {
  const buf: u8[] = p.buf
  const end: i32 = p.end
  const start: i32 = p.start
  // In 64 bits, where a difference of two `i32`s cannot wrap.
  const most: i64 = toI64(limit) + toI64(1)
  let i: i32 = p.scan > start ? p.scan : start
  while (i >= 0 && i < end && i < toI32(buf.length)) {
    if (buf[i] === 10) {
      // `i` is at least `start`, so `i < 1` is `i === start` at 0. Read
      // before the call below, which drops what is known of `buf`.
      const bare: boolean = i < 1 || i === start || buf[i - 1] !== 13
      if (toI64(i) - toI64(start) > most) {
        return http1ClientFail(p, overCode, overText)
      }
      if (bare) {
        return http1ClientFail(p, HTTP1_E_BARE_LF, "a line ended in a bare LF")
      }
      p.lineStart = p.start
      p.lineEnd = i - 1
      p.start = i + 1
      p.scan = i + 1
      return HTTP1_CLIENT_LINE
    }
    i += 1
  }
  p.scan = end
  if (toI64(end) - toI64(start) > most) {
    return http1ClientFail(p, overCode, overText)
  }
  return HTTP1_NEED_MORE
}

/** Whether byte `c` is an ASCII digit. */
const http1ClientIsDigit = (c: i32): boolean => c >= 48 && c <= 57

/**
 * Reads the status line in `lineStart .. lineEnd` (RFC 9112 §4):
 * `HTTP/` DIGIT `.` DIGIT SP 3DIGIT SP reason-phrase. A missing reason and its
 * space are taken as an empty reason, since the reason means nothing.
 */
const http1ClientStatusLine = (p: Http1ResponseParser): i32 => {
  const buf: u8[] = p.buf
  const a: i32 = p.lineStart
  const b: i32 = p.lineEnd < toI32(buf.length) ? p.lineEnd : toI32(buf.length)
  // In 64 bits, where a difference of two `i32`s cannot wrap.
  const width: i64 = toI64(b) - toI64(a)
  // `b` is at most `buf.length`, so a line of 12 bytes or more has
  // `a <= buf.length - 12`; asked so the reads below are known in range.
  if (width < toI64(12) || a < 0 || a > toI32(buf.length) - 12) {
    return http1ClientFail(p, HTTP1_E_STATUS_LINE, "a malformed status line")
  }
  // Every byte is read before any call, which would drop what is known of `buf`.
  const major: i32 = toI32(buf[a + 5])
  const minor: i32 = toI32(buf[a + 7])
  const hundreds: i32 = toI32(buf[a + 9])
  const tens: i32 = toI32(buf[a + 10])
  const ones: i32 = toI32(buf[a + 11])
  // Past 12 bytes, the space before the reason; `a <= buf.length - 13` then
  // holds as well, and is asked so the read is known in range.
  let reasonFrom: i32 = b
  if (width > toI64(12)) {
    if (a > toI32(buf.length) - 13 || buf[a + 12] !== 32) {
      return http1ClientFail(p, HTTP1_E_STATUS_LINE, "a malformed status line")
    }
    reasonFrom = a + 13
  }
  if (
    buf[a] !== 72 ||
    buf[a + 1] !== 84 ||
    buf[a + 2] !== 84 ||
    buf[a + 3] !== 80 ||
    buf[a + 4] !== 47 ||
    buf[a + 6] !== 46 ||
    buf[a + 8] !== 32 ||
    !http1ClientIsDigit(major) ||
    !http1ClientIsDigit(minor) ||
    !http1ClientIsDigit(hundreds) ||
    !http1ClientIsDigit(tens) ||
    !http1ClientIsDigit(ones)
  ) {
    return http1ClientFail(p, HTTP1_E_STATUS_LINE, "a malformed status line")
  }
  if (major !== 49) {
    return http1ClientFail(p, HTTP1_E_VERSION, "an HTTP major version other than 1")
  }
  // Each is an ASCII digit, so its low four bits are its value.
  const status: i32 = (hundreds & 15) * 100 + (tens & 15) * 10 + (ones & 15)
  if (status < 100 || status > 599) {
    return http1ClientFail(p, HTTP1_E_STATUS_LINE, "a status code outside 100 to 599")
  }
  for (let k: i32 = reasonFrom; k >= 0 && k < b && k < toI32(buf.length); k += 1) {
    if (!http1IsValueByte(toI32(buf[k]))) {
      return http1ClientFail(p, HTTP1_E_STATUS_LINE, "a control character in the reason phrase")
    }
  }
  p.minor = minor === 48 ? 0 : 1
  p.status = status
  if (reasonFrom < b) {
    const reason: i32 = http1ClientKeep(p, buf, reasonFrom, b, false)
    if (reason < 0) {
      return http1ClientFail(p, HTTP1_E_MEMORY_LIMIT, "more than 2^30 bytes of head kept")
    }
    p.reasonStart = reason
    p.reasonEnd = p.headUsed
    if (p.keepStrings) {
      p.reason = http1Text(buf, reasonFrom, b, false)
    }
  }
  p.state = HTTP1_CLIENT_S_FIELDS
  return HTTP1_NEED_MORE
}

/**
 * Reads one field line in `lineStart .. lineEnd` (RFC 9112 §5) into `names`
 * and `values`, or, for a trailer, only checks it. Answers `HTTP1_NEED_MORE`
 * or the refusal.
 */
const http1ClientFieldLine = (p: Http1ResponseParser, keep: boolean): i32 => {
  const buf: u8[] = p.buf
  const a: i32 = p.lineStart
  const b: i32 = p.lineEnd < toI32(buf.length) ? p.lineEnd : toI32(buf.length)
  if (a >= 0 && a < b && a < toI32(buf.length) && http1IsOws(toI32(buf[a]))) {
    return http1ClientFail(p, HTTP1_E_FIELD, "a field line that starts with whitespace (obs-fold)")
  }
  let i: i32 = a
  while (i >= 0 && i < b && i < toI32(buf.length) && http1IsTokenByte(toI32(buf[i]))) {
    i += 1
  }
  // `b` is at most `buf.length`; the bounds are asked so the read is known in range.
  if (i === a || i >= b || i < 0 || i >= toI32(buf.length) || buf[i] !== 58) {
    return http1ClientFail(p, HTTP1_E_FIELD, "a malformed field name")
  }
  const nameEnd: i32 = i
  for (let k: i32 = nameEnd + 1; k >= 0 && k < b && k < toI32(buf.length); k += 1) {
    if (!http1IsValueByte(toI32(buf[k]))) {
      return http1ClientFail(p, HTTP1_E_FIELD, "a control character in a field value")
    }
  }
  // A count already at the limit refuses the field before it is counted, so
  // the count stays below `maxHeaders` and the sum cannot overflow.
  const fields: i32 = p.fieldCount
  if (fields >= p.maxHeaders) {
    return http1ClientFail(p, HTTP1_E_COUNT_LIMIT, "more fields than the limit")
  }
  p.fieldCount = fields + 1
  // A trailer is checked and counted, but not kept: nothing here reads one.
  if (keep) {
    let valueStart: i32 = nameEnd + 1
    let valueEnd: i32 = b
    while (
      valueStart >= 0 &&
      valueStart < valueEnd &&
      valueStart < toI32(buf.length) &&
      http1IsOws(toI32(buf[valueStart]))
    ) {
      valueStart += 1
    }
    while (
      valueEnd > valueStart &&
      valueEnd >= 1 &&
      valueEnd <= toI32(buf.length) &&
      http1IsOws(toI32(buf[valueEnd - 1]))
    ) {
      valueEnd -= 1
    }
    const name: i32 = http1ClientKeep(p, buf, a, nameEnd, true)
    const value: i32 = name < 0 ? -1 : http1ClientKeep(p, buf, valueStart, valueEnd, false)
    if (value < 0) {
      return http1ClientFail(p, HTTP1_E_MEMORY_LIMIT, "more than 2^30 bytes of head kept")
    }
    http1ClientSpan(p, name, value, p.headUsed)
    if (p.keepStrings) {
      p.names.push(http1Text(buf, a, nameEnd, true))
      p.values.push(http1Text(buf, valueStart, valueEnd, false))
    }
  }
  return HTTP1_NEED_MORE
}

/**
 * Reads one `Content-Length` value: a comma-separated list (RFC 9110 §8.6
 * lets a recipient take a list of one repeated value as that value) whose
 * elements are each a run of digits and all the same as each other and as
 * `seen`, the value of an earlier field (-1 for none). Answers the value, -1
 * when an element is empty or not digits, or -2 when two values differ. A
 * value past 2^53 is saturated to 2^53 + 1: over any `maxBody`. Saturated
 * values cannot be told apart, so one seen with any other value is -2.
 */
const http1ClientLengthList = (head: u8[], from: i32, to: i32, seen: i64): i64 => {
  const n: i32 = to < toI32(head.length) ? to : toI32(head.length)
  let found: i64 = seen
  let start: i32 = from
  // The list's end ends its last element, as a comma does; the walk stops
  // there, before any step past `n`.
  let k: i32 = from
  while (k <= n) {
    if (k >= n || (k >= 0 && k < toI32(head.length) && head[k] === 44)) {
      const a: i32 = http1ClientHeadTrimStart(head, start, k)
      const b: i32 = http1ClientHeadTrimEnd(head, a, k)
      if (a === b) {
        return toI64(-1)
      }
      // The digits gather in a `u64`, as the other digit loops in `std/`
      // do. The test keeps the value at most 2^53, so it never wraps, and
      // the bounds proof, which bounds no product past 2^31, has no signed
      // multiply to check.
      let u: u64 = toU64(0)
      for (let j: i32 = a; j >= 0 && j < b && j < toI32(head.length); j += 1) {
        const c: i32 = toI32(head[j])
        if (c < 48 || c > 57) {
          return toI64(-1)
        }
        if (u <= toU64(HTTP1_CLIENT_MAX_BODY - toI64(c - 48)) / toU64(10)) {
          u = u * toU64(10) + toU64(c - 48)
        } else {
          u = toU64(HTTP1_CLIENT_MAX_BODY) + toU64(1)
        }
      }
      const v: i64 = toI64(u)
      if (found >= toI64(0) && (found !== v || v > HTTP1_CLIENT_MAX_BODY)) {
        return toI64(-2)
      }
      found = v
      if (k >= n) {
        break
      }
      start = k + 1
    }
    if (k >= n) {
      break
    }
    k += 1
  }
  return found
}

/**
 * The fields of `name` together as one comma-separated list (RFC 9110 §5.3),
 * tallied for `word`: answers the element count times 4, plus 2 when `word`
 * appears more than once and 1 when it is the last element. Both counts stop
 * at 2, since the callers only ask whether each is more than 1.
 */
const http1ClientTally = (p: Http1ResponseParser, name: string, word: string): i32 => {
  let elements: i32 = 0
  let matches: i32 = 0
  let last: boolean = false
  const head: u8[] = p.head
  const spans: i32[] = p.spans
  // `j` is `i * 4`, stepped beside `i` and asked against `spans` each pass.
  let j: i32 = 0
  for (let i: i32 = 0; i < p.spanCount && j >= 0 && j <= toI32(spans.length) - 4; i += 1) {
    const from: i32 = spans[j + 2]
    const to: i32 = spans[j + 3]
    if (http1ClientHeadIs(head, spans[j], spans[j + 1], name)) {
      const n: i32 = to < toI32(head.length) ? to : toI32(head.length)
      let start: i32 = from
      // The list's end ends its last element, as a comma does; the walk
      // stops there, before any step past `n`.
      let k: i32 = from
      while (k <= n) {
        if (k >= n || (k >= 0 && k < toI32(head.length) && head[k] === 44)) {
          const a: i32 = http1ClientHeadTrimStart(head, start, k)
          const b: i32 = http1ClientHeadTrimEnd(head, a, k)
          if (b > a) {
            if (elements < 2) {
              elements += 1
            }
            last = http1ClientHeadSameWord(head, a, b, word)
            if (last && matches < 2) {
              matches += 1
            }
          }
          if (k >= n) {
            break
          }
          start = k + 1
        }
        if (k >= n) {
          break
        }
        k += 1
      }
    }
    j += 4
  }
  // `elements` stops at 2, so the mask keeps it as it is.
  const repeated: i32 = matches > 1 ? 2 : 0
  const ends: i32 = last ? 1 : 0
  return ((elements & 3) << 2) | repeated | ends
}

/** Whether a `Connection` field of the response lists `word`. */
const http1ClientConnectionHas = (p: Http1ResponseParser, word: string): boolean => {
  const spans: i32[] = p.spans
  // `j` is `i * 4`, stepped beside `i` and asked against `spans` each pass.
  let j: i32 = 0
  for (let i: i32 = 0; i < p.spanCount && j >= 0 && j <= toI32(spans.length) - 4; i += 1) {
    const from: i32 = spans[j + 2]
    const to: i32 = spans[j + 3]
    if (
      http1ClientHeadIs(p.head, spans[j], spans[j + 1], "connection") &&
      http1ClientHeadListHas(p.head, from, to, word)
    ) {
      return true
    }
    j += 4
  }
  return false
}

/**
 * Copies `buf[a .. b)` to the end of `p.head`, lowercased when `lower`, and
 * answers where the copy starts, or -1 when `head` would pass 2^30 bytes.
 * `head` grows by doubling and is kept, so a parser reused for many
 * responses stops growing at the largest head.
 */
const http1ClientKeep = (p: Http1ResponseParser, buf: u8[], a: i32, b: i32, lower: boolean): i32 => {
  const at: i32 = p.headUsed
  const used: i32 = toI32(p.head.length)
  // The callers pass a window inside `buf`, and `headUsed` stays inside
  // `head`; asked here so the differences below are known not to wrap.
  if (a < 0 || b < a || b > toI32(buf.length) || at < 0 || at > used) {
    return -1
  }
  // Unsigned, as are the sizes below: `a <= b` and `at <= used` were just
  // asked, and `size` starts at `used` or more, so no difference wraps.
  const n: i32 = b - a
  if (toU32(n) > toU32(used) - toU32(at)) {
    let size: u32 = used < 256 ? toU32(256) : toU32(used)
    while (size - toU32(at) < toU32(n)) {
      if (size > toU32(1073741823)) {
        return -1
      }
      size = size * toU32(2)
    }
    const grown: u8[] = http1ClientZeros(toI32(size))
    if (!tryCopyBytes(grown, 0, p.head, 0, at)) {
      return -1
    }
    p.head = grown
  }
  if (!tryCopyBytes(p.head, at, buf, a, n)) {
    return -1
  }
  // The copy above fit `n` bytes after `at` inside `head`, so the window end
  // is always found; it is asked again so the sum is proven.
  const stop: i32 = http1ClientWindowEnd(p.head, at, n)
  if (stop < 0) {
    return -1
  }
  if (lower) {
    const head: u8[] = p.head
    for (let k: i32 = at; k >= 0 && k < stop && k < toI32(head.length); k += 1) {
      const c: i32 = toI32(head[k])
      if (c >= 65 && c <= 90) {
        head[k] = toU8(c + 32)
      }
    }
  }
  p.headUsed = stop
  return at
}

/** Records the field whose name starts at `name` and whose value is `head[value .. valueEnd)`. */
const http1ClientSpan = (p: Http1ResponseParser, name: i32, value: i32, valueEnd: i32): void => {
  const spans: i32[] = p.spans
  // `spans` holds 4 entries a field, so `spanCount * 4` fits an `i32` length:
  // `spanCount` is at most 2^29 - 1, which the test restates for the bounds
  // proof. A count outside it would only append.
  const count: i32 = p.spanCount
  let at: i32 = -1
  if (count >= 0 && count <= 536870911) {
    at = count * 4
  }
  if (at >= 0 && at <= toI32(spans.length) - 4) {
    spans[at] = name
    spans[at + 1] = value
    spans[at + 2] = value
    spans[at + 3] = valueEnd
  } else {
    spans.push(name)
    spans.push(value)
    spans.push(value)
    spans.push(valueEnd)
  }
  // For the same reason the count never reaches 2^31 - 1; the test restates
  // that for the bounds proof.
  if (count < 2147483647) {
    p.spanCount = count + 1
  }
}

/** Whether `head[a .. b)` is `word`, byte for byte. */
const http1ClientHeadIs = (head: u8[], a: i32, b: i32, word: string): boolean => {
  const n: i32 = toI32(word.length)
  // In 64 bits, where a difference of two `i32`s cannot wrap.
  if (toI64(b) - toI64(a) !== toI64(n) || a < 0 || b > toI32(head.length)) {
    return false
  }
  // `i` is `a + k`, stepped beside `k` and asked against `head` each pass.
  let i: i32 = a
  for (let k: i32 = 0; k < n && i >= 0 && i < toI32(head.length); k += 1) {
    if (toI32(head[i]) !== toI32(word.charCodeAt(k))) {
      return false
    }
    i += 1
  }
  return true
}

/** Whether `head[a .. b)` is `word` in any case, ASCII letters folded. */
const http1ClientHeadSameWord = (head: u8[], a: i32, b: i32, word: string): boolean => {
  const n: i32 = toI32(word.length)
  // In 64 bits, where a difference of two `i32`s cannot wrap.
  if (toI64(b) - toI64(a) !== toI64(n) || a < 0 || b > toI32(head.length)) {
    return false
  }
  // `i` is `a + k`, stepped beside `k` and asked against `head` each pass.
  let i: i32 = a
  for (let k: i32 = 0; k < n && i >= 0 && i < toI32(head.length); k += 1) {
    let x: i32 = toI32(head[i])
    i += 1
    let y: i32 = toI32(word.charCodeAt(k))
    if (x >= 65 && x <= 90) {
      x += 32
    }
    if (y >= 65 && y <= 90) {
      y += 32
    }
    if (x !== y) {
      return false
    }
  }
  return true
}

/** Where `head[a .. b)` starts once its leading OWS is dropped. */
const http1ClientHeadTrimStart = (head: u8[], a: i32, b: i32): i32 => {
  let i: i32 = a
  while (i >= 0 && i < b && i < toI32(head.length) && http1IsOws(toI32(head[i]))) {
    i += 1
  }
  return i
}

/** Where `head[a .. b)` ends once its trailing OWS is dropped. */
const http1ClientHeadTrimEnd = (head: u8[], a: i32, b: i32): i32 => {
  let i: i32 = b
  while (i > a && i > 0 && i <= toI32(head.length) && http1IsOws(toI32(head[i - 1]))) {
    i -= 1
  }
  return i
}

/** Whether the comma-separated list in `head[from .. to)` holds `word` in any case, each element trimmed of OWS. */
const http1ClientHeadListHas = (head: u8[], from: i32, to: i32, word: string): boolean => {
  const n: i32 = to < toI32(head.length) ? to : toI32(head.length)
  let start: i32 = from
  // The list's end ends its last element, as a comma does; the walk stops
  // there, before any step past `n`.
  let k: i32 = from
  while (k <= n) {
    if (k >= n || (k >= 0 && k < toI32(head.length) && head[k] === 44)) {
      const a: i32 = http1ClientHeadTrimStart(head, start, k)
      const b: i32 = http1ClientHeadTrimEnd(head, a, k)
      if (http1ClientHeadSameWord(head, a, b, word)) {
        return true
      }
      if (k >= n) {
        break
      }
      start = k + 1
    }
    if (k >= n) {
      break
    }
    k += 1
  }
  return false
}

/**
 * A header section has ended: answer `HTTP1_INFORMATIONAL` for a 1xx, or
 * decide the final response's framing and the connection's fate (RFC 9112
 * §6.3, §9.3) and answer `HTTP1_HEAD`, or the refusal.
 */
const http1ClientEndOfHead = (p: Http1ResponseParser): i32 => {
  const status: i32 = p.status
  if (status === 101) {
    if (!p.wasUpgrade) {
      return http1ClientFail(p, HTTP1_E_SWITCH, "a 101 Switching Protocols the request did not ask for")
    }
    // RFC 9110 §15.2.2: the connection switches right after the 101's empty
    // line, so what follows the head is the new protocol's.
    p.state = HTTP1_CLIENT_S_MESSAGE_END
    return HTTP1_HEAD
  }
  if (status < 200) {
    const interim: i32 = p.informational
    if (interim >= HTTP1_MAX_INFORMATIONAL) {
      return http1ClientFail(p, HTTP1_E_INFORMATIONAL_LIMIT, "more interim responses than the limit")
    }
    // The 1xx's status and fields stay readable until the next status line.
    p.informational = interim + 1
    p.state = HTTP1_CLIENT_S_STATUS_LINE
    return HTTP1_INFORMATIONAL
  }
  if (p.wasConnect && status < 300) {
    // RFC 9110 §9.3.6: a 2xx to CONNECT has no content, and its framing
    // fields are ignored; what follows the head is the tunnel's.
    p.state = HTTP1_CLIENT_S_MESSAGE_END
    return HTTP1_HEAD
  }
  let codings: boolean = false
  let length: i64 = toI64(-1)
  const spans: i32[] = p.spans
  // `j` is `i * 4`, stepped beside `i` and asked against `spans` each pass.
  let j: i32 = 0
  for (let i: i32 = 0; i < p.spanCount && j >= 0 && j <= toI32(spans.length) - 4; i += 1) {
    const a: i32 = spans[j]
    const b: i32 = spans[j + 1]
    const from: i32 = spans[j + 2]
    const to: i32 = spans[j + 3]
    j += 4
    if (http1ClientHeadIs(p.head, a, b, "transfer-encoding")) {
      codings = true
    } else if (http1ClientHeadIs(p.head, a, b, "content-length")) {
      length = http1ClientLengthList(p.head, from, to, length)
      if (length === toI64(-2)) {
        return http1ClientFail(
          p,
          HTTP1_E_LENGTH,
          "Content-Length values that differ, or one past 2^53 given twice"
        )
      }
      if (length < toI64(0)) {
        return http1ClientFail(p, HTTP1_E_LENGTH, "a Content-Length that is not one run of digits")
      }
    }
  }
  if (codings) {
    if (length >= toI64(0)) {
      return http1ClientFail(p, HTTP1_E_FRAMING, "both Content-Length and Transfer-Encoding")
    }
    if (p.minor === 0) {
      return http1ClientFail(p, HTTP1_E_CODING, "Transfer-Encoding in an HTTP/1.0 response")
    }
    const tally: i32 = http1ClientTally(p, "transfer-encoding", "chunked")
    if ((tally & 1) === 0) {
      return http1ClientFail(p, HTTP1_E_CODING, "a transfer coding list that does not end in chunked")
    }
    if ((tally & 2) !== 0) {
      return http1ClientFail(p, HTTP1_E_CODING, "chunked applied twice")
    }
    if (tally >> 2 > 1) {
      return http1ClientFail(p, HTTP1_E_CODING, "a transfer coding other than chunked")
    }
  }
  const close: boolean = http1ClientConnectionHas(p, "close")
  p.persistent = p.minor === 1 ? !close : !close && http1ClientConnectionHas(p, "keep-alive")
  if (p.wasHead || status === 204 || status === 304) {
    // RFC 9112 §6.3 rules 1 and 2: no content, whatever the fields say,
    // and their syntax has been checked so that a smuggled one still fails.
    p.state = HTTP1_CLIENT_S_MESSAGE_END
    return HTTP1_HEAD
  }
  if (codings) {
    p.chunked = true
    p.state = HTTP1_CLIENT_S_CHUNK_SIZE
  } else if (length >= toI64(0)) {
    if (length > p.maxBody) {
      return http1ClientFail(p, HTTP1_E_BODY_LIMIT, "a Content-Length over the limit")
    }
    p.contentLength = length
    p.left = length
    p.state = length > toI64(0) ? HTTP1_CLIENT_S_LENGTH_BODY : HTTP1_CLIENT_S_MESSAGE_END
  } else {
    p.persistent = false
    p.state = HTTP1_CLIENT_S_CLOSE_BODY
  }
  return HTTP1_HEAD
}

/**
 * Reads a chunk-size line (RFC 9112 §7.1): 1*HEXDIG, then the chunk
 * extensions `http1ChunkExtValid` reads, parsed but not interpreted. Sets
 * `left` and answers `HTTP1_NEED_MORE`, or the refusal.
 */
const http1ClientChunkSize = (p: Http1ResponseParser): i32 => {
  const buf: u8[] = p.buf
  const a: i32 = p.lineStart
  const b: i32 = p.lineEnd < toI32(buf.length) ? p.lineEnd : toI32(buf.length)
  const room: i64 = http1ClientRoom(p)
  // The size gathers in a `u64`, as the other digit loops in `std/` do. The
  // test below keeps it at most `room`, so it never wraps, and the bounds
  // proof, which bounds no product past 2^31, has no signed multiply to check.
  let size: u64 = toU64(0)
  let over: boolean = false
  let i: i32 = a
  while (i >= 0 && i < b && i < toI32(buf.length)) {
    const digit: i32 = http1HexValue(toI32(buf[i]))
    if (digit < 0) {
      break
    }
    if (!over) {
      // The first two tests leave `digit` at most `room`, so the difference
      // fits and is not negative.
      if (room < 0 || toI64(digit) > room || size > toU64(room - toI64(digit)) / toU64(16)) {
        over = true
      } else {
        size = size * toU64(16) + toU64(digit)
      }
    }
    i += 1
  }
  if (i === a) {
    return http1ClientFail(p, HTTP1_E_CHUNK, "a chunk size with no hex digits")
  }
  // Whitespace may follow the size only as the BWS before a chunk extension's
  // `;`, so whitespace that runs to the end of the line is refused.
  const digitsEnd: i32 = i
  while (i >= 0 && i < b && i < toI32(buf.length) && http1IsOws(toI32(buf[i]))) {
    i += 1
  }
  if (i >= b && i > digitsEnd) {
    return http1ClientFail(p, HTTP1_E_CHUNK, "a malformed chunk size")
  }
  if (i >= 0 && i < b && i < toI32(buf.length)) {
    if (buf[i] !== 59) {
      return http1ClientFail(p, HTTP1_E_CHUNK, "a malformed chunk size")
    }
    for (let k: i32 = i + 1; k >= 0 && k < b && k < toI32(buf.length); k += 1) {
      if (!http1IsValueByte(toI32(buf[k]))) {
        return http1ClientFail(p, HTTP1_E_CHUNK, "a control character in a chunk extension")
      }
    }
    if (!http1ChunkExtValid(buf, digitsEnd, b)) {
      return http1ClientFail(p, HTTP1_E_CHUNK, "a malformed chunk extension")
    }
  }
  if (over) {
    return http1ClientFail(p, HTTP1_E_BODY_LIMIT, "a chunked body over the limit")
  }
  p.left = toI64(size)
  p.state = size === toU64(0) ? HTTP1_CLIENT_S_TRAILERS : HTTP1_CLIENT_S_CHUNK_DATA
  p.sectionBytes = 0
  return HTTP1_NEED_MORE
}

/**
 * Hands the caller up to `p.left` of the buffered body bytes, and moves to
 * `after` once the last of them is handed out.
 */
const http1ClientBodyWindow = (p: Http1ResponseParser, after: i32): i32 => {
  const start: i32 = p.start
  const end: i32 = p.end
  // Both are offsets into `buf`, so neither is below 0; asked so the
  // difference is known not to wrap.
  if (start < 0 || end < 0 || end <= start) {
    return HTTP1_NEED_MORE
  }
  const ready: i32 = end - start
  const left: i64 = p.left
  const take: i32 = toI64(ready) < left ? ready : toI32(left)
  // `left` only falls from a length, a chunk size or the room, none of them
  // negative, and by at most itself; `take` is at most `ready` and `left`;
  // `bodyTotal` grows from 0 by what `maxBody` (at most 2^53) allows. The
  // tests restate that for the bounds proof, so none of the sums below
  // overflows.
  const total: i64 = p.bodyTotal
  if (left < 0 || take < 0 || take > ready || total < 0 || total > HTTP1_CLIENT_TOTAL_MASK) {
    return http1ClientFail(p, HTTP1_E_BODY_LIMIT, "a body over the limit")
  }
  // What stays buffered: not negative, as `take` is at most `ready`, and at
  // most `ready`, so at most `end`. The test restates the last for the
  // bounds proof, which keeps no relation between `ready` and `end`.
  const rest: i32 = ready - take
  if (rest < 0 || rest > end) {
    return http1ClientFail(p, HTTP1_E_BODY_LIMIT, "a body over the limit")
  }
  p.body = p.buf
  p.bodyOff = start
  p.bodyLen = take
  // `end - rest` is `start + take`, spelled as a difference of values that
  // are not negative.
  p.start = end - rest
  p.scan = p.start
  p.left = left - toI64(take)
  // `total` is at most the mask, tested above, so the mask changes nothing:
  // it is how the bounds proof learns that top, which it keeps from no
  // comparison past 2^31.
  p.bodyTotal = (total & HTTP1_CLIENT_TOTAL_MASK) + toI64(take)
  if (p.left === toI64(0)) {
    p.state = after
  }
  return HTTP1_BODY
}

/**
 * The body bytes `maxBody` still allows: `maxBody - bodyTotal`, negative
 * when a caller lowered `maxBody` under it. Both are kept at or above 0, so
 * the difference fits; were either negative, the answer is -1, which every
 * caller reads as no room, as it reads any negative room.
 */
const http1ClientRoom = (p: Http1ResponseParser): i64 => {
  const max: i64 = p.maxBody
  const total: i64 = p.bodyTotal
  let room: i64 = toI64(-1)
  if (max >= 0 && total >= 0) {
    room = max - total
  }
  return room
}

/** A body read until the server closes: every byte fed, up to `maxBody`. */
const http1ClientCloseBody = (p: Http1ResponseParser): i32 => {
  if (p.end <= p.start) {
    return HTTP1_NEED_MORE
  }
  const room: i64 = http1ClientRoom(p)
  if (room <= toI64(0)) {
    return http1ClientFail(p, HTTP1_E_BODY_LIMIT, "a body read until close over the limit")
  }
  // `left` is the room, and the state stays: only the close ends this body.
  p.left = room
  return http1ClientBodyWindow(p, HTTP1_CLIENT_S_CLOSE_BODY)
}

/** The state machine behind `next()`. */
const http1ClientNext = (p: Http1ResponseParser): i32 => {
  while (true) {
    switch (p.state) {
      case HTTP1_CLIENT_S_STATUS_LINE: {
        const got: i32 = http1ClientTakeLine(
          p,
          p.maxStatusLine,
          HTTP1_E_STATUS_LINE_LIMIT,
          "a status line over the limit"
        )
        if (got !== HTTP1_CLIENT_LINE) {
          return got
        }
        http1ClientStartHead(p)
        if (http1ClientStatusLine(p) === HTTP1_ERROR) {
          return HTTP1_ERROR
        }
        break
      }
      case HTTP1_CLIENT_S_FIELDS:
      case HTTP1_CLIENT_S_TRAILERS: {
        const trailer: boolean = p.state === HTTP1_CLIENT_S_TRAILERS
        const limit: i32 = trailer ? p.maxTrailerBytes : p.maxHeaderBytes
        const code: i32 = trailer ? HTTP1_E_TRAILER_LIMIT : HTTP1_E_HEADER_LIMIT
        const text: string = trailer ? "a trailer section over the limit" : "a header section over the limit"
        const section: i32 = p.sectionBytes
        // In 64 bits, where sums and differences of `i32`s cannot wrap; the
        // section is at most its limit, so what is left fits an `i32`.
        const got: i32 = http1ClientTakeLine(p, toI32(toI64(limit) - toI64(section)), code, text)
        if (got !== HTTP1_CLIENT_LINE) {
          return got
        }
        const used: i64 = toI64(section) + (toI64(p.lineEnd) - toI64(p.lineStart)) + toI64(2)
        if (used > toI64(limit)) {
          return http1ClientFail(p, code, text)
        }
        p.sectionBytes = toI32(used)
        if (p.lineEnd === p.lineStart) {
          if (trailer) {
            p.state = HTTP1_CLIENT_S_MESSAGE_END
            break
          }
          return http1ClientEndOfHead(p)
        }
        if (http1ClientFieldLine(p, !trailer) === HTTP1_ERROR) {
          return HTTP1_ERROR
        }
        break
      }
      case HTTP1_CLIENT_S_LENGTH_BODY:
        return http1ClientBodyWindow(p, HTTP1_CLIENT_S_MESSAGE_END)
      case HTTP1_CLIENT_S_CLOSE_BODY:
        return http1ClientCloseBody(p)
      case HTTP1_CLIENT_S_CHUNK_SIZE: {
        const got: i32 = http1ClientTakeLine(
          p,
          HTTP1_MAX_CHUNK_LINE,
          HTTP1_E_CHUNK_LINE_LIMIT,
          "a chunk-size line over the limit"
        )
        if (got !== HTTP1_CLIENT_LINE) {
          return got
        }
        if (http1ClientChunkSize(p) === HTTP1_ERROR) {
          return HTTP1_ERROR
        }
        break
      }
      case HTTP1_CLIENT_S_CHUNK_DATA:
        return http1ClientBodyWindow(p, HTTP1_CLIENT_S_CHUNK_CRLF)
      case HTTP1_CLIENT_S_CHUNK_CRLF: {
        // The CRLF after chunk data is an empty line, so a limit of zero
        // refuses anything else in its place.
        const got: i32 = http1ClientTakeLine(p, 0, HTTP1_E_CHUNK, "chunk data not followed by CRLF")
        if (got !== HTTP1_CLIENT_LINE) {
          return got
        }
        p.state = HTTP1_CLIENT_S_CHUNK_SIZE
        break
      }
      case HTTP1_CLIENT_S_MESSAGE_END: {
        if ((p.wasConnect && p.status < 300) || (p.wasUpgrade && p.status === 101)) {
          p.state = HTTP1_CLIENT_S_TUNNEL
        } else if (!p.persistent) {
          p.state = HTTP1_CLIENT_S_CLOSED
        } else {
          // The fields stay readable until the next status line arrives.
          p.state = HTTP1_CLIENT_S_STATUS_LINE
          p.informational = 0
          p.wasHead = false
          p.wasConnect = false
          p.wasUpgrade = false
        }
        return HTTP1_END
      }
      case HTTP1_CLIENT_S_TUNNEL:
        return HTTP1_UPGRADE
      case HTTP1_CLIENT_S_CLOSED:
        return HTTP1_CLOSED
      default:
        return HTTP1_ERROR
    }
  }
}
