// NL2849: an optional field's default is stored by every object literal that
// leaves the field out, so it is a literal, not a call.
const unit = (): string => "day"

class Opts {
  unit?: string = unit()
}

export const main = (): void => {
  const o: Opts = {}
  console.log(o.unit)
}
