// An optional field's default must be a literal, not an expression evaluated
// at each literal.
const unit = (): string => "day"

class Opts {
  unit?: string = unit()
}

export const main = (): void => {
  const o: Opts = {}
  console.log(o.unit)
}
