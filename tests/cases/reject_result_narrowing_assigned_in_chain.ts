// #235, the `Result` twin: `r = parse(5)` runs after `r.ok` was tested, so
// the proof ends there and `r.value` in the test after it is refused.
const parse = (n: i32): Result<i32, i32> => (n > 0 ? Err(7) : Ok(n));

export const main = (): void => {
  let r = parse(-1);
  if (r.ok) {
    r = parse(5);
    if (r.value === 0) {
      console.log("x");
    }
  }
};
