// A `Result` bound to a second name: its `value` is one array.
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
  const two = res;
  const more: P = { a: 2 };
  if (res.isErr()) {
    return 1;
  }
  if (two.isErr()) {
    return 1;
  }
  const r = res.value[0];
  two.value.push(more);
  return r.a;
};
