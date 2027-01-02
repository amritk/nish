// A call to an async function passed as an argument: a promise is never
// passed (NL2645).
const load = async (x: i32): Promise<i32> => {
  return x
};

const run = async (): Promise<void> => {
  console.log(load(1))
};

export const main = (): i32 => 0
