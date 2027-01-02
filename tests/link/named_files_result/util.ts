// Not named on the command line, so no header describes `half`, and its
// `Result` crosses to `main.ts` by value, as it does between any two modules.
export const half = (n: i32): Result<i32, i32> => (n % 2 === 0 ? Ok(n / 2) : Err(n))
