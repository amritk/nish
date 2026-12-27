/**
 * `nish/net/sse` — server-sent events: a `text/event-stream` body read event
 * by event, as the WHATWG HTML standard's "Interpreting an event stream" says
 * (https://html.spec.whatwg.org/multipage/server-sent-events.html). It does no
 * I/O: the program reads the body, from `HttpBodyReader.read` or anywhere
 * else, and gives the bytes to an `SseParser` as they arrive, in pieces of
 * any size.
 *
 *     import { SSE_EVENT, SseLimits, SseParser } from "nish/net/sse";
 *
 *     const events = new SseParser(new SseLimits());
 *     let n = res.body.read(buf, 0, toI32(buf.length));
 *     while (n > 0) {
 *       let off: i32 = 0;
 *       while (off >= 0 && off < n) {
 *         const next = toI64(off) + toI64(events.feed(buf, off, n - off));
 *         off = next < toI64(n) ? toI32(next) : n;
 *         const got = events.next();
 *         if (got === SSE_EVENT) {
 *           // events.buffer()[events.dataStart .. events.dataStart + events.dataLength)
 *         } else if (got < 0) {
 *           // SSE_ERR_LINE_TOO_LONG or SSE_ERR_EVENT_TOO_LARGE: stop reading
 *           return 1;
 *         }
 *       }
 *       n = res.body.read(buf, 0, toI32(buf.length));
 *     }
 *
 * **The format.** One UTF-8 byte order mark at the start is skipped. A line
 * ends at CR, LF or CR LF. A line that starts with `:` is a comment. Any other
 * line is a field: the name runs to the first `:`, or to the end of the line
 * when there is none, and one space after the `:` is not part of the value.
 *
 * - `data` lines are joined with LF;
 * - `event` names the event's type, the last one given counting;
 * - `id` sets the last event id, unless its value holds a NUL;
 * - `retry` sets the reconnection time when its value is ASCII digits alone,
 *   and one past 2^31 - 1 is ignored as a value that is not digits is;
 * - any other field is ignored.
 *
 * An empty line ends the event. One with no `data` line is not dispatched,
 * though the `id` and `retry` it gave count; one empty `data` line is an event
 * with no bytes of data. An event the stream ends in the middle of is dropped.
 *
 * **What it refuses.** A line longer than `maxLineBytes`
 * (`SSE_ERR_LINE_TOO_LONG`), and an event whose data and type together pass
 * `maxEventBytes` (`SSE_ERR_EVENT_TOO_LARGE`). Once refused, `next` answers
 * that code from then on and `feed` takes nothing.
 *
 * **What it costs.** The constructor allocates one buffer of `maxEventBytes`
 * plus the longest type, and three of `maxLineBytes` for the id. After that only
 * `lastEventId` allocates: a string when it answers an id, nothing on null.
 *
 * **What it does not do.** The bytes are answered as they were sent: a
 * sequence that is not UTF-8 is not replaced with U+FFFD, as a browser would.
 * It does not check the response's status or `Content-Type`, and it does not
 * reconnect: the caller waits `retry` milliseconds and asks again with a
 * `Last-Event-ID` field, with a new parser for the new stream.
 */

import { tryCopyBytes } from "nish/bytes"

/** `next`: no whole event is waiting. Give `feed` the bytes that follow. */
export const SSE_NEED_MORE: i32 = 0
/** `next`: an event was read, and the range fields say where it sits in `buffer()`. */
export const SSE_EVENT: i32 = 1
/** `next`: a line is longer than `SseLimits.maxLineBytes`. The stream is refused. */
export const SSE_ERR_LINE_TOO_LONG: i32 = -1
/** `next`: an event's data and type together pass `SseLimits.maxEventBytes`. The stream is refused. */
export const SSE_ERR_EVENT_TOO_LARGE: i32 = -2

/** The most either limit may be, so that no sum of the two leaves an `i32`. */
const SSE_LIMIT_MAX: i32 = 536870912

const SSE_LF: u8 = 10
const SSE_CR: u8 = 13
const SSE_SPACE: u8 = 32
const SSE_ZERO: u8 = 48
const SSE_NINE: u8 = 57
const SSE_COLON: u8 = 58

