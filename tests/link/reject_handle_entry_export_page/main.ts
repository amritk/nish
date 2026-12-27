// WP89 S5a: a handle class is exported between Nish modules, never across the
// entry module's exports in a build a page loads, here one with `--emit-dts`
// and no wasm target: its JavaScript would take a `File` and never close it.
// A page links no C, so the class has no `declare function` to open or close
// with and is refused for that too; the refusal pinned here is the export's.
export class File {
  readonly p: CPtr | null
  constructor() {
    this.p = null
  }
  [Symbol.dispose](): void {}
}

export const main = (): i32 => {
  using f = new File()
  return 0
}
