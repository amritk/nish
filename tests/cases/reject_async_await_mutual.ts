// Two async functions that await each other: a cycle through `await`
// (NL2648).
const ping = async (n: i32): Promise<void> => {
  await pong(n)
};

const pong = async (n: i32): Promise<void> => {
  await ping(n)
};

export const main = (): i32 => 0
