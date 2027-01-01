// WP93 S4: an arrow written in the body of an `async` function captures like
// one in a plain function, and is stored and called as a closure; only an
// arrow that is itself `async` is refused (NL2731).
type Pick = (x: i32) => i32;

const scaled = async (k: i32): Promise<i32> => {
  const by: Pick = (x: i32): i32 => (x < 1000 && x > -1000 ? x * k : 0);
  const ops: Pick[] = [by];
  return ops[0](4);
};

export const main = async (): Promise<i32> => {
  const a = await scaled(3);
  console.log(a);
  return 0;
};
