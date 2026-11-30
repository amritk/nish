// WP53 H1.1, Row 31, narrowed by WP89 S5b: in the constructor, once written,
// the pointer is read as in a method, passed straight to a `declare function`
// or bound to a `const`, never as a value of its own.
declare function fopen(path: string, mode: string): CPtr | null
declare function fclose(p: CPtr): i32
declare function fgetc(p: CPtr): i32
class File {
  readonly file: CPtr | null
  readonly open: boolean
  constructor(path: string) {
    this.file = fopen(path, "r")
    this.open = this.file !== null
  }
  [Symbol.dispose](): void {
    const p = this.file
    if (p !== null) {
      fclose(p)
    }
  }
}

export const main = (): i32 => 0
