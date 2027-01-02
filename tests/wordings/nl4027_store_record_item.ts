// `ListSignal` of an interface does not compile in any program, so the store's own field says so.
import { ListSignal, Rt } from "nish/signals"

export interface Row {
  readonly id: i32
}

export class Table {
  readonly rows: ListSignal<Row>

  constructor(rt: Rt) {
    this.rows = new ListSignal<Row>(rt)
  }
}
