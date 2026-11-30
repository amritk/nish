// WP53 H1.1, Row 31, narrowed by WP89 S5b: in the constructor, once written,
// the pointer is read as in a method, passed straight to a `declare function`
// or bound to a `const`; a Nish function could keep it.
declare function fopen(path: string, mode: string): CPtr | null
declare function fclose(p: CPtr): i32
declare function fgetc(p: CPtr): i32
const keep = (p: CPtr | null): i32 => 0

class File {
  readonly file: CPtr | null
  constructor(path: string) {
    this.file = fopen(path, "r")
    keep(this.file)
  }
  [Symbol.dispose](): void {
    const p = this.file
    if (p !== null) {
      fclose(p)
    }
  }
}

export const main = (): i32 => 0
