// A local annotated `Promise<T>`: a promise is never held to be awaited
// later (NL2654).
const load = async (x: i32): Promise<i32> => {
  return x
};

const run = async (): Promise<void> => {
  const p: Promise<i32> = load(1)
};

export const main = (): i32 => 0
