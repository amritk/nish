// The global `Temporal` held as a value: it is a namespace, not a binding.
export const main = (): void => {
  const T = Temporal
  console.log(T.PlainDate.from("2024-02-29").toString())
}
