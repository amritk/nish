// `await` of a call to a function that is not `async` (NL2644).
const plain = (x: i32): i32 => {
  return x
};

const run = async (): Promise<void> => {
  const a = await plain(1)
};

export const main = (): i32 => 0
