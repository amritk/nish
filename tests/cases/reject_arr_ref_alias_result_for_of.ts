// A `Result` pushed into an array, then read by a `for...of`.
interface P {
  a: i32;
}

const read = (n: i32): Result<P[], string> => {
  if (n < 0) {
    return Err("none");
  }
  const ps: P[] = [{ a: n }];
  return Ok(ps);
};

export const main = (): i32 => {
  const res = read(1);
  if (res.isErr()) {
    return 1;
  }
  const rs: Result<P[], string>[] = [];
  rs.push(res);
  const more: P = { a: 2 };
  for (const two of rs) {
    if (two.isErr()) {
      return 1;
    }
    const r = res.value[0];
    two.value.push(more);
    return r.a;
  }
  return 0;
};
