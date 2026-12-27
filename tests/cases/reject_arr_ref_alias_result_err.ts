// `Err(ps)` holds `ps`, so its `error` is a second name for it.
interface P {
  a: i32;
}

export const main = (): i32 => {
  const p: P = { a: 2 };
  const ps: P[] = [{ a: 1 }];
  const res: Result<i32, P[]> = Err(ps);
  if (res.isOk()) {
    return 1;
  }
  const r = ps[0];
  res.error.push(p);
  return r.a;
};
