class Row {
  scale: f64

  constructor(scale: f64) {
    this.scale = scale
  }
}

/** Exported, so a module with a `Row` of its own can decode this one's. */
export class Sheet {
  rows: Row[] = []

  size(): i32 {
    return toI32(this.rows.length)
  }
}
