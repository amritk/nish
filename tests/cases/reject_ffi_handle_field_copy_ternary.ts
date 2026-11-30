// WP53 H1.1, Row 17: the pointer is written once, by `this.file = g(...)` as a
// statement at the top of the constructor, or a conditional whose arms are
// such calls or `null` (WP89 S5b); an arm that is a parameter copies a
// pointer the caller may own.
declare function fopen(path: string, mode: string): CPtr | null
declare function fclose(p: CPtr): i32
declare function fgetc(p: CPtr): i32
class File {
  readonly file: CPtr | null
  constructor(path: string, given: CPtr | null) {
    this.file = path !== "" ? fopen(path, "r") : given
  }
  [Symbol.dispose](): void {
    const p = this.file
    if (p !== null) {
      fclose(p)
    }
  }
}

export const main = (): i32 => 0
