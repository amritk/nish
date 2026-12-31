// A panic after a line of output: the line, the panic's words on stderr and
// the exit status.
export const main = (): i32 => {
  const xs: i32[] = [1, 2, 3]
  const at = process.argv.length + 5
  console.log("before")
  console.log(`${xs[at]}`)
  return 0
}
