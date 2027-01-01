// A call to an async function with no `await`: its promise would be a value
// (NL2645).
const load = async (x: i32): Promise<i32> => {
  return x
};

const run = async (): Promise<void> => {
  const p = load(1)
};

export const main = (): i32 => 0
