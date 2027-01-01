// WP103 S5: `Promise.race` is told of `raceAll`, the join that ends the losers.
const load = async (x: i32): Promise<i32> => {
  return x
};

const run = (): void => {
  Promise.race([load(1), load(2)])
}

export const main = (): i32 => 0
