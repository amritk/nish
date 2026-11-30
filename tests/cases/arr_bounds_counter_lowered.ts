// A negative of arr_bounds_counter_per_pass: the loop lowers `i` by one on
// some passes, so `i < 4` no longer bounds the passes by 4, and `seen`,
// raised once a pass, can pass any bound read from the literal. Both `+ 1`s
// keep their overflow checks. Without the rule that a counter the loop lowers
// gives no pass bound, both (16:12 and 18:10) are wrongly proven.
export const lowered = (n: i32): i32 => {
  let seen: i32 = 0;
  let back = n;
  let i: i32 = 0;
  while (i < 4) {
    i += 1;
    if (i === 4 && back > 0) {
      back = back - 1;
      i -= 1;
    }
    seen = seen + 1;
  }
  return seen + 1;
};

export const main = (): number => {
  console.log(`${lowered(3)}`);
  return 0;
};
