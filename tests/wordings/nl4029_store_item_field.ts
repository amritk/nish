// An item reaches the page as a plain object of scalars and strings.
import { ListSignal, Rt } from "nish/signals"

class Row {
  readonly id: i32
  readonly tags: string[]

  constructor(id: i32) {
    this.id = id
    this.tags = []
  }
}

export class Table {
  readonly rows: ListSignal<Row>

  constructor(rt: Rt) {
    this.rows = new ListSignal<Row>(rt)
  }

  add(id: i32): void {
    this.rows.push(new Row(id))
  }
}
