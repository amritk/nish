// A `Failure`'s code is a string enum member or a `string` (NL2833) in every
// instance of a generic body, not only the first one checked: each call kind
// with a type-parameter code, instantiated at a legal code and at an `i32`, in
// both orders.
enum AppCode { Load = "LOAD" }

const internal = <C>(c: C): Failure<C> => Failure.internal(c, "x")
const internalToo = <C>(c: C): Failure<C> => Failure.internal(c, "x")
const shown = <C>(c: C): Failure<C> => Failure.public(c, "x")
const from = <C>(c: C): Failure<C> => Failure.from("disk", c, "x")
const wrapped = <C>(e: string, c: C): Failure<C> => e.wrap(c, "m")
const wrappedToo = <C>(e: string, c: C): Failure<C> => e.wrapPublic(c, "m")
const relabel = <C>(r: Result<i32, string>, c: C): Result<i32, Failure<C>> => r.context(c, "m")
const relabelVoid = <C>(r: Result<void, string>, c: C): Result<void, Failure<C>> => r.context(c, "m")

const lost = (): Result<i32, string> => Err("disk")
const gone = (): Result<void, string> => Err("disk")

export const main = (): void => {
  console.log(internal(AppCode.Load).message)
  console.log(internal(5).message)
  console.log(internalToo(5).message)
  console.log(internalToo(AppCode.Load).message)
  console.log(shown(AppCode.Load).message)
  console.log(shown(5).message)
  console.log(from(AppCode.Load).message)
  console.log(from(5).message)
  console.log(wrapped("disk", AppCode.Load).message)
  console.log(wrapped("disk", 5).message)
  console.log(wrappedToo("disk", AppCode.Load).message)
  console.log(wrappedToo("disk", 5).message)
  console.log(relabel(lost(), AppCode.Load).ok)
  console.log(relabel(lost(), 5).ok)
  console.log(relabelVoid(gone(), AppCode.Load).ok)
  console.log(relabelVoid(gone(), 5).ok)
}
