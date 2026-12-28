// WP53 H1.1, Row 17: the pointer is written once, by `this.file = g(...)` as a
// statement at the top of the constructor. An assignment whose value is used would
// hand the pointer to a second name, and no assignment is a value (WP110 S2).
declare function fopen(path: string, mode: string): CPtr | null
declare function fclose(p: CPtr): i32
declare function fgetc(p: CPtr): i32
class File {
  readonly file: CPtr | null
  constructor(path: string) {
    const q = (this.file = fopen(path, "r"))
  }
  [Symbol.dispose](): void {
    const p = this.file
    if (p !== null) {
      fclose(p)
    }
  }
}

export const main = (): i32 => 0
