// WP66 S6: an arrow passed as a C callback that reads a local of the function
// around it is refused for the capture: a C function pointer has no environment.
declare function cb_each(n: i32, f: (i: i32) => void): void

export const main = (): i32 => {
  const base = 7
  cb_each(3, (i: i32): void => {
    const x = i + base
  })
  return 0
}
