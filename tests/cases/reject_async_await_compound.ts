// `+=` of an `await`: only `=` takes one, so the answer is named first
// (NL2642).
const load = async (x: i32): Promise<i32> => {
  return x
};

const run = async (): Promise<void> => {
  let total: i32 = 0
  total += await load(1)
};

export const main = (): i32 => 0
