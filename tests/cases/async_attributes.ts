// WP49: a function that awaits suspends, so its resume function loses
// `willreturn` and the frame it writes is not `readonly`; `leaf` awaits
// nothing and keeps every attribute a plain function has.
const leaf = async (x: i32): Promise<i32> => {
  return x + 1
};

const waits = async (x: i32): Promise<i32> => {
  const y = await leaf(x)
  return y * 2
};

export const main = async (): Promise<i32> => {
  const v = await waits(4)
  console.log(v)
  return 0
};
