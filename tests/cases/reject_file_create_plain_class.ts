// Only `nish:fs`'s own handle may own a number: a class of the program's with an
// `i32` field and a `[Symbol.dispose]` holds no resource the compiler knows.
class Descriptor {
  fd: i32
  constructor(fd: i32) {
    this.fd = fd
  }
  [Symbol.dispose](): void {
    this.fd = -1
  }
}

export const main = (): i32 => {
  using held = new Descriptor(3)
  return held.fd
}
