// A negative of arr_bounds_counter_per_pass: a `continue` skips the step, so
// a pass that raises `seen` need not move `i`, and the passes no longer bound
// the count. Both `+ 1`s keep their overflow checks. Without the rule that a
// `while` body with a `continue` gets no pass bound, the one after the loop
// is wrongly proven.
export const skipped = (n: i32): i32 => {
  let seen: i32 = 0;
  let skip = 3;
  let i: i32 = 0;
  while (i < n) {
    if (skip > 0) {
      skip = skip - 1;
      seen = seen + 1;
      continue;
    }
    i += 1;
  }
  return seen + 1;
};

export const main = (): number => {
  console.log(`${skipped(5)}`);
  return 0;
};
