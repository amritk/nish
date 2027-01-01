// A `Result` with a pointer arm leaves the function as its arms, so nothing is
// built for the `return`, and the error it carries is still the block's memory.
const half = (n: i32): Result<i32, string> => {
  using a = arena();
  if (n % 2 !== 0) {
    return Err(`${n} is odd`);
  }
  return Ok(n >> 1);
};

export const main = (): i32 => {
  console.log(half(4).unwrapOr(0));
  return 0;
};
