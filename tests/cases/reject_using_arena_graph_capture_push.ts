// The arrow `each` was specialised for pushes onto `kept`, which it captured and
// the call in the block does not pass.
const each = (f: (n: i32) => void): void => {
  {
    using a = arena();
    f(1);
  }
};

export const main = (): i32 => {
  const kept: i32[] = [];
  each((n: i32): void => {
    kept.push(n);
  });
  console.log(`${kept.length}`);
  return 0;
};
