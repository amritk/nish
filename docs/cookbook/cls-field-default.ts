class RoundOptions {
  increment?: f64 = 1
  smallestUnit: string = ""
  roundingMode?: string = "halfExpand"
}

const byHour = (): RoundOptions => ({ smallestUnit: "hour" })
