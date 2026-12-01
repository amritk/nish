// The fill answers a `Result<u8[], i32>`: a bare call drops a failed draw on
// the floor, so it is refused like any discarded `Result`.
export const test = (): number => {
  const key = new Array<u8>(16);
  crypto.getRandomValues(key);
  return key.length;
};
