// What `expect` answers is the `Result`'s own `value`.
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
  const ps = res.expect("some");
  const qs = res.expect("some");
  const r = ps[0];
  qs.push({ a: 2 });
  return r.a;
};
