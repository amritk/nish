// clang's `-ast-dump=json` file, read one top-level declaration at a time.
// `openssl/evp.h` includes most of OpenSSL and libc, so its dump is near
// 16 MiB while the declarations a module is made from are a small part of it.
// Reading the root's `inner` array element by element means only one
// declaration is in memory at once, and the size limit can be counted against
// the declarations the module binds.
//
// The bytes come from clang, but the header they describe may be hostile, so
// nothing here trusts them: a file that ends inside a value or whose root holds
// no `inner` array is `AST_BAD`, and both the file and each declaration have a
// limit. Whether one declaration is JSON is `cjson.ts`'s to say.

/** How many bytes one read of the dump asks for. */
const AST_CHUNK: i32 = 65536

/** `AstStream.next`: there is another declaration, in `element`. */
export const AST_ITEM: i32 = 0
/** `AstStream.next`: the dump ended where it should. */
const AST_END: i32 = 1
/** `AstStream.next`: the dump is not one JSON object with one `inner` array. */
export const AST_BAD: i32 = 2
/** `AstStream.next`: one declaration is past the limit given to `open`. */
export const AST_BIG: i32 = 3

/** Whether `c` is JSON's blank space. */
const isJsonBlank = (c: i32): boolean => c === 32 || c === 9 || c === 10 || c === 13

/** The top-level declarations of one dump file, in order. */
export class AstStream {
  /** The current declaration's bytes, in `[0, size)`; the rest is left from longer ones. */
  element: u8[]
  size: i32 = 0
  fd: i32 = -1
  /** The most bytes one declaration may hold. */
  limit: i64 = 0
  chunk: u8[]
  at: i32 = 0
  have: i32 = 0
  offset: i64 = 0
  /** Whether the root's `inner` array has been entered. */
  entered: boolean = false

  constructor() {
    this.element = []
    this.chunk = new Array<u8>(AST_CHUNK)
  }

  /** Opens the dump at `path`; false when it cannot be read. */
  open(path: string, limit: i64): boolean {
    const opened = fileOpen(path)
    if (opened.isErr()) {
      return false
    }
    this.fd = opened.value
    this.limit = limit
    this.at = 0
    this.have = 0
    this.offset = 0
    this.entered = false
    return true
  }

  close(): void {
    if (this.fd >= 0) {
      fileClose(this.fd).isOk()
      this.fd = -1
    }
  }

  /** The next byte, or -1 at the end (or where the file stops being readable). */
  byte(): i32 {
    if (this.at >= this.have) {
      const read = fileReadAt(this.fd, this.chunk, 0, toI32(this.chunk.length), this.offset)
      if (read.isErr() || read.value <= 0) {
        return -1
      }
      this.have = read.value
      this.at = 0
      this.offset += toI64(read.value)
    }
    const at = this.at
    if (at < 0 || at >= this.chunk.length) {
      return -1
    }
    this.at = at + 1
    return toI32(this.chunk[at])
  }

  /** The next byte that is not blank, or -1. */
  solid(): i32 {
    let c = this.byte()
    while (isJsonBlank(c)) {
      c = this.byte()
    }
    return c
  }

  /** Reads up to the `[` of the root's own array; false when there is none. */
  enter(): boolean {
    if (this.solid() !== 123) {
      return false
    }
    let depth = 1
    let quoted = false
    let c = this.byte()
    while (c >= 0 && depth > 0) {
      if (quoted) {
        if (c === 92) {
          this.byte()
        } else if (c === 34) {
          quoted = false
        }
      } else if (c === 34) {
        quoted = true
      } else if (c === 91 && depth === 1) {
        return true
      } else if (c === 123 || c === 91) {
        depth++
      } else if (c === 125 || c === 93) {
        depth--
      }
      c = this.byte()
    }
    return false
  }

  /** Moves to the next declaration: one of the `AST_` answers. */
  next(): i32 {
    const first = !this.entered
    if (first) {
      this.entered = true
      if (!this.enter()) {
        return AST_BAD
      }
    }
    let c = this.solid()
    if (c === 93) {
      // The array is the root's last member, and the root is the whole file.
      return this.solid() === 125 && this.solid() === -1 ? AST_END : AST_BAD
    }
    if (!first) {
      if (c !== 44) {
        return AST_BAD
      }
      c = this.solid()
    }
    return c === 123 ? this.fill() : AST_BAD
  }

  /** Copies one object, whose `{` was just read, into `element`. */
  fill(): i32 {
    this.size = 0
    this.put(123)
    let depth = 1
    let quoted = false
    while (depth > 0) {
      const c = this.byte()
      if (c < 0) {
        return AST_BAD
      }
      if (toI64(this.size) >= this.limit) {
        return AST_BIG
      }
      this.put(c)
      if (quoted) {
        if (c === 92) {
          const escaped = this.byte()
          if (escaped < 0) {
            return AST_BAD
          }
          this.put(escaped)
        } else if (c === 34) {
          quoted = false
        }
      } else if (c === 34) {
        quoted = true
      } else if (c === 123 || c === 91) {
        depth++
      } else if (c === 125 || c === 93) {
        depth--
      }
    }
    return AST_ITEM
  }

  put(c: i32): void {
    const at = this.size
    if (at >= 0 && at < this.element.length) {
      this.element[at] = toU8(c)
    } else {
      this.element.push(toU8(c))
    }
    this.size = at + 1
  }

  /**
   * Whether the declaration's first bytes hold `word`: its `id` and `kind`
   * come first, so this answers for a kind without parsing the rest.
   */
  startsNear(word: string): boolean {
    const end = Math.min(this.size, 256)
    for (let i = 0; i < end; i++) {
      let j = 0
      while (
        j < word.length &&
        i + j < end &&
        i + j >= 0 &&
        i + j < this.element.length &&
        toI32(this.element[i + j]) === toI32(word.charCodeAt(j))
      ) {
        j++
      }
      if (j === word.length) {
        return true
      }
    }
    return false
  }
}