// A field name is packed big-endian into a `u64` behind a leading 1, so that
// names of different lengths never compare equal and no name is stored.
const SSE_NAME_EMPTY: u64 = 1
const SSE_NAME_ID: u64 = 0x16964
const SSE_NAME_DATA: u64 = 0x164617461
const SSE_NAME_EVENT: u64 = 0x16576656e74
const SSE_NAME_RETRY: u64 = 0x17265747279
/** A packed name of five bytes or more is at least this; none that long can grow into a known one. */
const SSE_NAME_FULL: u64 = 0x10000000000

// What the bytes of the line being read are for.
const SSE_IN_BOM: i32 = 0
const SSE_IN_NAME: i32 = 1
const SSE_IN_IGNORED: i32 = 2
const SSE_IN_DATA: i32 = 3
const SSE_IN_EVENT: i32 = 4
const SSE_IN_ID: i32 = 5
const SSE_IN_RETRY: i32 = 6

/** A limit as the parser uses it: 0 for one below 0, and at most `SSE_LIMIT_MAX`. */
const clampLimit = (n: i32): i32 => Math.max(Math.min(n, SSE_LIMIT_MAX), 0)

/** `n` zero bytes, none when `n` is below 1. */
const zeros = (n: i32): u8[] => {
  if (n <= 0) {
    return []
  }
  return new Array<u8>(n)
}

/**
 * `a + b` for two lengths. Every caller's sum is inside an array, or at most
 * twice `SSE_LIMIT_MAX`; one that were not would stop at 2^31 - 1, which no
 * length test passes.
 */
const plus = (a: i32, b: i32): i32 => {
  const sum: i64 = toI64(a) + toI64(b)
  return sum > 2147483647 ? 2147483647 : toI32(sum)
}

/** How many bytes lie in `[from .. to)`: 0 when `to` is not after `from`. */
const span = (from: i32, to: i32): i32 => (from >= 0 && to > from ? to - from : 0)

/** Whether `b` ends a line. */
const endsLine = (b: u8): boolean => b === SSE_LF || b === SSE_CR

/**
 * How much of a stream an `SseParser` holds before it refuses. A limit below
 * 0 is read as 0, and one above 2^29 as 2^29.
 */
export class SseLimits {
  /** The most bytes one line may have, its ending and the byte order mark not counted. */
  maxLineBytes: i32 = 65536
  /**
   * The most bytes one event may hold: its data, with the LFs that join its
   * lines, and its type. The parser's buffer is this large from the start.
   */
  maxEventBytes: i32 = 1048576
}

/**
 * One event stream, read from bytes given in pieces of any size. The module's
 * comment shows the loop. A parser reads one stream: a reconnection starts a
 * new one.
 */
export class SseParser {
  // Widest first, so that no padding falls between them.

  /** @internal The event being read: its data from 0, its type from `maxEvent`. */
  held: u8[]
  /** @internal The value of the `id` line being read. */
  idLine: u8[]
  /** @internal The id the next empty line makes the last event id. */
  idNext: u8[]
  /** @internal The last event id. */
  idLast: u8[]
  /** @internal The line's field name so far, packed. */
  name: u64

  /** Where the event's type starts in `buffer()`, after `next` answered `SSE_EVENT`. */
  eventStart: i32 = 0
  /** How many bytes the event's type has; 0 stands for `message`, the type of an event that names none. */
  eventLength: i32 = 0
  /** Where the event's data starts in `buffer()`, after `next` answered `SSE_EVENT`. */
  dataStart: i32 = 0
  /** How many bytes the event's data has, its lines joined with LF. */
  dataLength: i32 = 0
  /** The reconnection time in milliseconds the stream last gave, or -1 while it has given none. */
  retry: i32 = -1

