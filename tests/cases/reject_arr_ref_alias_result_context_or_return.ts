// `orReturn` on what `context` answers hands back the array of the first result.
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

const read = (): Result<i32, Failure<Code>> => {
  const res = make();
  const qs = res.context(Code.Load, "c").orReturn();
  if (res.isErr()) {
    return Ok(1);
  }
  const r = res.value[0];
  qs.push({ a: 2 });
  return Ok(r.a);
};

export const main = (): i32 => {
  return read().unwrapOr(1);
};
