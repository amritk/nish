// `withTime` reads the wall clock, and a wasm32 build has none to read: it is
// refused there as `Date.now()` is.
export const main = (): void => {
  const f = Failure.internal("BAD", "read failed").withTime()
  console.log(f.message)
}