  /** @internal The most bytes a line may have. */
  maxLine: i32
  /** @internal The most bytes an event's data and type may have together. */
  maxEvent: i32
  /** @internal How many bytes of data `held` has. */
  dataHeld: i32 = 0
  /** @internal How many bytes of type `held` has. */
  typeHeld: i32 = 0
  /** @internal How many bytes `idLine` has. */
  idLineLength: i32 = 0
  /** @internal How many bytes `idNext` has. */
  idNextLength: i32 = 0
  /** @internal How many bytes `idLast` has: -1 before the stream gives an id. */
  idLastLength: i32 = -1
  /** @internal The value of the `retry` line being read: -1 before its first digit. */
  retryLine: i32 = -1
  /** @internal What the line's next byte is for, an `SSE_IN_*`. */
  state: i32
  /** @internal How many bytes the line has so far. */
  lineLength: i32 = 0
  /** @internal The code the stream was refused with, or 0. */
  refused: i32 = 0
  /** @internal Whether the event being read has had a `data` line. */
  hasData: boolean = false
  /** @internal Whether the `id` line being read holds a NUL. */
  idRefused: boolean = false
  /** @internal Whether `idNext` was set since the last empty line. */
  idChanged: boolean = false
  /** @internal Whether the `retry` line being read has a value to ignore. */
  retryRefused: boolean = false
  /** @internal Whether the next byte is the first after the `:`, where one space is dropped. */
  afterColon: boolean = false
  /** @internal Whether the last byte taken was a CR, whose LF belongs to it. */
  afterCr: boolean = false
  /** @internal Whether a whole event waits for `next`. */
  waiting: boolean = false
  /** @internal Whether `end` was called. */
  ended: boolean = false

  /**
   * A parser at the start of a stream.
   *
   * @param limits How long a line and an event may be. They are read here
   *   once: a later change to `limits` changes nothing.
   */
  constructor(limits: SseLimits) {
    const line: i32 = clampLimit(limits.maxLineBytes)
    const event: i32 = clampLimit(limits.maxEventBytes)
    this.maxLine = line
    this.maxEvent = event
    this.held = zeros(plus(event, Math.min(line, event)))
    this.idLine = zeros(line)
    this.idNext = zeros(line)
    this.idLast = zeros(line)
    this.state = SSE_IN_BOM
    this.name = SSE_NAME_EMPTY
  }

  /**
   * Reads bytes of the stream, up to the end of the next event. The bytes are
   * read before it returns, so the caller may reuse `buf`.
   *
   * @param buf The array that holds the bytes.
   * @param off Where in `buf` they start.
   * @param len How many there are.
   * @returns How many bytes were taken. Fewer than `len` means that an event
   *   is waiting or the stream was refused: call `next`, and offer the rest
   *   again after an event. It is 0 while an event waits, once the stream is
   *   refused, after `end`, and for a window that is not inside `buf`.
   */
  feed(buf: readonly u8[], off: i32, len: i32): i32 {
    const size: i32 = toI32(buf.length)
    if (off < 0 || len < 0 || len > size - off || this.waiting || this.refused !== 0 || this.ended) {
      return 0
    }
    const end: i32 = plus(off, len)
    let at: i32 = off
    while (at >= 0 && at < end && at < toI32(buf.length)) {
      const b: u8 = buf[at]
      if (this.afterCr) {
        this.afterCr = false
        if (b === SSE_LF) {
          at += 1
          continue
        }
      }
      if (this.state === SSE_IN_BOM) {
        if (this.takeMark(b)) {
          at += 1
          continue
        }
        if (this.refused !== 0) {
          break
        }
      }
      if (endsLine(b)) {
        if (!this.endLine()) {
          break
        }
        this.afterCr = b === SSE_CR
        at += 1
        if (this.waiting) {
          break
        }
        continue
      }
      if (this.lineLength >= this.maxLine) {
        this.refused = SSE_ERR_LINE_TOO_LONG
        break
      }
      const room: i32 = span(this.lineLength, this.maxLine)
      const took: i32 =
        this.state === SSE_IN_NAME
          ? this.takeNameByte(b)
          : this.takeValue(buf, at, Math.min(end, plus(at, room)))
      this.lineLength = plus(this.lineLength, took)
      at = plus(at, took)
      if (this.refused !== 0) {
        break
      }
    }
    return span(off, at)
  }

  /**
   * Answers the event `feed` read, once.
   *
   * @returns `SSE_EVENT`, with the range fields set, which hold until the next
   *   call of `feed` or `next`; `SSE_NEED_MORE`; or the `SSE_ERR` code the
   *   stream was refused with, at every call from then on. The range fields
   *   are all 0 after an answer that is not `SSE_EVENT`.
   */
  next(): i32 {
    if (this.waiting) {
      this.waiting = false
      this.eventStart = this.maxEvent
      this.eventLength = this.typeHeld
      this.dataStart = 0
      this.dataLength = this.dataHeld
      this.dropEvent()
      return SSE_EVENT
    }
    this.eventStart = 0
    this.eventLength = 0
    this.dataStart = 0
    this.dataLength = 0
    return this.refused
  }

