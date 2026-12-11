// A `while` loop bounded by a conjunct of its condition: `i < xs.length && i < 100`
// runs at most 100 passes from `i = 0`, whichever conjunct stops it, and `i += 1`
// is the body's last statement, which no `continue` skips. So `seen`, raised by
// one at most once a pass, is below 100 on every pass and at most 100 after the
// loop: both `seen + 1` are plain `add nsw`, with no overflow check, and
// `xs[i]` needs no bounds check either (src/analysis/bounds.ts, "Bounded accumulation").
// `firstHundred` takes its bound from the first conjunct instead.
export const countPositive = (xs: i32[]): i32 => {
  let seen: i32 = 0;
  let i: i32 = 0;
  while (i < xs.length && i < 100) {
    if (xs[i] > 0) {
      seen = seen + 1;
    }
    i += 1;
  }
  return seen + 1;
};

export const firstHundred = (xs: i32[], n: i32): i32 => {
  let seen: i32 = 0;
  let i: i32 = 0;
  while (i < 100 && i < n && i < xs.length) {
    seen = seen + 1;
    i += 1;
  }
  return seen + 1;
};

export const main = (): number => {
  const xs: i32[] = [3, -1, 4, 0, 5, 9, -2];
  console.log(`${countPositive(xs)} ${firstHundred(xs, 3)} ${firstHundred(xs, 0)}`);
  return 0;
};
