// WP67 S6 (#2702): `.context` hands an Ok through rather than build a new
// one, so the caller's Result escapes into the callee's answer. The checker
// rewrites `r.context(...)` into a call that takes `r` as an argument, and
// escape analysis must see that call, not the old member read: were `r`
// left on the stack, `g` and `h` would answer a pointer into a dead frame,
// which `clobber` then overwrites.
import { g, h } from "./lib"

const clobber = (n: i32): i32 => {
  const xs: i32[] = [n, n, n, n, n, n, n, n];
  return xs.length + xs[0];
};

export const main = (): i32 => {
  const a = g(7);
  const b = h(9);
  console.log(`${clobber(3)}`);
  if (a.isOk()) {
    console.log(`${a.value.v}`);
  }
  if (b.isOk()) {
    console.log(`${b.value}`);
  }
  let total: i64 = 0;
  let i = 0;
  while (i < 1000) {
    const c = h(i + 1);
    if (c.isOk()) {
      total = total + toI64(c.value);
    }
    i = i + 1;
  }
  console.log(`${total}`);
  const e = h(0);
  if (e.isErr()) {
    console.log(e.error.message);
  }
  return 0;
};