  /**
   * The bytes the range fields point into.
   *
   * @returns The parser's own buffer, whose event is overwritten by the next
   *   call of `feed`: copy out what has to outlive it.
   */
  buffer(): readonly u8[] {
    return this.held
  }

  /**
   * The last event id: the value of the last `id` line, which an event that
   * names none leaves as it was. It is what a reconnection sends as
   * `Last-Event-ID`, and it never holds a CR, LF or NUL. A call that answers
   * an id builds the string, and one that answers `null` builds none.
   *
   * @returns The id as of the last event `feed` read to its end, `""` once an
   *   empty `id` has cleared it, or `null` while the stream has given none: a
   *   reconnection then sends the id it had before this stream.
   */
  lastEventId(): string | null {
    const { idLast: id, idLastLength: n } = this
    if (n < 0 || n > toI32(id.length)) {
      return null
    }
    return String.fromBytes(id, 0, n)
  }

  /**
   * Says that the body has ended. An event whose empty line has not come is
   * dropped with the `id` it named, one that waits for `next` is kept, and
   * `feed` takes nothing more.
   *
   * @returns `SSE_NEED_MORE`, or the `SSE_ERR` code the stream was refused
   *   with.
   */
  end(): i32 {
    this.ended = true
    return this.refused
  }

  /**
   * Takes a byte of the byte order mark, `EF BB BF`. When `b` is not the
   * mark's next byte, the bytes held so far are the start of the first line,
   * and `b` is still to be read.
   */
  private takeMark(b: u8): boolean {
    const n: i32 = this.lineLength
    if ((n === 0 && b === 0xef) || (n === 1 && b === 0xbb) || (n === 2 && b === 0xbf)) {
      if (n === 2) {
        this.startLine()
      } else {
        this.lineLength = n === 0 ? 1 : 2
      }
      return true
    }
    // No field's name starts with EF.
    this.state = n === 0 ? SSE_IN_NAME : SSE_IN_IGNORED
    if (n > this.maxLine) {
      this.refused = SSE_ERR_LINE_TOO_LONG
    }
    return false
  }

  /** Takes one byte of a field's name, or the `:` after it, and answers how many it took: 0 when it refused the stream. */
  private takeNameByte(b: u8): i32 {
    if (b === SSE_COLON) {
      if (!this.openField()) {
        return 0
      }
      this.afterColon = true
    } else if (this.name >= SSE_NAME_FULL) {
      this.state = SSE_IN_IGNORED
    } else {
      this.name = (this.name << 8) | toU64(b)
    }
    return 1
  }

  /** Starts the value of the field `name` names; false when joining another `data` line refused the stream. */
  private openField(): boolean {
    const name: u64 = this.name
    if (name === SSE_NAME_DATA) {
      if (this.hasData) {
        const { dataHeld: at, held } = this
        if (at < 0 || at >= toI32(held.length) || plus(at, this.typeHeld) >= this.maxEvent) {
          this.refused = SSE_ERR_EVENT_TOO_LARGE
          return false
        }
        held[at] = SSE_LF
        this.dataHeld = at + 1
      }
      this.hasData = true
      this.state = SSE_IN_DATA
    } else if (name === SSE_NAME_EVENT) {
      this.typeHeld = 0
      this.state = SSE_IN_EVENT
    } else if (name === SSE_NAME_ID) {
      this.idLineLength = 0
      this.idRefused = false
      this.state = SSE_IN_ID
    } else if (name === SSE_NAME_RETRY) {
      this.retryLine = -1
      this.retryRefused = false
      this.state = SSE_IN_RETRY
    } else {
      this.state = SSE_IN_IGNORED
    }
    return true
  }

