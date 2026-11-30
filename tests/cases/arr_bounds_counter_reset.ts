// A negative of arr_bounds_counter_per_pass: the loop sets `i` back to 0, so
// `i < n` no longer bounds the passes by `n`, and `seen`, raised once a pass,
// can pass any bound read from `n`. Both `+ 1`s keep their overflow checks.
// Without the rule that a counter which is reassigned or lowered gives no
// pass bound, the one after the loop is wrongly proven.
export const restarted = (n: i32): i32 => {
  let seen: i32 = 0;
  let resets = 2;
  let i: i32 = 0;
  while (i < n) {
    i += 1;
    if (i === n && resets > 0) {
      resets = resets - 1;
      i = 0;
    }
    seen = seen + 1;
  }
  return seen + 1;
};

export const main = (): number => {
  console.log(`${restarted(4)}`);
  return 0;
};
