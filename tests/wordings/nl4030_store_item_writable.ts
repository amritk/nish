// The stamp of an item moves when the list replaces it, not when a field is written.
import { ListSignal, Rt } from "nish/signals"

class Row {
  readonly id: i32
  done: boolean

  constructor(id: i32) {
    this.id = id
    this.done = false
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
