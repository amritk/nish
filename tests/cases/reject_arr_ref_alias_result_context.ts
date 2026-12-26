// `context` answers a result with the same value, so `c.value` is a second name for `res.value`.
interface P {
  a: i32;
}

enum Code {
  Load = "LOAD",
}

const make = (): Result<P[], string> => {
  const ps: P[] = [{ a: 1 }];
  return Ok(ps);
};

export const main = (): i32 => {
  const p: P = { a: 2 };
  const res = make();
  const c = res.context(Code.Load, "c");
  if (res.isErr()) {
    return 1;
  }
  if (c.isErr()) {
    return 1;
  }
  const r = res.value[0];
  c.value.push(p);
  return r.a;
};
