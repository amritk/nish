// A default must be a literal, not an expression evaluated at each literal.
const unit = (): string => "day"

interface Opts {
  unit: string = unit()
}

export const main = (): void => {
  const o: Opts = {}
  console.log(o.unit)
}
