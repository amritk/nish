// WP99 S18: names that mean something to C++, to the C++ library's macros or
// to the header itself. host.cpp only has to compile and call them.

declare class Raw {}
declare function raw_open(): Raw | null
declare function raw_close(r: Raw): void

/** Its methods have a C++ keyword's name, its own, and the wrapper's members'. */
export class Box {
  readonly raw: Raw | null
  readonly n: i32
  constructor(n: i32) {
    this.raw = raw_open()
    this.n = n
  }
  delete(): i32 {
    return this.n
  }
  get(): i32 {
    return this.n + 1
  }
  get_(): i32 {
    return this.n + 2
  }
  release(): i32 {
    return this.n + 3
  }
  Box(): i32 {
    return this.n + 4
  }
  [Symbol.dispose](): void {
    const raw = this.raw
    if (raw !== null) {
      raw_close(raw)
    }
  }
}

/** A typedef of <stddef.h>. */
export class size_t {
  readonly raw: Raw | null
  constructor() {
    this.raw = raw_open()
  }
  [Symbol.dispose](): void {
    const raw = this.raw
    if (raw !== null) {
      raw_close(raw)
    }
  }
}

export const makeBox = (n: i32): Box => new Box(n)
export const makeSize = (): size_t => new size_t()

// C++ keywords, one of them as recent as C++20.
export const template = (n: i32): i32 => n
export const concept = (n: i32): i32 => n
export const co_await = (class_: i32, namespace: i32): i32 => class_ + namespace

// Parameters named as a macro, as the header's own names and as the function.
export const parameters = (EOF: i32, stdin: string, nish: i32, std: i32, parameters: i32): i32 =>
  EOF + stdin.length + nish + std + parameters
// Parameters named as the type an array's elements have in the wrapper.
export const widths = (uint8_t: boolean, double: f64, bytes: u8[], cells: readonly i32[]): u8[] => bytes
export const heights = (int32_t: boolean, cells: readonly i32[]): i32 => cells.length
// Not the C library's, though its wide-character functions start the same way.
export const wcsIndexOf = (n: i32): i32 => n
export const box = (Box: Box, box: i32): i32 => Box.n + box

// The header's own helpers, with arguments of the types they take: an
// unqualified call in a wrapper would find these.
export const str = (s: string): string => s
export const text = (s: string | null): string | null => s
export const array = (items: i32[]): i32[] => items
export const view = (items: i32[] | null): i32[] | null => items
export const panic = (message: string): Result<string, string> => Err(message)
