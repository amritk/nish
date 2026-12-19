// WP51 stage 2: an element of nullable reference type, passed for a function
// parameter, is refused until it is narrowed (NL2760). A test narrows a
// variable, not an element, so the message says to read it into a `const`,
// narrow the `const`, and pass it; a non-null element is passed as it is
// (tests/cases/fnref_arg_element, #3362).
type F = (x: i32) => i32

const inc = (x: i32): i32 => x + 1

const apply = (f: (x: i32) => i32, x: i32): i32 => f(x)

export const main = (): void => {
  const ops: (F | null)[] = []
  ops.push(inc)
  console.log(`${apply(ops[0], 3)}`)
}
