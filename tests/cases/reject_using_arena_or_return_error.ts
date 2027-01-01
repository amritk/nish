// `orReturn()` inside a `using a = arena()` block hands on an error the block
// allocated. The `Result` itself leaves as its arms, and that saves nothing:
// the string its pointer arm refers to is released with the block.
const half = (n: i32): Result<i32, string> => (n % 2 === 0 ? Ok(n >> 1) : Err(`${n} is odd`));

const quarter = (n: i32): Result<i32, string> => {
  using a = arena();
  const h = half(n).orReturn();
  return Ok(h >> 1);
};

export const main = (): i32 => {
  console.log(quarter(8).unwrapOr(0));
  return 0;
};
