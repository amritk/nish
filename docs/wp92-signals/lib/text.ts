// A growable UTF-8 buffer a string computed writes into, in place of answering
// a new string on every run. Rewriting the same bytes is not a change.

const LIMIT: i32 = 1000000000

export class TextBuf {
  bytes: u8[]
  length: i32 = 0
  at: i32 = 0
  same: boolean = true

  constructor() {
    this.bytes = new Array<u8>(16)
  }

  /** Starts a rewrite. */
  begin(): void {
    this.at = 0
    this.same = true
  }

  /** Ends a rewrite, and answers whether the text differs from the one before. */
  end(): boolean {
    const changed = !this.same || this.at !== this.length
    this.length = this.at
    return changed
  }

  put(c: u8): void {
    const i = this.at
    if (i >= this.bytes.length) {
      this.grow()
    }
    if (i >= 0 && i < this.bytes.length) {
      if (this.bytes[i] !== c) {
        this.same = false
        this.bytes[i] = c
      }
      if (i < LIMIT) {
        this.at = i + 1
      }
    }
  }

  grow(): void {
    const old = this.bytes
    const n = old.length
    if (n > 0 && n < LIMIT) {
      const doubled = n * 2
      if (doubled >= 0) {
        const next = new Array<u8>(doubled)
        for (let i = 0; i < n && i < next.length && i < old.length; i = i + 1) {
          next[i] = old[i]
        }
        this.bytes = next
      }
    }
  }

  /** Appends an ASCII string. S2's version encodes the rest as UTF-8. */
  str(s: string): void {
    for (let i = 0; i < s.length; i = i + 1) {
      this.put(toU8(s.charCodeAt(i)))
    }
  }

  i32(n: i32): void {
    if (n < 0) {
      this.put(45)
    }
    const wide = toI64(n)
    const v: i64 = wide < 0 ? -wide : wide
    let p: i64 = 1000000000
    while (p > 1 && v / p === toI64(0)) {
      p = p / 10
    }
    while (p > 0) {
      this.put(toU8(toI64(48) + (v / p) % 10))
      p = p / 10
    }
  }

  /** Appends another buffer. */
  text(t: TextBuf): void {
    const n = t.length
    for (let i = 0; i < n && i < t.bytes.length; i = i + 1) {
      this.put(t.bytes[i])
    }
  }

  byte(i: i32): u8 {
    return i >= 0 && i < this.bytes.length ? this.bytes[i] : 0
  }

  // Writes one byte, and records whether it differs from the one there.
  poke(i: i32, c: u8): void {
    if (i >= 0 && i < this.bytes.length && this.bytes[i] !== c) {
      this.bytes[i] = c
      this.same = false
    }
  }

  // Moves `n` bytes, last first when they move up, so no byte is read after it is written over.
  shift(from: i32, to: i32, n: i32, backward: boolean): void {
    if (from < 0 || from > LIMIT || to < 0 || to > LIMIT || n < 0 || n > LIMIT) {
      return
    }
    for (let k = 0; k < n && k < LIMIT; k = k + 1) {
      const i = backward ? n - 1 - k : k
      if (i >= 0 && i < LIMIT) {
        this.poke(to + i, this.byte(from + i))
      }
    }
  }

  /**
   * Replaces the bytes `from` up to `to` by `s`, in place. `false` when the
   * range is not inside the text; `same` then says nothing.
   */
  splice(from: i32, to: i32, s: string): boolean {
    const n = this.length
    const added = s.length
    if (from < 0 || to < from || n < to || from > LIMIT || to < 0 || to > LIMIT || n < 0 || n > LIMIT || added > LIMIT) {
      return false
    }
    const tail = from + added
    const rest = n - to
    if (tail < 0 || tail > LIMIT || rest < 0 || rest > LIMIT) {
      return false
    }
    const length = tail + rest
    if (length > LIMIT) {
      return false
    }
    while (this.bytes.length < length) {
      this.grow()
    }
    this.same = length === n
    if (tail > to) {
      this.shift(to, tail, rest, true)
    } else if (tail < to) {
      this.shift(to, tail, rest, false)
    }
    for (let k = 0; k < added && k < s.length; k = k + 1) {
      if (k < LIMIT) {
        this.poke(from + k, toU8(s.charCodeAt(k)))
      }
    }
    this.length = length
    return true
  }

  /** The bytes as a new string: the one method here that makes strings. */
  toStr(): string {
    const parts: string[] = []
    for (let i = 0; i < this.length && i < this.bytes.length; i = i + 1) {
      parts.push(String.fromCharCode(toI32(this.bytes[i])))
    }
    return parts.join('')
  }

  /** Gives the bytes to a new buffer and leaves this one empty. */
  moveOut(): TextBuf {
    const next = new TextBuf()
    const mine = this.bytes
    this.bytes = next.bytes
    next.bytes = mine
    this.length = 0
    return next
  }
}
