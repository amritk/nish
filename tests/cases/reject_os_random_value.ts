// The fill answers a `Result<u8[], i32>`, and a failed draw is the caller's to
// handle: an answer held and never inspected is refused, as a bare statement is.
export const test = (): number => {
  const key = new Array<u8>(16);
  const same = crypto.getRandomValues(key);
  return 0;
};
