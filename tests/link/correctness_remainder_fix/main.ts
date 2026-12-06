// NL2859 carries a `fix` in --json: `x % 2 === 1` on a signed integer is
// false for every negative odd `x`, and `x % 2 !== 0` is the test that holds
// for all of them. The literal may sit on either side. An unsigned value is
// never negative, so its remainder test is left alone.
const odd = (n: i32): boolean => 1 === n % 2

const even = (n: i64): boolean => n % 2 !== 1

const unsignedOdd = (u: u32): boolean => u % 2 === 1

export const main = (): void => {
  console.log(`${odd(-3)} ${even(toI64(-3))} ${unsignedOdd(toU32(3))}`)
}
