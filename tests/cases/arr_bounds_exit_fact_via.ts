// Exit facts and the kind a call reaches first. An overflow in a call's
// arguments is evaluated before the call, so `early`'s call reaches its
// `i - 1` overflow first: nothing is known of `k` when `early` is called.
// `check(xs, k)` returns only once `pick` has checked `0 <= k < xs.length`,
// so `main` knows `k >= 0` after it, and `late`'s `i - 1` is proven: its
// call reaches `pick`'s `index` instead.
const pick = (xs: i32[], i: i32): i32 => xs[i];

const check = (xs: i32[], i: i32): i32 => pick(xs, i) + 1;

const early = (xs: i32[], i: i32): i32 => pick(xs, i - 1);

const late = (xs: i32[], i: i32): i32 => pick(xs, i - 1);

export const main = (): number => {
  const k: i32 = process.argv.length;
  const xs: i32[] = [4, 5];
  console.log(early(xs, k));
  console.log(check(xs, k));
  console.log(late(xs, k));
  return 0;
};
