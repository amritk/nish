// An optional field's default must be a literal: `[]` would be one array
// every literal that leaves the field out shares.
class Opts {
  items?: i32[] = []
}

export const main = (): void => {
  const o: Opts = {}
  console.log(`${o.items.length}`)
}
