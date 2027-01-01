// `--profile wasi` builds a wasm module, which has no event loop to resume a
// task, so an `async` function is refused there too (NL2652).
const double = async (x: i32): Promise<i32> => {
  return x * 2
};

const run = async (): Promise<void> => {
  const x = await double(3)
  console.log(x)
};

export const main = (): i32 => 0
