/**
 * What the echo and its load generator agree on: the tick, the sizes of the
 * two datagrams, where each field lies in them, and how each prints what it
 * measured.
 *
 * An input is `INPUT_BYTES`: when the client sent it, then its id. An answer
 * is `ANSWER_BYTES`: the input's stamp, then how long the server held the
 * input for the tick, then the answer's kind. Both ends read one machine's
 * monotonic clock, so a client can take the wait for the tick out of its
 * round trip.
 */
import { fileClose, fileOpen, fileReadAt } from "nish:fs"
import { write } from "nish:io"

/** 64 Hz, in nanoseconds. */
export const TICK_NS: i64 = 15625000
/** The clients one tick answers together. */
export const GROUP: i32 = 16
export const INPUT_BYTES: i32 = 64
export const ANSWER_BYTES: i32 = 1000
/** An address as `nish:net` writes it. */
export const ADDRESS_BYTES: i32 = 18

/** Offsets: the send stamp opens both datagrams. */
export const AT_STAMP: i32 = 0
export const AT_CLIENT: i32 = 8
export const AT_HOLD: i32 = 8
export const AT_KIND: i32 = 16

/** An answer's kind: sent before the measured ticks, to a new input, or with no new input to answer. */
export const WARMING: u8 = 0
export const FRESH: u8 = 1
export const REPEAT: u8 = 2

/** The widest reading a histogram tells apart, in microseconds: 200 ms. */
const WIDEST_US: i32 = 200000
const NOTHING: i64 = 0

/** Writes `value` at `at`, eight bytes, lowest first. */
export const put64 = (buf: u8[], at: i32, value: i64): void => {
  let rest: i64 = value
  for (let k: i32 = 0; k < 8; k++) {
    buf[at + k] = toU8(rest & 255)
    rest = rest >> 8
  }
}

/** The value `put64` wrote at `at`. */
export const get64 = (buf: u8[], at: i32): i64 => {
  let value: i64 = 0
  for (let k: i32 = 7; k >= 0; k--) {
    value = (value << 8) | toI64(buf[at + k])
  }
  return value
}

/**
 * Readings counted by whole microsecond. It is printed rather than reduced to
 * a percentile, so the driver can add up several processes before it takes one.
 */
export class Histogram {
  counts: i32[]

  constructor() {
    this.counts = new Array<i32>(WIDEST_US + 1)
  }

  add(nanos: i64): void {
    const micros: i64 = nanos / 1000
    let at: i32 = 0
    if (micros > 0) {
      at = micros > toI64(WIDEST_US) ? WIDEST_US : toI32(micros)
    }
    this.counts[at] = this.counts[at] + 1
  }

  /** One line: `name`, then `micros:count` for every count above zero. */
  print(name: string): void {
    const parts: string[] = [name]
    for (let k: i32 = 0; k <= WIDEST_US; k++) {
      if (this.counts[k] > 0) {
        parts.push(`${k}:${this.counts[k]}`)
      }
    }
    write(`${parts.join(" ")}\n`)
  }
}

/**
 * The number after the first `label` in a `/proc` file, or -1 where there is
 * none. `/proc` reports every file as empty, which `readFileSync` believes, so
 * this reads through a handle.
 */
const procNumber = (path: string, label: string): i64 => {
  const file: i32 = fileOpen(path).unwrapOr(-1)
  if (file < 0) {
    return -1
  }
  const text: u8[] = new Array<u8>(4096)
  const length: i32 = fileReadAt(file, text, 0, 4096, 0).unwrapOr(0)
  if (fileClose(file).isErr()) {
    return -1
  }
  let matched: i32 = 0
  let value: i64 = -1
  for (let k: i32 = 0; k < length && k < 4096; k++) {
    const byte: i32 = toI32(text[k])
    if (matched < toI32(label.length)) {
      matched = byte === label.charCodeAt(matched) ? matched + 1 : 0
    } else if (byte >= 48 && byte <= 57) {
      value = (value < 0 ? NOTHING : value * 10) + toI64(byte - 48)
    } else if (value >= 0) {
      return value
    }
  }
  return value
}

/** The nanoseconds this process has spent on a CPU, or -1 where Linux does not say. */
export const cpuNanos = (): i64 => procNumber("/proc/self/schedstat", "")

/** The peak resident set in kB, or -1 where Linux does not say. */
export const peakKb = (): i64 => procNumber("/proc/self/status", "VmHWM:")
