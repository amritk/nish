class RoundOptions {
  increment?: f64 = 1
  smallestUnit: string = ""
  roundingMode?: string = "halfExpand"
}

const byHour = (): RoundOptions => ({ smallestUnit: "hour" })

// `!` asserts what the checker already knows, so the read emits a plain load.
const step = (o: RoundOptions): f64 => o.increment!
