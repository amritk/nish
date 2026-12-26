// `Ok(ps)` holds `ps`, so its `value` is a second name for it.
interface P {
  a: i32;
}

export const main = (): i32 => {
  const p: P = { a: 2 };
  const ps: P[] = [{ a: 1 }];
  const res: Result<P[], string> = Ok(ps);
  if (res.isErr()) {
    return 1;
  }
  const r = ps[0];
  res.value.push(p);
  return r.a;
};
