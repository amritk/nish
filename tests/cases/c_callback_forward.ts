// A function parameter passed on to a `declare function`'s callback parameter.
// Each call of a forwarder is compiled for the function it names, so C is
// given that function's own C entry: one forwarder and two callees are two
// instantiations, each lending its own.
declare function cb_each(n: i32, f: (i: i32) => i32): i32
declare function cb_with_box(f: (box: CPtr | null) => i32): i32

const each = (n: i32, f: (i: i32) => i32): i32 => cb_each(n, f)

// Passed on twice before it reaches C, and in parentheses at the C call.
const eachTwice = (n: i32, f: (i: i32) => i32): i32 => each(n, f) + cb_each(n, (f))

// The forwarder also calls the parameter itself.
const eachAndOne = (n: i32, f: (i: i32) => i32): i32 => each(n, f) + f(100)

// A forwarder with a type parameter is one more key of the instantiation.
const eachOf = <T>(items: readonly T[], f: (i: i32) => i32): i32 => cb_each(items.length, f)

// A function only ever passed on to C may take a `CPtr`.
const withBox = (f: (box: CPtr | null) => i32): i32 => cb_with_box(f)

const same = <T>(x: T): T => x

// The parameter hides the generic function of its name.
const eachNamed = (n: i32, same: (i: i32) => i32): i32 => cb_each(n, same)

const twice = (i: i32): i32 => i * 2

const square = (i: i32): i32 => i * i

const readBox = (box: CPtr | null): i32 => (box === null ? -1 : 1)

// C is lent another forwarder's callee while it already runs one.
const nested = (i: i32): i32 => each(i, square)

export const run = (): i32 => {
  console.log(`twice: ${each(4, twice)}`)
  console.log(`square: ${each(4, square)}`)
  console.log(`passed on twice: ${eachTwice(4, twice)}`)
  console.log(`called too: ${eachAndOne(4, twice)}`)
  console.log(`generic: ${eachOf(["a", "b", "c"], square)} ${eachOf([true, false], twice)}`)
  console.log(`box: ${withBox(readBox)}`)
  console.log(`nested: ${each(4, nested)}`)
  console.log(`named as a generic: ${eachNamed(4, square)} ${same(1)}`)
  return 0
}
