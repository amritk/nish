// A negative of arr_bounds_counter_per_pass: an `if` steps `i` in its then
// arm only, so a pass through the else arm raises `seen` and leaves `i` where
// it was. The loop gets no pass bound, and both `+ 1`s keep their overflow
// checks. Without the rule that both arms of an `if` must step, the one after
// the loop is wrongly proven.
export const halfStepped = (): i32 => {
  let seen: i32 = 0;
  let i: i32 = 0;
  while (i < 100) {
    if (seen % 2 === 0) {
      i += 1;
    } else {
      seen = seen + 0;
    }
    seen = seen + 1;
  }
  return seen + 1;
};

export const main = (): number => {
  console.log(`${halfStepped()}`);
  return 0;
};
