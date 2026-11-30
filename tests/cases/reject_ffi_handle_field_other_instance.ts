// WP53 H1.1, Row 16a, narrowed by WP89 S5b: another instance lent to a method
// lends its pointer only straight to a `declare function` or to a `const`,
// never as a value of its own.
declare function fopen(path: string, mode: string): CPtr | null
declare function fclose(p: CPtr): i32
declare function fgetc(p: CPtr): i32
class File {
  readonly file: CPtr | null
  constructor(path: string) {
    this.file = fopen(path, "r")
  }
  same(other: File): boolean {
    return other.file === null
  }
  [Symbol.dispose](): void {
    const p = this.file
    if (p !== null) {
      fclose(p)
    }
  }
}

export const main = (): i32 => 0
