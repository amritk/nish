interface ByValue {
  size: i32
}

const grown = (from: ByValue): ByValue => ({ size: from.size + 1 })

export const grownFrom = (size: i32): i32 => grown({ size }).size
