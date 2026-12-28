// Module storage lent to a callee that only searches it: `includes` answers a
// boolean, so nothing of the array escapes.
const BUF = new Int32Array(3)

const holds = (a: Int32Array, x: i32): boolean => a.includes(x)

export const main = (): void => {
  BUF[1] = 7
  console.log(`${holds(BUF, 7)} ${holds(BUF, 8)}`)
}
