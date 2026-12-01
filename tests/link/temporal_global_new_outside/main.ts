// `new` of a class the subset does not bind.
export const main = (): void => {
  const x = new Temporal.Foo()
  console.log(x.toString())
}
