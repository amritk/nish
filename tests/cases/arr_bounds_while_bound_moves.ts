// A negative of arr_bounds_while_conj: the loop raises its own bound `m`, so
// `m`'s value at entry does not bound the passes, and `seen` is not bounded by
// it either. The `+ 1` after the loop keeps its overflow check. Without the
// rule that a bound the body writes gives no pass bound, it is proven from
// `m`'s entry value, which an unguarded `m = m + 5` would make unsound.
export const widened = (): i32 => {
  let seen: i32 = 0;
  let m: i32 = 10;
  let i: i32 = 0;
  while (i < m) {
    if (m < 30) {
      m = m + 5;
    }
    i += 1;
    seen = seen + 1;
  }
  return seen + 1;
};

export const main = (): number => {
  console.log(`${widened()}`);
  return 0;
};
