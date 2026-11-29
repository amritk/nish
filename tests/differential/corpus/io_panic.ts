// `panic(message)` keeps the message that `throw` discards: stderr, then
// exit 1. The runner compares the status and both streams. The counts are
// read from an array so the panic stays a run-time one: a literal `-1`
// breaks `checked`'s contract, which the compiler refuses.
const checked = (n: number): number => {
  if (n < 0) {
    panic(`internal: negative count ${n}`);
  }
  return n * 2;
};

export const main = (): number => {
  const counts = [4, -1];
  console.log(`${checked(counts[0])}`);
  console.log(`${checked(counts[1])}`);
  return 0;
};
