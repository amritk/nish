// Not named on the command line. Each export here is one a header would
// declare, or refuse, for a named file, and no export of `main.ts` names any.
import { Cell, cell_open, cell_read, cell_close } from "./sys"

declare class Packet {
  tag: i32
  size: i32
}

export const packetOf = (tag: i32): Packet => {
  const p = new Packet()
  p.tag = tag
  p.size = tag * 2
  return p
}

export const sizeOf = (p: Packet): i32 => p.size

export class Lease {
  readonly cell: Cell | null

  constructor(n: i32) {
    this.cell = cell_open(n)
  }

  depth(): i32 {
    const c = this.cell
    return c === null ? 0 : cell_read(c)
  }

  /** Never called, so it has no instantiation a header could declare. */
  pick<T>(a: T): T {
    return a
  }

  [Symbol.dispose](): void {
    const c = this.cell
    if (c !== null) {
      cell_close(c)
    }
  }
}

/** Never called either. */
export const first = <T>(a: T, b: T): T => a

/** Never built. */
export class Crate<T> {
  item: T

  constructor(item: T) {
    this.item = item
  }
}
