// `unwrapOr` answers its default when there is no `value`.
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
  const qs: P[] = [{ a: 1 }];
  const ps = read(-1).unwrapOr(qs);
  const r = ps[0];
  qs.push({ a: 2 });
  return r.a;
};
