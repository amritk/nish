import { Compact } from "nish:compact"

// The command names only `main.ts`, so the refusal of `Cell` is the class's
// own (NL4021), and it is reported in this file though `main.ts` lists the
// class too. That file is shorter than the position reported here, so a report
// against its source reads past its end.
export class Cell implements Compact {
  value: i32
  next: Cell | null

  constructor(value: i32, next: Cell | null) {
    this.value = value
    this.next = next
  }
}

export const push = (value: i32, next: Cell | null): Cell => new Cell(value, next)
