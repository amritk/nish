// WP93 S4: a closure keeps a copy of what it captures, so `keep` keeps its
// argument the way storing it would: a `using a = arena()` block may not hand
// it a string the block allocated and keep the closure in a local declared
// outside the block, which would point into freed memory after the block.
type Say = (n: i32) => i32;

const keep = (s: string): Say => (n: i32): i32 => (n < s.length ? n : s.length);

export const main = (): i32 => {
  let last: Say = (n: i32): i32 => n;
  for (let i = 0; i < 3; i++) {
    using a = arena();
    last = keep(`item ${i}`);
  }
  console.log(`${last(9)}`);
  return 0;
};
