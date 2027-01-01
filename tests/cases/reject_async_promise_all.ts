// `Promise.all`: a promise is never a value to collect; `awaitAll` from
// `nish:async` awaits several calls together (NL2649).
const load = async (x: i32): Promise<i32> => {
  return x
};

const run = async (): Promise<void> => {
  Promise.all([load(1), load(2)])
};

export const main = (): i32 => 0
