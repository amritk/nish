// WP99 S15: the header closes a `File` with `File_free`, so a C function this
// module calls may not have that name.
declare function file_open(): CPtr
declare function File_free(p: CPtr): void

export class File {
  readonly p: CPtr
  constructor() {
    this.p = file_open()
  }
  [Symbol.dispose](): void {
    File_free(this.p)
  }
}

export const openFile = (): File => new File()
export const main = (): i32 => 0