  /**
   * Takes the value bytes in `buf[from .. end)`, up to the line's end, and
   * answers how many it took.
   */
  private takeValue(buf: readonly u8[], from: i32, end: i32): i32 {
    let at: i32 = from
    if (this.afterColon) {
      this.afterColon = false
      if (at >= 0 && at < toI32(buf.length) && buf[at] === SSE_SPACE) {
        return 1
      }
    }
    while (at >= 0 && at < end && at < toI32(buf.length) && !endsLine(buf[at])) {
      at += 1
    }
    const n: i32 = span(from, at)
    if (this.state === SSE_IN_DATA) {
      const took: i32 = this.hold(buf, from, n, this.dataHeld)
      this.dataHeld = plus(this.dataHeld, took)
      return took
    }
    if (this.state === SSE_IN_EVENT) {
      const took: i32 = this.hold(buf, from, n, plus(this.maxEvent, this.typeHeld))
      this.typeHeld = plus(this.typeHeld, took)
      return took
    }
    if (this.state === SSE_IN_ID) {
      this.takeId(buf, from, at)
    } else if (this.state === SSE_IN_RETRY) {
      this.takeRetry(buf, from, at)
    }
    return n
  }

  /**
   * Copies `buf[from .. from + n)` to `held` at `to`, as much of it as the
   * event may still grow by, and answers how much that was. Less than `n`
   * refuses the stream.
   */
  private hold(buf: readonly u8[], from: i32, n: i32, to: i32): i32 {
    const room: i32 = span(plus(this.dataHeld, this.typeHeld), this.maxEvent)
    const take: i32 = Math.min(n, room)
    if (take < n) {
      this.refused = SSE_ERR_EVENT_TOO_LARGE
    }
    if (!tryCopyBytes(this.held, to, buf, from, take)) {
      this.refused = SSE_ERR_EVENT_TOO_LARGE
      return 0
    }
    return take
  }

  /** Reads `buf[from .. end)`, more bytes of an `id` line's value. */
  private takeId(buf: readonly u8[], from: i32, end: i32): void {
    for (let at: i32 = from; at < end; at++) {
      if (at >= 0 && at < toI32(buf.length) && buf[at] === 0) {
        this.idRefused = true
      }
    }
    const n: i32 = span(from, end)
    // A line's bytes fit: `idLine` is as long as the longest line.
    if (tryCopyBytes(this.idLine, this.idLineLength, buf, from, n)) {
      this.idLineLength = plus(this.idLineLength, n)
    } else {
      this.idRefused = true
    }
  }

  /** Reads `buf[from .. end)`, more bytes of a `retry` line's value. */
  private takeRetry(buf: readonly u8[], from: i32, end: i32): void {
    for (let at: i32 = from; at < end; at++) {
      if (at < 0 || at >= toI32(buf.length) || buf[at] < SSE_ZERO || buf[at] > SSE_NINE) {
        this.retryRefused = true
        return
      }
      const before: i64 = this.retryLine < 0 ? 0 : toI64(this.retryLine)
      const value: i64 = before * 10 + toI64(buf[at] - SSE_ZERO)
      if (value > 2147483647) {
        this.retryRefused = true
        return
      }
      this.retryLine = toI32(value)
    }
  }

  /** Ends the line at its CR or LF; false when that refused the stream. */
  private endLine(): boolean {
    if (this.lineLength === 0) {
      this.endEvent()
    } else {
      // A line with no `:` is a field with an empty value.
      if (this.state === SSE_IN_NAME && !this.openField()) {
        return false
      }
      if (this.state === SSE_IN_ID && !this.idRefused) {
        const spare: u8[] = this.idNext
        this.idNext = this.idLine
        this.idNextLength = this.idLineLength
        this.idChanged = true
        this.idLine = spare
      } else if (this.state === SSE_IN_RETRY && !this.retryRefused && this.retryLine >= 0) {
        this.retry = this.retryLine
      }
    }
    this.startLine()
    return true
  }

  /** The state at the start of a line. */
  private startLine(): void {
    this.state = SSE_IN_NAME
    this.lineLength = 0
    this.name = SSE_NAME_EMPTY
    this.afterColon = false
  }

  /** An empty line: sets the last event id, and leaves the event for `next` when it has data. */
  private endEvent(): void {
    if (this.idChanged) {
      const spare: u8[] = this.idLast
      this.idLast = this.idNext
      this.idLastLength = this.idNextLength
      this.idNext = spare
      this.idChanged = false
    }
    if (this.hasData) {
      this.waiting = true
    } else {
      this.dropEvent()
    }
  }

  /** Forgets the data and type of the event being read. */
  private dropEvent(): void {
    this.dataHeld = 0
    this.typeHeld = 0
    this.hasData = false
  }
}
