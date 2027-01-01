// An async chain is written as the TypeScript it is: `async`, `Promise<T>` and
// each `await` pass through, and the launcher awaits the async `main`.
const double = async (x: i32): Promise<i32> => {
  return x * 2
};

const twice = async (x: i32): Promise<i32> => {
  const a = await double(x)
  const b = await double(a)
  return a + b
};

export const main = async (): Promise<void> => {
  const t = await twice(3)
  console.log(t)
};
