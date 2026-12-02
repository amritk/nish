// A default must be a literal: `[]` would be one array every literal shares.
interface Opts {
  items: i32[] = []
}

export const main = (): void => {
  const o: Opts = {}
  console.log(`${o.items.length}`)
}
