// `unwrapOr` on what `context` answers hands back the array of the first result.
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
  const res = make();
  const none: P[] = [];
  const qs = res.context(Code.Load, "c").unwrapOr(none);
  if (res.isErr()) {
    return 1;
  }
  const r = res.value[0];
  qs.push({ a: 2 });
  return r.a;
};
