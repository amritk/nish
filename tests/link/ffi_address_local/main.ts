// WP99 S25: a local that keeps an array's address is a `CPtr`, not a
// `CAddress`: the local is a value, and C's array is not.
declare const table: CAddress

export const main = (): i32 => {
  const held: CAddress = table
  return held === table ? 0 : 1
}
