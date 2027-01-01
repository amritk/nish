// `orReturn()` on a `Result` older than the block still makes a new one to carry
// the error back, and the release would free it.
const run = (r: Result<i32, string>): Result<i32, string> => {
  {
    using a = arena();
    const xs: i32[] = [];
    xs.push(1);
    console.log(`${r.orReturn() + xs.length}`);
  }
  return r;
};

export const main = (): i32 => {
  return run(Err("the error message")).isErr() ? 1 : 0;
};
