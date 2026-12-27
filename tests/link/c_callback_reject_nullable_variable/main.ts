// WP99 S25: a nullable callback parameter takes a function's name or the
// literal `null`, never a variable: C has no entry for a function chosen at run
// time.
declare function cb_each(n: i32, f: ((i: i32) => void) | null): void

const show = (i: i32): void => {
  console.log(`${i}`)
}

export const main = (): i32 => {
  const chosen: ((i: i32) => void) | null = show
  cb_each(1, chosen)
  return 0
}
