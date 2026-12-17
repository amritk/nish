// WP66 S6: a panic in a callback never unwinds into C. `visit` reads past its
// array on C's third call, and the program exits 1 with the bounds panic;
// C's loop never sees the call return.
declare function cb_each(n: i32, f: (i: i32) => void): void

const values: i32[] = [10, 20]

function visit(i: i32): void {
  console.log(`value ${values[i]}`)
}

export const main = (): i32 => {
  cb_each(3, visit)
  console.log("unreachable: the panic unwound")
  return 0
}
