// NL2850: `!` is accepted only on a read of a class's optional field with a
// default, which Nish already types as never `undefined`. On a nullable
// local it would assert what the checker cannot prove: narrow it instead.
const pick = (on: boolean): string | null => (on ? "day" : null)

export const main = (): void => {
  const unit = pick(false)
  console.log(unit!)
}
