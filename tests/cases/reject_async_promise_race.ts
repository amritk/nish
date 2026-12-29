// WP103 S5: `Promise.race` is told of `raceAll`, the join that ends the losers.
async function load(x: i32): Promise<i32> {
  return x
}

async function run(): Promise<void> {
  await Promise.race([load(1), load(2)])
}

export const main = (): i32 => 0
