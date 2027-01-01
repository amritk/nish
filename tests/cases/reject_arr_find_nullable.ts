// An element that may be `null` cannot be told from "none".
class C {
  x: i32 = 1
}

export const main = (): i32 => {
  const cs: (C | null)[] = [null]
  const c = cs.find((c) => c === null)
  return 0
}
