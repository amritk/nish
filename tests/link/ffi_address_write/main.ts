// WP99 S25: C has no assignment to an array, so there is none to its address.
declare const table: CAddress

export const main = (): i32 => {
  table = table
  return 0
}
