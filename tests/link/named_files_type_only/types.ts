// Not named on the command line. `main.ts` hands both types to a host, so the
// header describes them, and the function no host was offered is left out.
import { Cell, cell_open, cell_read, cell_close } from "./sys"

export interface Point {
  x: f64
  y: f64
}

/** A handle: what it holds is closed when its owner disposes it. */
export class Token {
  readonly cell: Cell | null

  constructor(n: i32) {
    this.cell = cell_open(n)
  }

  depth(): i32 {
    const c = this.cell
    return c === null ? 0 : cell_read(c)
  }

  [Symbol.dispose](): void {
    const c = this.cell
    if (c !== null) {
      cell_close(c)
    }
  }
}

export const shift = (p: Point): f64 => p.x - p.y
